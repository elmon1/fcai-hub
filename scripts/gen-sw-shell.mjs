#!/usr/bin/env node
/* ==========================================================================
   FCAI Hub (rebuild) — regenerate the service worker's shell list.
   Usage:  node scripts/gen-sw-shell.mjs        (run from src/)
           node scripts/gen-sw-shell.mjs --check (CI: fail if sw.js is stale)
   The shell list is generated from the files actually on disk, so it can
   never drift from the layout the way a hand-maintained list did.
   ========================================================================== */

import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const SW_PATH = join(ROOT, "sw.js");

const INCLUDE = [
  "index.html",
  "offline.html",
  "404.html",
  "manifest.json",
  "css",
  "js",
  "data",
  "icons",
  "physics-1-lab",
];
const SKIP_FILES = new Set(["sw.js"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "tests", "scripts"]);

function walk(dir, out) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      walk(p, out);
    } else if (st.isFile()) {
      if (SKIP_FILES.has(name)) continue;
      if (name.endsWith(".md")) continue; // docs are not part of the shell
      out.push(relative(ROOT, p).split(sep).join("/"));
    }
  }
}

const files = [];
for (const entry of INCLUDE) {
  const p = join(ROOT, entry);
  if (!existsSync(p)) continue;
  const st = statSync(p);
  if (st.isDirectory()) walk(p, files);
  else files.push(entry);
}
files.sort();
const shell = ["./", ...files.map((f) => "./" + f)];

const template = `/* ==========================================================================
   FCAI Hub (rebuild) — service worker.
   Static shell: cache first, refreshed in the background.
   Library API: never cached here (the app keeps its own 10-minute copy).
   The SHELL list below is GENERATED — run \`node scripts/gen-sw-shell.mjs\`
   after adding or removing files. Do not edit the list by hand.
   ========================================================================== */

var VERSION = "fcaihub-v14";
var SHELL = ${JSON.stringify(shell, null, 2).replace(/\n/g, "\n")};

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
`;

const check = process.argv.includes("--check");
if (check) {
  const current = existsSync(SW_PATH) ? readFileSync(SW_PATH, "utf8") : "";
  if (current !== template) {
    console.error("sw.js is stale — run: node scripts/gen-sw-shell.mjs");
    process.exit(1);
  }
  console.log("sw.js is up to date (" + shell.length + " shell entries).");
} else {
  writeFileSync(SW_PATH, template);
  console.log("Wrote sw.js with " + shell.length + " shell entries.");
}
