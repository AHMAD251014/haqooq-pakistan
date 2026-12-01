from typing import List, Optional
from pydantic import BaseModel


class AuthorityContactOut(BaseModel):
    contact_type: str
    label: str
    value: str
    is_verified: bool


class AuthorityOut(BaseModel):
    id: str
    slug: str
    official_name: str
    short_name: Optional[str] = None
    organization_type: str
    level: str
    description: str
    legal_mandate: str
    official_website: Optional[str] = None
    official_complaint_portal: Optional[str] = None
    verification_status: str
    last_verified_date: Optional[str] = None
    jurisdictions: List[str] = []
    categories: List[str] = []
    contacts: List[AuthorityContactOut] = []


class AuthorityMatchRequest(BaseModel):
    problem_text: str = ""
    category: Optional[str] = None
    jurisdiction: str = "all"
    city_or_district: Optional[str] = None
    respondent_type: Optional[str] = None
    previous_complaint_status: Optional[str] = None
    urgency: str = "normal"


class AuthorityMatchItem(BaseModel):
    authority: AuthorityOut
    rank: str
    score: int
    reason: str
    prior_steps: List[str] = []
    official_sources: List[str] = []


class AuthorityMatchResponse(BaseModel):
    detected_category: Optional[str] = None
    suggested_respondent: Optional[str] = None
    is_emergency: bool = False
    emergency_guidance: Optional[str] = None
    requires_clarification: bool = False
    clarification_question: Optional[str] = None
    matches: List[AuthorityMatchItem] = []


class ComplaintPrepareRequest(BaseModel):
    authority_slug: str
    subject: str
    description: str
    jurisdiction: str
    city_or_district: Optional[str] = None


class ComplaintPrepareResponse(BaseModel):
    draft_only: bool = True
    submitted_externally: bool = False
    authority_name: str
    prepared_summary: str
