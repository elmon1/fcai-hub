/* ==========================================================================
   FCAI Hub (rebuild) — alerts & reminders logic (pure-ish helpers).
   Same behaviour as the old app: first visit baselines every current file
   id as seen; later, any file id not in the baseline is "new" (lab virtual
   entries never count as new). Announcements are unread until marked read.
   Reminders are local-only. All state lives in the store; this module only
   computes and persists the pieces.
   ========================================================================== */

import { KEYS, readJSON, writeJSON } from "../store.js";

export function todayStr() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function daysUntil(dateStr) {
  const a = new Date(todayStr() + "T00:00:00");
  const b = new Date(dateStr + "T00:00:00");
  return Math.round((b - a) / 86400000);
}

/**
 * computeAlerts(state) → {newFiles, newAnn, reminders, dueReminders}.
 * Reads/writes the seen/annSeen/reminders keys. Call after every data load.
 */
export function computeAlerts(state) {
  const files = state.index ? state.index.files : [];
  let seen = readJSON(KEYS.seen, null);
  if (!Array.isArray(seen)) {
    // First visit: everything currently in the library counts as read.
    seen = files.map((e) => e.node.id);
    writeJSON(KEYS.seen, seen);
  }
  const seenSet = new Set(seen);
  const newFiles = files.filter((e) => !seenSet.has(e.node.id) && !e.node.labUrl);

  const annSeen = readJSON(KEYS.annSeen, []);
  const newAnn = (state.sheet.announcements || []).filter((a) => annSeen.indexOf(a.id) === -1);

  let reminders = readJSON(KEYS.reminders, []);
  if (!Array.isArray(reminders)) reminders = [];
  const dueReminders = reminders.filter((r) => !r.done && daysUntil(r.date) <= 1);

  return { newFiles, newAnn, reminders, dueReminders };
}

export function alertCount(state) {
  return (state.newFiles || []).length + (state.newAnn || []).length + (state.dueReminders || []).length;
}

export function markAllRead(state) {
  const ids = state.index ? state.index.files.map((e) => e.node.id) : [];
  writeJSON(KEYS.seen, ids);
  writeJSON(
    KEYS.annSeen,
    (state.sheet.announcements || []).map((a) => a.id),
  );
  return computeAlerts(state);
}

export function addReminder(title, date) {
  const list = readJSON(KEYS.reminders, []);
  const arr = Array.isArray(list) ? list : [];
  arr.push({ id: "r" + Date.now(), title: String(title).trim().slice(0, 80), date, done: false });
  arr.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  writeJSON(KEYS.reminders, arr);
  return arr;
}

export function reminderAction(id, what) {
  const list = readJSON(KEYS.reminders, []);
  const arr = Array.isArray(list) ? list : [];
  const next =
    what === "del"
      ? arr.filter((r) => r.id !== id)
      : arr.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
  writeJSON(KEYS.reminders, next);
  return next;
}
