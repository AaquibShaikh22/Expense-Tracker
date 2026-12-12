import {
  CATEGORIES,
  CURRENCIES,
  DEFAULT_MONTHLY_BUDGET_INR,
  PAYMENT_METHODS,
  STORAGE_KEYS,
} from "./config.js";

/**
 * Safely parse JSON from Local Storage.
 * @param {string} key
 * @param {*} fallback
 */
function readStorageJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to read "${key}" from Local Storage:`, err);
    return fallback;
  }
}

/**
 * Safely serialize and write JSON to Local Storage.
 * @param {string} key
 * @param {*} value
 * @returns {boolean}
 */
function writeStorageJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Failed to write "${key}" to Local Storage:`, err);
    return false;
  }
}

/**
 * Normalize and filter valid expense records loaded from storage.
 * @param {unknown} rawList
 * @returns {Array<object>}
 */
export function sanitizeExpenseList(rawList) {
  if (!Array.isArray(rawList)) return [];

  const cleaned = [];
  for (const item of rawList) {
    if (!item || typeof item !== "object") continue;

    const id = typeof item.id === "string" && item.id.trim() ? item.id.trim() : null;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const amount = Number(item.amount);
    const category = typeof item.category === "string" && CATEGORIES[item.category] ? item.category : "other";
    const paymentMethod =
      typeof item.paymentMethod === "string" && PAYMENT_METHODS[item.paymentMethod]
        ? item.paymentMethod
        : "upi";
    const date = typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : null;
    const notes = typeof item.notes === "string" ? item.notes.trim() : "";

    if (!id || !title || !Number.isFinite(amount) || amount <= 0 || !date) {
      continue;
    }

    cleaned.push({
      id,
      title,
      amount: Math.round(amount * 100) / 100,
      category,
      paymentMethod,
      date,
      notes,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString(),
      remoteId: item.remoteId ?? null,
      recurringId: typeof item.recurringId === "string" ? item.recurringId : null,
    });
  }

  return cleaned;
}

/**
 * Load persisted expenses from browser Local Storage.
 * @returns {Array<object>}
 */
export function loadExpenses() {
  const data = readStorageJson(STORAGE_KEYS.expenses, []);
  return sanitizeExpenseList(data);
}

/**
 * Save expenses array to browser Local Storage.
 * @param {Array<object>} expenses
 * @returns {boolean}
 */
export function saveExpenses(expenses) {
  return writeStorageJson(STORAGE_KEYS.expenses, expenses);
}

/**
 * Load saved recurring bills from browser Local Storage.
 * @returns {Array<object>}
 */
export function loadRecurringBills() {
  const data = readStorageJson(STORAGE_KEYS.recurring, []);
  if (!Array.isArray(data)) return [];
  return data.filter(
    (b) =>
      b &&
      typeof b.id === "string" &&
      typeof b.title === "string" &&
      Number.isFinite(Number(b.amount)) &&
      Number(b.amount) > 0
  );
}

/**
 * Save recurring bills array to browser Local Storage.
 * @param {Array<object>} bills
 */
export function saveRecurringBills(bills) {
  return writeStorageJson(STORAGE_KEYS.recurring, bills);
}

const VALID_THEMES = new Set(["aurora", "midnight", "paper", "ocean"]);

/**
 * Load user preferences (e.g., display currency and color theme).
 * @returns {{ displayCurrency: string, theme: string }}
 */
export function loadSettings() {
  const saved = readStorageJson(STORAGE_KEYS.settings, {});
  const currency = saved && CURRENCIES[saved.displayCurrency] ? saved.displayCurrency : "INR";
  const theme = saved && VALID_THEMES.has(saved.theme) ? saved.theme : "aurora";
  const budget = Number(saved?.monthlyBudgetINR);
  const monthlyBudgetINR =
    Number.isFinite(budget) && budget >= 100 ? Math.round(budget) : DEFAULT_MONTHLY_BUDGET_INR;
  return { displayCurrency: currency, theme, monthlyBudgetINR };
}

/**
 * Save user preferences.
 * @param {{ displayCurrency: string }} settings
 * @returns {boolean}
 */
export function saveSettings(settings) {
  return writeStorageJson(STORAGE_KEYS.settings, settings);
}

/**
 * Load cached exchange rates if available.
 * @returns {{ rates: Record<string, number>, updatedAt: string, date: string } | null}
 */
export function loadCachedRates() {
  const cached = readStorageJson(STORAGE_KEYS.ratesCache, null);
  if (!cached || typeof cached !== "object" || !cached.rates) return null;
  return cached;
}

/**
 * Save latest exchange rates to Local Storage for resilience.
 * @param {{ rates: Record<string, number>, updatedAt: string, date: string }} payload
 */
export function saveCachedRates(payload) {
  return writeStorageJson(STORAGE_KEYS.ratesCache, payload);
}

/**
 * Clear stored expenses from Local Storage.
 */
export function clearStoredExpenses() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.expenses);
    return true;
  } catch (err) {
    console.warn("Failed to clear expenses from Local Storage:", err);
    return false;
  }
}
