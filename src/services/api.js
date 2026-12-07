const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
const TOKEN_KEY = "lm_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

function messageFrom(body, status) {
  const d = body?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((e) => `${(e.loc || []).slice(1).join(".") || "Field"}: ${e.msg}`).join("; ");
  return `Request failed (${status})`;
}

/** Central fetch wrapper: adds the JWT, builds query strings, parses errors. */
export async function api(path, { method = "GET", params, body, form, raw = false } = {}) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") query.set(k, v); });
  const url = `${BASE}${path}${query.toString() ? `?${query}` : ""}`;
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }

  let res;
  try { res = await fetch(url, { method, headers, body: payload }); }
  catch { throw new ApiError("Cannot reach the server. Check that the backend is running.", 0); }

  if (res.status === 401 && token && !path.startsWith("/auth/login")) {
    tokenStore.clear();
    window.dispatchEvent(new Event("lm:unauthorized"));
  }
  if (!res.ok) {
    let data = null;
    try { data = await res.json(); } catch { /* non-JSON error */ }
    throw new ApiError(messageFrom(data, res.status), res.status);
  }
  if (res.status === 204) return null;
  return raw ? res : res.json();
}
