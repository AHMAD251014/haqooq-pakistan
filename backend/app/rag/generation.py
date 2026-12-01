from typing import List, Optional
from app.ai.prompt_templates import (
    LEGAL_RESPONSE_JSON_SCHEMA,
    build_rag_user_prompt,
    build_system_instruction,
)
from app.ai.provider import AIProvider


def generate_grounded_response(
    provider: AIProvider,
    *,
    question: str,
    detected_input_language: str,
    answer_language: str,
    jurisdiction: str,
    city: str | None,
    response_mode: str,
    is_emergency: bool,
    evidence_items: List[dict],
    classification: Optional[dict] = None,
) -> dict:
    system_instruction = build_system_instruction(response_mode, answer_language, is_emergency)
    user_prompt = build_rag_user_prompt(
        question=question,
        detected_input_language=detected_input_language,
        answer_language=answer_language,
        jurisdiction=jurisdiction,
        city=city,
        evidence_items=evidence_items,
        classification=classification,
    )
    return provider.generate_structured_legal_answer(
        system_instruction=system_instruction,
        user_prompt=user_prompt,
        response_schema=LEGAL_RESPONSE_JSON_SCHEMA,
    )
