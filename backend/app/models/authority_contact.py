from typing import Optional
from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin, new_uuid


class AuthorityContact(Base, TimestampMixin):
    __tablename__ = "authority_contacts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    contact_type: Mapped[str] = mapped_column(String(40), nullable=False)  # helpline, phone, email, portal, office
    label: Mapped[str] = mapped_column(String(120), nullable=False)
    value: Mapped[str] = mapped_column(String(300), nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="contacts")


class AuthorityJurisdiction(Base):
    __tablename__ = "authority_jurisdictions"

    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), primary_key=True
    )
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id", ondelete="CASCADE"), primary_key=True)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="jurisdictions")


class AuthorityCategoryMap(Base):
    __tablename__ = "authority_complaint_categories"

    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), primary_key=True
    )
    category_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_categories.id", ondelete="CASCADE"), primary_key=True
    )
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="categories")


class AuthorityEvidenceRequirement(Base):
    __tablename__ = "authority_evidence_requirements"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    document_name: Mapped[str] = mapped_column(String(240), nullable=False)
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="evidence_requirements")


class AuthorityEscalationPath(Base):
    __tablename__ = "authority_escalation_paths"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    step_order: Mapped[int] = mapped_column(Integer, nullable=False)
    stage_type: Mapped[str] = mapped_column(String(40), nullable=False)  # prior_complaint, regulator, ombudsman, appeal, court
    target_organization: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="escalation_paths")


class AuthorityOfficialSource(Base, TimestampMixin):
    __tablename__ = "authority_official_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_title: Mapped[str] = mapped_column(String(240), nullable=False)
    official_url: Mapped[str] = mapped_column(String(500), nullable=False)
    source_priority: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="official_sources")
