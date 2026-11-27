export class ApiError extends Error {
  constructor(message, status, field) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.field = field;
  }
}

export function buildUrl(path, query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  }
  const search = params.toString();
  return `/api${path}${search ? `?${search}` : ""}`;
}

async function request(method, path, { body, query } = {}) {
  const res = await fetch(buildUrl(path, query), {
    method,
    credentials: "include",
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? `Erro ${res.status} em ${path}`, res.status, data?.field);
  return data;
}

const http = {
  get: (path, query) => request("GET", path, { query }),
  post: (path, body) => request("POST", path, { body }),
  patch: (path, body) => request("PATCH", path, { body }),
  delete: (path) => request("DELETE", path),
};

// Único lugar com URLs da API: as páginas falam com recursos, não com strings.
export const api = {
  meta: () => http.get("/meta"),
  auth: {
    me: () => http.get("/auth/me"),
    login: (credentials) => http.post("/auth/login", credentials),
    register: (payload) => http.post("/auth/register", payload),
    logout: () => http.post("/auth/logout"),
  },
  plans: {
    list: () => http.get("/plans"),
  },
  tax: {
    simulate: (query) => http.get("/tax/simulate", query),
  },
  accounts: {
    list: () => http.get("/accounts"),
    connect: () => http.post("/accounts"),
    renew: (id) => http.patch(`/accounts/${id}/renew`),
    disconnect: (id) => http.delete(`/accounts/${id}`),
  },
  invoices: {
    list: (query) => http.get("/invoices", query),
    summary: () => http.get("/invoices/summary"),
    monthly: () => http.get("/invoices/monthly"),
    create: (input) => http.post("/invoices", input),
    markPaid: (id) => http.patch(`/invoices/${id}`, { action: "markAsPaid" }),
    retry: (id) => http.patch(`/invoices/${id}`, { action: "retry" }),
    remove: (id) => http.delete(`/invoices/${id}`),
  },
  credit: {
    score: () => http.get("/credit/score"),
    offers: () => http.get("/credit/offers"),
    requestAnalysis: () => http.post("/credit/offers"),
    respond: (id, accept) => http.patch(`/credit/offers/${id}`, { accept }),
  },
};
