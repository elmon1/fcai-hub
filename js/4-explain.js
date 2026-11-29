/* FCAI Hub — Explanation section (YouTube videos per subject / chapter / part).
   Data: data/explain.js (window.EXPLAIN_DATA). Each video opens on YouTube. */
(function () {
  "use strict";

  function yt(id) { return "https://www.youtube.com/watch?v=" + encodeURIComponent(id); }
  function ytSearch(q) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q); }

  function countVideos(s) {
    var n = 0;
    s.ch.forEach(function (c) { c.parts.forEach(function (p) { n += p.v.length; }); });
    return n;
  }

  function home(lang, esc, icon) {
    var D = window.EXPLAIN_DATA || { subjects: [] };
    var ar = lang === "ar";
    var cards = D.subjects.map(function (s, i) {
      return '<a class="subject" href="#/explain/' + i + '">' +
        '<span class="subject__top"><span class="subject__icon">' + icon("play") + "</span></span>" +
        '<span class="subject__name">' + esc(ar ? s.ar : s.en) + "</span>" +
        '<span class="subject__meta"><span>' + s.ch.length + (ar ? " فصل" : " chapters") + "</span>" +
        "<span>· " + countVideos(s) + (ar ? " فيديو" : " videos") + "</span></span></a>";
    }).join("");
    return '<section class="explain">' +
      '<h1 class="explain__title">' + icon("play") + " " + esc(ar ? "الشرح" : "Explanations") + "</h1>" +
      '<p class="explain__lead">' + esc(ar
        ? "فيديوهات يوتيوب مطابقة لمحتوى كل مادة، مقسمة بالفصل والجزء. اضغط على أي عنوان يفتح على يوتيوب."
        : "YouTube videos matched to each subject's content, split by chapter and part. Tap a title to open it on YouTube.") + "</p>" +
      '<div class="grid">' + cards + "</div></section>";
  }

  function subject(lang, esc, icon, idx) {
    var D = window.EXPLAIN_DATA || { subjects: [] };
    var s = D.subjects[idx];
    var ar = lang === "ar";
    if (!s) return home(lang, esc, icon);
    var chs = s.ch.map(function (c, ci) {
      var parts = c.parts.map(function (p) {
        var vids = p.v.map(function (v) {
          return '<a class="vid" href="' + yt(v.id) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="vid__play">' + icon("play") + "</span>" +
            '<span class="vid__body"><span class="vid__t" dir="auto">' + esc(v.t) + "</span>" +
            '<span class="vid__m">' + (v.c ? esc(v.c) + " · " : "") + esc(v.d) + "</span></span></a>";
        }).join("");
        if (!p.v.length && p.q) {
          vids = '<a class="vid vid--search" href="' + ytSearch(p.q) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="vid__play">' + icon("search") + "</span>" +
            '<span class="vid__body"><span class="vid__t" dir="auto">' + esc(ar ? "لسه ملقتش فيديو متأكد منه، ابحث على يوتيوب" : "No verified video yet, search YouTube") + "</span></span></a>";
        }
        return '<div class="part"><h3 class="part__t">' + esc(p.ar) + "</h3>" + vids + "</div>";
      }).join("");
      return '<details class="chap"' + (ci === 0 ? " open" : "") + '><summary>' + esc(ar ? c.ar : c.en) +
        '<span class="chap__n">' + c.parts.length + (ar ? " جزء" : " parts") + "</span></summary>" + parts + "</details>";
    }).join("");
    return '<section class="explain">' +
      '<div class="crumbs"><a href="#/explain">' + icon("play") + " " + esc(ar ? "الشرح" : "Explanations") + "</a></div>" +
      '<h1 class="explain__title">' + esc(ar ? s.ar : s.en) + "</h1>" +
      '<p class="explain__lead">' + esc(ar ? "مرتبة حسب فصول المقرر. كل فيديو يفتح على يوتيوب." : "Ordered by the course chapters. Each video opens on YouTube.") + "</p>" +
      chs + "</section>";
  }

  window.ExplainView = { home: home, subject: subject };
})();
