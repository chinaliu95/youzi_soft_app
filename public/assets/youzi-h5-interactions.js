(function () {
  const appVersion = "20260711e";
  const routeMap = {
    workbench: "_36",
    assistant: "ai_4",
    invoice: "_46",
    invoiceCamera: "_26",
    material: "_21",
    upload: "_38",
    ocr: "ocr_1",
    task: "_20",
    taskDetail: "_52",
    tools: "_51",
    profile: "_39",
    privacy: "_1",
    report: "_43",
    plan: "ai_1",
    bookkeeping: "_15",
    entry: "_9",
    stats: "_17",
    tax: "_49",
    calculator: "_56",
    template: "_48",
    bossReport: "_14",
    risk: "_59",
    message: "_58",
    materialDetail: "_32",
    roleSelect: "_37",
    login: "_44",
    game: "sheep_stack"
  };

  const actionRoutes = [
    [/^进入工作台$|^工作台$|^首页$/, routeMap.workbench],
    [/^助手$|^AI助手$|^AI助理$/, routeMap.assistant],
    [/^发票$|^发票管家$|^发票归类$|^确认发票$/, routeMap.invoice],
    [/^拍发票$|^拍照上传$|^发票识别$/, routeMap.invoiceCamera],
    [/^资料$|^材料$|^资料库$/, routeMap.material],
    [/^上传资料$|^资料上传$|^上传新资料$|^添加资料$|^关联资料$|^重新上传$/, routeMap.upload],
    [/^AI识别$|^图片识别$|^OCR$|^智能分析$|^流水识别$/, routeMap.ocr],
    [/^任务中心$|^新建任务$|^税期提醒$|^凭证建议$/, routeMap.task],
    [/^马上看看$|^去处理$|^立即处理$/, routeMap.task],
    [/^报销草稿$|^日常记账$/, routeMap.bookkeeping],
    [/^手录$|^手动录入$|^记账明细$|^记账明细录入$|^添加支出收入$|^添加收入支出$/, routeMap.entry],
    [/^账单统计$|^收支统计$|^统计$/, routeMap.stats],
    [/^工具$|^工具箱$|^小工具$|^个人工具箱$/, routeMap.tools],
    [/^我的$|^个人$|^我的资料$/, routeMap.profile],
    [/^安全与隐私$|^隐私与安全$/, routeMap.privacy],
    [/^月报$|^月度财务报告$/, routeMap.report],
    [/^预算$|^预算规划$|^优化预算$|^理财规划$|^资产配置建议$|^智能规划详情$|^财务规划详情$/, routeMap.plan],
    [/^个税$|^个税测算$|^个人所得税$/, routeMap.tax],
    [/^计算器$|^软糯计算器$/, routeMap.calculator],
    [/^模板详情$|^模板$/, routeMap.template],
    [/^老板汇报$|^老板汇报生成$|^重新生成草稿$/, routeMap.bossReport],
    [/^风险详情$|^风险提醒$/, routeMap.risk],
    [/^消息$|^消息中心$|^通知$/, routeMap.message],
    [/^资料详情$|^查看资料$/, routeMap.materialDetail],
    [/^登录$|^立即登录$|^进入登录$/, routeMap.login],
    [/^身份与场景$|^角色与场景$|^切换场景$/, routeMap.roleSelect],
    [/^叠叠消挑战$|^小憩一下$|^解压小游戏$/, routeMap.game]
  ];

  const phraseRoutes = [
    ["拍发票", routeMap.invoiceCamera],
    ["拍照上传", routeMap.invoiceCamera],
    ["发票识别", routeMap.invoiceCamera],
    ["上传资料", routeMap.upload],
    ["去上传", routeMap.upload],
    ["去发票", routeMap.invoice],
    ["继续处理", routeMap.taskDetail],
    ["开始收集", routeMap.upload],
    ["查看记录", routeMap.taskDetail],
    ["AI识别", routeMap.ocr],
    ["图片识别", routeMap.ocr],
    ["智能分析", routeMap.ocr],
    ["流水识别", routeMap.ocr],
    ["老板汇报", routeMap.bossReport],
    ["资产配置建议", routeMap.plan]
  ];

  const iconRoutes = {
    home: routeMap.workbench,
    home_app_logo: routeMap.workbench,
    dashboard: routeMap.workbench,
    smart_toy: routeMap.assistant,
    receipt_long: routeMap.invoice,
    photo_camera: routeMap.invoiceCamera,
    camera_alt: routeMap.invoiceCamera,
    folder: routeMap.material,
    folder_open: routeMap.material,
    upload_file: routeMap.upload,
    document_scanner: routeMap.ocr,
    task_alt: routeMap.task,
    apps: routeMap.tools,
    calculate: routeMap.calculator,
    person: routeMap.profile,
    notifications: routeMap.message,
    notifications_active: routeMap.message,
    settings: routeMap.privacy,
    shield: routeMap.privacy,
    summarize: routeMap.bossReport,
    savings: routeMap.plan,
    bar_chart: routeMap.stats,
    monitoring: routeMap.stats,
    edit_note: routeMap.entry,
    assignment: routeMap.taskDetail
  };

  const iconLabels = {
    add_circle: "上传资料",
    arrow_back: "返回",
    arrow_forward_ios: "打开详情",
    close: "关闭",
    content_copy: "复制",
    download: "下载",
    history: "识别记录",
    menu: "菜单",
    mic: "语音输入",
    notifications: "消息中心",
    notifications_active: "消息中心",
    person: "我的",
    picture_as_pdf: "导出 PDF",
    search: "搜索",
    send: "发送消息",
    settings: "设置",
    share: "分享",
    upload_file: "上传文件"
  };

  const immersiveToolFolders = new Set([
    routeMap.invoiceCamera,
    routeMap.ocr,
    routeMap.entry,
    routeMap.risk
  ]);

  const genericButtonIgnore = /^(|[0-9]+|[+\-*/×÷=.%]+|C|AC|CE|⌫|退格|标准|科学|财税|全部任务|待收集资料|待确认发票|待完成申报|待检查风险|待生成汇报)$/;

  function currentFolder() {
    const parts = location.pathname.split("/").filter(Boolean);
    return parts.length >= 2 ? parts[parts.length - 2] : "";
  }

  function routeTo(folder) {
    if (!folder || folder === currentFolder()) return;
    location.href = `../${folder}/code.html?v=${appVersion}`;
  }

  function ensureApiClient() {
    if (window.YouziApi) return Promise.resolve(window.YouziApi);
    if (window.__youziApiClientLoading) return window.__youziApiClientLoading;

    window.__youziApiClientLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `../../assets/youzi-api-client.js?v=${appVersion}`;
      script.onload = () => resolve(window.YouziApi || null);
      script.onerror = () => reject(new Error("API 客户端加载失败"));
      document.head.appendChild(script);
    });

    return window.__youziApiClientLoading;
  }

  function chineseLabel(element) {
    const clone = element.cloneNode(true);
    clone.querySelectorAll && clone.querySelectorAll(".material-symbols-outlined").forEach((icon) => icon.remove());
    const text = (clone.textContent || "").replace(/\s+/g, "");
    const pieces = text.match(/[\u4e00-\u9fa5A-Za-z]+/g);
    return pieces ? pieces.join("") : text;
  }

  function iconName(element) {
    const icon = element.querySelector(".material-symbols-outlined");
    return icon ? icon.textContent.trim() : "";
  }

  function routeForLabel(label, icon) {
    for (const [pattern, folder] of actionRoutes) {
      if (pattern.test(label)) return folder;
    }
    for (const [phrase, folder] of phraseRoutes) {
      if (label.includes(phrase)) return folder;
    }
    if (icon && iconRoutes[icon]) return iconRoutes[icon];
    return "";
  }

  function normalizeMaterialIcons() {
    document.querySelectorAll(".material-symbols-outlined").forEach((icon) => {
      const name = (icon.textContent || "").trim();
      const control = icon.closest("button, a, [role='button']");
      if (control && !chineseLabel(control) && !control.getAttribute("aria-label")) {
        control.setAttribute("aria-label", iconLabels[name] || "打开功能");
      }
      icon.setAttribute("aria-hidden", "true");
    });
  }

  function explicitRoute(element) {
    const route = element && element.dataset ? element.dataset.youziRoute : "";
    if (!route) return "";
    return routeMap[route] || route;
  }

  function isRealLink(element) {
    const link = element.closest("a");
    if (!link) return false;
    const href = link.getAttribute("href") || "";
    return href && href !== "#";
  }

  function bindClickable(element, folder, label) {
    if (!element || element.dataset.youziBound || isRealLink(element)) return;
    element.dataset.youziBound = "route";
    element.setAttribute("role", element.getAttribute("role") || "button");
    element.setAttribute("tabindex", element.getAttribute("tabindex") || "0");
    element.setAttribute("aria-label", element.getAttribute("aria-label") || label || "打开功能");
    element.style.cursor = "pointer";
    if (element.tagName === "BUTTON" && !element.getAttribute("type")) {
      element.setAttribute("type", "button");
    }
    const open = (event) => {
      event.preventDefault();
      event.stopPropagation();
      routeTo(folder);
    };
    element.addEventListener("click", open);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") open(event);
    });
  }

  function installToast() {
    if (document.getElementById("youzi-h5-interaction-style")) return;
    const style = document.createElement("style");
    style.id = "youzi-h5-interaction-style";
    style.textContent = `
      .youzi-mini-toast {
        position: fixed;
        left: 50%;
        bottom: calc(112px + env(safe-area-inset-bottom));
        z-index: 9999;
        max-width: min(320px, calc(100vw - 36px));
        padding: 11px 14px;
        border-radius: 999px;
        color: #6b3836;
        background: rgba(255,255,255,0.9);
        border: 1px solid rgba(255,255,255,0.88);
        box-shadow: 0 16px 34px rgba(135,79,76,0.13), inset 0 1px 0 rgba(255,255,255,0.8);
        backdrop-filter: blur(18px);
        font-size: 13px;
        font-weight: 850;
        line-height: 1.35;
        text-align: center;
        opacity: 0;
        pointer-events: none;
        transform: translate(-50%, 8px) scale(0.98);
        transition: opacity 180ms ease, transform 180ms ease;
      }
      .youzi-mini-toast.is-visible {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }
      .youzi-recording {
        color: #874f4c !important;
        background: rgba(255,218,215,0.82) !important;
        box-shadow: 0 0 0 8px rgba(255,183,178,0.18), 0 16px 28px rgba(135,79,76,0.14) !important;
      }
      .youzi-hidden-native-tabbar {
        display: none !important;
      }
      .youzi-global-tabbar {
        position: fixed;
        left: 50%;
        bottom: calc(14px + env(safe-area-inset-bottom));
        z-index: 9997;
        width: min(390px, calc(100vw - 28px));
        min-height: 68px;
        transform: translateX(-50%);
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 4px;
        padding: 9px 10px;
        border-radius: 28px;
        background: rgba(255,255,255,0.86);
        border: 1px solid rgba(255,255,255,0.88);
        box-shadow: 0 20px 48px rgba(135,79,76,0.15), inset 0 1px 0 rgba(255,255,255,0.9);
        backdrop-filter: blur(20px);
      }
      .youzi-global-tabbar button {
        min-width: 0;
        min-height: 50px;
        border: 0;
        border-radius: 22px;
        background: transparent;
        color: #6d5551;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1px;
        font-size: 11px;
        font-weight: 850;
        line-height: 1.2;
        transition: transform 180ms ease, background 180ms ease, color 180ms ease, box-shadow 180ms ease;
      }
      .youzi-global-tabbar button:active {
        transform: scale(0.94);
      }
      .youzi-global-tabbar button.is-active {
        color: #874f4c;
        background: linear-gradient(180deg, rgba(255,232,229,0.96), rgba(255,255,255,0.82));
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.95), 0 10px 18px rgba(135,79,76,0.10);
      }
      .youzi-global-tabbar .material-symbols-outlined {
        font-size: 22px;
        line-height: 1;
      }
      body {
        padding-bottom: max(96px, env(safe-area-inset-bottom)) !important;
      }
      .youzi-live-message {
        animation: youziLiveIn 0.42s cubic-bezier(0.22, 1.16, 0.36, 1) both;
      }
      .youzi-capture-preview {
        position: absolute;
        inset: 18px;
        width: calc(100% - 36px);
        height: calc(100% - 36px);
        object-fit: contain;
        border-radius: 24px;
        z-index: 3;
        background: rgba(255,255,255,0.72);
        box-shadow: 0 18px 38px rgba(111,74,67,0.12);
      }
      .youzi-upload-local {
        border-color: rgba(255,183,178,0.8) !important;
        background: rgba(255,250,248,0.9) !important;
      }
      @keyframes youziLiveIn {
        from { opacity: 0; transform: translateY(12px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  let toastTimer = 0;
  function showToast(message) {
    installToast();
    let toast = document.querySelector(".youzi-mini-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "youzi-mini-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function selectedDocType() {
    const checked = document.querySelector('input[name="doc_type"]:checked');
    const label = checked && checked.closest("label");
    return label ? chineseLabel(label) || "other" : "other";
  }

  let cameraStream = null;
  let cameraStarted = false;
  let cameraCleanupBound = false;

  function cameraVideo() {
    return document.querySelector(".camera-preview");
  }

  function setCameraMode(mode) {
    document.body.classList.toggle("camera-live", mode === "live");
    document.body.classList.toggle("camera-fallback", mode === "fallback");
    document.body.classList.toggle("camera-captured", mode === "captured");
  }

  function setCaptureState(state, message) {
    if (currentFolder() !== routeMap.invoiceCamera) return;
    document.body.classList.remove("capture-active", "capture-idle", "capture-ready");
    document.body.classList.add(state === "active" ? "capture-active" : state === "ready" ? "capture-ready" : "capture-idle");
    const status = document.querySelector(".status-pill");
    if (!status || !message) return;
    const icon = status.querySelector(".icon");
    const iconClone = icon ? icon.cloneNode(true) : null;
    const use = iconClone && iconClone.querySelector("use");
    if (use) use.setAttribute("href", state === "active" ? "#icon-scan" : "#icon-camera");
    status.textContent = "";
    if (iconClone) status.appendChild(iconClone);
    status.append(document.createTextNode(` ${message}`));
  }

  function stopCameraPreview() {
    if (!cameraStream) return;
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }

  async function startCameraPreview() {
    if (currentFolder() !== routeMap.invoiceCamera || cameraStarted) return;
    cameraStarted = true;
    const video = cameraVideo();
    if (!video || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraMode("fallback");
      setCaptureState("ready", "可点拍照调用系统相机");
      return;
    }

    setCaptureState("ready", "正在打开相机");
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 1706 }
        },
        audio: false
      });
      video.srcObject = cameraStream;
      await video.play().catch(() => {});
      setCameraMode("live");
      setCaptureState("ready", "对准票据，点下方按钮拍照");
      if (!cameraCleanupBound) {
        cameraCleanupBound = true;
        window.addEventListener("pagehide", stopCameraPreview);
      }
    } catch {
      cameraStream = null;
      setCameraMode("fallback");
      setCaptureState("ready", "未拿到相机权限，可点拍照或相册选择");
    }
  }

  function makeImageFile(blob) {
    try {
      return new File([blob], `invoice-${Date.now()}.jpg`, { type: "image/jpeg" });
    } catch {
      blob.name = `invoice-${Date.now()}.jpg`;
      return blob;
    }
  }

  function captureFrameFromVideo() {
    const video = cameraVideo();
    if (!cameraStream || !video || !video.videoWidth || !video.videoHeight) {
      return Promise.resolve(null);
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return Promise.resolve(null);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob ? makeImageFile(blob) : null), "image/jpeg", 0.92);
    });
  }

  async function captureFromLiveCamera() {
    const file = await captureFrameFromVideo();
    if (!file) return false;
    setCameraMode("captured");
    updateCapturePreview(file);
    uploadIfPossible(file, appendUploadQueueItem(file));
    return true;
  }

  function updateCapturePreview(file) {
    const frame = document.querySelector(".focus-frame");
    if (!frame || !file || !file.type.startsWith("image/")) return;
    const old = frame.querySelector(".youzi-capture-preview");
    if (old) old.remove();
    const image = document.createElement("img");
    image.className = "youzi-capture-preview";
    image.alt = "已选择的票据预览";
    image.src = URL.createObjectURL(file);
    image.onload = () => window.setTimeout(() => URL.revokeObjectURL(image.src), 1200);
    frame.appendChild(image);
    setCameraMode("captured");
    setCaptureState("active", "图片已选好，正在识别");
  }

  function appendUploadQueueItem(file) {
    const sections = Array.from(document.querySelectorAll("section"));
    const queue = sections.find((section) => /上传队列/.test(section.textContent || ""));
    if (!queue || !file) return null;

    const item = document.createElement("div");
    item.className = "youzi-upload-local bg-surface-container-lowest border border-outline-variant rounded-xl p-md";
    item.innerHTML = `
      <div class="flex items-center justify-between mb-sm">
        <div class="flex items-center gap-md min-w-0">
          <div class="w-12 h-12 bg-surface-container rounded-lg flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-primary">${file.type.startsWith("image/") ? "image" : "description"}</span>
          </div>
          <div class="min-w-0">
            <p class="font-label-lg text-label-lg text-on-surface truncate">${escapeHtml(file.name)}</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">${Math.max(1, Math.round(file.size / 1024))} KB</p>
          </div>
        </div>
        <span class="youzi-upload-status font-label-md text-label-md text-primary">待上传</span>
      </div>
      <div class="w-full bg-surface-variant rounded-full h-1.5">
        <div class="youzi-upload-progress bg-primary h-1.5 rounded-full" style="width: 12%"></div>
      </div>
    `;
    const title = queue.querySelector("h2");
    if (title) title.insertAdjacentElement("afterend", item);
    else queue.prepend(item);
    return item;
  }

  async function uploadIfPossible(file, queueItem) {
    const status = queueItem && queueItem.querySelector(".youzi-upload-status");
    const progress = queueItem && queueItem.querySelector(".youzi-upload-progress");
    if (status) status.textContent = "本地待上传";
    try {
      await ensureApiClient();
    } catch {
      // Fall through to the offline preview message below.
    }
    if (!window.YouziApi || !window.YouziApi.uploadDocument) {
      showToast("文件还在本机，没有发送。登录后请重新选择上传。");
      return;
    }
    try {
      if (status) status.textContent = "上传中";
      if (progress) progress.style.width = "45%";
      await window.YouziApi.uploadDocument(file, { doc_type: selectedDocType() });
      if (status) status.textContent = "已上传";
      if (progress) progress.style.width = "100%";
      showToast("资料已上传，后续可进入 AI 识别。");
    } catch (error) {
      if (status) status.textContent = "本地待上传";
      if (progress) progress.style.width = "28%";
      const message = error.message || "";
      if (/authenticated|登录|401/i.test(message)) {
        showToast("请先登录后再上传，文件还没有发送。");
      } else if (/模型服务|API 客户端|Failed to fetch|NetworkError/i.test(message)) {
        showToast("图片已选好，检查网络后可重试上传。");
      } else {
        showToast("上传没有完成，请稍后重试。");
      }
    }
  }

  function openFilePicker(mode) {
    const input = document.createElement("input");
    input.type = "file";
    input.hidden = true;
    input.accept = mode === "file" ? "image/*,.pdf,.doc,.docx" : "image/*";
    if (mode === "camera") input.setAttribute("capture", "environment");
    if (mode !== "camera") input.multiple = true;
    input.addEventListener("change", () => {
      const files = Array.from(input.files || []);
      if (!files.length) return;
      files.forEach((file) => {
        updateCapturePreview(file);
        uploadIfPossible(file, appendUploadQueueItem(file));
      });
    }, { once: true });
    document.body.appendChild(input);
    input.click();
    window.setTimeout(() => input.remove(), 120000);
  }

  function bindDeviceInputs() {
    const folder = currentFolder();
    if (!["_26", "_38"].includes(folder)) return;
    if (folder === routeMap.invoiceCamera) {
      setCaptureState("ready", "相机准备中");
      startCameraPreview();
    }

    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound) return;
      const label = chineseLabel(button);
      const aria = (button.getAttribute("aria-label") || "").trim();
      const icon = iconName(button);
      const isShutter = button.classList.contains("shutter-button");
      let mode = "";
      if (aria === "关闭" || label === "关闭") {
        button.dataset.youziBound = "close-capture";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          routeTo(routeMap.invoice);
        });
        return;
      }
      if (label === "手录" || aria === "手录") {
        button.dataset.youziBound = "manual-entry";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          routeTo(routeMap.entry);
        });
        return;
      }
      if (isShutter || label === "拍照" || /拍照/.test(aria) || icon === "photo_camera" || icon === "camera_alt") mode = "camera";
      if (label === "相册" || icon === "photo_library") mode = "gallery";
      if (label === "文件" || icon === "upload_file" || label === "重新上传") mode = "file";
      if (label === "闪光灯" || aria === "闪光灯") {
        button.dataset.youziBound = "flash";
        button.addEventListener("click", () => showToast("H5 暂不能直接控制闪光灯，请使用系统相机补光。"));
        return;
      }
      if (!mode) return;
      button.dataset.youziBound = "file";
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (folder === routeMap.invoiceCamera && mode === "camera") {
          setCaptureState("ready", cameraStream ? "正在拍摄当前画面" : "正在打开系统相机");
          const captured = await captureFromLiveCamera();
          if (captured) return;
        }
        openFilePicker(mode);
      });
    });
  }

  function bindNavigation() {
    const folderNow = currentFolder();
    const navTargets = document.querySelectorAll("nav a, nav button, nav > div, nav .grid > div, nav .grid > button");
    navTargets.forEach((element) => {
      if (!["A", "BUTTON"].includes(element.tagName) && element.querySelector("a, button")) return;
      const label = chineseLabel(element);
      const folder = explicitRoute(element) || routeForLabel(label, iconName(element));
      if (folder) bindClickable(element, folder, label);
    });

    const actionTargets = document.querySelectorAll(
      ".enterprise-action, .module-tile, .squishy-card, .task-card, .tool-card, .soft-button, .action-sheet button, main button"
    );
    actionTargets.forEach((element) => {
      if (element.dataset.youziBound || element.closest("nav") || isRealLink(element)) return;
      if (folderNow === routeMap.calculator && element.classList.contains("jelly-button")) return;
      if (folderNow === routeMap.bookkeeping && element.classList.contains("squishy-btn")) return;
      const label = chineseLabel(element);
      const icon = iconName(element);
      if (icon === "arrow_back") {
        element.dataset.youziBound = "back";
        element.addEventListener("click", () => {
          if (history.length > 1) history.back();
          else routeTo(routeMap.workbench);
        });
        return;
      }
      const folder = explicitRoute(element) || routeForLabel(label, icon);
      if (folder && label && !genericButtonIgnore.test(label)) {
        bindClickable(element, folder, label);
      }
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function aiReply(input) {
    const text = input.replace(/\s+/g, "");
    if (/发票|票据|抬头|税号/.test(text)) {
      return "收到。我会先按抬头、税号、金额、税额和重复票过一遍，低置信的地方会单独标出来让你确认。";
    }
    if (/流水|银行|对账/.test(text)) {
      return "可以。我会把流水按收入、采购、报销、往来和异常波动先分好，再给你一版待核对清单。";
    }
    if (/老板|汇报|报告/.test(text)) {
      return "明白。我会先整理收入、成本、现金流、资料缺口和风险点，生成一版能直接改的汇报草稿。";
    }
    if (/税|申报|个税|增值税/.test(text)) {
      return "我先帮你拆成税期、资料、风险和下一步动作。涉及申报口径的地方会标注为待确认，不会替你偷偷拍板。";
    }
    if (/材料|资料|缺什么|缺啥/.test(text)) {
      return "我看了一眼：优先补流水，其次确认异常发票，再处理报销附件。今天先做这三件就很稳。";
    }
    return "收到，我先帮你拆成待办、资料、风险和下一步。你不用一下想完整，我会一点点接住。";
  }

  function appendChatMessage(stream, side, message) {
    const wrap = document.createElement("div");
    wrap.className = side === "user" ? "flex justify-end youzi-live-message" : "flex justify-start youzi-live-message";
    if (side === "user") {
      wrap.innerHTML = `
        <div class="max-w-[85%] bg-primary-container text-on-primary-container px-7 py-5 super-ellipse jelly-shadow border-t border-white/40 bubble-user-q">
          <p class="font-body-md text-body-md leading-relaxed bubble-text-q">${escapeHtml(message)}</p>
        </div>
      `;
    } else {
      wrap.innerHTML = `
        <div class="flex gap-3 items-end">
          <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md border border-primary/10 mb-2 robot-talking">
            <img alt="小柚头像" class="yuzu-qbot-mini" src="../../assets/yuzu-qbot-cutout.png"/>
          </div>
          <div class="max-w-[88%] jelly-glass px-7 py-5 super-ellipse border border-white/60 bubble-ai-q">
            <p class="font-body-md text-body-md leading-relaxed text-on-surface bubble-text-q">${escapeHtml(message)}</p>
          </div>
        </div>
      `;
    }
    stream.appendChild(wrap);
    wrap.scrollIntoView({ behavior: "smooth", block: "end" });
    return wrap;
  }

  function updateChatMessage(wrap, message) {
    const text = wrap && wrap.querySelector(".bubble-text-q");
    if (text) text.textContent = message;
  }

  function readSavedProfile() {
    try {
      return JSON.parse(localStorage.getItem("youzi-profile") || "null");
    } catch {
      return null;
    }
  }

  function assistantTeamContext() {
    const profile = readSavedProfile() || {};
    const now = new Date();
    return {
      jurisdiction: profile.jurisdiction || "中国大陆",
      tax_period: profile.taxPeriod || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
      entity_type: profile.entityType || "",
      industry: profile.industry || "",
      taxpayer_type: profile.taxpayerType || "",
      document_summary: profile.accountName ? `当前账套：${profile.accountName}` : ""
    };
  }

  function bindSavedProfile() {
    const profile = readSavedProfile();
    if (!profile || !profile.accountName) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const displayName = profile.displayName || "我";
    const summary = `${displayName} · ${profile.accountName} · ${month}月账套`;
    document.querySelectorAll("[data-profile-summary]").forEach((element) => {
      element.textContent = summary;
    });
    document.querySelectorAll("[data-account-summary]").forEach((element) => {
      element.textContent = `${profile.accountName} · ${year} 年 ${month} 月`;
    });
    document.querySelectorAll("[data-account-name]").forEach((element) => {
      element.textContent = profile.accountName;
    });
    document.querySelectorAll("[data-period-name]").forEach((element) => {
      element.textContent = `${year}年${month}月账套`;
    });
  }

  function setTeamRunning() {
    const panel = document.querySelector("[data-cpa-team-panel]");
    if (!panel) return;
    panel.querySelectorAll("[data-agent-id]").forEach((row, index) => {
      row.dataset.status = index === 0 ? "running" : "queued";
      const state = row.querySelector(".cpa-agent-state");
      if (state) state.textContent = index === 0 ? "分诊中" : "排队中";
    });
    const status = panel.querySelector("[data-cpa-team-status]");
    if (status) status.textContent = "正在核对上下文、分派专业 Agent 并执行质量门禁。";
    const risk = panel.querySelector("[data-cpa-team-risk]");
    if (risk) {
      risk.dataset.level = "running";
      risk.textContent = "专业复核中";
    }
  }

  function updateTeamPanel(result) {
    const panel = document.querySelector("[data-cpa-team-panel]");
    if (!panel || !result) return;
    const states = {
      completed: "已复核",
      needs_review: "待复核",
      blocked: "已拦截",
      queued: "排队中",
      running: "处理中"
    };
    const agents = Array.isArray(result.agents) ? result.agents : [];
    agents.forEach((agent) => {
      const row = panel.querySelector(`[data-agent-id="${agent.id}"]`);
      if (!row) return;
      row.dataset.status = agent.status || "needs_review";
      const state = row.querySelector(".cpa-agent-state");
      if (state) state.textContent = states[agent.status] || "已分诊";
      row.title = agent.note || "";
    });
    const risk = panel.querySelector("[data-cpa-team-risk]");
    if (risk) {
      risk.dataset.level = result.risk_level || result.delivery_status || "medium";
      risk.textContent = result.review_required ? "需专业人员复核" : "AI 交叉复核完成";
    }
    const status = panel.querySelector("[data-cpa-team-status]");
    if (status) {
      const sourceCount = Array.isArray(result.sources_used) ? result.sources_used.length : 0;
      const missingCount = Array.isArray(result.missing_inputs) ? result.missing_inputs.length : 0;
      status.textContent = missingCount
        ? `还缺 ${missingCount} 项关键信息，已停止输出确定结论。`
        : `已完成 7 Agent 复核，引用 ${sourceCount} 项来源，状态：${result.delivery_status || "待确认"}。`;
    }
  }

  function formatTeamAnswer(result) {
    const parts = [result.answer || result.summary || "智囊团已完成分诊。"];
    if (Array.isArray(result.missing_inputs) && result.missing_inputs.length) {
      parts.push(`还需补充：${result.missing_inputs.join("、")}`);
    }
    if (Array.isArray(result.next_actions) && result.next_actions.length) {
      parts.push(`下一步：${result.next_actions.join("；")}`);
    }
    if (result.review_required) {
      parts.push(`复核状态：${result.review_reason || "涉及专业判断，需具备相应资质的专业人员复核。"}`);
    } else {
      parts.push("复核状态：AI Agent 交叉复核完成，仍请结合原始资料确认。");
    }
    return parts.filter(Boolean).join("\n\n");
  }

  function localTeamFallback(value) {
    const specialized = /申报|报税|税率|处罚|稽查|抵扣|节税|合规|账套|主体|凭证|我公司|我们公司|青禾/.test(value);
    const agentIds = ["orchestrator", "accounting_specialist", "tax_compliance_specialist", "audit_risk_specialist", "document_specialist", "policy_researcher", "quality_reviewer"];
    return {
      answer: specialized
        ? "智囊团已完成本地分诊，但当前预览没有可验证的主体类型和权威政策来源，因此不会给出确定结论。"
        : aiReply(value),
      delivery_status: specialized ? "needs_input" : "preview_draft",
      risk_level: specialized ? "high" : "low",
      review_required: specialized,
      review_reason: specialized ? "请补充主体类型，并在联网服务中完成来源检索和专业复核。" : "",
      missing_inputs: specialized ? ["主体类型", "相关原始资料"] : [],
      sources_used: [],
      next_actions: specialized ? ["补充主体类型", "上传相关资料", "重新执行智囊团复核"] : ["结合原始资料确认"],
      agents: agentIds.map((id, index) => ({ id, status: specialized && index > 0 ? "needs_review" : "completed" }))
    };
  }

  function bindAssistantChat() {
    const input = document.querySelector('input[placeholder*="问问"], input[placeholder*="智囊团"]');
    const stream = document.querySelector("main .space-y-8.max-w-2xl") || document.querySelector("main .space-y-8");
    if (!input || !stream) return;

    const buttons = Array.from(document.querySelectorAll("button"));
    const sendButton = buttons.find((button) => iconName(button) === "send");
    const micButton = buttons.find((button) => iconName(button) === "mic");
    const addButton = buttons.find((button) => iconName(button) === "add_circle");
    const chatHistory = [];
    let pending = false;

    async function send() {
      if (pending) {
        showToast("小柚还在思考上一条，马上就好。");
        return;
      }
      const value = input.value.trim() || "帮我看看今天最该先处理什么";
      input.value = "";
      appendChatMessage(stream, "user", value);
      const thinking = appendChatMessage(stream, "ai", "AI CPA 智囊团正在分诊、检索和交叉复核...");
      pending = true;
      setTeamRunning();

      try {
        await ensureApiClient();
        if (!window.YouziApi || !window.YouziApi.cpaTeamReview) {
          throw new Error("前端 API 客户端未加载");
        }
        const result = await window.YouziApi.cpaTeamReview({
          message: value,
          history: chatHistory.slice(-8),
          reasoning_level: "high",
          context: assistantTeamContext()
        });
        const reply = formatTeamAnswer(result);
        updateTeamPanel(result);
        updateChatMessage(thinking, reply);
        chatHistory.push({ role: "user", content: value }, { role: "assistant", content: reply });
      } catch (error) {
        const fallback = localTeamFallback(value);
        updateTeamPanel(fallback);
        updateChatMessage(thinking, formatTeamAnswer(fallback));
        showToast("当前为本地安全分诊，未伪造专业确认结果。");
      } finally {
        pending = false;
      }
    }

    if (sendButton && !sendButton.dataset.youziBound) {
      sendButton.dataset.youziBound = "send";
      sendButton.setAttribute("aria-label", "发送消息");
      sendButton.addEventListener("click", send);
    }

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") send();
    });

    const teamStart = document.querySelector("[data-cpa-team-start]");
    if (teamStart && !teamStart.dataset.youziBound) {
      teamStart.dataset.youziBound = "cpa-team-start";
      teamStart.addEventListener("click", () => {
        input.value = input.value || "请复核本月账套最需要先处理的合规事项";
        send();
      });
    }

    if (micButton && !micButton.dataset.youziBound) {
      let recording = false;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = SpeechRecognition ? new SpeechRecognition() : null;
      micButton.dataset.youziBound = "mic";
      micButton.setAttribute("aria-label", "语音输入");
      if (recognition) {
        recognition.lang = "zh-CN";
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let transcript = "";
          for (let index = event.resultIndex; index < event.results.length; index += 1) {
            transcript += event.results[index][0].transcript;
          }
          if (transcript.trim()) input.value = transcript.trim();
        };
        recognition.onerror = () => {
          recording = false;
          micButton.classList.remove("youzi-recording");
          const icon = micButton.querySelector(".material-symbols-outlined");
          if (icon) icon.textContent = "mic";
          showToast("没有识别到语音，可以换成文字输入。");
        };
        recognition.onend = () => {
          recording = false;
          micButton.classList.remove("youzi-recording");
          const icon = micButton.querySelector(".material-symbols-outlined");
          if (icon) icon.textContent = "mic";
          if (input.value.trim()) {
            input.focus();
            showToast("已识别到输入框，可以直接发送。");
          }
        };
      }
      micButton.addEventListener("click", () => {
        const icon = micButton.querySelector(".material-symbols-outlined");
        if (!recognition) {
          input.value = input.value || "帮我整理今天的材料缺口";
          input.focus();
          showToast("当前浏览器不支持语音识别，已给你放入文字模板。");
          return;
        }
        if (recording) {
          recognition.stop();
          return;
        }
        recording = true;
        micButton.classList.add("youzi-recording");
        if (icon) icon.textContent = "graphic_eq";
        showToast("我在听，说完会自动整理到输入框。");
        try {
          recognition.start();
        } catch (error) {
          recognition.stop();
        }
      });
    }

    if (addButton && !addButton.dataset.youziBound) {
      addButton.dataset.youziBound = "upload";
      addButton.setAttribute("aria-label", "上传资料");
      addButton.addEventListener("click", () => routeTo(routeMap.upload));
    }
  }

  function bindModeSwitch() {
    const buttons = Array.from(document.querySelectorAll(".mode-switch button"));
    const contextRow = document.querySelector(".context-row");
    if (!buttons.length || !contextRow) return;
    buttons.forEach((button) => {
      if (button.dataset.youziBound) return;
      button.dataset.youziBound = "mode";
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.remove("is-active"));
        button.classList.add("is-active");
        const personal = /个人/.test(button.textContent || "");
        contextRow.innerHTML = personal
          ? "<span class=\"context-pill\">个人助理</span><span class=\"context-pill\">本月收支</span><span class=\"context-pill\">个税提醒</span>"
          : "<span class=\"context-pill\">青禾科技</span><span class=\"context-pill\">2026年7月账套</span><span class=\"context-pill\">上海 · 一般纳税人</span>";
        showToast(personal ? "已切到个人助理模式。" : "已切到企业会计模式。");
      });
    });
  }

  function bindBackControls() {
    document.querySelectorAll(".material-symbols-outlined").forEach((icon) => {
      const name = icon.textContent.trim();
      if (!["arrow_back", "arrow_back_ios_new", "chevron_left"].includes(name)) return;

      const target = icon.closest("button, a, [role='button']") || icon;
      if (target.dataset.youziBound === "back") return;
      if (target.tagName === "A") {
        const href = target.getAttribute("href") || "";
        if (href && href !== "#") return;
      }

      target.dataset.youziBound = "back";
      target.setAttribute("role", target.getAttribute("role") || "button");
      target.setAttribute("tabindex", target.getAttribute("tabindex") || "0");
      target.setAttribute("aria-label", target.getAttribute("aria-label") || "返回");
      target.style.cursor = "pointer";

      const goBack = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (history.length > 1) history.back();
        else routeTo(routeMap.workbench);
      };

      target.addEventListener("click", goBack);
      target.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") goBack(event);
      });
    });
  }

  function pageTitle() {
    const title = document.querySelector("h1, .top-title, .page-title");
    return ((title && title.textContent) || document.title || "柚子导出").replace(/\s+/g, "").slice(0, 32) || "柚子导出";
  }

  function collectReadableText() {
    const main = document.querySelector("main") || document.body;
    return (main.innerText || main.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
  }

  async function copyText(text) {
    if (!text) throw new Error("没有可复制内容");
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "readonly");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }

  function downloadWord(title, text) {
    const safeTitle = title || pageTitle();
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(safeTitle)}</title></head><body><pre style="font-family:'Microsoft YaHei',sans-serif;white-space:pre-wrap;line-height:1.7;">${escapeHtml(text)}</pre></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${safeTitle}.doc`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function printAsPdf(title, text) {
    const popup = window.open("", "_blank");
    if (!popup) {
      downloadWord(title, text);
      showToast("弹窗被拦截，已改为导出 Word。");
      return;
    }
    popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:'Microsoft YaHei',sans-serif;margin:28px;color:#302421}.paper{border:1px solid #ead8d4;border-radius:18px;padding:24px}pre{white-space:pre-wrap;line-height:1.8;font-size:14px}</style></head><body><div class="paper"><h1>${escapeHtml(title)}</h1><pre>${escapeHtml(text)}</pre></div></body></html>`);
    popup.document.close();
    popup.focus();
    window.setTimeout(() => popup.print(), 180);
  }

  function bindDocumentActions() {
    document.querySelectorAll("button").forEach((button) => {
      if (button.id || button.dataset.youziBound || button.closest("nav, form, [role='tablist']")) return;
      const label = chineseLabel(button);
      if (!/(复制|导出|下载|PDF|Word)/i.test(label)) return;
      button.dataset.youziBound = "document-action";
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = collectReadableText();
        if (!text) {
          showToast("当前页面还没有可导出的内容。");
          return;
        }
        if (/复制/.test(label)) {
          try {
            await copyText(text);
            showToast("内容已复制。");
          } catch {
            showToast("复制失败，可以长按正文手动选择。");
          }
          return;
        }
        if (/PDF/i.test(label)) {
          printAsPdf(pageTitle(), text);
          showToast("请选择保存为 PDF。");
          return;
        }
        downloadWord(pageTitle(), text);
        showToast("已导出 Word。");
      });
    });
  }

  function bindVoiceActions() {
    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound || button.closest("nav")) return;
      const label = chineseLabel(button);
      const icon = iconName(button);
      if (icon !== "mic" && !/语音|录音/.test(label)) return;

      const targetInput = document.querySelector("main input:not([type='hidden']), main textarea, input:not([type='hidden']), textarea");
      if (!targetInput) return;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = SpeechRecognition ? new SpeechRecognition() : null;
      let recording = false;
      button.dataset.youziBound = "voice";
      button.setAttribute("aria-label", button.getAttribute("aria-label") || "语音输入");

      if (recognition) {
        recognition.lang = "zh-CN";
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let transcript = "";
          for (let index = event.resultIndex; index < event.results.length; index += 1) {
            transcript += event.results[index][0].transcript;
          }
          if (transcript.trim()) targetInput.value = transcript.trim();
        };
        recognition.onend = () => {
          recording = false;
          button.classList.remove("youzi-recording");
          if (targetInput.value.trim()) showToast("语音已整理到输入框。");
        };
        recognition.onerror = () => {
          recording = false;
          button.classList.remove("youzi-recording");
          showToast("没有识别到语音，可以直接输入文字。");
        };
      }

      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        targetInput.focus();
        if (!recognition) {
          showToast("当前浏览器不支持语音识别，已定位到输入框。");
          return;
        }
        if (recording) {
          recognition.stop();
          return;
        }
        recording = true;
        button.classList.add("youzi-recording");
        showToast("我在听，说完会自动填入。");
        try {
          recognition.start();
        } catch {
          recording = false;
          button.classList.remove("youzi-recording");
        }
      });
    });
  }

  function installUnifiedTabBar() {
    const folder = currentFolder();
    if (immersiveToolFolders.has(folder)) return;
    if (folder.startsWith("admin_") || folder === "_44" || folder === "_11" || folder === "_2" || folder === "_54") return;
    if (document.querySelector(".youzi-global-tabbar")) return;

    const navSignature = /工作台|首页|助手|发票|资料|材料|工具|我的|消息|预算|记账|账本|识别/;
    document.querySelectorAll("nav").forEach((nav) => {
      const text = (nav.textContent || "").replace(/\s+/g, "");
      if (navSignature.test(text)) nav.classList.add("youzi-hidden-native-tabbar");
    });

    const items = [
        { label: "工作台", icon: "dashboard", folder: routeMap.workbench, active: [routeMap.workbench, routeMap.report, routeMap.plan, routeMap.bookkeeping, routeMap.entry, routeMap.stats, routeMap.task, routeMap.taskDetail, routeMap.message, routeMap.tax, routeMap.bossReport, routeMap.risk, routeMap.game] },
      { label: "助手", icon: "smart_toy", folder: routeMap.assistant, active: [routeMap.assistant] },
      { label: "发票", icon: "receipt_long", folder: routeMap.invoice, active: [routeMap.invoice, routeMap.invoiceCamera] },
      { label: "资料", icon: "folder_open", folder: routeMap.material, active: [routeMap.material, routeMap.upload, routeMap.ocr, routeMap.materialDetail] },
      { label: "我的", icon: "person", folder: routeMap.profile, active: [routeMap.profile, routeMap.privacy, routeMap.tools, routeMap.calculator] }
    ];

    const nav = document.createElement("nav");
    nav.className = "youzi-global-tabbar";
    nav.setAttribute("aria-label", "柚子主导航");
    nav.innerHTML = items.map((item) => `
      <button type="button" class="${item.active.includes(folder) ? "is-active" : ""}" data-folder="${item.folder}" aria-label="${item.label}">
        <span class="material-symbols-outlined" aria-hidden="true">${item.icon}</span>
        <span>${item.label}</span>
      </button>
    `).join("");
    nav.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-folder]");
      if (!button) return;
      routeTo(button.dataset.folder);
    });
    document.body.appendChild(nav);
  }

  function bindBookkeepingPage() {
    if (currentFolder() !== routeMap.bookkeeping) return;

    const totalEl = document.querySelector("main h2");
    const listContainer = Array.from(document.querySelectorAll("main section, main div"))
      .find((node) => /今日|支出|收入|明细/.test(node.textContent || "")) || document.querySelector("main");
    const buttons = Array.from(document.querySelectorAll("button.squishy-btn, main button"));
    const categoryButtons = buttons.filter((button) => /餐饮|购物|交通|更多/.test(chineseLabel(button)));
    const addButton = buttons.find((button) => iconName(button) === "add" || chineseLabel(button) === "add");
    const storageKey = "youzi-bookkeeping-records";

    function readRecords() {
      try {
        return JSON.parse(localStorage.getItem(storageKey) || "[]");
      } catch {
        return [];
      }
    }

    function saveRecords(records) {
      localStorage.setItem(storageKey, JSON.stringify(records.slice(0, 50)));
    }

    function commitRecord(category, rawAmount, note) {
      const amount = Number(String(rawAmount).replace(/[^\d.-]/g, ""));
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast("金额需要是大于 0 的数字。");
        return false;
      }
      const records = readRecords();
      records.unshift({ category, amount, note: note || category, createdAt: new Date().toISOString() });
      saveRecords(records);
      render();
      showToast("已记上，月底统计会带上它。");
      return true;
    }

    function openRecordSheet(category) {
      document.querySelector(".youzi-record-sheet")?.remove();
      const sheet = document.createElement("div");
      sheet.className = "youzi-record-sheet";
      sheet.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(58,39,35,.16);display:flex;align-items:flex-end;justify-content:center;padding:18px;";
      sheet.innerHTML = `
        <div style="width:min(430px,100%);border-radius:30px;background:rgba(255,250,247,.96);border:1px solid rgba(255,255,255,.78);box-shadow:0 24px 60px rgba(135,79,76,.18);padding:22px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
            <strong style="font-size:20px;color:#874f4c;">记录${escapeHtml(category)}</strong>
            <button type="button" data-close style="width:40px;height:40px;border:0;border-radius:999px;background:rgba(255,255,255,.74);color:#874f4c;">关闭</button>
          </div>
          <label style="display:block;color:#8a655d;font-weight:700;margin-bottom:8px;">金额</label>
          <input data-amount inputmode="decimal" autocomplete="off" placeholder="例如 28.50" style="width:100%;height:54px;border:1px solid rgba(135,79,76,.14);border-radius:20px;padding:0 16px;background:white;font-size:22px;color:#6f4a43;outline:none;" />
          <label style="display:block;color:#8a655d;font-weight:700;margin:16px 0 8px;">备注</label>
          <input data-note autocomplete="off" value="${escapeHtml(category)}" style="width:100%;height:48px;border:1px solid rgba(135,79,76,.12);border-radius:18px;padding:0 14px;background:rgba(255,255,255,.82);color:#6f4a43;outline:none;" />
          <button type="button" data-save style="width:100%;height:54px;margin-top:18px;border:0;border-radius:999px;background:linear-gradient(135deg,#ffd9ce,#b16a64);color:white;font-weight:800;font-size:17px;box-shadow:0 14px 28px rgba(177,106,100,.22);">存入账本</button>
        </div>
      `;
      const close = () => sheet.remove();
      sheet.addEventListener("click", (event) => {
        if (event.target === sheet || event.target.closest("[data-close]")) close();
        const save = event.target.closest("[data-save]");
        if (!save) return;
        event.preventDefault();
        event.stopPropagation();
        const amount = sheet.querySelector("[data-amount]").value;
        const note = sheet.querySelector("[data-note]").value.trim();
        if (commitRecord(category, amount, note)) close();
      });
      document.body.appendChild(sheet);
      window.setTimeout(() => sheet.querySelector("[data-amount]")?.focus(), 50);
    }

    function render() {
      const records = readRecords();
      const total = records.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      if (totalEl) totalEl.textContent = `￥${total.toFixed(2)}`;
      if (!listContainer) return;
      let panel = document.getElementById("youzi-bookkeeping-list");
      if (!panel) {
        panel = document.createElement("section");
        panel.id = "youzi-bookkeeping-list";
        panel.className = "mt-6 rounded-[28px] bg-white/70 border border-white/70 p-5 shadow-[0_18px_42px_rgba(135,79,76,0.10)]";
        listContainer.appendChild(panel);
      }
      panel.innerHTML = `
        <div class="flex items-center justify-between mb-3">
          <strong class="text-primary">本地明细</strong>
          <span class="text-xs text-on-surface-variant">${records.length} 笔</span>
        </div>
        ${records.length ? records.slice(0, 6).map((item) => `
          <div class="flex items-center justify-between py-2 border-t border-primary/10">
            <span>${escapeHtml(item.note || item.category)}</span>
            <strong class="text-primary">-${Number(item.amount || 0).toFixed(2)}</strong>
          </div>
        `).join("") : `<p class="text-sm text-on-surface-variant">今天还没有记账，点上面的分类就能添加。</p>`}
      `;
    }

    categoryButtons.forEach((button) => {
      button.dataset.youziBound = "bookkeeping";
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openRecordSheet(chineseLabel(button).replace(/spa|restaurant|shopping_bag|directions_bus|more_horiz/g, "") || "支出");
      });
    });

    if (addButton && !addButton.dataset.youziBound) {
      addButton.dataset.youziBound = "bookkeeping-add";
      addButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openRecordSheet("支出");
      });
    }

    render();
  }

  function bindTaskWorkflowActions() {
    const folder = currentFolder();
    if (![routeMap.task, routeMap.taskDetail].includes(folder)) return;

    if (folder === routeMap.task) {
      const cards = Array.from(document.querySelectorAll(".task-list-card"));
      document.querySelectorAll(".task-filter-chip").forEach((chip) => {
        chip.dataset.youziBound = "task-filter";
        chip.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const filter = chineseLabel(chip);
          document.querySelectorAll(".task-filter-chip").forEach((item) => {
            item.classList.toggle("bg-primary-container/20", item === chip);
            item.classList.toggle("text-primary", item === chip);
          });
          cards.forEach((card) => {
            const show = filter === "全部任务" || (card.textContent || "").includes(filter.replace("待", ""));
            card.style.display = show ? "" : "none";
          });
          showToast(`已筛选：${filter}`);
        });
      });

      document.querySelectorAll("main button").forEach((button) => {
        if (button.dataset.youziBound) return;
        const label = chineseLabel(button);
        if (label === "新建任务") {
          button.dataset.youziBound = "task-create";
          button.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            const list = document.querySelector(".space-y-3");
            const item = document.createElement("div");
            item.className = "bento-card task-list-card p-4 md:p-6 flex flex-col gap-2";
            item.innerHTML = `
              <div class="flex items-center justify-between gap-3">
                <h3 class="font-headline-sm text-headline-sm text-on-background">新建待办</h3>
                <span class="status-badge status-progress">草稿</span>
              </div>
              <p class="font-body-sm text-body-sm text-on-surface-variant">待补充资料 · 刚刚创建</p>
            `;
            list && list.prepend(item);
            showToast("已创建任务草稿，可进入详情继续补充。");
          });
        }
        if (/查看详情|立即处理|继续处理|查看记录/.test(label)) {
          button.dataset.youziBound = "task-open";
          button.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            routeTo(routeMap.taskDetail);
          });
        }
        if (/开始收集/.test(label)) {
          button.dataset.youziBound = "task-upload";
          button.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            routeTo(routeMap.upload);
          });
        }
      });
      return;
    }

    document.querySelectorAll("main button, header button").forEach((button) => {
      if (button.dataset.youziBound && button.dataset.youziBound !== "back") return;
      const label = chineseLabel(button);
      if (/更多选项/.test(button.getAttribute("aria-label") || "") || iconName(button) === "more_vert") {
        button.dataset.youziBound = "task-more";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          showToast("更多操作：复制任务、删除任务、导出记录。");
        });
      }
      if (/生成处理建议/.test(label)) {
        button.dataset.youziBound = "task-ai";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const step = button.closest(".relative") || document.querySelector("main section");
          if (!document.getElementById("youzi-task-suggestion")) {
            const panel = document.createElement("div");
            panel.id = "youzi-task-suggestion";
            panel.className = "mt-sm bg-white border border-secondary/20 rounded-lg p-sm text-body-sm text-on-surface-variant";
            panel.textContent = "建议先核对研发费用台账、业务招待费限额和未抵扣进项税，再生成申报草稿。";
            step && step.appendChild(panel);
          }
          showToast("处理建议已生成。");
        });
      }
      if (/编辑备注/.test(label) || /编辑备注/.test(button.getAttribute("aria-label") || "")) {
        button.dataset.youziBound = "task-note";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const note = button.closest("section")?.querySelector("p");
          if (note) {
            note.contentEditable = "true";
            note.focus();
          }
          showToast("备注已可编辑。");
        });
      }
      if (/标记完成/.test(label)) {
        button.dataset.youziBound = "task-complete";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          button.textContent = "已完成";
          button.classList.add("opacity-90");
          localStorage.setItem("youzi-last-task-status", "completed");
          showToast("任务已标记完成。");
        });
      }
      if (/延后提醒/.test(label)) {
        button.dataset.youziBound = "task-delay";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          button.textContent = "已延后";
          showToast("已延后到明天上午提醒。");
        });
      }
      if (/添加资料/.test(label)) {
        button.dataset.youziBound = "task-add-doc";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          routeTo(routeMap.upload);
        });
      }
    });
  }

  function bindEntryWorkflowActions() {
    if (currentFolder() !== routeMap.entry) return;
    const amountDisplay = document.getElementById("amount-display");
    const noteInput = document.querySelector("main input:not([type='hidden'])");
    const saveBtn = document.getElementById("save-btn");
    const storageKey = "youzi-bookkeeping-records";
    let selectedCategory = "支出";

    document.querySelectorAll(".flex-shrink-0").forEach((item) => {
      const label = chineseLabel(item);
      if (!/餐饮|购物|交通|医疗|娱乐|其他/.test(label)) return;
      item.dataset.youziBound = "entry-category";
      item.addEventListener("click", () => {
        selectedCategory = label.replace(/[a-z_]+/g, "") || "支出";
        document.querySelectorAll(".flex-shrink-0 .w-16").forEach((node) => node.classList.remove("bg-primary-container", "text-primary"));
        item.querySelector(".w-16")?.classList.add("bg-primary-container", "text-primary");
        showToast(`已选择${selectedCategory}`);
      });
    });

    function readAmount() {
      const text = amountDisplay ? amountDisplay.textContent : "";
      const value = Number(text.replace(/[^\d.-]/g, ""));
      return Number.isFinite(value) ? value : 0;
    }

    function openAmountSheet() {
      document.querySelector(".youzi-entry-amount-sheet")?.remove();
      const sheet = document.createElement("div");
      sheet.className = "youzi-entry-amount-sheet";
      sheet.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(58,39,35,.16);display:flex;align-items:flex-end;justify-content:center;padding:18px;";
      sheet.innerHTML = `
        <div style="width:min(430px,100%);border-radius:30px;background:rgba(255,250,247,.96);border:1px solid rgba(255,255,255,.78);box-shadow:0 24px 60px rgba(135,79,76,.18);padding:22px;">
          <strong style="display:block;font-size:20px;color:#874f4c;margin-bottom:14px;">输入金额</strong>
          <input data-amount inputmode="decimal" autocomplete="off" placeholder="例如 28.00" value="${readAmount() || ""}" style="width:100%;height:58px;border:1px solid rgba(135,79,76,.14);border-radius:20px;padding:0 16px;background:white;font-size:24px;color:#6f4a43;outline:none;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px;">
            <button type="button" data-close style="height:48px;border:0;border-radius:999px;background:rgba(255,255,255,.78);color:#874f4c;font-weight:800;">取消</button>
            <button type="button" data-save style="height:48px;border:0;border-radius:999px;background:linear-gradient(135deg,#ffd9ce,#b16a64);color:white;font-weight:800;">确定</button>
          </div>
        </div>
      `;
      sheet.addEventListener("click", (event) => {
        if (event.target === sheet || event.target.closest("[data-close]")) sheet.remove();
        const save = event.target.closest("[data-save]");
        if (!save) return;
        const input = sheet.querySelector("[data-amount]");
        const value = Number(String(input.value).replace(/[^\d.-]/g, ""));
        if (!Number.isFinite(value) || value <= 0) {
          showToast("请输入大于 0 的金额。");
          input.focus();
          return;
        }
        if (amountDisplay) amountDisplay.textContent = `¥ ${value.toFixed(2)}`;
        sheet.remove();
        showToast("金额已填好。");
      });
      document.body.appendChild(sheet);
      window.setTimeout(() => sheet.querySelector("[data-amount]")?.focus(), 50);
    }

    if (amountDisplay) {
      amountDisplay.style.cursor = "pointer";
      amountDisplay.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        openAmountSheet();
      }, true);
    }

    if (saveBtn) {
      saveBtn.dataset.youziBound = "entry-save";
      saveBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        const amount = readAmount();
        if (amount <= 0) {
          openAmountSheet();
          showToast("先把金额填上。");
          return;
        }
        const records = JSON.parse(localStorage.getItem(storageKey) || "[]");
        records.unshift({
          category: selectedCategory,
          amount,
          note: noteInput && noteInput.value ? noteInput.value.trim() : selectedCategory,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem(storageKey, JSON.stringify(records.slice(0, 50)));
        saveBtn.innerHTML = '<span class="material-symbols-outlined" data-icon="done_all">done_all</span><span>已存入</span>';
        showToast("已存入账本，可到统计里查看。");
      }, true);
    }

    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound) return;
      const label = chineseLabel(button);
      const icon = iconName(button);
      if (icon === "close") {
        button.dataset.youziBound = "entry-close";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          routeTo(routeMap.bookkeeping);
        });
      }
      if (/拍照识别/.test(label)) {
        button.dataset.youziBound = "entry-photo";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          routeTo(routeMap.invoiceCamera);
        });
      }
    });
  }

  function bindRiskWorkflowActions() {
    if (currentFolder() !== routeMap.risk) return;
    document.querySelectorAll("main button, .fixed.bottom-0 button").forEach((button) => {
      if (button.dataset.youziBound) return;
      const label = chineseLabel(button);
      if (/生成说明报告草稿/.test(label)) {
        button.dataset.youziBound = "risk-report";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          localStorage.setItem("youzi-risk-report-draft", "增值税专用发票连号作废异常说明草稿");
          routeTo(routeMap.bossReport);
        });
      }
      if (/忽略/.test(label)) {
        button.dataset.youziBound = "risk-ignore";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          button.textContent = "已忽略";
          document.querySelector("main")?.classList.add("opacity-90");
          showToast("已忽略，本条仍会保留在风险记录。");
        });
      }
      if (/加入待办/.test(label)) {
        button.dataset.youziBound = "risk-task";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const tasks = JSON.parse(localStorage.getItem("youzi-risk-tasks") || "[]");
          tasks.unshift({ title: "复核连号作废发票", createdAt: new Date().toISOString() });
          localStorage.setItem("youzi-risk-tasks", JSON.stringify(tasks.slice(0, 30)));
          button.textContent = "已加入待办";
          showToast("已加入任务中心。");
        });
      }
    });
  }

  function bindLoginPage() {
    if (currentFolder() !== routeMap.login) return;
    const form = document.querySelector(".login-card");
    const phone = document.getElementById("phone");
    const submit = form && form.querySelector(".login-button");
    if (!form || !submit || submit.dataset.youziBound) return;

    const sheet = document.getElementById("agreementSheet");
    const agreementTitle = document.getElementById("agreementTitle");
    const agreementBody = document.getElementById("agreementBody");
    const agreementCopy = {
      terms: {
        title: "用户协议",
        body: `
          <p>小柚会帮你整理资料、生成待办、识别票据和准备草稿建议。关键金额、申报口径和对外文件仍需要你复核。</p>
          <ul>
            <li>手机号用于识别你的个人助手空间。</li>
            <li>你录入或上传的内容会用于整理、识别、生成草稿和提醒。</li>
            <li>AI 输出是工作辅助，不替代注册会计师、税务师或企业负责人最终判断。</li>
          </ul>
        `
      },
      privacy: {
        title: "隐私政策",
        body: `
          <p>我们尽量少收集信息，只保存让助手能正常工作的必要内容。</p>
          <ul>
            <li>手机号、角色和账套名称用于本机登录状态与工作台展示。</li>
            <li>票据、流水、资料会用于 OCR、分类、风险提示和草稿生成。</li>
            <li>涉及敏感资料时，请先确认上传范围；后续接入云端接口会在后台配置中单独管理。</li>
          </ul>
        `
      }
    };

    document.querySelectorAll("[data-agreement]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const copy = agreementCopy[link.dataset.agreement] || agreementCopy.terms;
        if (agreementTitle) agreementTitle.textContent = copy.title;
        if (agreementBody) agreementBody.innerHTML = copy.body;
        if (sheet) {
          sheet.classList.add("is-open");
          sheet.setAttribute("aria-hidden", "false");
        }
      });
    });

    document.querySelectorAll("[data-agreement-close]").forEach((button) => {
      button.addEventListener("click", () => {
        if (sheet) {
          sheet.classList.remove("is-open");
          sheet.setAttribute("aria-hidden", "true");
        }
      });
    });

    const submitPhoneLogin = () => {
      const value = (phone && phone.value ? phone.value : "").replace(/\D/g, "").slice(0, 11);
      const isNewUser = localStorage.getItem("youzi-phone") !== value;
      if (!/^1[3-9]\d{9}$/.test(value)) {
        showToast("请输入正确的 11 位手机号。");
        phone && phone.focus();
        return;
      }
      localStorage.setItem("youzi-phone", value);
      const hasProfile = Boolean(localStorage.getItem("youzi-profile"));
      showToast(hasProfile ? "欢迎回来，正在进入工作台。" : (isNewUser ? "先补充身份，小柚好为你布置工作台。" : "请先确认身份和账套。"));
      window.setTimeout(() => routeTo(hasProfile ? routeMap.workbench : routeMap.roleSelect), 520);
    };

    if (phone) {
      phone.addEventListener("input", () => {
        const digits = phone.value.replace(/\D/g, "").slice(0, 11);
        if (phone.value !== digits) phone.value = digits;
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitPhoneLogin();
    });
    submit.dataset.youziBound = "login";
    submit.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      submitPhoneLogin();
    });
  }

  function bindRoleSelectPage() {
    if (currentFolder() !== routeMap.roleSelect) return;
    if (!localStorage.getItem("youzi-phone")) {
      showToast("请先用手机号登录。");
      window.setTimeout(() => routeTo(routeMap.login), 520);
      return;
    }

    const displayName = document.getElementById("displayName");
    const accountName = document.getElementById("accountName");
    const saved = JSON.parse(localStorage.getItem("youzi-profile") || "null");
    if (saved) {
      if (displayName && saved.displayName) displayName.value = saved.displayName;
      if (accountName && saved.accountName) accountName.value = saved.accountName;
      const role = document.querySelector(`input[name="role"][value="${CSS.escape(saved.role || "")}"]`);
      if (role) role.checked = true;
      (saved.scenarios || []).forEach((scenario) => {
        const item = document.querySelector(`input[name="scenario"][value="${CSS.escape(scenario)}"]`);
        if (item) item.checked = true;
      });
    }

    const back = document.querySelector("[data-onboarding-back]");
    if (back && !back.dataset.youziBound) {
      back.dataset.youziBound = "onboarding-back";
      back.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        routeTo(routeMap.login);
      });
    }

    const submit = document.querySelector("[data-onboarding-submit]");
    if (!submit || submit.dataset.youziBound) return;
    submit.dataset.youziBound = "onboarding-submit";
    submit.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const role = document.querySelector('input[name="role"]:checked');
      const scenarios = Array.from(document.querySelectorAll('input[name="scenario"]:checked')).map((item) => item.value);
      const name = (displayName && displayName.value ? displayName.value.trim() : "") || "我";
      const account = (accountName && accountName.value ? accountName.value.trim() : "");

      if (!account) {
        showToast("请填写主要账套或公司名称。");
        accountName && accountName.focus();
        return;
      }
      if (!role) {
        showToast("请选择你的身份。");
        return;
      }

      const profile = {
        displayName: name,
        accountName: account,
        role: role.value,
        scenarios,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem("youzi-profile", JSON.stringify(profile));
      localStorage.setItem("youzi-user-onboarded", "1");
      showToast("已为你整理好工作台。");
      window.setTimeout(() => routeTo(routeMap.workbench), 520);
    });
  }

  function bindUtilityActions() {
    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound || button.closest("nav")) return;
      const label = chineseLabel(button);
      if (/^稍后$/.test(label)) {
        button.dataset.youziBound = "dismiss";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const panel = button.closest("article, section, .message-card, .notification-card, .task-card, .soft-row, .cloud-card, .squishy-card");
          if (panel) panel.style.display = "none";
          showToast("已先放到稍后。");
        });
      }
      if (/^收藏$|^取消收藏$/.test(label)) {
        button.dataset.youziBound = "favorite";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const active = button.classList.toggle("is-active");
          button.textContent = active ? "已收藏" : "收藏";
          showToast(active ? "已收藏。" : "已取消收藏。");
        });
      }
      if (/^编辑$/.test(label)) {
        button.dataset.youziBound = "edit";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const doc = document.getElementById("templateDocument") || document.querySelector("main");
          doc.setAttribute("contenteditable", "true");
          doc.focus();
          showToast("已进入编辑模式，正文可直接修改。");
        });
      }
      if (/^生成新版本$/.test(label)) {
        button.dataset.youziBound = "new-version";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const stamp = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
          button.textContent = `已生成 ${stamp}`;
          showToast("已生成本地新版本，可继续编辑后导出。");
        });
      }
    });
  }

  function bindGenericFeedback() {
    const folderNow = currentFolder();
    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound || button.closest("nav") || button.matches("[data-yuzu-pet]")) return;
      if (folderNow === routeMap.calculator && button.classList.contains("jelly-button")) return;
      if (folderNow === routeMap.bookkeeping && button.classList.contains("squishy-btn")) return;
      if (button.id || button.closest("form, [role='tablist'], .export-bar, .result-tabs, .upload-panel, .keypad, .calculator-shell")) return;
      const label = chineseLabel(button);
      if (!label || genericButtonIgnore.test(label)) return;
      button.dataset.youziBound = "feedback";
      button.addEventListener("click", () => showToast("这一步还需要先选择资料或完成前置确认。"));
    });
  }

  function init() {
    installToast();
    ensureApiClient().catch(() => {});
    normalizeMaterialIcons();
    bindDeviceInputs();
    bindTaskWorkflowActions();
    bindEntryWorkflowActions();
    bindRiskWorkflowActions();
    bindNavigation();
    bindAssistantChat();
    bindModeSwitch();
    bindBackControls();
    bindDocumentActions();
    bindVoiceActions();
    bindBookkeepingPage();
    bindLoginPage();
    bindRoleSelectPage();
    bindSavedProfile();
    bindUtilityActions();
    bindGenericFeedback();
    installUnifiedTabBar();
    normalizeMaterialIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
