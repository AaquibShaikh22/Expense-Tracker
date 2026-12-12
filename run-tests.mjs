import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const cwd = process.cwd();
const validationMod = await import(pathToFileURL(path.join(cwd, "js", "validation.js")).href);
const analyticsMod = await import(pathToFileURL(path.join(cwd, "js", "analytics.js")).href);

// 1. Validation tests
const badForm = validationMod.validateExpenseForm({
  title: "A",
  amount: "-5",
  category: "invalid",
  paymentMethod: "crypto",
  date: "2026-02-31",
  notes: "ok",
});
assert.equal(badForm.valid, false);
assert.ok(badForm.errors.title);
assert.ok(badForm.errors.amount);
assert.ok(badForm.errors.category);
assert.ok(badForm.errors.paymentMethod);
assert.ok(badForm.errors.date);

const goodForm = validationMod.validateExpenseForm({
  title: "  Lunch Bowl ",
  amount: "140.50",
  category: "food",
  paymentMethod: "upi",
  date: validationMod.getTodayISO(),
  notes: "Cafe",
});
assert.equal(goodForm.valid, true);
assert.equal(goodForm.sanitized.title, "Lunch Bowl");
assert.equal(goodForm.sanitized.amount, 140.5);
assert.equal(goodForm.sanitized.paymentMethod, "upi");

assert.equal(validationMod.validateBudgetAmount("50").valid, false);
assert.equal(validationMod.validateBudgetAmount("25000").valid, true);
assert.equal(validationMod.validateRecurringForm({
  title: "Wi-Fi",
  amount: "999",
  dueDay: "5",
  category: "housing",
  paymentMethod: "netbanking",
}).valid, true);
assert.equal(validationMod.validateRecurringForm({
  title: "Wi-Fi",
  amount: "999",
  dueDay: "40",
  category: "housing",
  paymentMethod: "netbanking",
}).valid, false);

// 2. Analytics & MoM comparison tests
const now = new Date();
const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 10);
const prevMonthISO = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}-10`;

const sample = [
  { id: "1", title: "Lunch", amount: 200, category: "food", paymentMethod: "upi", date: validationMod.getTodayISO(), createdAt: "2026-01-01T00:00:00Z" },
  { id: "2", title: "Bus", amount: 50, category: "transport", paymentMethod: "cash", date: validationMod.getTodayISO(), createdAt: "2026-01-01T00:00:00Z" },
  { id: "3", title: "Dinner", amount: 500, category: "food", paymentMethod: "card", date: prevMonthISO, createdAt: "2025-01-15T00:00:00Z" },
];

const totals = analyticsMod.calculateDashboardTotals(sample);
assert.equal(totals.totalINR, 750);
assert.equal(totals.monthTotalINR, 250);
assert.equal(totals.prevMonthTotalINR, 500);
assert.equal(totals.monthDeltaINR, -250);
assert.equal(totals.monthDeltaPct, -50);
assert.equal(totals.todayINR, 250);
assert.equal(totals.topCategory.id, "food");
assert.equal(totals.topCategory.totalINR, 700);

const trend = analyticsMod.calculateLast7DaysTrend(sample);
assert.equal(trend.length, 7);
assert.equal(trend[6].isToday, true);
assert.equal(trend[6].totalINR, 250);

const payBreakdown = analyticsMod.calculatePaymentBreakdown(sample);
assert.equal(payBreakdown.length, 3);

const csv = analyticsMod.buildExpensesCsv(sample);
assert.ok(csv.includes("Payment Mode") && csv.includes("UPI"));

const dateFiltered = analyticsMod.filterAndSortExpenses(sample, {
  search: "",
  category: "all",
  payment: "all",
  date: validationMod.getTodayISO(),
  month: "all",
  sort: "date-desc",
});
assert.equal(dateFiltered.length, 2);

console.log("Unit assertions passed.");

// 3. Server & REST API tests
const testPort = "3457";
const dataDir = path.join(cwd, "data");
const dataFile = path.join(dataDir, "expenses.json");
const hadDataFile = fs.existsSync(dataFile);
const originalData = hadDataFile ? fs.readFileSync(dataFile, "utf8") : null;

const serverProc = spawn("node", ["server.js"], {
  cwd,
  env: { ...process.env, PORT: testPort },
  stdio: ["ignore", "pipe", "pipe"],
});

await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("Server startup timed out")), 5000);
  serverProc.stdout.on("data", (chunk) => {
    if (chunk.toString().includes(testPort)) {
      clearTimeout(timer);
      resolve();
    }
  });
  serverProc.stderr.on("data", (chunk) => {
    clearTimeout(timer);
    reject(new Error(chunk.toString()));
  });
});

try {
  const base = `http://127.0.0.1:${testPort}`;

  const htmlRes = await fetch(`${base}/`);
  assert.equal(htmlRes.status, 200);
  assert.ok((await htmlRes.text()).includes("SpendWise"));

  const healthRes = await fetch(`${base}/api/health`);
  assert.equal(healthRes.status, 200);
  assert.equal((await healthRes.json()).ok, true);

  const seedRes = await fetch(`${base}/api/expenses?seed=1`);
  assert.equal(seedRes.status, 200);
  const seedJson = await seedRes.json();
  assert.ok(Array.isArray(seedJson.expenses) && seedJson.expenses.length >= 3);

  const invalidPost = await fetch(`${base}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "X", amount: -10, category: "food", date: "2026-12-12" }),
  });
  assert.equal(invalidPost.status, 400);

  const createRes = await fetch(`${base}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: "test-123",
      title: "Test Coffee",
      amount: 120,
      category: "food",
      paymentMethod: "upi",
      date: "2026-12-12",
      notes: "Filter coffee",
    }),
  });
  assert.equal(createRes.status, 201);

  const putRes = await fetch(`${base}/api/expenses/test-123`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Updated Coffee",
      amount: 150,
      category: "food",
      paymentMethod: "card",
      date: "2026-12-12",
      notes: "Large",
    }),
  });
  assert.equal(putRes.status, 200);
  assert.equal((await putRes.json()).expense.title, "Updated Coffee");

  const delRes = await fetch(`${base}/api/expenses/test-123`, { method: "DELETE" });
  assert.equal(delRes.status, 204);

  const delAgain = await fetch(`${base}/api/expenses/test-123`, { method: "DELETE" });
  assert.equal(delAgain.status, 404);

  const clearRes = await fetch(`${base}/api/expenses`, { method: "DELETE" });
  assert.equal(clearRes.status, 204);

  console.log("Server & REST API assertions passed.");
} finally {
  serverProc.kill();
  if (hadDataFile) {
    fs.writeFileSync(dataFile, originalData, "utf8");
  } else {
    if (fs.existsSync(dataFile)) fs.unlinkSync(dataFile);
    if (fs.existsSync(dataDir) && fs.readdirSync(dataDir).length === 0) fs.rmdirSync(dataDir);
  }
}
