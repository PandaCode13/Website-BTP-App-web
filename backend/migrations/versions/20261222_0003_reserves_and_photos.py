"""Add persisted reserves, activity updates, and photo metadata.

Revision ID: 20261222_0003
Revises: 20261221_0002
Create Date: 2026-12-22
"""

from alembic import op
import sqlalchemy as sa

revision = "20261222_0003"
down_revision = "20261221_0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    uuid_type = sa.Uuid(as_uuid=True)
    op.create_table(
        "reserves",
        sa.Column("id", uuid_type, primary_key=True, nullable=False),
        sa.Column("organization_id", uuid_type, sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_by_id", uuid_type, sa.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("title", sa.String(length=240), nullable=False),
        sa.Column("chantier", sa.String(length=180), nullable=False),
        sa.Column("location", sa.String(length=240), nullable=False),
        sa.Column("supervisor", sa.String(length=180), nullable=False),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=False, server_default="a_traiter"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_reserves_organization_id", "reserves", ["organization_id"])
    op.create_index("ix_reserves_status", "reserves", ["status"])

    op.create_table(
        "reserve_updates",
        sa.Column("id", uuid_type, primary_key=True, nullable=False),
        sa.Column("reserve_id", uuid_type, sa.ForeignKey("reserves.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", uuid_type, sa.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("comment", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_reserve_updates_reserve_id", "reserve_updates", ["reserve_id"])

    op.create_table(
        "reserve_photos",
        sa.Column("id", uuid_type, primary_key=True, nullable=False),
        sa.Column("reserve_id", uuid_type, sa.ForeignKey("reserves.id", ondelete="CASCADE"), nullable=False),
        sa.Column("update_id", uuid_type, sa.ForeignKey("reserve_updates.id", ondelete="SET NULL"), nullable=True),
        sa.Column("uploaded_by_id", uuid_type, sa.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("original_name", sa.String(length=255), nullable=False),
        sa.Column("content_type", sa.String(length=100), nullable=False),
        sa.Column("storage_name", sa.String(length=80), nullable=False, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_reserve_photos_reserve_id", "reserve_photos", ["reserve_id"])


def downgrade() -> None:
    op.drop_index("ix_reserve_photos_reserve_id", table_name="reserve_photos")
    op.drop_table("reserve_photos")
    op.drop_index("ix_reserve_updates_reserve_id", table_name="reserve_updates")
    op.drop_table("reserve_updates")
    op.drop_index("ix_reserves_status", table_name="reserves")
    op.drop_index("ix_reserves_organization_id", table_name="reserves")
    op.drop_table("reserves")
