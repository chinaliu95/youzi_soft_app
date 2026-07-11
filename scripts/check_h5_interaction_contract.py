from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "public" / "assets" / "youzi-h5-interactions.js"
TEXT = SCRIPT.read_text(encoding="utf-8")
ROOT_INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
H5_INDEX = (ROOT / "public" / "h5" / "index.html").read_text(encoding="utf-8")
CALCULATOR = (ROOT / "public" / "stitch_ai" / "_56" / "code.html").read_text(encoding="utf-8")
CAMERA = (ROOT / "public" / "stitch_ai" / "_26" / "code.html").read_text(encoding="utf-8")
LOGIN = (ROOT / "public" / "stitch_ai" / "_44" / "code.html").read_text(encoding="utf-8")
ASSISTANT = (ROOT / "public" / "stitch_ai" / "ai_4" / "code.html").read_text(encoding="utf-8")
WORKBENCH = (ROOT / "public" / "stitch_ai" / "_36" / "code.html").read_text(encoding="utf-8")
API_CLIENT = (ROOT / "public" / "assets" / "youzi-api-client.js").read_text(encoding="utf-8")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(message)


def main() -> None:
    required_phrases = [
        '"拍发票"',
        '"去上传"',
        '"去发票"',
        '"继续处理"',
        '"开始收集"',
        '"查看记录"',
    ]
    for phrase in required_phrases:
        require(phrase in TEXT, f"missing route phrase: {phrase}")

    require("|^查看全部$" not in TEXT, "generic 查看全部 must not route globally")
    require("|^查看详情$" not in TEXT, "generic 查看详情 must not route globally")
    require("window.prompt" not in TEXT, "H5 bookkeeping must not use system prompt dialogs")
    require('id="appFrame"' in ROOT_INDEX and "pageList" not in ROOT_INDEX, "root preview must open the app/H5 shell, not the old page catalogue")
    require('const defaultFolder = "_44"' in ROOT_INDEX, "root app shell must open the login page on first visit")
    require("public/stitch_ai/${normalizeFolder(folder)}/code.html" in ROOT_INDEX, "root app shell must load real Stitch app pages")
    require("window.addEventListener(\"hashchange\"" in ROOT_INDEX, "root app shell must support hash page routing")
    require('id="appFrame"' in H5_INDEX and "../stitch_ai/${normalizeFolder(folder)}/code.html" in H5_INDEX, "H5 shell must load the same app pages")
    require('const defaultFolder = "_44"' in H5_INDEX, "H5 shell must open the login page on first visit")

    required_functions = [
        "function bindTaskWorkflowActions()",
        "function bindEntryWorkflowActions()",
        "function bindRiskWorkflowActions()",
    ]
    for fn in required_functions:
        require(fn in TEXT, f"missing workflow binder: {fn}")
        call = fn.replace("function ", "").replace("()", "();")
        require(call in TEXT, f"workflow binder is not called: {fn}")

    require("immersiveToolFolders.has(folder)" in TEXT, "immersive tool pages must suppress the global tab bar")
    require(
        "routeMap.invoiceCamera" in TEXT and "routeMap.ocr" in TEXT and "routeMap.entry" in TEXT and "routeMap.risk" in TEXT,
        "immersive folders must include capture, OCR, manual entry, and risk detail",
    )
    require("const calculatorModes =" in CALCULATOR, "calculator modes must render distinct keypads")
    require("isExpressionComplete" in CALCULATOR, "calculator must tolerate incomplete expressions")
    require("normalizeNumberTokens" in CALCULATOR, "calculator must normalize leading-zero number tokens")
    require("replace(/^0+(?=\\d)/" in CALCULATOR, "calculator must avoid strict-mode leading-zero parse errors")
    require("button.dataset.key" in CALCULATOR, "calculator keys must use explicit key semantics")
    for key in ["'log'", "'ln'", "'x³'", "'xʸ'", "'1/x'", "'EXP'"]:
        require(key in CALCULATOR, f"scientific calculator key missing: {key}")
    require("querySelectorAll('.mt-4 .grid .cloud-card.group')" in CALCULATOR, "calculator formula cards must bind only real formula cards")
    require("card.setAttribute('role', 'button')" in CALCULATOR, "calculator formula cards must be clickable controls")
    require("resultDisplay.textContent = '无法计算';" not in CALCULATOR, "calculator must not show error while user is still typing")
    require("欢迎回来" in LOGIN and "工作台轻轻打开" in LOGIN, "app login copy must feel like product copy, not a manual")
    require('id="phone"' in LOGIN and 'type="password"' not in LOGIN, "app login must use phone-only login without password fields")
    require("不用单独注册" in LOGIN and "进入我的工作台" in LOGIN, "app login must not present a separate registration flow")
    require("submitPhoneLogin" in TEXT and "youzi-user-onboarded" in TEXT, "phone login interaction must create first-time app access locally")
    require("function bindRoleSelectPage()" in TEXT, "role selection page must have a dedicated binder")
    require("bindRoleSelectPage();" in TEXT, "role selection binder must be called during initialization")
    require(
        TEXT.index("bindRoleSelectPage();") < TEXT.index("bindGenericFeedback();"),
        "role selection binder must run before generic feedback",
    )
    require("function bindSavedProfile()" in TEXT and "bindSavedProfile();" in TEXT, "saved profile must bind into app pages")
    require('data-profile-summary' in WORKBENCH, "workbench must expose a profile summary binding target")
    require('data-account-summary' in WORKBENCH, "workbench must expose an account binding target")
    require("/^1[3-9]\\d{9}$/.test(value)" in TEXT, "phone login must validate mainland China mobile numbers")
    require('body class="capture-ready"' in CAMERA, "invoice capture must open in camera-ready mode")
    require('class="camera-preview"' in CAMERA, "invoice capture must render a live camera preview layer")
    require(".scan-line {\n      position: absolute;" in CAMERA and "animation: none;" in CAMERA, "invoice scan line must be stopped by default")
    require(".capture-active .scan-line" in CAMERA, "invoice scan line must only animate after capture starts")
    require("相机准备中" in CAMERA, "invoice capture must show camera preparation state first")
    require("navigator.mediaDevices.getUserMedia" in TEXT, "invoice capture must request live camera preview when available")
    require("captureFrameFromVideo" in TEXT, "invoice shutter must capture the live preview before falling back")
    require("请先拍照或选相册" not in CAMERA, "invoice capture must not look like a scanner before camera opens")
    require("智能识别中..." not in CAMERA, "invoice capture must not claim scanning before a photo exists")
    require("AI CPA 智囊团" in ASSISTANT, "assistant must expose the AI CPA agent team")
    for agent_id in [
        "orchestrator",
        "accounting_specialist",
        "tax_compliance_specialist",
        "audit_risk_specialist",
        "document_specialist",
        "policy_researcher",
        "quality_reviewer",
    ]:
        require(f'data-agent-id="{agent_id}"' in ASSISTANT, f"CPA team agent missing: {agent_id}")
    require("cpaTeamReview" in API_CLIENT and 'request("/ai/team-review"' in API_CLIENT, "CPA team API client contract missing")
    require("window.YouziApi.cpaTeamReview" in TEXT, "assistant chat must call the CPA team workflow")
    require("当前为本地安全分诊，未伪造专业确认结果" in TEXT, "offline CPA team fallback must not claim professional approval")

    print("H5 interaction contract OK")


if __name__ == "__main__":
    main()
