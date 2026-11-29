/* FCAI Hub — About / settings page */
(function () {
  "use strict";
  var VERSION = "13";
  function ar() { return (document.documentElement.lang || "ar") === "ar"; }
  function L(a, e) { return ar() ? a : e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.AboutView = {
    render: function () {
      var cfg = window.APP_CONFIG || {}, sp = cfg.SUPPORT || {};
      var standalone = document.documentElement.classList.contains("is-standalone");
      var wa = sp.whatsapp ? "https://wa.me/" + sp.whatsapp : "";
      var row = function (t, d, btn) {
        return '<div class="about-row"><div><strong>' + esc(t) + '</strong><div class="panel__hint" style="margin:2px 0 0">' + esc(d) + '</div></div>' + btn + '</div>';
      };
      return '<h1 class="panel__title" style="font-size:1.3rem;margin-bottom:12px">' + esc(L("عن التطبيق والإعدادات", "About & settings")) + '</h1>' +
        '<div class="panel">' +
          row(L("تثبيت كتطبيق", "Install as an app"), standalone ? L("متثبت بالفعل", "Already installed") : L("ضيفه على الشاشة الرئيسية", "Add it to your home screen"),
            standalone ? "" : '<button class="btn btn--sm" data-act="about-install">' + esc(L("تثبيت", "Install")) + '</button>') +
          row(L("اللغة", "Language"), L("عربي / English", "Arabic / English"), '<button class="btn btn--sm" data-act="lang">' + esc(ar() ? "English" : "عربي") + '</button>') +
          row(L("الوضع", "Theme"), L("ليلي / نهاري / تلقائي", "Dark / light / auto"), '<button class="btn btn--sm" data-act="theme">' + esc(L("تغيير", "Change")) + '</button>') +
          row(L("تحديث البيانات", "Refresh data"), L("هات آخر الملفات من Drive", "Fetch the latest files from Drive"), '<button class="btn btn--sm" data-act="sync">' + esc(L("مزامنة", "Sync")) + '</button>') +
          row(L("مسح بيانات الجهاز", "Reset local data"), L("بيمسح الكاش فقط ويعيد تحميل التطبيق. المحفوظات والتذكيرات والـGPA بتفضل.", "Clears the cache and reloads. Saved files, reminders and GPA stay."), '<button class="btn btn--sm" data-act="about-reset">' + esc(L("مسح الكاش", "Clear cache")) + '</button>') +
          (wa ? row(L("الدعم", "Support"), sp.display || "", '<a class="btn btn--sm" href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(L("واتساب", "WhatsApp")) + '</a>') : "") +
        '</div>' +
        '<div class="panel"><p class="panel__hint" style="margin:0">FCAI Hub v' + VERSION + ' · ' + esc((cfg.UNIVERSITY || {})[ar() ? "ar" : "en"] || "") + ' · ' +
          esc(L("ملفات المواد من Google Drive. الموقع مش تابع رسميًا للكلية.", "Course files come from Google Drive. Not an official faculty site.")) + '</p></div>';
    }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "about-install") {
      e.preventDefault();
      if (window.PWA && window.PWA.canInstall()) window.PWA.install();
      else alert(L("على الأندرويد: من قائمة المتصفح اختار «تثبيت التطبيق». على الآيفون: مشاركة ثم «إضافة إلى الشاشة الرئيسية».", "Android: browser menu, Install app. iPhone: Share, then Add to Home Screen."));
    }
    if (act === "about-reset") {
      e.preventDefault();
      try { Object.keys(localStorage).filter(function (k) { return /cache/i.test(k); }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
      var jobs = [];
      if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
      Promise.all(jobs).then(function () { location.reload(); }).catch(function () { location.reload(); });
    }
  });
})();
