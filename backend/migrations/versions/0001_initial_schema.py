"""Initial Haqooq Pakistan schema with pgvector support.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-11-30
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from app.models import Base

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute(sa.text("CREATE EXTENSION IF NOT EXISTS vector"))
    Base.metadata.create_all(bind=bind)
    if bind.dialect.name == "postgresql":
        op.execute(
            sa.text(
                "CREATE INDEX IF NOT EXISTS ix_legal_chunks_fts "
                "ON legal_chunks USING gin (to_tsvector('english', chunk_content))"
            )
        )


def downgrade() -> None:
    # Safe non-destructive downgrade policy: do not drop populated volumes/data automatically
    pass
