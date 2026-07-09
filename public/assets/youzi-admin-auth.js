(async function () {
  const currentPath = window.location.pathname;
  const isLoginPage = currentPath.includes("/admin_login/");
  const isAdminPage = currentPath.includes("/admin_");
  const isLocalPreview = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);

  if (!isAdminPage || isLoginPage) return;

  if (isLocalPreview && sessionStorage.getItem("youziAdminAuthed") === "1") return;

  try {
    const response = await fetch("/api/auth/me", { credentials: "include" });
    if (response.ok) {
      const user = await response.json();
      if (user.role === "admin") {
        sessionStorage.setItem("youziAdminAuthed", "1");
        sessionStorage.setItem("youziAdminAccount", user.email || "admin");
        return;
      }
    }
  } catch (error) {
    // Static preview or offline mode falls through to login page.
  }

  const next = encodeURIComponent(`${currentPath}${window.location.search || ""}${window.location.hash || ""}`);
  window.location.replace(`../admin_login/code.html?next=${next}`);
})();
