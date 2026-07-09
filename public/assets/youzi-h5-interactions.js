(function () {
  const appVersion = "20260709e";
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
    [/^账单统计$|^收支统计$|^统计$|^查看全部$/, routeMap.stats],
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
    [/^资料详情$|^查看资料$|^查看详情$/, routeMap.materialDetail],
    [/^登录$|^立即登录$|^进入登录$/, routeMap.login],
    [/^身份与场景$|^角色与场景$|^切换场景$/, routeMap.roleSelect],
    [/^叠叠消挑战$|^小憩一下$|^解压小游戏$/, routeMap.game]
  ];

  const phraseRoutes = [
    ["拍发票", routeMap.invoiceCamera],
    ["拍照上传", routeMap.invoiceCamera],
    ["发票识别", routeMap.invoiceCamera],
    ["上传资料", routeMap.upload],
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
    routeMap.ocr
  ]);

  const genericButtonIgnore = /^(|[0-9]+|[+\-*/×÷=.%]+|C|AC|CE|⌫|退格|标准|科学|财税|全部任务|待收集资料|待确认发票|待完成)$/;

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

  function updateCapturePreview(file) {
    const frame = document.querySelector(".focus-frame");
    const status = document.querySelector(".status-pill");
    if (!frame || !file || !file.type.startsWith("image/")) return;
    const old = frame.querySelector(".youzi-capture-preview");
    if (old) old.remove();
    const image = document.createElement("img");
    image.className = "youzi-capture-preview";
    image.alt = "已选择的票据预览";
    image.src = URL.createObjectURL(file);
    image.onload = () => window.setTimeout(() => URL.revokeObjectURL(image.src), 1200);
    frame.appendChild(image);
    if (status) status.lastChild.textContent = ` 已选择 ${file.name}`;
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
        showToast("图片已选好，稍后可继续识别。");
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

    document.querySelectorAll("button").forEach((button) => {
      if (button.dataset.youziBound) return;
      const label = chineseLabel(button);
      const icon = iconName(button);
      const isShutter = button.classList.contains("shutter-button");
      let mode = "";
      if (isShutter || label === "拍照" || icon === "photo_camera" || icon === "camera_alt") mode = "camera";
      if (label === "相册" || icon === "photo_library") mode = "gallery";
      if (label === "文件" || icon === "upload_file" || label === "重新上传") mode = "file";
      if (label === "闪光灯") {
        button.dataset.youziBound = "flash";
        button.addEventListener("click", () => showToast("H5 暂不能直接控制闪光灯，请使用系统相机补光。"));
        return;
      }
      if (!mode) return;
      button.dataset.youziBound = "file";
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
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

  function bindAssistantChat() {
    const input = document.querySelector('input[placeholder*="问问"]');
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
      const thinking = appendChatMessage(stream, "ai", "小柚正在认真整理，马上给你一版可执行建议...");
      pending = true;

      try {
        await ensureApiClient();
        if (!window.YouziApi || !window.YouziApi.chat) {
          throw new Error("前端 API 客户端未加载");
        }
        const result = await window.YouziApi.chat({
          message: value,
          history: chatHistory.slice(-8),
          reasoning_level: "high",
          context: { page: currentFolder(), app: "youzi-h5" }
        });
        const reply = result && result.reply ? result.reply : aiReply(value);
        updateChatMessage(thinking, reply);
        chatHistory.push({ role: "user", content: value }, { role: "assistant", content: reply });
      } catch (error) {
        const fallback = aiReply(value);
        updateChatMessage(thinking, `${fallback}\n\n我先按当前页面信息给你整理了这版建议。需要更精确的判断时，可以补充票据、流水或账套资料。`);
        showToast("已先给出可执行建议，补充资料后会更准确。");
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

    function addRecord(category) {
      const rawAmount = window.prompt(`记录${category}金额`, "28");
      if (rawAmount === null) return;
      const amount = Number(String(rawAmount).replace(/[^\d.-]/g, ""));
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast("金额需要是大于 0 的数字。");
        return;
      }
      const note = window.prompt("备注", category) || category;
      const records = readRecords();
      records.unshift({ category, amount, note, createdAt: new Date().toISOString() });
      saveRecords(records);
      render();
      showToast("已记上，月底统计会带上它。");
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
        addRecord(chineseLabel(button).replace(/spa|restaurant|shopping_bag|directions_bus|more_horiz/g, "") || "支出");
      });
    });

    if (addButton && !addButton.dataset.youziBound) {
      addButton.dataset.youziBound = "bookkeeping-add";
      addButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        addRecord("支出");
      });
    }

    render();
  }

  function bindLoginPage() {
    if (currentFolder() !== routeMap.login) return;
    const form = document.querySelector(".login-card");
    const phone = document.getElementById("phone");
    const submit = form && form.querySelector(".login-button");
    if (!form || !submit || submit.dataset.youziBound) return;
    form.addEventListener("submit", (event) => event.preventDefault());
    submit.dataset.youziBound = "login";
    submit.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const value = (phone && phone.value ? phone.value : "").replace(/\D/g, "");
      if (value.length < 11) {
        showToast("请输入 11 位手机号。");
        phone && phone.focus();
        return;
      }
      localStorage.setItem("youzi-phone", value);
      showToast("登录成功，正在进入工作台。");
      window.setTimeout(() => routeTo(routeMap.workbench), 450);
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
    bindNavigation();
    bindAssistantChat();
    bindModeSwitch();
    bindBackControls();
    bindDocumentActions();
    bindVoiceActions();
    bindBookkeepingPage();
    bindLoginPage();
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
