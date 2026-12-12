// Auto-generated non-module fallback bundle for file:// protocol usage.

(function () {

  "use strict";

  // --- config.js ---

/**
 * Application constants, category definitions, currency metadata, and API settings.
 */

const BASE_CURRENCY = "INR";
const DEFAULT_MONTHLY_BUDGET_INR = 25000;

const STORAGE_KEYS = {
  expenses: "spendwise_expenses_v1",
  recurring: "spendwise_recurring_v1",
  settings: "spendwise_settings_v3",
  ratesCache: "spendwise_rates_cache_v2",
};

const PAYMENT_METHODS = {
  upi: { id: "upi", label: "UPI", emoji: "📱" },
  cash: { id: "cash", label: "Cash", emoji: "💵" },
  card: { id: "card", label: "Card", emoji: "💳" },
  netbanking: { id: "netbanking", label: "Net Banking", emoji: "🏦" },
};

const CATEGORIES = {
  food: { id: "food", label: "Food & Dining", color: "#38bdf8", short: "FD", emoji: "🍜" },
  transport: { id: "transport", label: "Transport", color: "#2dd4bf", short: "TR", emoji: "🚌" },
  housing: { id: "housing", label: "Housing & Utilities", color: "#a78bfa", short: "HU", emoji: "🏠" },
  shopping: { id: "shopping", label: "Shopping", color: "#f472b6", short: "SH", emoji: "🛍️" },
  entertainment: { id: "entertainment", label: "Entertainment", color: "#fb923c", short: "EN", emoji: "🎬" },
  health: { id: "health", label: "Health & Fitness", color: "#4ade80", short: "HF", emoji: "💪" },
  travel: { id: "travel", label: "Travel", color: "#facc15", short: "TV", emoji: "✈️" },
  other: { id: "other", label: "Other", color: "#94a3b8", short: "OT", emoji: "✨" },
};

const CURRENCIES = {
  INR: { code: "INR", symbol: "₹", locale: "en-IN", decimals: 2 },
  USD: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
  EUR: { code: "EUR", symbol: "€", locale: "de-DE", decimals: 2 },
  GBP: { code: "GBP", symbol: "£", locale: "en-GB", decimals: 2 },
  JPY: { code: "JPY", symbol: "¥", locale: "ja-JP", decimals: 0 },
  CAD: { code: "CAD", symbol: "C$", locale: "en-CA", decimals: 2 },
};

const DISPLAY_RATE_CODES = ["USD", "EUR", "GBP", "JPY", "CAD", "INR"];

const VALIDATION_RULES = {
  titleMinLength: 2,
  titleMaxLength: 60,
  minAmount: 0.01,
  maxAmount: 10000000,
  notesMaxLength: 160,
};

const API_ENDPOINTS = {
  ratesPrimary: "https://api.frankfurter.app/latest?from=INR",
  ratesFallback: "https://open.er-api.com/v6/latest/INR",
  localRates: "/api/rates",
  localHealth: "/api/health",
  localExpenses: "/api/expenses",
  demoPlaceholder: "https://jsonplaceholder.typicode.com/posts",
};

  // --- validation.js ---

/**
 * Return today's date formatted as YYYY-MM-DD in local time.
 * @returns {string}
 */
function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validate an expense description/title.
 * @param {string} rawTitle
 * @returns {{ valid: boolean, error: string, value: string }}
 */
function validateTitle(rawTitle) {
  const value = typeof rawTitle === "string" ? rawTitle.trim() : "";

  if (!value) {
    return { valid: false, error: "Description is required.", value };
  }
  if (value.length < VALIDATION_RULES.titleMinLength) {
    return {
      valid: false,
      error: `Description must be at least ${VALIDATION_RULES.titleMinLength} characters.`,
      value,
    };
  }
  if (value.length > VALIDATION_RULES.titleMaxLength) {
    return {
      valid: false,
      error: `Description cannot exceed ${VALIDATION_RULES.titleMaxLength} characters.`,
      value,
    };
  }

  return { valid: true, error: "", value };
}

/**
 * Validate a monetary amount.
 * @param {string|number} rawAmount
 * @returns {{ valid: boolean, error: string, value: number }}
 */
function validateAmount(rawAmount) {
  const text = String(rawAmount ?? "").trim();

  if (!text) {
    return { valid: false, error: "Amount is required.", value: NaN };
  }

  const parsed = Number(text);
  if (!Number.isFinite(parsed)) {
    return { valid: false, error: "Enter a valid numeric amount.", value: NaN };
  }
  if (parsed < VALIDATION_RULES.minAmount) {
    return {
      valid: false,
      error: `Amount must be at least ₹${VALIDATION_RULES.minAmount.toFixed(2)}.`,
      value: parsed,
    };
  }
  if (parsed > VALIDATION_RULES.maxAmount) {
    return {
      valid: false,
      error: `Amount cannot exceed ₹${VALIDATION_RULES.maxAmount.toLocaleString("en-IN")}.`,
      value: parsed,
    };
  }

  // Enforce at most 2 decimal places
  const decimalMatch = text.match(/^\d*(?:\.(\d+))?$/);
  if (!decimalMatch || (decimalMatch[1] && decimalMatch[1].length > 2)) {
    return {
      valid: false,
      error: "Amount can have at most 2 decimal places.",
      value: parsed,
    };
  }

  return { valid: true, error: "", value: Math.round(parsed * 100) / 100 };
}

/**
 * Validate an expense category ID.
 * @param {string} rawCategory
 * @returns {{ valid: boolean, error: string, value: string }}
 */
function validateCategory(rawCategory) {
  const value = typeof rawCategory === "string" ? rawCategory.trim() : "";

  if (!value) {
    return { valid: false, error: "Please select a category.", value };
  }
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, value)) {
    return { valid: false, error: "Selected category is invalid.", value };
  }

  return { valid: true, error: "", value };
}

/**
 * Validate an ISO date string (YYYY-MM-DD).
 * @param {string} rawDate
 * @returns {{ valid: boolean, error: string, value: string }}
 */
function validateDate(rawDate) {
  const value = typeof rawDate === "string" ? rawDate.trim() : "";

  if (!value) {
    return { valid: false, error: "Date is required.", value };
  }

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { valid: false, error: "Enter a valid date (YYYY-MM-DD).", value };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dateObj = new Date(year, month - 1, day);

  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return { valid: false, error: "Calendar date is invalid.", value };
  }

  const maxFuture = new Date();
  maxFuture.setFullYear(maxFuture.getFullYear() + 1);
  if (dateObj > maxFuture) {
    return { valid: false, error: "Date cannot be more than 1 year in the future.", value };
  }

  if (year < 2000) {
    return { valid: false, error: "Date must be in year 2000 or later.", value };
  }

  return { valid: true, error: "", value };
}

/**
 * Validate a payment method ID.
 * @param {string} rawMethod
 * @returns {{ valid: boolean, error: string, value: string }}
 */
function validatePaymentMethod(rawMethod) {
  const value = typeof rawMethod === "string" && rawMethod.trim() ? rawMethod.trim() : "upi";
  if (!Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, value)) {
    return { valid: false, error: "Select a valid payment mode.", value };
  }
  return { valid: true, error: "", value };
}

/**
 * Validate monthly budget goal in INR.
 * @param {string|number} rawBudget
 * @returns {{ valid: boolean, error: string, value: number }}
 */
function validateBudgetAmount(rawBudget) {
  const text = String(rawBudget ?? "").trim();
  if (!text) {
    return { valid: false, error: "Budget amount is required.", value: NaN };
  }
  const parsed = Number(text);
  if (!Number.isFinite(parsed) || parsed < 100) {
    return { valid: false, error: "Budget must be at least ₹100.", value: parsed };
  }
  if (parsed > 100000000) {
    return { valid: false, error: "Budget cannot exceed ₹10,00,00,000.", value: parsed };
  }
  return { valid: true, error: "", value: Math.round(parsed) };
}

/**
 * Validate optional notes text.
 * @param {string} rawNotes
 * @returns {{ valid: boolean, error: string, value: string }}
 */
function validateNotes(rawNotes) {
  const value = typeof rawNotes === "string" ? rawNotes.trim() : "";

  if (value.length > VALIDATION_RULES.notesMaxLength) {
    return {
      valid: false,
      error: `Notes cannot exceed ${VALIDATION_RULES.notesMaxLength} characters.`,
      value,
    };
  }

  return { valid: true, error: "", value };
}

/**
 * Validate a single field by name.
 * @param {"title"|"amount"|"category"|"date"|"notes"} fieldName
 * @param {string|number} rawValue
 */
function validateField(fieldName, rawValue) {
  const validators = {
    title: validateTitle,
    amount: validateAmount,
    category: validateCategory,
    paymentMethod: validatePaymentMethod,
    date: validateDate,
    notes: validateNotes,
  };

  const fn = validators[fieldName];
  if (!fn) {
    return { valid: true, error: "", value: rawValue };
  }
  return fn(rawValue);
}

/**
 * Validate the full expense form payload.
 * @param {{ title: string, amount: string|number, category: string, date: string, notes?: string }} input
 * @returns {{ valid: boolean, errors: Record<string, string>, sanitized: object }}
 */
function validateExpenseForm(input) {
  const titleCheck = validateTitle(input.title);
  const amountCheck = validateAmount(input.amount);
  const categoryCheck = validateCategory(input.category);
  const paymentCheck = validatePaymentMethod(input.paymentMethod ?? "upi");
  const dateCheck = validateDate(input.date);
  const notesCheck = validateNotes(input.notes ?? "");

  const errors = {
    title: titleCheck.error,
    amount: amountCheck.error,
    category: categoryCheck.error,
    paymentMethod: paymentCheck.error,
    date: dateCheck.error,
    notes: notesCheck.error,
  };

  const valid =
    titleCheck.valid &&
    amountCheck.valid &&
    categoryCheck.valid &&
    paymentCheck.valid &&
    dateCheck.valid &&
    notesCheck.valid;

  return {
    valid,
    errors,
    sanitized: {
      title: titleCheck.value,
      amount: amountCheck.value,
      category: categoryCheck.value,
      paymentMethod: paymentCheck.value,
      date: dateCheck.value,
      notes: notesCheck.value,
    },
  };
}

/**
 * Validate due day of month (1-31).
 * @param {string|number} rawDay
 */
function validateDueDay(rawDay) {
  const parsed = Number(String(rawDay ?? "").trim());
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 31) {
    return { valid: false, error: "Due day must be 1 to 31.", value: parsed };
  }
  return { valid: true, error: "", value: parsed };
}

/**
 * Validate a recurring bill payload.
 * @param {{ title: string, amount: string|number, dueDay: string|number, category: string, paymentMethod: string }} input
 */
function validateRecurringForm(input) {
  const titleCheck = validateTitle(input.title);
  const amountCheck = validateAmount(input.amount);
  const dayCheck = validateDueDay(input.dueDay);
  const categoryCheck = validateCategory(input.category);
  const paymentCheck = validatePaymentMethod(input.paymentMethod ?? "upi");

  const valid =
    titleCheck.valid &&
    amountCheck.valid &&
    dayCheck.valid &&
    categoryCheck.valid &&
    paymentCheck.valid;

  return {
    valid,
    errors: {
      title: titleCheck.error,
      amount: amountCheck.error,
      dueDay: dayCheck.error,
      category: categoryCheck.error,
      paymentMethod: paymentCheck.error,
    },
    sanitized: {
      title: titleCheck.value,
      amount: amountCheck.value,
      dueDay: dayCheck.value,
      category: categoryCheck.value,
      paymentMethod: paymentCheck.value,
    },
  };
}

  // --- storage.js ---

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
function sanitizeExpenseList(rawList) {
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
function loadExpenses() {
  const data = readStorageJson(STORAGE_KEYS.expenses, []);
  return sanitizeExpenseList(data);
}

/**
 * Save expenses array to browser Local Storage.
 * @param {Array<object>} expenses
 * @returns {boolean}
 */
function saveExpenses(expenses) {
  return writeStorageJson(STORAGE_KEYS.expenses, expenses);
}

/**
 * Load saved recurring bills from browser Local Storage.
 * @returns {Array<object>}
 */
function loadRecurringBills() {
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
function saveRecurringBills(bills) {
  return writeStorageJson(STORAGE_KEYS.recurring, bills);
}

const VALID_THEMES = new Set(["aurora", "midnight", "paper", "ocean"]);

/**
 * Load user preferences (e.g., display currency and color theme).
 * @returns {{ displayCurrency: string, theme: string }}
 */
function loadSettings() {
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
function saveSettings(settings) {
  return writeStorageJson(STORAGE_KEYS.settings, settings);
}

/**
 * Load cached exchange rates if available.
 * @returns {{ rates: Record<string, number>, updatedAt: string, date: string } | null}
 */
function loadCachedRates() {
  const cached = readStorageJson(STORAGE_KEYS.ratesCache, null);
  if (!cached || typeof cached !== "object" || !cached.rates) return null;
  return cached;
}

/**
 * Save latest exchange rates to Local Storage for resilience.
 * @param {{ rates: Record<string, number>, updatedAt: string, date: string }} payload
 */
function saveCachedRates(payload) {
  return writeStorageJson(STORAGE_KEYS.ratesCache, payload);
}

/**
 * Clear stored expenses from Local Storage.
 */
function clearStoredExpenses() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.expenses);
    return true;
  } catch (err) {
    console.warn("Failed to clear expenses from Local Storage:", err);
    return false;
  }
}

  // --- analytics.js ---

/**
 * Convert an INR base amount to the selected display currency using live rates.
 * @param {number} inrAmount
 * @param {string} targetCurrency
 * @param {Record<string, number>} rates
 * @returns {number}
 */
function convertFromINR(inrAmount, targetCurrency, rates) {
  if (targetCurrency === BASE_CURRENCY) return inrAmount;
  const rate = rates && typeof rates[targetCurrency] === "number" ? rates[targetCurrency] : 1;
  return inrAmount * rate;
}

/**
 * Format an amount in the requested currency.
 * @param {number} amount
 * @param {string} currencyCode
 * @returns {string}
 */
function formatCurrency(amount, currencyCode = BASE_CURRENCY) {
  const meta = CURRENCIES[currencyCode] || CURRENCIES.INR;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(amount);
  } catch {
    return `${meta.symbol}${amount.toFixed(meta.decimals)}`;
  }
}

/**
 * Format a compact currency figure for chart bars.
 * @param {number} amount
 * @param {string} currencyCode
 * @returns {string}
 */
function formatCompactCurrency(amount, currencyCode = BASE_CURRENCY) {
  const meta = CURRENCIES[currencyCode] || CURRENCIES.INR;
  if (amount >= 100000) return `${meta.symbol}${(amount / 1000).toFixed(0)}k`;
  if (amount >= 1000) return `${meta.symbol}${(amount / 1000).toFixed(1)}k`;
  return `${meta.symbol}${Math.round(amount)}`;
}

/**
 * Format a YYYY-MM-DD date into a readable label.
 * @param {string} isoDate
 * @returns {string}
 */
function formatDisplayDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format YYYY-MM into "Month YYYY".
 * @param {string} monthKey
 * @returns {string}
 */
function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  const dateObj = new Date(year, month - 1, 1);
  return dateObj.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

/**
 * Return current YYYY-MM key in local time.
 * @returns {string}
 */
function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Compute summary KPI metrics across all expenses (stored in INR), including Month-over-Month comparison.
 * @param {Array<object>} expenses
 */
function calculateDashboardTotals(expenses) {
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const month = String(monthIndex + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const currentMonthKey = `${year}-${month}`;
  const todayISO = `${currentMonthKey}-${day}`;

  const prevDate = new Date(year, monthIndex - 1, 1);
  const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  let totalINR = 0;
  let monthTotalINR = 0;
  let prevMonthTotalINR = 0;
  let todayINR = 0;
  let monthCount = 0;
  let todayCount = 0;
  const categoryTotals = {};

  for (const expense of expenses) {
    totalINR += expense.amount;

    if (expense.date.startsWith(currentMonthKey)) {
      monthTotalINR += expense.amount;
      monthCount += 1;
    } else if (expense.date.startsWith(prevMonthKey)) {
      prevMonthTotalINR += expense.amount;
    }

    if (expense.date === todayISO) {
      todayINR += expense.amount;
      todayCount += 1;
    }

    categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
  }

  const count = expenses.length;
  const averageINR = count > 0 ? totalINR / count : 0;
  const monthDeltaINR = monthTotalINR - prevMonthTotalINR;
  const monthDeltaPct = prevMonthTotalINR > 0 ? (monthDeltaINR / prevMonthTotalINR) * 100 : null;

  let topCategory = null;
  for (const [categoryId, sum] of Object.entries(categoryTotals)) {
    if (!topCategory || sum > topCategory.totalINR) {
      const meta = CATEGORIES[categoryId] || CATEGORIES.other;
      topCategory = {
        id: categoryId,
        label: meta.label,
        color: meta.color,
        totalINR: sum,
      };
    }
  }

  return {
    totalINR,
    monthTotalINR,
    prevMonthTotalINR,
    monthDeltaINR,
    monthDeltaPct,
    todayINR,
    averageINR,
    count,
    monthCount,
    todayCount,
    topCategory,
  };
}

/**
 * Compute monthly pace and standout expense insights.
 * @param {Array<object>} expenses
 * @param {number} monthlyBudgetINR
 */
function calculateSpendingInsights(expenses, monthlyBudgetINR) {
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const elapsedDays = now.getDate();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const monthExpenses = expenses.filter((expense) => expense.date?.startsWith(monthKey));
  const monthTotalINR = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const projectedINR = elapsedDays > 0 ? (monthTotalINR / elapsedDays) * daysInMonth : 0;
  const largestExpense = monthExpenses.reduce(
    (largest, expense) => (!largest || expense.amount > largest.amount ? expense : largest),
    null
  );

  let status = "Your spending is pacing comfortably.";
  if (monthlyBudgetINR > 0) {
    const projectedRatio = projectedINR / monthlyBudgetINR;
    if (projectedRatio >= 1) {
      status = "At this pace, you may exceed the monthly budget.";
    } else if (projectedRatio >= 0.75) {
      status = "Spending is approaching the monthly limit.";
    }
  }

  return {
    monthTotalINR,
    monthlyDailyAverageINR: elapsedDays > 0 ? monthTotalINR / elapsedDays : 0,
    projectedINR,
    largestExpense,
    elapsedDays,
    daysInMonth,
    status,
  };
}

/**
 * Compute category-wise spending breakdown sorted descending by spend.
 * @param {Array<object>} expenses
 * @returns {Array<{ id: string, label: string, color: string, totalINR: number, count: number, percentage: number }>}
 */
function calculateCategoryBreakdown(expenses) {
  const totalINR = expenses.reduce((acc, item) => acc + item.amount, 0);
  const grouped = new Map();

  for (const expense of expenses) {
    const existing = grouped.get(expense.category) || { totalINR: 0, count: 0 };
    existing.totalINR += expense.amount;
    existing.count += 1;
    grouped.set(expense.category, existing);
  }

  const rows = [];
  for (const [categoryId, stats] of grouped.entries()) {
    const meta = CATEGORIES[categoryId] || CATEGORIES.other;
    rows.push({
      id: categoryId,
      label: meta.label,
      color: meta.color,
      totalINR: stats.totalINR,
      count: stats.count,
      percentage: totalINR > 0 ? (stats.totalINR / totalINR) * 100 : 0,
    });
  }

  rows.sort((a, b) => b.totalINR - a.totalINR);
  return rows;
}

/**
 * Compute daily totals for the last 7 days (oldest to today).
 * @param {Array<object>} expenses
 * @returns {Array<{ isoDate: string, label: string, totalINR: number, isToday: boolean }>}
 */
function calculateLast7DaysTrend(expenses) {
  const totalsByDate = new Map();
  for (const expense of expenses) {
    totalsByDate.set(expense.date, (totalsByDate.get(expense.date) || 0) + expense.amount);
  }

  const today = new Date();
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = offset === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });
    days.push({
      isoDate,
      label,
      totalINR: totalsByDate.get(isoDate) || 0,
      isToday: offset === 0,
    });
  }
  return days;
}

/**
 * Compute total spending by payment method.
 * @param {Array<object>} expenses
 * @returns {Array<{ id: string, label: string, totalINR: number, count: number }>}
 */
function calculatePaymentBreakdown(expenses) {
  const map = new Map();
  for (const expense of expenses) {
    const method = PAYMENT_METHODS[expense.paymentMethod] ? expense.paymentMethod : "upi";
    const cur = map.get(method) || { totalINR: 0, count: 0 };
    cur.totalINR += expense.amount;
    cur.count += 1;
    map.set(method, cur);
  }

  const result = [];
  for (const [id, meta] of Object.entries(PAYMENT_METHODS)) {
    const stats = map.get(id) || { totalINR: 0, count: 0 };
    if (stats.count > 0) {
      result.push({ id, label: meta.label, emoji: meta.emoji, totalINR: stats.totalINR, count: stats.count });
    }
  }
  result.sort((a, b) => b.totalINR - a.totalINR);
  return result;
}

/**
 * Extract unique YYYY-MM months sorted newest first.
 * @param {Array<object>} expenses
 * @returns {Array<string>}
 */
function extractAvailableMonths(expenses) {
  const monthSet = new Set();
  for (const expense of expenses) {
    if (expense.date && expense.date.length >= 7) {
      monthSet.add(expense.date.slice(0, 7));
    }
  }
  return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
}

/**
 * Filter and sort expenses for the list view.
 * @param {Array<object>} expenses
 * @param {{ search: string, category: string, payment?: string, month: string, sort: string }} filters
 * @returns {Array<object>}
 */
function filterAndSortExpenses(expenses, filters) {
  const searchLower = filters.search.trim().toLowerCase();
  const paymentFilter = filters.payment || "all";
  const dateFilter = filters.date || "all";

  const filtered = expenses.filter((expense) => {
    if (filters.category !== "all" && expense.category !== filters.category) {
      return false;
    }
    if (paymentFilter !== "all" && (expense.paymentMethod || "upi") !== paymentFilter) {
      return false;
    }
    if (dateFilter !== "all" && expense.date !== dateFilter) {
      return false;
    }
    if (filters.month !== "all" && !expense.date.startsWith(filters.month)) {
      return false;
    }
    if (searchLower) {
      const hay = `${expense.title} ${expense.notes || ""}`.toLowerCase();
      if (!hay.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sort) {
      case "date-asc":
        return a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
      case "amount-desc":
        return b.amount - a.amount;
      case "amount-asc":
        return a.amount - b.amount;
      case "date-desc":
      default:
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    }
  });

  return sorted;
}

/**
 * Serialize expenses into a CSV string safe for spreadsheet import.
 * @param {Array<object>} expenses
 * @returns {string}
 */
function buildExpensesCsv(expenses) {
  const escapeCell = (val) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };

  const headers = ["Date", "Description", "Category", "Payment Mode", "Amount (INR)", "Notes"];
  const rows = [headers.map(escapeCell).join(",")];

  for (const exp of expenses) {
    const catLabel = (CATEGORIES[exp.category] || CATEGORIES.other).label;
    const payLabel = (PAYMENT_METHODS[exp.paymentMethod] || PAYMENT_METHODS.upi).label;
    rows.push(
      [
        exp.date,
        exp.title,
        catLabel,
        payLabel,
        exp.amount.toFixed(2),
        exp.notes || "",
      ]
        .map(escapeCell)
        .join(",")
    );
  }

  return rows.join("\r\n");
}

  // --- api.js ---

/**
 * Custom error carrying HTTP status code and response details.
 */
class ApiError extends Error {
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
async function apiRequest(url, options = {}) {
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
async function fetchExchangeRates() {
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
async function detectBackendMode() {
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
async function fetchRemoteExpenses(mode, options = {}) {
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
async function syncCreateExpense(mode, expense) {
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
async function syncUpdateExpense(mode, expense) {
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
async function syncDeleteExpense(mode, expense) {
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
async function syncClearExpenses(mode) {
  if (mode !== "local") return { status: 204, endpoint: "local-only" };
  const res = await apiRequest(API_ENDPOINTS.localExpenses, { method: "DELETE" });
  return { status: res.status, endpoint: API_ENDPOINTS.localExpenses };
}

  // --- ui.js ---

/**
 * Cache DOM element references once on module load.
 */
const dom = {
  themeSelector: document.getElementById("theme-selector"),
  displayCurrency: document.getElementById("display-currency"),
  btnImportApi: document.getElementById("btn-import-api"),
  btnClearAll: document.getElementById("btn-clear-all"),

  syncStatusPill: document.getElementById("sync-status-pill"),
  syncStatusText: document.getElementById("sync-status-text"),

  kpiTotal: document.getElementById("kpi-total"),
  kpiTotalMeta: document.getElementById("kpi-total-meta"),
  kpiMonth: document.getElementById("kpi-month"),
  kpiMonthMeta: document.getElementById("kpi-month-meta"),
  kpiToday: document.getElementById("kpi-today"),
  kpiTodayMeta: document.getElementById("kpi-today-meta"),
  kpiTopCategory: document.getElementById("kpi-top-category"),
  kpiTopCategoryMeta: document.getElementById("kpi-top-category-meta"),

  budgetStatusBadge: document.getElementById("budget-status-badge"),
  budgetSummaryText: document.getElementById("budget-summary-text"),
  btnEditBudget: document.getElementById("btn-edit-budget"),
  budgetProgressbar: document.getElementById("budget-progressbar"),
  budgetFill: document.getElementById("budget-fill"),
  budgetRemainingText: document.getElementById("budget-remaining-text"),
  budgetPercentText: document.getElementById("budget-percent-text"),

  insightDailyAverage: document.getElementById("insight-daily-average"),
  insightProjected: document.getElementById("insight-projected"),
  insightLargest: document.getElementById("insight-largest"),
  insightLargestMeta: document.getElementById("insight-largest-meta"),
  insightStatus: document.getElementById("insight-status"),

  donutContainer: document.getElementById("category-donut-container"),
  categoryBreakdownList: document.getElementById("category-breakdown-list"),
  btnResetCategoryFilter: document.getElementById("btn-reset-category-filter"),

  trendSubtitle: document.getElementById("trend-subtitle"),
  btnResetDayFilter: document.getElementById("btn-reset-day-filter"),
  trendPeakBadge: document.getElementById("trend-peak-badge"),
  trendChartContainer: document.getElementById("trend-chart-container"),
  paymentSummaryPills: document.getElementById("payment-summary-pills"),

  apiSourceSubtitle: document.getElementById("api-source-subtitle"),
  btnRefreshRates: document.getElementById("btn-refresh-rates"),
  btnRetryRates: document.getElementById("btn-retry-rates"),
  apiLoadingState: document.getElementById("api-loading-state"),
  apiErrorState: document.getElementById("api-error-state"),
  apiErrorMessage: document.getElementById("api-error-message"),
  apiRatesContent: document.getElementById("api-rates-content"),
  ratesGrid: document.getElementById("rates-grid"),
  ratesUpdatedAt: document.getElementById("rates-updated-at"),
  ratesHttpBadge: document.getElementById("rates-http-badge"),
  apiBackendMode: document.getElementById("api-backend-mode"),
  apiSyncLastLog: document.getElementById("api-sync-last-log"),

  quickPresets: document.getElementById("quick-presets"),
  expenseForm: document.getElementById("expense-form"),
  expenseTitle: document.getElementById("expense-title"),
  expenseAmount: document.getElementById("expense-amount"),
  expenseDate: document.getElementById("expense-date"),
  expenseCategory: document.getElementById("expense-category"),
  expensePayment: document.getElementById("expense-payment"),
  expenseNotes: document.getElementById("expense-notes"),
  btnSubmitExpense: document.getElementById("btn-submit-expense"),
  btnResetForm: document.getElementById("btn-reset-form"),

  btnExportCsv: document.getElementById("btn-export-csv"),
  btnExportJson: document.getElementById("btn-export-json"),
  btnImportJson: document.getElementById("btn-import-json"),
  importJsonInput: document.getElementById("import-json-input"),

  btnOpenRecurring: document.getElementById("btn-open-recurring"),
  recurringList: document.getElementById("recurring-list"),
  recurringModal: document.getElementById("recurring-modal"),
  recurringForm: document.getElementById("recurring-form"),
  recurringTitle: document.getElementById("recurring-title"),
  recurringAmount: document.getElementById("recurring-amount"),
  recurringDay: document.getElementById("recurring-day"),
  recurringCategory: document.getElementById("recurring-category"),
  recurringPayment: document.getElementById("recurring-payment"),
  btnCloseRecurringModal: document.getElementById("btn-close-recurring-modal"),
  btnCancelRecurring: document.getElementById("btn-cancel-recurring"),
  filterSearch: document.getElementById("filter-search"),
  filterCategory: document.getElementById("filter-category"),
  filterPayment: document.getElementById("filter-payment"),
  filterMonth: document.getElementById("filter-month"),
  filterSort: document.getElementById("filter-sort"),
  btnResetAllFilters: document.getElementById("btn-reset-all-filters"),
  listCountSubtitle: document.getElementById("list-count-subtitle"),
  expenseListContainer: document.getElementById("expense-list-container"),

  editModal: document.getElementById("edit-modal"),
  editForm: document.getElementById("edit-expense-form"),
  editId: document.getElementById("edit-expense-id"),
  editTitle: document.getElementById("edit-title"),
  editAmount: document.getElementById("edit-amount"),
  editDate: document.getElementById("edit-date"),
  editCategory: document.getElementById("edit-category"),
  editPayment: document.getElementById("edit-payment"),
  editNotes: document.getElementById("edit-notes"),
  btnCloseEditModal: document.getElementById("btn-close-edit-modal"),
  btnCancelEdit: document.getElementById("btn-cancel-edit"),
  btnSaveEdit: document.getElementById("btn-save-edit"),

  budgetModal: document.getElementById("budget-modal"),
  budgetForm: document.getElementById("budget-form"),
  budgetInput: document.getElementById("budget-input"),
  btnCloseBudgetModal: document.getElementById("btn-close-budget-modal"),
  btnCancelBudget: document.getElementById("btn-cancel-budget"),

  confirmModal: document.getElementById("confirm-modal"),
  confirmMessage: document.getElementById("confirm-modal-message"),
  btnCloseConfirmModal: document.getElementById("btn-close-confirm-modal"),
  btnCancelConfirm: document.getElementById("btn-cancel-confirm"),
  btnAcceptConfirm: document.getElementById("btn-accept-confirm"),

  toastContainer: document.getElementById("toast-container"),
};

/**
 * Display or clear an inline validation error on a form field.
 * @param {HTMLElement} inputEl
 * @param {string} errorElId
 * @param {string} message
 */
function setFieldError(inputEl, errorElId, message) {
  const errorEl = document.getElementById(errorElId);
  if (message) {
    inputEl.classList.add("is-invalid");
    inputEl.setAttribute("aria-invalid", "true");
    if (errorEl) errorEl.textContent = message;
  } else {
    inputEl.classList.remove("is-invalid");
    inputEl.removeAttribute("aria-invalid");
    if (errorEl) errorEl.textContent = "";
  }
}

/**
 * Clear all field error states for either the Add form or Edit form.
 * @param {"add"|"edit"} formType
 */
function clearFormErrors(formType) {
  if (formType === "add") {
    setFieldError(dom.expenseTitle, "error-title", "");
    setFieldError(dom.expenseAmount, "error-amount", "");
    setFieldError(dom.expenseDate, "error-date", "");
    setFieldError(dom.expenseCategory, "error-category", "");
    setFieldError(dom.expensePayment, "error-payment", "");
    setFieldError(dom.expenseNotes, "error-notes", "");
  } else {
    setFieldError(dom.editTitle, "edit-error-title", "");
    setFieldError(dom.editAmount, "edit-error-amount", "");
    setFieldError(dom.editDate, "edit-error-date", "");
    setFieldError(dom.editCategory, "edit-error-category", "");
    setFieldError(dom.editPayment, "edit-error-payment", "");
    setFieldError(dom.editNotes, "edit-error-notes", "");
  }
}

/**
 * Show a temporary toast message.
 * @param {string} message
 * @param {"info"|"success"|"error"} [variant]
 */
function showToast(message, variant = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${variant}`;
  const textSpan = document.createElement("span");
  textSpan.textContent = message;
  toast.appendChild(textSpan);
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3400);
}

/**
 * Show a toast with an Undo action button for reversible deletions.
 * @param {string} message
 * @param {() => void} onUndo
 * @param {number} [durationMs]
 */
function showUndoToast(message, onUndo, durationMs = 5000) {
  const toast = document.createElement("div");
  toast.className = "toast toast-info";

  const textSpan = document.createElement("span");
  textSpan.textContent = message;

  const undoBtn = document.createElement("button");
  undoBtn.type = "button";
  undoBtn.className = "toast-undo-btn";
  undoBtn.textContent = "Undo";

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.remove();
  };

  const timerId = setTimeout(dismiss, durationMs);
  undoBtn.addEventListener("click", () => {
    clearTimeout(timerId);
    dismiss();
    onUndo();
  });

  toast.append(textSpan, undoBtn);
  dom.toastContainer.appendChild(toast);
}

/**
 * Update the top-right sync status pill.
 * @param {"idle"|"loading"|"success"|"error"} status
 * @param {string} text
 */
function setSyncStatus(status, text) {
  dom.syncStatusPill.className = `status-pill status-${status}`;
  dom.syncStatusText.textContent = text;
}

/**
 * Update the REST API log description in the API dashboard panel.
 * @param {string|null} modeLabel
 * @param {string|null} logText
 */
function updateApiSyncPanel(modeLabel, logText) {
  if (modeLabel) {
    dom.apiBackendMode.textContent = modeLabel;
  }
  if (logText) {
    dom.apiSyncLastLog.textContent = logText;
  }
}

/**
 * Render KPI summary cards and Monthly Budget progress bar.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 * @param {number} monthlyBudgetINR
 */
const kpiAnimationFrames = new WeakMap();
const kpiPreviousValues = new WeakMap();

/**
 * Smoothly animate a KPI currency figure from its previous value to the target value.
 * @param {HTMLElement} el
 * @param {number} targetAmount
 * @param {string} currency
 */
function animateCurrencyValue(el, targetAmount, currency) {
  const activeId = kpiAnimationFrames.get(el);
  if (activeId) cancelAnimationFrame(activeId);

  const prev = kpiPreviousValues.get(el);
  if (prev === undefined || Math.abs(prev - targetAmount) < 0.01 || typeof requestAnimationFrame !== "function") {
    kpiPreviousValues.set(el, targetAmount);
    el.textContent = formatCurrency(targetAmount, currency);
    return;
  }

  const start = performance.now();
  const duration = 320;
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = prev + (targetAmount - prev) * eased;
    el.textContent = formatCurrency(current, currency);

    if (progress < 1) {
      kpiAnimationFrames.set(el, requestAnimationFrame(tick));
    } else {
      kpiPreviousValues.set(el, targetAmount);
      el.textContent = formatCurrency(targetAmount, currency);
    }
  };
  kpiAnimationFrames.set(el, requestAnimationFrame(tick));
}

/**
 * Render KPI summary cards and Monthly Budget progress bar.
 * Also updates document-level budget state for reactive theme accents.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 * @param {number} monthlyBudgetINR
 */
function renderKpisAndBudget(expenses, currency, rates, monthlyBudgetINR) {
  const stats = calculateDashboardTotals(expenses);

  const totalConverted = convertFromINR(stats.totalINR, currency, rates);
  const monthConverted = convertFromINR(stats.monthTotalINR, currency, rates);
  const todayConverted = convertFromINR(stats.todayINR, currency, rates);
  const avgConverted = convertFromINR(stats.averageINR, currency, rates);

  animateCurrencyValue(dom.kpiTotal, totalConverted, currency);
  dom.kpiTotalMeta.textContent = `${stats.count} ${stats.count === 1 ? "expense" : "expenses"} recorded`;

  animateCurrencyValue(dom.kpiMonth, monthConverted, currency);
  if (stats.prevMonthTotalINR > 0) {
    const deltaAbs = convertFromINR(Math.abs(stats.monthDeltaINR), currency, rates);
    const arrow = stats.monthDeltaINR <= 0 ? "↓" : "↑";
    const pctText = stats.monthDeltaPct !== null ? ` (${Math.abs(stats.monthDeltaPct).toFixed(0)}%)` : "";
    dom.kpiMonthMeta.textContent = `${stats.monthCount} entries · ${arrow} ${formatCurrency(deltaAbs, currency)}${pctText} vs last mo`;
  } else {
    dom.kpiMonthMeta.textContent = `${stats.monthCount} ${stats.monthCount === 1 ? "entry" : "entries"} this month`;
  }

  animateCurrencyValue(dom.kpiToday, todayConverted, currency);
  dom.kpiTodayMeta.textContent =
    stats.count > 0
      ? `${stats.todayCount} today · Avg ${formatCurrency(avgConverted, currency)}`
      : "No transactions yet";

  if (stats.topCategory) {
    const topConverted = convertFromINR(stats.topCategory.totalINR, currency, rates);
    const topMeta = CATEGORIES[stats.topCategory.id] || CATEGORIES.other;
    dom.kpiTopCategory.textContent = `${topMeta.emoji} ${stats.topCategory.label}`;
    dom.kpiTopCategoryMeta.textContent = `${formatCurrency(topConverted, currency)} total`;
  } else {
    dom.kpiTopCategory.textContent = "—";
    dom.kpiTopCategoryMeta.textContent = "No spending yet";
  }

  // Monthly Budget Progress
  const budgetConverted = convertFromINR(monthlyBudgetINR, currency, rates);
  const rawPct = monthlyBudgetINR > 0 ? (stats.monthTotalINR / monthlyBudgetINR) * 100 : 0;
  const clampedPct = Math.min(rawPct, 100);
  const diffINR = monthlyBudgetINR - stats.monthTotalINR;
  const diffConverted = convertFromINR(Math.abs(diffINR), currency, rates);

  let tierClass = "is-healthy";
  let budgetMood = "healthy";
  let badgeText = "On Track";
  if (rawPct >= 100) {
    tierClass = "is-over";
    budgetMood = "over";
    badgeText = "Over Budget";
  } else if (rawPct >= 75) {
    tierClass = "is-warning";
    budgetMood = "warning";
    badgeText = "Approaching Limit";
  }

  document.documentElement.setAttribute("data-budget-state", budgetMood);

  dom.budgetStatusBadge.className = `budget-badge ${tierClass}`;
  dom.budgetStatusBadge.textContent = badgeText;
  dom.budgetSummaryText.textContent = `${formatCurrency(monthConverted, currency)} spent of ${formatCurrency(budgetConverted, currency)}`;
  dom.budgetFill.className = `budget-fill ${tierClass}`;
  dom.budgetFill.style.width = `${clampedPct.toFixed(1)}%`;
  dom.budgetProgressbar.setAttribute("aria-valuenow", String(Math.round(clampedPct)));
  dom.budgetPercentText.textContent = `${rawPct.toFixed(1)}% used`;

  dom.budgetRemainingText.textContent =
    diffINR >= 0
      ? `${formatCurrency(diffConverted, currency)} remaining this month`
      : `Exceeded budget by ${formatCurrency(diffConverted, currency)}`;
}

/**
 * Render monthly pace and standout spending insights.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 * @param {number} monthlyBudgetINR
 */
function renderSpendingInsights(expenses, currency, rates, monthlyBudgetINR) {
  const insights = calculateSpendingInsights(expenses, monthlyBudgetINR);

  dom.insightDailyAverage.textContent = formatCurrency(
    convertFromINR(insights.monthlyDailyAverageINR, currency, rates),
    currency
  );
  dom.insightProjected.textContent = formatCurrency(
    convertFromINR(insights.projectedINR, currency, rates),
    currency
  );

  if (insights.largestExpense) {
    dom.insightLargest.textContent = formatCurrency(
      convertFromINR(insights.largestExpense.amount, currency, rates),
      currency
    );
    dom.insightLargestMeta.textContent = insights.largestExpense.title;
  } else {
    dom.insightLargest.textContent = formatCurrency(0, currency);
    dom.insightLargestMeta.textContent = "No expenses this month";
  }

  dom.insightStatus.textContent = insights.status;
  dom.insightStatus.dataset.state =
    insights.projectedINR >= monthlyBudgetINR ? "warning" : "healthy";
}

/**
 * Render SVG donut chart + interactive category breakdown list.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 * @param {string} activeCategoryFilter
 */
function renderCategorySummary(expenses, currency, rates, activeCategoryFilter) {
  const breakdown = calculateCategoryBreakdown(expenses);
  dom.donutContainer.replaceChildren();
  dom.categoryBreakdownList.replaceChildren();

  if (activeCategoryFilter !== "all") {
    dom.btnResetCategoryFilter.classList.remove("hidden");
  } else {
    dom.btnResetCategoryFilter.classList.add("hidden");
  }

  if (breakdown.length === 0) {
    const emptyDonut = document.createElement("div");
    emptyDonut.className = "donut-empty";
    emptyDonut.textContent = "Add expenses to view chart";
    dom.donutContainer.appendChild(emptyDonut);

    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    const p = document.createElement("p");
    p.textContent = "Category totals will appear here once you log your first expense.";
    emptyItem.appendChild(p);
    dom.categoryBreakdownList.appendChild(emptyItem);
    return;
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 160 160");
  svg.setAttribute("width", "160");
  svg.setAttribute("height", "160");
  svg.setAttribute("aria-label", "Category spending donut chart");

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  const centerText = document.createElementNS(svgNS, "text");
  centerText.setAttribute("x", "80");
  centerText.setAttribute("y", "76");
  centerText.setAttribute("text-anchor", "middle");
  centerText.setAttribute("font-size", "10");
  centerText.setAttribute("fill", "var(--text-soft)");
  centerText.textContent = "Categories";

  const centerCount = document.createElementNS(svgNS, "text");
  centerCount.setAttribute("x", "80");
  centerCount.setAttribute("y", "96");
  centerCount.setAttribute("text-anchor", "middle");
  centerCount.setAttribute("font-size", "17");
  centerCount.setAttribute("font-weight", "700");
  centerCount.setAttribute("fill", "var(--text)");
  centerCount.textContent = String(breakdown.length);

  const resetCenter = () => {
    centerText.textContent = "Categories";
    centerCount.textContent = String(breakdown.length);
  };

  for (const row of breakdown) {
    const segmentLength = (row.percentage / 100) * circumference;
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("class", `donut-slice${activeCategoryFilter === row.id ? " is-highlighted" : ""}`);
    circle.setAttribute("cx", "80");
    circle.setAttribute("cy", "80");
    circle.setAttribute("r", String(radius));
    circle.setAttribute("fill", "transparent");
    circle.setAttribute("stroke", row.color);
    circle.setAttribute("stroke-width", activeCategoryFilter === row.id ? "28" : "24");
    circle.setAttribute("stroke-dasharray", `${segmentLength} ${circumference - segmentLength}`);
    circle.setAttribute("stroke-dashoffset", String(-accumulatedOffset));
    circle.setAttribute("transform", "rotate(-90 80 80)");
    circle.dataset.category = row.id;

    circle.addEventListener("mouseenter", () => {
      centerText.textContent = row.label.slice(0, 14);
      centerCount.textContent = `${row.percentage.toFixed(0)}%`;
    });
    circle.addEventListener("mouseleave", resetCenter);

    svg.appendChild(circle);
    accumulatedOffset += segmentLength;
  }

  svg.appendChild(centerText);
  svg.appendChild(centerCount);
  dom.donutContainer.appendChild(svg);

  const fragment = document.createDocumentFragment();
  for (const row of breakdown) {
    const li = document.createElement("li");
    li.className = `category-row${activeCategoryFilter === row.id ? " is-active" : ""}`;
    li.dataset.category = row.id;
    li.tabIndex = 0;
    li.setAttribute("role", "button");

    const top = document.createElement("div");
    top.className = "category-row-top";

    const nameSpan = document.createElement("span");
    nameSpan.className = "category-row-name";

    const dot = document.createElement("span");
    dot.className = "category-dot";
    dot.style.backgroundColor = row.color;

    const labelText = document.createElement("span");
    const categoryMeta = CATEGORIES[row.id] || CATEGORIES.other;
    labelText.textContent = `${categoryMeta.emoji} ${row.label} (${row.count})`;

    nameSpan.append(dot, labelText);

    const amountSpan = document.createElement("span");
    amountSpan.className = "category-row-amount";
    const converted = convertFromINR(row.totalINR, currency, rates);
    amountSpan.textContent = formatCurrency(converted, currency);

    const pctSpan = document.createElement("span");
    pctSpan.className = "category-row-percent";
    pctSpan.textContent = `${row.percentage.toFixed(1)}%`;
    amountSpan.appendChild(pctSpan);

    top.append(nameSpan, amountSpan);

    const track = document.createElement("div");
    track.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = `${Math.max(row.percentage, 2)}%`;
    fill.style.backgroundColor = row.color;

    track.appendChild(fill);
    li.append(top, track);
    fragment.appendChild(li);
  }

  dom.categoryBreakdownList.appendChild(fragment);
}

/**
 * Render the 7-day bar chart and payment mode summary pills.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 */
/**
 * Render the interactive 7-day bar chart and clickable payment mode summary pills.
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 * @param {{ date: string, payment: string }} [activeFilters]
 */
function renderTrendAndPayments(expenses, currency, rates, activeFilters = { date: "all", payment: "all" }) {
  const trendDays = calculateLast7DaysTrend(expenses);
  const maxDayINR = Math.max(...trendDays.map((d) => d.totalINR), 0);
  const weekTotalINR = trendDays.reduce((acc, d) => acc + d.totalINR, 0);

  const weekConverted = convertFromINR(weekTotalINR, currency, rates);
  const peakConverted = convertFromINR(maxDayINR, currency, rates);
  dom.trendSubtitle.textContent =
    activeFilters.date !== "all"
      ? `Filtered day: ${formatDisplayDate(activeFilters.date)} (click bar to clear)`
      : `7-day total: ${formatCurrency(weekConverted, currency)} · Click a bar to filter`;
  dom.btnResetDayFilter.classList.toggle("hidden", activeFilters.date === "all");
  dom.trendPeakBadge.textContent = `Peak: ${formatCompactCurrency(peakConverted, currency)}`;

  dom.trendChartContainer.replaceChildren();
  const trendFragment = document.createDocumentFragment();

  for (const day of trendDays) {
    const col = document.createElement("button");
    col.type = "button";
    const pct = maxDayINR > 0 ? Math.round((day.totalINR / maxDayINR) * 100) : 0;
    const isActive = activeFilters.date === day.isoDate;
    col.className = `trend-col${day.isToday ? " is-today" : ""}${day.totalINR === 0 ? " is-zero" : ""}${isActive ? " is-active" : ""}`;
    col.dataset.date = day.isoDate;
    col.setAttribute("aria-pressed", String(isActive));

    const barWrap = document.createElement("div");
    barWrap.className = "trend-bar-wrap";

    const dayConverted = convertFromINR(day.totalINR, currency, rates);
    const amountLabel = document.createElement("div");
    amountLabel.className = "trend-bar-amount";
    amountLabel.textContent = day.totalINR > 0 ? formatCompactCurrency(dayConverted, currency) : "0";

    const bar = document.createElement("div");
    bar.className = "trend-bar";
    bar.style.height = day.totalINR > 0 ? `${Math.max(pct, 10)}%` : "4px";
    bar.title = `${day.isoDate}: ${formatCurrency(dayConverted, currency)}`;

    barWrap.append(amountLabel, bar);

    const dayLabel = document.createElement("div");
    dayLabel.className = "trend-day";
    dayLabel.textContent = day.label;

    col.append(barWrap, dayLabel);
    trendFragment.appendChild(col);
  }
  dom.trendChartContainer.appendChild(trendFragment);

  // Clickable Payment mode pills
  const paymentRows = calculatePaymentBreakdown(expenses);
  dom.paymentSummaryPills.replaceChildren();
  if (paymentRows.length === 0) {
    const emptySpan = document.createElement("span");
    emptySpan.className = "payment-pill";
    emptySpan.textContent = "No payments logged yet";
    dom.paymentSummaryPills.appendChild(emptySpan);
    return;
  }

  const pillFrag = document.createDocumentFragment();
  for (const row of paymentRows) {
    const pill = document.createElement("button");
    pill.type = "button";
    const isActive = activeFilters.payment === row.id;
    pill.className = `payment-pill${isActive ? " is-active" : ""}`;
    pill.dataset.payment = row.id;
    pill.setAttribute("aria-pressed", String(isActive));

    const amtConverted = convertFromINR(row.totalINR, currency, rates);

    const nameEl = document.createElement("span");
    nameEl.textContent = `${row.emoji} ${row.label}:`;
    const valEl = document.createElement("strong");
    valEl.textContent = formatCompactCurrency(amtConverted, currency);

    pill.append(nameEl, valEl);
    pillFrag.appendChild(pill);
  }
  dom.paymentSummaryPills.appendChild(pillFrag);
}

/**
 * Render the live exchange rates API panel with loading, error, or data states.
 * @param {{ status: "loading"|"success"|"error", rates: Record<string, number>, date: string, source: string, httpStatus: number|null, errorMessage: string }} apiState
 * @param {string} selectedCurrency
 */
function renderRatesPanel(apiState, selectedCurrency) {
  dom.apiLoadingState.classList.toggle("hidden", apiState.status !== "loading");
  dom.apiErrorState.classList.toggle("hidden", apiState.status !== "error");

  if (apiState.status === "loading") {
    dom.btnRefreshRates.disabled = true;
    dom.ratesHttpBadge.textContent = "Loading...";
    dom.ratesHttpBadge.className = "http-badge";
    return;
  }

  dom.btnRefreshRates.disabled = false;

  if (apiState.status === "error") {
    dom.apiErrorMessage.textContent = apiState.errorMessage;
    dom.ratesHttpBadge.textContent = apiState.httpStatus ? `HTTP ${apiState.httpStatus}` : "Network Error";
    dom.ratesHttpBadge.className = "http-badge is-err";
  } else {
    dom.apiSourceSubtitle.textContent = `Base: 1 ${BASE_CURRENCY} via ${apiState.source}`;
    dom.ratesUpdatedAt.textContent = `Rates date: ${apiState.date}`;
    dom.ratesHttpBadge.textContent = `HTTP ${apiState.httpStatus || 200} OK`;
    dom.ratesHttpBadge.className = "http-badge is-ok";
  }

  dom.ratesGrid.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const code of DISPLAY_RATE_CODES) {
    const rate = apiState.rates[code];
    if (typeof rate !== "number") continue;

    const card = document.createElement("div");
    card.className = `rate-card${code === selectedCurrency ? " is-selected" : ""}`;

    const codeEl = document.createElement("div");
    codeEl.className = "rate-code";
    codeEl.textContent = `1 ${BASE_CURRENCY} → ${code}`;

    const valEl = document.createElement("div");
    valEl.className = "rate-value";
    const decimals = CURRENCIES[code]?.decimals === 0 ? 2 : 4;
    valEl.textContent = rate.toFixed(decimals);

    card.append(codeEl, valEl);
    fragment.appendChild(card);
  }
  dom.ratesGrid.appendChild(fragment);
}

/**
 * Populate the month filter dropdown based on existing expenses.
 * @param {Array<object>} expenses
 * @param {string} currentMonthFilter
 */
function renderMonthFilterOptions(expenses, currentMonthFilter) {
  const months = extractAvailableMonths(expenses);
  dom.filterMonth.replaceChildren();

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Months";
  dom.filterMonth.appendChild(allOpt);

  for (const monthKey of months) {
    const opt = document.createElement("option");
    opt.value = monthKey;
    opt.textContent = formatMonthLabel(monthKey);
    dom.filterMonth.appendChild(opt);
  }

  dom.filterMonth.value = months.includes(currentMonthFilter) ? currentMonthFilter : "all";
}

/**
 * Render the filtered & sorted expense list.
 * @param {Array<object>} visibleExpenses
 * @param {number} totalCount
 * @param {string} currency
 * @param {Record<string, number>} rates
 */
function renderExpenseList(visibleExpenses, totalCount, currency, rates) {
  dom.listCountSubtitle.textContent =
    visibleExpenses.length === totalCount
      ? `Showing ${visibleExpenses.length} ${visibleExpenses.length === 1 ? "expense" : "expenses"}`
      : `Showing ${visibleExpenses.length} of ${totalCount} expenses`;

  dom.expenseListContainer.replaceChildren();

  if (visibleExpenses.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const h3 = document.createElement("h3");
    h3.textContent = totalCount === 0 ? "No expenses yet" : "No matching expenses";

    const p = document.createElement("p");
    p.textContent =
      totalCount === 0
        ? "Try a Quick Fill preset or add an expense on the left, or click 'Fetch Sample Data (GET)' above."
        : "Try clearing your search or changing the category, payment mode, or month filters.";

    empty.append(h3, p);
    dom.expenseListContainer.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const expense of visibleExpenses) {
    const cat = CATEGORIES[expense.category] || CATEGORIES.other;
    const pay = PAYMENT_METHODS[expense.paymentMethod] || PAYMENT_METHODS.upi;

    const item = document.createElement("article");
    item.className = "expense-item";
    item.dataset.id = expense.id;

    const main = document.createElement("div");
    main.className = "expense-main";

    const badge = document.createElement("div");
    badge.className = "expense-badge";
    badge.style.backgroundColor = cat.color;
    badge.textContent = cat.emoji;

    const info = document.createElement("div");
    info.className = "expense-info";

    const title = document.createElement("div");
    title.className = "expense-title";
    title.textContent = expense.title;

    const meta = document.createElement("div");
    meta.className = "expense-meta";

    const chip = document.createElement("span");
    chip.className = "category-chip";
    chip.textContent = `${cat.emoji} ${cat.label}`;

    const payChip = document.createElement("span");
    payChip.className = "payment-chip";
    payChip.textContent = `${pay.emoji} ${pay.label}`;

    const dateSpan = document.createElement("span");
    dateSpan.textContent = formatDisplayDate(expense.date);

    meta.append(chip, payChip, dateSpan);
    info.append(title, meta);

    if (expense.notes) {
      const notes = document.createElement("p");
      notes.className = "expense-notes";
      notes.textContent = expense.notes;
      info.appendChild(notes);
    }

    main.append(badge, info);

    const right = document.createElement("div");
    right.className = "expense-right";

    const amountWrap = document.createElement("div");
    amountWrap.className = "expense-amount-wrap";

    const amountEl = document.createElement("div");
    amountEl.className = "expense-amount";
    const converted = convertFromINR(expense.amount, currency, rates);
    amountEl.textContent = formatCurrency(converted, currency);
    amountWrap.appendChild(amountEl);

    if (currency !== BASE_CURRENCY) {
      const baseEl = document.createElement("div");
      baseEl.className = "expense-amount-base";
      baseEl.textContent = formatCurrency(expense.amount, BASE_CURRENCY);
      amountWrap.appendChild(baseEl);
    }

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-sm btn-secondary";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = expense.id;
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-sm btn-ghost-danger";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = expense.id;
    deleteBtn.textContent = "Delete";

    actions.append(editBtn, deleteBtn);
    right.append(amountWrap, actions);

    item.append(main, right);
    fragment.appendChild(item);
  }

  dom.expenseListContainer.appendChild(fragment);
}

/**
 * Open the Edit Expense modal populated with the selected expense.
 * @param {object} expense
 */
function openEditModal(expense) {
  clearFormErrors("edit");
  dom.editId.value = expense.id;
  dom.editTitle.value = expense.title;
  dom.editAmount.value = expense.amount.toFixed(2);
  dom.editDate.value = expense.date;
  dom.editCategory.value = expense.category;
  dom.editPayment.value = expense.paymentMethod || "upi";
  dom.editNotes.value = expense.notes || "";
  dom.editModal.classList.remove("hidden");
  dom.editTitle.focus();
}

/**
 * Close the Edit Expense modal.
 */
function closeEditModal() {
  dom.editModal.classList.add("hidden");
  dom.editForm.reset();
  clearFormErrors("edit");
}

/**
 * Open the Monthly Budget modal with current budget value.
 * @param {number} currentBudgetINR
 */
function openBudgetModal(currentBudgetINR) {
  setFieldError(dom.budgetInput, "error-budget", "");
  dom.budgetInput.value = String(currentBudgetINR);
  dom.budgetModal.classList.remove("hidden");
  dom.budgetInput.focus();
  dom.budgetInput.select();
}

/**
 * Close the Monthly Budget modal.
 */
function closeBudgetModal() {
  dom.budgetModal.classList.add("hidden");
  setFieldError(dom.budgetInput, "error-budget", "");
}

/**
 * Open a confirmation modal with a callback invoked upon confirmation.
 * @param {string} message
 * @param {() => void} onConfirmCallback
 */
function openConfirmModal(message, onConfirmCallback) {
  dom.confirmMessage.textContent = message;
  dom.confirmModal.classList.remove("hidden");

  const cleanup = () => {
    dom.confirmModal.classList.add("hidden");
    dom.btnAcceptConfirm.removeEventListener("click", handleAccept);
    dom.btnCancelConfirm.removeEventListener("click", cleanup);
    dom.btnCloseConfirmModal.removeEventListener("click", cleanup);
  };

  const handleAccept = () => {
    cleanup();
    onConfirmCallback();
  };

  dom.btnAcceptConfirm.addEventListener("click", handleAccept);
  dom.btnCancelConfirm.addEventListener("click", cleanup);
  dom.btnCloseConfirmModal.addEventListener("click", cleanup);
}

/**
 * Render the Recurring Bills & Subscriptions list with paid-this-month indicators.
 * @param {Array<object>} bills
 * @param {Array<object>} expenses
 * @param {string} currency
 * @param {Record<string, number>} rates
 */
function renderRecurringBills(bills, expenses, currency, rates) {
  dom.recurringList.replaceChildren();

  if (bills.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-state";
    const p = document.createElement("p");
    p.textContent = "Add monthly rent, Wi-Fi, or subscriptions for 1-click logging.";
    emptyLi.appendChild(p);
    dom.recurringList.appendChild(emptyLi);
    return;
  }

  const currentMonth = getCurrentMonthKey();
  const paidBillIds = new Set(
    expenses
      .filter((e) => e.recurringId && e.date.startsWith(currentMonth))
      .map((e) => e.recurringId)
  );

  const sorted = [...bills].sort((a, b) => (a.dueDay || 1) - (b.dueDay || 1));
  const fragment = document.createDocumentFragment();

  for (const bill of sorted) {
    const isPaid = paidBillIds.has(bill.id);
    const cat = CATEGORIES[bill.category] || CATEGORIES.other;
    const pay = PAYMENT_METHODS[bill.paymentMethod] || PAYMENT_METHODS.upi;
    const converted = convertFromINR(bill.amount, currency, rates);

    const li = document.createElement("li");
    li.className = "recurring-item";

    const info = document.createElement("div");
    info.className = "recurring-info";

    const title = document.createElement("div");
    title.className = "recurring-title";
    title.textContent = bill.title;

    const meta = document.createElement("div");
    meta.className = "recurring-meta";
    meta.textContent = `${formatCurrency(converted, currency)} · Day ${bill.dueDay} · ${cat.emoji} ${cat.label} · ${pay.emoji} ${pay.label}`;

    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "recurring-actions";

    if (isPaid) {
      const paidBadge = document.createElement("span");
      paidBadge.className = "paid-badge";
      paidBadge.textContent = "Logged";
      actions.appendChild(paidBadge);
    } else {
      const logBtn = document.createElement("button");
      logBtn.type = "button";
      logBtn.className = "btn btn-sm btn-primary";
      logBtn.dataset.recurringAction = "log";
      logBtn.dataset.id = bill.id;
      logBtn.textContent = "Log Now";
      actions.appendChild(logBtn);
    }

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-sm btn-ghost-danger";
    delBtn.dataset.recurringAction = "remove";
    delBtn.dataset.id = bill.id;
    delBtn.textContent = "×";
    delBtn.ariaLabel = `Remove recurring bill ${bill.title}`;
    actions.appendChild(delBtn);

    li.append(info, actions);
    fragment.appendChild(li);
  }

  dom.recurringList.appendChild(fragment);
}

/**
 * Open the Add Recurring Bill modal.
 */
function openRecurringModal() {
  dom.recurringForm.reset();
  dom.recurringDay.value = "1";
  setFieldError(dom.recurringTitle, "recurring-error-title", "");
  setFieldError(dom.recurringAmount, "recurring-error-amount", "");
  setFieldError(dom.recurringDay, "recurring-error-day", "");
  setFieldError(dom.recurringCategory, "recurring-error-category", "");
  setFieldError(dom.recurringPayment, "recurring-error-payment", "");
  dom.recurringModal.classList.remove("hidden");
  dom.recurringTitle.focus();
}

/**
 * Close the Add Recurring Bill modal.
 */
function closeRecurringModal() {
  dom.recurringModal.classList.add("hidden");
  dom.recurringForm.reset();
}

  // --- app.js ---

/**
 * Central reactive state for the application.
 */
const state = {
  expenses: [],
  recurringBills: [],
  displayCurrency: "INR",
  theme: "aurora",
  monthlyBudgetINR: DEFAULT_MONTHLY_BUDGET_INR,
  backendMode: "remote-demo",
  filters: {
    search: "",
    category: "all",
    payment: "all",
    date: "all",
    month: "all",
    sort: "date-desc",
  },
  ratesApi: {
    status: "loading",
    rates: { INR: 1, USD: 0.0118, EUR: 0.0109, GBP: 0.0092, JPY: 1.88, CAD: 0.0168 },
    date: "Cached",
    source: "local fallback",
    httpStatus: null,
    errorMessage: "",
  },
};

/**
 * Generate a unique ID for a new expense.
 * @returns {string}
 */
function createExpenseId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Persist current user settings to Local Storage.
 */
function persistSettings() {
  saveSettings({
    displayCurrency: state.displayCurrency,
    theme: state.theme,
    monthlyBudgetINR: state.monthlyBudgetINR,
  });
}

/**
 * Re-render all dashboard and list views from current state.
 */
function renderAll() {
  renderKpisAndBudget(
    state.expenses,
    state.displayCurrency,
    state.ratesApi.rates,
    state.monthlyBudgetINR
  );
  renderSpendingInsights(
    state.expenses,
    state.displayCurrency,
    state.ratesApi.rates,
    state.monthlyBudgetINR
  );
  renderCategorySummary(
    state.expenses,
    state.displayCurrency,
    state.ratesApi.rates,
    state.filters.category
  );
  renderTrendAndPayments(state.expenses, state.displayCurrency, state.ratesApi.rates, {
    date: state.filters.date,
    payment: state.filters.payment,
  });
  renderMonthFilterOptions(state.expenses, state.filters.month);
  if (dom.filterMonth.value !== state.filters.month) {
    state.filters.month = dom.filterMonth.value;
  }
  dom.filterCategory.value = state.filters.category;
  dom.filterPayment.value = state.filters.payment;

  const visibleExpenses = filterAndSortExpenses(state.expenses, state.filters);
  renderExpenseList(
    visibleExpenses,
    state.expenses.length,
    state.displayCurrency,
    state.ratesApi.rates
  );
  renderRecurringBills(
    state.recurringBills,
    state.expenses,
    state.displayCurrency,
    state.ratesApi.rates
  );
  renderRatesPanel(state.ratesApi, state.displayCurrency);
}

/**
 * Persist current expenses to Local Storage and refresh UI.
 */
function commitExpenses() {
  saveExpenses(state.expenses);
  renderAll();
}

/**
 * Fetch live exchange rates from the API and update dashboard state.
 */
async function loadLiveRates() {
  state.ratesApi.status = "loading";
  state.ratesApi.errorMessage = "";
  renderRatesPanel(state.ratesApi, state.displayCurrency);

  try {
    const result = await fetchExchangeRates();
    state.ratesApi = {
      status: "success",
      rates: result.rates,
      date: result.date,
      source: result.source,
      httpStatus: result.status,
      errorMessage: "",
    };
    saveCachedRates({
      rates: result.rates,
      date: result.date,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    state.ratesApi.status = "error";
    state.ratesApi.httpStatus = err?.status || null;
    state.ratesApi.errorMessage = err?.message || "Failed to fetch live currency rates.";
  }

  renderAll();
}

/**
 * Detect whether local Node REST server is available; if so, hydrate from server if empty.
 */
async function initBackendConnection() {
  state.backendMode = await detectBackendMode();
  const modeLabel = state.backendMode === "local" ? "Local Node REST API" : "Remote Demo REST API";
  updateApiSyncPanel(modeLabel, null);

  if (state.backendMode === "local" && state.expenses.length === 0) {
    try {
      setSyncStatus("loading", "Syncing from /api/expenses...");
      const res = await fetchRemoteExpenses("local");
      if (res.expenses.length > 0) {
        state.expenses = res.expenses;
        commitExpenses();
      }
      setSyncStatus("success", `Synced (${res.status} OK)`);
      updateApiSyncPanel(modeLabel, `GET ${res.endpoint} → HTTP ${res.status} (${res.expenses.length} items)`);
    } catch (err) {
      setSyncStatus("error", `API Error (${err?.status || "Network"})`);
    }
  }
}

/**
 * Attach live field validation to a form's inputs.
 * @param {Array<{ el: HTMLElement, field: string, errorId: string }>} bindings
 */
function attachLiveValidation(bindings) {
  for (const { el, field, errorId } of bindings) {
    const runCheck = () => {
      const check = validateField(field, el.value);
      setFieldError(el, errorId, check.error);
    };

    el.addEventListener("blur", runCheck);
    el.addEventListener("input", () => {
      if (el.classList.contains("is-invalid")) {
        runCheck();
      }
    });
    if (el.tagName === "SELECT") {
      el.addEventListener("change", runCheck);
    }
  }
}

/**
 * Handle Add Expense form submission.
 * @param {SubmitEvent} event
 */
async function handleAddExpense(event) {
  event.preventDefault();

  const rawInput = {
    title: dom.expenseTitle.value,
    amount: dom.expenseAmount.value,
    category: dom.expenseCategory.value,
    paymentMethod: dom.expensePayment.value,
    date: dom.expenseDate.value,
    notes: dom.expenseNotes.value,
  };

  const validation = validateExpenseForm(rawInput);
  setFieldError(dom.expenseTitle, "error-title", validation.errors.title);
  setFieldError(dom.expenseAmount, "error-amount", validation.errors.amount);
  setFieldError(dom.expenseCategory, "error-category", validation.errors.category);
  setFieldError(dom.expensePayment, "error-payment", validation.errors.paymentMethod);
  setFieldError(dom.expenseDate, "error-date", validation.errors.date);
  setFieldError(dom.expenseNotes, "error-notes", validation.errors.notes);

  if (!validation.valid) {
    showToast("Please fix the highlighted form errors.", "error");
    return;
  }

  const now = new Date().toISOString();
  const newExpense = {
    id: createExpenseId(),
    ...validation.sanitized,
    createdAt: now,
    updatedAt: now,
    remoteId: null,
  };

  state.expenses.unshift(newExpense);
  commitExpenses();

  dom.expenseForm.reset();
  dom.expenseDate.value = getTodayISO();
  dom.expensePayment.value = "upi";
  clearFormErrors("add");
  showToast(`Added "${newExpense.title}"`, "success");

  dom.btnSubmitExpense.disabled = true;
  setSyncStatus("loading", "Sending POST request...");
  try {
    const syncRes = await syncCreateExpense(state.backendMode, newExpense);
    if (syncRes.data && syncRes.data.id) {
      newExpense.remoteId = syncRes.data.id;
      saveExpenses(state.expenses);
    }
    setSyncStatus("success", `Synced POST (${syncRes.status})`);
    updateApiSyncPanel(null, `POST ${syncRes.endpoint} → HTTP ${syncRes.status} Created`);
  } catch (err) {
    setSyncStatus("error", `Sync Failed (${err?.status || "Offline"})`);
    updateApiSyncPanel(null, `POST failed (${err?.status || 0}): saved safely in Local Storage.`);
  } finally {
    dom.btnSubmitExpense.disabled = false;
  }
}

/**
 * Handle Edit Expense form submission inside the modal.
 * @param {SubmitEvent} event
 */
async function handleEditExpense(event) {
  event.preventDefault();

  const id = dom.editId.value;
  const targetIndex = state.expenses.findIndex((item) => item.id === id);
  if (targetIndex === -1) {
    closeEditModal();
    showToast("Expense not found.", "error");
    return;
  }

  const rawInput = {
    title: dom.editTitle.value,
    amount: dom.editAmount.value,
    category: dom.editCategory.value,
    paymentMethod: dom.editPayment.value,
    date: dom.editDate.value,
    notes: dom.editNotes.value,
  };

  const validation = validateExpenseForm(rawInput);
  setFieldError(dom.editTitle, "edit-error-title", validation.errors.title);
  setFieldError(dom.editAmount, "edit-error-amount", validation.errors.amount);
  setFieldError(dom.editCategory, "edit-error-category", validation.errors.category);
  setFieldError(dom.editPayment, "edit-error-payment", validation.errors.paymentMethod);
  setFieldError(dom.editDate, "edit-error-date", validation.errors.date);
  setFieldError(dom.editNotes, "edit-error-notes", validation.errors.notes);

  if (!validation.valid) {
    showToast("Please fix the highlighted fields.", "error");
    return;
  }

  const existing = state.expenses[targetIndex];
  const updated = {
    ...existing,
    ...validation.sanitized,
    updatedAt: new Date().toISOString(),
  };

  state.expenses[targetIndex] = updated;
  commitExpenses();
  closeEditModal();
  showToast(`Updated "${updated.title}"`, "success");

  setSyncStatus("loading", "Sending PUT request...");
  try {
    const syncRes = await syncUpdateExpense(state.backendMode, updated);
    setSyncStatus("success", `Synced PUT (${syncRes.status})`);
    updateApiSyncPanel(null, `PUT ${syncRes.endpoint} → HTTP ${syncRes.status} OK`);
  } catch (err) {
    setSyncStatus("error", `PUT Failed (${err?.status || "Offline"})`);
    updateApiSyncPanel(null, `PUT failed (${err?.status || 0}): changes kept in Local Storage.`);
  }
}

/**
 * Delete an expense by ID with a 5-second Undo window before syncing HTTP DELETE.
 * @param {string} expenseId
 */
function deleteExpenseById(expenseId) {
  const index = state.expenses.findIndex((item) => item.id === expenseId);
  if (index === -1) return;
  const target = state.expenses[index];

  state.expenses.splice(index, 1);
  commitExpenses();

  let undone = false;
  const pendingTimer = setTimeout(async () => {
    if (undone) return;
    setSyncStatus("loading", "Sending DELETE request...");
    try {
      const syncRes = await syncDeleteExpense(state.backendMode, target);
      setSyncStatus("success", `Synced DELETE (${syncRes.status})`);
      updateApiSyncPanel(null, `DELETE ${syncRes.endpoint} → HTTP ${syncRes.status}`);
    } catch (err) {
      setSyncStatus("error", `DELETE Failed (${err?.status || "Offline"})`);
      updateApiSyncPanel(null, `DELETE failed (${err?.status || 0}): removed from Local Storage.`);
    }
  }, 5000);

  showUndoToast(`Deleted "${target.title}"`, () => {
    undone = true;
    clearTimeout(pendingTimer);
    const insertAt = Math.min(index, state.expenses.length);
    state.expenses.splice(insertAt, 0, target);
    commitExpenses();
    showToast(`Restored "${target.title}"`, "success");
  }, 5000);
}

/**
 * Fetch sample expenses from the API via HTTP GET and merge them in.
 */
async function handleImportFromApi() {
  dom.btnImportApi.disabled = true;
  dom.btnImportApi.textContent = "Fetching (GET)...";
  setSyncStatus("loading", "Fetching sample data...");

  try {
    const result = await fetchRemoteExpenses(state.backendMode, { seed: true });
    if (result.expenses.length === 0) {
      showToast("API returned 0 expenses.", "info");
    } else {
      const existingIds = new Set(state.expenses.map((e) => e.id));
      const newItems = result.expenses.filter((e) => !existingIds.has(e.id));
      state.expenses = [...newItems, ...state.expenses];
      commitExpenses();
      showToast(`Imported ${newItems.length} expenses via HTTP GET (${result.status}).`, "success");
    }
    setSyncStatus("success", `GET ${result.status} OK`);
    updateApiSyncPanel(null, `GET ${result.endpoint} → HTTP ${result.status} (${result.expenses.length} fetched)`);
  } catch (err) {
    setSyncStatus("error", `GET Failed (${err?.status || "Error"})`);
    updateApiSyncPanel(null, `GET error (${err?.status || 0}): ${err?.message || "Request failed."}`);
    showToast(err?.message || "Failed to fetch sample data from API.", "error");
  } finally {
    dom.btnImportApi.disabled = false;
    dom.btnImportApi.textContent = "Fetch Sample Data (GET)";
  }
}

/**
 * Export currently filtered expenses as a downloadable CSV file.
 */
function handleExportCsv() {
  const visible = filterAndSortExpenses(state.expenses, state.filters);
  if (visible.length === 0) {
    showToast("No expenses to export.", "info");
    return;
  }

  const csvContent = buildExpensesCsv(visible);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `spendwise-expenses-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${visible.length} expenses to CSV.`, "success");
}

/**
 * Export full expenses + recurring bills + settings as a JSON backup file.
 */
function handleExportJson() {
  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    monthlyBudgetINR: state.monthlyBudgetINR,
    recurringBills: state.recurringBills,
    expenses: state.expenses,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `spendwise-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("JSON backup downloaded.", "success");
}

/**
 * Restore expenses and recurring bills from a selected JSON backup file.
 * @param {Event} event
 */
async function handleImportJsonFile(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const rawExpenses = Array.isArray(parsed) ? parsed : parsed?.expenses;
    const restored = sanitizeExpenseList(rawExpenses);

    if (restored.length === 0 && (!Array.isArray(parsed?.recurringBills) || parsed.recurringBills.length === 0)) {
      showToast("Backup file contained no valid expenses.", "error");
      return;
    }

    const existingIds = new Set(state.expenses.map((e) => e.id));
    const mergedExpenses = [...restored.filter((e) => !existingIds.has(e.id)), ...state.expenses];
    state.expenses = mergedExpenses;

    if (Array.isArray(parsed?.recurringBills)) {
      const existingBillIds = new Set(state.recurringBills.map((b) => b.id));
      const newBills = parsed.recurringBills.filter(
        (b) => b && typeof b.id === "string" && !existingBillIds.has(b.id)
      );
      state.recurringBills = [...state.recurringBills, ...newBills];
      saveRecurringBills(state.recurringBills);
    }

    if (Number.isFinite(Number(parsed?.monthlyBudgetINR)) && Number(parsed.monthlyBudgetINR) >= 100) {
      state.monthlyBudgetINR = Math.round(Number(parsed.monthlyBudgetINR));
      persistSettings();
    }

    commitExpenses();
    showToast(`Restored ${restored.length} expenses from JSON backup.`, "success");
  } catch {
    showToast("Invalid JSON backup file.", "error");
  }
}

/**
 * Log a recurring bill as today's expense and sync via HTTP POST.
 * @param {string} billId
 */
async function logRecurringBill(billId) {
  const bill = state.recurringBills.find((b) => b.id === billId);
  if (!bill) return;

  const now = new Date().toISOString();
  const expense = {
    id: createExpenseId(),
    title: bill.title,
    amount: bill.amount,
    category: bill.category,
    paymentMethod: bill.paymentMethod || "upi",
    date: getTodayISO(),
    notes: `Recurring bill (Day ${bill.dueDay})`,
    recurringId: bill.id,
    createdAt: now,
    updatedAt: now,
    remoteId: null,
  };

  state.expenses.unshift(expense);
  commitExpenses();
  showToast(`Logged recurring bill "${bill.title}"`, "success");

  try {
    const syncRes = await syncCreateExpense(state.backendMode, expense);
    if (syncRes.data && syncRes.data.id) {
      expense.remoteId = syncRes.data.id;
      saveExpenses(state.expenses);
    }
    setSyncStatus("success", `Synced POST (${syncRes.status})`);
    updateApiSyncPanel(null, `POST ${syncRes.endpoint} → HTTP ${syncRes.status} (Recurring)`);
  } catch (err) {
    setSyncStatus("error", `Sync Failed (${err?.status || "Offline"})`);
  }
}

/**
 * Wire up all DOM event listeners.
 */
function bindEvents() {
  attachLiveValidation([
    { el: dom.expenseTitle, field: "title", errorId: "error-title" },
    { el: dom.expenseAmount, field: "amount", errorId: "error-amount" },
    { el: dom.expenseCategory, field: "category", errorId: "error-category" },
    { el: dom.expensePayment, field: "paymentMethod", errorId: "error-payment" },
    { el: dom.expenseDate, field: "date", errorId: "error-date" },
    { el: dom.expenseNotes, field: "notes", errorId: "error-notes" },
    { el: dom.editTitle, field: "title", errorId: "edit-error-title" },
    { el: dom.editAmount, field: "amount", errorId: "edit-error-amount" },
    { el: dom.editCategory, field: "category", errorId: "edit-error-category" },
    { el: dom.editPayment, field: "paymentMethod", errorId: "edit-error-payment" },
    { el: dom.editDate, field: "date", errorId: "edit-error-date" },
    { el: dom.editNotes, field: "notes", errorId: "edit-error-notes" },
  ]);

  // Quick-fill preset chips
  dom.quickPresets.addEventListener("click", (event) => {
    const chip = event.target.closest("button.preset-chip");
    if (!chip) return;
    dom.expenseTitle.value = chip.dataset.title || "";
    dom.expenseAmount.value = chip.dataset.amount || "";
    dom.expenseCategory.value = chip.dataset.category || "";
    dom.expensePayment.value = chip.dataset.payment || "upi";
    dom.expenseDate.value = getTodayISO();
    clearFormErrors("add");
    dom.expenseAmount.focus();
  });

  dom.expenseForm.addEventListener("submit", handleAddExpense);
  dom.btnResetForm.addEventListener("click", () => {
    setTimeout(() => {
      dom.expenseDate.value = getTodayISO();
      dom.expensePayment.value = "upi";
      clearFormErrors("add");
    }, 0);
  });

  dom.editForm.addEventListener("submit", handleEditExpense);
  dom.btnCloseEditModal.addEventListener("click", closeEditModal);
  dom.btnCancelEdit.addEventListener("click", closeEditModal);
  dom.editModal.addEventListener("click", (event) => {
    if (event.target === dom.editModal) closeEditModal();
  });

  // Monthly budget modal
  dom.btnEditBudget.addEventListener("click", () => openBudgetModal(state.monthlyBudgetINR));
  dom.btnCloseBudgetModal.addEventListener("click", closeBudgetModal);
  dom.btnCancelBudget.addEventListener("click", closeBudgetModal);
  dom.budgetModal.addEventListener("click", (event) => {
    if (event.target === dom.budgetModal) closeBudgetModal();
  });
  dom.budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const check = validateBudgetAmount(dom.budgetInput.value);
    setFieldError(dom.budgetInput, "error-budget", check.error);
    if (!check.valid) return;

    state.monthlyBudgetINR = check.value;
    persistSettings();
    closeBudgetModal();
    renderAll();
    showToast(`Monthly budget set to ₹${check.value.toLocaleString("en-IN")}.`, "success");
  });

  // Event delegation for Edit and Delete buttons in the expense list
  dom.expenseListContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    const expense = state.expenses.find((item) => item.id === id);
    if (!expense) return;

    if (action === "edit") {
      openEditModal(expense);
    } else if (action === "delete") {
      openConfirmModal(`Delete "${expense.title}"? This action cannot be undone.`, () => {
        deleteExpenseById(id);
      });
    }
  });

  // Interactive category breakdown click & keyboard filter
  const toggleCategoryFilter = (categoryId) => {
    state.filters.category = state.filters.category === categoryId ? "all" : categoryId;
    renderAll();
  };

  dom.categoryBreakdownList.addEventListener("click", (event) => {
    const row = event.target.closest("li[data-category]");
    if (!row) return;
    toggleCategoryFilter(row.dataset.category);
  });

  dom.categoryBreakdownList.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = event.target.closest("li[data-category]");
    if (!row) return;
    event.preventDefault();
    toggleCategoryFilter(row.dataset.category);
  });

  dom.donutContainer.addEventListener("click", (event) => {
    const slice = event.target.closest("circle[data-category]");
    if (!slice) return;
    toggleCategoryFilter(slice.dataset.category);
  });

  dom.btnResetCategoryFilter.addEventListener("click", () => {
    state.filters.category = "all";
    renderAll();
  });

  // Interactive 7-day trend bar click -> filter by day
  dom.trendChartContainer.addEventListener("click", (event) => {
    const col = event.target.closest("button[data-date]");
    if (!col) return;
    const clickedDate = col.dataset.date;
    state.filters.date = state.filters.date === clickedDate ? "all" : clickedDate;
    renderAll();
  });

  dom.btnResetDayFilter.addEventListener("click", () => {
    state.filters.date = "all";
    renderAll();
  });

  // Interactive payment mode pills -> filter by payment mode
  dom.paymentSummaryPills.addEventListener("click", (event) => {
    const pill = event.target.closest("button[data-payment]");
    if (!pill) return;
    const clickedPay = pill.dataset.payment;
    state.filters.payment = state.filters.payment === clickedPay ? "all" : clickedPay;
    renderAll();
  });

  // Search, category, payment, month, sort filters
  dom.filterSearch.addEventListener("input", (event) => {
    state.filters.search = event.target.value;
    renderAll();
  });

  dom.filterCategory.addEventListener("change", (event) => {
    state.filters.category = event.target.value;
    renderAll();
  });

  dom.filterPayment.addEventListener("change", (event) => {
    state.filters.payment = event.target.value;
    renderAll();
  });

  dom.filterMonth.addEventListener("change", (event) => {
    state.filters.month = event.target.value;
    renderAll();
  });

  dom.filterSort.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    renderAll();
  });

  dom.btnResetAllFilters.addEventListener("click", () => {
    state.filters.search = "";
    state.filters.category = "all";
    state.filters.payment = "all";
    state.filters.date = "all";
    state.filters.month = "all";
    state.filters.sort = "date-desc";
    dom.filterSearch.value = "";
    dom.filterCategory.value = "all";
    dom.filterPayment.value = "all";
    dom.filterMonth.value = "all";
    dom.filterSort.value = "date-desc";
    renderAll();
  });

  // Theme & display currency selectors
  dom.themeSelector.addEventListener("change", (event) => {
    state.theme = event.target.value;
    document.documentElement.setAttribute("data-theme", state.theme);
    persistSettings();
  });

  dom.displayCurrency.addEventListener("change", (event) => {
    state.displayCurrency = event.target.value;
    persistSettings();
    renderAll();
  });

  // API, Export & Backup buttons
  dom.btnRefreshRates.addEventListener("click", loadLiveRates);
  dom.btnRetryRates.addEventListener("click", loadLiveRates);
  dom.btnImportApi.addEventListener("click", handleImportFromApi);
  dom.btnExportCsv.addEventListener("click", handleExportCsv);
  dom.btnExportJson.addEventListener("click", handleExportJson);
  dom.btnImportJson.addEventListener("click", () => dom.importJsonInput.click());
  dom.importJsonInput.addEventListener("change", handleImportJsonFile);

  // Recurring Bills modal & list actions
  dom.btnOpenRecurring.addEventListener("click", openRecurringModal);
  dom.btnCloseRecurringModal.addEventListener("click", closeRecurringModal);
  dom.btnCancelRecurring.addEventListener("click", closeRecurringModal);
  dom.recurringModal.addEventListener("click", (event) => {
    if (event.target === dom.recurringModal) closeRecurringModal();
  });
  dom.recurringForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const check = validateRecurringForm({
      title: dom.recurringTitle.value,
      amount: dom.recurringAmount.value,
      dueDay: dom.recurringDay.value,
      category: dom.recurringCategory.value,
      paymentMethod: dom.recurringPayment.value,
    });
    setFieldError(dom.recurringTitle, "recurring-error-title", check.errors.title);
    setFieldError(dom.recurringAmount, "recurring-error-amount", check.errors.amount);
    setFieldError(dom.recurringDay, "recurring-error-day", check.errors.dueDay);
    setFieldError(dom.recurringCategory, "recurring-error-category", check.errors.category);
    setFieldError(dom.recurringPayment, "recurring-error-payment", check.errors.paymentMethod);

    if (!check.valid) return;

    state.recurringBills.push({
      id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...check.sanitized,
    });
    saveRecurringBills(state.recurringBills);
    closeRecurringModal();
    renderAll();
    showToast(`Saved recurring bill "${check.sanitized.title}".`, "success");
  });

  dom.recurringList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-recurring-action]");
    if (!btn) return;
    const { recurringAction, id } = btn.dataset;
    if (recurringAction === "log") {
      logRecurringBill(id);
    } else if (recurringAction === "remove") {
      state.recurringBills = state.recurringBills.filter((b) => b.id !== id);
      saveRecurringBills(state.recurringBills);
      renderAll();
      showToast("Recurring bill removed.", "info");
    }
  });

  // Clear all expenses
  dom.btnClearAll.addEventListener("click", () => {
    if (state.expenses.length === 0) {
      showToast("There are no expenses to clear.", "info");
      return;
    }
    openConfirmModal(
      `Clear all ${state.expenses.length} expenses from Local Storage?`,
      async () => {
        state.expenses = [];
        clearStoredExpenses();
        state.filters.category = "all";
        state.filters.payment = "all";
        state.filters.date = "all";
        state.filters.month = "all";
        renderAll();
        try {
          const res = await syncClearExpenses(state.backendMode);
          if (state.backendMode === "local") {
            updateApiSyncPanel(null, `DELETE ${res.endpoint} → HTTP ${res.status}`);
          }
        } catch {
          // Local storage already cleared
        }
        showToast("All expenses cleared.", "info");
      }
    );
  });

  // Keyboard shortcuts: Escape closes modals, "/" focuses search, "n" focuses Add Expense
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!dom.editModal.classList.contains("hidden")) closeEditModal();
      if (!dom.budgetModal.classList.contains("hidden")) closeBudgetModal();
      if (!dom.recurringModal.classList.contains("hidden")) closeRecurringModal();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
      return;
    }

    if (event.key === "/") {
      event.preventDefault();
      dom.filterSearch.focus();
    } else if (event.key === "n" || event.key === "N") {
      event.preventDefault();
      dom.expenseTitle.focus();
    }
  });
}

/**
 * Initialize application state, render UI, and kick off async API requests.
 */
function bootstrap() {
  state.expenses = loadExpenses();
  state.recurringBills = loadRecurringBills();
  const settings = loadSettings();
  state.displayCurrency = settings.displayCurrency;
  state.theme = settings.theme;
  state.monthlyBudgetINR = settings.monthlyBudgetINR;

  document.documentElement.setAttribute("data-theme", state.theme);
  dom.themeSelector.value = state.theme;
  dom.displayCurrency.value = state.displayCurrency;
  dom.expenseDate.value = getTodayISO();
  dom.expensePayment.value = "upi";

  const cachedRates = loadCachedRates();
  if (cachedRates) {
    state.ratesApi.rates = cachedRates.rates;
    state.ratesApi.date = cachedRates.date;
  }

  bindEvents();
  renderAll();

  loadLiveRates();
  initBackendConnection();
}

bootstrap();

})();
