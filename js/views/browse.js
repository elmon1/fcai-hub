/* ==========================================================================
   FCAI Hub (rebuild) — browse view: all subjects, in config order.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { icon } from "../lib/icons.js";

function subjectConf(node) {
  return (CFG.SUBJECTS || []).find((s) => s.id === node.id) || null;
}

export function renderBrowse(state) {
  const lang = state.lang;
  const idx = state.index;
  return `
  <section class="section"><div class="section__head">
    <h1 class="section__title" data-testid="section-title">${esc(t(lang, "sec_subjects"))}</h1>
    <p class="section__hint">${idx.subjects.length} ${esc(t(lang, "stat_subjects"))}</p>
  </div>
  <div class="grid">${idx.subjects
    .map((node) => {
      const conf = subjectConf(node);
      const shown = conf ? (lang === "ar" ? conf.ar : conf.en) : node.name;
      const count = idx.counts.get(node.id) || 0;
      const hoursLabel =
        conf && Number(conf.credits) > 0
          ? lang === "ar"
            ? conf.credits === 1 ? "ساعة" : conf.credits === 2 ? "ساعتين" : `${conf.credits} ساعات`
            : `${conf.credits} ${conf.credits === 1 ? "hr" : "hrs"}`
          : "";
      return `
      <a class="subject" href="#/f/${esc(node.id)}" data-testid="subject-card">
        <span class="subject__top"><span class="subject__icon">${icon("folder")}</span>
        ${hoursLabel ? `<span class="subject__hours">${esc(hoursLabel)}</span>` : ""}</span>
        <span class="subject__name">${esc(shown)}</span>
        <span class="subject__meta"><span>${count} ${esc(t(lang, "stat_files"))}</span></span>
      </a>`;
    })
    .join("")}</div></section>`;
}
