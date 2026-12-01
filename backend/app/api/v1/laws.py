from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.schemas.law import LawDocumentOut, LawSectionOut
from app.services.legal_search_service import (
    get_document_by_id,
    get_section_by_id,
    search_legal_documents,
)

router = APIRouter(prefix="/laws", tags=["laws"])


@router.get("/search", response_model=List[LawDocumentOut])
def search_laws(
    q: str = Query(default=""),
    jurisdiction: str = Query(default="all"),
    category: str = Query(default="all"),
    verification_status: str = Query(default="all"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    docs = search_legal_documents(
        db,
        query=q,
        jurisdiction=jurisdiction,
        category=category,
        verification_status=verification_status,
        limit=limit,
        offset=offset,
    )
    return [
        LawDocumentOut(
            id=d.id,
            official_title=d.official_title,
            short_title=d.short_title,
            document_type=d.document_type,
            jurisdiction_id=d.jurisdiction_id,
            year=d.year,
            legal_category=d.legal_category,
            issuing_authority=d.issuing_authority,
            official_source_url=d.official_source_url,
            current_status=d.current_status.value,
            verification_status=d.verification_status.value,
            sections=[
                LawSectionOut(
                    id=s.id,
                    document_id=s.document_id,
                    article_number=s.article_number,
                    section_number=s.section_number,
                    heading=s.heading,
                    original_legal_text=s.original_legal_text,
                    simple_explanation=s.simple_explanation,
                    jurisdiction_id=s.jurisdiction_id,
                    page_number=s.page_number,
                    verification_status=s.verification_status.value,
                )
                for s in d.sections
            ],
        )
        for d in docs
    ]


@router.get("", response_model=List[LawDocumentOut])
def list_laws(
    jurisdiction: str = Query(default="all"),
    category: str = Query(default="all"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    return search_laws(q="", jurisdiction=jurisdiction, category=category, limit=limit, offset=offset, db=db)


@router.get("/sections/{section_id}", response_model=LawSectionOut)
def get_law_section(section_id: str, db: Session = Depends(get_db)):
    s = get_section_by_id(db, section_id)
    if not s:
        raise NotFoundError("Legal section not found.")
    return LawSectionOut(
        id=s.id,
        document_id=s.document_id,
        article_number=s.article_number,
        section_number=s.section_number,
        heading=s.heading,
        original_legal_text=s.original_legal_text,
        simple_explanation=s.simple_explanation,
        jurisdiction_id=s.jurisdiction_id,
        page_number=s.page_number,
        verification_status=s.verification_status.value,
    )


@router.get("/{doc_id}", response_model=LawDocumentOut)
def get_law_document(doc_id: str, db: Session = Depends(get_db)):
    d = get_document_by_id(db, doc_id)
    if not d:
        raise NotFoundError("Legal document not found.")
    return LawDocumentOut(
        id=d.id,
        official_title=d.official_title,
        short_title=d.short_title,
        document_type=d.document_type,
        jurisdiction_id=d.jurisdiction_id,
        year=d.year,
        legal_category=d.legal_category,
        issuing_authority=d.issuing_authority,
        official_source_url=d.official_source_url,
        current_status=d.current_status.value,
        verification_status=d.verification_status.value,
    )


@router.get("/{doc_id}/sections", response_model=List[LawSectionOut])
def get_law_document_sections(doc_id: str, db: Session = Depends(get_db)):
    d = get_document_by_id(db, doc_id)
    if not d:
        raise NotFoundError("Legal document not found.")
    return [
        LawSectionOut(
            id=s.id,
            document_id=s.document_id,
            article_number=s.article_number,
            section_number=s.section_number,
            heading=s.heading,
            original_legal_text=s.original_legal_text,
            simple_explanation=s.simple_explanation,
            jurisdiction_id=s.jurisdiction_id,
            page_number=s.page_number,
            verification_status=s.verification_status.value,
        )
        for s in d.sections
    ]
