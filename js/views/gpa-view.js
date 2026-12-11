/* ==========================================================================
   FCAI Hub (rebuild) — GPA view (#/gpa).
   Same calculator as the old app: semester GPA, cumulative with a previous
   GPA, and the GPA needed in the remaining hours to reach a target.
   Data comes in as a plain object (lib/gpa.js load/save); this view only
   renders it. Change events are handled in main.js.
   ========================================================================== */

import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { compute, cumulative, required, grades } from "../lib/gpa.js";

function numInput(value, action, idx, label) {
  return `<input class="gpa__num" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(value === "" || value === null || value === undefined ? "" : String(value))}" data-action="${action}"${idx !== undefined ? ` data-idx="${idx}"` : ""} aria-label="${esc(label)}" />`;
}

export function renderGpa(state, data) {
  const lang = state.lang;
  const sem = compute(data.rows);
  const cum = cumulative(sem, data.prevGpa, data.prevHours);
  const req = required(sem, data.prevGpa, data.prevHours, data.target, data.targetHours);
  const gradeOpts = grades();

  const rowsHtml = data.rows
    .map(
      (r, i) => `<tr>
        <td data-label="${esc(t(lang, "gpa_subject"))}"><input class="gpa__name" type="text" value="${esc(r.name)}" data-action="gpa-name" data-idx="${i}" aria-label="${esc(t(lang, "gpa_subject"))}" /></td>
        <td data-label="${esc(t(lang, "gpa_credits"))}">${numInput(r.credits, "gpa-credits", i, t(lang, "gpa_credits"))}</td>
        <td data-label="${esc(t(lang, "gpa_grade"))}"><select data-field="grade" data-action="gpa-grade" data-idx="${i}" aria-label="${esc(t(lang, "gpa_grade"))}">
          <option value="">${esc(t(lang, "gpa_grade_none"))}</option>
          ${gradeOpts.map((g) => `<option value="${g.key}"${r.grade === g.key ? " selected" : ""}>${g.key}</option>`).join("")}
        </select></td>
        <td data-label="${esc(t(lang, "gpa_points"))}" class="gpa__pts">${r.grade ? (gradeOpts.find((g) => g.key === r.grade) || {}).points?.toFixed(1) ?? "—" : "—"}</td>
        <td><button class="icon-btn" data-action="gpa-del" data-idx="${i}" aria-label="✕">${icon("close")}</button></td>
      </tr>`,
    )
    .join("");

  const result = (label, value) =>
    `<div class="gpa__result"><div class="gpa__result-label">${esc(label)}</div><div class="gpa__result-value" dir="ltr">${value}</div></div>`;

  let reqHtml = "";
  if (req) {
    if (req.achieved) reqHtml = `<p class="gpa__note gpa__note--ok">${esc(t(lang, "gpa_achieved"))}</p>`;
    else if (!req.reachable) reqHtml = `<p class="gpa__note gpa__note--warn">${esc(t(lang, "gpa_impossible"))}</p>`;
    else reqHtml = result(t(lang, "gpa_required"), req.gpa.toFixed(2));
  }

  return `
  <section class="section">
    <div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "gpa_title"))}</h1>
    <p class="section__hint">${esc(t(lang, "gpa_hint"))}</p></div>

    <div class="gpa__results" data-testid="gpa-results">
      ${result(t(lang, "gpa_current"), sem.gpa === null ? "—" : sem.gpa.toFixed(2))}
      ${cum ? result(t(lang, "gpa_cumulative"), cum.gpa.toFixed(2)) : ""}
      ${reqHtml}
    </div>

    <div class="panel" data-testid="gpa-table">
      <table class="gpa-table" id="gpaSem">
        <thead><tr>
          <th>${esc(t(lang, "gpa_subject"))}</th>
          <th>${esc(t(lang, "gpa_credits"))}</th>
          <th>${esc(t(lang, "gpa_grade"))}</th>
          <th>${esc(t(lang, "gpa_points"))}</th>
          <th></th>
        </tr></thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot><tr>
          <td>${esc(t(lang, "gpa_hours"))}</td>
          <td id="gpaCredits">${sem.gradedCredits}</td>
          <td colspan="3"></td>
        </tr></tfoot>
      </table>
      <div class="gpa__actions">
        <button class="chip chip--primary" data-action="gpa-add">${icon("plus")}${esc(t(lang, "gpa_add"))}</button>
        <button class="chip" data-action="gpa-reset">${icon("refresh")}${esc(t(lang, "gpa_reset"))}</button>
        <span class="gpa__saved" data-testid="gpa-saved">${esc(t(lang, "gpa_saved"))}</span>
      </div>
    </div>

    <div class="panel gpa__extra">
      <label>${esc(t(lang, "gpa_prev"))} ${numInput(data.prevGpa, "gpa-prev-gpa", undefined, t(lang, "gpa_prev"))}</label>
      <label>${esc(t(lang, "gpa_prev_hours"))} ${numInput(data.prevHours, "gpa-prev-hours", undefined, t(lang, "gpa_prev_hours"))}</label>
      <label>${esc(t(lang, "gpa_target"))} ${numInput(data.target, "gpa-target", undefined, t(lang, "gpa_target"))}</label>
      <label>${esc(t(lang, "gpa_target_hours"))} ${numInput(data.targetHours, "gpa-target-hours", undefined, t(lang, "gpa_target_hours"))}</label>
    </div>
    <p class="gpa__note">${esc(t(lang, "gpa_note"))}</p>
  </section>`;
}
