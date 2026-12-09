/* ==========================================================================
   FCAI Hub (rebuild) — home view.
   Hero, stats, announcements, category chips, subject grid, recents.
   Subject cards open the folder view (#/f/:id); category chips open the
   category view (#/c/:key) — real links, no search-by-name indirection.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc, fmtSize, fmtDate, relTime } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { announcementCard, fileRow } from "./shared.js";

const SPINES = ["--spine-1", "--spine-2", "--spine-3"];

function subjectConf(node) {
  return (CFG.SUBJECTS || []).find((s) => s.id === node.id) || null;
}

function banners(state) {
  const lang = state.lang;
  let out = "";
  if (state.source === "snapshot" && state.generated) {
    out += `<div class="banner banner--info" data-testid="banner-snapshot">${icon("info")}<span>${esc(t(lang, "banner_snapshot"))} ${esc(fmtDate(state.generated, lang))}</span></div>`;
  }
  if (state.offline) {
    out += `<div class="banner" data-testid="banner-offline">${icon("alert")}<span>${esc(t(lang, "banner_offline"))}</span></div>`;
  } else if (state.error) {
    out += `<div class="banner">${icon("alert")}<span>${esc(t(lang, "banner_error"))} ${esc(state.error)}</span></div>`;
  }
  return out;
}

function heroHtml(state) {
  const lang = state.lang;
  const student = CFG.STUDENT || {};
  const level = lang === "ar" ? student.levelAr || "" : student.levelEn || "";
  const faculty = lang === "ar" ? student.facultyAr || "" : student.facultyEn || "";
  const major = lang === "ar" ? student.majorAr || "" : student.majorEn || "";
  const idx = state.index;
  const hours = (CFG.SUBJECTS || []).reduce((s, x) => s + (Number(x.credits) || 0), 0);

  return `
  <section class="hero">
    <span class="hero__eyebrow">${icon("spark")}${esc((student.name ? `${t(lang, "hello")} ${student.name} · ` : "") + faculty + (level ? ` · ${level}` : ""))}</span>
    <h1 class="hero__title" data-testid="hero-title"><span>${esc(t(lang, "hero_title"))}</span></h1>
    <p class="hero__text">${esc(t(lang, "hero_text"))}</p>
    <div class="hero__meta">
      <span class="pill">${esc(t(lang, "chip_level"))}: ${esc(level)}</span>
      <span class="pill">${esc(t(lang, "chip_group"))} ${esc(student.group || "—")}</span>
      ${major ? `<span class="pill">${esc(major)}</span>` : ""}
      <span class="pill${state.offline ? " pill--warn" : ""}"><span class="dot"></span>${esc(state.updated ? relTime(lang, state.updated) : t(lang, "loading"))}</span>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat__num" dir="auto" data-testid="stat-subjects">${idx.subjects.length}</div><div class="stat__label">${esc(t(lang, "stat_subjects"))}</div></div>
      <div class="stat"><div class="stat__num" dir="auto" data-testid="stat-files">${idx.totalFiles}</div><div class="stat__label">${esc(t(lang, "stat_files"))}</div></div>
      <div class="stat"><div class="stat__num" dir="auto" data-testid="stat-hours">${hours}</div><div class="stat__label">${esc(t(lang, "stat_hours"))}</div></div>
      <div class="stat"><div class="stat__num" dir="auto" data-testid="stat-size">${esc(fmtSize(idx.totalSize))}</div><div class="stat__label">${esc(t(lang, "stat_size"))}</div></div>
    </div>
  </section>`;
}

function announcementsHtml(state) {
  const lang = state.lang;
  const ann = (state.sheet.announcements || []).slice().sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return String(b.date).localeCompare(String(a.date));
  });
  if (!ann.length) return "";
  return `
  <section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "sec_announcements"))}</h2></div>
  <div class="alerts">${ann.slice(0, 4).map((a) => announcementCard(a, lang, t)).join("")}</div></section>`;
}

function categoriesHtml(state) {
  const lang = state.lang;
  const cats = [...state.index.categories.values()].sort((a, b) => b.files.length - a.files.length);
  if (!cats.length) return "";
  return `
  <section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "sec_categories"))}</h2>
  <p class="section__hint">${lang === "ar" ? "كل المواد مع بعض" : "across all subjects"}</p></div>
  <div class="chips">${cats.map((c) => `
    <a class="chip" href="#/c/${encodeURIComponent(c.node.name)}" data-testid="category-chip">${esc(c.node.name)}<span class="chip__count">${c.files.length}</span></a>`).join("")}</div></section>`;
}

function subjectsHtml(state) {
  const lang = state.lang;
  const idx = state.index;
  return `
  <section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "sec_subjects"))}</h2>
  <p class="section__hint">${idx.subjects.length} ${esc(t(lang, "stat_subjects"))}</p></div>
  <div class="grid">${idx.subjects.map((node, i) => {
    const conf = subjectConf(node);
    const shown = conf ? (lang === "ar" ? conf.ar : conf.en) : node.name;
    const count = idx.counts.get(node.id) || 0;
    const cats = (node.children || []).filter((c) => c.type === "folder").slice(0, 3);
    const hoursLabel =
      conf && Number(conf.credits) > 0
        ? lang === "ar"
          ? conf.credits === 1 ? "ساعة" : conf.credits === 2 ? "ساعتين" : `${conf.credits} ساعات`
          : `${conf.credits} ${conf.credits === 1 ? "hr" : "hrs"}`
        : "";
    return `
    <a class="subject" style="--spine: var(${SPINES[i % SPINES.length]})" href="#/f/${esc(node.id)}" data-testid="subject-card">
      <span class="subject__top"><span class="subject__icon">${icon("folder")}</span>
      ${hoursLabel ? `<span class="subject__hours">${esc(hoursLabel)}</span>` : ""}</span>
      <span class="subject__name">${esc(shown)}</span>
      <span class="subject__meta"><span>${count} ${esc(t(lang, "stat_files"))}</span></span>
      <span class="subject__cats">${cats.map((c) => `<span class="subject__cat">${esc(c.name)}</span>`).join("")}</span>
    </a>`;
  }).join("")}</div></section>`;
}

function recentsHtml(state) {
  const lang = state.lang;
  const idx = state.index;
  if (!idx || !state.recent.length) return "";
  const entries = state.recent
    .map((id) => idx.byId.get(id))
    .filter((e) => e && e.node.type === "file")
    .slice(0, 8);
  if (!entries.length) return "";
  return `
  <section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "sec_recent"))}</h2></div>
  <div class="items">${entries.map((e) => fileRow(e, lang, t, { showTrail: true })).join("")}</div></section>`;
}

export function renderHome(state) {
  return banners(state) + heroHtml(state) + announcementsHtml(state) + categoriesHtml(state) + subjectsHtml(state) + recentsHtml(state);
}
