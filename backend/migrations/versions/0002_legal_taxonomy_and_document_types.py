"""Add legal taxonomy domains, document types, authority ranks, and supersession fields.

Revision ID: 0002_legal_taxonomy_and_document_types
Revises: 0001_initial_schema
Create Date: 2026-12-01
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0002_legal_taxonomy_and_document_types"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _add_column_if_missing(table: str, column: sa.Column) -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing = {c["name"] for c in inspector.get_columns(table)}
    if column.name not in existing:
        op.add_column(table, column)


def upgrade() -> None:
    # legal_sources additions
    _add_column_if_missing("legal_sources", sa.Column("primary_domain", sa.String(80), nullable=True))
    _add_column_if_missing("legal_sources", sa.Column("subdomain", sa.String(120), nullable=True))
    _add_column_if_missing("legal_sources", sa.Column("topic", sa.String(160), nullable=True))
    _add_column_if_missing("legal_sources", sa.Column("secondary_domains", sa.JSON(), nullable=True))
    _add_column_if_missing(
        "legal_sources", sa.Column("source_authority_rank", sa.Integer(), nullable=False, server_default="70")
    )
    _add_column_if_missing("legal_sources", sa.Column("superseded_by_id", sa.String(36), nullable=True))

    # legal_documents additions
    _add_column_if_missing("legal_documents", sa.Column("primary_domain", sa.String(80), nullable=True))
    _add_column_if_missing("legal_documents", sa.Column("subdomain", sa.String(120), nullable=True))
    _add_column_if_missing("legal_documents", sa.Column("topic", sa.String(160), nullable=True))
    _add_column_if_missing("legal_documents", sa.Column("secondary_domains", sa.JSON(), nullable=True))
    _add_column_if_missing(
        "legal_documents",
        sa.Column("coverage_status", sa.String(40), nullable=False, server_default="sources_collected"),
    )
    _add_column_if_missing(
        "legal_documents", sa.Column("source_authority_rank", sa.Integer(), nullable=False, server_default="70")
    )
    _add_column_if_missing("legal_documents", sa.Column("superseded_by_id", sa.String(36), nullable=True))

    # legal_chunks additions
    _add_column_if_missing("legal_chunks", sa.Column("primary_domain", sa.String(80), nullable=True))
    _add_column_if_missing("legal_chunks", sa.Column("subdomain", sa.String(120), nullable=True))
    _add_column_if_missing("legal_chunks", sa.Column("topic", sa.String(160), nullable=True))
    _add_column_if_missing("legal_chunks", sa.Column("secondary_domains", sa.JSON(), nullable=True))
    _add_column_if_missing(
        "legal_chunks", sa.Column("document_type", sa.String(50), nullable=False, server_default="act")
    )


def downgrade() -> None:
    # Safe non-destructive downgrade policy: preserve existing verified legal corpora and columns
    pass
