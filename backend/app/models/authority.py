from datetime import date
from typing import Optional
from sqlalchemy import Boolean, Date, Enum as SQLEnum, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import AuthorityVerificationStatus, Base, TimestampMixin, new_uuid


class ComplaintAuthority(Base, TimestampMixin):
    __tablename__ = "complaint_authorities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    official_name: Mapped[str] = mapped_column(String(240), nullable=False)
    short_name: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    organization_type: Mapped[str] = mapped_column(String(100), nullable=False)
    level: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # federal, provincial, local
    description: Mapped[str] = mapped_column(Text, nullable=False)
    legal_mandate: Mapped[str] = mapped_column(Text, nullable=False)
    excluded_complaint_types: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    official_domain: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    official_website: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    official_complaint_portal: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    office_locator_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_verified_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    verification_status: Mapped[AuthorityVerificationStatus] = mapped_column(
        SQLEnum(AuthorityVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=AuthorityVerificationStatus.NEEDS_REVIEW,
        nullable=False,
        index=True,
    )

    contacts: Mapped[list["AuthorityContact"]] = relationship(back_populates="authority", cascade="all, delete-orphan")
    jurisdictions: Mapped[list["AuthorityJurisdiction"]] = relationship(back_populates="authority", cascade="all, delete-orphan")
    categories: Mapped[list["AuthorityCategoryMap"]] = relationship(back_populates="authority", cascade="all, delete-orphan")
    procedures: Mapped[list["ComplaintProcedure"]] = relationship(back_populates="authority", cascade="all, delete-orphan")
    evidence_requirements: Mapped[list["AuthorityEvidenceRequirement"]] = relationship(
        back_populates="authority", cascade="all, delete-orphan"
    )
    escalation_paths: Mapped[list["AuthorityEscalationPath"]] = relationship(
        back_populates="authority", cascade="all, delete-orphan"
    )
    official_sources: Mapped[list["AuthorityOfficialSource"]] = relationship(
        back_populates="authority", cascade="all, delete-orphan"
    )
