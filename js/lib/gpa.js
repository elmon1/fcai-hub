/* ==========================================================================
   FCAI Hub (rebuild) — GPA logic (pure functions + storage).
   Same maths and same storage key (fcaihub:gpa:v2) as the old app, so
   existing users keep their calculator data on cutover.
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";

const KEY = "fcaihub:gpa:v2";

export function grades() {
  return (CFG.GRADES || []).slice();
}

export function pointsFor(gradeKey) {
  const found = grades().find((g) => g.key === gradeKey);
  return found ? found.points : null;
}

export function defaults(lang) {
  // Zero-credit subjects are not counted in hours, so they stay out.
  return (CFG.SUBJECTS || [])
    .filter((s) => Number(s.credits) > 0)
    .map((s) => ({
      name: lang === "en" ? s.en || s.ar : s.ar || s.en,
      credits: Number(s.credits || 3),
      grade: "",
    }));
}

function num(v) {
  if (v === "" || v === null || v === undefined) return "";
  const n = Number(v);
  return Number.isFinite(n) ? n : "";
}

export function blank(lang) {
  return { rows: defaults(lang), prevGpa: "", prevHours: "", target: "", targetHours: "" };
}

export function load(lang) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank(lang);
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.rows) || !data.rows.length) return blank(lang);
    return {
      rows: data.rows.map((r) => ({
        name: String(r.name || ""),
        credits: Number(r.credits || 0),
        grade: String(r.grade || ""),
      })),
      prevGpa: num(data.prevGpa),
      prevHours: num(data.prevHours),
      target: num(data.target),
      targetHours: num(data.targetHours),
    };
  } catch {
    return blank(lang);
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage blocked: in-memory data still works for this session */
  }
}

export function compute(rows) {
  let credits = 0;
  let points = 0;
  let graded = 0;
  (rows || []).forEach((r) => {
    const c = Number(r.credits) || 0;
    const p = pointsFor(r.grade);
    if (c <= 0) return;
    credits += c;
    if (p !== null) {
      points += p * c;
      graded += c;
    }
  });
  return {
    credits,
    gradedCredits: graded,
    points,
    gpa: graded > 0 ? points / graded : null,
  };
}

export function cumulative(semester, prevGpa, prevHours) {
  const pg = Number(prevGpa);
  const ph = Number(prevHours);
  if (!Number.isFinite(pg) || !Number.isFinite(ph) || ph <= 0 || semester.gpa === null) return null;
  const total = pg * ph + semester.points;
  const hours = ph + semester.gradedCredits;
  if (hours <= 0) return null;
  return { gpa: total / hours, hours };
}

/** GPA needed in `remainingHours` to reach `target` overall. */
export function required(semester, prevGpa, prevHours, target, remainingHours) {
  const t = Number(target);
  const rem = Number(remainingHours);
  const pg = Number(prevGpa) || 0;
  const ph = Number(prevHours) || 0;
  if (!Number.isFinite(t) || !Number.isFinite(rem) || rem <= 0) return null;
  const doneHours = ph + semester.gradedCredits;
  const donePoints = pg * ph + semester.points;
  const need = (t * (doneHours + rem) - donePoints) / rem;
  if (need <= 0) return { gpa: 0, reachable: true, achieved: true };
  return { gpa: need, reachable: need <= 4.0001 };
}
