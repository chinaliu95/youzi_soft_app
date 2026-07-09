# 柚子全页面整改计划

## 目标
把 Stitch 静态稿整理成统一的“柚子”软糯 3D Q 萌财务助手前端：以个人财务助理为基础，加入企业会计协助板块，所有页面中文、本地化、动效一致，并为后续 Android 原生与 AI/OCR/PDF 后端能力预留清晰接口。

## 当前阶段
- 阶段 1：项目体检与产品范围整理 - completed
- 阶段 2：统一设计系统与动态 logo 基础层 - completed
- 阶段 3：个人助理与企业会计协助功能 IA - completed
- 阶段 4：核心页面逐页整改 - completed
- 阶段 5：AI/OCR/PDF 处理矩阵与接口草案 - completed
- 阶段 6：浏览器验收与问题回归 - completed

## 本轮完成状态
- 32 个静态页面已统一接入本地样式与小柚动效资源。
- 已移除 Stitch 页面中的 Tailwind CDN、Google Fonts、远程图片和远程 Three.js 运行依赖。
- 全页面 Playwright 移动端验收通过：无整体横向滚动、无 console error/warning、无页面 JS 错误、无外部网络请求。
- 可见英文 UI 已清理；保留的英文仅为文件名、容量单位、税号/任务编号等业务数据。
- 叠叠消挑战已完成第二轮游戏化重构，补齐关卡目标、HUD、得分/步数、槽位压力和道具反馈。
- 免责声明已补齐 AI 辅助边界、重大事项人工复核和资料安全说明。
- 平台后台 MVP 已新增两张可点击桌面页：后台总览、模型 Key 配置。
- 模型 Key 配置已覆盖 GPT-5.5 低/中/高/超高推理强度、Key 脱敏、预算、审计和安全护栏。

## 页面整改原则
- 全部界面中文，不保留 Pomelo 等英文品牌残留。
- 所有资源优先本地化，不依赖 CDN、Google Fonts、远程图片。
- logo、头像、小柚角色要有轻量动态：呼吸、眨眼、轻弹、柔光波纹。
- UI 方向保持软糯 3D Q 萌，但财务任务页要清楚、可扫读、不幼稚。
- AI 输出必须区分“AI 草稿/建议”和“需人工确认/专业复核”的边界。
- 文档、发票、银行流水、合同、报表等材料处理要有状态、置信度、纠错和导出。

## 功能范围初稿
- 个人助理：日常记账、发票管理、资料库、月报、风险提醒、财税工具、消息提醒。
- 企业会计协助：公司账套/主体、发票验真与归类、银行流水识别、费用报销、凭证建议、税期日历、申报材料清单、利润/现金流分析、异常风险解释。
- 企业会计协助确认支持多个公司/多账套；发票、流水、报销、凭证、税期提醒、老板汇报都进入范围。
- 平台侧需要后台运营、数据库、文件存储、AI 处理队列、知识库和审计日志，不只做手机端静态页面。
- AI 后端能力：问答、OCR、图片转文字、表格抽取、PDF 生成/解析、材料分类、缺失材料清单、风险解释、月报/老板汇报草稿。
- 本地优先能力：页面展示、静态样例、文件选择、前端状态、基础格式转换入口。
- AI/服务端能力：高质量 OCR、合规问答、票据验真、PDF 解析、复杂表格识别、税务规则检索、跨文档归因。

## 近期交付顺序
1. 完成全页面问题清单。
2. 新增共享动态 logo/小柚动效基础层。
3. 批量接入主线 24 个页面，至少先让 header/logo 统一动起来。
4. 修正品牌与本地化高风险页面：`_39`、`_44`、`_17`、`_21`、`_32`、`_51`。
5. 新增企业会计协助入口和功能板块到首页/工具箱/资料库/任务中心。
6. 输出 AI 处理方式矩阵，后续对接后端或模型 API。
7. 设计平台后台和数据库模型，作为后续真实后端/API 的依据。

## 平台后台 MVP
- 已新增 `public/stitch_ai/admin_overview/code.html`：平台总览。
- 已新增 `public/stitch_ai/admin_model_keys/code.html`：模型 Key 配置。
- 已新增 `public/stitch_ai/admin_companies/code.html`：用户与公司。
- 已新增 `public/stitch_ai/admin_materials/code.html`：材料中心。
- 已新增 `public/stitch_ai/admin_ai_queue/code.html`：AI 任务队列。
- 已新增 `public/stitch_ai/admin_knowledge/code.html`：知识库。
- 已新增 `public/stitch_ai/admin_audit/code.html`：审计日志。
- 已新增 `public/stitch_ai/admin_flags/code.html`：功能开关。
- 已接入 `index.html#admin_overview`、`#admin_companies`、`#admin_materials`、`#admin_ai_queue`、`#admin_model_keys`、`#admin_knowledge`、`#admin_audit`、`#admin_flags`。
- 下一轮建议开始做真实前端架构和 mock 数据层，让这些后台静态页变成可复用组件与可联动数据。

## 软糯 3D 质感补强
- 已新增后台登录页与后台会话门禁。
- 已新增 `youzi-qsoft-depth.css`，统一移动端卡片、气泡、图标框、图表、表格和底部导航的软糯 3D 拟态质感。
- 已修复 `_43` 月报气泡呼吸感。
- 已修复 `_39` 个人工具箱小柚形象不对的问题。
- 后续若继续追求“顶级”，建议从全局 CSS 补丁进入组件级重构：把图表、资料卡、任务卡、工具卡、报表卡做成同一套组件。

## 已落地产品底座
- `docs/youzi-top-prd.md`：顶级版产品范围和用户旅程。
- `docs/youzi-mobile-ia.md`：移动端页面结构。
- `docs/youzi-admin-ia.md`：平台后台结构。
- `docs/youzi-design-system-spec.md`：软糯 Q 萌设计系统规格。
- `docs/youzi-platform-architecture.md`：平台架构。
- `docs/youzi-data-model.md`：数据模型。
- `docs/youzi-api-contracts.md`：API 契约。
- `docs/youzi-ai-workflow-contracts.md`：AI 工作流契约。
- `docs/youzi-roadmap-qa.md`：路线图与 QA 验收。

## 下一步前端顺序
1. `ai_4` Q 萌助手首页：补强个人/企业切换、多公司账套和材料处理入口。
2. `_46` 发票管家首页：变成发票、流水、报销的材料入口。
3. `_26` 发票拍照：保持原好看构图，补本地化、状态和小柚软糯细节。
4. `_58` 消息中心：改成任务、材料、风险、报告四类软糯提醒。
5. `_43` 月度财务报告：补数值、动态趋势、老板汇报和导出入口。

## 小憩模块
- 已新增 `public/stitch_ai/sheep_stack/code.html` 作为“叠叠消挑战”。
- 玩法采用羊式层叠三消：遮挡、7 槽、三消、槽满失败、撤回、洗牌、提示。
- 后续可增加关卡模板、难度选择和更软糯的 image-2 自定义图标资产。
