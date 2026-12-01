from typing import List, Optional
from app.legal.taxonomy import DOCUMENT_TYPES


def rerank_legal_chunks(
    chunks: List[dict],
    preferred_jurisdiction: str,
    classification: Optional[dict] = None,
    query_text: str = "",
) -> List[dict]:
    """
    Domain-aware, authority-ranked, and regionally aware reranker.
    Prevents unrelated statutes from outranking primary-domain sources or regional utility portals.
    """
    primary_domain = (classification or {}).get("primary_domain")
    secondary_domains = set((classification or {}).get("secondary_domains") or [])
    q_lower = (query_text or "").lower()

    def key_fn(item: dict) -> float:
        score = float(item.get("score", 0.0))

        # Exact jurisdiction bonus
        jur = item.get("jurisdiction", "federal")
        if jur == preferred_jurisdiction:
            score += 6.0
        elif jur == "federal":
            score += 2.0

        # Domain alignment boost
        item_primary = item.get("primary_domain")
        item_secondaries = set(item.get("secondary_domains") or [])
        if primary_domain:
            if item_primary == primary_domain:
                score += 18.0
            elif primary_domain in item_secondaries:
                score += 8.0
            elif item_primary and item_primary in secondary_domains:
                score += 5.0

        # Authority rank weighting (Act/Ordinance > Regulations > Approved Contracts > FAQ)
        doc_type = item.get("document_type", "act")
        rank = DOCUMENT_TYPES.get(doc_type, {}).get("authority_rank", 60)
        score += rank * 0.12

        # Regional utility disambiguation (SSGC for Sindh/Balochistan, SNGPL for Punjab/KP/ICT)
        src_id = item.get("source_id", "")
        if "ssgc" in q_lower and "ssgc" in src_id:
            score += 14.0
        elif "sngpl" in q_lower and "sngpl" in src_id:
            score += 14.0
        elif preferred_jurisdiction in ("sindh", "balochistan") and "ssgc" in src_id:
            score += 6.0
        elif preferred_jurisdiction in ("punjab", "kp", "ict") and "sngpl" in src_id:
            score += 6.0

        return score

    return sorted(chunks, key=key_fn, reverse=True)
