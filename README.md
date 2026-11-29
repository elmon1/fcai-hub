# FCAI Hub

Student materials site for FCAI. Your Google Drive library is the source: add, rename or delete files in Drive and the site follows (10-minute browser cache plus a "Sync now" button). Static frontend (no build), Arabic/English, dark/light, PWA, GPA calculator, saved files.

## 1. Drive folder layout
```
FCAI (root)            <- ROOT_FOLDER_ID
  Subject              <- one folder per subject
    Category           <- شرح ومحاضرات / ملخصات وشيتات / بنوك وأسئلة / ميدات سنين سابقة / فاينلات سنين سابقة / كتاب الجامعة
      (optional) Doctor folder
        files
```
Depth is read up to 6 levels. Category chips on the home page are built from folder names at level 3.

## 2. Google Sheet (optional CMS)
Two tabs, first row = headers (lowercase):
- `Announcements`: `date, title, body, type, pinned, link` (type: info / warning / exam / success; pinned: TRUE/FALSE)
- `Exam_Scope`: `subject, scope, notes, updated`

## 3. Deploy the API (Code.gs)
1. Go to script.google.com, New project, paste `google-apps-script/Code.gs`.
2. Set `ROOT_FOLDER_ID` (already filled) and `SHEET_ID` (id of your sheet, optional).
3. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
4. Authorize, copy the `/exec` URL.

## 4. Connect the site
Paste the URL in `js/config.js` as `API_URL`. Leave it empty to see the demo data.

## 5. GitHub Pages
Push to `main`. In the repo: Settings > Pages > Source: **GitHub Actions**. The included workflow deploys on every push.

## Notes
- File links open on Drive. Students need access to the files: Drive sharing is separate from this site. The API runs as you, so it lists everything even if files are private, but opening a file needs the viewer to have access.
- GPA credit hours in `js/config.js` are placeholders. Set them from the faculty bylaws.
