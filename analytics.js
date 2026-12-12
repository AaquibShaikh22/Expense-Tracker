import { BASE_CURRENCY, CATEGORIES, CURRENCIES, PAYMENT_METHODS } from "./config.js";

/**
 * Convert an INR base amount to the selected display currency using live rates.
 * @param {number} inrAmount
 * @param {string} targetCurrency
 * @param {Record<string, number>} rates
 * @returns {number}
 */
export function convertFromINR(inrAmount, targetCurrency, rates) {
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
export function formatCurrency(amount, currencyCode = BASE_CURRENCY) {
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
export function formatCompactCurrency(amount, currencyCode = BASE_CURRENCY) {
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
export function formatDisplayDate(isoDate) {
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
export function formatMonthLabel(monthKey) {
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
export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Compute summary KPI metrics across all expenses (stored in INR), including Month-over-Month comparison.
 * @param {Array<object>} expenses
 */
export function calculateDashboardTotals(expenses) {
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
export function calculateSpendingInsights(expenses, monthlyBudgetINR) {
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
export function calculateCategoryBreakdown(expenses) {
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
export function calculateLast7DaysTrend(expenses) {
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
export function calculatePaymentBreakdown(expenses) {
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
export function extractAvailableMonths(expenses) {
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
export function filterAndSortExpenses(expenses, filters) {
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
export function buildExpensesCsv(expenses) {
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
