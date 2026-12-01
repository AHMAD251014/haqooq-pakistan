from typing import List, Optional
from pydantic import BaseModel


class RightCategoryOut(BaseModel):
    id: str
    slug: str
    title: dict[str, str]
    description: dict[str, str]


class RightTopicOut(BaseModel):
    slug: str
    category_slug: str
    jurisdictions: List[str]
    title: dict[str, str]
    simple_intro: dict[str, str]
    advanced_overview: Optional[dict[str, str]] = None
    verification_status: str
