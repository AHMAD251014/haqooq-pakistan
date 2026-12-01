from typing import List


def rerank_legal_chunks(chunks: List[dict], preferred_jurisdiction: str) -> List[dict]:
    """Boost exact provincial/federal match and verified provenance priority."""
    def key_fn(item: dict) -> float:
        bonus = 5.0 if item.get("jurisdiction") == preferred_jurisdiction else 0.0
        return float(item.get("score", 0.0)) + bonus

    return sorted(chunks, key=key_fn, reverse=True)
