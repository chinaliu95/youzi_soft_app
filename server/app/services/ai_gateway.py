from __future__ import annotations

from typing import Any, Optional

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.crypto import decrypt_secret
from app.models import IntegrationConfig
from app.schemas import AiChatMessage


SYSTEM_PROMPT = """你是“柚子”，一位面向中国大陆财务人员和个人用户的随身财税助手。
你的目标是提升财务工作效率：整理问题、拆解待办、识别资料缺口、提示风险、生成可修改草稿。
要求：
1. 不冒充已经签字的注册会计师，不给最终审计、申报、缴税或法律结论。
2. 涉及税率、申报期限、政策口径、处罚、抵扣、所得分类时，说明需要以现行法规、税务机关口径和用户资料复核。
3. 优先输出简洁可执行内容：先答复，再列下一步、缺失资料和风险点。
4. 不编造法规条文、金额、发票状态、银行流水或用户未提供的事实。
5. 语气温和、专业、像私人财务助理，不要说教，不要使用夸张营销话术。"""


class AiGatewayError(RuntimeError):
    pass


def get_active_ai_config(db: Session) -> IntegrationConfig:
    query = select(IntegrationConfig).where(
        IntegrationConfig.category == "ai",
        IntegrationConfig.is_enabled.is_(True),
    ).order_by(IntegrationConfig.updated_at.desc())
    configs = list(db.scalars(query))
    if not configs:
        raise AiGatewayError("后台还没有配置 AI 模型网关。")
    for config in configs:
        if config.environment == "production":
            return config
    return configs[0]


def chat_completion_url(endpoint: Optional[str]) -> str:
    base = (endpoint or "").strip().rstrip("/")
    if not base:
        raise AiGatewayError("AI 模型网关缺少 Endpoint / Base URL。")
    if base.endswith("/chat/completions") or base.endswith("/responses"):
        return base
    if base.endswith("/v1"):
        return f"{base}/chat/completions"
    return f"{base}/v1/chat/completions"


def _config_value(extra: dict[str, Any], names: list[str], default: Any = None) -> Any:
    for name in names:
        if extra.get(name) not in (None, ""):
            return extra[name]
    return default


def _reasoning_effort(level: str) -> str:
    mapping = {
        "low": "low",
        "medium": "medium",
        "high": "high",
        "ultra": "high",
        "低": "low",
        "中": "medium",
        "高": "high",
        "超高": "high",
    }
    return mapping.get(level, "medium")


def _uses_reasoning(model: str, extra: dict[str, Any]) -> bool:
    if extra.get("sendReasoningEffort") is False or extra.get("send_reasoning_effort") is False:
        return False
    return bool(extra.get("sendReasoningEffort") or extra.get("send_reasoning_effort") or "gpt-5" in model.lower())


def build_chat_payload(
    model: str,
    message: str,
    history: list[AiChatMessage],
    reasoning_level: str,
    extra: dict[str, Any],
    include_reasoning: bool,
) -> dict[str, Any]:
    messages: list[dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    for item in history[-10:]:
        messages.append({"role": item.role, "content": item.content})
    messages.append({"role": "user", "content": message})

    payload: dict[str, Any] = {
        "model": model,
        "messages": messages,
        "temperature": float(_config_value(extra, ["temperature"], 0.35)),
        "max_tokens": int(_config_value(extra, ["maxTokens", "max_tokens"], 1200)),
    }
    if include_reasoning:
        payload["reasoning_effort"] = _reasoning_effort(reasoning_level)
    return payload


def parse_ai_reply(data: dict[str, Any]) -> str:
    if isinstance(data.get("output_text"), str) and data["output_text"].strip():
        return data["output_text"].strip()

    choices = data.get("choices")
    if isinstance(choices, list) and choices:
        first = choices[0] or {}
        message = first.get("message") or {}
        content = message.get("content")
        if isinstance(content, str) and content.strip():
            return content.strip()
        if isinstance(content, list):
            pieces = [part.get("text", "") for part in content if isinstance(part, dict)]
            text = "".join(pieces).strip()
            if text:
                return text
        if isinstance(first.get("text"), str) and first["text"].strip():
            return first["text"].strip()

    output = data.get("output")
    if isinstance(output, list):
        pieces: list[str] = []
        for item in output:
            if not isinstance(item, dict):
                continue
            content = item.get("content")
            if isinstance(content, list):
                for part in content:
                    if isinstance(part, dict):
                        text = part.get("text") or part.get("content")
                        if isinstance(text, str):
                            pieces.append(text)
        text = "".join(pieces).strip()
        if text:
            return text

    raise AiGatewayError("模型返回格式无法识别。")


async def call_ai_chat(
    db: Session,
    message: str,
    history: list[AiChatMessage],
    reasoning_level: str,
) -> tuple[str, str, str]:
    config = get_active_ai_config(db)
    api_key = decrypt_secret(config.encrypted_api_key)
    if not api_key:
        raise AiGatewayError("AI 模型网关缺少 API Key。")

    extra = config.extra_config or {}
    model = str(_config_value(extra, ["model", "modelName", "model_name"], "gpt-5.5"))
    timeout_ms = int(_config_value(extra, ["timeoutMs", "timeout_ms"], 45000))
    url = chat_completion_url(config.endpoint)
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    include_reasoning = _uses_reasoning(model, extra)
    payload = build_chat_payload(model, message, history, reasoning_level, extra, include_reasoning)

    async with httpx.AsyncClient(timeout=timeout_ms / 1000) as client:
        response = await client.post(url, headers=headers, json=payload)
        if response.status_code >= 400 and include_reasoning:
            payload = build_chat_payload(model, message, history, reasoning_level, extra, False)
            response = await client.post(url, headers=headers, json=payload)
        if response.status_code >= 400:
            raise AiGatewayError(f"模型接口返回 {response.status_code}，请检查 Endpoint、Key 或模型名称。")
        data = response.json()
    return parse_ai_reply(data), model, config.provider
