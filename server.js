const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const DATA_FILE = path.join(DATA_DIR, "expenses.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const VALID_CATEGORIES = new Set([
  "food",
  "transport",
  "housing",
  "shopping",
  "entertainment",
  "health",
  "travel",
  "other",
]);

const VALID_PAYMENT_METHODS = new Set(["upi", "cash", "card", "netbanking"]);

function readPersistedExpenses() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePersistedExpenses(expenses) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), "utf8");
}

function buildSampleExpenses() {
  const today = new Date();
  const isoOffset = (daysAgo) => {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  return [
    {
      id: `srv-${Date.now()}-1`,
      title: "Fresh Market & Kirana",
      amount: 1450.0,
      category: "food",
      paymentMethod: "upi",
      date: isoOffset(0),
      notes: "Imported via local REST API (GET)",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `srv-${Date.now()}-2`,
      title: "Metro & Cab Commute",
      amount: 480.0,
      category: "transport",
      paymentMethod: "upi",
      date: isoOffset(2),
      notes: "Metro card recharge",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `srv-${Date.now()}-3`,
      title: "Fiber Broadband & Power",
      amount: 2350.0,
      category: "housing",
      paymentMethod: "netbanking",
      date: isoOffset(4),
      notes: "Monthly utility bill",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `srv-${Date.now()}-4`,
      title: "Running Shoes",
      amount: 2999.0,
      category: "health",
      paymentMethod: "card",
      date: isoOffset(6),
      notes: "Sports store",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `srv-${Date.now()}-5`,
      title: "Movie Tickets & Snacks",
      amount: 680.0,
      category: "entertainment",
      paymentMethod: "cash",
      date: isoOffset(8),
      notes: "Weekend multiplex",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

function sendJson(res, statusCode, payload) {
  const body = statusCode === 204 ? "" : JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function validateServerPayload(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const amount = Number(body.amount);
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (title.length < 2 || title.length > 60) {
    return { error: "Title must be between 2 and 60 characters." };
  }
  if (!Number.isFinite(amount) || amount < 0.01 || amount > 10000000) {
    return { error: "Amount must be between 0.01 and 10,000,000." };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { error: "Invalid category." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { error: "Date must be YYYY-MM-DD." };
  }

  const paymentMethod =
    typeof body.paymentMethod === "string" && VALID_PAYMENT_METHODS.has(body.paymentMethod.trim())
      ? body.paymentMethod.trim()
      : "upi";

  return {
    data: {
      id: typeof body.id === "string" && body.id.trim() ? body.id.trim() : `srv-${Date.now()}`,
      title,
      amount: Math.round(amount * 100) / 100,
      category,
      paymentMethod,
      date,
      notes: notes.slice(0, 160),
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
  }

  if (pathname === "/api/rates" && req.method === "GET") {
    try {
      let upstream;
      try {
        upstream = await fetch("https://api.frankfurter.app/latest?from=INR", {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(8000),
        });
        if (!upstream.ok) throw new Error(`Frankfurter returned HTTP ${upstream.status}`);
      } catch {
        upstream = await fetch("https://open.er-api.com/v6/latest/INR", {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(8000),
        });
        if (!upstream.ok) throw new Error(`Exchange API returned HTTP ${upstream.status}`);
      }

      const data = await upstream.json();
      const rates = data.rates && typeof data.rates === "object" ? data.rates : null;
      if (!rates) throw new Error("Exchange API returned malformed rates.");

      return sendJson(res, 200, {
        rates,
        date: data.date || data.time_last_update_utc?.slice(0, 16) || new Date().toISOString().slice(0, 10),
        source: data.date ? "api.frankfurter.app" : "open.er-api.com",
      });
    } catch (err) {
      return sendJson(res, 502, { error: err.message || "Unable to fetch live currency rates." });
    }
  }

  if (pathname === "/api/expenses") {
    if (req.method === "GET") {
      let expenses = readPersistedExpenses();
      if (urlObj.searchParams.get("seed") === "1" && expenses.length === 0) {
        expenses = buildSampleExpenses();
        writePersistedExpenses(expenses);
      } else if (urlObj.searchParams.get("seed") === "1") {
        // Return fresh sample entries if user explicitly requested sample import
        const samples = buildSampleExpenses();
        return sendJson(res, 200, { expenses: samples });
      }
      return sendJson(res, 200, { expenses });
    }

    if (req.method === "POST") {
      try {
        const body = await readJsonBody(req);
        const check = validateServerPayload(body);
        if (check.error) {
          return sendJson(res, 400, { error: check.error });
        }
        const expenses = readPersistedExpenses();
        expenses.unshift(check.data);
        writePersistedExpenses(expenses);
        return sendJson(res, 201, { id: check.data.id, expense: check.data });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "DELETE") {
      writePersistedExpenses([]);
      return sendJson(res, 204, null);
    }

    return sendJson(res, 405, { error: "Method Not Allowed" });
  }

  if (pathname.startsWith("/api/expenses/")) {
    const id = decodeURIComponent(pathname.slice("/api/expenses/".length));
    const expenses = readPersistedExpenses();
    const index = expenses.findIndex((item) => item.id === id);

    if (req.method === "PUT") {
      try {
        const body = await readJsonBody(req);
        const check = validateServerPayload({ ...body, id });
        if (check.error) {
          return sendJson(res, 400, { error: check.error });
        }
        if (index === -1) {
          expenses.unshift(check.data);
        } else {
          expenses[index] = check.data;
        }
        writePersistedExpenses(expenses);
        return sendJson(res, 200, { expense: check.data });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "DELETE") {
      if (index === -1) {
        return sendJson(res, 404, { error: "Expense not found." });
      }
      expenses.splice(index, 1);
      writePersistedExpenses(expenses);
      return sendJson(res, 204, null);
    }

    return sendJson(res, 405, { error: "Method Not Allowed" });
  }

  return sendJson(res, 404, { error: "API route not found." });
}

function serveStatic(req, res, urlObj) {
  let relPath = decodeURIComponent(urlObj.pathname);
  if (relPath === "/") relPath = "/index.html";

  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(safePath, (err, content) => {
    if (err) {
      res.writeHead(err.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain" });
      res.end(err.code === "ENOENT" ? "Not Found" : "Internal Server Error");
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (urlObj.pathname.startsWith("/api/")) {
    handleApi(req, res, urlObj);
    return;
  }
  serveStatic(req, res, urlObj);
});

server.listen(PORT, () => {
  console.log(`SpendWise server running at http://localhost:${PORT}`);
});
