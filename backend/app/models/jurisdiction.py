from typing import Optional
from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class Jurisdiction(Base, TimestampMixin):
    __tablename__ = "jurisdictions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    jurisdiction_type: Mapped[str] = mapped_column(String(32), nullable=False)  # federal, province, territory, azad_kashmir
    parent_id: Mapped[Optional[str]] = mapped_column(ForeignKey("jurisdictions.id"), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    cities: Mapped[list["CityDistrict"]] = relationship(back_populates="jurisdiction", cascade="all, delete-orphan")


class CityDistrict(Base, TimestampMixin):
    __tablename__ = "cities_districts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    jurisdiction_id: Mapped[str] = mapped_column(ForeignKey("jurisdictions.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    district_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    tehsil_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    jurisdiction: Mapped["Jurisdiction"] = relationship(back_populates="cities")
