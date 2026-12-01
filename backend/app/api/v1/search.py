from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.api.v1.authorities import _to_authority_out
from app.api.v1.rights import RIGHTS_TOPICS
from app.core.database import get_db
from app.schemas.law import LawDocumentOut
from app.security.input_validation import sanitize_user_text
from app.services.authority_service import list_authorities
from app.services.legal_search_service import search_legal_documents

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
def global_search(
    q: str = Query(default="", max_length=200),
    jurisdiction: str = Query(default="all"),
    type: str = Query(default="all"),
    limit: int = Query(default=6, ge=1, le=20),
    db: Session = Depends(get_db),
):
    clean_q = sanitize_user_text(q, max_length=200).strip()
    if len(clean_q) < 2:
        return {
            "query": clean_q,
            "total_results": 0,
            "rights": [],
            "laws": [],
            "authorities": [],
        }

    ql = clean_q.lower()
    rights = []
    if type in ("all", "rights"):
        rights = [
            item
            for item in RIGHTS_TOPICS
            if (jurisdiction in ("all", "federal") or jurisdiction in item["jurisdictions"])
            and (ql in item["title"]["en"].lower() or ql in item["simple_intro"]["en"].lower())
        ][:limit]

    laws = []
    if type in ("all", "laws"):
        docs = search_legal_documents(
            db,
            query=clean_q,
            jurisdiction=jurisdiction,
            verification_status="verified",
            limit=limit,
            offset=0,
        )
        laws = [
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
            )
            for d in docs
        ]

    authorities = []
    if type in ("all", "authorities"):
        auths = list_authorities(
            db,
            query=clean_q,
            jurisdiction=jurisdiction,
            limit=limit,
            offset=0,
        )
        authorities = [_to_authority_out(a) for a in auths]

    return {
        "query": clean_q,
        "total_results": len(rights) + len(laws) + len(authorities),
        "rights": rights,
        "laws": laws,
        "authorities": authorities,
    }
