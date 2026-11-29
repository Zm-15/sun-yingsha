/* 战绩档案页：赛事筛选 + 关键词检索 + 荣誉渲染 */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, $$ = A.$$, esc = A.esc;

  var ORDER = ["奥运会", "世乒赛", "世界杯", "亚运会"];
  var state = { event: "all", q: "" };

  function events() {
    var seen = [];
    SYS.matches.forEach(function (m) {
      if (seen.indexOf(m.event) === -1) seen.push(m.event);
    });
    seen.sort(function (a, b) {
      var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return seen;
  }

  function renderChips() {
    var list = [{ id: "all", label: "全部" }].concat(
      events().map(function (e) { return { id: e, label: e }; })
    );
    $("#filters").innerHTML = list.map(function (s) {
      return '<button class="chip" type="button" data-event="' + esc(s.id) + '" aria-pressed="' +
        (s.id === state.event ? "true" : "false") + '">' + esc(s.label) + '</button>';
    }).join("");
  }

  function rowHTML(m) {
    return '<tr>' +
      '<td class="c-date">' + esc(m.date) + '</td>' +
      '<td class="c-event">' + esc(m.event) + '</td>' +
      '<td class="c-round">' + esc(m.round) + '</td>' +
      '<td class="c-opp">' + esc(m.opponent) + '</td>' +
      '<td class="c-score' + (m.win ? "" : " is-loss") + '"><span class="dot"></span>' + esc(m.score) + '</td>' +
      '<td class="c-note">' + esc(m.note) +
      (m.detail ? '<span class="c-detail">' + esc(m.detail) + '</span>' : "") +
      '</td>' +
      '</tr>';
  }

  function matchOne(m) {
    if (state.event !== "all" && m.event !== state.event) return false;
    if (!state.q) return true;
    var hay = [m.date, m.event, m.round, m.opponent, m.note, m.detail || ""].join(" ").toLowerCase();
    return hay.indexOf(state.q) !== -1;
  }

  function apply() {
    var rows = SYS.matches.filter(matchOne);
    $("#tbody").innerHTML = rows.map(rowHTML).join("");
    $("#empty").hidden = rows.length > 0;
    $("#records").hidden = rows.length === 0;

    var scope = state.event === "all" ? "" : "赛事：<b>" + esc(state.event) + "</b>，";
    var kw = state.q ? "关键词：<b>" + esc($("#q").value.trim()) + "</b>，" : "";
    $("#count").innerHTML = scope + kw + "显示 <b>" + rows.length + "</b> 场 · 共 " + SYS.matches.length + " 场";
  }

  function bind() {
    $("#filters").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".chip") : null;
      if (!btn) return;
      state.event = btn.getAttribute("data-event");
      $$(".chip").forEach(function (c) {
        c.setAttribute("aria-pressed", c === btn ? "true" : "false");
      });
      apply();
    });

    $("#q").addEventListener("input", function (e) {
      state.q = e.target.value.trim().toLowerCase();
      apply();
    });
  }

  function renderHonors() {
    $("#honors").innerHTML = SYS.honors.map(function (g) {
      return '<div class="honor"><h3>' + esc(g.event) + '</h3><ul>' +
        g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") +
        '</ul></div>';
    }).join("");
  }

  d.addEventListener("DOMContentLoaded", function () {
    renderChips();
    renderHonors();
    bind();
    apply();
  });
})(window, document);
