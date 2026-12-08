// Shared helpers for the FCAI Hub Playwright suite.
const { expect } = require('@playwright/test');
//
// The live site talks to a Google Apps Script API (js/config.js API_URL).
// Tests block that external request so they deterministically exercise the
// repo's own bundled snapshot (data/library.json) — the app falls back to
// it when the API fails (see js/api.js load()). This keeps tests fast,
// offline-safe, and independent of Google's service. The live API itself
// is intentionally NOT tested here.
async function gotoApp(page, hash = '') {
  // Block the external Apps Script API; the app then uses library.json.
  await page.route('**/script.google.com/**', (route) => route.abort());
  await page.route('**/macros/s/**', (route) => route.abort());
  await page.goto('/' + hash, { waitUntil: 'domcontentloaded' });
  // The hero renders only after the library snapshot loads.
  await page.locator('.hero__title').waitFor({ timeout: 30000 });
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
