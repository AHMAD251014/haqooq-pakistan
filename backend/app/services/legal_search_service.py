from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.base import DocumentStatus, SourceVerificationStatus
from app.models.legal_document import LegalDocument
from app.models.legal_section import LegalSection


def search_legal_documents(
    db: Session,
    *,
    query: str = "",
    jurisdiction: str = "all",
    category: str = "all",
    verification_status: str = "all",
    include_unpublished: bool = False,
    limit: int = 50,
    offset: int = 0,
) -> list[LegalDocument]:
    stmt = select(LegalDocument)
    if not include_unpublished:
        stmt = stmt.where(LegalDocument.current_status == DocumentStatus.PUBLISHED)
    if jurisdiction and jurisdiction != "all":
        stmt = stmt.where(LegalDocument.jurisdiction_id == jurisdiction)
    if category and category != "all":
        stmt = stmt.where(LegalDocument.legal_category == category)
    if verification_status and verification_status != "all":
        try:
            stmt = stmt.where(LegalDocument.verification_status == SourceVerificationStatus(verification_status))
        except ValueError:
            pass
    docs = list(db.scalars(stmt.offset(offset).limit(limit)).all())
    q = query.strip().lower()
    if q:
        docs = [
            d
            for d in docs
            if q in d.official_title.lower()
            or q in d.short_title.lower()
            or q in d.legal_category.lower()
            or any(q in s.heading.lower() or q in s.original_legal_text.lower() for s in d.sections)
        ]
    return docs


def get_document_by_id(db: Session, doc_id: str) -> LegalDocument | None:
    return db.get(LegalDocument, doc_id)


def get_section_by_id(db: Session, section_id: str) -> LegalSection | None:
    return db.get(LegalSection, section_id)
