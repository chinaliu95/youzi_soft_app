# 柚子 API 契约草案

## 契约原则
- 所有企业数据请求必须带 `company_id` 和 `account_book_id` 上下文，个人模式除外。
- AI 结果只返回草稿、建议、置信度和证据引用，不直接写入最终业务结果。
- 金额字段统一使用分为单位的整数或十进制定点字符串，前端不得用浮点数做财务计算。
- 文件上传、OCR、PDF、报表生成等长任务统一走任务队列。
- 所有修改接口必须写审计日志，并支持幂等键 `Idempotency-Key`。

## 通用响应
```json
{
  "request_id": "req_20260707_001",
  "data": {},
  "error": null,
  "meta": {
    "trace_id": "trace_001"
  }
}
```

## 通用错误
- `UNAUTHORIZED`: 未登录或登录过期。
- `FORBIDDEN`: 无权访问该公司、账套或后台资源。
- `NOT_FOUND`: 对象不存在。
- `VALIDATION_ERROR`: 字段校验失败。
- `CONFLICT`: 幂等冲突、重复发票、账套已锁定等。
- `AI_JOB_FAILED`: AI 或 OCR 处理失败。
- `NEEDS_REVIEW`: 结果可用但必须人工确认。

## 认证与当前用户
### `POST /auth/login`
请求：手机号、验证码或本地开发令牌。

返回：访问令牌、用户资料、默认公司、默认账套。

### `GET /me`
返回：用户资料、权限、最近使用公司、最近使用账套、本地功能开关。

## 公司与账套
### `GET /companies`
返回当前用户可访问的公司列表、每家公司最近账期状态、待办数量。

### `POST /companies`
创建公司主体。字段：名称、纳税人识别号、地区、行业、纳税人类型、会计准则。

### `PATCH /companies/{company_id}`
更新公司资料。敏感字段修改必须记录审计。

### `GET /companies/{company_id}/account-books`
返回该公司的账套列表和期间状态。

### `POST /companies/{company_id}/account-books`
创建账套。字段：期间、名称、科目模板。

### `PATCH /account-books/{account_book_id}`
更新账套状态。锁定账套后只能通过解锁流程修改。

## 文件与材料
### `POST /documents/upload-init`
创建上传任务。字段：文件名、文件类型、大小、用途、公司、账套。

返回：上传地址或本地模拟 token、`document_id`、允许格式、大小限制。

### `POST /documents/{document_id}/submit`
提交文件进入处理队列。字段：材料类型、处理目标、备注。

返回：`ai_job_id`、文件状态、预计处理阶段。

### `GET /documents`
筛选材料列表。查询：公司、账套、类型、状态、上传时间、关键字。

### `GET /documents/{document_id}`
返回文件元数据、缩略图、OCR 结果、关联业务对象和处理时间线。

## AI 任务
### `POST /ai-jobs`
创建 AI 长任务。字段：`job_type`、公司、账套、输入文件、输入对象、用户指令。

返回：`ai_job_id`、状态、轮询地址。

### `GET /ai-jobs/{ai_job_id}`
返回任务状态、进度、输出摘要、错误、需要用户补充的信息。

### `POST /ai-jobs/{ai_job_id}/retry`
重新处理失败或人工修正后的任务。

## 发票
### `GET /invoices`
筛选发票。查询：公司、账套、进销项、状态、风险、金额区间、对方名称。

### `GET /invoices/{invoice_id}`
返回发票字段、原图引用、OCR 字段坐标、风险项、流水匹配建议。

### `POST /invoices/{invoice_id}/confirm`
用户确认发票字段。请求必须包含字段差异和确认人。

### `POST /invoices/{invoice_id}/match-bank-transaction`
匹配流水。支持手动选择或采用 AI 建议。

## 银行流水
### `GET /bank-transactions`
筛选流水。查询：公司、账套、方向、状态、对方名称、金额、日期。

### `POST /bank-transactions/import`
导入银行流水文件并创建识别任务。

### `POST /bank-transactions/{transaction_id}/confirm`
确认流水字段、类别和是否需要票据。

### `POST /bank-transactions/{transaction_id}/match-invoice`
匹配发票或标记无票。

## 报销
### `GET /expense-claims`
返回报销单列表，支持状态、人员、金额、缺材料筛选。

### `POST /expense-claims/draft`
根据发票、附件、备注生成报销草稿。

### `PATCH /expense-claims/{claim_id}`
修改报销单字段、附件、风险说明。

### `POST /expense-claims/{claim_id}/confirm`
确认报销单。

## 凭证
### `GET /voucher-drafts`
返回凭证草稿列表。

### `POST /voucher-drafts/generate`
根据发票、流水、报销单生成凭证草稿。

### `PATCH /voucher-drafts/{voucher_id}`
修改摘要、科目、借贷方向、金额和 AI 理由。

### `POST /voucher-drafts/{voucher_id}/confirm`
确认凭证草稿。确认后进入可导出状态。

## 税期任务
### `GET /tax-tasks`
返回账套税期任务、截止时间、缺失材料、准备度。

### `POST /tax-tasks/recalculate`
根据公司地区、纳税人类型、账套期间和已收材料重新计算任务清单。

### `PATCH /tax-tasks/{tax_task_id}`
更新任务状态、提醒时间或备注。

## 报告与导出
### `POST /reports/monthly/generate`
生成月度财务报告草稿。

### `POST /reports/boss-briefing/generate`
生成老板汇报草稿，输出收入、支出、现金流、风险、待办。

### `PATCH /reports/{report_id}`
保存用户编辑稿。

### `POST /reports/{report_id}/export`
导出 PDF、图片或可复制文本。

## 助手会话
### `POST /assistant/messages`
发送助手消息。字段：会话、公司、账套、材料引用、用户文本。

返回：回答、引用证据、建议动作、是否需要创建 AI 任务。

### `POST /assistant/actions`
执行助手建议动作，例如创建材料任务、生成报告、打开确认页。

## 平台后台
后台接口统一前缀 `/admin`。

- `GET /admin/overview`: 平台数据看板。
- `GET /admin/users`: 用户与公司主体。
- `GET /admin/companies/{company_id}`: 公司数据概览。
- `GET /admin/ai-jobs`: AI 任务队列。
- `POST /admin/ai-jobs/{ai_job_id}/force-retry`: 后台重试任务。
- `GET /admin/model-providers`: 模型服务商与可用模型。
- `GET /admin/model-keys`: API Key 脱敏列表，绝不返回明文。
- `POST /admin/model-keys`: 新增 Key。请求传明文 Key，后端加密存储并写审计日志。
- `POST /admin/model-keys/{key_id}/verify`: 使用后端安全通道验证连接。
- `POST /admin/model-keys/{key_id}/rotate`: 轮换 Key，旧 Key 进入停用或宽限期。
- `PATCH /admin/model-policies/{policy_id}`: 更新模型、推理强度、预算、并发和复核策略。
- `GET /admin/model-call-logs`: 模型调用日志，包含场景、模型、推理强度、耗时、token、成本和结果状态。
- `GET /admin/knowledge-sources`: 知识库来源。
- `POST /admin/knowledge-sources`: 新增知识源。
- `GET /admin/audit-logs`: 审计日志。
- `GET /admin/feature-flags`: 功能开关。
- `PATCH /admin/feature-flags/{flag_key}`: 更新功能开关。

## 前端状态映射
- `uploaded`: 已上传。
- `queued`: 排队中。
- `ocr_processing`: 识别中。
- `extracted`: 已识别。
- `needs_review`: 待确认。
- `accepted`: 已入库。
- `rejected`: 已驳回。
- `ai_drafted`: AI 草稿。
- `confirmed`: 已确认。
- `overdue`: 已逾期。
# AI CPA 智囊团复核

## `POST /api/ai/team-review`

请求：

```json
{
  "message": "请复核本月增值税申报事项",
  "history": [],
  "reasoning_level": "high",
  "context": {
    "jurisdiction": "中国大陆",
    "tax_period": "2026-07",
    "entity_type": "有限公司",
    "industry": "软件服务",
    "taxpayer_type": "一般纳税人",
    "document_summary": "已上传销项发票和银行流水"
  }
}
```

响应遵循 `docs/youzi-ai-cpa-agent-team.md` 的输出合约。主要交付状态：

- `needs_input`：缺地区、期间、主体或关键材料。
- `needs_source`：政策敏感问题没有认可来源。
- `needs_human_review`：申报、处罚、稽查、重大节税或正式交付等高风险事项。
- `completed`：低风险 AI Agent 交叉复核完成，仍由用户结合原始资料确认。

安全约束：服务端只允许白名单上下文字段进入模型；完整问题和敏感材料不写入审计详情；非结构化模型输出由质量门禁拦截。
