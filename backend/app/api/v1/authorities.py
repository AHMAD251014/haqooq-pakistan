from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.schemas.authority import AuthorityContactOut, AuthorityOut
from app.services.authority_service import (
    get_authority_by_slug,
    list_authorities,
    list_complaint_categories,
    list_jurisdictions,
)

router = APIRouter(prefix="/authorities", tags=["authorities"])


def _to_authority_out(auth) -> AuthorityOut:
    return AuthorityOut(
        id=auth.id,
        slug=auth.slug,
        official_name=auth.official_name,
        short_name=auth.short_name,
        organization_type=auth.organization_type,
        level=auth.level,
        description=auth.description,
        legal_mandate=auth.legal_mandate,
        official_website=auth.official_website,
        official_complaint_portal=auth.official_complaint_portal,
        verification_status=auth.verification_status.value,
        last_verified_date=auth.last_verified_date.isoformat() if auth.last_verified_date else None,
        jurisdictions=[j.jurisdiction_id for j in auth.jurisdictions],
        categories=[c.category_id for c in auth.categories],
        contacts=[
            AuthorityContactOut(
                contact_type=c.contact_type,
                label=c.label,
                value=c.value,
                is_verified=c.is_verified,
            )
            for c in auth.contacts
            if c.is_verified
        ],
    )


@router.get("/categories")
def get_authority_categories(db: Session = Depends(get_db)):
    cats = list_complaint_categories(db)
    return {
        "items": [
            {"id": c.id, "slug": c.slug, "title_en": c.title_en, "title_ur": c.title_ur, "parent_id": c.parent_id}
            for c in cats
        ]
    }


@router.get("/jurisdictions")
def get_authority_jurisdictions(db: Session = Depends(get_db)):
    jurs = list_jurisdictions(db)
    return {
        "items": [
            {"id": j.id, "slug": j.slug, "name": j.name, "jurisdiction_type": j.jurisdiction_type}
            for j in jurs
        ]
    }


@router.get("/search", response_model=List[AuthorityOut])
def search_authorities(
    q: str = Query(default=""),
    jurisdiction: str = Query(default="all"),
    category: str = Query(default="all"),
    level: str = Query(default="all"),
    verification_status: str = Query(default="all"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    items = list_authorities(
        db,
        query=q,
        jurisdiction=jurisdiction,
        category=category,
        level=level,
        verification_status=verification_status,
        limit=limit,
        offset=offset,
    )
    return [_to_authority_out(a) for a in items]


@router.get("", response_model=List[AuthorityOut])
def get_authorities(
    jurisdiction: str = Query(default="all"),
    category: str = Query(default="all"),
    level: str = Query(default="all"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    return search_authorities(q="", jurisdiction=jurisdiction, category=category, level=level, limit=limit, offset=offset, db=db)


@router.get("/{slug}/complaint-procedure")
def get_authority_procedure(slug: str, db: Session = Depends(get_db)):
    auth = get_authority_by_slug(db, slug)
    if not auth:
        raise NotFoundError("Authority not found.")
    return {
        "slug": auth.slug,
        "official_name": auth.official_name,
        "procedures": [
            {"step_number": p.step_number, "language": p.language, "instruction_text": p.instruction_text}
            for p in sorted(auth.procedures, key=lambda x: x.step_number)
        ],
        "evidence_requirements": [
            {"document_name": e.document_name, "is_mandatory": e.is_mandatory}
            for e in auth.evidence_requirements
        ],
        "escalation_paths": [
            {
                "step_order": ep.step_order,
                "stage_type": ep.stage_type,
                "target_organization": ep.target_organization,
                "description": ep.description,
            }
            for ep in sorted(auth.escalation_paths, key=lambda x: x.step_order)
        ],
    }


@router.get("/{slug}/sources")
def get_authority_sources(slug: str, db: Session = Depends(get_db)):
    auth = get_authority_by_slug(db, slug)
    if not auth:
        raise NotFoundError("Authority not found.")
    return {
        "slug": auth.slug,
        "verification_status": auth.verification_status.value,
        "last_verified_date": auth.last_verified_date.isoformat() if auth.last_verified_date else None,
        "official_sources": [
            {"title": s.source_title, "url": s.official_url, "priority": s.source_priority}
            for s in auth.official_sources
        ],
    }


@router.get("/{slug}", response_model=AuthorityOut)
def get_authority_detail(slug: str, db: Session = Depends(get_db)):
    auth = get_authority_by_slug(db, slug)
    if not auth:
        raise NotFoundError("Authority not found.")
    return _to_authority_out(auth)
