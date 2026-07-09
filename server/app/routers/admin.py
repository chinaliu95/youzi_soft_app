from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models import AiJob, AuditLog, Document, IntegrationConfig, Task, User


router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview")
def overview(_: User = Depends(require_admin), db: Session = Depends(get_db)) -> dict:
    return {
        "documents": db.scalar(select(func.count(Document.id))) or 0,
        "tasks": db.scalar(select(func.count(Task.id))) or 0,
        "aiJobs": db.scalar(select(func.count(AiJob.id))) or 0,
        "integrations": db.scalar(select(func.count(IntegrationConfig.id))) or 0,
    }


@router.get("/audit-logs")
def audit_logs(_: User = Depends(require_admin), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(50))
    return [
        {
            "id": row.id,
            "action": row.action,
            "resourceType": row.resource_type,
            "resourceId": row.resource_id,
            "details": row.details,
            "createdAt": row.created_at.isoformat(),
        }
        for row in rows
    ]
