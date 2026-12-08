# FCAI Hub

Student materials site for FCAI (first year, software engineering). Your Google Drive library is the source. Static frontend (no build), Arabic/English, dark/light, PWA, GPA calculator, saved files, WhatsApp support button.

Subjects (18 credit hours): Math 1 (3), Physics 1 (3), Electronics (3), IT Fundamentals (3), Personal Communication (2), English 1 (2), Scientific Thinking (1), Islamic & General Culture (1).

## How it works
- `data/library.json` is a snapshot of the Drive library. The site works from it with no setup.
- To make the site follow Drive automatically, deploy `google-apps-script/Code.gs` and paste its URL in `js/config.js` (`API_URL`). The browser keeps a copy for 10 minutes; the sync button forces a refresh.
- File links open the real Drive file. The library folder is shared "anyone with the link: viewer", so students need no access request.

## 1. Drive folder layout
```
FCAI (root)            <- ROOT_FOLDER_ID
  Subject              <- one folder per subject (listed in js/config.js SUBJECTS)
    Category           <- شرح ومحاضرات / ملخصات وشيتات / بنوك وأسئلة / ميدات سنين سابقة / فاينلات سنين سابقة / كتاب الجامعة
      (optional) Doctor folder
        files
```
To add a subject: put its folder in Drive, then add its id, names and hours to `SUBJECTS` in `js/config.js` and to `SUBJECT_IDS` in `Code.gs`.

## 2. Announcements (optional Google Sheet)
One tab named `Announcements`, first row = headers (lowercase): `date, title, body, type, pinned, link`
(type: info / warning / exam / success; pinned: TRUE/FALSE). Put the sheet id in `SHEET_ID` in `Code.gs`.

## 3. Deploy the API (Code.gs)
1. Go to script.google.com, New project, paste `google-apps-script/Code.gs`.
2. Check `ROOT_FOLDER_ID` and `SUBJECT_IDS`.
3. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
4. Authorize, copy the `/exec` URL.

## 4. Connect the site
Paste the URL in `js/config.js` as `API_URL`, commit, push.

## 5. GitHub Pages
Push to `main`. In the repo: Settings > Pages > Source: **GitHub Actions**. The included workflow deploys on every push.

## Support button
Number is in `SUPPORT` in `js/config.js` (WhatsApp, international format).

## Alerts and notifications (v3)

- Bell icon in the top bar opens `#/alerts`: announcements (from the Apps Script "Announcements" sheet), new files since your last visit grouped by subject, and deadline reminders.
- New-file detection compares file IDs with a baseline kept in your browser. The first visit sets the baseline, so no badge appears at first.
- Reminders are stored only on your device (localStorage).
- Device notifications use the browser Notification API. They fire only while the app is open or installed as a PWA. True background push needs a server and is not possible on a static site.

## Study assistant (`#/ask`)

- Without setup: the page searches the library for related files and gives ChatGPT and Gemini links with the question prefilled. No key, no cost.
- With AI enabled: questions go to the Apps Script API (`action=ask`), which calls Gemini. The key never sits in the site code.

To enable it:
1. (Done for the live site) Deploy `google-apps-script/Code.gs` as a web app (Execute as: me, Access: anyone) and put the `/exec` URL in `js/config.js` as `API_URL`.
2. Get a free key at https://aistudio.google.com and add it in Apps Script, Project Settings, Script properties, as `GEMINI_API_KEY`.
3. Optional properties: `GEMINI_MODEL` (default `gemini-3.6-flash`), `ASK_DAILY_LIMIT` (default 150 questions per day).
4. Redeploy a new version.

Notes: on the free tier Google may use prompts to improve its products, so do not send private data. The assistant answers from general knowledge, not from the PDFs. Model names change, so check the free tier list in AI Studio.

## Tests (Playwright)

End-to-end tests live in `tests/` (see `tests/README.md`). They run against a local static server by default, so a pull request tests its own code:

```bash
npm install
npx playwright install chromium
npm test
```

`.github/workflows/playwright.yml` runs the same suite on pull requests and pushes to `main`. Tests block the live Apps Script API and exercise the bundled `data/library.json` snapshot, so they do not depend on Google's service.
