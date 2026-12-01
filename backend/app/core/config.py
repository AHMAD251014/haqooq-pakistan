from functools import lru_cache
import secrets
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Haqooq Pakistan Backend API"
    app_version: str = "2.0.0"
    app_env: str = Field(default="development", alias="APP_ENV")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    database_url: str = Field(
        default="postgresql+psycopg://haqooq_user:change_me_local_only@localhost:5432/haqooq_pakistan",
        alias="DATABASE_URL",
    )
    cors_origins: str = Field(default="http://localhost:3000", alias="CORS_ORIGINS")
    app_url: str = Field(default="", alias="APP_URL")
    custom_domain: str = Field(default="", alias="CUSTOM_DOMAIN")
    vercel_url: str = Field(default="", alias="VERCEL_URL")
    vercel_branch_url: str = Field(default="", alias="VERCEL_BRANCH_URL")
    vercel_project_production_url: str = Field(default="", alias="VERCEL_PROJECT_PRODUCTION_URL")

    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    gemini_chat_model: str = Field(default="gemini-4-hydrogen", alias="GEMINI_CHAT_MODEL")
    gemini_embedding_model: str = Field(default="gemini-embedding-2", alias="GEMINI_EMBEDDING_MODEL")
    embedding_dimensions: int = Field(default=768, alias="EMBEDDING_DIMENSIONS")
    ai_enabled: bool = Field(default=True, alias="AI_ENABLED")
    ai_timeout_seconds: int = Field(default=25, alias="AI_TIMEOUT_SECONDS")

    jwt_secret_key: str = Field(default_factory=lambda: secrets.token_urlsafe(32), alias="JWT_SECRET_KEY")
    jwt_algorithm: str = Field(default="HS256", alias="JWT_ALGORITHM")
    access_token_expire_minutes: int = Field(default=60, alias="ACCESS_TOKEN_EXPIRE_MINUTES")
    rate_limit_requests_per_minute: int = Field(default=30, alias="RATE_LIMIT_REQUESTS_PER_MINUTE")

    @property
    def cors_origin_list(self) -> List[str]:
        origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        if self.app_url and self.app_url.strip() != "MY_APP_URL":
            origins.append(self.app_url.strip())
        clean_custom = self.custom_domain.strip().removeprefix("https://").removeprefix("http://").split("/")[0]
        bare_custom = clean_custom.removeprefix("www.")
        if bare_custom:
            origins.append(f"https://{bare_custom}")
            origins.append(f"https://www.{bare_custom}")
        for host in (self.vercel_url, self.vercel_branch_url, self.vercel_project_production_url):
            clean = host.strip()
            if clean:
                origins.append(clean if clean.startswith("http") else f"https://{clean}")
        return list(dict.fromkeys(origins))

    @property
    def is_ai_configured(self) -> bool:
        return self.ai_enabled and bool(self.gemini_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
