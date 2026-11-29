/* 首页：「经历 → 视频」对照表（奖牌榜是静态 HTML，不走 JS） */
(function (w, d) {
  "use strict";
  var A = w.Archive;
  var SYS = w.SYS;
  var $ = A.$, esc = A.esc;

  /* 一条经历对应哪场球：vid 走站内锚点，keyword 走 B 站检索 */
  function clipLink(p) {
    if (p.vid) {
      return { href: "videos.html#vid-" + p.vid, label: "站内看 →", ext: false };
    }
    return {
      href: "https://search.bilibili.com/all?keyword=" + encodeURIComponent(p.keyword),
      label: "B 站找 →",
      ext: true
    };
  }

  function renderPairs() {
    var box = $("#pairsList");
    if (!box) return;

    box.innerHTML = SYS.pairs.map(function (p) {
      var l = clipLink(p);
      return '<a class="pair" href="' + l.href + '"' +
          (l.ext ? ' target="_blank" rel="noopener noreferrer"' : "") + '>' +
        '<span class="pair__date">' + esc(p.date) +
          '<span class="pair__stage">' + esc(p.stage) + '</span></span>' +
        '<span class="pair__body">' +
          '<b>' + esc(p.moment) + '</b>' +
          '<small>对应：' + esc(p.clip) + '</small>' +
        '</span>' +
        '<span class="pair__go">' + l.label + '</span>' +
        '</a>';
    }).join("");
  }

  d.addEventListener("DOMContentLoaded", function () {
    renderPairs();
  });
})(window, document);
