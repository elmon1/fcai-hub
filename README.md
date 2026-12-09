# FCAI Hub — rebuild v2 (phase 2 complete)

A from-scratch rebuild of the FCAI Hub study-materials site: vanilla
HTML/CSS/JS, ES modules, no build step, no framework. See
`../docs/REBUILD_BLUEPRINT.md` for the plan and
`../docs/FEATURE-INVENTORY.md` for what the old site does (nothing was
silently dropped).

## What works here (everything interactive is real)

All 11 routes, on the real `data/library.json` snapshot (12 subjects,
784 files):

- **Home** (`#/`): hero, stats, announcements, category chips, subject
  cards (open the folder view), recents (last 8 opened files).
- **Browse** (`#/browse`): all 12 subjects.
- **Folder** (`#/f/:id`): sub-folders + files, sort (name/date/size/type),
  filter chips, grid/list layout. Physics 1 / lab folders show the lab
  banner (9 experiments).
- **Category** (`#/c/:key`): one Drive category across all subjects,
  grouped by subject.
- **Search** (`#/search/:q`): Arabic-normalized search, sorted by name,
  capped at 200 results; rows open on Drive / download / star.
- **GPA** (`#/gpa`): 8 credit subjects (18 hours), semester + cumulative
  GPA, target/required GPA, add/edit/reset rows, persisted in
  `fcaihub:gpa:v2` (same key as the old app).
- **Saved** (`#/saved`): starred files, newest first.
- **Alerts** (`#/alerts`): device notifications (Notification API only —
  no background push, the UI says so), new files since the last visit,
  local deadline reminders (add / check / delete).
- **Ask** (`#/ask`): study assistant. With the API configured it asks
  Gemini via Apps Script (daily limit 150); without it, it scores library
  file names against the question and shows the closest files + ChatGPT /
  Gemini links. Answers render as escaped text + bold, with KaTeX for math.
- **Explain** (`#/explain`, `#/explain/:idx`): 8 subjects, 50 chapters,
  161 YouTube videos from `data/explain.js`, split by chapter and part.
- **About** (`#/about`): install prompt, language, theme, sync, clear
  cache (cache only — stars, reminders and GPA stay), WhatsApp support.
- **Physics lab** (`physics-1-lab/`): 9 experiment pages, content
  unchanged, recolored to the warm identity. The lab index's "8 تجارب"
  text is correct as-is — it describes the source PDF, which has 8.
- **PWA**: manifest (warm colors), service worker `fcaihub-v14` with a
  **generated** shell list (`npm run gen-sw`), offline page, 404 SPA
  redirect, install/update prompts.
- **Theme**: system → light → dark, persisted, follows the OS in system
  mode. **Language**: Arabic ⇄ English, flips `lang`/`dir` and the font.
- **Footer**: names **جامعة أسيوط / Assiut University** (the old site
  wrongly said Cairo University — that is the #1 bug this rebuild fixes).

## Data layer

`js/api.js`: fresh localStorage cache (10 min) → live Apps Script API
(fetch 25 s, then **JSONP fallback** — Apps Script sometimes answers
without CORS headers) → stale cache → bundled snapshot
`data/library.json`. `API_URL` is **empty in this repo on purpose** (see
Deploy below); with it empty the site reads the bundled snapshot.

localStorage keys are the old app's `fcaihub:*` keys, so existing users
keep their stars, recents, GPA, reminders and chat on cutover.

## Deploy

1. Copy this directory to the repo root (it **is** the site — no build).
2. **Set the live API URL**: in `js/config.js`, set `API_URL` to the
   Apps Script `/exec` URL. Never commit the live URL to any other file,
   and never paste it into docs, tests, or logs.
3. Push to `main` — GitHub Pages deploys via `.github/workflows/pages.yml`.
4. After adding or removing files, run `npm run gen-sw` so the service
   worker's shell list stays accurate, and commit the regenerated `sw.js`.

## Run it locally

```bash
# From this directory (src/):
python3 -m http.server 4173
# then open http://127.0.0.1:4173/
```

## Run the tests

```bash
npm install
npx playwright install chromium   # first time only (needs a browser download)
npm test                          # desktop 1440px + mobile 390px
node scripts/runtime-smoke.mjs    # no browser needed: 41 logic assertions
npm run gen-sw -- --check         # CI: fail if sw.js is stale
```

52 Playwright tests (26 × 2 projects: home, search, GPA, lab, views).
In this VM there is no local browser (the Playwright CDN is blocked), so
only `npx playwright test --list` was verified locally; a real browser run
is CI-only — never claim a local run passed.

## Layout

```
index.html  offline.html  404.html  manifest.json  sw.js  LICENSE
css/        tokens.css (warm library tokens)  main.css
js/         main.js (boot + actions)  config.js  store.js  router.js
            api.js  i18n.js  notify.js  pwa.js
            lib/    index.js  format.js  icons.js  drive.js  gpa.js  alerts.js
            views/  shell.js  home.js  search.js  browse.js  folder.js
                    category.js  saved.js  gpa-view.js  alerts-view.js
                    ask.js  explain.js  about.js  shared.js
data/       library.json (real snapshot)  explain.js (ES module)
physics-1-lab/  9 experiments + index + simulators
google-apps-script/  Code.gs (unchanged from the old app)
scripts/    gen-sw-shell.mjs  runtime-smoke.mjs
tests/      helpers.js  home.spec.js  search.spec.js  gpa.spec.js
            lab.spec.js  views.spec.js
.github/workflows/  pages.yml  playwright.yml
```

## Still open (needs Mina's decision before the PR phase)

- **Visual QA**: the new design has never been seen in a real browser —
  needs a look at 375 / 430 / 768 / 1440 / 1920 px (and on Mina's phone)
  before merging.
- **Live API check**: `API_URL` is empty here, so the fetch → JSONP →
  cache path against the real Apps Script has not been exercised from
  this code. Verify once after deploy (or in a staging copy with the URL
  set) that a sync actually hits the API.
- **WhatsApp number in config**: `js/config.js` keeps the old support
  number exactly as-is (it is not Mina's personal number). It is the only
  place the number appears.
