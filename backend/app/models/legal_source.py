from datetime import date
from typing import Optional
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base, SourceVerificationStatus, TimestampMixin, new_uuid


class LegalSource(Base, TimestampMixin):
    __tablename__ = "legal_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    source_title: Mapped[str] = mapped_column(String(300), nullable=False)
    official_organization: Mapped[str] = mapped_column(String(200), nullable=False)
    source_type: Mapped[str] = mapped_column(String(50), nullable=False)  # constitution, act, ordinance, rules, gazette, notification, consumer_service_manual, etc.
    original_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    official_domain: Mapped[Optional[str]] = mapped_column(String(150), nullable=True, index=True)
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id"), nullable=False, index=True)
    primary_domain: Mapped[Optional[str]] = mapped_column(String(80), nullable=True, index=True)
    subdomain: Mapped[Optional[str]] = mapped_column(String(120), nullable=True, index=True)
    topic: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    secondary_domains: Mapped[Optional[list[str]]] = mapped_column(JSON, nullable=True)
    source_authority_rank: Mapped[int] = mapped_column(Integer, default=70, nullable=False)
    superseded_by_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    source_publication_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    retrieved_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    last_verified_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    verification_status: Mapped[SourceVerificationStatus] = mapped_column(
        SQLEnum(SourceVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=SourceVerificationStatus.PENDING,
        nullable=False,
        index=True,
    )
    reviewer_id: Mapped[Optional[str]] = mapped_column(ForeignKey("admin_users.id"), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
