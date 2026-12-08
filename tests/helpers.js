// Shared helpers for the FCAI Hub Playwright suite.
const { expect } = require('@playwright/test');
//
// The live site talks to a Google Apps Script API (js/config.js API_URL).
// Tests block that external request so they deterministically exercise the
// repo's own bundled snapshot (data/library.json) — the app falls back to
// it when the API fails (see js/api.js load()). This keeps tests fast,
// offline-safe, and independent of Google's service. The live API itself
// is intentionally NOT tested here.
//
// The hero (.hero__title) exists ONLY on the home route (see homeView() in
// js/app.js): renderMain() shows a skeleton while loading, then renders one
// view per route — GPA renders .gpa-table, search renders .section__title.
// Waiting for the hero on every route timed out on #/gpa and #/search/* in
// CI (8 failures), so each caller passes the selector its own route renders.
async function gotoApp(page, hash = '', readySelector = '.hero__title') {
  // Block the external Apps Script API; the app then uses library.json.
  await page.route('**/script.google.com/**', (route) => route.abort());
  await page.route('**/macros/s/**', (route) => route.abort());
  await page.goto('/' + hash, { waitUntil: 'domcontentloaded' });
  // The view renders only after the library snapshot loads.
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
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

module.exports = { gotoApp, expectNoHorizontalOverflow, collectPageErrors };
