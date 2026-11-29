/* ==========================================================================
   FCAI Hub — GPA calculator view
   ========================================================================== */

window.GPAView = (function () {
  "use strict";

  var data = null;
  var lang = "ar";
  var t = function (k) { return k; };
  var esc = function (v) { return String(v); };
  var rootEl = null;

  function ensure(l) {
    lang = l;
    if (!data) data = window.GPA.load(l);
  }

  function gradeOptions(selected) {
    return '<option value=""' + (!selected ? " selected" : "") + ">—</option>" +
      window.GPA.grades().map(function (g) {
        var label = lang === "en" ? g.en : g.ar;
        return '<option value="' + esc(g.key) + '"' + (selected === g.key ? " selected" : "") + ">" + esc(label) + "</option>";
      }).join("");
  }

  function build() {
    var sem = window.GPA.compute(data.rows);
    var cum = window.GPA.cumulative(sem, data.prevGpa, data.prevHours);

    var html = '<div class="section__head"><h1 class="section__title">' + esc(t("gpa_title")) + "</h1></div>" +
      '<p class="section__hint" style="margin:-8px 0 14px">' + esc(t("gpa_hint")) + "</p>";

    html += '<div class="gpa-hero">' +
      '<div class="gpa-score"><div class="gpa-score__num" id="gpaSem">' + (sem.gpa === null ? "—" : sem.gpa.toFixed(2)) + "</div>" +
        '<div class="gpa-score__label">' + esc(t("gpa_current")) + "</div></div>" +
      '<div class="gpa-score gpa-score--alt"><div class="gpa-score__num" id="gpaCum">' + (cum ? cum.gpa.toFixed(2) : "—") + "</div>" +
        '<div class="gpa-score__label">' + esc(t("gpa_cumulative")) + "</div></div>" +
      '<div class="gpa-score gpa-score--alt"><div class="gpa-score__num" id="gpaCredits">' + sem.gradedCredits + "</div>" +
        '<div class="gpa-score__label">' + esc(t("gpa_hours")) + "</div></div>" +
    "</div>";

    html += '<div class="panel"><div class="table-wrap"><table class="gpa-table"><thead><tr>' +
      "<th>" + esc(t("gpa_subject")) + "</th>" +
      '<th class="col-credits">' + esc(t("gpa_credits")) + "</th>" +
      '<th class="col-grade">' + esc(t("gpa_grade")) + "</th>" +
      '<th class="col-points">' + esc(t("gpa_points")) + "</th>" +
      '<th class="col-del"></th>' +
      "</tr></thead><tbody>" +
      data.rows.map(function (row, i) {
        var pts = window.GPA.pointsFor(row.grade);
        return "<tr>" +
          '<td><input type="text" data-row="' + i + '" data-field="name" value="' + esc(row.name) + '" aria-label="' + esc(t("gpa_subject")) + '" /></td>' +
          '<td class="col-credits"><input type="number" min="0" max="12" step="1" inputmode="numeric" data-row="' + i + '" data-field="credits" value="' + esc(row.credits) + '" aria-label="' + esc(t("gpa_credits")) + '" /></td>' +
          '<td class="col-grade"><select data-row="' + i + '" data-field="grade" aria-label="' + esc(t("gpa_grade")) + '">' + gradeOptions(row.grade) + "</select></td>" +
          '<td class="col-points" data-points="' + i + '">' + (pts === null ? "—" : (pts * (Number(row.credits) || 0)).toFixed(1)) + "</td>" +
          '<td class="col-del"><button class="row-del" data-act="gpa-del" data-row="' + i + '" aria-label="' + esc(t("gpa_reset")) + '">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>' +
          "</button></td>" +
        "</tr>";
      }).join("") +
      "</tbody></table></div>" +
      '<div class="field-row">' +
        '<button class="btn btn--primary btn--sm" data-act="gpa-add">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
          esc(t("gpa_add")) + "</button>" +
        '<button class="btn btn--ghost btn--sm" data-act="gpa-reset">' + esc(t("gpa_reset")) + "</button>" +
        '<span style="flex:1"></span>' +
        '<span class="pill pill--ok"><span class="dot"></span>' + esc(t("gpa_saved")) + "</span>" +
      "</div>" +
      '<p class="section__hint" style="margin-top:10px">' + esc(t("gpa_note")) + "</p>" +
    "</div>";

    html += '<div class="panel"><h2 class="panel__title">' + esc(t("gpa_cumulative")) + "</h2>" +
      '<div class="field-row">' +
        '<div class="field"><label for="gpaPrev">' + esc(t("gpa_prev")) + "</label>" +
          '<input id="gpaPrev" type="number" min="0" max="4" step="0.01" inputmode="decimal" value="' + esc(data.prevGpa) + '" /></div>' +
        '<div class="field"><label for="gpaPrevH">' + esc(t("gpa_prev_hours")) + "</label>" +
          '<input id="gpaPrevH" type="number" min="0" step="1" inputmode="numeric" value="' + esc(data.prevHours) + '" /></div>' +
      "</div></div>";

    html += '<div class="panel"><h2 class="panel__title">' + esc(t("gpa_target")) + "</h2>" +
      '<div class="field-row">' +
        '<div class="field"><label for="gpaTarget">' + esc(t("gpa_target")) + "</label>" +
          '<input id="gpaTarget" type="number" min="0" max="4" step="0.01" inputmode="decimal" value="' + esc(data.target) + '" /></div>' +
        '<div class="field"><label for="gpaTargetH">' + esc(t("gpa_target_hours")) + "</label>" +
          '<input id="gpaTargetH" type="number" min="0" step="1" inputmode="numeric" value="' + esc(data.targetHours) + '" /></div>' +
      "</div>" +
      '<div class="gpa-score" style="margin-top:14px"><div class="gpa-score__num" id="gpaReq">—</div>' +
        '<div class="gpa-score__label">' + esc(t("gpa_required")) + "</div></div></div>";

    return html;
  }

  function setText(sel, value) {
    var el = document.querySelector(sel);
    if (el) el.textContent = value;
  }

  function refresh() {
    var sem = window.GPA.compute(data.rows);
    setText("#gpaSem", sem.gpa === null ? "—" : sem.gpa.toFixed(2));
    setText("#gpaCredits", String(sem.gradedCredits));

    var cum = window.GPA.cumulative(sem, data.prevGpa, data.prevHours);
    setText("#gpaCum", cum ? cum.gpa.toFixed(2) : "—");

    var req = window.GPA.required(sem, data.prevGpa, data.prevHours, data.target, data.targetHours);
    var reqEl = document.getElementById("gpaReq");
    if (reqEl) {
      reqEl.textContent = req ? (req.achieved ? t("gpa_achieved") : (req.reachable ? req.gpa.toFixed(2) : t("gpa_impossible"))) : "—";
      reqEl.style.color = req && !req.reachable ? "var(--danger)" : (req && req.achieved ? "var(--ok)" : "");
    }

    data.rows.forEach(function (row, i) {
      var cell = document.querySelector('[data-points="' + i + '"]');
      var pts = window.GPA.pointsFor(row.grade);
      if (cell) cell.textContent = pts === null ? "—" : (pts * (Number(row.credits) || 0)).toFixed(1);
    });
    window.GPA.save(data);
  }

  function paint() {
    if (!rootEl) return;
    rootEl.innerHTML = build();
    refresh();
  }

  function onField(e) {
    var el = e.target;
    var row = el.getAttribute && el.getAttribute("data-row");
    if (row !== null && row !== undefined && el.getAttribute("data-field")) {
      var i = Number(row);
      var field = el.getAttribute("data-field");
      if (!data.rows[i]) return;
      if (field === "credits") data.rows[i].credits = el.value === "" ? "" : Number(el.value);
      else data.rows[i][field] = el.value;
      refresh();
      return;
    }
    if (el.id === "gpaPrev") { data.prevGpa = el.value === "" ? "" : Number(el.value); refresh(); }
    if (el.id === "gpaPrevH") { data.prevHours = el.value === "" ? "" : Number(el.value); refresh(); }
    if (el.id === "gpaTarget") { data.target = el.value === "" ? "" : Number(el.value); refresh(); }
    if (el.id === "gpaTargetH") { data.targetHours = el.value === "" ? "" : Number(el.value); refresh(); }
  }

  function onClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "gpa-add") {
      e.preventDefault();
      data.rows.push({ name: "", credits: 3, grade: "" });
      window.GPA.save(data);
      paint();
    } else if (act === "gpa-reset") {
      e.preventDefault();
      data = window.GPA.blank(lang);
      window.GPA.save(data);
      paint();
    } else if (act === "gpa-del") {
      e.preventDefault();
      var i = Number(el.getAttribute("data-row"));
      data.rows.splice(i, 1);
      if (!data.rows.length) data.rows.push({ name: "", credits: 3, grade: "" });
      window.GPA.save(data);
      paint();
    }
  }

  return {
    render: function (l, tf, es) {
      ensure(l);
      t = tf; esc = es;
      return build();
    },
    mount: function (root) {
      rootEl = root;
      refresh();
      if (root.getAttribute("data-gpa-bound")) return;
      root.setAttribute("data-gpa-bound", "1");
      root.addEventListener("input", onField);
      root.addEventListener("change", onField);
      root.addEventListener("click", onClick);
    }
  };
})();
