from typing import Optional
from sqlalchemy import Enum as SQLEnum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.config import get_settings
from app.models.base import Base, SourceVerificationStatus, TimestampMixin, new_uuid

try:
    from pgvector.sqlalchemy import Vector
except Exception:  # pragma: no cover - fallback when pgvector Python package unavailable in static lint
    Vector = None  # type: ignore

settings = get_settings()


class LegalChunk(Base, TimestampMixin):
    __tablename__ = "legal_chunks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    legal_document_id: Mapped[str] = mapped_column(
        ForeignKey("legal_documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("legal_sections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    chunk_content: Mapped[str] = mapped_column(Text, nullable=False)
    original_language: Mapped[str] = mapped_column(String(16), default="en", nullable=False)
    page_reference: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    section_reference: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id"), nullable=False, index=True)
    primary_domain: Mapped[Optional[str]] = mapped_column(String(80), nullable=True, index=True)
    subdomain: Mapped[Optional[str]] = mapped_column(String(120), nullable=True, index=True)
    topic: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    secondary_domains: Mapped[Optional[list[str]]] = mapped_column(JSON, nullable=True)
    document_type: Mapped[str] = mapped_column(String(50), default="act", nullable=False)
    content_type: Mapped[str] = mapped_column(String(40), default="statutory_text", nullable=False)
    verification_status: Mapped[SourceVerificationStatus] = mapped_column(
        SQLEnum(SourceVerificationStatus, values_callable=lambda e: [m.value for m in e]),
        default=SourceVerificationStatus.PENDING,
        nullable=False,
        index=True,
    )
    source_id: Mapped[str] = mapped_column(ForeignKey("legal_sources.id"), nullable=False, index=True)
    embedding_model: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    embedding_dimensions: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    embedding_vector: Mapped[Optional[list[float]]] = mapped_column(
        Vector(settings.embedding_dimensions) if Vector is not None else JSON,
        nullable=True,
    )
