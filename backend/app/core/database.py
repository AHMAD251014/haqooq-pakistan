import os
from collections.abc import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker
from app.core.config import get_settings

settings = get_settings()

engine_kwargs = {"pool_pre_ping": True}
if not settings.database_url.startswith("sqlite"):
    if os.environ.get("VERCEL"):
        engine_kwargs.update({"pool_size": 2, "max_overflow": 3})
    else:
        engine_kwargs.update({"pool_size": 10, "max_overflow": 20})

engine = create_engine(settings.database_url, **engine_kwargs)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_health(db: Session) -> dict:
    db.execute(text("SELECT 1"))
    pgvector_enabled = False
    dialect = db.bind.dialect.name if db.bind else "unknown"
    if dialect == "postgresql":
        row = db.execute(text("SELECT 1 FROM pg_extension WHERE extname = 'vector'")).first()
        pgvector_enabled = row is not None
    return {
        "database_connected": True,
        "dialect": dialect,
        "pgvector_enabled": pgvector_enabled,
    }
