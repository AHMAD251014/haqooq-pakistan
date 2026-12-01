from datetime import date
from typing import Optional
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, DocumentStatus, SourceVerificationStatus, TimestampMixin, new_uuid


class LegalDocument(Base, TimestampMixin):
    __tablename__ = "legal_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    official_title: Mapped[str] = mapped_column(String(350), nullable=False)
    short_title: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    document_type: Mapped[str] = mapped_column(String(50), nullable=False)  # constitution, act, ordinance, rules, regulations, approved_standard_contract, consumer_service_manual, etc.
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id"), nullable=False, index=True)
    year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True, index=True)
    legal_category: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    primary_domain: Mapped[Optional[str]] = mapped_column(String(80), nullable=True, index=True)
    subdomain: Mapped[Optional[str]] = mapped_column(String(120), nullable=True, index=True)
    topic: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    secondary_domains: Mapped[Optional[list[str]]] = mapped_column(JSON, nullable=True)
    coverage_status: Mapped[str] = mapped_column(String(40), default="sources_collected", nullable=False)
    source_authority_rank: Mapped[int] = mapped_column(Integer, default=70, nullable=False)
    superseded_by_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    issuing_authority: Mapped[str] = mapped_column(String(200), nullable=False)
    source_id: Mapped[str] = mapped_column(ForeignKey("legal_sources.id"), nullable=False)
    official_source_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    publication_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    commencement_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    effective_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    amendment_status: Mapped[str] = mapped_column(String(80), default="original", nullable=False)
    version: Mapped[str] = mapped_column(String(40), default="1.0", nullable=False)
    current_status: Mapped[DocumentStatus] = mapped_column(
        SQLEnum(DocumentStatus, values_callable=lambda e: [m.value for m in e]),
        default=DocumentStatus.DRAFT,
        nullable=False,
        index=True,
    )
    verification_status: Mapped[SourceVerificationStatus] = mapped_column(
        SQLEnum(SourceVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=SourceVerificationStatus.PENDING,
        nullable=False,
        index=True,
    )
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    sections: Mapped[list["LegalSection"]] = relationship(back_populates="document", cascade="all, delete-orphan")
