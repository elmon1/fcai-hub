/* ==========================================================================
   FCAI Hub (rebuild) — service worker.
   Static shell: cache first, refreshed in the background.
   Library API: never cached here (the app keeps its own 10-minute copy).
   The SHELL list below is GENERATED — run `node scripts/gen-sw-shell.mjs`
   after adding or removing files. Do not edit the list by hand.
   ========================================================================== */

var VERSION = "fcaihub-v14";
var SHELL = [
  "./",
  "./404.html",
  "./css/main.css",
  "./css/tokens.css",
  "./data/explain.js",
  "./data/library.json",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon.svg",
  "./index.html",
  "./js/api.js",
  "./js/config.js",
  "./js/i18n.js",
  "./js/lib/alerts.js",
  "./js/lib/drive.js",
  "./js/lib/format.js",
  "./js/lib/gpa.js",
  "./js/lib/icons.js",
  "./js/lib/index.js",
  "./js/main.js",
  "./js/notify.js",
  "./js/pwa.js",
  "./js/router.js",
  "./js/store.js",
  "./js/views/about.js",
  "./js/views/alerts-view.js",
  "./js/views/ask.js",
  "./js/views/browse.js",
  "./js/views/category.js",
  "./js/views/explain.js",
  "./js/views/folder.js",
  "./js/views/gpa-view.js",
  "./js/views/home.js",
  "./js/views/saved.js",
  "./js/views/search.js",
  "./js/views/shared.js",
  "./js/views/shell.js",
  "./manifest.json",
  "./offline.html",
  "./physics-1-lab/diagrams/01-pendulum.svg",
  "./physics-1-lab/diagrams/02-hooke.svg",
  "./physics-1-lab/diagrams/03-viscosity.svg",
  "./physics-1-lab/diagrams/04-airtrack.svg",
  "./physics-1-lab/diagrams/05-joule.svg",
  "./physics-1-lab/diagrams/06-specific-heat.svg",
  "./physics-1-lab/diagrams/07-boyle.svg",
  "./physics-1-lab/diagrams/08-expansion.svg",
  "./physics-1-lab/experiments/01-simple-pendulum.html",
  "./physics-1-lab/experiments/02-hookes-law.html",
  "./physics-1-lab/experiments/03-viscosity-stokes.html",
  "./physics-1-lab/experiments/04-air-track.html",
  "./physics-1-lab/experiments/05-mechanical-equivalent-of-heat.html",
  "./physics-1-lab/experiments/06-specific-heat.html",
  "./physics-1-lab/experiments/07-boyles-law.html",
  "./physics-1-lab/experiments/08-linear-thermal-expansion.html",
  "./physics-1-lab/experiments/09-latent-heat-of-fusion.html",
  "./physics-1-lab/index.html",
  "./physics-1-lab/simulators.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(VERSION)
      .then(function (cache) {
        return cache.addAll(SHELL);
      })
      .catch(function () {
        /* offline install: some assets may fail, the app still works */
      })
      .then(function () {
        return self.skipWaiting();
      }),
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (key) { return key !== VERSION; }).map(function (key) { return caches.delete(key); }),
        );
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // third-party: browser handles it
  if (url.pathname.includes("/api/") || url.pathname.includes("script.google")) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      caches.match("./index.html").then(function (cached) {
        return cached || fetch(event.request);
      }),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request)
        .then(function (res) {
          if (res && res.ok && (url.pathname.startsWith("/css/") || url.pathname.startsWith("/js/") || url.pathname.startsWith("/icons/"))) {
            var copy = res.clone();
            caches.open(VERSION).then(function (cache) { cache.put(event.request, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match("./offline.html");
        });
    }),
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
