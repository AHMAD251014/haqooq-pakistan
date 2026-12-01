from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.legal_source import LegalSource

router = APIRouter(prefix="/sources", tags=["sources"])


@router.get("")
def list_public_sources(
    jurisdiction: str = Query(default="all"),
    db: Session = Depends(get_db),
):
    stmt = select(LegalSource)
    if jurisdiction != "all":
        stmt = stmt.where(LegalSource.jurisdiction_id == jurisdiction)
    sources = list(db.scalars(stmt).all())
    return {
        "items": [
            {
                "id": s.id,
                "source_title": s.source_title,
                "official_organization": s.official_organization,
                "source_type": s.source_type,
                "original_url": s.original_url,
                "jurisdiction_id": s.jurisdiction_id,
                "verification_status": s.verification_status.value,
                "last_verified_date": s.last_verified_date.isoformat() if s.last_verified_date else None,
            }
            for s in sources
        ]
    }
