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

async function request(method, path, body, opts = {}) {
  const { auth = false, retry = true, blob = false } = opts;
  const headers = {};
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (auth && tokens.access) headers.Authorization = `Bearer ${tokens.access}`;
  const res = await fetch(Api_Url + path, { method, headers, body: isForm ? body : body && JSON.stringify(body) });
  if (res.status === 401 && auth && retry && tokens.refresh) {
    await refreshTokens();
    return request(method, path, body, { ...opts, retry: false });
  }
  if (res.ok && blob) return res.blob();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(Object.values(data).flat(2).join(" ") || "Request failed.");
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
};
