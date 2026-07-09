from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "public" / "assets" / "youzi-h5-interactions.js"
TEXT = SCRIPT.read_text(encoding="utf-8")
CALCULATOR = (ROOT / "public" / "stitch_ai" / "_56" / "code.html").read_text(encoding="utf-8")
CAMERA = (ROOT / "public" / "stitch_ai" / "_26" / "code.html").read_text(encoding="utf-8")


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
    require("button.dataset.key" in CALCULATOR, "calculator keys must use explicit key semantics")
    require("resultDisplay.textContent = '无法计算';" not in CALCULATOR, "calculator must not show error while user is still typing")
    require('body class="capture-ready"' in CAMERA, "invoice capture must open in camera-ready mode")
    require('class="camera-preview"' in CAMERA, "invoice capture must render a live camera preview layer")
    require(".scan-line {\n      position: absolute;" in CAMERA and "animation: none;" in CAMERA, "invoice scan line must be stopped by default")
    require(".capture-active .scan-line" in CAMERA, "invoice scan line must only animate after capture starts")
    require("相机准备中" in CAMERA, "invoice capture must show camera preparation state first")
    require("navigator.mediaDevices.getUserMedia" in TEXT, "invoice capture must request live camera preview when available")
    require("captureFrameFromVideo" in TEXT, "invoice shutter must capture the live preview before falling back")
    require("请先拍照或选相册" not in CAMERA, "invoice capture must not look like a scanner before camera opens")
    require("智能识别中..." not in CAMERA, "invoice capture must not claim scanning before a photo exists")

    print("H5 interaction contract OK")


if __name__ == "__main__":
    main()
