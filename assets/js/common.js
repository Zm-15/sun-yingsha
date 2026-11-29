/* =========================================================
   公共脚本：导航、移动菜单、通用工具
   ========================================================= */
(function (w, d) {
  "use strict";

  var SYS = w.SYS || {};

  function $(sel, root) {
    return (root || d).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || d).querySelectorAll(sel));
  }

  /* 转义，避免把数据里的特殊字符写进 HTML */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* 当前页高亮：按文件名比对 */
  function markCurrent() {
    var file = w.location.pathname.split("/").pop() || "index.html";
    $$(".nav a").forEach(function (a) {
      if (a.getAttribute("href") === file) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* 移动端菜单 */
  function initNav() {
    var toggle = $("#navToggle");
    var nav = $("#nav");
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "展开菜单");
    }
    function open() {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "收起菜单");
    }

    toggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        close();
      } else {
        open();
      }
    });

    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", close);
    });

    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });

    w.addEventListener("resize", function () {
      if (w.innerWidth > 860) close();
    });
  }

  /* 页脚年份 */
  function initYear() {
    $$("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  d.addEventListener("DOMContentLoaded", function () {
    markCurrent();
    initNav();
    initYear();
  });

  w.Archive = {
    $: $,
    $$: $$,
    esc: esc,
    sys: SYS
  };
})(window, document);
