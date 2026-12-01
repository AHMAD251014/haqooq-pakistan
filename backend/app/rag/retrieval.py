import math
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.base import DocumentStatus, SourceVerificationStatus
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_source import LegalSource


def _cosine(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def retrieve_verified_chunks(
    db: Session,
    *,
    query_text: str,
    jurisdiction: str,
    query_vector: Optional[List[float]] = None,
    limit: int = 5,
) -> List[dict]:
    """
    Hybrid retrieval strictly filtering out draft/unverified/rejected/archived sources.
    Combines lexical scoring (or PG FTS) with pgvector semantic similarity when embeddings are present.
    """
    stmt = (
        select(LegalChunk, LegalDocument, LegalSource)
        .join(LegalDocument, LegalChunk.legal_document_id == LegalDocument.id)
        .join(LegalSource, LegalChunk.source_id == LegalSource.id)
        .where(LegalDocument.current_status == DocumentStatus.PUBLISHED)
        .where(LegalChunk.verification_status == SourceVerificationStatus.VERIFIED)
        .where(LegalSource.verification_status == SourceVerificationStatus.VERIFIED)
    )
    if jurisdiction and jurisdiction != "all":
        stmt = stmt.where(LegalChunk.jurisdiction_id.in_(["federal", jurisdiction]))

    rows = db.execute(stmt).all()
    tokens = [t.strip().lower() for t in query_text.split() if len(t.strip()) >= 2]

    scored: List[dict] = []
    for chunk, doc, src in rows:
        hay = f"{doc.official_title} {chunk.section_reference or ''} {chunk.chunk_content}".lower()
        lexical_hits = sum(1 for tok in tokens if tok in hay)
        lexical_score = lexical_hits * 12.0

        semantic_score = 0.0
        if query_vector and chunk.embedding_vector:
            vec = list(chunk.embedding_vector)
            semantic_score = max(0.0, _cosine(query_vector, vec)) * 45.0

        jur_bonus = 8.0 if chunk.jurisdiction_id == jurisdiction else (3.0 if chunk.jurisdiction_id == "federal" else 0.0)
        total = lexical_score + semantic_score + (jur_bonus if lexical_score > 0 or semantic_score > 10 else 0.0)

        if total >= 12.0:
            scored.append(
                {
                    "chunk_id": chunk.id,
                    "source_id": src.id,
                    "legal_title": doc.official_title,
                    "article_or_section": chunk.section_reference or doc.short_title,
                    "jurisdiction": chunk.jurisdiction_id,
                    "official_source_url": doc.official_source_url or src.original_url,
                    "document_version": doc.version,
                    "last_verified_date": src.last_verified_date.isoformat() if src.last_verified_date else None,
                    "verification_status": src.verification_status.value,
                    "excerpt": chunk.chunk_content,
                    "score": total,
                }
            )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:limit]
