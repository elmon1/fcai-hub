/* FCAI Hub — install prompt, update prompt, standalone detection */
(function () {
  "use strict";
  var KEY = "fcaihub.installDismissed";
  var deferred = null;
  var isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  var ua = navigator.userAgent || "";
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var lang = function () { return (document.documentElement.lang || "ar") === "ar"; };
  function L(a, e) { return lang() ? a : e; }

  if (isStandalone) document.documentElement.classList.add("is-standalone");

  function dismissed() { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < 7 * 864e5; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }

  function bar(id, html) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = id; el.className = "pwa-bar"; el.setAttribute("role", "dialog");
    el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function showInstall() {
    if (isStandalone || dismissed() || document.getElementById("pwa-install")) return;
    var body;
    if (deferred) {
      body = '<span class="pwa-bar__t">' + esc(L("ثبّت FCAI Hub كتطبيق على موبايلك", "Install FCAI Hub as an app")) + '</span>' +
        '<button class="btn btn--sm pwa-go">' + esc(L("تثبيت", "Install")) + '</button>';
    } else if (isIOS) {
      body = '<span class="pwa-bar__t">' + esc(L("للتثبيت: دوس زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية»", "To install: tap Share, then Add to Home Screen")) + '</span>';
    } else return;
    var el = bar("pwa-install", body + '<button class="pwa-x" aria-label="' + esc(L("إغلاق", "Close")) + '">×</button>');
    el.querySelector(".pwa-x").onclick = function () { remember(); el.remove(); };
    var go = el.querySelector(".pwa-go");
    if (go) go.onclick = function () {
      var p = deferred; deferred = null; el.remove();
      if (p) { p.prompt(); p.userChoice.then(function (c) { if (c.outcome !== "accepted") remember(); }); }
    };
  }

  window.PWA = {
    canInstall: function () { return !!deferred; },
    install: function () { var p = deferred; deferred = null; if (p) { p.prompt(); } }
  };
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; setTimeout(showInstall, 4000); });
  window.addEventListener("appinstalled", function () { var el = document.getElementById("pwa-install"); if (el) el.remove(); deferred = null; });
  if (isIOS) window.addEventListener("load", function () { setTimeout(showInstall, 6000); });

  /* New version ready: ask once, then reload. */
  function watch(reg) {
    function ready(w) {
      if (!w || !navigator.serviceWorker.controller) return;
      var el = bar("pwa-update", '<span class="pwa-bar__t">' + esc(L("في تحديث جديد للتطبيق", "A new version is ready")) + '</span>' +
        '<button class="btn btn--sm pwa-go">' + esc(L("حدّث", "Update")) + '</button>');
      el.querySelector(".pwa-go").onclick = function () { w.postMessage("SKIP_WAITING"); };
    }
    if (reg.waiting) ready(reg.waiting);
    reg.addEventListener("updatefound", function () {
      var w = reg.installing;
      if (w) w.addEventListener("statechange", function () { if (w.state === "installed") ready(w); });
    });
  }
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    var reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloaded || !document.getElementById("pwa-update")) return;
      reloaded = true; location.reload();
    });
    navigator.serviceWorker.ready.then(function (reg) {
      watch(reg);
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update().catch(function () {}); });
    });
  }
})();
