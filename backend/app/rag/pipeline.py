from typing import List, Optional
from sqlalchemy.orm import Session
from app.ai.language_detection import normalize_for_retrieval
from app.ai.provider import AIProvider, EmbeddingProvider
from app.legal.classification_service import classify_legal_query
from app.legal.legal_rules import detect_emergency
from app.legal.legal_validation import validate_generated_answer, validate_retrieval_alignment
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

    # 1. Multi-label domain classification BEFORE retrieval
    classification = classify_legal_query(clean_q, explicit_jurisdiction=req.jurisdiction).to_dict()

    query_vector = (
        embedding_provider.embed_text(retrieval_query)
        if not injection_flagged and embedding_provider.is_configured()
        else None
    )

    retrieved = retrieve_verified_chunks(
        db,
        query_text=retrieval_query,
        jurisdiction=req.jurisdiction,
        classification=classification,
        query_vector=query_vector,
        strict_domain_only=False,
        limit=5,
    )
    reranked = rerank_legal_chunks(
        retrieved,
        req.jurisdiction,
        classification=classification,
        query_text=clean_q,
    )

    # 2. Automatic Retrieval Alignment Validation + Strict-Domain Retry
    alignment = validate_retrieval_alignment(
        classification=classification,
        retrieved_chunks=reranked,
        requested_jurisdiction=req.jurisdiction,
    )
    if not alignment.passed and alignment.action == "retry_strict_domain":
        strict_retrieved = retrieve_verified_chunks(
            db,
            query_text=retrieval_query,
            jurisdiction=req.jurisdiction,
            classification=classification,
            query_vector=query_vector,
            strict_domain_only=True,
            limit=5,
        )
        reranked = rerank_legal_chunks(
            strict_retrieved,
            req.jurisdiction,
            classification=classification,
            query_text=clean_q,
        )
        alignment = validate_retrieval_alignment(
            classification=classification,
            retrieved_chunks=reranked,
            requested_jurisdiction=req.jurisdiction,
        )

    channels = authority_names or []
    clarifications: List[str] = classification.get("required_clarifications") or []

    # Abstain honestly if strict retry still failed alignment
    if not alignment.passed or not reranked:
        return _build_abstention_or_clarification_response(
            req=req,
            detected_lang=detected_lang,
            is_emergency=is_emergency,
            channels=channels,
            classification=classification,
            clarification_question=clarifications[0] if clarifications else None,
        )

    # Retrieval-only or prompt-injection safe mode
    if injection_flagged or not ai_provider.is_configured():
        return _build_retrieval_only_response(
            req=req,
            detected_lang=detected_lang,
            is_emergency=is_emergency,
            retrieved=reranked,
            channels=channels,
            injection_flagged=injection_flagged,
            clarification_question=clarifications[0] if clarifications else None,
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
            classification=classification,
        )
        cited = verify_citations(generated.get("cited_source_ids", []), reranked)
        answer_ok, _val_err = validate_generated_answer(
            classification=classification,
            answer_text_summary=f"{generated.get('summary', '')} {generated.get('situation_understanding', '')}",
            cited_sources=cited,
            retrieved_chunks=reranked,
        )
        if not answer_ok:
            # Never allow LLM hallucinations/domain drift to override validation
            return _build_retrieval_only_response(
                req=req,
                detected_lang=detected_lang,
                is_emergency=is_emergency,
                retrieved=reranked,
                channels=channels,
                injection_flagged=False,
                clarification_question=clarifications[0] if clarifications else None,
            )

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
            requires_clarification=bool(generated.get("requires_clarification", False) or bool(clarifications)),
            clarification_question=generated.get("clarification_question") or (clarifications[0] if clarifications else None),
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
            clarification_question=clarifications[0] if clarifications else None,
        )


def _build_abstention_or_clarification_response(
    *,
    req: AssistantQueryRequest,
    detected_lang: str,
    is_emergency: bool,
    channels: List[str],
    classification: dict,
    clarification_question: Optional[str],
) -> AssistantQueryResponse:
    summary = (
        f"Verified legal sources for {classification.get('primary_domain', 'this domain')} "
        "in the selected jurisdiction are not yet sufficiently verified in the database to confirm statutory details."
    )
    return AssistantQueryResponse(
        language=req.preferred_answer_language,
        detected_input_language=detected_lang,
        jurisdiction=req.jurisdiction,
        summary=summary,
        situation_understanding=summary,
        possible_rights=[],
        relevant_laws=[],
        practical_steps=[
            "Avoid acting on unverified summaries; check the official gazette or regulatory portal for your province/territory.",
            "Consult a licensed advocate in Pakistan for jurisdiction-specific statutory confirmation.",
        ],
        complaint_authorities=channels,
        evidence_checklist=["Dated written agreements, bills, receipts, or official notices"],
        professional_assistance="Consult a licensed Pakistani advocate or relevant regulator consumer office.",
        requires_clarification=bool(clarification_question),
        clarification_question=clarification_question,
        emergency=is_emergency,
        insufficient_evidence=True,
        sources=[],
        legal_disclaimer=DEFAULT_DISCLAIMER,
    )


def _build_retrieval_only_response(
    *,
    req: AssistantQueryRequest,
    detected_lang: str,
    is_emergency: bool,
    retrieved: List[dict],
    channels: List[str],
    injection_flagged: bool,
    clarification_question: Optional[str] = None,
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
        "Verified statutory and regulatory matches retrieved for your question."
        if not insufficient
        else "Insufficient verified legal sources in the database to confirm statutory details for this query."
    )
    if injection_flagged:
        summary = "Security filter engaged: processed via verified statutory retrieval only."

    steps: List[str] = []
    if is_emergency:
        steps.append("Immediate safety first: contact Police Emergency 15 or Human Rights Helpline 1099.")
    steps.append("Preserve dates, consumer reference numbers, uncropped screenshots, written notices, and official receipts.")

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
        evidence_checklist=["Dated factual notes", "Uncropped screenshots, utility bills, or official notices"],
        professional_assistance="Consult a licensed advocate in Pakistan for case-specific legal representation.",
        requires_clarification=bool(clarification_question),
        clarification_question=clarification_question,
        emergency=is_emergency,
        insufficient_evidence=insufficient,
        sources=sources,
        legal_disclaimer=DEFAULT_DISCLAIMER,
    )
