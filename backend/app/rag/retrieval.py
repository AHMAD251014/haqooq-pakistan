import math
import re
from typing import Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.legal.taxonomy import DOCUMENT_TYPES
from app.models.base import DocumentStatus, SourceVerificationStatus
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_source import LegalSource

RETRIEVAL_STOPWORDS = {
    "what", "when", "where", "which", "who", "whom", "whose", "why", "how",
    "is", "are", "was", "were", "the", "a", "an", "my", "our", "your", "their",
    "this", "that", "these", "those", "in", "on", "at", "by", "for", "of", "to",
    "from", "with", "under", "about", "into", "or", "and", "can", "does", "do",
    "did", "will", "would", "should", "could", "have", "has", "had", "house",
    "home", "property", "company", "person", "owns", "owner", "installed",
    "pakistan", "pakistani", "law", "laws", "hai", "hota", "kya", "kis", "ka",
    "ki", "ke", "mein", "se", "aur", "ya", "koi",
}

SYNONYM_GROUPS: Dict[str, List[str]] = {
    "gas": ["gas", "natural gas", "ogra", "ssgc", "sngpl", "sui gas"],
    "meter": ["meter", "metering", "measuring equipment", "service pipe", "gas meter", "electric meter"],
    "owns": ["ownership", "property", "title", "belongs", "custody", "possession"],
    "tenant": ["tenant", "tenancy", "landlord", "rent", "eviction"],
    "bank": ["bank", "banking", "sbp", "mohtasib", "unauthorized deduction", "atm", "ibft", "raast"],
    "electricity": ["electricity", "nepra", "disco", "k-electric", "lesco", "iesco", "wapda"],
    "missing": ["missing", "abduction", "zainab alert", "zarra", "child protection"],
}


def _cosine(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def _tokenize(query_text: str) -> List[str]:
    raw = re.findall(r"[\w\u0600-\u06FF-]+", (query_text or "").lower())
    expanded: List[str] = []
    seen = set()
    for tok in raw:
        if len(tok) < 2 or tok in RETRIEVAL_STOPWORDS:
            continue
        if tok not in seen:
            seen.add(tok)
            expanded.append(tok)
        for syn in SYNONYM_GROUPS.get(tok, []):
            if syn not in seen:
                seen.add(syn)
                expanded.append(syn)
    return expanded


def _boundary_match(hay: str, term: str) -> bool:
    if not term:
        return False
    if re.search(r"[\u0600-\u06FF]", term):
        return term in hay
    return re.search(rf"\b{re.escape(term)}\b", hay, re.I) is not None


def retrieve_verified_chunks(
    db: Session,
    *,
    query_text: str,
    jurisdiction: str,
    classification: Optional[dict] = None,
    query_vector: Optional[List[float]] = None,
    strict_domain_only: bool = False,
    limit: int = 5,
) -> List[dict]:
    """
    Domain-aware hybrid retrieval strictly filtering out draft/unverified/rejected/superseded/archived sources.
    Combines domain/subdomain gating, whole-word lexical scoring, synonym expansion, authority weighting,
    and bounded pgvector semantic similarity (semantic similarity cannot force wrong-domain statutes).
    """
    stmt = (
        select(LegalChunk, LegalDocument, LegalSource)
        .join(LegalDocument, LegalChunk.legal_document_id == LegalDocument.id)
        .join(LegalSource, LegalChunk.source_id == LegalSource.id)
        .where(LegalDocument.current_status == DocumentStatus.PUBLISHED)
        .where(LegalDocument.verification_status == SourceVerificationStatus.VERIFIED)
        .where(LegalChunk.verification_status == SourceVerificationStatus.VERIFIED)
        .where(LegalSource.verification_status == SourceVerificationStatus.VERIFIED)
        .where(LegalDocument.superseded_by_id.is_(None))
    )
    if jurisdiction and jurisdiction != "all":
        stmt = stmt.where(LegalChunk.jurisdiction_id.in_(["federal", jurisdiction]))

    rows = db.execute(stmt).all()
    tokens = _tokenize(query_text)

    primary_domain = (classification or {}).get("primary_domain")
    secondary_domains = set((classification or {}).get("secondary_domains") or [])
    excluded_domains = set((classification or {}).get("excluded_domains") or [])
    subdomain = (classification or {}).get("subdomain")

    scored: List[dict] = []
    for chunk, doc, src in rows:
        chunk_primary = chunk.primary_domain or doc.primary_domain or ""
        chunk_secondaries = set(chunk.secondary_domains or doc.secondary_domains or [])
        chunk_subdomain = chunk.subdomain or doc.subdomain or ""
        doc_type = chunk.document_type or doc.document_type or "act"

        if primary_domain:
            if chunk_primary in excluded_domains and chunk_primary != primary_domain and primary_domain not in chunk_secondaries:
                continue
            if strict_domain_only and chunk_primary and chunk_primary != primary_domain and primary_domain not in chunk_secondaries:
                continue

        domain_matched = False
        domain_score = 0.0
        if primary_domain:
            if chunk_primary == primary_domain:
                domain_matched = True
                domain_score += 24.0
                if subdomain and chunk_subdomain == subdomain:
                    domain_score += 8.0
            elif primary_domain in chunk_secondaries:
                domain_matched = True
                domain_score += 12.0
            elif chunk_primary and chunk_primary in secondary_domains:
                domain_matched = True
                domain_score += 9.0
            elif chunk_primary:
                domain_score -= 18.0

        hay = f"{doc.official_title} {doc.short_title} {chunk.section_reference or ''} {chunk.chunk_content}".lower()
        lexical_hits = sum(1 for tok in tokens if _boundary_match(hay, tok))
        lexical_score = lexical_hits * 11.0

        if primary_domain and not domain_matched and lexical_hits < 2:
            continue

        semantic_score = 0.0
        if query_vector and chunk.embedding_vector and (domain_matched or lexical_hits > 0):
            vec = list(chunk.embedding_vector)
            semantic_score = min(28.0, max(0.0, _cosine(query_vector, vec)) * 28.0)

        rank_weight = (doc.source_authority_rank or DOCUMENT_TYPES.get(doc_type, {}).get("authority_rank", 60)) * 0.1
        jur_bonus = 6.0 if chunk.jurisdiction_id == jurisdiction else (2.0 if chunk.jurisdiction_id == "federal" else 0.0)
        total = domain_score + lexical_score + semantic_score + rank_weight + jur_bonus

        if total >= 20.0 and (lexical_hits > 0 or domain_matched):
            scored.append(
                {
                    "chunk_id": chunk.id,
                    "source_id": src.id,
                    "legal_title": doc.official_title,
                    "article_or_section": chunk.section_reference or doc.short_title,
                    "document_type": doc_type,
                    "primary_domain": chunk_primary,
                    "subdomain": chunk_subdomain,
                    "topic": chunk.topic or doc.topic,
                    "secondary_domains": list(chunk_secondaries),
                    "jurisdiction": chunk.jurisdiction_id,
                    "official_source_url": doc.official_source_url or src.original_url,
                    "document_version": doc.version,
                    "last_verified_date": src.last_verified_date.isoformat() if src.last_verified_date else None,
                    "verification_status": src.verification_status.value,
                    "excerpt": chunk.chunk_content,
                    "score": round(total, 2),
                }
            )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:limit]
