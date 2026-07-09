(function () {
  const ACTIVE_CLASS = "is-youzi-logo-active";
  const LOGO_SELECTORS = [
    "[data-youzi-logo]",
    "img[alt*='柚']",
    "img[alt*='小柚']",
    "img[src*='yuzu']",
    "header img:first-of-type",
    "nav img:first-of-type"
  ];

  function activate(element) {
    element.classList.remove(ACTIVE_CLASS);
    void element.offsetWidth;
    element.classList.add(ACTIVE_CLASS);
    window.setTimeout(() => element.classList.remove(ACTIVE_CLASS), 680);
  }

  function bindLogo(img) {
    if (!img || img.dataset.youziMotionReady === "true") return;
    if (img.matches("[data-yuzu-frame-target], .yuzu-pet-frame")) return;

    img.dataset.youziMotionReady = "true";
    img.classList.add("youzi-dynamic-logo");

    const shell = img.parentElement;
    if (shell) {
      shell.classList.add("youzi-logo-shell");
      shell.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") activate(shell);
      });
      shell.addEventListener("pointerdown", () => activate(shell));
      shell.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") activate(shell);
      });
    }

    if (!img.alt || /user profile/i.test(img.alt)) {
      img.alt = "小柚头像";
    }
  }

  function localizeBrandText() {
    if (document.title.includes("Pomelo")) {
      document.title = document.title.replaceAll("Pomelo", "柚子");
    }

    document.querySelectorAll("h1, h2, [data-brand], .brand, [class*='brand']").forEach((node) => {
      const text = node.textContent.trim();
      if (text === "Pomelo") {
        node.textContent = "柚子";
      }
      if (node.textContent.includes("Pomelo")) {
        node.textContent = node.textContent.replaceAll("Pomelo", "柚子");
      }
      if (/^(柚子|柚子财务|柚子助手|柚子月报)/.test(node.textContent.trim())) {
        node.classList.add("youzi-brand-text");
      }
    });
  }

  function ensureTitleLogo() {
    if (document.querySelector("img[src*='yuzu-qbot'], [data-youzi-logo], .youzi-auto-logo")) return;
    const candidates = Array.from(document.querySelectorAll("main h1, main h2, header h1, h1, h2, .font-headline-md, .font-headline-lg, .font-headline-lg-mobile"));
    const title = candidates.find((node) => {
      const rect = node.getBoundingClientRect();
      const style = window.getComputedStyle(node);
      return rect.width > 20 && rect.height > 16 && style.display !== "none" && style.visibility !== "hidden";
    });
    if (!title || title.closest("button, nav, .bottom-nav")) return;
    const text = title.textContent.trim();
    if (!text || text.length > 32) return;

    const logo = document.createElement("span");
    logo.className = "youzi-auto-logo";
    logo.setAttribute("aria-hidden", "true");
    logo.innerHTML = '<img src="../../assets/yuzu-qbot-cutout.png" alt="" />';
    title.classList.add("youzi-title-with-logo");
    title.insertBefore(logo, title.firstChild);
  }

  function pageUrl(folder) {
    return `../${folder}/code.html`;
  }

  function currentFolder() {
    const match = window.location.pathname.match(/\/stitch_ai\/([^/]+)\/code\.html$/);
    return match ? match[1] : "";
  }

  function bindBackButtons() {
    const fallback = {
      _1: "_39",
      _20: "ai_4",
      _32: "_21",
      _38: "_21",
      _48: "_51",
      _49: "_51",
      _52: "_20",
      _56: "_51",
      _59: "_20",
      ai_1: "_39",
      ocr_1: "_32",
      sheep_stack: "_51"
    };
    const folder = currentFolder();
    document.querySelectorAll("button, a, .material-symbols-outlined").forEach((node) => {
      if (node.dataset.youziBackReady === "true") return;
      if (node.classList.contains("material-symbols-outlined") && node.closest("button, a")) return;
      const icon = node.querySelector(".material-symbols-outlined");
      const text = (node.textContent || "").trim();
      const isBack = node.getAttribute("aria-label") === "返回" || text === "arrow_back" || text === "arrow_back_ios_new" || icon?.textContent?.trim().startsWith("arrow_back");
      if (!isBack) return;
      if (node.tagName === "A" && node.getAttribute("href") && node.getAttribute("href") !== "#") return;
      node.dataset.youziBackReady = "true";
      node.setAttribute("aria-label", "返回");
      if (node.tagName !== "BUTTON" && node.tagName !== "A") {
        node.setAttribute("role", "button");
        node.tabIndex = 0;
        node.style.cursor = "pointer";
      }
      node.addEventListener("click", (event) => {
        event.preventDefault();
        if (window.history.length > 1 && document.referrer.includes(location.host)) {
          window.history.back();
          return;
        }
        window.location.href = pageUrl(fallback[folder] || "ai_4");
      });
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          node.click();
        }
      });
    });
  }

  function bindMainNavigation() {
    if (window.location.pathname.includes("/admin_")) return;
    const targets = [
      ["工作台", "ai_4"],
      ["首页", "ai_4"],
      ["助手", "ai_4"],
      ["发票", "_46"],
      ["材料", "_21"],
      ["资料", "_21"],
      ["识别", "ocr_1"],
      ["消息", "_58"],
      ["工具", "_51"],
      ["我的", "_39"]
    ];
    document.querySelectorAll("nav a, nav button, nav > div").forEach((node) => {
      if (node.dataset.youziNavReady === "true") return;
      const href = node.getAttribute?.("href");
      if (href && href !== "#") return;
      const text = (node.textContent || "").replace(/\s+/g, "");
      const match = targets.find(([label]) => text.includes(label));
      if (!match) return;
      node.dataset.youziNavReady = "true";
      node.setAttribute("role", node.getAttribute("role") || "link");
      node.tabIndex = node.tabIndex >= 0 ? node.tabIndex : 0;
      node.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.href = pageUrl(match[1]);
      });
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.location.href = pageUrl(match[1]);
        }
      });
    });
  }

  function init() {
    const logos = new Set();
    LOGO_SELECTORS.forEach((selector) => {
      document.querySelectorAll(selector).forEach((img) => logos.add(img));
    });
    logos.forEach(bindLogo);
    localizeBrandText();
    ensureTitleLogo();
    bindBackButtons();
    bindMainNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
