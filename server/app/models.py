from datetime import datetime
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


def new_id() -> str:
    return uuid4().hex


class TimestampMixin:
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(String(32), primary_key=True, default=new_id)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(32), unique=True, index=True, nullable=True)
    password_hash = Column(String(255), nullable=False)
    display_name = Column(String(80), nullable=False, default="柚子用户")
    role = Column(String(32), nullable=False, default="user")
    is_active = Column(Boolean, nullable=False, default=True)

    companies = relationship("Company", back_populates="owner")


class Company(Base, TimestampMixin):
    __tablename__ = "companies"

    id = Column(String(32), primary_key=True, default=new_id)
    owner_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(160), nullable=False)
    tax_no = Column(String(80), nullable=True, index=True)
    region = Column(String(80), nullable=True)
    status = Column(String(32), nullable=False, default="active")

    owner = relationship("User", back_populates="companies")


class IntegrationConfig(Base, TimestampMixin):
    __tablename__ = "integration_configs"

    id = Column(String(32), primary_key=True, default=new_id)
    module = Column(String(80), nullable=False, index=True)
    category = Column(String(32), nullable=False, index=True)
    provider = Column(String(120), nullable=False)
    environment = Column(String(32), nullable=False, default="production")
    endpoint = Column(String(500), nullable=True)
    key_alias = Column(String(120), nullable=False)
    encrypted_api_key = Column(Text, nullable=True)
    encrypted_secret = Column(Text, nullable=True)
    extra_config = Column(JSON, nullable=False, default=dict)
    is_enabled = Column(Boolean, nullable=False, default=True)


class Document(Base, TimestampMixin):
    __tablename__ = "documents"

    id = Column(String(32), primary_key=True, default=new_id)
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)
    company_id = Column(String(32), ForeignKey("companies.id"), nullable=True, index=True)
    filename = Column(String(255), nullable=False)
    content_type = Column(String(120), nullable=False)
    size_bytes = Column(Integer, nullable=False, default=0)
    storage_path = Column(String(500), nullable=False)
    doc_type = Column(String(80), nullable=False, default="other")
    status = Column(String(32), nullable=False, default="uploaded")
    ocr_status = Column(String(32), nullable=False, default="queued")
    ocr_text = Column(Text, nullable=True)
    ocr_json = Column(JSON, nullable=True)


class Task(Base, TimestampMixin):
    __tablename__ = "tasks"

    id = Column(String(32), primary_key=True, default=new_id)
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)
    company_id = Column(String(32), ForeignKey("companies.id"), nullable=True, index=True)
    title = Column(String(200), nullable=False)
    status = Column(String(32), nullable=False, default="open")
    priority = Column(String(32), nullable=False, default="normal")
    source_type = Column(String(80), nullable=False, default="manual")
    due_at = Column(DateTime, nullable=True)


class AiJob(Base, TimestampMixin):
    __tablename__ = "ai_jobs"

    id = Column(String(32), primary_key=True, default=new_id)
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)
    company_id = Column(String(32), ForeignKey("companies.id"), nullable=True, index=True)
    job_type = Column(String(80), nullable=False, index=True)
    status = Column(String(32), nullable=False, default="queued")
    model = Column(String(80), nullable=True)
    reasoning_level = Column(String(32), nullable=False, default="medium")
    input_json = Column(JSON, nullable=False, default=dict)
    output_json = Column(JSON, nullable=True)
    review_required = Column(Boolean, nullable=False, default=True)
    error_message = Column(Text, nullable=True)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(32), primary_key=True, default=new_id)
    actor_id = Column(String(32), ForeignKey("users.id"), nullable=True, index=True)
    action = Column(String(120), nullable=False, index=True)
    resource_type = Column(String(80), nullable=False)
    resource_id = Column(String(80), nullable=True)
    ip_address = Column(String(80), nullable=True)
    details = Column(JSON, nullable=False, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
