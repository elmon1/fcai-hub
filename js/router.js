/* ==========================================================================
   FCAI Hub (rebuild) — hash router.
   All 11 routes: home (#/), browse (#/browse), folder (#/f/:id), category
   (#/c/:key), search (#/search/:q), GPA (#/gpa), saved (#/saved), alerts
   (#/alerts), ask (#/ask), explain (#/explain, #/explain/:idx), about
   (#/about). Unknown hashes fall back to home (same as the old app).
   ========================================================================== */

export function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * parseHash("#/search/ماث") → {name:"search", q:"ماث"} (pure function).
 * parseHash("#/explain/2") → {name:"explain", idx:2}.
 * parseHash("#/explain") → {name:"explain", idx:-1}.
 */
export function parseHash(hash) {
  const raw = String(hash || "").replace(/^#\/?/, "");
  const parts = raw.split("/").filter((p) => p.length > 0);
  if (parts.length === 0) return { name: "home" };
  switch (parts[0]) {
    case "f":
      return { name: "folder", id: parts[1] || "" };
    case "c":
      return { name: "category", key: safeDecode(parts.slice(1).join("/")) };
    case "browse":
      return { name: "browse" };
    case "gpa":
      return { name: "gpa" };
    case "saved":
      return { name: "saved" };
    case "alerts":
      return { name: "alerts" };
    case "ask":
      return { name: "ask" };
    case "about":
      return { name: "about" };
    case "explain": {
      const idx = parts[1] === undefined ? -1 : parseInt(parts[1], 10);
      return { name: "explain", idx: Number.isNaN(idx) ? -1 : idx };
    }
    case "search":
      return { name: "search", q: safeDecode(parts.slice(1).join("/")) };
    default:
      return { name: "home" };
  }
}

export function currentRoute() {
  return parseHash(window.location.hash);
}

export function go(hash) {
  if (window.location.hash === hash) {
    window.dispatchEvent(new Event("hashchange"));
    return;
  }
  window.location.hash = hash;
}
