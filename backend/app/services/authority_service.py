from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.authority import ComplaintAuthority
from app.models.authority_contact import AuthorityCategoryMap, AuthorityJurisdiction
from app.models.complaint_category import ComplaintCategory
from app.models.jurisdiction import Jurisdiction


def list_authorities(
    db: Session,
    *,
    query: str = "",
    jurisdiction: str = "all",
    category: str = "all",
    level: str = "all",
    verification_status: str = "all",
    limit: int = 50,
    offset: int = 0,
) -> List[ComplaintAuthority]:
    stmt = select(ComplaintAuthority).where(ComplaintAuthority.is_active.is_(True))
    if level and level != "all":
        stmt = stmt.where(ComplaintAuthority.level == level)
    if verification_status and verification_status != "all":
        stmt = stmt.where(ComplaintAuthority.verification_status == verification_status)
    if jurisdiction and jurisdiction != "all":
        stmt = stmt.join(AuthorityJurisdiction).where(AuthorityJurisdiction.jurisdiction_id == jurisdiction)
    if category and category != "all":
        stmt = stmt.join(AuthorityCategoryMap).where(AuthorityCategoryMap.category_id == category)

    items = list(db.scalars(stmt.distinct().offset(offset).limit(limit)).all())
    q = query.strip().lower()
    if q:
        items = [
            a
            for a in items
            if q in a.official_name.lower()
            or q in (a.short_name or "").lower()
            or q in a.description.lower()
            or q in a.legal_mandate.lower()
        ]
    return items


def get_authority_by_slug(db: Session, slug: str) -> Optional[ComplaintAuthority]:
    return db.scalar(select(ComplaintAuthority).where(ComplaintAuthority.slug == slug))


def list_complaint_categories(db: Session) -> List[ComplaintCategory]:
    return list(db.scalars(select(ComplaintCategory).where(ComplaintCategory.is_active.is_(True))).all())


def list_jurisdictions(db: Session) -> List[Jurisdiction]:
    return list(db.scalars(select(Jurisdiction).where(Jurisdiction.is_active.is_(True))).all())
