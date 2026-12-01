from app.ai.language_detection import detect_input_language
from app.rag.pipeline import run_rag_pipeline
from app.schemas.assistant import AssistantQueryRequest
from tests.conftest import MockAIProvider


def test_multilingual_detection():
    assert detect_input_language("Police wala mera phone check karna chahta hai") == "roman_ur"
    assert detect_input_language("پولیس نے مجھے روکا ہے") == "ur"
    assert detect_input_language("پوليس مون کي روڪيو آهي") == "sd"
    assert detect_input_language("پولیسو زه درولی یم") == "ps"


def test_rag_strips_fabricated_citations(db_session):
    req = AssistantQueryRequest(
        question="Police wala mera phone check karna chahta hai",
        preferred_answer_language="en",
        jurisdiction="punjab",
    )
    mock = MockAIProvider(configured=True, inject_fake_citation=True)
    resp = run_rag_pipeline(db_session, req=req, ai_provider=mock, embedding_provider=mock)
    cited_ids = [s.source_id for s in resp.sources]
    assert "src-const-1973" in cited_ids
    assert "fabricated-fake-source-999" not in cited_ids


def test_rag_abstains_when_insufficient_evidence(db_session):
    req = AssistantQueryRequest(
        question="xzqplm unmapped obscure statute query 9999",
        preferred_answer_language="en",
        jurisdiction="federal",
    )
    mock = MockAIProvider(configured=False)
    resp = run_rag_pipeline(db_session, req=req, ai_provider=mock, embedding_provider=mock)
    assert resp.insufficient_evidence is True
    assert resp.sources == []
