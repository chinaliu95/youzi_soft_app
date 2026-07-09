from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import User
from app.schemas import AiChatRequest, AiChatResponse, AiOcrResponse
from app.services.ai_gateway import AiGatewayError, call_ai_chat, call_ai_ocr
from app.services.audit import write_audit


router = APIRouter(prefix="/ai", tags=["ai"])
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_OCR_IMAGE_BYTES = 8 * 1024 * 1024


@router.post("/chat", response_model=AiChatResponse)
async def chat(
    payload: AiChatRequest,
    request: Request,
    user: User = Depends(get_current_user),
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


@router.post("/ocr", response_model=AiOcrResponse)
async def ocr_image(
    request: Request,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AiOcrResponse:
    content_type = file.content_type or "application/octet-stream"
    if content_type not in IMAGE_TYPES:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="请上传 JPG、PNG 或 WebP 图片。")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="图片内容为空，请重新选择。")
    if len(image_bytes) > MAX_OCR_IMAGE_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="图片超过 8MB，请压缩后再识别。")

    try:
        text, layout, fields, confidence, model, provider = await call_ai_ocr(
            db,
            image_bytes=image_bytes,
            mime_type=content_type,
            filename=file.filename or "upload-image",
        )
    except AiGatewayError as exc:
        write_audit(
            db,
            request,
            user,
            action="ai.ocr.failed",
            resource_type="ai",
            details={"reason": str(exc)[:240], "filename": file.filename, "contentType": content_type},
        )
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    write_audit(
        db,
        request,
        user,
        action="ai.ocr.completed",
        resource_type="ai",
        details={"model": model, "provider": provider, "filename": file.filename, "confidence": confidence},
    )
    return AiOcrResponse(
        text=text,
        layout_markdown=layout,
        fields=fields,
        confidence=confidence,
        model=model,
        provider=provider,
        review_required=True,
    )
