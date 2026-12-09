/* ==========================================================================
   FCAI Hub (rebuild) — shell view: topbar + bottom nav + footer.
   Renders ONCE at boot (renderShell); later updates patch elements in
   place (patchShell) instead of rebuilding the whole shell — the old app
   rebuilt the shell on every data load, which lost focus and scroll.
   Bottom nav: home, browse, GPA, saved, assistant, explain.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";
import { translate as t } from "../i18n.js";
import { esc } from "../lib/format.js";
import { icon } from "../lib/icons.js";
import { alertCount } from "../lib/alerts.js";

function themeIconName(theme) {
  if (theme === "light") return "sun";
  if (theme === "dark") return "moon";
  return "cloud";
}

const NAV = [
  ["home", "nav_home", "home", "#/"],
  ["browse", "nav_browse", "folder", "#/browse"],
  ["gpa", "nav_gpa", "calc", "#/gpa"],
  ["saved", "nav_saved", "bookmark", "#/saved"],
  ["ask", "nav_ask", "bot", "#/ask"],
  ["explain", "nav_explain", "play_circle", "#/explain"],
];

/** Which nav item is active for a route. Folder/category → browse; search → home. */
function activeNav(routeName) {
  if (routeName === "folder" || routeName === "category" || routeName === "browse") return "browse";
  if (routeName === "gpa") return "gpa";
  if (routeName === "saved") return "saved";
  if (routeName === "ask") return "ask";
  if (routeName === "explain") return "explain";
  return "home";
}

export function renderShell(state) {
  const lang = state.lang;
  const tr = (key) => t(lang, key);
  const uni = CFG.UNIVERSITY ? CFG.UNIVERSITY[lang] || CFG.UNIVERSITY.ar : "";
  const active = activeNav(state.routeName || "home");
  const count = alertCount(state);
  const support = CFG.SUPPORT || {};

  return `
  <div class="shell">
    <header class="topbar"><div class="topbar__inner">
      <a class="brand" href="#/" data-act="nav" data-href="#/" data-testid="brand">
        <span class="brand__mark">${icon("logo")}</span>
        <span class="brand__text">
          <span class="brand__title">${esc(tr("brand"))}</span>
          <span class="brand__sub">${esc(tr("tagline"))}</span>
        </span>
      </a>
      <div class="search">${icon("search")}
        <input id="q" type="search" autocomplete="off"
          placeholder="${esc(tr("search_ph"))}" aria-label="${esc(tr("search_ph"))}"
          data-testid="search-input" value="" />
        <kbd>/</kbd>
      </div>
      <div class="actions">
        <button class="icon-btn" data-act="alerts" data-testid="alerts-btn"
          title="${esc(tr("alerts_title"))}" aria-label="${esc(tr("alerts_title"))}">${icon("bell")}<span class="badge" data-testid="alerts-badge"${count ? "" : ' hidden'}>${count}</span></button>
        <button class="icon-btn icon-btn--accent" data-act="sync" data-testid="sync-btn"
          title="${esc(tr("sync"))}" aria-label="${esc(tr("sync"))}">${icon("refresh")}</button>
        <button class="lang-btn" data-act="lang" data-testid="lang-btn"
          title="${esc(tr("language"))}" aria-label="${esc(tr("language"))}">${icon("globe")}<span>${lang === "ar" ? "EN" : "ع"}</span></button>
        <button class="icon-btn" data-act="theme" data-testid="theme-btn"
          title="${esc(tr("theme"))}" aria-label="${esc(tr("theme"))}">${icon(themeIconName(state.theme))}</button>
      </div>
    </div></header>
    <main class="main" id="main" tabindex="-1"></main>
    <nav class="bottomnav" aria-label="${esc(tr("nav_home"))}"><div class="bottomnav__inner">
      ${NAV.map(
        ([name, key, ic, href]) =>
          `<button class="navbtn${active === name ? " is-active" : ""}" data-act="nav" data-href="${href}"` +
          ` data-testid="nav-${name}" aria-current="${active === name ? "page" : "false"}">${icon(ic)}<span>${esc(tr(key))}</span></button>`,
      ).join("")}
    </div></nav>
    <footer class="footer">
      <span><b>${esc(uni)}</b> · ${esc(tr("footer_note"))}</span>
      <span class="footer__links">
        <a href="#/about">${esc(tr("about_title"))}</a>
        ${
          support.whatsapp
            ? `<a href="https://wa.me/${esc(support.whatsapp)}" target="_blank" rel="noopener">${icon("chat")}${esc(tr("support"))}${support.display ? ` (${esc(support.display)})` : ""}</a>`
            : ""
        }
      </span>
      <span data-testid="footer-sync">${esc(tr("footer_sync"))}: ${state.updated ? esc(new Date(state.updated).toLocaleString(lang === "ar" ? "ar-EG" : "en-GB")) : "—"}</span>
    </footer>
  </div>`;
}

/** Patch the shell in place after a state change (no re-render). */
export function patchShell(state) {
  const themeBtn = document.querySelector('[data-testid="theme-btn"]');
  if (themeBtn) themeBtn.innerHTML = icon(themeIconName(state.theme));
  const langBtn = document.querySelector('[data-testid="lang-btn"] span');
  if (langBtn) langBtn.textContent = state.lang === "ar" ? "EN" : "ع";
  const syncEl = document.querySelector('[data-testid="footer-sync"]');
  if (syncEl) {
    syncEl.textContent =
      `${t(state.lang, "footer_sync")}: ` +
      (state.updated
        ? new Date(state.updated).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-GB")
        : "—");
  }
  const active = activeNav(state.routeName || "home");
  NAV.forEach(([name]) => {
    const el = document.querySelector(`[data-testid="nav-${name}"]`);
    if (el) {
      el.classList.toggle("is-active", active === name);
      el.setAttribute("aria-current", active === name ? "page" : "false");
    }
  });
  const badge = document.querySelector('[data-testid="alerts-badge"]');
  if (badge) {
    const count = alertCount(state);
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }
  // Keep the search box in sync with the route, but never clobber typing.
  const input = document.getElementById("q");
  if (input && document.activeElement !== input) {
    const want = state.routeName === "search" ? state.routeQuery || "" : "";
    if (input.value !== want) input.value = want;
  }
}

/** Bind the shell's own listeners. `actions` comes from main.js. */
export function mountShell(root, actions) {
  const input = root.querySelector("#q");
  if (input) {
    input.addEventListener("input", (e) => actions.onSearchInput(e.target.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        input.value = "";
        actions.goSearch("");
        input.blur();
      }
    });
  }
  root.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    const act = el.getAttribute("data-act");
    if (act === "nav") {
      e.preventDefault();
      actions.go(el.getAttribute("data-href") || "#/");
    } else if (act === "alerts") {
      e.preventDefault();
      actions.go("#/alerts");
    } else if (act === "sync") {
      e.preventDefault();
      actions.sync();
    } else if (act === "lang") {
      e.preventDefault();
      actions.toggleLang();
    } else if (act === "theme") {
      e.preventDefault();
      actions.toggleTheme();
    }
  });
}
