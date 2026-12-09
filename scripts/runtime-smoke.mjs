/* Runtime smoke test (no browser needed):
   node scripts/runtime-smoke.mjs — from src/
   Exercises the pure logic against the real data/library.json:
   router, index, GPA maths, search, assistant scoring, i18n, alerts. */
import { readFileSync } from "node:fs";
// Minimal browser globals for module top-level code.
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
// navigator exists in Node 24; store.js guards it already.

const { parseHash } = await import("../js/router.js");
const { buildIndex, limitSubjects } = await import("../js/lib/index.js");
const gpa = await import("../js/lib/gpa.js");
const { searchFiles } = await import("../js/views/search.js");
const { findRelated, scoreEntry } = await import("../js/views/ask.js");
const { translate: t } = await import("../js/i18n.js");
const { fileKind, driveViewUrl, driveDownloadUrl } = await import("../js/lib/drive.js");
const { computeAlerts } = await import("../js/lib/alerts.js");
const { readJSON } = await import("../js/store.js");

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } };

// Router: all 11 routes + unknown → home.
check("route home", parseHash("#/").name === "home");
check("route browse", parseHash("#/browse").name === "browse");
check("route folder", parseHash("#/f/abc123").name === "folder" && parseHash("#/f/abc123").id === "abc123");
check("route category", parseHash("#/c/شرح%20ومحاضرات").name === "category");
check("route search", parseHash("#/search/ماث").name === "search" && parseHash("#/search/ماث").q === "ماث");
check("route gpa", parseHash("#/gpa").name === "gpa");
check("route saved", parseHash("#/saved").name === "saved");
check("route alerts", parseHash("#/alerts").name === "alerts");
check("route ask", parseHash("#/ask").name === "ask");
check("route explain", parseHash("#/explain").name === "explain" && parseHash("#/explain").idx === -1);
check("route explain idx", parseHash("#/explain/2").name === "explain" && parseHash("#/explain/2").idx === 2);
check("route about", parseHash("#/about").name === "about");
check("route unknown → home", parseHash("#/nope").name === "home");

// Index over the REAL snapshot.
const data = JSON.parse(readFileSync("../data/library.json", "utf8"));
const tree = limitSubjects(data.tree);
const idx = buildIndex(tree);
check("index subjects", idx.subjects.length === 12);
check("index files (excl. lab)", idx.totalFiles === 784);
check("index + lab entries", idx.files.length === 784 + 11);
check("index categories", idx.categories.size >= 4);
check("index byId", idx.byId.get("1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP")?.node.name === "فيزياء 1");
check("index folder counts", idx.counts.get("1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP") > 0);

// GPA maths (same cases as the Playwright suite).
const rows = gpa.defaults("ar");
check("gpa defaults 8 rows", rows.length === 8);
check("gpa defaults 18h", rows.reduce((s, r) => s + r.credits, 0) === 18);
const one = gpa.compute([{ name: "x", credits: 3, grade: "A" }]);
check("gpa A = 4.00 / 3h", one.gpa === 4 && one.gradedCredits === 3);
const two = gpa.compute([{ name: "x", credits: 3, grade: "A" }, { name: "y", credits: 3, grade: "B" }]);
check("gpa A+B = 3.50 / 6h", two.gpa === 3.5 && two.gradedCredits === 6);
check("gpa cumulative", Math.abs(gpa.cumulative(two, 3, 12).gpa - ((3*12 + 21) / 18)) < 1e-9);
check("gpa required reachable", gpa.required(two, 0, 0, 3.5, 6).gpa === 3.5);
check("gpa required impossible", gpa.required(two, 0, 0, 4, 6).reachable === false);
check("gpa required achieved", gpa.required(gpa.compute([]), 4, 18, 3, 6).achieved === true);

// Search (Arabic-normalized, cap is applied in the view).
const res = searchFiles(idx, "ماث");
check("search ماث finds rows", res.length > 0);
check("search nonsense empty", searchFiles(idx, "zzzqqqxxyy").length === 0);
check("search arabic-normalized (أ/إ)", searchFiles(idx, "إلكترونيات").length === searchFiles(idx, "الكترونيات").length);

// Assistant related-files scoring.
const rel = findRelated(idx, "فين ملخصات الفيزياء؟", 6);
check("related finds physics files", rel.length > 0 && rel.every(e => e.node));
check("related scoring prefers name match", scoreEntry({ node: { name: "ملخص فيزياء 1" }, trail: [{ name: "فيزياء 1" }] }, ["فيزياء"]) >= 10);

// i18n packs complete (same key sets).
const arKeys = Object.keys((await import("../js/i18n.js")).STRINGS.ar);
const enKeys = Object.keys((await import("../js/i18n.js")).STRINGS.en);
check("i18n ar/en same keys", arKeys.length === enKeys.length && arKeys.every(k => enKeys.includes(k)));
check("i18n keys count", arKeys.length >= 120);
check("i18n hero ar", t("ar", "hero_title") === "كل موادك في مكان واحد");
check("i18n hero en", t("en", "hero_title") === "All your course material, one place");

// Drive helpers.
check("drive pdf kind", fileKind("application/pdf", "x.pdf") === "pdf");
check("drive view url", driveViewUrl("abc") === "https://drive.google.com/file/d/abc/view");
check("drive doc export", driveDownloadUrl({ id: "abc", mime: "application/vnd.google-apps.document" }).includes("export?format=docx"));

// Alerts: first visit baselines everything as seen (no new files).
const alerts = computeAlerts({ index: idx, sheet: { announcements: [] } });
check("alerts first visit: no new files", alerts.newFiles.length === 0);
check("alerts reminders empty", alerts.reminders.length === 0);

console.log(`runtime smoke: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
