import json
import time
from typing import Any, List, Optional
from app.ai.provider import AIProvider, EmbeddingProvider
from app.core.config import get_settings


class GeminiProvider(AIProvider, EmbeddingProvider):
    """Google Gen AI SDK (google-genai) adapter with bounded retries and safe fallback."""

    def __init__(self) -> None:
        self._client = None

    def _get_client(self):
        if self._client is None:
            from google import genai  # Official Google Gen AI Python SDK

            settings = get_settings()
            self._client = genai.Client(api_key=settings.gemini_api_key)
        return self._client

    def is_configured(self) -> bool:
        return get_settings().is_ai_configured

    def embed_text(self, text: str) -> Optional[List[float]]:
        if not self.is_configured():
            return None
        settings = get_settings()
        try:
            client = self._get_client()
            resp = client.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=text[:2000],
            )
            if resp.embeddings and resp.embeddings[0].values:
                return list(resp.embeddings[0].values)
            return None
        except Exception:
            return None

    def generate_structured_legal_answer(
        self,
        *,
        system_instruction: str,
        user_prompt: str,
        response_schema: dict[str, Any],
    ) -> dict[str, Any]:
        if not self.is_configured():
            raise RuntimeError("AI provider is disabled or GEMINI_API_KEY is not configured.")

        from google.genai import types

        settings = get_settings()
        client = self._get_client()
        last_exc: Optional[Exception] = None
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=settings.gemini_chat_model,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        response_mime_type="application/json",
                        response_schema=response_schema,
                    ),
                )
                raw = (response.text or "").strip()
                return json.loads(raw)
            except Exception as exc:
                last_exc = exc
                if attempt == 0:
                    time.sleep(0.35)
        raise RuntimeError(f"Gemini generation failed after bounded retries: {last_exc}")
