/* ==========================================================================
   FCAI Hub (rebuild) — PWA wiring (install prompt, update prompt).
   Same behaviour as the old app: show a native install button when
   beforeinstallprompt fires, an update bar when the new service worker is
   ready, and register sw.js when the browser supports it.
   The install prompt lives in the store (state.installPrompt) so the
   about view can render the button.
   ========================================================================== */

import { store } from "./store.js";
import { translate as t } from "./i18n.js";

const SW_PATH = "sw.js";
let installPrompt = null;
let installing = false;

export function setDeferredPrompt(e) {
  installPrompt = e;
  store.set({ installPrompt: true });
}

export function triggerInstall() {
  if (!installPrompt) return;
  const p = installPrompt;
  installPrompt = null;
  store.set({ installPrompt: false });
  try {
    p.prompt();
  } catch {
    /* ignore */
  }
}

function isStandalone() {
  const mq = window.matchMedia("(display-mode: standalone)").matches;
  const nav = typeof navigator !== "undefined" && navigator.standalone === true;
  return mq || nav;
}

export function setupPwa() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    if (isStandalone() || localStorage.getItem("fcaihub.installDismissed")) return;
    setDeferredPrompt(e);
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    store.set({ installPrompt: false });
  });

  const updateBar = document.getElementById("update-bar");
  if (!("serviceWorker" in navigator)) return;

  const showUpdate = (reg, worker) => {
    if (!updateBar) return;
    const dismiss = updateBar.querySelector('[data-action="dismiss"]');
    const applyBtn = updateBar.querySelector('[data-action="apply"]');
    if (dismiss) {
      dismiss.onclick = () => {
        updateBar.classList.remove("is-on");
      };
    }
    if (applyBtn) {
      applyBtn.onclick = () => {
        if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
      };
    }
    // Only show the bar for a genuine update: an older worker must already
    // be active. On a first install there is nothing to update from, and
    // the bar must not cover content on first load.
    const apply = () => {
      if (worker.state === "installed" && reg.waiting && reg.active) {
        updateBar.classList.add("is-on");
      }
    };
    if (worker.state === "installed" && reg.waiting) apply();
    else worker.addEventListener("statechange", apply);
  };

  const maybeRegister = () => {
    if (!document.hidden && !installing) {
      installing = true;
      navigator.serviceWorker
        .register(SW_PATH)
        .then((reg) => {
          if (reg.waiting) showUpdate(reg, reg.waiting);
          reg.addEventListener("updatefound", () => {
            if (reg.installing) showUpdate(reg, reg.installing);
          });
        })
        .catch(() => {
          /* service worker registration is best-effort */
        });
    }
  };
  if (document.visibilityState === "visible") maybeRegister();
  document.addEventListener("visibilitychange", maybeRegister);
  if ("caches" in window) setTimeout(maybeRegister, 2500);
}
