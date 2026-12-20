import { loginUser, registerUser } from "./api/auth.js";
import { ApiError } from "./utils/api.js";

const formEl = document.getElementById("auth-form");
const errorEl = document.getElementById("error-message");
const submitBtn = formEl?.querySelector('button[type="submit"]');

function setFieldError(fieldName, message) {
  const el = document.getElementById(`${fieldName}-error-message`);
  if (!el) return false;
  el.hidden = !message;
  el.textContent = message || "";
  return true;
}

function showIssues(issues = [], fallbackErrorEl) {
  const unmatched = [];
  for (const issue of issues) {
    const key = Array.isArray(issue?.path) ? issue.path[0] : issue?.path;
    if (!key || !setFieldError(key, issue.message)) {
      if (issue?.message) unmatched.push(issue.message);
    }
  }
  if (unmatched.length && fallbackErrorEl) {
    fallbackErrorEl.hidden = false;
    fallbackErrorEl.textContent = unmatched.join(" ");
  }
}

if (errorEl) errorEl.hidden = true;

formEl?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(formEl);
  const data = Object.fromEntries(formData.entries());

  if (errorEl) {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }
  for (const key of Object.keys(data)) {
    setFieldError(key, "");
  }

  const mode = formEl.dataset.auth;
  if (mode !== "register" && mode !== "login") return;

  if (submitBtn) submitBtn.disabled = true;

  try {
    if (mode === "login") {
      const res = await loginUser(data);
      if (res?.token) {
        localStorage.setItem("auth_token", res.token);
        if (res.data?.username)
          sessionStorage.setItem("username", res.data.username);
        if (res.data?.id) sessionStorage.setItem("userId", String(res.data.id));
        if (res.data?.role) sessionStorage.setItem("role", res.data.role);
        window.location.replace("index.html");
        return;
      }
      throw new ApiError("Authentication failed. Please try again.");
    }

    await registerUser(data);
    window.location.replace("/login.html");
  } catch (err) {
    if (err instanceof ApiError && err.issues.length) {
      showIssues(err.issues, errorEl);
    } else if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent =
        err instanceof ApiError
          ? err.message
          : "Network error. Please try again.";
    }
    console.error(err);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});
