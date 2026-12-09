/* ==========================================================================
   FCAI Hub (rebuild) — about view (#/about).
   App info + settings that do something: install prompt, language, theme,
   sync, clear cache (with the old app's warning that the cache is what
   goes and the stars/GPA stay), and the WhatsApp support button.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { icon } from "../lib/icons.js";

export function renderAbout(state) {
  const lang = state.lang;
  const support = CFG.SUPPORT || {};
  const uni = CFG.UNIVERSITY ? CFG.UNIVERSITY[lang] || CFG.UNIVERSITY.ar : "";
  const themeLabel =
    state.theme === "light" ? t(lang, "theme_light") : state.theme === "dark" ? t(lang, "theme_dark") : t(lang, "theme_system");

  const row = (title, hint, action) =>
    `<section class="panel" data-testid="about-row">
      <div class="panel__head"><h2 class="panel__title">${esc(title)}</h2></div>
      <p class="panel__text">${esc(hint)}</p>
      ${action}
    </section>`;

  return `
  <div class="section__head"><h1 class="section__title" data-testid="section-title">${esc(t(lang, "about_title"))}</h1>
  <p class="section__hint">${esc(uni)} · FCAI Hub</p></div>

  ${row(
    t(lang, "about_install"),
    t(lang, "about_install_hint"),
    state.installPrompt
      ? `<button class="chip chip--primary" data-action="install">${icon("download")}${esc(t(lang, "about_install_btn"))}</button>`
      : `<p class="panel__text">${esc(t(lang, "about_install_how"))}</p>`,
  )}

  ${row(
    t(lang, "about_lang"),
    t(lang, "about_lang_hint"),
    `<button class="chip" data-action="lang">${icon("globe")}${lang === "ar" ? "English" : "العربية"}</button>`,
  )}

  ${row(
    t(lang, "about_theme"),
    `${t(lang, "about_theme_hint")} — ${themeLabel}`,
    `<button class="chip" data-action="theme">${icon("sun")}${esc(t(lang, "about_theme_btn"))}</button>`,
  )}

  ${row(
    t(lang, "about_sync"),
    t(lang, "about_sync_hint"),
    `<button class="chip chip--primary" data-action="sync">${icon("refresh")}${esc(t(lang, "about_sync_btn"))}</button>`,
  )}

  ${row(
    t(lang, "about_reset"),
    t(lang, "about_reset_hint"),
    `<button class="chip" data-action="clear-cache">${icon("trash")}${esc(t(lang, "about_reset_btn"))}</button>`,
  )}

  ${
    support.whatsapp
      ? row(
          t(lang, "about_support"),
          t(lang, "support_hint"),
          `<a class="chip chip--primary" href="https://wa.me/${esc(support.whatsapp)}" target="_blank" rel="noopener">${icon("chat")}${esc(t(lang, "support"))}${support.display ? ` (${esc(support.display)})` : ""}</a>`,
        )
      : ""
  }

  <p class="panel__text">${esc(t(lang, "about_note"))}</p>`;
}
