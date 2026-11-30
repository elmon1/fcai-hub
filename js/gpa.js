/* ==========================================================================
   FCAI Hub — GPA logic (pure functions + storage)
   ========================================================================== */

window.GPA = (function () {
  "use strict";

  var KEY = "fcaihub:gpa:v2";

  function grades() {
    return (window.APP_CONFIG.GRADES || []).slice();
  }

  function pointsFor(gradeKey) {
    var found = grades().filter(function (g) { return g.key === gradeKey; })[0];
    return found ? found.points : null;
  }

  function defaults(lang) {
    /* Zero-credit subjects are not counted in hours, so they stay out. */
    return (window.APP_CONFIG.SUBJECTS || []).filter(function (s) { return Number(s.credits) > 0; }).map(function (s) {
      return {
        name: lang === "en" ? (s.en || s.ar) : (s.ar || s.en),
        credits: Number(s.credits || 3),
        grade: ""
      };
    });
  }

  function load(lang) {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank(lang);
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.rows) || !data.rows.length) return blank(lang);
      return {
        rows: data.rows.map(function (r) {
          return {
            name: String(r.name || ""),
            credits: Number(r.credits || 0),
            grade: String(r.grade || "")
          };
        }),
        prevGpa: num(data.prevGpa),
        prevHours: num(data.prevHours),
        target: num(data.target),
        targetHours: num(data.targetHours)
      };
    } catch (err) {
      return blank(lang);
    }
  }

  function blank(lang) {
    return { rows: defaults(lang), prevGpa: "", prevHours: "", target: "", targetHours: "" };
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
  }

  function num(v) {
    if (v === "" || v === null || v === undefined) return "";
    var n = Number(v);
    return isFinite(n) ? n : "";
  }

  function compute(rows) {
    var credits = 0;
    var points = 0;
    var graded = 0;
    (rows || []).forEach(function (r) {
      var c = Number(r.credits) || 0;
      var p = pointsFor(r.grade);
      if (c <= 0) return;
      credits += c;
      if (p !== null) { points += p * c; graded += c; }
    });
    return {
      credits: credits,
      gradedCredits: graded,
      points: points,
      gpa: graded > 0 ? points / graded : null
    };
  }

  function cumulative(semester, prevGpa, prevHours) {
    var pg = Number(prevGpa);
    var ph = Number(prevHours);
    if (!isFinite(pg) || !isFinite(ph) || ph <= 0 || semester.gpa === null) return null;
    var total = pg * ph + semester.points;
    var hours = ph + semester.gradedCredits;
    if (hours <= 0) return null;
    return { gpa: total / hours, hours: hours };
  }

  /** GPA needed in `remainingHours` to reach `target` overall. */
  function required(semester, prevGpa, prevHours, target, remainingHours) {
    var t = Number(target);
    var rem = Number(remainingHours);
    var pg = Number(prevGpa) || 0;
    var ph = Number(prevHours) || 0;
    if (!isFinite(t) || !isFinite(rem) || rem <= 0) return null;
    var doneHours = ph + semester.gradedCredits;
    var donePoints = pg * ph + semester.points;
    var need = (t * (doneHours + rem) - donePoints) / rem;
    if (need <= 0) return { gpa: 0, reachable: true, achieved: true };
    return { gpa: need, reachable: need <= 4.0001 };
  }

  return {
    grades: grades,
    pointsFor: pointsFor,
    defaults: defaults,
    blank: blank,
    load: load,
    save: save,
    compute: compute,
    cumulative: cumulative,
    required: required
  };
})();

