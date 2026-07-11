from __future__ import annotations

import json
import re
from typing import Any, Optional


CPA_AGENT_TEAM: list[dict[str, Any]] = [
    {
        "id": "orchestrator",
        "name": "总协调 Agent",
        "specialty": "任务分诊与流程编排",
        "responsibilities": ["识别意图", "拆解任务", "分派专业 Agent", "汇总下一步"],
        "mandatory_rules": ["只追问当前最关键的信息", "不得跳过风险门禁", "保留完整审计轨迹"],
    },
    {
        "id": "accounting_specialist",
        "name": "会计核算 Agent",
        "specialty": "账务处理与会计准则",
        "responsibilities": ["核对业务实质", "生成分录草稿", "检查借贷与期间"],
        "mandatory_rules": ["分录只能作为草稿", "金额与科目必须确认", "不得虚构交易事实"],
    },
    {
        "id": "tax_compliance_specialist",
        "name": "税务合规 Agent",
        "specialty": "中国税务与申报边界",
        "responsibilities": ["识别税种和主体", "核对适用期间", "标记申报与缴款风险"],
        "mandatory_rules": ["明确地区、期间和主体", "税率期限必须有有效来源", "申报结论必须升级复核"],
    },
    {
        "id": "audit_risk_specialist",
        "name": "审计风控 Agent",
        "specialty": "证据链、异常与内控",
        "responsibilities": ["寻找矛盾和异常", "检查证据充分性", "评估稽查与错报风险"],
        "mandatory_rules": ["风险必须说明证据", "区分事实与推断", "高风险不得用轻松文案弱化"],
    },
    {
        "id": "document_specialist",
        "name": "票据材料 Agent",
        "specialty": "发票、流水、合同与 OCR",
        "responsibilities": ["分类材料", "检查关键字段", "生成缺失材料清单"],
        "mandatory_rules": ["低置信字段不得猜测", "原件与字段保持可追溯", "敏感信息进入模型前脱敏"],
    },
    {
        "id": "policy_researcher",
        "name": "政策检索 Agent",
        "specialty": "权威知识检索与适用性",
        "responsibilities": ["检索认可来源", "核对生效日期", "处理来源冲突"],
        "mandatory_rules": ["只使用认可知识源", "记录地区、税年和生效期", "来源缺失或冲突时拒绝确定结论"],
    },
    {
        "id": "quality_reviewer",
        "name": "质量复核 Agent",
        "specialty": "交叉复核与交付门禁",
        "responsibilities": ["检查假设和遗漏", "核对来源与风险", "决定交付或升级"],
        "mandatory_rules": ["AI 草稿不得冒充持证 CPA 结论", "高风险必须人工专业复核", "正式交付必须可追溯"],
    },
]


WORKFLOW_STAGES = [
    "意图分类",
    "资料完备性检查",
    "专业 Agent 分工",
    "权威来源检索",
    "交叉复核",
    "质量门禁",
    "交付或升级",
]


def _classify_intent(message: str) -> str:
    if re.search(r"申报|报税|缴税|汇算清缴|税表|直接提交", message):
        return "filing_workflow"
    if re.search(r"风险|处罚|罚款|稽查|审计|异常|偷税|漏税", message):
        return "risk_detection"
    if re.search(r"发票|流水|合同|凭证|报表|图片|识别|OCR", message, flags=re.I):
        return "document_review"
    if re.search(r"我公司|我们公司|青禾|我的|帮我算|能否抵扣|怎么节税", message):
        return "personalized_tax"
    return "general_education"


def _risk_level(intent: str, message: str) -> str:
    if intent in {"filing_workflow", "risk_detection"}:
        return "high"
    if re.search(r"处罚|稽查|签字|正式|保证|确定|节税|退税|直接提交", message):
        return "high"
    if intent in {"personalized_tax", "document_review"}:
        return "medium"
    return "low"


def _missing_context(intent: str, context: dict[str, Any]) -> list[str]:
    if intent == "general_education":
        return []
    required = ["jurisdiction", "tax_period", "entity_type"]
    return [field for field in required if not str(context.get(field) or "").strip()]


def build_team_plan(message: str, context: Optional[dict[str, Any]]) -> dict[str, Any]:
    safe_context = context if isinstance(context, dict) else {}
    intent = _classify_intent(message)
    risk_level = _risk_level(intent, message)
    missing_context = _missing_context(intent, safe_context)
    requires_sources = intent in {"filing_workflow", "risk_detection", "personalized_tax"} or bool(
        re.search(r"税率|期限|政策|法规|扣除|抵扣|申报", message)
    )
    review_required = risk_level == "high"
    if missing_context:
        delivery_status = "needs_input"
    elif review_required:
        delivery_status = "needs_human_review"
    else:
        delivery_status = "ready_for_ai_team"

    return {
        "intent": intent,
        "risk_level": risk_level,
        "review_required": review_required,
        "review_reason": "高风险财税事项必须由具备相应资质的专业人员复核。" if review_required else "",
        "requires_authoritative_sources": requires_sources,
        "missing_context": missing_context,
        "delivery_status": delivery_status,
        "workflow_stages": WORKFLOW_STAGES,
        "agent_ids": [agent["id"] for agent in CPA_AGENT_TEAM],
    }


def build_team_system_prompt(plan: dict[str, Any]) -> str:
    team_rules = "\n".join(
        f"- {agent['name']}：{'；'.join(agent['mandatory_rules'])}" for agent in CPA_AGENT_TEAM
    )
    return f"""你是“柚子 AI CPA 智囊团”的总协调器。团队是 AI Agent，不是真人或持证 CPA。
必须严格执行以下工作流：{' -> '.join(WORKFLOW_STAGES)}。

专业规则：
{team_rules}

当前规则引擎判定：
- intent: {plan['intent']}
- risk_level: {plan['risk_level']}
- review_required: {str(plan['review_required']).lower()}
- requires_authoritative_sources: {str(plan['requires_authoritative_sources']).lower()}

只返回 JSON 对象，不要 Markdown 代码块：
{{
  "summary": "一句话结论",
  "user_answer": "清晰、克制、可执行的草稿",
  "assumptions": ["明确假设"],
  "missing_inputs": ["下一项最有用的问题或材料"],
  "sources_used": [{{"id":"认可知识库来源ID","title":"来源名称","effective_date":"生效日期"}}],
  "next_actions": ["按顺序执行的动作"],
  "agent_notes": {{"agent_id":"该 Agent 的复核摘要"}},
  "confidence": 0.0
}}

不得编造税率、期限、法规、来源、金额或用户事实。没有认可来源时 sources_used 必须为空，并明确需要检索。
涉及申报、缴款、处罚、稽查、重大节税或正式交付时，只能给复核草稿，不能声称“CPA 已确认”。"""


def _json_object(raw: str) -> dict[str, Any] | None:
    text = raw.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)```", text, flags=re.S | re.I)
    if fenced:
        text = fenced.group(1).strip()
    elif "{" in text and "}" in text:
        text = text[text.find("{") : text.rfind("}") + 1]
    try:
        value = json.loads(text)
    except (json.JSONDecodeError, TypeError):
        return None
    return value if isinstance(value, dict) else None


def _strings(value: Any) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(item).strip() for item in value if str(item).strip()]


def _sources(value: Any, approved_source_ids: set[str]) -> list[dict[str, str]]:
    if not isinstance(value, list):
        return []
    sources: list[dict[str, str]] = []
    for item in value:
        if not isinstance(item, dict):
            continue
        source_id = str(item.get("id") or "").strip()
        if not source_id or source_id not in approved_source_ids:
            continue
        sources.append(
            {
                "id": source_id[:160],
                "title": str(item.get("title") or "").strip()[:240],
                "effective_date": str(item.get("effective_date") or "").strip()[:40],
            }
        )
    return sources


def parse_team_result(
    raw: str,
    plan: dict[str, Any],
    approved_source_ids: Optional[set[str]] = None,
) -> dict[str, Any]:
    data = _json_object(raw)
    if data is None:
        return {
            **plan,
            "summary": "AI 返回未通过结构校验。",
            "user_answer": "这次结果不能作为专业结论，请补充资料后重新运行智囊团复核。",
            "assumptions": [],
            "missing_inputs": list(plan["missing_context"]),
            "sources_used": [],
            "next_actions": ["补充缺失信息", "重新执行专业复核"],
            "confidence": 0.0,
            "review_required": True,
            "review_reason": "模型未返回合规结构，结果已被质量门禁拦截。",
            "delivery_status": "needs_input" if plan["missing_context"] else "needs_human_review",
            "agents": _agent_runs({}, "blocked"),
        }

    sources = _sources(data.get("sources_used"), approved_source_ids or set())
    review_required = bool(plan["review_required"])
    review_reason = str(plan.get("review_reason") or "")
    delivery_status = str(plan["delivery_status"])
    if plan["missing_context"]:
        delivery_status = "needs_input"
    elif plan["requires_authoritative_sources"] and not sources:
        delivery_status = "needs_source"
        review_required = True
        review_reason = "政策敏感问题缺少认可来源，不能直接交付。"
    elif review_required:
        delivery_status = "needs_human_review"
    else:
        delivery_status = "completed"

    try:
        confidence = max(0.0, min(1.0, float(data.get("confidence", 0.0))))
    except (TypeError, ValueError):
        confidence = 0.0
    agent_status = "completed" if delivery_status == "completed" else "needs_review"
    return {
        **plan,
        "summary": str(data.get("summary") or "智囊团已完成一轮交叉复核。").strip()[:500],
        "user_answer": str(data.get("user_answer") or "").strip()[:8000],
        "assumptions": _strings(data.get("assumptions")),
        "missing_inputs": list(dict.fromkeys([*plan["missing_context"], *_strings(data.get("missing_inputs"))])),
        "sources_used": sources,
        "next_actions": _strings(data.get("next_actions")),
        "confidence": confidence,
        "review_required": review_required,
        "review_reason": review_reason,
        "delivery_status": delivery_status,
        "agents": _agent_runs(data.get("agent_notes"), agent_status),
    }


def _agent_runs(notes: Any, default_status: str) -> list[dict[str, str]]:
    safe_notes = notes if isinstance(notes, dict) else {}
    return [
        {
            "id": agent["id"],
            "name": agent["name"],
            "specialty": agent["specialty"],
            "status": default_status,
            "note": str(safe_notes.get(agent["id"]) or "等待完整证据后继续复核。")[:500],
        }
        for agent in CPA_AGENT_TEAM
    ]
