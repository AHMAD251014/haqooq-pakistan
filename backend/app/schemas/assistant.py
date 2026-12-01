from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class LegalSourceRefSchema(BaseModel):
    source_id: str
    legal_title: str
    article_or_section: str
    jurisdiction: str
    official_source_url: Optional[str] = None
    document_version: str = "1.0"
    last_verified_date: Optional[str] = None
    verification_status: str


class AssistantQueryRequest(BaseModel):
    question: str = Field(min_length=3, max_length=2000)
    input_language: Literal["auto", "en", "ur", "sd", "ps", "pa", "roman_ur", "roman_pa", "mixed"] = "auto"
    preferred_answer_language: Literal["en", "ur", "sd", "ps", "pa", "roman_ur"] = "en"
    jurisdiction: Literal["federal", "sindh", "punjab", "kp", "balochistan", "ict", "gb", "ajk"] = "federal"
    city: Optional[str] = Field(default=None, max_length=80)
    response_mode: Literal["simple", "advanced"] = "simple"
    conversation_id: Optional[str] = Field(default=None, max_length=64)


class AssistantQueryResponse(BaseModel):
    language: str
    detected_input_language: str
    jurisdiction: str
    summary: str
    situation_understanding: str
    possible_rights: List[str]
    relevant_laws: List[str]
    practical_steps: List[str]
    complaint_authorities: List[str]
    evidence_checklist: List[str]
    professional_assistance: str
    requires_clarification: bool = False
    clarification_question: Optional[str] = None
    emergency: bool = False
    insufficient_evidence: bool = False
    sources: List[LegalSourceRefSchema] = Field(default_factory=list)
    legal_disclaimer: str


class AssistantFeedbackRequest(BaseModel):
    category: str = Field(default="general_question", max_length=40)
    subject: str = Field(default="Assistant Feedback", max_length=120)
    message: str = Field(min_length=5, max_length=1500)
