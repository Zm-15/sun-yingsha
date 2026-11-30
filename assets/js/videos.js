/* 比赛视频页：按时间排序 + 点击懒加载 B 站播放器 */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, esc = A.esc;

  function biliWatch(bvid) {
    return "https://www.bilibili.com/video/" + bvid;
  }

  function vidHTML(v) {
    return '<article class="vid" id="vid-' + esc(v.id) + '" data-id="' + esc(v.id) + '">' +
      '<div class="vid__main">' +
      '<div class="vid__score"><b>' + esc(v.score) + '</b><span>' + esc(v.date) + '</span></div>' +
      '<div class="vid__body">' +
      '<h3>' + esc(v.title) + '</h3>' +
      '<p class="vid__meta">' + esc(v.matchup) + '</p>' +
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
      '<p>播放器由 B 站提供，版权归原上传者。加载不出来就点「去 B 站看」。</p>';
  }

  /* 按时间排序，从 2019 那道成名之战排到今天 */
  function sorted() {
    return SYS.videos.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });
  }

  function renderList() {
    $("#vidList").innerHTML = sorted().map(vidHTML).join("");
  }

  function bind() {
    $("#vidList").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-play]") : null;
      if (!btn) return;
      var item = btn.closest(".vid");
      var box = item.querySelector(".vid__player");
      var v = SYS.videos.filter(function (x) { return x.id === item.getAttribute("data-id"); })[0];
      if (!v) return;

      if (box.hidden === false) {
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
    renderList();
    bind();
  });
})(window, document);
