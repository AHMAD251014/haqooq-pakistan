from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.ai.gemini_provider import GeminiProvider
from app.core.config import get_settings
from app.core.database import check_db_health, get_db

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
    }


@router.get("/db-health")
def db_health_check(db: Session = Depends(get_db)):
    try:
        return {"status": "ok", **check_db_health(db)}
    except Exception as exc:
        return {"status": "degraded", "database_connected": False, "error": str(exc)}


@router.get("/info")
def service_info():
    settings = get_settings()
    ai = GeminiProvider()
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "ai_provider": "gemini",
        "ai_configured": ai.is_configured(),
        "chat_model": settings.gemini_chat_model,
        "embedding_model": settings.gemini_embedding_model,
        "supported_languages": ["en", "ur", "sd", "ps", "pa", "roman_ur", "roman_pa", "mixed"],
    }
