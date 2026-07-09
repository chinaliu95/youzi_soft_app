from __future__ import annotations

from typing import Optional

from fastapi import Request
from sqlalchemy.orm import Session

from app.models import AuditLog, User


def write_audit(
    db: Session,
    request: Optional[Request],
    actor: Optional[User],
    action: str,
    resource_type: str,
    resource_id: Optional[str] = None,
    details: Optional[dict] = None,
) -> AuditLog:
    ip_address = request.client.host if request and request.client else None
    log = AuditLog(
        actor_id=actor.id if actor else None,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        details=details or {},
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
