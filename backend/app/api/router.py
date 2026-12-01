from fastapi import APIRouter
from app.api.v1 import admin, assistant, authorities, complaints, health, laws, rights, search, sources

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health.router)
api_router.include_router(assistant.router)
api_router.include_router(rights.router)
api_router.include_router(laws.router)
api_router.include_router(authorities.router)
api_router.include_router(complaints.router)
api_router.include_router(search.router)
api_router.include_router(sources.router)
api_router.include_router(admin.router)
