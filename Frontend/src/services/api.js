import { Api_Url } from "./apiConfig";

export const tokens = {
  get access() { return localStorage.getItem("access"); },
  get refresh() { return localStorage.getItem("refresh"); },
  set(t) { localStorage.setItem("access", t.access); localStorage.setItem("refresh", t.refresh); },
  clear() { localStorage.removeItem("access"); localStorage.removeItem("refresh"); },
};

let refreshing = null; // refresh tokens are single-use, so share one request

function refreshTokens() {
  refreshing ??= request("POST", "/accounts/token/refresh/", { refresh: tokens.refresh })
    .then((t) => tokens.set(t))
    .catch((e) => { if (e.status === 401) tokens.clear(); throw e; })
    .finally(() => { refreshing = null; });
  return refreshing;
}

const FIELD_NAMES = { password2: "Confirm password", old_password: "Current password" };

// "Phone: This field is required." instead of a message with no field name.
function errorText(data, status) {
  if (status >= 500) return "Something went wrong on our side. Please try again.";
  return Object.entries(data).map(([key, value]) => {
    const text = [value].flat(2).join(" ");
    if (["detail", "non_field_errors", "code", "token"].includes(key)) return key === "code" ? "" : text;
    const name = FIELD_NAMES[key] || key.charAt(0).toUpperCase() + key.slice(1).replaceAll("_", " ");
    return `${name}: ${text}`;
  }).filter(Boolean).join(" ") || "Request failed.";
}

async function request(method, path, body, opts = {}) {
  const { auth = false, retry = true, blob = false } = opts;
  const headers = {};
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (auth && tokens.access) headers.Authorization = `Bearer ${tokens.access}`;
  const res = await fetch(Api_Url + path, { method, headers, body: isForm ? body : body && JSON.stringify(body) })
    .catch(() => { throw new Error("Can't reach the server. Check your connection and try again."); });
  if (res.status === 401 && auth && retry && tokens.refresh) {
    await refreshTokens();
    return request(method, path, body, { ...opts, retry: false });
  }
  if (res.ok && blob) return res.blob();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(errorText(data, res.status));
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (p, o) => request("GET", p, undefined, o),
  post: (p, b, o) => request("POST", p, b, o),
  put: (p, b, o) => request("PUT", p, b, o),
  patch: (p, b, o) => request("PATCH", p, b, o),
  delete: (path, opts) => request("DELETE", path, undefined, opts),
};
