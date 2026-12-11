/* ==========================================================================
   FCAI Hub (rebuild) — search view.
   Matches file names and trail folder names (Arabic-normalized), sorted
   by name, capped at 200 results — same behaviour as the old app.
   Rows are the shared fileRow (open on Drive / download / star).
   ========================================================================== */

import { translate as t } from "../i18n.js";
import { esc, normAr } from "../lib/format.js";
import { fileRow } from "./shared.js";

export function searchFiles(index, query) {
  const needle = normAr(String(query || "").trim());
  if (!needle || !index) return [];
  return index.files.filter((e) => {
    if (normAr(e.node.name).includes(needle)) return true;
    return e.trail.some((n) => normAr(n.name).includes(needle));
  });
}

export function renderSearch(state, query) {
  const lang = state.lang;
  const needle = normAr(String(query || "").trim());
  const head = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "search_title"))}${query ? `: ${esc(query)}` : ""}</h1>`;

  if (!needle) {
    return `${head}</div><div class="empty"><p class="empty__title" data-testid="empty-title">${esc(t(lang, "search_title"))}</p></div>`;
  }

  const results = searchFiles(state.index, query)
    .slice()
    .sort((a, b) =>
      String(a.node.name).localeCompare(String(b.node.name), lang === "ar" ? "ar" : "en", { numeric: true }),
    )
    .slice(0, 200);

  const headHtml = `${head}<p class="section__hint" data-testid="section-hint">${results.length} ${esc(t(lang, "search_count"))}</p></div>`;

  if (!results.length) {
    return `${headHtml}<div class="empty"><p class="empty__title" data-testid="empty-title">${esc(t(lang, "empty_title"))}</p><p>${esc(t(lang, "empty_search"))}</p></div>`;
  }
  return `${headHtml}<div class="items">${results.map((e) => fileRow(e, lang, t, { showTrail: true })).join("")}</div>`;
}
