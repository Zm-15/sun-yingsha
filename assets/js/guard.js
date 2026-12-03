/* =========================================================
   进门检查（assets/js/guard.js）

   本站是「先登录再进」：没有登录状态就直接送去登录页，
   并记住原本想看的是哪一页，登录成功后自动回来。
   放在 <head> 里同步执行，避免先闪一下正文再跳走。
   ========================================================= */
(function (w) {
  "use strict";

  var KEY = "sy_session";
  var NEXT_ALLOWED = ["index.html", "journey.html", "matches.html", "videos.html", "about.html"];

  var ses = null;
  try {
    ses = JSON.parse(w.localStorage.getItem(KEY) || "null");
  } catch (e) {
    ses = null;
  }
  if (ses && ses.name) return;

  var file = w.location.pathname.split("/").pop() || "index.html";
  var next = NEXT_ALLOWED.indexOf(file) > -1 ? file : "index.html";

  w.location.replace("auth/login.html?next=" + next);
})(window);