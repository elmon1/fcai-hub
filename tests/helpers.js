// Shared helpers for the FCAI Hub (rebuild) Playwright suite.
// The rebuild has an empty API_URL (config.js), so it reads the bundled
// data/library.json snapshot directly — no live API is involved. The
// script.google.com routes below are kept as a safety net only.
//
// Each route renders its own ready marker, so callers pass the selector
// their route renders (home → hero, GPA → .gpa-table, search → title).
async function gotoApp(page, hash = "", readySelector = '[data-testid="hero-title"]') {
  await page.route("**/script.google.com/**", (route) => route.abort());
  await page.route("**/macros/s/**", (route) => route.abort());
  await page.goto("/" + hash, { waitUntil: "domcontentloaded" });
  await page.locator(readySelector).first().waitFor({ timeout: 30000 });
}

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

// Collect uncaught page errors (not console warnings from third parties).
function collectPageErrors(page) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

const { expect } = require("@playwright/test");

module.exports = { gotoApp, expectNoHorizontalOverflow, collectPageErrors };
