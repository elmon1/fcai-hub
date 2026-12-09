/* ==========================================================================
   FCAI Hub (rebuild) — folder view (#/f/:id).
   Sub-folders first (sorted by name), then files (sort + filter toolbar).
   Physics 1 / lab folders show the lab banner (9 experiments).
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc, fmtSize } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { crumbs, listToolbar, filterChips, fileRow, folderRow, emptyState, sortEntries, filterEntries, labBanner } from "./shared.js";

export function renderFolder(state, id) {
  const lang = state.lang;
  const idx = state.index;
  const found = idx.byId.get(id);
  if (!found || found.node.type !== "folder") {
    return emptyState(t(lang, "empty_title"), "", "search");
  }
  const node = found.node;
  const trail = found.trail;
  const total = idx.counts.get(node.id) || 0;
  const kids = (node.children || []).map((c) => ({ node: c, trail: [...trail, node] }));
  const folders = kids.filter((e) => e.node.type === "folder").sort((a, b) => a.node.name.localeCompare(b.node.name, "ar"));
  const files = kids.filter((e) => e.node.type !== "folder");
  const shownFiles = sortEntries(filterEntries(files, state.filter), state.sort);
  const lab = CFG.LAB || {};
  const isLabFolder = (lab.folders || []).includes(node.id);
  const title = (CFG.SUBJECTS || []).find((s) => s.id === node.id)
    ? lang === "ar"
      ? (CFG.SUBJECTS.find((s) => s.id === node.id) || {}).ar
      : (CFG.SUBJECTS.find((s) => s.id === node.id) || {}).en
    : node.name;

  let html = `<div class="section__head section__head--folder">` +
    crumbs(trail, lang, t) +
    `<h1 class="section__title" data-testid="section-title">${esc(title)}</h1>` +
    `<p class="section__hint" data-testid="section-hint">${folders.length} ${esc(t(lang, "folder_folders"))} · ${total} ${esc(t(lang, "folder_files"))} · ${esc(fmtSize(sumSize(node)))}</p></div>`;
  if (isLabFolder) html += labBanner(t, lang);
  html += listToolbar(state, lang, t, filterChips(state, lang, t));
  html += `<div class="items" data-testid="folder-items">`;
  if (!folders.length && !files.length) {
    html += emptyState(t(lang, "folder_empty"), t(lang, "folder_empty_text"), "folder");
  } else {
    html += folders.map((e) => folderRow(e, lang, t, idx.counts.get(e.node.id))).join("");
    if (!shownFiles.length && files.length) {
      html += emptyState(t(lang, "empty_title"), t(lang, "empty_search"), "search");
    } else {
      html += shownFiles.map((e) => fileRow(e, lang, t)).join("");
    }
  }
  html += `</div>`;
  return html;
}

function sumSize(node) {
  if (node.type === "file") return Number(node.size) || 0;
  return (node.children || []).reduce((s, c) => s + sumSize(c), 0);
}
