from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import AiJob, User
from app.schemas import AiJobCreate, AiJobRead


router = APIRouter(prefix="/ai-jobs", tags=["ai-jobs"])


@router.get("", response_model=list[AiJobRead])
def list_ai_jobs(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[AiJob]:
    return list(db.scalars(select(AiJob).where(AiJob.user_id == user.id).order_by(AiJob.created_at.desc())))


@router.post("", response_model=AiJobRead)
def create_ai_job(payload: AiJobCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> AiJob:
    job = AiJob(
        user_id=user.id,
        company_id=payload.company_id,
        job_type=payload.job_type,
        reasoning_level=payload.reasoning_level,
        input_json=payload.input_json,
        status="queued",
        review_required=True,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job
