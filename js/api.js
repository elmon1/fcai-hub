/* ==========================================================================
   FCAI Hub — data layer
   Talks to the Apps Script API, keeps a 10-minute copy in localStorage,
   and uses the bundled library snapshot when no API_URL is configured.
   ========================================================================== */

window.API = (function () {
  "use strict";

  var CFG = window.APP_CONFIG;
  var CACHE_KEY = "fcaihub:cache:v2";
  var memory = null;

  /* ------------------------------------------------------------ cache --- */

  function readCache() {
    if (memory) return memory;
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.tree) return null;
      memory = parsed;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function writeCache(tree, sheet) {
    memory = { t: Date.now(), tree: tree, sheet: sheet || null };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(memory));
    } catch (err) {
      /* storage full or blocked (private mode): memory copy still works */
    }
  }

  function isFresh(entry) {
    var ttl = (CFG.CACHE_TTL_MINUTES || 10) * 60 * 1000;
    return !!entry && Date.now() - entry.t < ttl;
  }

  /* ------------------------------------------------------------ fetch --- */

  function withParams(url, params) {
    var qs = Object.keys(params)
      .filter(function (k) { return params[k] !== undefined && params[k] !== null && params[k] !== ""; })
      .map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]); })
      .join("&");
    if (!qs) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + qs;
  }

  function fetchJson(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
        reject(new Error("timeout"));
      }, timeoutMs || 25000);

      fetch(url, { method: "GET", redirect: "follow", signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.text();
        })
        .then(function (text) {
          clearTimeout(timer);
          var data;
          try {
            data = JSON.parse(text);
          } catch (err) {
            throw new Error("Response was not JSON");
          }
          if (data && data.ok === false) { var apiErr = new Error(data.error || "API error"); apiErr.api = true; throw apiErr; }
          resolve(data);
        })
        .catch(function (err) {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  /* JSONP fallback: Apps Script responses sometimes arrive without CORS
     headers. Code.gs wraps the payload when a `callback` parameter is sent. */
  var jsonpSeq = 0;
  function jsonp(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var name = "__fcaiCb" + (++jsonpSeq) + "_" + Date.now();
      var script = document.createElement("script");
      var timer = setTimeout(function () { cleanup(); reject(new Error("timeout")); }, timeoutMs || 25000);

      function cleanup() {
        clearTimeout(timer);
        try { delete window[name]; } catch (err) { window[name] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[name] = function (data) {
        cleanup();
        if (data && data.ok === false) reject(new Error(data.error || "API error"));
        else resolve(data);
      };
      script.onerror = function () { cleanup(); reject(new Error("network")); };
      script.src = withParams(url, { callback: name });
      document.head.appendChild(script);
    });
  }

  function callApi(params) {
    var url = withParams(CFG.API_URL, params);
    return fetchJson(url, 25000).catch(function (err) {
      if (err && /timeout/.test(err.message)) throw err;
      return jsonp(url, 25000);
    });
  }

  /* Study assistant: one question to Code.gs (action=ask). Never retried
     after the API answered (each call counts against the daily AI limit). */
  function ask(question, subject) {
    if (!CFG.API_URL) return Promise.reject(Object.assign(new Error("ai_disabled"), { api: true }));
    var url = withParams(CFG.API_URL, { action: "ask", q: question, subject: subject || "" });
    return fetchJson(url, 45000).catch(function (err) {
      if (err && (err.api || /timeout/.test(err.message))) throw err;
      return jsonp(url, 45000);
    });
  }

  /* ---------------------------------------------------------- shapes ---- */

  function normalizeNode(raw, depth) {
    if (!raw || typeof raw !== "object") return null;
    var isFolder = raw.type === "folder" || raw.mime === "application/vnd.google-apps.folder";
    var node = {
      id: String(raw.id || ""),
      name: String(raw.name || "?"),
      type: isFolder ? "folder" : "file",
      mime: raw.mime || "",
      size: Number(raw.size || 0),
      updated: raw.updated || raw.modifiedTime || "",
      depth: depth || 0
    };
    if (isFolder) {
      node.children = (raw.children || []).map(function (c) { return normalizeNode(c, (depth || 0) + 1); })
        .filter(Boolean);
    }
    return node;
  }

  function normalizeTree(raw) {
    var root = raw && (raw.root || raw);
    var node = normalizeNode(root, 0);
    if (!node || node.type !== "folder") throw new Error("Unexpected tree payload");
    return node;
  }

  function normalizeSheet(raw) {
    if (!raw) return { announcements: [] };
    return {
      announcements: (raw.announcements || []).map(function (a) {
        return {
          id: String(a.id || a.title || ""),
          date: a.date || "",
          title: String(a.title || ""),
          body: String(a.body || ""),
          type: String(a.type || "info").toLowerCase(),
          pinned: String(a.pinned || "").toLowerCase() === "true" || a.pinned === true,
          link: a.link || ""
        };
      })
    };
  }

  /* ------------------------------------------------------------ load ---- */

  function loadDemo() {
    return fetchJson(CFG.DEMO_URL || "data/library.json", 12000).then(function (data) {
      return {
        tree: normalizeTree(data.tree || data),
        sheet: normalizeSheet(data.sheet),
        source: "snapshot",
        generated: data.generated || "",
        updated: Date.now()
      };
    });
  }

  /**
   * load({ force }) -> Promise<{tree, sheet, source, updated, stale?, error?}>
   * source: "cache" (fresh copy), "api" (just fetched), "snapshot".
   */
  function load(options) {
    var force = !!(options && options.force);
    var cached = readCache();

    if (!CFG.API_URL) {
      /* No API yet: the bundled snapshot is a static file, always read it. */
      return loadDemo();
    }

    if (!force && isFresh(cached)) {
      return Promise.resolve({
        tree: cached.tree,
        sheet: cached.sheet || { announcements: [] },
        source: "cache",
        updated: cached.t
      });
    }

    /* Returning visitor with an older copy: show it now, refresh in the background. */
    if (!force && cached && options && typeof options.onUpdate === "function") {
      callApi({ action: "all", refresh: "" }).then(function (data) {
        var t2 = normalizeTree(data.tree || data);
        var s2 = normalizeSheet(data.sheet);
        writeCache(t2, s2);
        options.onUpdate({ tree: t2, sheet: s2, source: "api", updated: Date.now() });
      }).catch(function () {});
      return Promise.resolve({ tree: cached.tree, sheet: cached.sheet || { announcements: [] }, source: "cache", updated: cached.t });
    }

    return callApi({ action: "all", refresh: force ? "1" : "" })
      .then(function (data) {
        var tree = normalizeTree(data.tree || data);
        var sheet = normalizeSheet(data.sheet);
        writeCache(tree, sheet);
        return { tree: tree, sheet: sheet, source: "api", updated: Date.now() };
      })
      .catch(function (err) {
        if (cached) {
          return {
            tree: cached.tree,
            sheet: cached.sheet || { announcements: [] },
            source: "cache",
            updated: cached.t,
            stale: true,
            error: String(err && err.message ? err.message : err)
          };
        }
        return loadDemo();
      });
  }

  function clearCache() {
    memory = null;
    try { localStorage.removeItem(CACHE_KEY); } catch (err) {}
  }

  return {
    load: load,
    ask: ask,
    clearCache: clearCache,
    normalizeTree: normalizeTree,
    isConfigured: function () { return !!CFG.API_URL; }
  };
})();
