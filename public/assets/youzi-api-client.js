(function () {
  const apiBase = window.YOUZI_API_BASE || "/api";

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const response = await fetch(`${apiBase}${path}`, {
      credentials: "include",
      ...options,
      headers,
    });
    const contentType = response.headers.get("content-type") || "";
    const body = contentType.includes("application/json") ? await response.json() : await response.text();
    if (!response.ok) {
      const detail = body && body.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg || item.message || "参数错误").join("；")
        : detail || "请求失败";
      throw new Error(message);
    }
    return body;
  }

  window.YouziApi = {
    health: () => request("/health"),
    login: (email, password) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    logout: () => request("/auth/logout", { method: "POST" }),
    me: () => request("/auth/me"),
    companies: () => request("/companies"),
    documents: () => request("/documents"),
    tasks: () => request("/tasks"),
    aiJobs: () => request("/ai-jobs"),
    chat: (payloadOrMessage, history = [], reasoningLevel = "medium") => {
      const payload = typeof payloadOrMessage === "string"
        ? { message: payloadOrMessage, history, reasoning_level: reasoningLevel }
        : payloadOrMessage;
      return request("/ai/chat", { method: "POST", body: JSON.stringify(payload) });
    },
    adminOverview: () => request("/admin/overview"),
    integrations: () => request("/integrations"),
    upsertIntegration: (payload) => request("/integrations", { method: "POST", body: JSON.stringify(payload) }),
    uploadDocument: (file, fields = {}) => {
      const form = new FormData();
      form.append("file", file);
      Object.entries(fields).forEach(([key, value]) => {
        if (value !== undefined && value !== null) form.append(key, value);
      });
      return request("/documents", { method: "POST", body: form });
    },
  };
})();
