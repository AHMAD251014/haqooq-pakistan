from typing import List
from sqlalchemy.orm import Session
from app.ai.gemini_provider import GeminiProvider
from app.ai.provider import AIProvider, EmbeddingProvider
from app.rag.pipeline import run_rag_pipeline
from app.schemas.assistant import AssistantQueryRequest, AssistantQueryResponse
from app.services.complaint_routing_service import match_complaint_authorities


def handle_assistant_query(
    db: Session,
    req: AssistantQueryRequest,
    *,
    ai_provider: AIProvider | None = None,
    embedding_provider: EmbeddingProvider | None = None,
) -> AssistantQueryResponse:
    provider = ai_provider or GeminiProvider()
    emb_provider = embedding_provider or (provider if isinstance(provider, EmbeddingProvider) else GeminiProvider())

    routing = match_complaint_authorities(
        db,
        problem_text=req.question,
        jurisdiction=req.jurisdiction,
    )
    authority_names: List[str] = [
        f"{m['authority'].official_name} ({m['rank']})" for m in routing.get("matches", [])[:3]
    ]

    return run_rag_pipeline(
        db,
        req=req,
        ai_provider=provider,
        embedding_provider=emb_provider,
        authority_names=authority_names,
    )
