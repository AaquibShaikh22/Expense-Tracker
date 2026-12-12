import { API_ENDPOINTS, CATEGORIES } from "./config.js";
import { getTodayISO } from "./validation.js";

/**
 * Custom error carrying HTTP status code and response details.
 */
export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   * @param {string} [statusText]
   * @param {string} [url]
   */
  constructor(message, status = 0, statusText = "", url = "") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.url = url;
  }
}

/**
 * Human-friendly description for common HTTP status codes.
 * @param {number} status
 * @returns {string}
 */
function describeHttpStatus(status) {
  if (status === 400) return "Bad Request (400): Invalid payload.";
  if (status === 401) return "Unauthorized (401): Authentication required.";
  if (status === 403) return "Forbidden (403): Access denied.";
  if (status === 404) return "Not Found (404): Resource does not exist.";
  if (status === 408) return "Request Timeout (408).";
  if (status === 429) return "Too Many Requests (429): Rate limit exceeded.";
  if (status >= 500) return `Server Error (${status}): Upstream service failed.`;
  return `HTTP Error (${status})`;
}

/**
 * Execute a Fetch request with JSON parsing, HTTP status checking, and timeout handling.
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<{ status: number, statusText: string, data: any }>}
 */
export async function apiRequest(url, options = {}) {
  const { timeoutMs = 8000, headers = {}, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers: {
        Accept: "application/json",
        ...headers,
      },
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    let data = null;

    if (response.status !== 204 && contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const serverMsg = data && typeof data.error === "string" ? data.error : describeHttpStatus(response.status);
      throw new ApiError(serverMsg, response.status, response.statusText, url);
    }

    return {
      status: response.status,
      statusText: response.statusText || "OK",
      data,
    };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err && err.name === "AbortError") {
      throw new ApiError("Request timed out. Please check your connection.", 408, "Timeout", url);
    }
    throw new ApiError(err?.message || "Network error occurred.", 0, "NetworkError", url);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetch live INR exchange rates using GET and async/await.
 * Tries Frankfurter API first, then falls back to open.er-api.com if unavailable.
 * @returns {Promise<{ rates: Record<string, number>, date: string, source: string, status: number }>}
 */
export async function fetchExchangeRates() {
  if (typeof window !== "undefined" && window.location.protocol !== "file:") {
    try {
      const localRes = await apiRequest(API_ENDPOINTS.localRates, { method: "GET" });
      if (localRes.data?.rates) {
        return {
          rates: { INR: 1, ...localRes.data.rates },
          date: localRes.data.date || getTodayISO(),
          source: localRes.data.source || "Local server",
          status: localRes.status,
        };
      }
    } catch {
      // Static hosts do not expose /api/rates; fall through to public APIs.
    }
  }

  try {
    const res = await apiRequest(API_ENDPOINTS.ratesPrimary, { method: "GET" });
    if (!res.data || !res.data.rates) {
      throw new ApiError("Malformed currency response.", 502, "Bad Gateway", API_ENDPOINTS.ratesPrimary);
    }
    return {
      rates: { INR: 1, ...res.data.rates },
      date: res.data.date || getTodayISO(),
      source: "api.frankfurter.app",
      status: res.status,
    };
  } catch (primaryErr) {
    const fallbackRes = await apiRequest(API_ENDPOINTS.ratesFallback, { method: "GET" });
    if (!fallbackRes.data || !fallbackRes.data.rates) {
      throw primaryErr;
    }
    return {
      rates: { INR: 1, ...fallbackRes.data.rates },
      date: fallbackRes.data.time_last_update_utc
        ? fallbackRes.data.time_last_update_utc.slice(0, 16)
        : getTodayISO(),
      source: "open.er-api.com",
      status: fallbackRes.status,
    };
  }
}

/**
 * Detect whether the optional local Node REST server (/api/health) is active.
 * @returns {Promise<"local" | "remote-demo">}
 */
export async function detectBackendMode() {
  if (typeof window !== "undefined" && window.location.protocol === "file:") {
    return "remote-demo";
  }
  try {
    const res = await apiRequest(API_ENDPOINTS.localHealth, { method: "GET", timeoutMs: 2000 });
    if (res.status === 200 && res.data && res.data.ok) {
      return "local";
    }
    return "remote-demo";
  } catch {
    return "remote-demo";
  }
}

/**
 * Fetch sample or remote expenses using HTTP GET.
 * @param {"local" | "remote-demo"} mode
 * @param {{ seed?: boolean }} [options]
 * @returns {Promise<{ expenses: Array<object>, status: number, endpoint: string }>}
 */
export async function fetchRemoteExpenses(mode, options = {}) {
  if (mode === "local") {
    const endpoint = options.seed ? `${API_ENDPOINTS.localExpenses}?seed=1` : API_ENDPOINTS.localExpenses;
    const res = await apiRequest(endpoint, { method: "GET" });
    const list = Array.isArray(res.data?.expenses) ? res.data.expenses : [];
    return { expenses: list, status: res.status, endpoint };
  }

  // Static hosting mode: fetch sample items from JSONPlaceholder via GET and transform to expense schema
  const url = `${API_ENDPOINTS.demoPlaceholder}?_limit=5`;
  const res = await apiRequest(url, { method: "GET" });
  const categoryKeys = Object.keys(CATEGORIES);
  const sampleTitles = [
    "Weekly Kirana & Groceries",
    "Metro & Auto Commute",
    "Electricity & Broadband Bill",
    "Masala Chai & Lunch",
    "OTT & Cloud Storage",
  ];
  const sampleAmounts = [1250, 420, 2180, 340, 499];
  const sampleCategories = ["food", "transport", "housing", "food", "entertainment"];
  const samplePayments = ["upi", "upi", "netbanking", "cash", "card"];

  const today = new Date();
  const mapped = (Array.isArray(res.data) ? res.data : []).map((post, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - idx * 2);
    const isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    return {
      id: `api-${post.id}-${Date.now()}`,
      remoteId: post.id,
      title: sampleTitles[idx] || String(post.title || "API Expense").slice(0, 40),
      amount: sampleAmounts[idx] || Number(((idx + 1) * 250).toFixed(2)),
      category: sampleCategories[idx] || categoryKeys[idx % categoryKeys.length],
      paymentMethod: samplePayments[idx] || "upi",
      date: isoDate,
      notes: `Imported via HTTP GET (#${post.id})`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });

  return { expenses: mapped, status: res.status, endpoint: "jsonplaceholder.typicode.com" };
}

/**
 * Sync a newly created expense via HTTP POST.
 * @param {"local" | "remote-demo"} mode
 * @param {object} expense
 */
export async function syncCreateExpense(mode, expense) {
  const endpoint = mode === "local" ? API_ENDPOINTS.localExpenses : API_ENDPOINTS.demoPlaceholder;
  const res = await apiRequest(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
  return { status: res.status, data: res.data, endpoint };
}

/**
 * Sync an updated expense via HTTP PUT.
 * @param {"local" | "remote-demo"} mode
 * @param {object} expense
 */
export async function syncUpdateExpense(mode, expense) {
  const endpoint =
    mode === "local"
      ? `${API_ENDPOINTS.localExpenses}/${encodeURIComponent(expense.id)}`
      : `${API_ENDPOINTS.demoPlaceholder}/${encodeURIComponent(expense.remoteId || 1)}`;

  const res = await apiRequest(endpoint, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
  return { status: res.status, data: res.data, endpoint };
}

/**
 * Sync an expense deletion via HTTP DELETE.
 * @param {"local" | "remote-demo"} mode
 * @param {object} expense
 */
export async function syncDeleteExpense(mode, expense) {
  const endpoint =
    mode === "local"
      ? `${API_ENDPOINTS.localExpenses}/${encodeURIComponent(expense.id)}`
      : `${API_ENDPOINTS.demoPlaceholder}/${encodeURIComponent(expense.remoteId || 1)}`;

  const res = await apiRequest(endpoint, {
    method: "DELETE",
  });
  return { status: res.status, endpoint };
}

/**
 * Clear all expenses on the local REST server via HTTP DELETE.
 * @param {"local" | "remote-demo"} mode
 */
export async function syncClearExpenses(mode) {
  if (mode !== "local") return { status: 204, endpoint: "local-only" };
  const res = await apiRequest(API_ENDPOINTS.localExpenses, { method: "DELETE" });
  return { status: res.status, endpoint: API_ENDPOINTS.localExpenses };
}
