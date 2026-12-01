from typing import List, Optional
from sqlalchemy.orm import Session
from app.ai.language_detection import normalize_for_retrieval
from app.ai.provider import AIProvider, EmbeddingProvider
from app.legal.legal_rules import detect_emergency
from app.rag.citations import verify_citations
from app.rag.generation import generate_grounded_response
from app.rag.reranking import rerank_legal_chunks
from app.rag.retrieval import retrieve_verified_chunks
from app.schemas.assistant import AssistantQueryRequest, AssistantQueryResponse, LegalSourceRefSchema
from app.security.input_validation import sanitize_user_text
from app.security.prompt_injection import detect_prompt_injection


DEFAULT_DISCLAIMER = (
    "Haqooq Pakistan provides general legal information grounded in tracked sources and is not a law firm or "
    "substitute for qualified Pakistani legal advice."
)


def run_rag_pipeline(
    db: Session,
    *,
    req: AssistantQueryRequest,
    ai_provider: AIProvider,
    embedding_provider: EmbeddingProvider,
    authority_names: Optional[List[str]] = None,
) -> AssistantQueryResponse:
    clean_q = sanitize_user_text(req.question, 2000)
    injection_flagged, _ = detect_prompt_injection(clean_q)
    detected_lang, retrieval_query = normalize_for_retrieval(clean_q, req.input_language)
    is_emergency = detect_emergency(clean_q)

    query_vector = (
        embedding_provider.embed_text(retrieval_query)
        if not injection_flagged and embedding_provider.is_configured()
        else None
    )

    retrieved = retrieve_verified_chunks(
        db,
        query_text=retrieval_query,
        jurisdiction=req.jurisdiction,
        query_vector=query_vector,
        limit=5,
    )
    reranked = rerank_legal_chunks(retrieved, req.jurisdiction)
    channels = authority_names or []

    # Retrieval-only or prompt-injection safe mode
    if injection_flagged or not ai_provider.is_configured():
        return _build_retrieval_only_response(
            req=req,
            detected_lang=detected_lang,
            is_emergency=is_emergency,
            retrieved=reranked,
            channels=channels,
            injection_flagged=injection_flagged,
        )

    try:
        generated = generate_grounded_response(
            ai_provider,
            question=clean_q,
            detected_input_language=detected_lang,
            answer_language=req.preferred_answer_language,
            jurisdiction=req.jurisdiction,
            city=req.city,
            response_mode=req.response_mode,
            is_emergency=is_emergency,
            evidence_items=reranked,
        )
        cited = verify_citations(generated.get("cited_source_ids", []), reranked)
        insufficient = bool(generated.get("insufficient_evidence", False)) or len(cited) == 0

        return AssistantQueryResponse(
            language=req.preferred_answer_language,
            detected_input_language=detected_lang,
            jurisdiction=req.jurisdiction,
            summary=generated.get("summary", ""),
            situation_understanding=generated.get("situation_understanding", ""),
            possible_rights=generated.get("possible_rights", []),
            relevant_laws=generated.get("relevant_laws", []),
            practical_steps=generated.get("practical_steps", []),
            complaint_authorities=channels,
            evidence_checklist=generated.get("evidence_checklist", []),
            professional_assistance=generated.get("professional_assistance", ""),
            requires_clarification=bool(generated.get("requires_clarification", False)),
            clarification_question=generated.get("clarification_question"),
            emergency=is_emergency,
            insufficient_evidence=insufficient,
            sources=cited,
            legal_disclaimer=DEFAULT_DISCLAIMER,
        )
    except Exception:
        return _build_retrieval_only_response(
            req=req,
            detected_lang=detected_lang,
            is_emergency=is_emergency,
            retrieved=reranked,
            channels=channels,
            injection_flagged=False,
        )


def _build_retrieval_only_response(
    *,
    req: AssistantQueryRequest,
    detected_lang: str,
    is_emergency: bool,
    retrieved: List[dict],
    channels: List[str],
    injection_flagged: bool,
) -> AssistantQueryResponse:
    sources = [
        LegalSourceRefSchema(
            source_id=item["source_id"],
            legal_title=item["legal_title"],
            article_or_section=item["article_or_section"],
            jurisdiction=item["jurisdiction"],
            official_source_url=item.get("official_source_url"),
            document_version=item.get("document_version", "1.0"),
            last_verified_date=item.get("last_verified_date"),
            verification_status=item["verification_status"],
        )
        for item in retrieved
    ]
    insufficient = len(sources) == 0
    summary = (
        "Verified statutory matches retrieved for your question."
        if not insufficient
        else "Insufficient verified legal sources in the database to confirm statutory details for this query."
    )
    if injection_flagged:
        summary = "Security filter engaged: processed via verified statutory retrieval only."

    steps: List[str] = []
    if is_emergency:
        steps.append("Immediate safety first: contact Police Emergency 15 or Human Rights Helpline 1099.")
    steps.append("Preserve dates, uncropped screenshots, written notices, and official receipts.")

    return AssistantQueryResponse(
        language=req.preferred_answer_language,
        detected_input_language=detected_lang,
        jurisdiction=req.jurisdiction,
        summary=summary,
        situation_understanding=retrieved[0]["excerpt"] if retrieved else summary,
        possible_rights=[item["article_or_section"] for item in retrieved] if retrieved else [],
        relevant_laws=[f"{item['legal_title']} ({item['article_or_section']})" for item in retrieved],
        practical_steps=steps,
        complaint_authorities=channels,
        evidence_checklist=["Dated factual notes", "Uncropped screenshots or official notices"],
        professional_assistance="Consult a licensed advocate in Pakistan for case-specific legal representation.",
        requires_clarification=False,
        clarification_question=None,
        emergency=is_emergency,
        insufficient_evidence=insufficient,
        sources=sources,
        legal_disclaimer=DEFAULT_DISCLAIMER,
    )
