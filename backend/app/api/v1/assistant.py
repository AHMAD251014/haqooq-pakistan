from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.assistant import (
    AssistantFeedbackRequest,
    AssistantQueryRequest,
    AssistantQueryResponse,
)
from app.security.rate_limit import assistant_rate_limiter, enforce_rate_limit
from app.services.assistant_service import handle_assistant_query

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/query", response_model=AssistantQueryResponse)
def query_assistant(
    payload: AssistantQueryRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    enforce_rate_limit(request, assistant_rate_limiter)
    return handle_assistant_query(db, payload)


@router.post("/feedback")
def submit_feedback(payload: AssistantFeedbackRequest):
    # Stateless acknowledgement without storing personal user details or sensitive query logs
    return {
        "accepted": True,
        "category": payload.category,
        "subject": payload.subject,
    }
