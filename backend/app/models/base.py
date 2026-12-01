from datetime import datetime, timezone
import enum
import uuid
from sqlalchemy import DateTime, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class SourceVerificationStatus(str, enum.Enum):
    PENDING = "pending"
    UNDER_REVIEW = "under_review"
    VERIFIED = "verified"
    NEEDS_REVERIFICATION = "needs_reverification"
    REJECTED = "rejected"
    ARCHIVED = "archived"


class DocumentStatus(str, enum.Enum):
    DRAFT = "draft"
    EXTRACTED = "extracted"
    NEEDS_REVIEW = "needs_review"
    APPROVED = "approved"
    PUBLISHED = "published"
    SUPERSEDED = "superseded"
    ARCHIVED = "archived"


class AuthorityVerificationStatus(str, enum.Enum):
    VERIFIED = "verified"
    NEEDS_REVIEW = "needs_review"
    OUTDATED = "outdated"
    PORTAL_UNAVAILABLE = "portal_unavailable"
    CONTACT_UNVERIFIED = "contact_unverified"
    REJECTED = "rejected"


class AdminRole(str, enum.Enum):
    SUPER_ADMIN = "super_admin"
    LEGAL_REVIEWER = "legal_reviewer"
    CONTENT_EDITOR = "content_editor"
    SOURCE_VERIFIER = "source_verifier"


__all__ = [
    "Base",
    "TimestampMixin",
    "new_uuid",
    "utc_now",
    "SourceVerificationStatus",
    "DocumentStatus",
    "AuthorityVerificationStatus",
    "AdminRole",
    "String",
]
