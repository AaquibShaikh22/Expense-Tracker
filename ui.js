import { BASE_CURRENCY, CATEGORIES, CURRENCIES, DISPLAY_RATE_CODES, PAYMENT_METHODS } from "./config.js";
import {
  calculateCategoryBreakdown,
  calculateDashboardTotals,
  calculateLast7DaysTrend,
  calculatePaymentBreakdown,
  calculateSpendingInsights,
  convertFromINR,
  extractAvailableMonths,
  formatCompactCurrency,
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getCurrentMonthKey,
} from "./analytics.js";

/**
 * Cache DOM element references once on module load.
 */
export const dom = {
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
export function setFieldError(inputEl, errorElId, message) {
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
export function clearFormErrors(formType) {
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
export function showToast(message, variant = "info") {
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
export function showUndoToast(message, onUndo, durationMs = 5000) {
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
export function setSyncStatus(status, text) {
  dom.syncStatusPill.className = `status-pill status-${status}`;
  dom.syncStatusText.textContent = text;
}

/**
 * Update the REST API log description in the API dashboard panel.
 * @param {string|null} modeLabel
 * @param {string|null} logText
 */
export function updateApiSyncPanel(modeLabel, logText) {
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
export function renderKpisAndBudget(expenses, currency, rates, monthlyBudgetINR) {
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
export function renderSpendingInsights(expenses, currency, rates, monthlyBudgetINR) {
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
export function renderCategorySummary(expenses, currency, rates, activeCategoryFilter) {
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
export function renderTrendAndPayments(expenses, currency, rates, activeFilters = { date: "all", payment: "all" }) {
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
export function renderRatesPanel(apiState, selectedCurrency) {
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
export function renderMonthFilterOptions(expenses, currentMonthFilter) {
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
export function renderExpenseList(visibleExpenses, totalCount, currency, rates) {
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
export function openEditModal(expense) {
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
export function closeEditModal() {
  dom.editModal.classList.add("hidden");
  dom.editForm.reset();
  clearFormErrors("edit");
}

/**
 * Open the Monthly Budget modal with current budget value.
 * @param {number} currentBudgetINR
 */
export function openBudgetModal(currentBudgetINR) {
  setFieldError(dom.budgetInput, "error-budget", "");
  dom.budgetInput.value = String(currentBudgetINR);
  dom.budgetModal.classList.remove("hidden");
  dom.budgetInput.focus();
  dom.budgetInput.select();
}

/**
 * Close the Monthly Budget modal.
 */
export function closeBudgetModal() {
  dom.budgetModal.classList.add("hidden");
  setFieldError(dom.budgetInput, "error-budget", "");
}

/**
 * Open a confirmation modal with a callback invoked upon confirmation.
 * @param {string} message
 * @param {() => void} onConfirmCallback
 */
export function openConfirmModal(message, onConfirmCallback) {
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
export function renderRecurringBills(bills, expenses, currency, rates) {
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
export function openRecurringModal() {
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
export function closeRecurringModal() {
  dom.recurringModal.classList.add("hidden");
  dom.recurringForm.reset();
}
