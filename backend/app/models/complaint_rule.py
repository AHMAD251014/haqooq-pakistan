from datetime import date
from typing import Optional
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base, SourceVerificationStatus, TimestampMixin, new_uuid


class ComplaintRule(Base, TimestampMixin):
    __tablename__ = "complaint_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    category_id: Mapped[str] = mapped_column(ForeignKey("complaint_categories.id"), nullable=False, index=True)
    authority_id: Mapped[str] = mapped_column(ForeignKey("complaint_authorities.id"), nullable=False, index=True)
    jurisdiction_id: Mapped[Optional[str]] = mapped_column(ForeignKey("jurisdictions.id"), nullable=True, index=True)
    respondent_type: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    conditions: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    eligibility_conditions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    prior_complaint_requirements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    priority: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    rank_role: Mapped[str] = mapped_column(String(20), default="primary", nullable=False)  # primary, secondary, escalation
    rule_explanation: Mapped[str] = mapped_column(Text, nullable=False)
    legal_references: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verification_status: Mapped[SourceVerificationStatus] = mapped_column(
        SQLEnum(SourceVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=SourceVerificationStatus.VERIFIED,
        nullable=False,
    )
    effective_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    expiry_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
