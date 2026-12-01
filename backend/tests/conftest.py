import sys
from pathlib import Path
from typing import Any
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ensure backend/ is on sys.path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.admin.seed_data.seed import seed_reference_data  # noqa: E402
from app.ai.provider import AIProvider, EmbeddingProvider  # noqa: E402
from app.models import Base  # noqa: E402


class MockAIProvider(AIProvider, EmbeddingProvider):
    def __init__(self, configured: bool = True, inject_fake_citation: bool = False):
        self._configured = configured
        self._inject_fake = inject_fake_citation

    def is_configured(self) -> bool:
        return self._configured

    def embed_text(self, text: str):
        return [0.1] * 8

    def generate_structured_legal_answer(self, *, system_instruction: str, user_prompt: str, response_schema: dict[str, Any]) -> dict[str, Any]:
        cites = ["src-const-1973"]
        if self._inject_fake:
            cites.append("fabricated-fake-source-999")
        return {
            "summary": "Constitutional arrest and privacy safeguards protect citizens.",
            "situation_understanding": "Police stop and phone check inquiry.",
            "possible_rights": ["Right to dignity and privacy (Article 14)", "Right to arrest grounds (Article 10)"],
            "relevant_laws": ["Constitution of Pakistan 1973"],
            "practical_steps": ["Stay calm and ask politely for the lawful basis."],
            "evidence_checklist": ["Note officer details and time."],
            "professional_assistance": "Consult a licensed Pakistani advocate if detained.",
            "cited_source_ids": cites,
            "requires_clarification": False,
            "clarification_question": None,
            "insufficient_evidence": False,
        }


@pytest.fixture
def db_session():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    session = TestingSession()
    seed_reference_data(session)
    try:
        yield session
    finally:
        session.close()
