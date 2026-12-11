/* ==========================================================================
   FCAI Hub (rebuild) — study assistant view (#/ask).
   Chat UI. One question → ask() (Apps Script + Gemini) with a 150/day
   limit, or a local fallback that scores library file names against the
   question and shows the closest ones + ChatGPT/Gemini links.
   Same behaviour as the old app; rendering here is plain text + bold
   (no innerHTML of model output) and KaTeX for $$ math.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc, normAr } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { fileRow } from "./shared.js";
import { searchFiles } from "./search.js";

/* ---------- local fallback: score library files against the question ---------- */

function tokenize(str) {
  return normAr(String(str || ""))
    .replace(/[?؟!.,:;()\[\]{}"']/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .filter((w) => !["في", "من", "على", "الى", "إلى", "ما", "هو", "هي", "ايه", "ازاي", "كيف", "مع", "فيه", "ده", "دي"].includes(w));
}

export function scoreEntry(entry, words) {
  const name = normAr(entry.node.name);
  const trail = entry.trail.map((n) => normAr(n.name)).join(" ");
  const path = entry.trail.map((n) => normAr(n.name)).join("/");
  let score = 0;
  for (const w of words) {
    if (name.includes(w)) score += 10;
    else if (trail.includes(w)) score += 4;
    else if (path.includes(w)) score += 2;
  }
  return score;
}

export function findRelated(index, question, limit = 6) {
  const words = tokenize(question);
  if (!words.length || !index) return [];
  return index.files
    .map((e) => ({ e, score: scoreEntry(e, words) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.e);
}

/* ---------- answer rendering (plain text + bold, escaped) ---------- */

export function renderAnswerText(text) {
  let out = esc(String(text || ""));
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return out.replace(/\n/g, "<br>");
}

/* ---------- view ---------- */

export function renderAsk(state) {
  const lang = state.lang;
  const chat = state.chat || [];
  const subjects = (CFG.SUBJECTS || []).filter((s) => s.credits > 0 || s.credits === 0);

  let html = `<div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "ask_title"))}</h1>
  <p class="section__hint">${esc(t(lang, "ask_hint"))}</p></div>`;

  html += `<div class="chat" data-testid="chat-log">`;
  if (!chat.length) {
    html += `<div class="chat__empty">
      <div class="empty__icon">${icon("bot")}</div>
      <div class="empty__title">${esc(t(lang, "ask_empty_title"))}</div>
      <p class="empty__text">${esc(t(lang, "ask_empty_text"))}</p>
      <div class="chips chips--wrap">
        <button class="chip" data-action="ask-example" data-q="${esc(t(lang, "ask_ex1"))}">${esc(t(lang, "ask_ex1"))}</button>
        <button class="chip" data-action="ask-example" data-q="${esc(t(lang, "ask_ex2"))}">${esc(t(lang, "ask_ex2"))}</button>
        <button class="chip" data-action="ask-example" data-q="${esc(t(lang, "ask_ex3"))}">${esc(t(lang, "ask_ex3"))}</button>
      </div>
    </div>`;
  } else {
    html += chat
      .map((m) => {
        if (m.role === "user") {
          return `<div class="chat__msg chat__msg--user"><div class="chat__bubble">${esc(m.text)}</div></div>`;
        }
        let body = `<div class="chat__answer">${renderAnswerText(m.text)}</div>`;
        if (m.related && m.related.length) {
          body += `<div class="chat__related"><div class="chat__related-title">${esc(t(lang, "ask_related"))}</div>` +
            `<div class="items">${m.related.map((e) => fileRow(e, lang, t, { showTrail: true })).join("")}</div></div>`;
        }
        if (m.links) {
          body += `<div class="chat__links">
            <a class="chip" href="https://chat.openai.com/?q=${encodeURIComponent(m.text)}" target="_blank" rel="noopener">ChatGPT</a>
            <button class="chip" data-action="ask-gemini" data-q="${esc(m.text)}">Gemini</button>
          </div>`;
        }
        return `<div class="chat__msg chat__msg--ai"><div class="chat__bubble">${body}</div></div>`;
      })
      .join("");
    if (state.asking) {
      html += `<div class="chat__msg chat__msg--ai"><div class="chat__bubble"><span class="typing"><span></span><span></span><span></span></span></div></div>`;
    }
  }
  html += `</div>`;

  html += `<form class="ask-form" data-action-form="ask-send">
    <select id="ask-subject" aria-label="${esc(t(lang, "ask_all"))}">
      <option value="">${esc(t(lang, "ask_all"))}</option>
      ${subjects.map((s) => `<option value="${esc(s.ar)}"${state.askSubject === s.ar ? " selected" : ""}>${esc(lang === "ar" ? s.ar : s.en)}</option>`).join("")}
    </select>
    <input id="ask-input" type="text" autocomplete="off" placeholder="${esc(t(lang, "ask_ph"))}" aria-label="${esc(t(lang, "ask_ph"))}" />
    <button class="chip chip--primary" type="submit" aria-label="${esc(t(lang, "ask_send"))}">${icon("send")}</button>
    <button class="chip" type="button" data-action="ask-clear">${icon("trash")}${esc(t(lang, "ask_clear"))}</button>
  </form>`;

  return html;
}
