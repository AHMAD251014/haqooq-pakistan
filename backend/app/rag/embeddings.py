from typing import List, Optional
from app.ai.provider import EmbeddingProvider
from app.core.config import get_settings


def generate_chunk_embedding(provider: EmbeddingProvider, content: str) -> tuple[Optional[List[float]], Optional[str], Optional[int]]:
    if not provider.is_configured():
        return None, None, None
    vec = provider.embed_text(content)
    if vec is None:
        return None, None, None
    settings = get_settings()
    return vec, settings.gemini_embedding_model, len(vec)
