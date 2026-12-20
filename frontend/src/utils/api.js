const BASE = "http://localhost:3000/api/";

export const API_ORIGIN =
  typeof window !== "undefined"
    ? new URL(BASE, window.location.origin).origin
    : new URL(BASE).origin;

export class ApiError extends Error {
  constructor(message, { status, payload } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = Array.isArray(payload?.issues) ? payload.issues : [];
    this.payload = payload;
  }
}

export async function api({
  url,
  method = "GET",
  headers = {},
  data,
  params = {},
} = {}) {
  const baseUrl = BASE.startsWith("http")
    ? BASE
    : new URL(BASE, window.location.origin).toString();
  const completeUrl = new URL(
    String(url).replace(/^\/+/, ""),
    `${baseUrl.replace(/\/+$/, "")}/`,
  );

  for (const [k, v] of Object.entries(params || {})) {
    if (v !== "" && v !== undefined && v !== null) {
      completeUrl.searchParams.set(k, String(v));
    }
  }

  const upperMethod = (method || "GET").toUpperCase();
  const canHaveBody = upperMethod !== "GET" && upperMethod !== "HEAD";
  const isFormData =
    typeof FormData !== "undefined" && data instanceof FormData;
  const hasBody = canHaveBody && data !== undefined && data !== null;

  const finalHeaders = new Headers(headers);
  if (hasBody && !isFormData && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }

  const token = localStorage.getItem("auth_token");
  if (token && !finalHeaders.has("Authorization")) {
    finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  const init = {
    method: upperMethod,
    headers: finalHeaders,
  };
  if (hasBody) {
    init.body = isFormData ? data : JSON.stringify(data);
  }

  const res = await fetch(completeUrl, init);
  const text = await res.text();

  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { error: text };
    }
  }

  if (!res.ok) {
    throw new ApiError(
      payload?.error || payload?.message || `Request failed (${res.status})`,
      { status: res.status, payload },
    );
  }

  return payload ?? {};
}
