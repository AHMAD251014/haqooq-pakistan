from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.v1.authorities import _to_authority_out
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.schemas.authority import (
    AuthorityMatchItem,
    AuthorityMatchRequest,
    AuthorityMatchResponse,
    ComplaintPrepareRequest,
    ComplaintPrepareResponse,
)
from app.security.input_validation import sanitize_user_text
from app.services.authority_service import get_authority_by_slug, list_complaint_categories
from app.services.complaint_routing_service import match_complaint_authorities

router = APIRouter(prefix="/complaints", tags=["complaints"])


@router.post("/match", response_model=AuthorityMatchResponse)
def match_authorities(payload: AuthorityMatchRequest, db: Session = Depends(get_db)):
    res = match_complaint_authorities(
        db,
        problem_text=sanitize_user_text(payload.problem_text, 1500),
        category=payload.category,
        jurisdiction=payload.jurisdiction,
        respondent_type=payload.respondent_type,
    )
    return AuthorityMatchResponse(
        detected_category=res["detected_category"],
        suggested_respondent=res["suggested_respondent"],
        is_emergency=res["is_emergency"],
        emergency_guidance=res["emergency_guidance"],
        requires_clarification=res["requires_clarification"],
        clarification_question=res["clarification_question"],
        matches=[
            AuthorityMatchItem(
                authority=_to_authority_out(m["authority"]),
                rank=m["rank"],
                score=m["score"],
                reason=m["reason"],
                prior_steps=m["prior_steps"],
                official_sources=m["official_sources"],
            )
            for m in res["matches"]
        ],
    )


@router.post("/prepare", response_model=ComplaintPrepareResponse)
def prepare_complaint_draft(payload: ComplaintPrepareRequest, db: Session = Depends(get_db)):
    auth = get_authority_by_slug(db, payload.authority_slug)
    name = auth.official_name if auth else payload.authority_slug
    subject = sanitize_user_text(payload.subject, 160)
    desc = sanitize_user_text(payload.description, 3000)
    city_note = f" ({sanitize_user_text(payload.city_or_district, 80)})" if payload.city_or_district else ""
    summary = (
        f"Draft Complaint Summary (Local Preparation Only — Not Submitted Externally)\n"
        f"Authority: {name}\n"
        f"Jurisdiction: {payload.jurisdiction}{city_note}\n"
        f"Subject: {subject}\n\n"
        f"Facts:\n{desc}"
    )
    return ComplaintPrepareResponse(
        draft_only=True,
        submitted_externally=False,
        authority_name=name,
        prepared_summary=summary,
    )


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    cats = list_complaint_categories(db)
    return {"items": [{"id": c.id, "slug": c.slug, "title_en": c.title_en, "title_ur": c.title_ur} for c in cats]}


@router.get("/guides/{slug}")
def get_complaint_guide(slug: str, db: Session = Depends(get_db)):
    auth = get_authority_by_slug(db, slug)
    if not auth:
        raise NotFoundError("Complaint guide or authority not found.")
    return {
        "slug": auth.slug,
        "authority_name": auth.official_name,
        "steps": [p.instruction_text for p in sorted(auth.procedures, key=lambda x: x.step_number)],
        "evidence": [e.document_name for e in auth.evidence_requirements],
    }
