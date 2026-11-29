/* ==========================================================================
   FCAI Hub — service worker
   Static shell: cache first, refreshed in the background.
   Library API: never cached here (the app keeps its own 10-minute copy).
   ========================================================================== */

var VERSION = "fcaihub-v13";
var SHELL = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/config.js",
  "./js/i18n.js",
  "./js/api.js",
  "./js/gpa.js",
  "./js/gpa-view.js",
  "./js/app.js",
  "./js/pwa.js",
  "./js/about.js",
  "./offline.html",
  "./js/explain.js",
  "./data/explain.js",
  "./manifest.json",
  "./data/library.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./physics-1-lab/index.html",
  "./physics-1-lab/simulators.html",
  "./physics-1-lab/experiments/01-simple-pendulum.html",
  "./physics-1-lab/experiments/02-hookes-law.html",
  "./physics-1-lab/experiments/03-viscosity-stokes.html",
  "./physics-1-lab/experiments/04-air-track.html",
  "./physics-1-lab/experiments/05-mechanical-equivalent-of-heat.html",
  "./physics-1-lab/experiments/06-specific-heat.html",
  "./physics-1-lab/experiments/07-boyles-law.html",
  "./physics-1-lab/experiments/08-linear-thermal-expansion.html",
  "./physics-1-lab/experiments/09-latent-heat-of-fusion.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      /* Cache each file on its own: one missing file must not fail the
         whole install (cache.addAll is all-or-nothing). */
      return Promise.all(SHELL.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== VERSION) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);

  /* Apps Script / any external API: straight to the network. */
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match("./index.html").then(function (hit) { return hit || caches.match("./offline.html"); });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached || caches.match("./offline.html"); });
      return cached || network;
    })
  );
});


self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) { list[i].navigate("./#/alerts").catch(function () {}); return list[i].focus(); }
      }
      return self.clients.openWindow("./#/alerts");
    })
  );
});
