from sqlalchemy.orm import Session
from app.admin.seed_data.seed import seed_reference_data
from app.ai.gemini_provider import GeminiProvider
from app.rag.ingestion.pipeline import ingest_legal_file


def seed_all(db: Session) -> None:
    seed_reference_data(db)


def ingest_from_cli(
    db: Session,
    *,
    source_title: str,
    official_organization: str,
    source_type: str,
    official_url: str | None,
    jurisdiction_id: str,
    file_path: str,
    short_title: str,
    legal_category: str,
) -> str:
    doc = ingest_legal_file(
        db,
        source_title=source_title,
        official_organization=official_organization,
        source_type=source_type,
        official_url=official_url,
        jurisdiction_id=jurisdiction_id,
        file_path=file_path,
        short_title=short_title,
        legal_category=legal_category,
        embedding_provider=GeminiProvider(),
    )
    return doc.id
