/* ==========================================================================
   FCAI Hub (rebuild) — store: one state object + persistence.
   Views subscribe to the slices they need; nobody mutates state directly
   except through store.set(). All localStorage keys live here, in one place.
   Keys are the OLD app's keys (fcaihub:*) so existing users keep their
   stars, recents, GPA, reminders and chat on cutover.
   ========================================================================== */

export const KEYS = {
  theme: "fcaihub:theme",
  lang: "fcaihub:lang",
  layout: "fcaihub:layout",
  filter: "fcaihub:filter",
  sort: "fcaihub:sort",
  stars: "fcaihub:stars",
  recent: "fcaihub:recent",
  seen: "fcaihub:seen:v1",
  annSeen: "fcaihub:annseen:v1",
  reminders: "fcaihub:reminders:v1",
  notifSig: "fcaihub:notifsig:v1",
  chat: "fcaihub:chat:v1",
  cache: "fcaihub:cache:v2",
  installDismissed: "fcaihub.installDismissed",
};

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked (private mode): in-memory state still works */
  }
}

export const store = {
  state: {
    lang: "ar",
    theme: "system",
    layout: "grid",
    filter: "all",
    sort: "name",
    tree: null,
    sheet: { announcements: [] },
    index: null,
    generated: "",
    source: "",
    updated: 0,
    loading: true,
    error: null,
    offline: typeof navigator !== "undefined" ? !navigator.onLine : false,
    stars: [],
    recent: [],
    // Alerts (computed by lib/alerts.js after each data load).
    newFiles: [],
    newAnn: [],
    reminders: [],
    dueReminders: [],
    // Assistant.
    chat: [],
    asking: false,
    askSubject: "",
    routeName: "home",
    routeQuery: "",
  },

  _listeners: new Set(),

  get() {
    return this.state;
  },

  set(patch) {
    Object.assign(this.state, patch);
    for (const fn of this._listeners) fn(this.state);
  },

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  },
};
