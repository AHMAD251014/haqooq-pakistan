from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from app.ai.provider import EmbeddingProvider
from app.legal.source_registry import is_allowlisted_official_domain
from app.legal.taxonomy import DOCUMENT_TYPES
from app.models.base import DocumentStatus, SourceVerificationStatus, new_uuid
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_section import LegalSection
from app.models.legal_source import LegalSource
from app.rag.chunking import chunk_legal_text
from app.rag.embeddings import generate_chunk_embedding
from app.rag.extraction.extractor import extract_document_pages


def ingest_legal_file(
    db: Session,
    *,
    source_title: str,
    official_organization: str,
    source_type: str,
    official_url: Optional[str],
    jurisdiction_id: str,
    file_path: str,
    short_title: str,
    legal_category: str,
    embedding_provider: EmbeddingProvider,
    primary_domain: Optional[str] = None,
    subdomain: Optional[str] = None,
    topic: Optional[str] = None,
    secondary_domains: Optional[List[str]] = None,
) -> LegalDocument:
    """
    Full ingestion pipeline: validate allowlisted domain -> extract pages -> chunk -> embed -> store with needs_review.
    Never auto-publishes extracted legal material.
    """
    if official_url and not is_allowlisted_official_domain(official_url):
        raise ValueError("Source URL domain is not in the approved official domains allowlist.")

    authority_rank = DOCUMENT_TYPES.get(source_type, {}).get("authority_rank", 70)
    src = LegalSource(
        id=new_uuid(),
        source_title=source_title,
        official_organization=official_organization,
        source_type=source_type,
        original_url=official_url,
        jurisdiction_id=jurisdiction_id,
        primary_domain=primary_domain or legal_category,
        subdomain=subdomain,
        topic=topic,
        secondary_domains=secondary_domains or [],
        source_authority_rank=authority_rank,
        retrieved_date=date.today(),
        verification_status=SourceVerificationStatus.UNDER_REVIEW,
    )
    db.add(src)
    db.flush()

    doc = LegalDocument(
        id=new_uuid(),
        official_title=source_title,
        short_title=short_title,
        document_type=source_type,
        jurisdiction_id=jurisdiction_id,
        legal_category=legal_category,
        primary_domain=primary_domain or legal_category,
        subdomain=subdomain,
        topic=topic,
        secondary_domains=secondary_domains or [],
        coverage_status="sources_collected",
        source_authority_rank=authority_rank,
        issuing_authority=official_organization,
        source_id=src.id,
        official_source_url=official_url,
        current_status=DocumentStatus.NEEDS_REVIEW,
        verification_status=SourceVerificationStatus.UNDER_REVIEW,
    )
    db.add(doc)
    db.flush()

    pages = extract_document_pages(file_path)
    for page in pages:
        chunks = chunk_legal_text(page.text, page_reference=page.page_number, default_section=short_title)
        for ch in chunks:
            sec = LegalSection(
                id=new_uuid(),
                document_id=doc.id,
                section_number=ch.section_reference,
                heading=ch.section_reference,
                original_legal_text=ch.content,
                jurisdiction_id=jurisdiction_id,
                page_number=ch.page_reference,
                verification_status=SourceVerificationStatus.UNDER_REVIEW,
            )
            db.add(sec)
            db.flush()

            vec, model_name, dims = generate_chunk_embedding(embedding_provider, ch.content)
            db.add(
                LegalChunk(
                    id=new_uuid(),
                    legal_document_id=doc.id,
                    section_id=sec.id,
                    chunk_content=ch.content,
                    original_language="en",
                    page_reference=ch.page_reference,
                    section_reference=ch.section_reference,
                    jurisdiction_id=jurisdiction_id,
                    primary_domain=primary_domain or legal_category,
                    subdomain=subdomain,
                    topic=topic,
                    secondary_domains=secondary_domains or [],
                    document_type=source_type,
                    verification_status=SourceVerificationStatus.UNDER_REVIEW,
                    source_id=src.id,
                    embedding_model=model_name,
                    embedding_dimensions=dims,
                    embedding_vector=vec,
                )
            )
    db.commit()
    db.refresh(doc)
    return doc
