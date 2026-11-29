/* 首页：数字条 + 精选比赛 */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, esc = A.esc;

  function renderKpi() {
    var box = $("#kpi");
    if (!box) return;
    box.innerHTML = SYS.numbers.map(function (n) {
      return '<div class="kpi__item">' +
        '<div class="kpi__num">' + esc(n.value) + '<small>' + esc(n.unit) + '</small></div>' +
        '<p class="kpi__label">' + esc(n.label) + '</p>' +
        '<p class="kpi__note">' + esc(n.note) + '</p>' +
        '</div>';
    }).join("");
  }

  /* 精选四场：巴黎混双、多哈卫冕、德班首冠、世界杯三连冠 */
  function renderPicks() {
    var box = $("#picks");
    if (!box) return;
    var idx = [4, 6, 2, 7];
    box.innerHTML = idx.map(function (i) {
      var m = SYS.matches[i];
      if (!m) return "";
      return '<a class="pick" href="matches.html">' +
        '<span class="pick__date">' + esc(m.date) + '</span>' +
        '<span class="pick__name">' + esc(m.round) + '<small>' + esc(m.opponent) + '</small></span>' +
        '<span class="pick__score ' + (m.win ? "is-win" : "is-loss") + '">' + esc(m.score) + '</span>' +
        '<span class="pick__go">看档案</span>' +
        '</a>';
    }).join("");
  }

  d.addEventListener("DOMContentLoaded", function () {
    renderKpi();
    renderPicks();
  });
})(window, document);
