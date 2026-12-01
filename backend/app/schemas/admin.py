from typing import Optional
from pydantic import BaseModel, Field


class AdminLoginRequest(BaseModel):
    username: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str


class RegisterSourceRequest(BaseModel):
    source_title: str = Field(min_length=3, max_length=300)
    official_organization: str = Field(min_length=3, max_length=200)
    source_type: str = "act"
    original_url: Optional[str] = None
    jurisdiction_id: str = "federal"
    notes: Optional[str] = None


class CreateDocumentRequest(BaseModel):
    source_id: str
    official_title: str = Field(min_length=3, max_length=350)
    short_title: str = Field(min_length=2, max_length=160)
    document_type: str = "act"
    jurisdiction_id: str = "federal"
    year: Optional[int] = None
    legal_category: str = "constitution"
    issuing_authority: str
    section_heading: str
    article_or_section: str
    original_legal_text: str
    simple_explanation: Optional[str] = None


class ReviewDecisionRequest(BaseModel):
    decision: str  # approved, rejected, outdated
    review_notes: Optional[str] = None


class AuthorityVerifyRequest(BaseModel):
    verification_status: str
    official_website: Optional[str] = None
    official_complaint_portal: Optional[str] = None
    notes: Optional[str] = None
