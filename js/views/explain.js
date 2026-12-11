/* ==========================================================================
   FCAI Hub (rebuild) — explain view (#/explain, #/explain/:idx).
   YouTube videos matched to each subject's chapters (data/explain.js,
   imported as an ES module here — the old app loaded it as a global).
   Data shape (verified against the real file): EXPLAIN_DATA.subjects[] =
   {id, ar, en, ch: [{ar, en, parts: [{ar, v: [{id, t, c, d}]}]}]}.
   8 subjects, 50 chapters, 102 parts, 161 videos.
   List: subject cards with chapter/video counts. Detail: chapters with
   their parts and videos, each a real YouTube link. Back link → list.
   ========================================================================== */

import { EXPLAIN_DATA } from "../../data/explain.js";
import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { icon } from "../lib/icons.js";

function subjectName(s, lang) {
  return lang === "ar" ? s.ar || s.en : s.en || s.ar;
}

function chapterName(ch, lang) {
  return lang === "ar" ? ch.ar || ch.en : ch.en || ch.ar;
}

function ytUrl(id) {
  return "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
}

export function renderExplain(state, idx) {
  const lang = state.lang;
  const list = EXPLAIN_DATA && Array.isArray(EXPLAIN_DATA.subjects) ? EXPLAIN_DATA.subjects : [];
  const head = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "explain_title"))}</h1>
  <p class="section__hint">${esc(t(lang, "explain_lead"))}</p></div>`;

  if (idx === -1 || idx === undefined || idx === null || !list[idx]) {
    return head + `<div class="grid">${list
      .map((s, i) => {
        const chapters = s.ch || [];
        const videos = chapters.reduce(
          (n, c) => n + (c.parts || []).reduce((m, p) => m + (p.v ? p.v.length : 0), 0),
          0,
        );
        return `<a class="subject" href="#/explain/${i}" data-testid="explain-card">
          <span class="subject__top"><span class="subject__icon">${icon("play_circle")}</span></span>
          <span class="subject__name">${esc(subjectName(s, lang))}</span>
          <span class="subject__meta"><span>${chapters.length} ${esc(t(lang, "explain_chapters"))} · ${videos} ${esc(t(lang, "explain_videos"))}</span></span>
        </a>`;
      })
      .join("")}</div>`;
  }

  const s = list[idx];
  let html = head +
    `<a class="back-link" href="#/explain">${icon("back")}${esc(t(lang, "explain_title"))}</a>` +
    `<h2 class="section__title">${esc(subjectName(s, lang))}</h2>` +
    `<p class="section__hint">${esc(t(lang, "explain_lead_subject"))}</p>`;
  (s.ch || []).forEach((ch) => {
    const parts = ch.parts || [];
    html += `<section class="section"><div class="section__head"><h2 class="section__title">${esc(chapterName(ch, lang))}</h2></div>`;
    if (!parts.length) {
      html += `<p class="panel__text">${esc(t(lang, "explain_no_video"))}</p>`;
    } else {
      parts.forEach((p) => {
        const videos = p.v || [];
        html += `<h3 class="explain__part">${esc(p.ar)}</h3>`;
        if (!videos.length) {
          html += `<p class="panel__text">${esc(t(lang, "explain_no_video"))}</p>`;
        } else {
          html += `<div class="items">${videos
            .map(
              (v) => `<a class="file-row" href="${ytUrl(v.id)}" target="_blank" rel="noopener" data-testid="explain-video">
                <div class="file-row__icon kind-vid">${icon("play")}</div>
                <div class="file-row__body">
                  <span class="file-row__name">${esc(v.t || v.id)}</span>
                  <div class="file-row__meta">${esc([v.c, v.d].filter(Boolean).join(" · "))}</div>
                </div>
                <span class="file-row__go">${icon("external")}</span>
              </a>`,
            )
            .join("")}</div>`;
        }
      });
    }
    html += `</section>`;
  });
  return html;
}
