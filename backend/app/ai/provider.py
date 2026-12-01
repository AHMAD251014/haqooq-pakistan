from abc import ABC, abstractmethod
from typing import Any, List, Optional


class EmbeddingProvider(ABC):
    @abstractmethod
    def is_configured(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    def embed_text(self, text: str) -> Optional[List[float]]:
        raise NotImplementedError


class AIProvider(ABC):
    @abstractmethod
    def is_configured(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    def generate_structured_legal_answer(
        self,
        *,
        system_instruction: str,
        user_prompt: str,
        response_schema: dict[str, Any],
    ) -> dict[str, Any]:
        raise NotImplementedError
