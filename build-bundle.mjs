import fs from "node:fs";
import path from "node:path";

const jsDir = path.join(process.cwd(), "js");
const order = [
  "config.js",
  "validation.js",
  "storage.js",
  "analytics.js",
  "api.js",
  "ui.js",
  "app.js",
];

const parts = [
  "// Auto-generated non-module fallback bundle for file:// protocol usage.",
  "(function () {",
  '  "use strict";',
];

for (const file of order) {
  let content = fs.readFileSync(path.join(jsDir, file), "utf8");
  // Strip ES module import blocks (single-line and multi-line)
  content = content.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*\r?\n?/gm, "");
  // Strip export modifiers
  content = content.replace(/^export\s+(?=(async\s+)?function|const|let|var|class)/gm, "");
  parts.push(`  // --- ${file} ---`);
  parts.push(content.trim());
}

parts.push("})();\n");

fs.writeFileSync(path.join(jsDir, "app.bundle.js"), parts.join("\n\n"), "utf8");
console.log("Built js/app.bundle.js successfully.");
