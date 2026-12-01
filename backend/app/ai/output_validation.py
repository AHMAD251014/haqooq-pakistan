from typing import List
from app.schemas.assistant import LegalSourceRefSchema


def validate_and_filter_citations(
    cited_source_ids: List[str],
    retrieved_sources: List[dict],
) -> List[LegalSourceRefSchema]:
    valid_map = {
        item["source_id"]: item
        for item in retrieved_sources
        if item.get("verification_status") == "verified"
    }
    validated: List[LegalSourceRefSchema] = []
    seen = set()
    for sid in cited_source_ids:
        if sid in valid_map and sid not in seen:
            seen.add(sid)
            src = valid_map[sid]
            validated.append(
                LegalSourceRefSchema(
                    source_id=src["source_id"],
                    legal_title=src["legal_title"],
                    article_or_section=src["article_or_section"],
                    jurisdiction=src["jurisdiction"],
                    official_source_url=src.get("official_source_url"),
                    document_version=src.get("document_version", "1.0"),
                    last_verified_date=src.get("last_verified_date"),
                    verification_status=src["verification_status"],
                )
            )
    return validated
