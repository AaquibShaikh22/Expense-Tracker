/**
 * Application constants, category definitions, currency metadata, and API settings.
 */

export const BASE_CURRENCY = "INR";
export const DEFAULT_MONTHLY_BUDGET_INR = 25000;

export const STORAGE_KEYS = {
  expenses: "spendwise_expenses_v1",
  recurring: "spendwise_recurring_v1",
  settings: "spendwise_settings_v3",
  ratesCache: "spendwise_rates_cache_v2",
};

export const PAYMENT_METHODS = {
  upi: { id: "upi", label: "UPI" },
  cash: { id: "cash", label: "Cash" },
  card: { id: "card", label: "Card" },
  netbanking: { id: "netbanking", label: "Net Banking" },
};

export const CATEGORIES = {
  food: { id: "food", label: "Food & Dining", color: "#38bdf8", short: "FD" },
  transport: { id: "transport", label: "Transport", color: "#2dd4bf", short: "TR" },
  housing: { id: "housing", label: "Housing & Utilities", color: "#a78bfa", short: "HU" },
  shopping: { id: "shopping", label: "Shopping", color: "#f472b6", short: "SH" },
  entertainment: { id: "entertainment", label: "Entertainment", color: "#fb923c", short: "EN" },
  health: { id: "health", label: "Health & Fitness", color: "#4ade80", short: "HF" },
  travel: { id: "travel", label: "Travel", color: "#facc15", short: "TV" },
  other: { id: "other", label: "Other", color: "#94a3b8", short: "OT" },
};

export const CURRENCIES = {
  INR: { code: "INR", symbol: "₹", locale: "en-IN", decimals: 2 },
  USD: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
  EUR: { code: "EUR", symbol: "€", locale: "de-DE", decimals: 2 },
  GBP: { code: "GBP", symbol: "£", locale: "en-GB", decimals: 2 },
  JPY: { code: "JPY", symbol: "¥", locale: "ja-JP", decimals: 0 },
  CAD: { code: "CAD", symbol: "C$", locale: "en-CA", decimals: 2 },
};

export const DISPLAY_RATE_CODES = ["USD", "EUR", "GBP", "JPY", "CAD", "INR"];

export const VALIDATION_RULES = {
  titleMinLength: 2,
  titleMaxLength: 60,
  minAmount: 0.01,
  maxAmount: 10000000,
  notesMaxLength: 160,
};

export const API_ENDPOINTS = {
  ratesPrimary: "https://api.frankfurter.app/latest?from=INR",
  ratesFallback: "https://open.er-api.com/v6/latest/INR",
  localRates: "/api/rates",
  localHealth: "/api/health",
  localExpenses: "/api/expenses",
  demoPlaceholder: "https://jsonplaceholder.typicode.com/posts",
};
