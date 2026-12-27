# FCAI Hub 2.0

A new, independent full-stack student workspace. The existing root site stays untouched on the original GitHub Pages workflow. This directory is a deployable Node application, **not a GitHub Pages static site**.

## Run locally

Requirements: Node.js 24 or later, npm.

```sh
cd v2
npm ci
npm run build
npm start
```

Open http://localhost:4173 . No service credentials are needed to browse the real bundled library, register a local account, use the planner, saved/completed files, flashcards, practice quizzes, GPA and related-resource tutor. The database file is created in `storage/hub.sqlite` and ignored by Git.

For development, run `npm run api` and `npm run dev` in two terminals. Vite proxies /api to port 4173.

## Configuration

Copy `.env.example` to `.env` and set optional values. Run `npm start` (the start command loads .env when present).

- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: creates an initial administrator only when the identity does not already exist. Use a dedicated email and a unique password of at least 12 characters. Existing student accounts cannot be automatically promoted. Never commit secrets.
- Public catalog: `server/library.safe.json` contains reviewed educational links. Raw Apps Script sync is paused because it does not establish individual file permissions. The original Drive files are linked, not copied; access still follows Drive permissions.
- `GEMINI_API_KEY` and `GEMINI_MODEL`: optional server-only configuration. Without both values the tutor is a related-resource search. It uses titles/metadata only, **not PDF contents**. Do not send personal data to the tutor. Verify model availability and provider costs before enabling.
- `DB_PATH`: persistent SQLite file location. Back up this database with SQLite's backup tooling or while the app is stopped.
- `PUBLIC_ORIGIN`: externally accessible origin such as https://your-domain.example, needed for correct origin checking behind proxies. Set `NODE_ENV=production` or `COOKIE_SECURE=1` only with HTTPS.
- `PORT`, `HOST`: web server binding (default 4173, 0.0.0.0).

## Deployment

The V2 server must be deployed on a service that can run Node 24 and provides persistent storage. Do not deploy the server code directly to GitHub Pages. From the repository root:

```sh
docker build -f v2/Dockerfile -t fcai-hub-v2 .
docker run --rm -p 4173:4173 --env-file v2/.env -v fcai-hub-db:/app/v2/storage fcai-hub-v2
```

Docker image defaults to secure cookies for HTTPS production. For a local-only Docker smoke test explicitly set `-e NODE_ENV=development -e COOKIE_SECURE=0` before the image name. For production use an HTTPS reverse proxy, set PUBLIC_ORIGIN, keep the persistent volume, and set the server-side secrets through the host. The deployment requires resource/hosting selection and production review.

## Implemented

- Arabic/English shell, RTL/LTR, dark/light, desktop and mobile layouts.
- Reviewed catalog (1,370 links, 1,078 term one and 292 term two; 18 known term-one credits); term, subject, category and media filters.
- Real account registration and login with salted scrypt passwords, opaque hashed session tokens, HttpOnly cookies, database-enforced user ownership, basic rate limiting and origin checks.
- Saved files, study completion and recent opens.
- Study planner, reviewed flashcards, server-scored quizzes and attempt history.
- GPA calculator, cumulative and target calculators; original grade scale, not official.
- Native versions of all nine existing physics experiments, with interactive models and workbooks.
- Admin-only announcements, new practice questions, overview and reviewed catalog publication.
- Resource-search tutor with optional configurable server-side Gemini generation.
- Node built-in SQLite and HTTP backend, React/TypeScript/Vite frontend, Motion and Lucide icons.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser smoke test checks registration, resource saving, planner persistence, RTL/LTR, theming and mobile overflow. API tests use an independent in-memory database and the reviewed library snapshot. They cover catalog, auth, per-user isolation, activity, task CRUD, flashcards, grades, grading quizzes server-side, tutor search fallback, admin actions, CSRF origin checks and logout.

## Release limitations

The current release is a tested initial V2, not a complete production launch. Unaudited Apps Script sync is paused. Gemini generation requires configuration and integration testing. No password reset/email verification, email delivery, push notifications, PDF-grounded AI, real-time classroom features or PWA/offline synchronization yet. Registration is open; add institution verification/invite policies and more robust distributed rate limiting before a public launch. SQLite deployment is single-instance; do not share one file across multiple replicas. Quiz content starts with a small set of original practice questions, not an official exam bank. Original course files remain in Drive; legacy lab paths redirect to the new lab. Local V1 preferences/progress are not migrated. English interface is supported; existing Arabic content and sample questions are not machine-translated.

## V2.1 — Assiut National University academic expansion (2026-12-27)

- The backend continues to read the original published 784-file snapshot. New Drive-derived metadata is pending explicit publication approval. Term-two introductions are included, but file mappings are not yet connected.
- Curriculum academy: original 50-chapter mapping and 161 listed YouTube videos, original companion review notes, subject introductions, recorded Drive media, and course-collection links. Video providers control embed availability and file access; no content is copied or permission changed.
- Native Physics 1 lab: nine idealized interactive experiments, original Arabic laboratory procedures, editable readings, measured/simulated data separation, charts, relative error, CSV, student workbooks, and legacy URLs redirecting to the replacement laboratory.
- Unified resource search, term/media filters, embedded Drive previews, personal notes, study timer, and additional original practice questions. Database migrations create new tables without deleting existing accounts or study history.
- University identity corrected to Assiut National University. The original first-term 18-credit grade scale is retained; term-two credit hours have not been verified.
- Deployment is still a single-instance Railway service with persistent SQLite. No paid provider or media storage service is required.

### Keeping the Drive index updated

The original published metadata snapshot remains in use. A revised Drive endpoint and the expanded metadata index require explicit review and approval before publication.

## V2.2 — Discovery studio and active review

- Arabic/English Discovery studio with a 24-question original rotating daily bank, server-scored responses, one scored attempt per account per Cairo calendar day, personal challenge points/streak, calendar and earned milestones. Guest progress stays in browser storage; no public rankings or manufactured activity.
- Three hands-on computing playgrounds (8-bit binary, AND/OR/XOR logic truth tables, bubble sort), a six-question reveal-and-reflect deck, and a dashboard next-lesson suggestion derived from actual saved marks.
- Server-side spaced flashcard scheduling (again/hard/good/easy) with additive migration, per-user ownership, due date and review history counters. Old cards are not deleted.
- Motion respects reduced-motion preferences, with mobile layouts. No new external providers, credentials, or services. Expanded Drive catalog remains pending approval; only the previous published metadata is bundled.

## V2.5 — reviewed public catalog (2026-12-27)

- Individually verified anyone-reader permissions for 1,370 educational links (1,078 term one, 292 term two; 111 videos, 9 audio). 138 ambiguous/sensitive/unsupported entries were held out. No file content was copied, no Drive sharing permissions changed.
- The reviewed snapshot is the public API source of truth; unchecked legacy cached snapshots and raw Apps Script sync cannot replace it. Existing account data remains intact; activity for withheld files is simply omitted from the public-facing catalog views. New catalog releases require a fresh reviewed snapshot and publication approval.
- A permission snapshot is not a perpetual access guarantee; Drive remains authoritative if a file or its permissions change.
