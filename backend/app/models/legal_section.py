from datetime import date
from typing import Optional
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, SourceVerificationStatus, TimestampMixin, new_uuid


class LegalSection(Base, TimestampMixin):
    __tablename__ = "legal_sections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    document_id: Mapped[str] = mapped_column(ForeignKey("legal_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    article_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    section_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    heading: Mapped[str] = mapped_column(String(300), nullable=False)
    original_legal_text: Mapped[str] = mapped_column(Text, nullable=False)
    simple_explanation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id"), nullable=False, index=True)
    page_number: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    source_reference: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    effective_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    verification_status: Mapped[SourceVerificationStatus] = mapped_column(
        SQLEnum(SourceVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=SourceVerificationStatus.PENDING,
        nullable=False,
        index=True,
    )

    document: Mapped["LegalDocument"] = relationship(back_populates="sections")
