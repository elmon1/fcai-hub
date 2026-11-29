/* ==========================================================================
   FCAI Hub — configuration
   Edit this file, nothing else, to point the site at your own Drive library.
   ========================================================================== */

window.APP_CONFIG = {
  /* 1) Paste the Apps Script Web App URL here after deploying Code.gs.
        It looks like: https://script.google.com/macros/s/AKfy.../exec
        Leave it empty ("") to run on the bundled demo data.            */
  API_URL: "",

  /* 2) Your Drive library root folder id (the part after /folders/ in the URL). */
  ROOT_FOLDER_ID: "1iB38NCmGexQ_voAZ_6uP4q6OEQpwafbO",

  /* 3) How long the browser keeps a copy of the library before asking the
        API again. The "Sync now" button always forces a fresh copy.      */
  CACHE_TTL_MINUTES: 10,

  /* 4) Where the offline demo copy lives (used only when API_URL is empty). */
  DEMO_URL: "demo/tree.json",

  /* 5) Identity shown in the header and home hero. */
  STUDENT: {
    name: "Mina",
    facultyAr: "كلية الحاسبات والمعلومات",
    facultyEn: "Faculty of Computers & Information",
    levelAr: "الفرقة الأولى",
    levelEn: "First year",
    group: "8",
    majorAr: "هندسة البرمجيات",
    majorEn: "Software Engineering"
  },

  /* 6) Faculty / university shown in the footer. */
  UNIVERSITY: {
    ar: "جامعة القاهرة",
    en: "Cairo University"
  },

  /* 7) Default language and theme: "ar" | "en", "system" | "light" | "dark". */
  DEFAULT_LANG: "ar",
  DEFAULT_THEME: "system",

  /* 8) Grade scale used by the GPA calculator.
        points = grade points per credit hour. Edit to match your faculty. */
  GRADES: [
    { key: "A",  points: 4.0,  ar: "A — ممتاز",        en: "A — Excellent" },
    { key: "A-", points: 3.7,  ar: "A- — ممتاز",       en: "A- — Excellent" },
    { key: "B+", points: 3.3,  ar: "B+ — جيد جدًا",    en: "B+ — Very good" },
    { key: "B",  points: 3.0,  ar: "B — جيد جدًا",     en: "B — Very good" },
    { key: "B-", points: 2.7,  ar: "B- — جيد جدًا",    en: "B- — Very good" },
    { key: "C+", points: 2.3,  ar: "C+ — جيد",         en: "C+ — Good" },
    { key: "C",  points: 2.0,  ar: "C — جيد",          en: "C — Good" },
    { key: "C-", points: 1.7,  ar: "C- — جيد",         en: "C- — Good" },
    { key: "D+", points: 1.3,  ar: "D+ — مقبول",       en: "D+ — Pass" },
    { key: "D",  points: 1.0,  ar: "D — مقبول",        en: "D — Pass" },
    { key: "F",  points: 0.0,  ar: "F — راسب",         en: "F — Fail" }
  ],

  /* 9) Subjects pre-loaded in the GPA calculator.
        The credit hours are placeholders — set them to the real numbers from
        your faculty's credit-hour sheet (لائحة الكلية).                    */
  SUBJECTS: [
    { ar: "ماث 1",                        en: "Math 1",                       credits: 3 },
    { ar: "ماث زيرو",                     en: "Math 0",                       credits: 3 },
    { ar: "فيزياء 1",                     en: "Physics 1",                    credits: 3 },
    { ar: "إلكترونيات",                   en: "Electronics",                  credits: 3 },
    { ar: "أساسيات تكنولوجيا المعلومات",  en: "IT Fundamentals",              credits: 3 },
    { ar: "لغة إنجليزية 1",               en: "English 1",                    credits: 2 },
    { ar: "الرسم باليد",                  en: "Hand Drawing",                 credits: 1 },
    { ar: "التفكير العلمي",               en: "Scientific Thinking",          credits: 2 },
    { ar: "قضايا مجتمعية",                en: "Societal Issues",              credits: 2 },
    { ar: "ثقافة إسلامية وعامة",          en: "Islamic & General Culture",    credits: 2 },
    { ar: "سلوكيات الهيئات",              en: "Organizational Behavior",      credits: 2 },
    { ar: "التواصل الشخصي",               en: "Personal Communication",       credits: 2 }
  ]
};
