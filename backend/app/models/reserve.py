from datetime import date, datetime, timezone
from uuid import UUID, uuid4

from sqlalchemy import Date, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.core.database import Base


class Reserve(Base):
    __tablename__ = "reserves"

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    organization_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False
    )
    created_by_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    chantier: Mapped[str] = mapped_column(String(180), nullable=False)
    location: Mapped[str] = mapped_column(String(240), nullable=False)
    supervisor: Mapped[str] = mapped_column(String(180), nullable=False)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="a_traiter", index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False
    )

    organization: Mapped["Organization"] = relationship()
    updates: Mapped[list["ReserveUpdate"]] = relationship(
        back_populates="reserve", cascade="all, delete-orphan", order_by="ReserveUpdate.created_at"
    )
    photos: Mapped[list["ReservePhoto"]] = relationship(
        back_populates="reserve", cascade="all, delete-orphan", order_by="ReservePhoto.created_at"
    )


class ReserveUpdate(Base):
    __tablename__ = "reserve_updates"

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    reserve_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("reserves.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    comment: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    reserve: Mapped[Reserve] = relationship(back_populates="updates")
    user: Mapped["User"] = relationship()


class ReservePhoto(Base):
    __tablename__ = "reserve_photos"

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    reserve_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("reserves.id", ondelete="CASCADE"), index=True, nullable=False
    )
    update_id: Mapped[UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("reserve_updates.id", ondelete="SET NULL"), nullable=True
    )
    uploaded_by_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    original_name: Mapped[str] = mapped_column(String(255), nullable=False)
    content_type: Mapped[str] = mapped_column(String(100), nullable=False)
    storage_name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    reserve: Mapped[Reserve] = relationship(back_populates="photos")
