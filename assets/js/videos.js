/* 比赛视频页：赛事筛选 + 点击懒加载 B 站播放器 */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, $$ = A.$$, esc = A.esc;

  var state = { event: "all" };

  function biliWatch(bvid) {
    return "https://www.bilibili.com/video/" + bvid;
  }

  function vidHTML(v) {
    return '<article class="vid" data-event="' + esc(v.event) + '" data-id="' + esc(v.id) + '">' +
      '<div class="vid__main">' +
      '<div class="vid__score"><b>' + esc(v.score) + '</b><span>' + esc(v.date) + '</span></div>' +
      '<div class="vid__body">' +
      '<h3>' + esc(v.title) + '</h3>' +
      '<p class="vid__meta">' + esc(v.matchup) + ' · ' + esc(v.event) + '</p>' +
      '<p class="vid__why">' + esc(v.why) + '</p>' +
      '</div>' +
      '<div class="vid__acts">' +
      '<button class="btn btn--sm" type="button" data-play aria-expanded="false">站内试看</button>' +
      '<a class="btn btn--ghost btn--sm" href="' + biliWatch(v.bvid) + '" target="_blank" rel="noopener noreferrer">去 B 站看</a>' +
      '</div>' +
      '</div>' +
      '<div class="vid__player" hidden></div>' +
      '</article>';
  }

  function playerHTML(v) {
    var src = "https://player.bilibili.com/player.html?bvid=" + encodeURIComponent(v.bvid) +
      "&page=1&high_quality=1&danmaku=0&autoplay=0";
    return '<div class="frame"><iframe src="' + src + '" title="' + esc(v.title) +
      '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen scrolling="no"></iframe></div>' +
      '<p>播放器由 B 站提供，内容版权归原上传者所有。加载不出来时，请点「去 B 站看」。</p>';
  }

  function renderChips() {
    var seen = [];
    SYS.videos.forEach(function (v) {
      if (seen.indexOf(v.event) === -1) seen.push(v.event);
    });
    var list = [{ id: "all", label: "全部" }].concat(seen.map(function (e) { return { id: e, label: e }; }));
    $("#filters").innerHTML = list.map(function (s) {
      return '<button class="chip" type="button" data-event="' + esc(s.id) + '" aria-pressed="' +
        (s.id === state.event ? "true" : "false") + '">' + esc(s.label) + '</button>';
    }).join("");
  }

  function renderFinder() {
    $("#finderList").innerHTML = SYS.findMore.map(function (f) {
      var href = "https://search.bilibili.com/all?keyword=" + encodeURIComponent(f.keyword);
      return '<li><span class="f-date">' + esc(f.date) + '</span>' +
        '<span>' + esc(f.title) + '</span>' +
        '<a href="' + href + '" target="_blank" rel="noopener noreferrer">B 站搜索</a></li>';
    }).join("");
  }

  function apply() {
    var shown = 0;
    $$(".vid").forEach(function (el) {
      var ok = state.event === "all" || el.getAttribute("data-event") === state.event;
      el.hidden = !ok;
      if (ok) shown += 1;
    });
    $("#empty").hidden = shown > 0;
    $("#count").innerHTML = "显示 <b>" + shown + "</b> 场 · 共 " + SYS.videos.length + " 场";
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

    $("#vidList").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-play]") : null;
      if (!btn) return;
      var item = btn.closest(".vid");
      var box = item.querySelector(".vid__player");
      var v = SYS.videos.filter(function (x) { return x.id === item.getAttribute("data-id"); })[0];
      if (!v) return;

      var open = box.hidden === false;
      if (open) {
        box.hidden = true;
        box.innerHTML = "";
        btn.textContent = "站内试看";
        btn.setAttribute("aria-expanded", "false");
      } else {
        box.innerHTML = playerHTML(v);
        box.hidden = false;
        btn.textContent = "收起";
        btn.setAttribute("aria-expanded", "true");
      }
    });
  }

  d.addEventListener("DOMContentLoaded", function () {
    renderChips();
    $("#vidList").innerHTML = SYS.videos.map(vidHTML).join("");
    renderFinder();
    bind();
    apply();
  });
})(window, document);
