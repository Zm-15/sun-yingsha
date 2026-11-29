/* 成长历程页：阶段筛选 + 时间轴渲染 */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, $$ = A.$$, esc = A.esc;

  var state = { stage: "all" };

  /* 这条经历对应的比赛录像：站内有片源就跳视频页那一场，没有就给检索入口 */
  function clipHTML(c) {
    if (!c) return "";
    if (c.vid) {
      return '<a class="tl__clip" href="videos.html#vid-' + esc(c.vid) + '">' +
        '<b>站内</b>' + esc(c.text) + ' →</a>';
    }
    return '<a class="tl__clip" href="https://search.bilibili.com/all?keyword=' +
      encodeURIComponent(c.keyword) + '" target="_blank" rel="noopener noreferrer">' +
      '<b>检索</b>' + esc(c.text) + ' →</a>';
  }

  function itemHTML(it) {
    var key = /奥运会|世乒赛|世界杯|世界第一|世界冠军/.test(it.tag) ? " is-key" : "";
    return '<article class="tl__item' + key + '" data-stage="' + esc(it.stage) + '">' +
      '<div class="tl__side">' +
      '<p class="tl__year">' + esc(it.y) + '</p>' +
      '<p class="tl__date">' + esc(it.d) + '</p>' +
      '</div>' +
      '<div class="tl__body">' +
      '<span class="tl__tag">' + esc(it.tag) + '</span>' +
      '<h3>' + esc(it.title) + '</h3>' +
      '<p>' + esc(it.text) + '</p>' +
      clipHTML(it.clip) +
      '</div>' +
      '</article>';
  }

  function renderChips() {
    var box = $("#filters");
    box.innerHTML = SYS.stages.map(function (s) {
      return '<button class="chip" type="button" data-stage="' + esc(s.id) + '" aria-pressed="' +
        (s.id === state.stage ? "true" : "false") + '">' + esc(s.label) +
        (s.range ? '<span class="chip__range">' + esc(s.range) + '</span>' : "") +
        '</button>';
    }).join("");
  }

  function applyFilter() {
    var items = $$(".tl__item");
    var shown = 0;
    items.forEach(function (el) {
      var ok = state.stage === "all" || el.getAttribute("data-stage") === state.stage;
      el.hidden = !ok;
      if (ok) shown += 1;
    });

    var stage = SYS.stages.filter(function (s) { return s.id === state.stage; })[0];
    var label = stage && stage.id !== "all" ? "阶段：<b>" + esc(stage.label) + "</b>，" : "";
    $("#count").innerHTML = label + "显示 <b>" + shown + "</b> 条 · 共 " + items.length + " 条";
  }

  function bindChips() {
    $("#filters").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".chip") : null;
      if (!btn) return;
      state.stage = btn.getAttribute("data-stage");
      $$(".chip").forEach(function (c) {
        c.setAttribute("aria-pressed", c === btn ? "true" : "false");
      });
      applyFilter();
    });
  }

  d.addEventListener("DOMContentLoaded", function () {
    renderChips();
    $("#tl").innerHTML = SYS.timeline.map(itemHTML).join("");
    bindChips();
    applyFilter();
  });
})(window, document);
