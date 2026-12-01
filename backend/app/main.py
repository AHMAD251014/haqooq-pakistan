import logging
import time
import uuid
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.router import api_router
from app.core.config import get_settings
from app.core.exceptions import HaqooqError
from app.core.logging import configure_logging
from app.security.pii_redaction import redact_pii

configure_logging()
logger = logging.getLogger("haqooq.api")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url="/docs",
        openapi_url="/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
    )

    @app.middleware("http")
    async def structured_request_logging(request: Request, call_next):
        request_id = str(uuid.uuid4())[:8]
        started = time.monotonic()
        response = await call_next(request)
        duration_ms = round((time.monotonic() - started) * 1000, 2)
        response.headers["X-Request-Id"] = request_id
        logger.info(
            "api_request",
            extra={
                "request_id": request_id,
                "endpoint": redact_pii(request.url.path),
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        return response

    @app.exception_handler(HaqooqError)
    async def handle_haqooq_error(_req: Request, exc: HaqooqError):
        return JSONResponse(status_code=exc.status_code, content={"error": exc.error_code, "message": exc.message})

    app.include_router(api_router)
    return app


app = create_app()
