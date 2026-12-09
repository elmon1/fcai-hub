/* ==========================================================================
   FCAI Hub (rebuild) — alerts view (#/alerts).
   Three sections, same as the old app: device notifications (with an
   honest note that there is no background push), new files since the last
   visit, and local deadline reminders (add / check / delete).
   ========================================================================== */

import { translate as t } from "../i18n.js";
import { esc, fmtDate } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { daysUntil } from "../lib/alerts.js";
import { notifSupported } from "../notify.js";
import { fileRow } from "./shared.js";

function notifBlock(state, lang) {
  const supported = notifSupported();
  const perm = supported ? Notification.permission : "unsupported";
  let text;
  if (!supported) text = t(lang, "notif_unsupported");
  else if (perm === "granted") text = t(lang, "notif_on");
  else if (perm === "denied") text = t(lang, "notif_denied");
  else text = t(lang, "notif_off");
  return `
  <section class="panel" data-testid="notif-panel">
    <div class="panel__head"><h2 class="panel__title">${esc(t(lang, "notif_title"))}</h2></div>
    <p class="panel__text">${esc(text)}</p>
    ${supported && perm !== "granted" ? `<button class="chip chip--primary" data-action="notif-enable">${icon("bell")}${esc(t(lang, "notif_enable"))}</button>` : ""}
  </section>`;
}

function remLabel(r, lang) {
  const d = daysUntil(r.date);
  if (d === 0) return t(lang, "rem_today");
  if (d === 1) return t(lang, "rem_tomorrow");
  if (d < 0) return t(lang, "rem_overdue").replace("{n}", String(-d));
  return t(lang, "rem_in_days").replace("{n}", String(d));
}

export function renderAlerts(state) {
  const lang = state.lang;
  const newFiles = state.newFiles || [];
  const reminders = state.reminders || [];

  let html = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "alerts_title"))}</h1>
  <p class="section__hint">${newFiles.length + state.newAnn.length + state.dueReminders.length} ${esc(t(lang, "alerts_new"))}</p></div>`;

  html += notifBlock(state, lang);

  html += `<section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "new_files_title"))}</h2></div>`;
  if (!newFiles.length) {
    html += `<p class="panel__text">${esc(t(lang, "new_files_none"))}</p>`;
  } else {
    html += `<div class="items">${newFiles.map((e) => fileRow(e, lang, t, { showTrail: true })).join("")}</div>`;
  }
  html += `</section>`;

  html += `<section class="section"><div class="section__head"><h2 class="section__title">${esc(t(lang, "reminders_title"))}</h2>
  <p class="section__hint">${esc(t(lang, "reminders_hint"))}</p></div>
  <form class="rem-form" data-action-form="rem-add">
    <input type="text" id="rem-title" placeholder="${esc(t(lang, "rem_ph"))}" aria-label="${esc(t(lang, "rem_ph"))}" maxlength="80" />
    <input type="date" id="rem-date" value="${new Date().toISOString().slice(0, 10)}" aria-label="date" />
    <button class="chip chip--primary" type="submit">${icon("plus")}${esc(t(lang, "rem_add"))}</button>
  </form>`;
  if (reminders.length) {
    html += `<ul class="rem-list">${reminders
      .map(
        (r) => `<li class="rem-item${r.done ? " is-done" : ""}" data-testid="rem-item">
          <button class="icon-btn" data-action="rem-toggle" data-id="${esc(r.id)}" aria-label="✓">${icon(r.done ? "check" : "plus")}</button>
          <span class="rem-item__title">${esc(r.title)}</span>
          <span class="rem-item__date">${esc(fmtDate(r.date, lang))} · ${esc(remLabel(r, lang))}</span>
          <button class="icon-btn" data-action="rem-del" data-id="${esc(r.id)}" aria-label="✕">${icon("trash")}</button>
        </li>`,
      )
      .join("")}</ul>`;
  }
  html += `</section>`;

  html += `<div class="gpa__actions"><button class="chip" data-action="mark-read">${icon("check")}${esc(t(lang, "alerts_read"))}</button></div>`;
  return html;
}
