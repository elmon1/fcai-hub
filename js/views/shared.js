/* ==========================================================================
   FCAI Hub (rebuild) — shared view pieces: rows, crumbs, toolbars.
   Rows are HTML-string builders; actions are delegated in main.js, so
   views stay pure render functions.
   ========================================================================== */

import { store, KEYS, readJSON } from "../store.js";
import { icon } from "../lib/icons.js";
import { esc, fmtSize, fmtDate } from "../lib/format.js";
import { fileKind, KIND_LABEL, KIND_GROUP, driveViewUrl, driveDownloadUrl, driveFolderUrl } from "../lib/drive.js";

/** Is this file starred? */
export function isStarred(id) {
  return store.get().stars.includes(id);
}

export function starButton(entry, lang, t) {
  const on = isStarred(entry.node.id);
  return (
    `<button class="icon-btn star-btn${on ? " starred" : ""}" data-action="toggle-star" data-id="${esc(entry.node.id)}" data-testid="star-btn" ` +
    `aria-label="${esc(t(lang, on ? "unstar" : "star"))}" aria-pressed="${on}">${icon("star")}</button>`
  );
}

export function rowActions(entry, lang, t) {
  const n = entry.node;
  if (n.labUrl) {
    return `<a class="chip" href="${esc(n.labUrl)}" data-open="${esc(n.id)}">${icon("play")}${t(lang, "open")}</a>`;
  }
  return (
    `<a class="chip chip--primary" href="${driveViewUrl(n.id)}" target="_blank" rel="noopener" data-open="${esc(n.id)}">${icon("play")}${t(lang, "open")}</a>` +
    `<a class="chip" href="${driveDownloadUrl(n)}" target="_blank" rel="noopener" data-open="${esc(n.id)}">${icon("download")}${t(lang, "download")}</a>`
  );
}

/** Row for a single file. */
export function fileRow(entry, lang, t, opts = {}) {
  const n = entry.node;
  const kind = n.labUrl ? "flask" : fileKind(n.mime, n.name);
  const label = n.labUrl ? "LAB" : KIND_LABEL[kind] || "FILE";
  const size = n.labUrl ? "" : fmtSize(n.size);
  const updated = n.updated ? fmtDate(n.updated, lang) : "";
  const meta = [size, updated].filter(Boolean).join(" · ");
  const subject = entry.trail && entry.trail[1] ? esc(entry.trail[1].name) : "";
  const parent = entry.trail && entry.trail.length > 1 ? esc(entry.trail[entry.trail.length - 1].name) : "";
  return (
    `<article class="file-row" data-testid="file-row">` +
    `<div class="file-row__icon kind-${kind === "flask" ? "flask" : kind}">${icon(kind === "flask" ? "flask" : kind)}</div>` +
    `<div class="file-row__body">` +
    `<a class="file-row__name" href="${n.labUrl ? esc(n.labUrl) : driveViewUrl(n.id)}" ` +
    `${n.labUrl ? "" : 'target="_blank" rel="noopener"'} data-open="${esc(n.id)}" data-testid="file-open">${esc(n.name)}</a>` +
    `<div class="file-row__meta"><span class="kind-label">${label}</span>${meta ? " · " + esc(meta) : ""}` +
    `${opts.showTrail && subject ? " · " + subject : ""}${opts.showTrail && parent ? " / " + parent : ""}</div>` +
    `</div>` +
    `<div class="file-row__actions">${starButton(entry, lang, t)}${rowActions(entry, lang, t)}</div>` +
    `</article>`
  );
}

/** Row for a sub-folder. */
export function folderRow(entry, lang, t, count) {
  const n = entry.node;
  const c = count !== undefined ? count : n.children ? n.children.length : 0;
  const updated = n.updated ? fmtDate(n.updated, lang) : "";
  return (
    `<a class="file-row file-row--folder" href="#/f/${esc(n.id)}" data-testid="folder-row">` +
    `<div class="file-row__icon kind-folder">${icon("folder")}</div>` +
    `<div class="file-row__body">` +
    `<span class="file-row__name">${esc(n.name)}</span>` +
    `<div class="file-row__meta">${c} ${t(lang, "folder_files")}${updated ? " · " + esc(updated) : ""}</div>` +
    `</div>` +
    `<span class="file-row__go">${icon("back")}</span>` +
    `</a>`
  );
}

/** Breadcrumbs for a folder trail (excludes the root). */
export function crumbs(trail, lang, t) {
  const home = `<a href="#/">${t(lang, "home_crumb")}</a>`;
  const items = trail.slice(1).map((node) => `<a href="#/f/${esc(node.id)}">${esc(node.name)}</a>`);
  return `<nav class="crumbs" aria-label="breadcrumb">${home}${items.map((x) => `<span class="crumbs__sep">/</span>${x}`).join("")}</nav>`;
}

/** Grid/list + sort toolbar used by the folder and category views. */
export function listToolbar(state, lang, t, filters) {
  const sort = state.sort;
  const layout = state.layout;
  const sortLabel = {
    name: t(lang, "sort_name"),
    date: t(lang, "sort_date"),
    size: t(lang, "sort_size"),
    type: t(lang, "sort_type"),
  }[sort];
  return (
    `<div class="toolbar">` +
    `<div class="toolbar__left">` +
    (filters || "") +
    `</div>` +
    `<div class="toolbar__right">` +
    `<label class="toolbar__sort">${t(lang, "sort")}` +
    `<select data-action="sort" aria-label="${esc(t(lang, "sort"))}">` +
    ["name", "date", "size", "type"]
      .map((k) => `<option value="${k}"${sort === k ? " selected" : ""}>${sortLabelFor(k, lang, t)}</option>`)
      .join("") +
    `</select></label>` +
    `<div class="seg" role="group" aria-label="${esc(t(lang, "view_grid"))} / ${esc(t(lang, "view_list"))}">` +
    `<button class="${layout === "grid" ? "is-active" : ""}" data-action="layout" data-layout="grid" aria-label="${esc(t(lang, "view_grid"))}">${icon("grid")}</button>` +
    `<button class="${layout === "list" ? "is-active" : ""}" data-action="layout" data-layout="list" aria-label="${esc(t(lang, "view_list"))}">${icon("list")}</button>` +
    `</div>` +
    `</div>` +
    `</div>`
  );
}

function sortLabelFor(k, lang, t) {
  return t(lang, "sort_" + k);
}

/** Filter chips (pdf/slides/docs/video/audio/image/other). */
export function filterChips(state, lang, t) {
  const groups = [
    ["all", "filter_all"],
    ["pdf", "filter_pdf"],
    ["slides", "filter_slides"],
    ["docs", "filter_docs"],
    ["video", "filter_video"],
    ["audio", "filter_audio"],
    ["image", "filter_image"],
    ["other", "filter_other"],
  ];
  return (
    `<div class="chips chips--wrap" role="group" aria-label="${esc(t(lang, "filter_all"))}">` +
    groups
      .map(
        ([key, k]) =>
          `<button class="chip${state.filter === key ? " chip--active" : ""}" data-action="filter" data-filter="${key}">${t(lang, k)}</button>`,
      )
      .join("") +
    `</div>`
  );
}

export function emptyState(title, text, iconName = "search") {
  return (
    `<div class="empty" data-testid="empty-state">` +
    `<div class="empty__icon">${icon(iconName)}</div>` +
    `<div class="empty__title">${esc(title)}</div>` +
    (text ? `<p class="empty__text">${esc(text)}</p>` : "") +
    `</div>`
  );
}

export function announcementCard(a, lang, t) {
  const typeClass = a.type === "warning" || a.type === "alert" ? "ann--warn" : a.type === "success" ? "ann--ok" : "ann--info";
  return (
    `<article class="ann ${typeClass}" data-testid="announcement">` +
    `<div class="ann__icon">${icon(a.type === "warning" || a.type === "alert" ? "alert" : "info")}</div>` +
    `<div class="ann__body">` +
    `<div class="ann__title">${esc(a.title)}${a.pinned ? ` <span class="badge">📌</span>` : ""}</div>` +
    (a.date ? `<div class="ann__date">${esc(fmtDate(a.date, lang))}</div>` : "") +
    (a.body ? `<p class="ann__text">${esc(a.body)}</p>` : "") +
    (a.link ? `<a class="ann__link" href="${esc(a.link)}" target="_blank" rel="noopener">${icon("link")}${esc(a.link.replace(/^https?:\/\//, "").slice(0, 48))}</a>` : "") +
    `</div></article>`
  );
}

/** Sort a list of entries by the current sort key. */
export function sortEntries(entries, sortKey) {
  const list = entries.slice();
  switch (sortKey) {
    case "name":
      return list.sort((a, b) => a.node.name.localeCompare(b.node.name, "ar"));
    case "date":
      return list.sort((a, b) => String(b.node.updated || "").localeCompare(String(a.node.updated || "")));
    case "size":
      return list.sort((a, b) => (Number(b.node.size) || 0) - (Number(a.node.size) || 0));
    case "type":
      return list.sort((a, b) =>
        fileKind(a.node.mime, a.node.name).localeCompare(fileKind(b.node.mime, b.node.name)),
      );
    default:
      return list;
  }
}

/** Filter files by the toolbar group (folder rows are never filtered out). */
export function filterEntries(entries, filterKey) {
  if (!filterKey || filterKey === "all") return entries;
  return entries.filter((e) => {
    if (e.node.type === "folder") return true;
    return KIND_GROUP[fileKind(e.node.mime, e.node.name)] === filterKey;
  });
}

export function labBanner(t, lang) {
  return (
    `<div class="lab-banner" data-testid="lab-banner">` +
    `<div class="lab-banner__icon">${icon("flask")}</div>` +
    `<div class="lab-banner__body"><strong>${esc(t(lang, "lab_title"))}</strong><span>${esc(t(lang, "lab_text"))}</span></div>` +
    `<a class="chip chip--primary" href="physics-1-lab/index.html">${icon("play")}${t(lang, "open")}</a>` +
    `</div>`
  );
}

