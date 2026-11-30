/* ==========================================================================
   FCAI Hub — configuration
   Edit this file, nothing else, to point the site at your own Drive library.
   ========================================================================== */

window.APP_CONFIG = {
  /* 1) Paste the Apps Script Web App URL here after deploying Code.gs.
        It looks like: https://script.google.com/macros/s/AKfy.../exec
        Leave it empty ("") to use the bundled snapshot in data/library.json.            */
  API_URL: "https://script.google.com/macros/s/AKfycbykBXJyaxHApA7zQxZvzGQXZ_nz0D1kUoMlkTu8OHa5tqps5fbMtHHIMIpOntajWx1Low/exec",

  /* 2) Your Drive library root folder id (the part after /folders/ in the URL). */
  ROOT_FOLDER_ID: "1iB38NCmGexQ_voAZ_6uP4q6OEQpwafbO",

  /* 3) How long the browser keeps a copy of the library before asking the
        API again. The "Sync now" button always forces a fresh copy.      */
  CACHE_TTL_MINUTES: 10,

  /* 4) Bundled snapshot of the library (used only when API_URL is empty). */
  DEMO_URL: "data/library.json",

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

  /* 9) Subjects shown on the site (in this order) and their credit hours.
        Only these folders from the Drive root are displayed. Total: 18 hours.
        The last four carry 0 credits: they are shown and searchable but are
        NOT counted in the 18 hours and stay out of the GPA calculator. */
  SUBJECTS: [
    { id: "1oSKUVZhqU6_BU-EzRUvB55MQQN2c5xVX", ar: "ماث 1",                        en: "Math 1",                    credits: 3 },
    { id: "1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP", ar: "فيزياء 1",                     en: "Physics 1",                 credits: 3 },
    { id: "104Zz35VCtfEcquQk0LiHQbIIiNoMhUkI", ar: "إلكترونيات",                   en: "Electronics",               credits: 3 },
    { id: "14LAVMy7WDDCdhun8EHibPWvV5lC_nMUz", ar: "أساسيات تكنولوجيا المعلومات",  en: "IT Fundamentals",           credits: 3 },
    { id: "1nNMCtGoLMrd2AIE-UdiRmRr5CfWyR9Gx", ar: "التواصل الشخصي",               en: "Personal Communication",    credits: 2 },
    { id: "1XS4wT7uH1kIQtpgPZXUbV-JmDdDWQwYv", ar: "لغة إنجليزية 1",               en: "English 1",                 credits: 2 },
    { id: "1ePddvP17buJgmlbYw-cMOlouOq0VD2kQ", ar: "التفكير العلمي",               en: "Scientific Thinking",       credits: 1 },
    { id: "14EciXta82trD6CgXCPez-2_0Zr4Ld_ek", ar: "ثقافة إسلامية وعامة",          en: "Islamic & General Culture", credits: 1 },
    { id: "1gcN6mAw5eOzr-O9CAk7My1x8VtK7PxZa", ar: "ماث زيرو",                        en: "Math 0",                    credits: 0 },
    { id: "1NGWhmfrWt3-vKZgtBuqlRy8mYUS9Rmo_", ar: "سلوكيات الهيئات",                 en: "Organizational Behavior",   credits: 0 },
    { id: "18XOJV9AhBHS5BRneHM1mkFBK8rHqJnXg", ar: "الرسم باليد",                     en: "Freehand Drawing",          credits: 0 },
    { id: "1BgVGtwHI6NErZ_4FVoSLUdbqd1T24lbX", ar: "قضايا مجتمعية",                   en: "Community Issues",          credits: 0 }
  ],

  /* Category folders shown as filter chips on the home page. */
  CATEGORIES: ["شرح ومحاضرات", "ملخصات وشيتات", "بنوك وأسئلة", "ميدات سنين سابقة", "فاينلات سنين سابقة", "كتاب الجامعة"],

  /* Study assistant. Real AI answers need the Apps Script API and a
     GEMINI_API_KEY script property (see README). Without it the assistant
     searches the library and offers ChatGPT / Gemini with the question filled in. */
  AI: { enabled: true },

  /* 10) WhatsApp support button. Number in international format, digits only. */
  SUPPORT: {
    whatsapp: "201027380917",
    display: "01027380917"
  },

  /* 11) Physics 1 lab pages (static HTML under physics-1-lab/). These are
        added to the search index and to the assistant's related files, and
        the Physics 1 / lab folders show a banner linking to them. */
  LAB: {
    folders: ["1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP", "1WWR_9WxFFb83hj7V06sHn7WpTegyf5ub"],
    base: "physics-1-lab/",
    pages: [
      { slug: "01-simple-pendulum",            ar: "البندول البسيط",                     en: "Simple Pendulum" },
      { slug: "02-hookes-law",                 ar: "قانون هوك",                          en: "Hooke's Law" },
      { slug: "03-viscosity-stokes",           ar: "الحركة في وسط مقاوم — اللزوجة",     en: "Viscosity (Stokes' Law)" },
      { slug: "04-air-track",                  ar: "المسار الهوائي",                     en: "Air Track" },
      { slug: "05-mechanical-equivalent-of-heat", ar: "المكافئ الميكانيكي للحرارة",     en: "Mechanical Equivalent of Heat" },
      { slug: "06-specific-heat",              ar: "الحرارة النوعية لمعدن",              en: "Specific Heat" },
      { slug: "07-boyles-law",                 ar: "قانون بويل",                         en: "Boyle's Law" },
      { slug: "08-linear-thermal-expansion",   ar: "التمدد الطولي للمواد الصلبة",        en: "Linear Thermal Expansion" },
      { slug: "09-latent-heat-of-fusion",      ar: "الحرارة الكامنة لانصهار الثلج",      en: "Latent Heat of Fusion of Ice" }
    ],
    extra: [
      { slug: "index",      ar: "تجارب معمل فيزياء 1 — كل التجارب", en: "Physics 1 Lab — All experiments", url: "index.html" },
      { slug: "simulators", ar: "محاكاة المعمل أونلاين",            en: "Lab simulators",                  url: "simulators.html" }
    ]
  }
};
