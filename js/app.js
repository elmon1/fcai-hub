/* ==========================================================================
   FCAI Hub — application shell, router and views
   Plain ES5-ish JavaScript, no build step, no framework.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.APP_CONFIG;
  var LS = {
    theme: "fcaihub:theme",
    lang: "fcaihub:lang",
    layout: "fcaihub:layout",
    filter: "fcaihub:filter",
    sort: "fcaihub:sort",
    stars: "fcaihub:stars",
    recent: "fcaihub:recent",
    seen: "fcaihub:seen:v1",
    annSeen: "fcaihub:annseen:v1",
    reminders: "fcaihub:reminders:v1",
    notifSig: "fcaihub:notifsig:v1",
    chat: "fcaihub:chat:v1"
  };

  var state = {
    lang: "ar",
    theme: "system",
    layout: "grid",
    tree: null,
    sheet: { announcements: [] },
    generated: "",
    index: null,
    source: "",
    updated: 0,
    loading: true,
    error: null,
    offline: !navigator.onLine,
    sort: "name",
    filter: "all",
    stars: [],
    recent: [],
    newFiles: [], newAnn: [], reminders: [], dueReminders: [],
    chat: [], asking: false, askSubject: ""
  };

  /* ------------------------------------------------------------- icons --- */

  var ICONS = {
    logo: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2.5h5.5A2.5 2.5 0 0 1 20 10v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M8 13h8"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13.2A8.5 8.5 0 1 1 10.8 3a7 7 0 0 0 10.2 10.2Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.9Z"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.6 6h.01M3.6 12h.01M3.6 18h.01"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    calc: '<path d="M17 5H7l5 7-5 7h10"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4-6 4Z"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/>',
    alert: '<path d="M12 3 2.8 20h18.4Z"/><path d="M12 9v5M12 17h.01"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.5 3.5 0 0 0 7 18Z"/>',
    wifi_off: '<path d="M2 2l20 20"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><path d="M5 12a10 10 0 0 1 3-2.1"/><path d="M19 12a10 10 0 0 0-8-2.9"/><path d="M12 19h.01"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-.9.6a3.6 3.6 0 0 1-1.6-1.6l.6-.9-1-1.9Z"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.2h5"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4Z"/>',
    spark: '<path d="M12 3v4M12 17v4M4.5 12h4M15.5 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/>'
  };

  function icon(name, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || "") + "</svg>";
  }

  /* ------------------------------------------------------------ helpers --- */

  function t(key) {
    var pack = window.I18N[state.lang] || window.I18N.ar;
    return pack[key] !== undefined ? pack[key] : (window.I18N.ar[key] || key);
  }

  function esc(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) { return fallback; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) {}
  }

  function fmtSize(bytes) {
    var n = Number(bytes) || 0;
    if (n <= 0) return "—";
    var units = ["B", "KB", "MB", "GB"];
    var i = 0;
    while (n >= 1024 && i < units.length - 1) { n = n / 1024; i++; }
    return (n >= 10 || i === 0 ? Math.round(n) : n.toFixed(1)) + " " + units[i];
  }

  function fmtDate(value) {
    if (!value) return "";
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    try {
      return new Intl.DateTimeFormat(state.lang === "ar" ? "ar-EG" : "en-GB",
        { day: "numeric", month: "short", year: "numeric" }).format(d);
    } catch (err) {
      return d.toISOString().slice(0, 10);
    }
  }

  function relTime(ts) {
    if (!ts) return "";
    var diff = Math.max(0, Date.now() - Number(ts));
    var mins = Math.round(diff / 60000);
    if (mins < 1) return state.lang === "ar" ? "الآن" : "just now";
    if (mins < 60) return state.lang === "ar" ? "من " + mins + " دقيقة" : mins + " min ago";
    var hours = Math.round(mins / 60);
    if (hours < 24) return state.lang === "ar" ? "من " + hours + " ساعة" : hours + "h ago";
    var days = Math.round(hours / 24);
    return state.lang === "ar" ? "من " + days + " يوم" : days + "d ago";
  }

  function fileKind(mime, name) {
    var m = String(mime || "").toLowerCase();
    var ext = String(name || "").split(".").pop().toLowerCase();
    if (m.indexOf("pdf") > -1 || ext === "pdf") return "pdf";
    if (m.indexOf("presentation") > -1 || m.indexOf("powerpoint") > -1 || /^(ppt|pptx|pps|ppsx|key)$/.test(ext)) return "ppt";
    if (m.indexOf("word") > -1 || m.indexOf("document") > -1 || /^(doc|docx|odt|rtf|txt)$/.test(ext)) return "doc";
    if (m.indexOf("sheet") > -1 || m.indexOf("excel") > -1 || /^(xls|xlsx|ods|csv)$/.test(ext)) return "xls";
    if (m.indexOf("zip") > -1 || m.indexOf("rar") > -1 || /^(zip|rar|7z|tar|gz)$/.test(ext)) return "zip";
    if (m.indexOf("video") > -1 || /^(mp4|mkv|mov|avi|webm)$/.test(ext)) return "vid";
    if (m.indexOf("audio") > -1 || /^(mp3|m4a|wav|ogg|aac)$/.test(ext)) return "aud";
    if (m.indexOf("image") > -1 || /^(jpg|jpeg|png|gif|webp|heic)$/.test(ext)) return "img";
    if (m.indexOf("shortcut") > -1) return "link";
    return "file";
  }

  var KIND_LABEL = { pdf: "PDF", ppt: "PPT", doc: "DOC", xls: "XLS", zip: "ZIP", vid: "VID", aud: "AUD", img: "IMG", link: "LNK", file: "FILE", folder: "DIR" };
  var KIND_GROUP = { pdf: "pdf", ppt: "slides", doc: "docs", xls: "docs", zip: "other", vid: "video", aud: "audio", img: "image", link: "other", file: "other", folder: "folder" };

  function fileBadge(kind) {
    return '<span class="fic fic--' + kind + '" aria-hidden="true">' + (KIND_LABEL[kind] || "FILE") + "</span>";
  }

  function driveViewUrl(id) { return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view"; }
  function driveFolderUrl(id) { return "https://drive.google.com/drive/folders/" + encodeURIComponent(id); }

  function driveDownloadUrl(node) {
    var mime = String(node.mime || "");
    if (mime === "application/vnd.google-apps.document") return "https://docs.google.com/document/d/" + node.id + "/export?format=docx";
    if (mime === "application/vnd.google-apps.spreadsheet") return "https://docs.google.com/spreadsheets/d/" + node.id + "/export?format=xlsx";
    if (mime === "application/vnd.google-apps.presentation") return "https://docs.google.com/presentation/d/" + node.id + "/export/pptx";
    return "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(node.id);
  }

  function isStarred(id) { return state.stars.indexOf(id) > -1; }

  function toast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("is-on"); }, 2200);
  }

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () {});
        return;
      }
    } catch (err) {}
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (err) {}
  }

  /* KaTeX math rendering for assistant answers (loaded via CDN in index.html). */
  function renderMath() {
    if (!window.renderMathInElement) return;
    var root = document.getElementById("chatlog") || document.getElementById("main");
    if (!root) return;
    try {
      window.renderMathInElement(root, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    } catch (err) {}
  }

  /* ------------------------------------------------------------ indexing -- */

  function buildIndex(root) {
    var byId = new Map();
    var files = [];
    var folders = [];
    var categories = new Map();
    var countCache = new Map();

    function walk(node, trail) {
      byId.set(node.id, { node: node, trail: trail });
      if (node.type === "folder") {
        folders.push({ node: node, trail: trail });
        (node.children || []).forEach(function (child) { walk(child, trail.concat(node)); });
      } else {
        files.push({ node: node, trail: trail });
        var cat = trail[2];
        if (cat && (!CFG.CATEGORIES || CFG.CATEGORIES.indexOf(cat.name) > -1)) {
          if (!categories.has(cat.name)) categories.set(cat.name, { node: cat, files: [], subjects: {} });
          var bucket = categories.get(cat.name);
          bucket.files.push({ node: node, trail: trail });
          bucket.subjects[trail[1] ? trail[1].name : ""] = true;
        }
      }
    }
    walk(root, []);
    var realTotalFiles = files.length;
    var realTotalSize = files.reduce(function (sum, f) { return sum + (Number(f.node.size) || 0); }, 0);
    addLabPages(root);

    /* Physics 1 lab pages (static HTML, from CFG.LAB): searchable virtual
       file entries so search + the assistant's related files can find them. */
    function addLabPages(rootNode) {
      var lab = CFG.LAB || {};
      var pages = lab.pages || [];
      var base = lab.base || "physics-1-lab/";
      var trail = [rootNode, { name: "فيزياء 1", type: "folder" }, { name: "تجارب المعمل", type: "folder" }];
      function add(name, url, id) {
        var node = { id: id, name: name, type: "file", mime: "text/html", size: 0, updated: "", labUrl: url };
        var entry = { node: node, trail: trail };
        byId.set(node.id, entry);
        files.push(entry);
      }
      pages.forEach(function (p) {
        add(p.ar + " — " + p.en + " (تجربة عملية)", base + "experiments/" + p.slug + ".html", "lab:" + p.slug);
      });
      (lab.extra || []).forEach(function (p) {
        add(p.ar + " — " + p.en, base + (p.url || (p.slug + ".html")), "lab:" + p.slug);
      });
    }

    function countFiles(node) {
      if (countCache.has(node.id)) return countCache.get(node.id);
      var total = node.type === "file" ? 1 : (node.children || []).reduce(function (sum, c) { return sum + countFiles(c); }, 0);
      countCache.set(node.id, total);
      return total;
    }
    folders.forEach(function (f) { f.count = countFiles(f.node); });

    return {
      byId: byId,
      files: files,
      folders: folders,
      categories: categories,
      subjects: (root.children || []).filter(function (c) { return c.type === "folder"; }),
      counts: countCache,
      totalFiles: realTotalFiles,
      totalFolders: folders.length,
      totalSize: realTotalSize
    };
  }

  function allFilesFlat() {
    return state.index ? state.index.files : [];
  }

  function fileRow(entry, options) {
    var node = entry.node;
    var kind = fileKind(node.mime, node.name);
    var starred = isStarred(node.id);
    var trail = entry.trail.slice(1).map(function (n) { return n.name; }).join(" › ");
    var dl = node.labUrl || driveDownloadUrl(node);
    var shareUrl = node.labUrl ? new URL(node.labUrl, location.href).href : driveViewUrl(node.id);
    return '' +
      '<div class="item" data-act="open" data-id="' + esc(node.id) + '" role="button" tabindex="0" aria-label="' + esc(node.name) + '">' +
        fileBadge(kind) +
        '<div class="item__main">' +
          '<div class="item__name">' + esc(node.name) + "</div>" +
          '<div class="item__meta">' +
            (options && options.showTrail && trail ? "<span>" + esc(trail) + "</span>" : "") +
            '<span dir="ltr">' + fmtSize(node.size) + "</span>" +
            (node.updated ? '<span dir="ltr">' + fmtDate(node.updated) + "</span>" : "") +
          "</div>" +
        "</div>" +
        '<div class="item__actions">' +
          '<button class="item__star' + (starred ? " is-on" : "") + '" data-act="star" data-id="' + esc(node.id) + '" ' +
            'aria-label="' + esc(starred ? t("unstar") : t("star")) + '" title="' + esc(starred ? t("unstar") : t("star")) + '">' +
            icon("star") + "</button>" +
          '<a class="item__star" href="' + esc(dl) + '" target="_blank" rel="noopener" ' +
            'data-stop="1" aria-label="' + esc(t("download")) + '" title="' + esc(t("download")) + '">' + icon("download") + "</a>" +
          '<button class="item__star" data-act="copy-link" data-url="' + esc(shareUrl) + '" data-stop="1" ' +
            'aria-label="' + esc(L("نسخ اللينك", "Copy link")) + '" title="' + esc(L("نسخ اللينك", "Copy link")) + '">' + icon("link") + "</button>" +
        "</div>" +
      "</div>";
  }

  function folderRow(entry) {
    var node = entry.node;
    var count = state.index.counts.get(node.id) || 0;
    return '' +
      '<button class="item" data-act="nav" data-href="#/f/' + esc(node.id) + '">' +
        '<span class="fic fic--folder" aria-hidden="true">' + icon("folder") + "</span>" +
        '<span class="item__main">' +
          '<span class="item__name">' + esc(node.name) + "</span>" +
          '<span class="item__meta"><span>' + count + " " + t("folder_files") + "</span></span>" +
        "</span>" +
      "</button>";
  }

  /* ------------------------------------------------------------- theme ---- */

  function resolvedTheme() {
    if (state.theme === "light" || state.theme === "dark") return state.theme;
    try {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch (err) { return "dark"; }
  }

  function applyTheme() {
    var mode = resolvedTheme();
    document.documentElement.setAttribute("data-theme", mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#070a12" : "#eef1f8");
  }

  function cycleTheme() {
    state.theme = state.theme === "system" ? "light" : state.theme === "light" ? "dark" : "system";
    try { localStorage.setItem(LS.theme, state.theme); } catch (err) {}
    applyTheme();
    renderShell();
    renderMain();
    var btn = document.querySelector('[data-act="theme"]');
    if (btn) btn.title = t("theme") + " — " + t("theme_" + state.theme);
  }

  function applyLang() {
    document.documentElement.setAttribute("lang", state.lang);
    document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
  }

  function setLang(lang) {
    state.lang = lang;
    try { localStorage.setItem(LS.lang, lang); } catch (err) {}
    applyLang();
    renderShell();
    renderMain();
  }

  /* -------------------------------------------------------------- shell --- */

  function renderShell() {
    var app = document.getElementById("app");
    if (!app) return;
    var themeIcon = state.theme === "light" ? "sun" : state.theme === "dark" ? "moon" : "cloud";
    var navItems = [
      { href: "#/", key: "nav_home", ic: "home" },
      { href: "#/browse", key: "nav_browse", ic: "folder" },
      { href: "#/explain", key: "nav_explain", ic: "play" },
      { href: "#/ask", key: "nav_ask", ic: "bot" },
      { href: "#/gpa", key: "nav_gpa", ic: "calc" },
      { href: "#/saved", key: "nav_saved", ic: "bookmark" }
    ];
    var current = route();

    app.innerHTML = '' +
      '<div class="shell">' +
        '<header class="topbar"><div class="topbar__inner">' +
          '<a class="brand" href="#/" data-act="nav" data-href="#/">' +
            '<span class="brand__mark">' + icon("logo") + "</span>" +
            '<span class="brand__text"><span class="brand__title">' + esc(t("brand")) + "</span>" +
            '<span class="brand__sub">' + esc(t("tagline")) + "</span></span>" +
          "</a>" +
          '<div class="search">' + icon("search") +
            '<input id="q" type="search" autocomplete="off" placeholder="' + esc(t("search_ph")) + '" ' +
              'aria-label="' + esc(t("search_ph")) + '" value="' + esc(current.name === "search" ? current.q : "") + '" />' +
            '<kbd>/</kbd>' +
          "</div>" +
          '<div class="actions">' +
            '<button class="icon-btn bell" data-act="nav" data-href="#/alerts" title="' + esc(L("التنبيهات", "Alerts")) + '" aria-label="' + esc(L("التنبيهات", "Alerts")) + '">' + icon("bell") +
              '<span class="bell__badge"' + (alertCount() ? "" : " hidden") + ">" + (alertCount() > 99 ? "99+" : alertCount()) + "</span></button>" +
            '<button class="icon-btn icon-btn--accent" data-act="sync" title="' + esc(t("sync")) + '" aria-label="' + esc(t("sync")) + '">' + icon("refresh") + "</button>" +
            '<button class="lang-btn" data-act="lang" title="' + esc(t("language")) + '" aria-label="' + esc(t("language")) + '">' +
              icon("globe") + "<span>" + (state.lang === "ar" ? "EN" : "ع") + "</span></button>" +
            '<button class="icon-btn" data-act="theme" title="' + esc(t("theme")) + '" aria-label="' + esc(t("theme")) + '">' + icon(themeIcon) + "</button>" +
          "</div>" +
        "</div></header>" +
        '<main class="main" id="main" tabindex="-1"></main>' +
        '<nav class="bottomnav" aria-label="' + esc(t("nav_home")) + '"><div class="bottomnav__inner">' +
          navItems.map(function (item) {
            var active = (item.href === "#/" && current.name === "home") ||
              (item.href === "#/gpa" && current.name === "gpa") ||
              (item.href === "#/ask" && current.name === "ask") ||
              (item.href === "#/explain" && current.name === "explain") ||
              (item.href === "#/saved" && current.name === "saved") ||
              (item.href === "#/browse" && (current.name === "folder" || current.name === "category" || current.name === "browse"));
            return '<button class="navbtn' + (active ? " is-active" : "") + '" data-act="nav" data-href="' + item.href + '">' +
              icon(item.ic) + "<span>" + esc(t(item.key)) + "</span></button>";
          }).join("") +
        "</div></nav>" +
        (supportUrl() ? '<a class="support" href="' + esc(supportUrl()) + '" target="_blank" rel="noopener" aria-label="' + esc(t("support")) + '">' +
          icon("chat") + "<span>" + esc(t("support")) + "</span></a>" : "") +
        '<footer class="footer"><a class="footer__link" href="#/about" data-act="nav" data-href="#/about">' + esc(L('عن التطبيق', 'About')) + '</a><span>' + esc(t("footer_note")) + "</span>" +
          (supportUrl() ? '<a class="footer__link" href="' + esc(supportUrl()) + '" target="_blank" rel="noopener">' + esc(t("support_hint")) +
            ' <bdi dir="ltr">' + esc((CFG.SUPPORT || {}).display || "") + "</bdi></a>" : "") +
          "<span>" + esc(t("footer_sync")) + ": " + esc(state.updated ? relTime(state.updated) : "—") + "</span></footer>" +
      "</div>";

    var input = document.getElementById("q");
    if (input) {
      input.addEventListener("input", onSearchInput);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { input.value = ""; go("#/"); input.blur(); }
      });
    }
  }

  var searchTimer = null;
  function onSearchInput(e) {
    var value = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var trimmed = value.trim();
      if (trimmed.length === 0) {
        if (route().name === "search") go("#/");
      } else {
        go("#/search/" + encodeURIComponent(trimmed));
      }
    }, 180);
  }

  /* -------------------------------------------------------------- router -- */

  function safeDecode(s) { try { return decodeURIComponent(s); } catch (err) { return s; } }

  function route() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/").filter(function (p) { return p.length; });
    if (!parts.length) return { name: "home" };
    if (parts[0] === "f") return { name: "folder", id: parts[1] || "" };
    if (parts[0] === "c") return { name: "category", key: safeDecode(parts.slice(1).join("/")) };
    if (parts[0] === "browse") return { name: "browse" };
    if (parts[0] === "gpa") return { name: "gpa" };
    if (parts[0] === "saved") return { name: "saved" };
    if (parts[0] === "alerts") return { name: "alerts" };
    if (parts[0] === "ask") return { name: "ask" };
    if (parts[0] === "about") return { name: "about" };
    if (parts[0] === "explain") return { name: "explain", idx: parts[1] === undefined ? -1 : parseInt(parts[1], 10) };
    if (parts[0] === "search") return { name: "search", q: safeDecode(parts.slice(1).join("/")) };
    return { name: "home" };
  }

  function go(hash) {
    if (location.hash === hash) { renderMain(); return; }
    location.hash = hash;
  }

  function syncNav() {
    var n = route().name;
    var map = { home: "#/", gpa: "#/gpa", ask: "#/ask", explain: "#/explain", saved: "#/saved", folder: "#/browse", category: "#/browse", browse: "#/browse" };
    var target = map[n] || "";
    var btns = document.querySelectorAll(".navbtn");
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("is-active", btns[i].getAttribute("data-href") === target);
  }

  window.addEventListener("hashchange", function () {
    syncNav();
    renderMain();
    var input = document.getElementById("q");
    var r = route();
    if (input && r.name !== "search") input.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------------------------------------------------------------- boot -- */

  function boot() {
    try {
      state.lang = localStorage.getItem(LS.lang) || CFG.DEFAULT_LANG || "ar";
      state.theme = localStorage.getItem(LS.theme) || CFG.DEFAULT_THEME || "system";
      state.layout = localStorage.getItem(LS.layout) || (window.innerWidth < 760 ? "list" : "grid");
      state.filter = localStorage.getItem(LS.filter) || "all";
      state.sort = localStorage.getItem(LS.sort) || "name";
    } catch (err) {}
    state.stars = readJSON(LS.stars, []);
    state.recent = readJSON(LS.recent, []);
    state.chat = readJSON(LS.chat, []);
    if (!Array.isArray(state.chat)) state.chat = [];
    if (!Array.isArray(state.stars)) state.stars = [];
    if (!Array.isArray(state.recent)) state.recent = [];

    applyTheme();
    applyLang();
    renderShell();
    renderMain();

    API.load({ onUpdate: onData }).then(onData).catch(onError);

    window.addEventListener("online", function () { state.offline = false; renderMain(); });
    window.addEventListener("offline", function () { state.offline = true; renderMain(); });

    try {
      window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", function () {
        if (state.theme === "system") applyTheme();
      });
    } catch (err) {}

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeydown);

    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  }

  function onData(res) {
    state.tree = limitSubjects(res.tree);
    state.generated = res.generated || "";
    state.sheet = res.sheet || { announcements: [] };
    state.source = res.source;
    state.updated = res.updated;
    state.loading = false;
    state.error = res.stale ? (res.error || "stale") : null;
    state.index = buildIndex(state.tree);
    computeAlerts();
    /* A background refresh rebuilds the shell — keep the search box text
       and focus if the user was typing when it happened. */
    var qEl = document.getElementById("q");
    var qKeep = qEl && document.activeElement === qEl ? qEl.value : null;
    renderShell();
    renderMain();
    if (qKeep !== null) {
      var qEl2 = document.getElementById("q");
      if (qEl2) { qEl2.value = qKeep; qEl2.focus(); }
    }
    maybeNotify();
  }

  function subjectConf(id) {
    var list = CFG.SUBJECTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function limitSubjects(root) {
    var list = (CFG.SUBJECTS || []).filter(function (s) { return s.id; });
    if (!list.length) return root;
    var kids = root.children || [];
    var picked = [];
    list.forEach(function (conf) {
      for (var i = 0; i < kids.length; i++) if (kids[i].id === conf.id) { picked.push(kids[i]); break; }
    });
    return { id: root.id, name: root.name, type: root.type, updated: root.updated, children: picked };
  }

  function totalHours() {
    return (CFG.SUBJECTS || []).reduce(function (sum, s) { return sum + (Number(s.credits) || 0); }, 0);
  }

  function hoursLabel(n) {
    if (state.lang === "ar") return n === 1 ? "ساعة" : n === 2 ? "ساعتين" : n + " ساعات";
    return n + " " + (n === 1 ? "hr" : "hrs");
  }

  function supportUrl() {
    var sp = CFG.SUPPORT || {};
    if (!sp.whatsapp) return "";
    var msg = state.lang === "ar" ? "مرحبًا، محتاج مساعدة في موقع FCAI Hub" : "Hi, I need help with FCAI Hub";
    return "https://wa.me/" + sp.whatsapp + "?text=" + encodeURIComponent(msg);
  }

  function onError(err) {
    state.loading = false;
    state.error = String(err && err.message ? err.message : err);
    renderMain();
  }

  function sync(force) {
    var btn = document.querySelector('[data-act="sync"]');
    if (btn) btn.classList.add("is-busy");
    return API.load({ force: force !== false })
      .then(function (res) {
        onData(res);
        toast(t("toast_synced"));
      })
      .catch(function () {
        toast(t("toast_sync_fail"));
      })
      .then(function () {
        var again = document.querySelector('[data-act="sync"]');
        if (again) again.classList.remove("is-busy");
      });
  }

  /* ------------------------------------------------------------- events --- */

  function onClick(e) {
    var stop = e.target.closest ? e.target.closest("[data-stop]") : null;
    if (stop) { e.stopPropagation(); return; }

    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.getAttribute("data-act");

    if (act === "nav") { e.preventDefault(); go(el.getAttribute("data-href")); return; }
    if (act === "sync") { e.preventDefault(); sync(true); return; }
    if (act === "theme") { e.preventDefault(); cycleTheme(); return; }
    if (act === "lang") { e.preventDefault(); setLang(state.lang === "ar" ? "en" : "ar"); return; }
    if (act === "layout") { e.preventDefault(); state.layout = el.getAttribute("data-value"); try { localStorage.setItem(LS.layout, state.layout); } catch (err) {} renderMain(); return; }
    if (act === "filter") { e.preventDefault(); state.filter = el.getAttribute("data-value"); try { localStorage.setItem(LS.filter, state.filter); } catch (err) {} renderMain(); return; }
    if (act === "copy-link") {
      e.preventDefault();
      copyText(el.getAttribute("data-url") || "");
      toast(L("اللينك اتنسخ", "Link copied"));
      return;
    }
    if (act === "star") { e.preventDefault(); toggleStar(el.getAttribute("data-id")); return; }
    if (act === "open") { e.preventDefault(); openFile(el.getAttribute("data-id")); return; }
    if (act === "back") { e.preventDefault(); history.back(); return; }
    if (act === "retry") { e.preventDefault(); state.loading = true; state.error = null; renderMain(); API.load({ force: true }).then(onData).catch(onError); return; }
    if (act === "alerts-read") { e.preventDefault(); markAllRead(); return; }
    if (act === "notif-enable") { e.preventDefault(); enableNotifications(); return; }
    if (act === "rem-add") { e.preventDefault(); addReminder(); return; }
    if (act === "rem-del" || act === "rem-done") { e.preventDefault(); reminderAction(el.getAttribute("data-id"), act === "rem-del" ? "del" : "done"); return; }
    if (act === "ask-example") { e.preventDefault(); sendQuestion(el.getAttribute("data-q")); return; }
    if (act === "ask-clear") { e.preventDefault(); state.chat = []; writeJSON(LS.chat, []); renderMain(); return; }
    if (act === "copy-gemini") {
      e.preventDefault();
      var pr = el.getAttribute("data-prompt") || "";
      try { navigator.clipboard.writeText(pr); toast(L("السؤال اتنسخ، الصقه في Gemini", "Question copied, paste it in Gemini")); } catch (err) {}
      window.open("https://gemini.google.com/app", "_blank", "noopener");
      return;
    }
    if (act === "browse-all") { e.preventDefault(); go("#/browse"); return; }
  }

  document.addEventListener("change", function (e) {
    if (!e.target || !e.target.getAttribute) return;
    var act = e.target.getAttribute("data-act");
    if (act === "ask-subject") state.askSubject = e.target.value;
    if (act === "sort") {
      state.sort = e.target.value || "name";
      try { localStorage.setItem(LS.sort, state.sort); } catch (err) {}
      renderMain();
    }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f && f.getAttribute && f.getAttribute("data-act") === "ask-form") {
      e.preventDefault();
      var inp = document.getElementById("askq");
      var v = inp ? inp.value : "";
      if (inp) inp.value = "";
      sendQuestion(v);
    }
  });

  function onKeydown(e) {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      var input = document.getElementById("q");
      if (input) { e.preventDefault(); input.focus(); input.select(); }
    }
    if (e.key === "Enter") {
      var el = document.activeElement;
      if (el && el.getAttribute && el.getAttribute("data-act") === "open") {
        e.preventDefault();
        openFile(el.getAttribute("data-id"));
        return;
      }
    }
    if (e.key === "Escape") {
      var active = document.activeElement;
      if (active && active.id === "q") { active.blur(); }
    }
  }

  function toggleStar(id) {
    if (!id) return;
    var i = state.stars.indexOf(id);
    if (i > -1) { state.stars.splice(i, 1); toast(t("toast_removed")); }
    else { state.stars.push(id); toast(t("toast_saved")); }
    writeJSON(LS.stars, state.stars);
    renderMain();
  }

  function openFile(id) {
    var entry = state.index && state.index.byId.get(id);
    if (!entry) return;
    var node = entry.node;
    if (node.type === "folder") { go("#/f/" + node.id); return; }
    state.recent = [{ id: node.id, at: Date.now() }].concat(
      state.recent.filter(function (r) { return r.id !== node.id; })
    ).slice(0, 8);
    writeJSON(LS.recent, state.recent);
    if (node.labUrl) { window.open(node.labUrl, "_blank", "noopener"); return; }
    window.open(driveViewUrl(node.id), "_blank", "noopener");
  }

  /* ------------------------------------------------- alerts & reminders -- */

  function L(ar, en) { return state.lang === "ar" ? ar : en; }

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function daysUntil(dateStr) {
    var a = new Date(todayStr() + "T00:00:00");
    var b = new Date(dateStr + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }

  function computeAlerts() {
    var files = state.index ? state.index.files : [];
    var seen = readJSON(LS.seen, null);
    if (!Array.isArray(seen)) {
      /* first visit: everything currently in the library counts as read */
      seen = files.map(function (e) { return e.node.id; });
      writeJSON(LS.seen, seen);
    }
    var seenSet = {};
    seen.forEach(function (id) { seenSet[id] = true; });
    state.newFiles = files.filter(function (e) { return !seenSet[e.node.id] && !e.node.labUrl; });

    var annSeen = readJSON(LS.annSeen, []);
    state.newAnn = (state.sheet.announcements || []).filter(function (a) { return annSeen.indexOf(a.id) === -1; });
    state.reminders = readJSON(LS.reminders, []);
    if (!Array.isArray(state.reminders)) state.reminders = [];
    state.dueReminders = state.reminders.filter(function (r) { return !r.done && daysUntil(r.date) <= 1; });
  }

  function alertCount() {
    return (state.newFiles || []).length + (state.newAnn || []).length + (state.dueReminders || []).length;
  }

  function markAllRead() {
    var ids = state.index ? state.index.files.map(function (e) { return e.node.id; }) : [];
    writeJSON(LS.seen, ids);
    writeJSON(LS.annSeen, (state.sheet.announcements || []).map(function (a) { return a.id; }));
    computeAlerts();
    updateBadge();
    renderMain();
  }

  function updateBadge() {
    var n = alertCount();
    var el = document.querySelector(".bell__badge");
    if (el) { el.textContent = n > 99 ? "99+" : String(n); el.hidden = n === 0; }
    try {
      if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); }
    } catch (err) {}
  }

  function notifSupported() { return typeof Notification !== "undefined"; }

  function showNotice(title, body, tag) {
    if (!notifSupported() || Notification.permission !== "granted") return;
    var opts = { body: body, tag: tag || "fcai", icon: "./icons/icon-192.png", badge: "./icons/icon-192.png", lang: state.lang, dir: state.lang === "ar" ? "rtl" : "ltr" };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) { reg.showNotification(title, opts); })
          .catch(function () { try { new Notification(title, opts); } catch (e) {} });
      } else { new Notification(title, opts); }
    } catch (err) {}
  }

  /* Runs after each load/sync while the app is open. A static site cannot
     receive pushes in the background, so this is the honest limit. */
  function maybeNotify() {
    if (!notifSupported() || Notification.permission !== "granted") return;
    var parts = [];
    if (state.newFiles.length) parts.push(L(state.newFiles.length + " ملف جديد", state.newFiles.length + " new files"));
    if (state.newAnn.length) parts.push(L(state.newAnn.length + " إعلان جديد", state.newAnn.length + " new announcements"));
    if (state.dueReminders.length) parts.push(L(state.dueReminders.length + " تذكير قرب موعده", state.dueReminders.length + " reminders due"));
    if (!parts.length) return;
    var sig = parts.join("|") + "|" + todayStr();
    if (readJSON(LS.notifSig, "") === sig) return;
    writeJSON(LS.notifSig, sig);
    showNotice("FCAI Hub", parts.join(" · "), "fcai-alerts");
  }

  function enableNotifications() {
    if (!notifSupported()) { toast(L("المتصفح ده مش بيدعم الإشعارات", "This browser does not support notifications")); return; }
    var done = function (perm) {
      if (perm === "granted") {
        showNotice("FCAI Hub", L("الإشعارات اشتغلت ✅", "Notifications are on ✅"), "fcai-test");
        toast(L("الإشعارات اتفعلت", "Notifications enabled"));
      } else {
        toast(L("الإشعارات مرفوضة من إعدادات المتصفح", "Notifications are blocked in browser settings"));
      }
      renderMain();
    };
    try {
      /* Old Safari: requestPermission() takes a callback and returns
         undefined instead of a Promise — handle both shapes. */
      var pr = Notification.requestPermission(done);
      if (pr && pr.then) pr.then(done);
    } catch (err) { done("default"); }
  }

  function addReminder() {
    var title = (document.getElementById("remTitle") || {}).value || "";
    var date = (document.getElementById("remDate") || {}).value || "";
    if (!title.trim() || !date) { toast(L("اكتب اسم التذكير والتاريخ", "Enter a title and a date")); return; }
    var list = readJSON(LS.reminders, []);
    list.push({ id: "r" + Date.now(), title: title.trim().slice(0, 80), date: date, done: false });
    list.sort(function (a, b) { return a.date.localeCompare(b.date); });
    writeJSON(LS.reminders, list);
    computeAlerts(); updateBadge(); renderMain();
    toast(L("التذكير اتضاف", "Reminder added"));
  }

  function reminderAction(id, what) {
    var list = readJSON(LS.reminders, []);
    list = what === "del" ? list.filter(function (r) { return r.id !== id; })
      : list.map(function (r) { if (r.id === id) r.done = !r.done; return r; });
    writeJSON(LS.reminders, list);
    computeAlerts(); updateBadge(); renderMain();
  }

  function alertsView() {
    var perm = notifSupported() ? Notification.permission : "unsupported";
    var html = '<div class="section__head"><h1 class="section__title">' + esc(L("التنبيهات", "Alerts")) + "</h1>" +
      '<p class="section__hint">' + (alertCount() ? esc(alertCount() + " " + L("جديد", "new")) : esc(L("مفيش جديد", "All caught up"))) + "</p></div>";

    html += '<div class="panel notif">' +
      '<div class="notif__text"><strong>' + esc(L("إشعارات الجهاز", "Device notifications")) + "</strong>" +
      "<span>" + esc(perm === "granted" ? L("شغالة. هتوصلك لما الموقع يكون مفتوح أو متثبت وفيه ملفات جديدة أو تذكير قرب.", "On. You get them when the app is open or installed and there are new files or due reminders.")
        : perm === "denied" ? L("مقفولة من إعدادات المتصفح. افتحها من إعدادات الموقع.", "Blocked in browser settings. Allow them in the site settings.")
        : perm === "unsupported" ? L("المتصفح ده مش بيدعم الإشعارات.", "This browser does not support notifications.")
        : L("فعّلها عشان تتنبه بالملفات الجديدة والتذكيرات.", "Turn them on to hear about new files and reminders.")) + "</span></div>" +
      (perm === "default" ? '<button class="btn btn--primary btn--sm" data-act="notif-enable">' + icon("bell") + esc(L("فعّل", "Enable")) + "</button>" : "") +
      (alertCount() ? '<button class="btn btn--sm" data-act="alerts-read">' + icon("check") + esc(L("علّم الكل مقروء", "Mark all read")) + "</button>" : "") +
      "</div>";

    var ann = (state.sheet.announcements || []).slice().sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return String(b.date).localeCompare(String(a.date));
    });
    if (ann.length) {
      html += '<section class="section"><div class="section__head"><h2 class="section__title">' + esc(t("sec_announcements")) +
        '</h2></div><div class="alerts">' + ann.slice(0, 10).map(announcementCard).join("") + "</div></section>";
    }

    html += '<section class="section"><div class="section__head"><h2 class="section__title">' + esc(L("ملفات جديدة", "New files")) + "</h2>" +
      '<p class="section__hint">' + esc((state.newFiles || []).length + " " + L("ملف", "files")) + "</p></div>";
    if (!state.newFiles.length) {
      html += '<div class="panel panel--empty">' + esc(L("مفيش ملفات جديدة من آخر زيارة. أي ملف يتضاف على الدرايف هيظهر هنا بعد المزامنة.", "No new files since your last visit. Files added to Drive show up here after a sync.")) + "</div>";
    } else {
      var bySubject = {};
      state.newFiles.forEach(function (e) { var s = e.trail[1] ? e.trail[1].name : ""; (bySubject[s] = bySubject[s] || []).push(e); });
      Object.keys(bySubject).forEach(function (s) {
        html += '<h3 class="subhead">' + esc(s) + ' <span class="chip__count">' + bySubject[s].length + "</span></h3><div class=\"items\">" +
          bySubject[s].slice(0, 15).map(function (e) { return fileRow(e, { showTrail: true }); }).join("") + "</div>";
      });
    }
    html += "</section>";

    html += '<section class="section"><div class="section__head"><h2 class="section__title">' + esc(L("تذكيرات المواعيد", "Deadline reminders")) + "</h2>" +
      '<p class="section__hint">' + esc(L("محفوظة على جهازك بس", "Saved on this device only")) + "</p></div>" +
      '<div class="panel remform"><input id="remTitle" class="input" type="text" maxlength="80" placeholder="' + esc(L("مثلا: تسليم سكشن ماث", "e.g. Math assignment due")) + '" />' +
      '<input id="remDate" class="input" type="date" min="' + todayStr() + '" />' +
      '<button class="btn btn--primary" data-act="rem-add">' + icon("plus") + esc(L("أضف", "Add")) + "</button></div>";
    if (state.reminders.length) {
      html += '<div class="items rems">' + state.reminders.map(function (r) {
        var d = daysUntil(r.date);
        var when = d < 0 ? L("فات من " + (-d) + " يوم", (-d) + "d overdue") : d === 0 ? L("النهاردة", "Today") : d === 1 ? L("بكرة", "Tomorrow") : L("بعد " + d + " يوم", "in " + d + " days");
        return '<div class="item rem' + (r.done ? " is-done" : "") + (!r.done && d <= 1 ? " is-due" : "") + '">' +
          '<button class="rem__check" data-act="rem-done" data-id="' + esc(r.id) + '" aria-label="done">' + (r.done ? icon("check") : "") + "</button>" +
          '<div class="item__main"><div class="item__name">' + esc(r.title) + '</div><div class="item__meta"><span dir="ltr">' + esc(r.date) + "</span><span>" + esc(when) + "</span></div></div>" +
          '<button class="item__star" data-act="rem-del" data-id="' + esc(r.id) + '" aria-label="delete">' + icon("trash") + "</button></div>";
      }).join("") + "</div>";
    }
    return html + "</section>";
  }

  /* ----------------------------------------------------- study assistant -- */

  function normAr(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[إأآا]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^a-z0-9\u0600-\u06FF ]+/g, " ");
  }

  var STOP = { "ايه": 1, "ما": 1, "ماذا": 1, "مين": 1, "ليه": 1, "امتى": 1, "فين": 1, "كام": 1, "هو": 1, "هي": 1, "ازاي": 1, "في": 1, "من": 1, "علي": 1, "على": 1, "ده": 1, "دي": 1, "the": 1, "what": 1, "is": 1, "how": 1, "of": 1, "and": 1, "to": 1, "a": 1, "عن": 1, "لو": 1, "ممكن": 1, "شرح": 0 };

  function findRelated(question, subjectName) {
    var tokens = normAr(question).split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; });
    if (!tokens.length || !state.index) return [];
    var scored = [];
    state.index.files.forEach(function (e) {
      if (subjectName && (!e.trail[1] || e.trail[1].name !== subjectName)) return;
      /* A file only counts if a question word matches its NAME, not just
         the subject folder — otherwise every file of a subject looks
         "related" and the suggestions are meaningless. */
      var nameHay = normAr(e.node.name);
      var trailHay = normAr(e.trail.slice(1).map(function (n) { return n.name; }).join(" "));
      var nameWords = nameHay.split(/\s+/);
      var trailWords = trailHay.split(/\s+/);
      var nameScore = 0, trailScore = 0;
      tokens.forEach(function (w) {
        var pts = w.length > 3 ? 2 : 1;
        /* Short words match whole words only: "ما" must not match "ماث". */
        var inName = w.length > 3 ? nameHay.indexOf(w) > -1 : nameWords.indexOf(w) > -1;
        var inTrail = w.length > 3 ? trailHay.indexOf(w) > -1 : trailWords.indexOf(w) > -1;
        if (inName) nameScore += pts;
        else if (inTrail) trailScore += pts;
      });
      if (nameScore > 0) scored.push({ e: e, s: nameScore * 2 + trailScore });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 6).map(function (x) { return x.e; });
  }

  function chatMd(text) {
    /* Keep code blocks out while formatting the rest, so <br> and bold
       never leak inside <pre>. Consecutive "- " lines become one <ul>. */
    var blocks = [];
    var out = esc(text).replace(/```([\s\S]*?)```/g, function (m, c) {
      blocks.push('<pre dir="ltr">' + c.replace(/^\n+|\n+$/g, "") + "</pre>");
      return "\u0000" + (blocks.length - 1) + "\u0000";
    });
    out = out
      .replace(/`([^`\n]+)`/g, '<code dir="ltr">$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/^#{1,6}[ \t]+(.+)$/gm, '<strong class="msg__h">$1</strong>')
      .replace(/^[ \t]*---+[ \t]*$/gm, "<hr>");
    out = out.replace(/((?:^[ \t]*[-*] .+(?:\n|$))+)/gm, function (m) {
      var items = m.replace(/^[ \t]*[-*] (.+)$/gm, "<li>$1</li>").replace(/\n/g, "");
      return "<ul>" + items + "</ul>";
    });
    out = out.replace(/\n/g, "<br>");
    out = out.replace(/\u0000(\d+)\u0000/g, function (m, i) { return blocks[+i]; });
    return out;
  }

  function llmLinks(question, subjectName) {
    var prompt = (subjectName ? "[" + subjectName + "] " : "") + question + (state.lang === "ar" ? " (اشرحلي ببساطة بالمصري وبمثال)" : " (explain simply with an example)");
    return '<div class="msg__links">' +
      '<a class="btn btn--sm" target="_blank" rel="noopener" href="https://chatgpt.com/?q=' + encodeURIComponent(prompt) + '">ChatGPT ' + icon("external") + "</a>" +
      '<button class="btn btn--sm" data-act="copy-gemini" data-prompt="' + esc(prompt) + '">Gemini ' + icon("external") + "</button></div>";
  }

  function chatMessageHtml(m) {
    var refs = (m.refs || []).map(function (id) { return state.index && state.index.byId.get(id); }).filter(Boolean);
    return '<div class="msg msg--' + m.role + '">' +
      '<div class="msg__bubble">' + (m.role === "bot" ? chatMd(m.text) : esc(m.text)) +
      (m.links ? llmLinks(m.q || "", m.subject || "") : "") + "</div>" +
      (refs.length ? '<div class="msg__refs"><span class="msg__refs-label">' + esc(L("ملفات ممكن تفيدك", "Related files")) + '</span><div class="items">' +
        refs.map(function (e) { return fileRow(e, { showTrail: true }); }).join("") + "</div></div>" : "") +
      "</div>";
  }

  function chatLogHtml() {
    if (!state.chat.length) {
      var ex = [L("اشرحلي التفاضل بتاع ماث 1", "Explain derivatives (Math 1)"), L("ايه الفرق بين الـ Voltage والـ Current؟", "Voltage vs current?"), L("فين ملخصات الفيزياء؟", "Where are the physics summaries?")];
      return '<div class="chat__empty">' + icon("bot") + "<h2>" + esc(L("اسألني في المنهج", "Ask me about your courses")) + "</h2>" +
        "<p>" + esc(L("بشرح الأفكار وبدلك على الملفات المناسبة من مكتبتك.", "I explain ideas and point you to matching files in your library.")) + "</p>" +
        '<div class="chips">' + ex.map(function (q) { return '<button class="chip" data-act="ask-example" data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div></div>";
    }
    return state.chat.map(chatMessageHtml).join("") + (state.asking ? '<div class="msg msg--bot"><div class="msg__bubble typing"><i></i><i></i><i></i></div></div>' : "");
  }

  function askView() {
    var subs = (CFG.SUBJECTS || []).map(function (s) {
      var name = s.ar;
      return '<option value="' + esc(name) + '"' + (state.askSubject === name ? " selected" : "") + ">" + esc(state.lang === "ar" ? s.ar : s.en) + "</option>";
    }).join("");
    return '<div class="chat">' +
      '<div class="chat__head"><div><h1 class="section__title">' + esc(L("مساعد المذاكرة", "Study assistant")) + "</h1>" +
      '<p class="section__hint">' + esc(L("إجابات بالذكاء الاصطناعي ممكن تغلط. راجع المحاضرة.", "AI answers can be wrong. Check your lectures.")) + "</p></div>" +
      '<div class="chat__tools"><select class="select" data-act="ask-subject" aria-label="subject"><option value="">' + esc(L("كل المواد", "All subjects")) + "</option>" + subs + "</select>" +
      (state.chat.length ? '<button class="btn btn--sm" data-act="ask-clear">' + icon("trash") + esc(L("مسح", "Clear")) + "</button>" : "") + "</div></div>" +
      '<div class="chat__log" id="chatlog" aria-live="polite">' + chatLogHtml() + "</div>" +
      '<form class="chat__form" data-act="ask-form"><input id="askq" class="input" type="text" maxlength="600" autocomplete="off" placeholder="' +
        esc(L("اكتب سؤالك هنا…", "Type your question…")) + '" /><button class="btn btn--primary" type="submit" aria-label="send">' + icon("send") + "</button></form></div>";
  }

  function renderChat() {
    var log = document.getElementById("chatlog");
    if (!log) return;
    log.innerHTML = chatLogHtml();
    log.scrollTop = log.scrollHeight;
    writeJSON(LS.chat, state.chat.slice(-20));
    renderMath();
  }

  function sendQuestion(q) {
    q = String(q || "").trim();
    if (!q || state.asking) return;
    var subj = state.askSubject || "";
    state.chat.push({ role: "user", text: q });
    state.asking = true;
    renderChat();
    var refs = findRelated(q, subj).map(function (e) { return e.node.id; });

    function done(text, withLinks) {
      state.asking = false;
      state.chat.push({ role: "bot", text: text, refs: refs, links: !!withLinks, q: q, subject: subj });
      renderChat();
    }
    function fallback(reason) {
      var intro = reason === "daily_limit"
        ? L("وصلنا للحد اليومي للمساعد. دي أقرب ملفات من مكتبتك، وتقدر تسأل ChatGPT أو Gemini من تحت.", "Daily assistant limit reached. Here are the closest files from your library; you can also ask ChatGPT or Gemini below.")
        : reason === "ai_error"
        ? L("حصل عطل مؤقت في المساعد، جرّب سؤالك تاني بعد شوية. دي أقرب ملفات من مكتبتك لسؤالك.", "The assistant hit a temporary error, please try again shortly. Here are the closest files in your library.")
        : L("المساعد الذكي لسه مش متفعل على الموقع. دي أقرب ملفات من مكتبتك لسؤالك، وتقدر تكمل مع ChatGPT أو Gemini من تحت.", "The built-in AI is not switched on yet. Here are the closest files in your library; you can continue with ChatGPT or Gemini below.");
      done(refs.length ? intro : intro + "\n" + L("مفيش ملف اسمه قريب من سؤالك.", "No file name matches your question."), true);
    }

    if (!(CFG.AI && CFG.AI.enabled) || !CFG.API_URL) { setTimeout(function () { fallback("ai_disabled"); }, 250); return; }
    API.ask(q, subj).then(function (res) {
      if (res && res.answer) done(res.answer, false); else fallback("ai_error");
    }).catch(function (err) {
      fallback(err && err.message === "daily_limit" ? "daily_limit" : (err && err.message === "ai_disabled" ? "ai_disabled" : "ai_error"));
    });
  }

  /* --------------------------------------------------------------- views -- */

  function renderMain() {
    var main = document.getElementById("main");
    if (!main) return;
    var r = route();

    if (state.loading) { main.innerHTML = loadingView(); return; }
    if (!state.index) { main.innerHTML = errorView(); return; }

    var html;
    if (r.name === "folder") html = folderView(r.id);
    else if (r.name === "browse") html = browseView();
    else if (r.name === "category") html = categoryView(r.key);
    else if (r.name === "saved") html = savedView();
    else if (r.name === "alerts") html = alertsView();
    else if (r.name === "ask") html = askView();
    else if (r.name === "about") html = window.AboutView ? window.AboutView.render() : "";
    else if (r.name === "explain") html = !window.ExplainView ? "" : (r.idx >= 0 ? window.ExplainView.subject(state.lang, esc, icon, r.idx) : window.ExplainView.home(state.lang, esc, icon));
    else if (r.name === "search") html = searchView(r.q);
    else if (r.name === "gpa") html = window.GPAView ? window.GPAView.render(state.lang, t, esc) : "";
    else html = homeView();

    main.innerHTML = html;
    if (r.name === "ask") { var lg = document.getElementById("chatlog"); if (lg) lg.scrollTop = lg.scrollHeight; renderMath(); }
    if (r.name === "gpa" && window.GPAView) window.GPAView.mount(main);
  }

  function loadingView() {
    var blocks = "";
    for (var i = 0; i < 6; i++) blocks += '<div class="skeleton" style="height:150px"></div>';
    return '<div class="skeleton" style="height:170px;margin-bottom:16px"></div>' +
      '<div class="grid">' + blocks + "</div>";
  }

  function errorView() {
    return '<div class="empty"><p class="empty__title">' + esc(t("banner_error")) + "</p>" +
      "<p>" + esc(state.error || "") + "</p>" +
      '<p style="margin-top:14px"><button class="btn btn--primary" data-act="retry">' + icon("refresh") +
      esc(t("retry")) + "</button></p></div>";
  }

  function banners() {
    var out = "";
    if (state.source === "snapshot" && state.generated) {
      out += '<div class="banner banner--info">' + icon("info") + "<span>" + esc(t("banner_snapshot")) + " " + esc(fmtDate(state.generated)) + "</span></div>";
    }
    if (state.offline) {
      out += '<div class="banner">' + icon("wifi_off") + "<span>" + esc(t("banner_offline")) + "</span></div>";
    } else if (state.error) {
      out += '<div class="banner">' + icon("alert") + "<span>" + esc(t("banner_error")) + " " + esc(state.error) + "</span></div>";
    }
    return out;
  }

  function homeView() {
    var idx = state.index;
    var student = CFG.STUDENT || {};
    var name = student.name || "";
    var level = state.lang === "ar" ? (student.levelAr || "") : (student.levelEn || "");
    var faculty = state.lang === "ar" ? (student.facultyAr || "") : (student.facultyEn || "");
    var major = state.lang === "ar" ? (student.majorAr || "") : (student.majorEn || "");

    var html = banners();

    html += '<section class="hero">' +
      '<span class="hero__eyebrow">' + icon("spark") +
        esc((name ? t("hello") + " " + name + " · " : "") + faculty + (level ? " · " + level : "")) + "</span>" +
      '<h1 class="hero__title"><span>' + esc(t("hero_title")) + "</span></h1>" +
      '<p class="hero__text">' + esc(t("hero_text")) + "</p>" +
      '<div class="hero__meta">' +
        '<span class="pill">' + esc(t("chip_level")) + ": " + esc(level) + "</span>" +
        '<span class="pill">' + esc(t("chip_group")) + " " + esc(student.group || "—") + "</span>" +
        (major ? '<span class="pill">' + esc(major) + "</span>" : "") +
        '<span class="pill ' + (state.offline ? "pill--warn" : "pill--ok") + '"><span class="dot"></span>' +
          esc(state.updated ? relTime(state.updated) : t("loading")) + "</span>" +
      "</div>" +
      '<div class="stats">' +
        stat(idx.subjects.length, t("stat_subjects")) +
        stat(idx.totalFiles, t("stat_files")) +
        stat(totalHours(), t("stat_hours")) +
        stat(fmtSize(idx.totalSize), t("stat_size")) +
      "</div>" +
    "</section>";

    var announcements = (state.sheet.announcements || []).slice().sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return String(b.date).localeCompare(String(a.date));
    });
    if (announcements.length) {
      html += '<section class="section"><div class="section__head"><h2 class="section__title">' +
        esc(t("sec_announcements")) + '</h2></div><div class="alerts">' +
        announcements.slice(0, 4).map(announcementCard).join("") + "</div></section>";
    }

    var cats = Array.from(idx.categories.values()).sort(function (a, b) { return b.files.length - a.files.length; });
    if (cats.length) {
      html += '<section class="section"><div class="section__head"><h2 class="section__title">' +
        esc(t("sec_categories")) + "</h2><p class=\"section__hint\">" +
        (state.lang === "ar" ? "كل المواد مع بعض" : "across all subjects") + "</p></div><div class=\"chips\">" +
        cats.map(function (c) {
          return '<button class="chip" data-act="nav" data-href="#/c/' + encodeURIComponent(c.node.name) + '">' +
            esc(c.node.name) + '<span class="chip__count">' + c.files.length + "</span></button>";
        }).join("") + "</div></section>";
    }

    html += '<section class="section"><div class="section__head"><h2 class="section__title">' +
      esc(t("sec_subjects")) + "</h2><p class=\"section__hint\">" + idx.subjects.length + " " + esc(t("stat_subjects")) +
      "</p></div><div class=\"grid\">" + idx.subjects.map(subjectCard).join("") + "</div></section>";

    var recents = state.recent.map(function (r) { return idx.byId.get(r.id); }).filter(Boolean);
    if (recents.length) {
      html += '<section class="section"><div class="section__head"><h2 class="section__title">' +
        esc(t("sec_recent")) + "</h2></div><div class=\"items\">" +
        recents.map(function (entry) { return fileRow(entry, { showTrail: true }); }).join("") + "</div></section>";
    }

    return html;
  }

  function stat(num, label) {
    return '<div class="stat"><div class="stat__num" dir="auto">' + esc(num) + '</div><div class="stat__label">' + esc(label) + "</div></div>";
  }

  function announcementCard(a) {
    var tone = a.type === "warning" ? "warn" : a.type === "danger" || a.type === "exam" ? "danger" : a.type === "success" ? "ok" : "";
    var ic = tone === "warn" ? "alert" : tone === "danger" ? "alert" : tone === "ok" ? "check" : "info";
    return '<div class="alert ' + (tone ? "alert--" + tone : "") + '">' +
      '<div class="alert__icon">' + icon(ic) + "</div>" +
      '<div class="alert__body"><p class="alert__title">' + esc(a.title) +
        (a.date ? ' <span class="alert__date">' + esc(fmtDate(a.date)) + "</span>" : "") + "</p>" +
        (a.body ? '<p class="alert__text">' + esc(a.body) + "</p>" : "") +
        (a.link ? '<p style="margin:6px 0 0"><a class="btn btn--sm" href="' + esc(a.link) + '" target="_blank" rel="noopener">' +
          esc(t("open")) + icon("external") + "</a></p>" : "") +
      "</div></div>";
  }

  function subjectCard(node) {
    var count = state.index.counts.get(node.id) || 0;
    var cats = (node.children || []).filter(function (c) { return c.type === "folder"; }).slice(0, 3);
    var conf = subjectConf(node.id);
    var shown = conf ? (state.lang === "ar" ? conf.ar : conf.en) : node.name;
    return '<button class="subject" data-act="nav" data-href="#/f/' + esc(node.id) + '">' +
      '<span class="subject__top"><span class="subject__icon">' + icon("folder") + "</span>" +
        (conf && Number(conf.credits) > 0 ? '<span class="subject__hours">' + esc(hoursLabel(conf.credits)) + "</span>" : "") + "</span>" +
      '<span class="subject__name">' + esc(shown) + "</span>" +
      '<span class="subject__meta"><span>' + count + " " + esc(t("folder_files")) + "</span>" +
        ((node.children || []).length ? "<span>· " + (node.children || []).length + " " + esc(t("folder_folders")) + "</span>" : "") +
      "</span>" +
      '<span class="subject__cats">' + cats.map(function (c) {
        return '<span class="subject__cat">' + esc(c.name) + "</span>";
      }).join("") + "</span>" +
    "</button>";
  }

  function crumbs(trail, current) {
    var parts = ['<button data-act="nav" data-href="#/">' + icon("home") + " " + esc(t("home_crumb")) + "</button>"];
    trail.forEach(function (node, i) {
      parts.push('<span class="sep">' + icon("back", "flip") + "</span>");
      if (i === trail.length - 1) parts.push('<span class="current">' + esc(node.name) + "</span>");
      else parts.push('<button data-act="nav" data-href="#/f/' + esc(node.id) + '">' + esc(node.name) + "</button>");
    });
    if (current) {
      parts.push('<span class="sep">' + icon("back", "flip") + "</span>");
      parts.push('<span class="current">' + esc(current) + "</span>");
    }
    return '<div class="crumbs">' + parts.join("") + "</div>";
  }

  function toolbar(total) {
    var filters = [
      { k: "all", label: t("filter_all") },
      { k: "pdf", label: t("filter_pdf") },
      { k: "slides", label: t("filter_slides") },
      { k: "docs", label: t("filter_docs") },
      { k: "video", label: t("filter_video") },
      { k: "audio", label: t("filter_audio") },
      { k: "image", label: t("filter_image") },
      { k: "other", label: t("filter_other") }
    ];
    return '<div class="toolbar">' +
      '<div class="chips">' + filters.map(function (f) {
        return '<button class="chip' + (state.filter === f.k ? " is-active" : "") + '" data-act="filter" data-value="' + f.k + '">' +
          esc(f.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="toolbar__spacer"></div>' +
      (total ? '<span class="pill">' + total + " " + esc(t("folder_files")) + "</span>" : "") +
      '<select class="select" data-act="sort" aria-label="' + esc(t("sort")) + '">' +
        ["name", "date", "size", "type"].map(function (s) {
          return '<option value="' + s + '"' + (state.sort === s ? " selected" : "") + ">" + esc(t("sort_" + s)) + "</option>";
        }).join("") + "</select>" +
      '<div class="seg">' +
        '<button data-act="layout" data-value="grid" aria-pressed="' + (state.layout === "grid") + '" title="' + esc(t("view_grid")) + '">' + icon("grid") + "</button>" +
        '<button data-act="layout" data-value="list" aria-pressed="' + (state.layout === "list") + '" title="' + esc(t("view_list")) + '">' + icon("list") + "</button>" +
      "</div></div>";
  }

  function sortEntries(list) {
    var copy = list.slice();
    copy.sort(function (a, b) {
      var an = a.node, bn = b.node;
      if (state.sort === "date") return String(bn.updated || "").localeCompare(String(an.updated || ""));
      if (state.sort === "size") return (Number(bn.size) || 0) - (Number(an.size) || 0);
      if (state.sort === "type") {
        var ak = fileKind(an.mime, an.name), bk = fileKind(bn.mime, bn.name);
        if (ak !== bk) return ak.localeCompare(bk);
      }
      return String(an.name).localeCompare(String(bn.name), state.lang === "ar" ? "ar" : "en", { numeric: true });
    });
    return copy;
  }

  function filterEntries(list) {
    if (state.filter === "all") return list;
    return list.filter(function (e) {
      return KIND_GROUP[fileKind(e.node.mime, e.node.name)] === state.filter;
    });
  }

  function folderView(id) {
    var entry = state.index.byId.get(id);
    if (!entry) {
      return '<div class="empty"><p class="empty__title">' + esc(t("empty_title")) + "</p>" +
        '<p><a class="btn btn--sm" href="#/">' + esc(t("home_crumb")) + "</a></p></div>";
    }
    var node = entry.node;
    var trail = entry.trail.concat([node]);
    var children = node.children || [];
    var subfolders = children.filter(function (c) { return c.type === "folder"; });
    var files = filterEntries(children.filter(function (c) { return c.type === "file"; })
      .map(function (c) { return { node: c, trail: trail }; }));

    var html = crumbs(trail.slice(1));
    html += '<div class="folder-head"><span class="folder-head__icon">' + icon("folder") + "</span>" +
      '<div><h1 class="folder-head__title">' + esc(node.name) + "</h1>" +
      '<div class="folder-head__meta"><span>' + (state.index.counts.get(node.id) || 0) + " " + esc(t("folder_files")) + "</span>" +
      (subfolders.length ? "<span>· " + subfolders.length + " " + esc(t("folder_folders")) + "</span>" : "") +
      "<span>· " + esc(t("stat_updated")) + " " + esc(relTime(state.updated)) + "</span></div></div>" +
      '<a class="btn btn--sm" style="margin-inline-start:auto" href="' + esc(driveFolderUrl(node.id)) +
        '" target="_blank" rel="noopener">' + esc(t("open_drive")) + icon("external") + "</a></div>";

    var labCfg = CFG.LAB || { folders: [], base: "physics-1-lab/" };
    if (labCfg.folders && labCfg.folders.indexOf(node.id) > -1) {
      html += '<a class="lab-banner" href="' + esc(labCfg.base) + 'index.html">' +
        '<span class="lab-banner__title">' + esc(L("🧪 صفحات تجارب المعمل", "🧪 Physics lab pages")) + '</span>' +
        '<span class="lab-banner__text">' + esc(L("شرح كل تجربة وخطواتها والرسم التخيلي والمحاكاة — الـ 8 تجارب (4 ميكانيكا + 4 حرارة)", "Each experiment explained with steps, diagrams and simulations — 8 experiments (4 mechanics + 4 heat)")) + '</span></a>';
    }

    html += toolbar(files.length);

    if (!children.length) {
      return html + '<div class="empty"><p class="empty__title">' + esc(t("folder_empty")) + "</p><p>" + esc(t("folder_empty_text")) + "</p></div>";
    }

    if (subfolders.length) {
      html += '<div class="items items--grid" style="margin-bottom:14px">' +
        subfolders.map(function (f) { return folderRow({ node: f, trail: trail }); }).join("") + "</div>";
    }

    if (files.length) {
      html += '<div class="items ' + (state.layout === "grid" ? "items--grid" : "") + '">' +
        sortEntries(files).map(function (e) { return fileRow(e); }).join("") + "</div>";
    } else if (!subfolders.length) {
      html += '<div class="empty"><p class="empty__title">' + esc(t("empty_title")) + "</p><p>" + esc(t("empty_search")) + "</p></div>";
    }
    return html;
  }

  function browseView() {
    var idx = state.index;
    var cats = Array.from(idx.categories.values()).sort(function (a, b) { return b.files.length - a.files.length; });
    var html = '<div class="section__head"><h1 class="section__title">' + esc(t("sec_subjects")) + "</h1>" +
      '<p class="section__hint">' + idx.totalFiles + " " + esc(t("stat_files")) + "</p></div>";
    html += '<div class="grid">' + idx.subjects.map(subjectCard).join("") + "</div>";
    if (cats.length) {
      html += '<section class="section"><div class="section__head"><h2 class="section__title">' + esc(t("sec_categories")) + "</h2></div>" +
        '<div class="chips">' + cats.map(function (c) {
          return '<button class="chip" data-act="nav" data-href="#/c/' + encodeURIComponent(c.node.name) + '">' +
            esc(c.node.name) + '<span class="chip__count">' + c.files.length + "</span></button>";
        }).join("") + "</div></section>";
    }
    return html;
  }

  function categoryView(key) {
    var bucket = state.index.categories.get(key) || null;
    if (!bucket) {
      return '<div class="empty"><p class="empty__title">' + esc(t("empty_title")) + "</p>" +
        '<p><a class="btn btn--sm" href="#/browse">' + esc(t("nav_browse")) + "</a></p></div>";
    }
    var groups = {};
    bucket.files.forEach(function (e) {
      var subject = e.trail[1] ? e.trail[1].name : "";
      (groups[subject] = groups[subject] || []).push(e);
    });
    var html = '<div class="crumbs"><button data-act="nav" data-href="#/browse">' + icon("home") + " " + esc(t("nav_browse")) + "</button>" +
      '<span class="sep">' + icon("back", "flip") + '</span><span class="current">' + esc(key) + "</span></div>";
    html += '<div class="folder-head"><span class="folder-head__icon">' + icon("folder") + "</span>" +
      '<div><h1 class="folder-head__title">' + esc(key) + "</h1><div class=\"folder-head__meta\"><span>" +
      bucket.files.length + " " + esc(t("folder_files")) + "</span><span>· " + Object.keys(groups).length + " " + esc(t("stat_subjects")) + "</span></div></div></div>";
    html += toolbar(bucket.files.length);
    Object.keys(groups).sort().forEach(function (subject) {
      html += '<section class="section"><div class="section__head"><h3 class="section__title">' + esc(subject) + "</h3></div>" +
        '<div class="items ' + (state.layout === "grid" ? "items--grid" : "") + '">' +
        sortEntries(filterEntries(groups[subject])).map(function (e) { return fileRow(e); }).join("") + "</div></section>";
    });
    return html;
  }

  function searchView(q) {
    var needle = normAr(String(q || "").trim());
    if (!needle) return '<div class="empty"><p class="empty__title">' + esc(t("search_title")) + "</p></div>";
    var results = allFilesFlat().filter(function (e) {
      if (normAr(e.node.name).indexOf(needle) > -1) return true;
      return e.trail.some(function (n) { return normAr(n.name).indexOf(needle) > -1; });
    });
    var html = '<div class="section__head"><h1 class="section__title">' + esc(t("search_title")) + ": " + esc(q) + "</h1>" +
      '<p class="section__hint">' + results.length + " " + esc(t("search_count")) + "</p></div>";
    if (!results.length) {
      return html + '<div class="empty"><p class="empty__title">' + esc(t("empty_title")) + "</p><p>" + esc(t("empty_search")) + "</p></div>";
    }
    return html + '<div class="items">' + sortEntries(results).slice(0, 200).map(function (e) {
      return fileRow(e, { showTrail: true });
    }).join("") + "</div>";
  }

  function savedView() {
    var entries = state.stars.map(function (id) { return state.index.byId.get(id); }).filter(Boolean);
    var html = '<div class="section__head"><h1 class="section__title">' + esc(t("saved_title")) + "</h1>" +
      '<p class="section__hint">' + esc(t("saved_hint")) + "</p></div>";
    if (!entries.length) {
      return html + '<div class="empty"><p class="empty__title">' + esc(t("empty_saved_title")) + "</p><p>" + esc(t("empty_saved")) + "</p></div>";
    }
    return html + '<div class="items ' + (state.layout === "grid" ? "items--grid" : "") + '">' +
      entries.map(function (e) { return fileRow(e, { showTrail: true }); }).join("") + "</div>";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
