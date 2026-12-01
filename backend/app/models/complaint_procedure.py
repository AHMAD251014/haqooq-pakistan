from typing import Optional
from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin, new_uuid


class ComplaintProcedure(Base, TimestampMixin):
    __tablename__ = "complaint_procedures"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    authority_id: Mapped[str] = mapped_column(
        ForeignKey("complaint_authorities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    step_number: Mapped[int] = mapped_column(Integer, nullable=False)
    language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)
    instruction_text: Mapped[str] = mapped_column(Text, nullable=False)
    estimated_timeline: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    authority: Mapped["ComplaintAuthority"] = relationship(back_populates="procedures")
