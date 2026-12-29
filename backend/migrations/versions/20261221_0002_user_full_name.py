"""Add user full names.

Revision ID: 20261221_0002
Revises: 20261214_0001
Create Date: 2026-12-21
"""

from alembic import op
import sqlalchemy as sa

revision = "20261221_0002"
down_revision = "20261214_0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    columns = {column["name"] for column in sa.inspect(bind).get_columns("users")}
    if "full_name" not in columns:
        op.add_column("users", sa.Column("full_name", sa.String(length=160), nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    columns = {column["name"] for column in sa.inspect(bind).get_columns("users")}
    if "full_name" in columns:
        op.drop_column("users", "full_name")
