import {
  detectBackendMode,
  fetchExchangeRates,
  fetchRemoteExpenses,
  syncClearExpenses,
  syncCreateExpense,
  syncDeleteExpense,
  syncUpdateExpense,
} from "./api.js";
import { buildExpensesCsv, filterAndSortExpenses } from "./analytics.js";
import { DEFAULT_MONTHLY_BUDGET_INR } from "./config.js";
import {
  clearStoredExpenses,
  loadCachedRates,
  loadExpenses,
  loadRecurringBills,
  loadSettings,
  sanitizeExpenseList,
  saveCachedRates,
  saveExpenses,
  saveRecurringBills,
  saveSettings,
} from "./storage.js";
import {
  clearFormErrors,
  closeBudgetModal,
  closeEditModal,
  closeRecurringModal,
  dom,
  openBudgetModal,
  openConfirmModal,
  openEditModal,
  openRecurringModal,
  renderCategorySummary,
  renderExpenseList,
  renderKpisAndBudget,
  renderMonthFilterOptions,
  renderRatesPanel,
  renderRecurringBills,
  renderSpendingInsights,
  renderTrendAndPayments,
  setFieldError,
  setSyncStatus,
  showToast,
  showUndoToast,
  updateApiSyncPanel,
} from "./ui.js";
import {
  getTodayISO,
  validateBudgetAmount,
  validateExpenseForm,
  validateField,
  validateRecurringForm,
} from "./validation.js";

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
