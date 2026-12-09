/* ==========================================================================
   FCAI Hub (rebuild) — data layer.
   Same contract as the old app: fresh localStorage cache (10 min) → live
   Apps Script API (fetch 25 s, then JSONP fallback — Apps Script sometimes
   answers without CORS headers) → stale cache → bundled snapshot.
   JSONP is kept: the live API's CORS behaviour was re-verified against the
   old code's reason for it, and the fallback costs nothing when fetch
   works. The study assistant (ask) uses the same callApi shape with a
   45 s timeout and is never retried after the API answered (each call
   counts against the daily AI limit).
   ========================================================================== */

import { APP_CONFIG as CFG } from "./config.js";
import { KEYS, readJSON, writeJSON } from "./store.js";

let memory = null;

function isFresh(entry) {
  const ttl = (CFG.CACHE_TTL_MINUTES || 10) * 60 * 1000;
  return !!entry && Date.now() - entry.t < ttl;
}

function withParams(url, params) {
  const qs = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(params[k]))
    .join("&");
  if (!qs) return url;
  return url + (url.includes("?") ? "&" : "?") + qs;
}

function fetchJson(url, timeoutMs = 25000) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(() => {
    if (ctrl) ctrl.abort();
  }, timeoutMs);
  return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
    .then((res) => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    })
    .then((text) => {
      clearTimeout(timer);
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Response was not JSON");
      }
      if (data && data.ok === false) {
        const apiErr = new Error(data.error || "API error");
        apiErr.api = true;
        throw apiErr;
      }
      return data;
    })
    .catch((err) => {
      clearTimeout(timer);
      throw err;
    });
}

/* JSONP fallback: Apps Script responses sometimes arrive without CORS
   headers. Code.gs wraps the payload when a `callback` parameter is sent. */
let jsonpSeq = 0;
function jsonp(url, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const name = "__fcaiCb" + ++jsonpSeq + "_" + Date.now();
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("timeout"));
    }, timeoutMs);

    function cleanup() {
      clearTimeout(timer);
      try {
        delete window[name];
      } catch {
        window[name] = undefined;
      }
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[name] = (data) => {
      cleanup();
      if (data && data.ok === false) reject(new Error(data.error || "API error"));
      else resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error("network"));
    };
    script.src = withParams(url, { callback: name });
    document.head.appendChild(script);
  });
}

function callApi(params) {
  const url = withParams(CFG.API_URL, params);
  return fetchJson(url, 25000).catch((err) => {
    if (err && /timeout/.test(err.message)) throw err;
    return jsonp(url, 25000);
  });
}

/** Study assistant: one question to Code.gs (action=ask). */
export function ask(question, subject) {
  if (!CFG.API_URL) return Promise.reject(Object.assign(new Error("ai_disabled"), { api: true }));
  const url = withParams(CFG.API_URL, { action: "ask", q: question, subject: subject || "" });
  return fetchJson(url, 45000).catch((err) => {
    if (err && (err.api || /timeout/.test(err.message))) throw err;
    return jsonp(url, 45000);
  });
}

function normalizeNode(raw, depth) {
  if (!raw || typeof raw !== "object") return null;
  const isFolder = raw.type === "folder" || raw.mime === "application/vnd.google-apps.folder";
  const node = {
    id: String(raw.id || ""),
    name: String(raw.name || "?"),
    type: isFolder ? "folder" : "file",
    mime: raw.mime || "",
    size: Number(raw.size || 0),
    updated: raw.updated || raw.modifiedTime || "",
    depth: depth || 0,
  };
  if (isFolder) {
    node.children = (raw.children || [])
      .map((c) => normalizeNode(c, (depth || 0) + 1))
      .filter(Boolean);
  }
  return node;
}

function normalizeTree(raw) {
  const root = raw && (raw.root || raw);
  const node = normalizeNode(root, 0);
  if (!node || node.type !== "folder") throw new Error("Unexpected tree payload");
  return node;
}

function normalizeSheet(raw) {
  if (!raw) return { announcements: [] };
  return {
    announcements: (raw.announcements || []).map((a) => ({
      id: String(a.id || a.title || ""),
      date: a.date || "",
      title: String(a.title || ""),
      body: String(a.body || ""),
      type: String(a.type || "info").toLowerCase(),
      pinned: String(a.pinned || "").toLowerCase() === "true" || a.pinned === true,
      link: a.link || "",
    })),
  };
}

function loadFromDataFile() {
  return fetchJson(CFG.DATA_URL || "data/library.json", 12000).then((data) => ({
    tree: normalizeTree(data.tree || data),
    sheet: normalizeSheet(data.sheet),
    source: "snapshot",
    generated: data.generated || "",
    updated: Date.now(),
  }));
}

function loadFromApi(force) {
  return callApi({ action: "all", refresh: force ? "1" : "" }).then((data) => ({
    tree: normalizeTree(data.tree || data),
    sheet: normalizeSheet(data.sheet),
    source: "api",
    generated: data.generated || "",
    updated: Date.now(),
  }));
}

function readCache() {
  if (memory) return memory;
  const parsed = readJSON(KEYS.cache, null);
  if (!parsed || !parsed.tree) return null;
  memory = parsed;
  return parsed;
}

function writeCache(tree, sheet) {
  memory = { t: Date.now(), tree, sheet: sheet || null };
  writeJSON(KEYS.cache, memory);
}

/**
 * loadData({force, onUpdate}) → Promise<{tree, sheet, source, generated,
 * updated, stale?, error?}>. source: "cache" | "api" | "snapshot".
 * With a stale cache and an onUpdate callback, the stale copy renders
 * immediately and the refresh happens in the background.
 */
export async function loadData({ force = false, onUpdate = null } = {}) {
  const cached = readCache();

  if (!CFG.API_URL) {
    // No API configured: the bundled snapshot is a static file.
    return loadFromDataFile();
  }

  if (!force && isFresh(cached)) {
    return {
      tree: cached.tree,
      sheet: cached.sheet || { announcements: [] },
      source: "cache",
      updated: cached.t,
    };
  }

  if (!force && cached && typeof onUpdate === "function") {
    loadFromApi(false)
      .then((res) => {
        writeCache(res.tree, res.sheet);
        onUpdate(res);
      })
      .catch(() => {});
    return {
      tree: cached.tree,
      sheet: cached.sheet || { announcements: [] },
      source: "cache",
      updated: cached.t,
    };
  }

  try {
    const res = await loadFromApi(force);
    writeCache(res.tree, res.sheet);
    return res;
  } catch (err) {
    if (cached) {
      return {
        tree: cached.tree,
        sheet: cached.sheet || { announcements: [] },
        source: "cache",
        updated: cached.t,
        stale: true,
        error: String(err && err.message ? err.message : err),
      };
    }
    // Last resort: the bundled file even when the API was configured.
    return loadFromDataFile();
  }
}

export function clearCache() {
  memory = null;
  try {
    localStorage.removeItem(KEYS.cache);
  } catch {
    /* ignore */
  }
}

export function isConfigured() {
  return !!CFG.API_URL;
}
