/* ==========================================================================
   FCAI Hub (rebuild) — pure formatting helpers. No DOM, no state.
   ========================================================================== */

/** Escape a value for safe insertion into HTML. */
export function esc(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function fmtSize(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return (v >= 10 || i === 0 ? Math.round(v) : v.toFixed(1)) + " " + units[i];
}

export function fmtDate(value, lang = "ar") {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function relTime(lang, ts) {
  if (!ts) return "";
  const diff = Math.max(0, Date.now() - Number(ts));
  const mins = Math.round(diff / 60000);
  if (mins < 1) return lang === "ar" ? "الآن" : "just now";
  if (mins < 60) return lang === "ar" ? `من ${mins} دقيقة` : `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return lang === "ar" ? `من ${hours} ساعة` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  return lang === "ar" ? `من ${days} يوم` : `${days}d ago`;
}

/** Arabic normalization for search: strip diacritics, unify alef/yeh/teh. */
export function normAr(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^a-z0-9\u0600-\u06FF ]+/g, " ");
}
