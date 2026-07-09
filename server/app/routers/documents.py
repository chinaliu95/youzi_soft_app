from __future__ import annotations

import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Document, User
from app.schemas import DocumentRead


router = APIRouter(prefix="/documents", tags=["documents"])

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


@router.get("", response_model=list[DocumentRead])
def list_documents(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Document]:
    return list(db.scalars(select(Document).where(Document.user_id == user.id).order_by(Document.created_at.desc())))


@router.post("", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form(default="other"),
    company_id: Optional[str] = Form(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Document:
    settings = get_settings()
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported file type")

    today = datetime.utcnow().strftime("%Y%m%d")
    target_dir = Path(settings.upload_dir) / user.id / today
    target_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid4().hex}_{Path(file.filename or 'upload.bin').name}"
    target_path = target_dir / safe_name

    with target_path.open("wb") as output:
        shutil.copyfileobj(file.file, output)

    size_bytes = target_path.stat().st_size
    if size_bytes > settings.max_upload_mb * 1024 * 1024:
        target_path.unlink(missing_ok=True)
        raise HTTPException(status_code=413, detail="File too large")

    document = Document(
        user_id=user.id,
        company_id=company_id,
        filename=file.filename or safe_name,
        content_type=file.content_type or "application/octet-stream",
        size_bytes=size_bytes,
        storage_path=str(target_path),
        doc_type=doc_type,
        status="uploaded",
        ocr_status="queued",
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document
