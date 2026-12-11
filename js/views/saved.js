/* ==========================================================================
   FCAI Hub (rebuild) — saved view (#/saved). Starred files, newest first
   (the old app's sort). Stars are kept in state (store) and persisted to
   localStorage on toggle.
   ========================================================================== */

import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { fileRow, emptyState } from "./shared.js";

export function renderSaved(state) {
  const lang = state.lang;
  const idx = state.index;
  const entries = (state.stars || [])
    .map((id) => idx.byId.get(id))
    .filter((e) => e && e.node.type === "file")
    .sort((a, b) => String(b.node.updated || "").localeCompare(String(a.node.updated || "")));

  let html = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "saved_title"))}</h1>` +
    `<p class="section__hint" data-testid="section-hint">${esc(t(lang, "saved_hint"))}</p></div>`;

  if (!entries.length) {
    return html + emptyState(t(lang, "empty_saved_title"), t(lang, "empty_saved"), "bookmark");
  }
  return html + `<div class="items">${entries.map((e) => fileRow(e, lang, t, { showTrail: true })).join("")}</div>`;
}
