# 柚子数据库模型草案

## 设计原则
- 所有企业数据必须归属到 `company_id`，所有月度会计数据必须归属到 `account_book_id`。
- 原始文件、OCR 结果、业务对象分开存，避免改字段时污染原始证据。
- AI 只产出草稿和建议，关键业务对象需要用户确认状态。
- 所有金额、科目、税额、归类、凭证分录的修改都写审计日志。

## 主体与账套
### `users`
- `id`
- `phone`
- `nickname`
- `avatar_url`
- `role`
- `created_at`
- `last_login_at`

### `companies`
- `id`
- `owner_user_id`
- `name`
- `taxpayer_no`
- `region_code`
- `industry`
- `taxpayer_type`
- `accounting_standard`
- `status`
- `created_at`

### `account_books`
- `id`
- `company_id`
- `period`
- `name`
- `status`: `open`、`locked`、`archived`
- `subject_template_id`
- `created_at`
- `closed_at`

## 文件与识别
### `documents`
- `id`
- `company_id`
- `account_book_id`
- `uploaded_by`
- `file_name`
- `file_type`
- `document_type`: `invoice`、`bank_statement`、`contract`、`license`、`report`、`expense_attachment`、`other`
- `storage_key`
- `thumbnail_key`
- `status`: `uploaded`、`queued`、`ocr_processing`、`extracted`、`needs_review`、`accepted`、`rejected`
- `created_at`

### `ocr_results`
- `id`
- `document_id`
- `engine`
- `model_version`
- `raw_text`
- `fields_json`
- `tables_json`
- `confidence`
- `status`
- `created_at`

## 企业会计业务
### `invoices`
- `id`
- `company_id`
- `account_book_id`
- `document_id`
- `invoice_type`
- `invoice_code`
- `invoice_number`
- `seller_name`
- `buyer_name`
- `issue_date`
- `amount_without_tax`
- `tax_amount`
- `total_amount`
- `direction`: `input`、`output`
- `category`
- `verification_status`
- `risk_flags_json`
- `confirm_status`: `ai_drafted`、`needs_review`、`confirmed`、`rejected`

### `bank_transactions`
- `id`
- `company_id`
- `account_book_id`
- `document_id`
- `transaction_date`
- `counterparty`
- `summary`
- `direction`: `income`、`expense`
- `amount`
- `bank_account`
- `category`
- `matched_invoice_id`
- `confirm_status`

### `expense_claims`
- `id`
- `company_id`
- `account_book_id`
- `claim_no`
- `claimant`
- `category`
- `amount`
- `invoice_ids_json`
- `attachment_document_ids_json`
- `risk_flags_json`
- `status`: `draft`、`needs_material`、`ready`、`confirmed`、`exported`

### `voucher_drafts`
- `id`
- `company_id`
- `account_book_id`
- `source_type`
- `source_id`
- `summary`
- `entries_json`
- `ai_reason`
- `confidence`
- `status`: `drafted`、`needs_edit`、`confirmed`、`posted`、`voided`

### `tax_tasks`
- `id`
- `company_id`
- `account_book_id`
- `task_type`
- `tax_period`
- `deadline`
- `required_materials_json`
- `status`: `open`、`waiting_material`、`ready`、`done`、`overdue`
- `remind_at`

### `reports`
- `id`
- `company_id`
- `account_book_id`
- `report_type`: `monthly_finance`、`boss_briefing`、`tax_risk`
- `draft_content`
- `final_content`
- `export_file_key`
- `status`: `drafted`、`editing`、`confirmed`、`exported`

## AI 与运营
### `ai_jobs`
- `id`
- `company_id`
- `account_book_id`
- `job_type`
- `input_document_ids_json`
- `input_summary`
- `output_json`
- `status`: `pending`、`running`、`succeeded`、`failed`、`needs_human_check`
- `error_message`
- `model`
- `model_policy_id`
- `reasoning_level`: `low`、`medium`、`high`、`ultra`
- `cost_estimate`
- `duration_ms`
- `created_at`

### `model_providers`
- `id`
- `name`
- `base_url`
- `status`: `enabled`、`disabled`
- `created_at`

### `model_api_keys`
- `id`
- `provider_id`
- `alias`
- `encrypted_key`
- `key_tail`
- `environment`: `production`、`staging`、`test`
- `status`: `active`、`disabled`、`rotating`
- `last_verified_at`
- `last_rotated_at`
- `created_by`
- `created_at`

### `model_policies`
- `id`
- `scene`: `assistant_chat`、`ocr_document`、`invoice_bank_match`、`voucher_draft`、`tax_risk`、`boss_briefing`
- `provider_id`
- `model_name`
- `reasoning_level`: `low`、`medium`、`high`、`ultra`
- `daily_budget_cents`
- `monthly_budget_cents`
- `max_concurrency`
- `timeout_ms`
- `retry_limit`
- `requires_second_confirm`
- `pii_redaction_enabled`
- `status`

### `model_call_logs`
- `id`
- `model_policy_id`
- `ai_job_id`
- `actor_user_id`
- `scene`
- `model_name`
- `reasoning_level`
- `input_token_count`
- `output_token_count`
- `cost_cents`
- `duration_ms`
- `status`: `succeeded`、`failed`、`blocked`、`needs_review`
- `error_message`
- `created_at`

### `knowledge_sources`
- `id`
- `title`
- `jurisdiction`
- `effective_date`
- `source_url`
- `content`
- `status`
- `owner`

### `audit_logs`
- `id`
- `actor_user_id`
- `actor_type`: `user`、`platform_admin`、`ai_job`
- `company_id`
- `account_book_id`
- `object_type`
- `object_id`
- `action`
- `before_json`
- `after_json`
- `created_at`

## 第一版关系
- 一个用户可以管理多个公司。
- 一个公司可以有多个账套。
- 一个账套包含多个文件、发票、流水、报销单、凭证草稿、税期任务和报告。
- 一个文件可以生成一个或多个 OCR 结果，但业务对象必须引用最终采用的结果。
- 一个 AI 任务可以关联多个文件，也可以产出多个草稿对象。
