/* ==========================================================================
   FCAI Hub (rebuild) — boot + wiring.
   main.js owns ONLY the boot sequence and the cross-view actions.
   Feature logic lives in store/router/api/i18n/lib and views/*.
   All 11 routes: home, browse, folder, category, search, GPA, saved,
   alerts, ask, explain, about. Unknown hash → home.
   The shell renders once; later updates patch it in place (patchShell) —
   the old app rebuilt the whole shell on every load, which lost focus.
   ========================================================================== */

import { APP_CONFIG as CFG } from "./config.js";
import { KEYS, readJSON, store, writeJSON } from "./store.js";
import { currentRoute, go } from "./router.js";
import { loadData, ask as apiAsk, clearCache, isConfigured } from "./api.js";
import { translate as t } from "./i18n.js";
import { buildIndex, limitSubjects } from "./lib/index.js";
import { computeAlerts, markAllRead, addReminder, reminderAction } from "./lib/alerts.js";
import { maybeNotify, enableNotifications } from "./notify.js";
import * as gpaLib from "./lib/gpa.js";
import { renderShell, patchShell, mountShell } from "./views/shell.js";
import { renderHome } from "./views/home.js";
import { renderSearch } from "./views/search.js";
import { renderBrowse } from "./views/browse.js";
import { renderFolder } from "./views/folder.js";
import { renderCategory } from "./views/category.js";
import { renderSaved } from "./views/saved.js";
import { renderGpa } from "./views/gpa-view.js";
import { renderAlerts } from "./views/alerts-view.js";
import { renderAsk, findRelated } from "./views/ask.js";
import { renderExplain } from "./views/explain.js";
import { renderAbout } from "./views/about.js";
import { setupPwa, triggerInstall } from "./pwa.js";

const appEl = document.getElementById("app");
const toastEl = document.getElementById("toast");
let toastTimer = null;
let searchTimer = null;

/* GPA data lives here (module scope) — it is not part of the store because
   it re-renders only #main, and it must survive route changes. */
let gpaData = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
}

function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
      return;
    }
  } catch {
    /* fall through to the textarea fallback */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  } catch {
    /* clipboard unavailable — nothing to do */
  }
}

function resolvedTheme() {
  const theme = store.get().theme;
  if (theme === "light" || theme === "dark") return theme;
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", resolvedTheme());
}

function applyLang() {
  const lang = store.get().lang;
  document.documentElement.setAttribute("lang", lang);
  document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
}

function skeletonView() {
  let blocks = "";
  for (let i = 0; i < 6; i++) blocks += '<div class="skeleton" style="height:150px"></div>';
  return (
    '<div class="skeleton" style="height:170px;margin-bottom:16px"></div>' +
    '<div class="grid">' +
    blocks +
    "</div>"
  );
}

function errorView(state) {
  return (
    `<div class="empty"><p class="empty__title" data-testid="empty-title">${t(state.lang, "banner_error")}</p>` +
    `<p>${state.error ? state.error : ""}</p>` +
    `<p style="margin-top:14px"><button class="btn btn--primary" data-testid="retry-btn">${t(state.lang, "retry")}</button></p></div>`
  );
}

function renderRoute() {
  const main = document.getElementById("main");
  if (!main) return;
  const state = store.get();
  const route = currentRoute();

  if (state.loading) {
    main.innerHTML = skeletonView();
    return;
  }
  if (!state.index) {
    main.innerHTML = errorView(state);
    const retry = main.querySelector('[data-testid="retry-btn"]');
    if (retry) retry.addEventListener("click", () => doSync(true));
    return;
  }

  switch (route.name) {
    case "search":
      main.innerHTML = renderSearch(state, route.q || "");
      break;
    case "browse":
      main.innerHTML = renderBrowse(state);
      break;
    case "folder":
      main.innerHTML = renderFolder(state, route.id || "");
      break;
    case "category":
      main.innerHTML = renderCategory(state, route.key || "");
      break;
    case "gpa":
      if (!gpaData) gpaData = gpaLib.load(state.lang);
      main.innerHTML = renderGpa(state, gpaData);
      break;
    case "saved":
      main.innerHTML = renderSaved(state);
      break;
    case "alerts":
      main.innerHTML = renderAlerts(state);
      break;
    case "ask":
      main.innerHTML = renderAsk(state);
      break;
    case "explain":
      main.innerHTML = renderExplain(state, route.idx);
      break;
    case "about":
      main.innerHTML = renderAbout(state);
      break;
    default:
      main.innerHTML = renderHome(state);
      break;
  }

  // KaTeX for math in the assistant's answers (loaded from CDN).
  if (route.name === "ask" && window.renderMathInElement) {
    try {
      window.renderMathInElement(main, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
        ],
        throwOnError: false,
      });
    } catch {
      /* KaTeX is best-effort */
    }
  }
}

function renderAppShell() {
  if (!appEl) return;
  appEl.innerHTML = renderShell(store.get());
  mountShell(appEl, actions);
}

function syncRouteState() {
  const route = currentRoute();
  store.set({ routeName: route.name, routeQuery: route.q || "" });
}

/** Apply a loaded library payload to the store (index + alerts). */
function applyData(res) {
  const tree = limitSubjects(res.tree);
  const index = buildIndex(tree);
  const base = {
    tree,
    sheet: res.sheet || { announcements: [] },
    index,
    source: res.source,
    generated: res.generated || "",
    updated: res.updated,
    loading: false,
    error: res.stale ? res.error || "stale" : null,
  };
  store.set(base);
  const alerts = computeAlerts(store.get());
  store.set(alerts);
  maybeNotify(store.get(), (ar, en) => (store.get().lang === "ar" ? ar : en));
}

async function doSync(force = true) {
  const btn = document.querySelector('[data-testid="sync-btn"]');
  if (btn) btn.classList.add("is-busy");
  try {
    const res = await loadData({ force });
    applyData(res);
    showToast(t(store.get().lang, "toast_synced"));
  } catch {
    store.set({ loading: false, error: "load failed" });
    showToast(t(store.get().lang, "toast_sync_fail"));
  } finally {
    const again = document.querySelector('[data-testid="sync-btn"]');
    if (again) again.classList.remove("is-busy");
  }
}

const actions = {
  go: (hash) => go(hash),

  goSearch: (q) => go(q ? "#/search/" + encodeURIComponent(q) : "#/"),

  sync: () => doSync(true),

  toggleTheme: () => {
    // Flip the *resolved* theme so every click visibly switches light <-> dark.
    // (Cycling system -> light was a no-op when the system theme already
    // resolved to light, so the first click did nothing.)
    const next = resolvedTheme() === "light" ? "dark" : "light";
    store.set({ theme: next });
    writeJSON(KEYS.theme, next);
    applyTheme();
    patchShell(store.get());
  },

  toggleLang: () => {
    const next = store.get().lang === "ar" ? "en" : "ar";
    store.set({ lang: next });
    writeJSON(KEYS.lang, next);
    applyLang();
    renderAppShell();
    renderRoute();
  },

  toggleStar: (id) => {
    if (!id) return;
    const stars = store.get().stars.slice();
    const i = stars.indexOf(id);
    const lang = store.get().lang;
    if (i > -1) {
      stars.splice(i, 1);
      showToast(t(lang, "toast_removed"));
    } else {
      stars.push(id);
      showToast(t(lang, "toast_saved"));
    }
    store.set({ stars });
    writeJSON(KEYS.stars, stars);
  },

  copyLink: (url) => {
    copyText(url || "");
    showToast(t(store.get().lang, "toast_link"));
  },

  onSearchInput: (value) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const trimmed = String(value || "").trim();
      const route = currentRoute();
      if (!trimmed) {
        if (route.name === "search") go("#/");
      } else {
        go("#/search/" + encodeURIComponent(trimmed));
      }
    }, 180);
  },

  /** Record a file open (recents) — also used by lab links. */
  recordOpen: (id) => {
    const state = store.get();
    const entry = state.index ? state.index.byId.get(id) : null;
    if (!entry || entry.node.type !== "file") return;
    const recent = state.recent.filter((x) => x !== id);
    recent.unshift(id);
    const trimmed = recent.slice(0, 8);
    store.set({ recent: trimmed });
    writeJSON(KEYS.recent, trimmed);
  },

  setSort: (value) => {
    store.set({ sort: value });
    writeJSON(KEYS.sort, value);
  },

  setLayout: (value) => {
    store.set({ layout: value });
    writeJSON(KEYS.layout, value);
  },

  setFilter: (value) => {
    store.set({ filter: value });
    writeJSON(KEYS.filter, value);
  },

  markAllRead: () => {
    const alerts = markAllRead(store.get());
    store.set(alerts);
  },

  addReminder: (title, date) => {
    const reminders = addReminder(title, date);
    const alerts = computeAlerts(store.get());
    store.set({ ...alerts, reminders });
    showToast(t(store.get().lang, "rem_added"));
  },

  reminderAction: (id, what) => {
    const reminders = reminderAction(id, what);
    const alerts = computeAlerts(store.get());
    store.set({ ...alerts, reminders });
  },

  enableNotifications: () => {
    enableNotifications(store.get(), (ar, en) => (store.get().lang === "ar" ? ar : en), (perm) => {
      const lang = store.get().lang;
      if (perm === "granted") showToast(t(lang, "notif_enabled"));
      else if (perm === "denied") showToast(t(lang, "notif_blocked"));
      else if (perm === "unsupported") showToast(t(lang, "notif_not_supported"));
      renderRoute();
    });
  },

  install: () => triggerInstall(),

  clearCache: () => {
    clearCache();
    window.location.reload();
  },

  askClear: () => {
    store.set({ chat: [] });
    writeJSON(KEYS.chat, []);
  },

  askSend: (question, subject) => {
    const state = store.get();
    const q = String(question || "").trim();
    if (!q || state.asking) return;
    const lang = state.lang;
    const chat = state.chat.concat([{ role: "user", text: q }]);
    store.set({ chat, asking: true, askSubject: subject || "" });
    writeJSON(KEYS.chat, chat);

    const related = findRelated(state.index, q, 6);
    const fallback = (text) => {
      const next = store.get().chat.concat([{ role: "assistant", text, related, links: true }]);
      store.set({ chat: next, asking: false });
      writeJSON(KEYS.chat, next);
    };

    if (!CFG.AI || CFG.AI.enabled === false) {
      fallback(t(lang, "ask_disabled"));
      return;
    }
    if (!isConfigured()) {
      fallback(t(lang, "ask_disabled"));
      return;
    }
    apiAsk(q, subject || "")
      .then((res) => {
        let text = "";
        let rel = related;
        if (res && res.ok === false) {
          if (res.error === "limit") text = t(lang, "ask_limit");
          else text = t(lang, "ask_error");
        } else if (res && res.answer) {
          text = String(res.answer);
          if (Array.isArray(res.related) && res.related.length) {
            rel = res.related
              .map((id) => state.index.byId.get(id))
              .filter(Boolean)
              .slice(0, 6);
          }
        } else {
          text = t(lang, "ask_error");
        }
        const next = store.get().chat.concat([{ role: "assistant", text, related: rel, links: true }]);
        store.set({ chat: next, asking: false });
        writeJSON(KEYS.chat, next);
      })
      .catch(() => {
        fallback(t(lang, "ask_error"));
      });
  },

  askGemini: (question) => {
    copyText(question || "");
    showToast(t(store.get().lang, "ask_copied"));
    window.open("https://gemini.google.com/", "_blank", "noopener");
  },
};

/* ---------- GPA actions (edit the module-scope gpaData, save, re-render) ---------- */

function gpaRerender() {
  gpaLib.save(gpaData);
  renderRoute();
  showToast(t(store.get().lang, "gpa_saved"));
}

/** Save + re-render the totals without a toast (number inputs). */
function gpaSaveAndRender() {
  gpaLib.save(gpaData);
  renderRoute();
}

function gpaNum(value) {
  if (value === "" || value === null || value === undefined) return "";
  const n = Number(value);
  return Number.isFinite(n) ? n : "";
}

function handleGpaAction(el) {
  const action = el.getAttribute("data-action");
  const idx = Number(el.getAttribute("data-idx"));
  if (!gpaData) gpaData = gpaLib.load(store.get().lang);
  switch (action) {
    case "gpa-grade":
      gpaData.rows[idx].grade = el.value;
      gpaRerender();
      break;
    case "gpa-credits":
      gpaData.rows[idx].credits = gpaNum(el.value);
      gpaSaveAndRender();
      break;
    case "gpa-name":
      gpaData.rows[idx].name = el.value;
      gpaLib.save(gpaData);
      break;
    case "gpa-del":
      gpaData.rows.splice(idx, 1);
      gpaRerender();
      break;
    case "gpa-add":
      gpaData.rows.push({ name: "", credits: 3, grade: "" });
      gpaRerender();
      break;
    case "gpa-reset":
      gpaData = gpaLib.blank(store.get().lang);
      gpaRerender();
      break;
    case "gpa-prev-gpa":
      gpaData.prevGpa = gpaNum(el.value);
      gpaSaveAndRender();
      break;
    case "gpa-prev-hours":
      gpaData.prevHours = gpaNum(el.value);
      gpaSaveAndRender();
      break;
    case "gpa-target":
      gpaData.target = gpaNum(el.value);
      gpaSaveAndRender();
      break;
    case "gpa-target-hours":
      gpaData.targetHours = gpaNum(el.value);
      gpaSaveAndRender();
      break;
    default:
      break;
  }
}

/* ---------- global delegated clicks (all views) ---------- */

function bindGlobalClicks() {
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target.closest("[data-action]") : null;
    if (!el) return;
    const action = el.getAttribute("data-action");
    switch (action) {
      case "toggle-star":
        e.preventDefault();
        actions.toggleStar(el.getAttribute("data-id"));
        renderRoute();
        break;
      case "sort":
      case "layout":
      case "filter":
        // handled by the change listener for <select>; buttons handled here
        if (action === "layout") actions.setLayout(el.getAttribute("data-layout"));
        if (action === "filter") actions.setFilter(el.getAttribute("data-filter"));
        break;
      case "mark-read":
        actions.markAllRead();
        break;
      case "rem-toggle":
        actions.reminderAction(el.getAttribute("data-id"), "toggle");
        break;
      case "rem-del":
        actions.reminderAction(el.getAttribute("data-id"), "del");
        break;
      case "notif-enable":
        actions.enableNotifications();
        break;
      case "ask-clear":
        actions.askClear();
        break;
      case "ask-example":
        actions.askSend(el.getAttribute("data-q") || "", store.get().askSubject);
        break;
      case "ask-gemini":
        actions.askGemini(el.getAttribute("data-q") || "");
        break;
      case "install":
        actions.install();
        break;
      case "clear-cache":
        actions.clearCache();
        break;
      case "lang":
        actions.toggleLang();
        break;
      case "theme":
        actions.toggleTheme();
        break;
      case "sync":
        actions.sync();
        break;
      default:
        // GPA buttons (add/del/reset) act on click; grade/credit/name
        // inputs act on change — handling them on click would re-render
        // the view and close the open select before the user picks.
        if (["gpa-add", "gpa-del", "gpa-reset"].includes(action)) handleGpaAction(el);
        break;
    }
  });

  document.addEventListener("change", (e) => {
    const el = e.target.closest ? e.target.closest("[data-action]") : null;
    if (!el) return;
    const action = el.getAttribute("data-action");
    if (action === "sort") actions.setSort(el.value);
    else if (action.startsWith("gpa-")) handleGpaAction(el);
  });

  // Record opens (recents) on any file link.
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target.closest("[data-open]") : null;
    if (el) actions.recordOpen(el.getAttribute("data-open"));
  });

  // Forms: reminders + assistant.
  document.addEventListener("submit", (e) => {
    const form = e.target.closest ? e.target.closest("[data-action-form]") : null;
    if (!form) return;
    e.preventDefault();
    const kind = form.getAttribute("data-action-form");
    if (kind === "rem-add") {
      const title = form.querySelector("#rem-title");
      const date = form.querySelector("#rem-date");
      if (!title || !date || !title.value.trim() || !date.value) {
        showToast(t(store.get().lang, "rem_need"));
        return;
      }
      actions.addReminder(title.value, date.value);
    } else if (kind === "ask-send") {
      const input = form.querySelector("#ask-input");
      const subject = form.querySelector("#ask-subject");
      if (!input) return;
      const q = input.value;
      input.value = "";
      actions.askSend(q, subject ? subject.value : "");
    }
  });
}

function boot() {
  // GitHub Pages SPA redirect: 404.html saved the deep link here.
  try {
    const redirect = sessionStorage.getItem("fcaihub:redirect");
    if (redirect && !window.location.hash) {
      sessionStorage.removeItem("fcaihub:redirect");
      const hash = redirect.includes("#") ? redirect.slice(redirect.indexOf("#")) : "";
      if (hash) window.location.hash = hash;
    }
  } catch {
    /* storage blocked: ignore */
  }
  try {
    store.set({
      lang: localStorage.getItem(KEYS.lang) || CFG.DEFAULT_LANG || "ar",
      theme: localStorage.getItem(KEYS.theme) || CFG.DEFAULT_THEME || "system",
      layout: localStorage.getItem(KEYS.layout) || "grid",
      filter: localStorage.getItem(KEYS.filter) || "all",
      sort: localStorage.getItem(KEYS.sort) || "name",
    });
  } catch {
    /* storage blocked: defaults stand */
  }
  store.set({
    stars: readJSON(KEYS.stars, []),
    recent: readJSON(KEYS.recent, []),
    chat: readJSON(KEYS.chat, []),
  });

  applyTheme();
  applyLang();
  syncRouteState();
  renderAppShell();
  renderRoute();
  bindGlobalClicks();
  setupPwa();

  // Re-render the route (and patch the shell) on every store change.
  // The search input lives in the shell, outside #main, so typing never
  // loses focus to a re-render.
  store.subscribe(() => {
    renderRoute();
    patchShell(store.get());
  });

  window.addEventListener("hashchange", () => {
    syncRouteState();
    renderRoute();
    patchShell(store.get());
    window.scrollTo({ top: 0 });
  });

  window.addEventListener("online", () => store.set({ offline: false }));
  window.addEventListener("offline", () => store.set({ offline: true }));

  try {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (store.get().theme === "system") applyTheme();
    });
  } catch {
    /* old browser: ignore */
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      const input = document.getElementById("q");
      if (input) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    }
  });

  loadData({
    onUpdate: (res) => applyData(res),
  })
    .then((res) => applyData(res))
    .catch((err) => {
      store.set({
        loading: false,
        error: String(err && err.message ? err.message : err),
      });
    });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
