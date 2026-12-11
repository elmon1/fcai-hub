/* ==========================================================================
   FCAI Hub (rebuild) — device notifications (Notification API only).
   A static site cannot receive pushes in the background — the UI says so
   honestly, same as the old app. Notifications fire only while the app is
   open or installed, at most once per day-signature.
   ========================================================================== */

import { KEYS, readJSON, writeJSON } from "./store.js";
import { todayStr } from "./lib/alerts.js";

export function notifSupported() {
  return typeof Notification !== "undefined";
}

export function showNotice(title, body, tag) {
  if (!notifSupported() || Notification.permission !== "granted") return;
  const opts = {
    body,
    tag: tag || "fcai",
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    lang: document.documentElement.lang || "ar",
    dir: (document.documentElement.lang || "ar") === "ar" ? "rtl" : "ltr",
  };
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, opts))
        .catch(() => {
          try {
            new Notification(title, opts);
          } catch {
            /* ignore */
          }
        });
    } else {
      new Notification(title, opts);
    }
  } catch {
    /* ignore */
  }
}

/** Runs after each load/sync while the app is open. */
export function maybeNotify(state, L) {
  if (!notifSupported() || Notification.permission !== "granted") return;
  const parts = [];
  if (state.newFiles.length) parts.push(L(state.newFiles.length + " ملف جديد", state.newFiles.length + " new files"));
  if (state.newAnn.length) parts.push(L(state.newAnn.length + " إعلان جديد", state.newAnn.length + " new announcements"));
  if (state.dueReminders.length) parts.push(L(state.dueReminders.length + " تذكير قرب موعده", state.dueReminders.length + " reminders due"));
  if (!parts.length) return;
  const sig = parts.join("|") + "|" + todayStr();
  if (readJSON(KEYS.notifSig, "") === sig) return;
  writeJSON(KEYS.notifSig, sig);
  showNotice("FCAI Hub", parts.join(" · "), "fcai-alerts");
}

export function enableNotifications(state, L, done) {
  if (!notifSupported()) {
    done("unsupported");
    return;
  }
  const finish = (perm) => done(perm);
  try {
    // Old Safari: requestPermission() takes a callback and returns
    // undefined instead of a Promise — handle both shapes.
    const pr = Notification.requestPermission(finish);
    if (pr && pr.then) pr.then(finish);
  } catch {
    finish("default");
  }
}
