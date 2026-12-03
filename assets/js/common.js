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

  /* ---------------- 登录状态（全站共用一份） ---------------- */
  var SESSION_KEY = "sy_session";
  var NEXT_ALLOWED = ["index.html", "journey.html", "matches.html", "videos.html", "about.html"];

  function currentFile() {
    return w.location.pathname.split("/").pop() || "index.html";
  }

  function session() {
    try {
      var s = JSON.parse(w.localStorage.getItem(SESSION_KEY) || "null");
      return s && s.name ? s : null;
    } catch (e) {
      return null;
    }
  }

  function clearSession() {
    try {
      w.localStorage.removeItem(SESSION_KEY);
      w.localStorage.removeItem("sy_token");
    } catch (e) {}
  }

  /* 顶部与页脚的「登录」跟着登录状态走：未登录→带去当前页，登录后→退出 */
  function initAccount() {
    var ses = session();
    var file = currentFile();
    var links = $$("a").filter(function (a) {
      var h = a.getAttribute("href") || "";
      return h === "auth/login.html" || h === "login.html";
    });
    if (!links.length) return;

    links.forEach(function (a) {
      if (ses) {
        a.textContent = "退出";
        a.className = "nav__out";
        a.setAttribute("href", "#");
        a.addEventListener("click", function (e) {
          e.preventDefault();
          clearSession();
          w.location.reload();
        });
        var who = d.createElement("span");
        who.className = "nav__user";
        who.textContent = ses.name;
        a.parentNode.insertBefore(who, a);
      } else if (a.getAttribute("href") === "auth/login.html" && NEXT_ALLOWED.indexOf(file) > -1) {
        a.setAttribute("href", "auth/login.html?next=" + file);
      }
    });
  }

  d.addEventListener("DOMContentLoaded", function () {
    markCurrent();
    initNav();
    initYear();
    initAccount();
  });

  w.Archive = {
    $: $,
    $$: $$,
    esc: esc,
    session: session,
    clearSession: clearSession,
    sys: SYS
  };
})(window, document);
