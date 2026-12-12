import { CATEGORIES, PAYMENT_METHODS, VALIDATION_RULES } from "./config.js";

/**
 * Return today's date formatted as YYYY-MM-DD in local time.
 * @returns {string}
 */
export function getTodayISO() {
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
export function validateTitle(rawTitle) {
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
export function validateAmount(rawAmount) {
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
export function validateCategory(rawCategory) {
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
export function validateDate(rawDate) {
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
export function validatePaymentMethod(rawMethod) {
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
export function validateBudgetAmount(rawBudget) {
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
export function validateNotes(rawNotes) {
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
export function validateField(fieldName, rawValue) {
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
export function validateExpenseForm(input) {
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
export function validateDueDay(rawDay) {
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
export function validateRecurringForm(input) {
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
