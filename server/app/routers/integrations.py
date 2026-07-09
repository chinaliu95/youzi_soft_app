from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models import IntegrationConfig, User
from app.schemas import IntegrationRead, IntegrationWrite
from app.services.audit import write_audit
from app.services.integrations import apply_integration_write, integration_to_read


router = APIRouter(prefix="/integrations", tags=["integrations"])


@router.get("", response_model=list[IntegrationRead])
def list_integrations(
    category: Optional[str] = None,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[IntegrationRead]:
    query = select(IntegrationConfig).order_by(IntegrationConfig.category, IntegrationConfig.module)
    if category:
        query = query.where(IntegrationConfig.category == category)
    return [integration_to_read(item) for item in db.scalars(query)]


@router.post("", response_model=IntegrationRead)
def upsert_integration(
    payload: IntegrationWrite,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> IntegrationRead:
    config = db.scalar(
        select(IntegrationConfig).where(
            IntegrationConfig.module == payload.module,
            IntegrationConfig.environment == payload.environment,
        )
    )
    if not config:
        config = IntegrationConfig(module=payload.module, category=payload.category, provider=payload.provider, key_alias=payload.key_alias)
        db.add(config)
    apply_integration_write(config, payload)
    db.commit()
    db.refresh(config)
    write_audit(
        db,
        request,
        admin,
        action="integration.upsert",
        resource_type="integration",
        resource_id=config.id,
        details={"module": config.module, "provider": config.provider, "environment": config.environment},
    )
    return integration_to_read(config)
