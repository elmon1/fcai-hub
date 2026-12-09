/* ==========================================================================
   FCAI Hub (rebuild) — category view (#/c/:key).
   Files of one Drive category (3rd trail level) across all subjects,
   grouped by subject. Same behaviour as the old app.
   ========================================================================== */

import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { fileRow, emptyState, listToolbar, sortEntries } from "./shared.js";

export function renderCategory(state, key) {
  const lang = state.lang;
  const bucket = state.index.categories.get(key);
  if (!bucket || !bucket.files.length) {
    return `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(key)}</h1></div>` +
      emptyState(t(lang, "empty_title"), "", "search");
  }
  const files = sortEntries(bucket.files, state.sort);
  const subjects = {};
  files.forEach((e) => {
    const s = e.trail[1] ? e.trail[1].name : "";
    (subjects[s] = subjects[s] || []).push(e);
  });
  let html = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(key)}</h1>` +
    `<p class="section__hint" data-testid="section-hint">${bucket.files.length} ${esc(t(lang, "stat_files"))} · ${Object.keys(subjects).length} ${esc(t(lang, "stat_subjects"))}</p></div>`;
  html += listToolbar(state, lang, t, "");
  Object.keys(subjects).forEach((s) => {
    html += `<section class="section"><div class="section__head"><h2 class="section__title">${esc(s)}</h2></div>` +
      `<div class="items">${subjects[s].map((e) => fileRow(e, lang, t)).join("")}</div></section>`;
  });
  return html;
}
