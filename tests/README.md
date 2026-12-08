# Playwright tests for FCAI Hub

End-to-end tests for the static site, using Playwright + Chromium.
They are **dev-only**: nothing here is shipped to users and no app code
was changed to make the site testable.

## Run

```bash
npm install
npx playwright install chromium
npm test            # desktop (1440px) + mobile (390px), local static server
npm run test:ui     # interactive UI mode
```

By default tests run against a local static server on port 4173 serving
this repo, so a pull request tests the code in the PR. To test a deployed
site instead:

```bash
PLAYWRIGHT_BASE_URL=https://elmon1.github.io/fcai-hub npm test
```

## What is tested

| File | Covers |
|---|---|
| `home.spec.js` | Home loads, hero + 12 subjects, RTL/Arabic, search box navigation, no horizontal overflow (the 390px bug class from Dec 2026), no uncaught page errors |
| `search.spec.js` | Real query returns results, nonsense query shows the empty state |
| `gpa.spec.js` | GPA table has the 8 credit subjects, A+B maths (4.00 then 3.50), persistence in localStorage |
| `lab.spec.js` | Physics-lab index + one experiment page, manifest/offline pages, `library.json` snapshot shape (12 subjects, 784 files) |

## What is NOT tested

- **The live Google Apps Script API** (`script.google.com`). Tests block
  it, so the app falls back to the bundled `data/library.json` snapshot
  (see `js/api.js`). That keeps tests fast and independent of Google's
  service. If the API itself breaks, these tests will not catch it.
- **The AI study assistant** (`#/ask` with Gemini) — it calls the live
  API and counts against a daily quota.
- **Real Drive links** — result links point at Google Drive; tests only
  check they render, not that every Drive file still exists.
- **The service worker offline flow** — `sw.js` is registered by the
  browser; tests run online against the local server.

## CI

`.github/workflows/playwright.yml` runs `npm test` on pull requests and
on pushes to `main`. On failure it uploads the Playwright HTML report
and the `test-results/` traces.
