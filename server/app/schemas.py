from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field


class ErrorBody(BaseModel):
    error: dict[str, Any]


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    phone: Optional[str] = None
    display_name: str
    role: str


class LoginInput(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=128)


class RegisterInput(LoginInput):
    display_name: str = Field(default="柚子用户", max_length=80)


class TokenRead(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class CompanyCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    tax_no: Optional[str] = Field(default=None, max_length=80)
    region: Optional[str] = Field(default=None, max_length=80)


class CompanyRead(CompanyCreate):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_id: str
    status: str
    created_at: datetime


class IntegrationWrite(BaseModel):
    module: str = Field(min_length=1, max_length=80)
    category: str = Field(pattern="^(ai|document|business|infra)$")
    provider: str = Field(min_length=1, max_length=120)
    environment: str = Field(default="production", max_length=32)
    endpoint: Optional[str] = Field(default=None, max_length=500)
    key_alias: str = Field(min_length=1, max_length=120)
    api_key: Optional[str] = Field(default=None, max_length=4000)
    secret: Optional[str] = Field(default=None, max_length=4000)
    extra_config: dict[str, Any] = Field(default_factory=dict)
    is_enabled: bool = True


class IntegrationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    module: str
    category: str
    provider: str
    environment: str
    endpoint: Optional[str]
    key_alias: str
    api_key_masked: str
    secret_masked: str
    extra_config: dict[str, Any]
    is_enabled: bool
    updated_at: datetime


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    filename: str
    content_type: str
    size_bytes: int
    doc_type: str
    status: str
    ocr_status: str
    created_at: datetime


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    company_id: Optional[str] = None
    priority: str = Field(default="normal", pattern="^(low|normal|high|urgent)$")
    source_type: str = Field(default="manual", max_length=80)
    due_at: Optional[datetime] = None


class TaskPatch(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    status: Optional[str] = Field(default=None, pattern="^(open|blocked|waiting_user|waiting_operator|done|canceled)$")
    priority: Optional[str] = Field(default=None, pattern="^(low|normal|high|urgent)$")
    due_at: Optional[datetime] = None


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    company_id: Optional[str]
    status: str
    priority: str
    source_type: str
    due_at: Optional[datetime]
    created_at: datetime


class AiJobCreate(BaseModel):
    job_type: str = Field(min_length=1, max_length=80)
    company_id: Optional[str] = None
    reasoning_level: str = Field(default="medium", pattern="^(low|medium|high|ultra)$")
    input_json: dict[str, Any] = Field(default_factory=dict)


class AiJobRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    job_type: str
    status: str
    model: Optional[str]
    reasoning_level: str
    output_json: Optional[dict[str, Any]]
    review_required: bool
    created_at: datetime


class AiChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=4000)


class AiChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[AiChatMessage] = Field(default_factory=list, max_length=12)
    reasoning_level: str = Field(default="medium", pattern="^(low|medium|high|ultra)$")
    context: dict[str, Any] = Field(default_factory=dict)


class AiChatResponse(BaseModel):
    reply: str
    model: str
    provider: str
    review_required: bool = True
    source: str = "ai"


class CpaTeamReviewRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[AiChatMessage] = Field(default_factory=list, max_length=12)
    reasoning_level: str = Field(default="high", pattern="^(low|medium|high|ultra)$")
    context: dict[str, Any] = Field(default_factory=dict)


class CpaAgentRunRead(BaseModel):
    id: str
    name: str
    specialty: str
    status: str
    note: str


class CpaSourceRead(BaseModel):
    id: str
    title: str = ""
    effective_date: str = ""


class CpaTeamReviewResponse(BaseModel):
    run_id: str
    intent: str
    risk_level: str
    delivery_status: str
    summary: str
    answer: str
    assumptions: list[str] = Field(default_factory=list)
    missing_inputs: list[str] = Field(default_factory=list)
    sources_used: list[CpaSourceRead] = Field(default_factory=list)
    next_actions: list[str] = Field(default_factory=list)
    agents: list[CpaAgentRunRead] = Field(default_factory=list)
    confidence: float = Field(ge=0, le=1)
    review_required: bool
    review_reason: str = ""
    model: str
    provider: str
    source: str = "ai_cpa_agent_team"


class AiOcrResponse(BaseModel):
    text: str
    layout_markdown: str
    fields: dict[str, Any] = Field(default_factory=dict)
    confidence: float = Field(ge=0, le=1)
    model: str
    provider: str
    review_required: bool = True
    source: str = "ai_vision"
