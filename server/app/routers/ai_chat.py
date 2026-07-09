from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_optional_current_user
from app.models import User
from app.schemas import AiChatRequest, AiChatResponse
from app.services.ai_gateway import AiGatewayError, call_ai_chat
from app.services.audit import write_audit


router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/chat", response_model=AiChatResponse)
async def chat(
    payload: AiChatRequest,
    request: Request,
    user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> AiChatResponse:
    try:
        reply, model, provider = await call_ai_chat(
            db,
            message=payload.message,
            history=payload.history,
            reasoning_level=payload.reasoning_level,
        )
    except AiGatewayError as exc:
        write_audit(
            db,
            request,
            user,
            action="ai.chat.failed",
            resource_type="ai",
            details={"reason": str(exc)[:240], "messageLength": len(payload.message)},
        )
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    write_audit(
        db,
        request,
        user,
        action="ai.chat.completed",
        resource_type="ai",
        details={"model": model, "provider": provider, "messageLength": len(payload.message)},
    )
    return AiChatResponse(reply=reply, model=model, provider=provider, review_required=True)
