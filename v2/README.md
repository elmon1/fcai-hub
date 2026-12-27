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
- `DRIVE_API_URL`: Google's Apps Script HTTPS web app URL from the original project. The admin may manually sync the library; invalid or failed sync preserves the existing snapshot. The original Google Drive files are linked directly, not copied into this project.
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
- Actual original library snapshot (12 subjects, 18 credits, 784 files before any deduplication); subject/category filters and paginated search.
- Real account registration and login with salted scrypt passwords, opaque hashed session tokens, HttpOnly cookies, database-enforced user ownership, basic rate limiting and origin checks.
- Saved files, study completion and recent opens.
- Study planner, reviewed flashcards, server-scored quizzes and attempt history.
- GPA calculator, cumulative and target calculators; original grade scale, not official.
- Links to all existing physics experiments and simulators.
- Admin-only announcements, new practice questions, overview and manual Drive sync.
- Resource-search tutor with optional configurable server-side Gemini generation.
- Node built-in SQLite and HTTP backend, React/TypeScript/Vite frontend, Motion and Lucide icons.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser smoke test checks registration, resource saving, planner persistence, RTL/LTR, theming and mobile overflow. API tests use an independent in-memory database and the original library snapshot. They cover catalog, auth, per-user isolation, activity, task CRUD, flashcards, grades, grading quizzes server-side, tutor search fallback, admin actions, CSRF origin checks and logout.

## Release limitations

The current release is a tested initial V2, not a complete production launch. Live Apps Script sync and Gemini generation require configuration and integration testing. No password reset/email verification, email delivery, push notifications, PDF-grounded AI, real-time classroom features or PWA/offline synchronization yet. Registration is open; add institution verification/invite policies and more robust distributed rate limiting before a public launch. SQLite deployment is single-instance; do not share one file across multiple replicas. Quiz content starts with a small set of original practice questions, not an official exam bank. Course files and lab pages remain under their original URLs. Local V1 preferences/progress are not migrated. English interface is supported; existing Arabic content and sample questions are not machine-translated.
