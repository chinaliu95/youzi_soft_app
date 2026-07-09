from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models import AiJob, Company, Document, User
from app.schemas import DocumentRead
from app.services.audit import write_audit


router = APIRouter(prefix="/documents", tags=["documents"])

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
CHUNK_SIZE = 1024 * 1024


def sniff_content_type(header: bytes) -> Optional[str]:
    if header.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if header.startswith(b"%PDF"):
        return "application/pdf"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "image/webp"
    if header.startswith(b"PK\x03\x04"):
        return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    return None


@router.get("", response_model=list[DocumentRead])
def list_documents(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Document]:
    return list(db.scalars(select(Document).where(Document.user_id == user.id).order_by(Document.created_at.desc())))


@router.post("", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def upload_document(
    request: Request,
    file: UploadFile = File(...),
    doc_type: str = Form(default="other"),
    company_id: Optional[str] = Form(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Document:
    settings = get_settings()
    claimed_type = file.content_type or "application/octet-stream"
    if claimed_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="暂不支持这个文件类型，请上传图片、PDF 或 Word。")

    if company_id:
        company = db.get(Company, company_id)
        if not company or company.owner_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="不能关联不属于当前账号的公司。")

    today = datetime.utcnow().strftime("%Y%m%d")
    target_dir = Path(settings.upload_dir) / user.id / today
    target_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid4().hex}_{Path(file.filename or 'upload.bin').name}"
    target_path = target_dir / safe_name
    max_bytes = settings.max_upload_mb * 1024 * 1024
    size_bytes = 0
    header = b""

    try:
        with target_path.open("wb") as output:
            while chunk := file.file.read(CHUNK_SIZE):
                if not header:
                    header = chunk[:64]
                    detected_type = sniff_content_type(header)
                    if detected_type not in ALLOWED_TYPES or detected_type != claimed_type:
                        raise HTTPException(status_code=415, detail="文件内容和类型不一致，请重新选择原始文件。")
                size_bytes += len(chunk)
                if size_bytes > max_bytes:
                    raise HTTPException(status_code=413, detail=f"文件超过 {settings.max_upload_mb}MB，请压缩后再上传。")
                output.write(chunk)
    except HTTPException:
        target_path.unlink(missing_ok=True)
        raise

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
    db.flush()
    db.add(
        AiJob(
            user_id=user.id,
            company_id=company_id,
            job_type="document_ocr",
            status="queued",
            input_json={"document_id": document.id, "filename": document.filename, "doc_type": doc_type},
            review_required=True,
        )
    )
    db.commit()
    db.refresh(document)
    write_audit(
        db,
        request,
        user,
        action="document.uploaded",
        resource_type="document",
        resource_id=document.id,
        details={"filename": document.filename, "contentType": document.content_type, "sizeBytes": size_bytes},
    )
    return document
