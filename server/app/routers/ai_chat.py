from __future__ import annotations

import json
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import User
from app.schemas import AiChatRequest, AiChatResponse, AiOcrResponse, CpaTeamReviewRequest, CpaTeamReviewResponse
from app.services.ai_gateway import AiGatewayError, call_ai_chat, call_ai_ocr, call_cpa_team_review
from app.services.audit import write_audit
from app.services.cpa_agent_team import build_team_plan, parse_team_result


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


@router.post("/team-review", response_model=CpaTeamReviewResponse)
async def team_review(
    payload: CpaTeamReviewRequest,
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CpaTeamReviewResponse:
    run_id = f"team_{uuid4().hex[:16]}"
    plan = build_team_plan(payload.message, payload.context)
    if plan["missing_context"]:
        labels = {"jurisdiction": "适用地区", "tax_period": "所属期间", "entity_type": "主体类型"}
        missing = [labels.get(field, field) for field in plan["missing_context"]]
        result = parse_team_result(
            json.dumps(
                {
                    "summary": "需要先补齐专业判断上下文。",
                    "user_answer": f"请先补充：{'、'.join(missing)}。信息完整后，智囊团再进入政策检索和交叉复核。",
                    "missing_inputs": missing,
                    "sources_used": [],
                    "next_actions": ["补充缺失信息", "重新发起智囊团复核"],
                    "confidence": 0.0,
                },
                ensure_ascii=False,
            ),
            plan,
        )
        model, provider = "rules-engine", "youzi"
    else:
        try:
            result, model, provider = await call_cpa_team_review(
                db,
                message=payload.message,
                history=payload.history,
                reasoning_level=payload.reasoning_level,
                context=payload.context,
                plan=plan,
            )
        except AiGatewayError as exc:
            write_audit(
                db,
                request,
                user,
                action="ai.team_review.failed",
                resource_type="ai_team_run",
                resource_id=run_id,
                details={"reason": str(exc)[:240], "intent": plan["intent"], "riskLevel": plan["risk_level"]},
            )
            raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    write_audit(
        db,
        request,
        user,
        action="ai.team_review.completed",
        resource_type="ai_team_run",
        resource_id=run_id,
        details={
            "intent": result["intent"],
            "riskLevel": result["risk_level"],
            "deliveryStatus": result["delivery_status"],
            "reviewRequired": result["review_required"],
            "sourceCount": len(result["sources_used"]),
            "model": model,
            "provider": provider,
        },
    )
    return CpaTeamReviewResponse(
        run_id=run_id,
        intent=result["intent"],
        risk_level=result["risk_level"],
        delivery_status=result["delivery_status"],
        summary=result["summary"],
        answer=result["user_answer"],
        assumptions=result["assumptions"],
        missing_inputs=result["missing_inputs"],
        sources_used=result["sources_used"],
        next_actions=result["next_actions"],
        agents=result["agents"],
        confidence=result["confidence"],
        review_required=result["review_required"],
        review_reason=result["review_reason"],
        model=model,
        provider=provider,
    )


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
