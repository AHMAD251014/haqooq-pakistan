from typing import List, Optional
from pydantic import BaseModel


class LawSectionOut(BaseModel):
    id: str
    document_id: str
    article_number: Optional[str] = None
    section_number: Optional[str] = None
    heading: str
    original_legal_text: str
    simple_explanation: Optional[str] = None
    jurisdiction_id: str
    page_number: Optional[str] = None
    verification_status: str


class LawDocumentOut(BaseModel):
    id: str
    official_title: str
    short_title: str
    document_type: str
    jurisdiction_id: str
    year: Optional[int] = None
    legal_category: str
    issuing_authority: str
    official_source_url: Optional[str] = None
    current_status: str
    verification_status: str
    sections: List[LawSectionOut] = []
