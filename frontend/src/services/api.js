/**
 * LabGear API Client Wrapper
 * Automatically attaches X-User-Id header for lightweight role-based context.
 */

const STORAGE_KEY = "labgear_active_user_id";

export function getStoredUserId() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredUserId(userId) {
  try {
    if (userId) {
      localStorage.setItem(STORAGE_KEY, userId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode issues
  }
}

function formatApiError(data, status) {
  if (!data) {
    return `Terjadi kesalahan server (HTTP ${status}).`;
  }
  if (typeof data.detail === "string") {
    return data.detail;
  }
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail
      .map((err) => {
        const field = Array.isArray(err.loc) ? err.loc[err.loc.length - 1] : "";
        return field ? `${field}: ${err.msg}` : err.msg;
      })
      .join(" | ");
  }
  return `Permintaan gagal (HTTP ${status}).`;
}

async function request(path, options = {}) {
  const { method = "GET", body, headers = {} } = options;
  const activeUserId = getStoredUserId();

  const finalHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(activeUserId ? { "X-User-Id": activeUserId } : {}),
    ...headers,
  };

  const response = await fetch(path, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(formatApiError(data, response.status));
    error.status = response.status;
    error.code = data?.error_code || "API_ERROR";
    throw error;
  }

  return data;
}

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== false) {
      sp.set(key, String(val));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  // System & Dashboard
  getHealth: () => request("/api/health"),
  getDashboardSummary: () => request("/api/dashboard/summary"),
  resetDemoData: () => request("/api/system/reset", { method: "POST" }),

  // Auth / Role Switcher
  switchUser: (payload) =>
    request("/api/auth/switch", { method: "POST", body: payload }),

  // Users CRUD
  listUsers: (params) => request(`/api/users${buildQuery(params)}`),
  getUser: (id) => request(`/api/users/${id}`),
  createUser: (payload) => request("/api/users", { method: "POST", body: payload }),
  updateUser: (id, payload) =>
    request(`/api/users/${id}`, { method: "PUT", body: payload }),
  deleteUser: (id) => request(`/api/users/${id}`, { method: "DELETE" }),

  // Equipments CRUD
  listEquipments: (params) => request(`/api/equipments${buildQuery(params)}`),
  getEquipment: (id) => request(`/api/equipments/${id}`),
  createEquipment: (payload) =>
    request("/api/equipments", { method: "POST", body: payload }),
  updateEquipment: (id, payload) =>
    request(`/api/equipments/${id}`, { method: "PUT", body: payload }),
  deleteEquipment: (id) =>
    request(`/api/equipments/${id}`, { method: "DELETE" }),

  // Loans CRUD & Multi-Entity Transactions
  listLoans: (params) => request(`/api/loans${buildQuery(params)}`),
  getLoan: (id) => request(`/api/loans/${id}`),
  createLoan: (payload) => request("/api/loans", { method: "POST", body: payload }),
  updateLoan: (id, payload) =>
    request(`/api/loans/${id}`, { method: "PUT", body: payload }),
  returnLoan: (id, payload) =>
    request(`/api/loans/${id}/return`, { method: "POST", body: payload || {} }),
  deleteLoan: (id) => request(`/api/loans/${id}`, { method: "DELETE" }),
};
