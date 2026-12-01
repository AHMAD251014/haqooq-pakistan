from typing import List
from app.ai.output_validation import validate_and_filter_citations
from app.schemas.assistant import LegalSourceRefSchema


def verify_citations(cited_ids: List[str], retrieved_chunks: List[dict]) -> List[LegalSourceRefSchema]:
    return validate_and_filter_citations(cited_ids, retrieved_chunks)
