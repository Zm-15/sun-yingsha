/* =========================================================
   登录 / 注册逻辑（auth/auth.js）

   优先调用同源的 /api/auth/*
     —— 本地跑 auth-starter 后端时，页面与接口同源，自动生效；
   后端不在线（例如 GitHub Pages 这类纯静态托管）
     —— 降级为浏览器本地演示：账号存在 localStorage，密码只存散列。
   ========================================================= */
(function (w, d) {
  "use strict";

  var KEY_USERS = "sy_users";
  var KEY_TOKEN = "sy_token";
  var KEY_SESSION = "sy_session";
  var NEXT_ALLOWED = ["index.html", "journey.html", "matches.html", "videos.html", "about.html"];

  function readUsers() {
    try {
      var list = JSON.parse(w.localStorage.getItem(KEY_USERS) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeUsers(list) {
    try {
      w.localStorage.setItem(KEY_USERS, JSON.stringify(list));
    } catch (e) {}
  }

  /* FNV-1a：只用于避免本地演示把密码以明文落盘，不是加密 */
  function hash(text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return h.toString(16);
  }

  function post(path, body) {
    return w
      .fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      })
      .then(function (res) {
        if (res.status === 404 || res.status === 405) return { local: true };
        return res
          .json()
          .catch(function () {
            return null;
          })
          .then(function (data) {
            return { local: false, ok: res.ok, status: res.status, data: data };
          });
      })
      .catch(function () {
        return { local: true };
      });
  }

  function apiMessage(r, fallback) {
    var data = r && r.data;
    if (data && typeof data.detail === "string") return data.detail;
    if (data && Array.isArray(data.detail) && data.detail.length) {
      return data.detail
        .map(function (item) {
          return item && item.msg ? item.msg : "";
        })
        .join("；");
    }
    if (data && typeof data.message === "string") return data.message;
    return fallback;
  }

  function mark(input, bad) {
    if (input) input.setAttribute("aria-invalid", bad ? "true" : "false");
  }

  /* 登录成功后回哪一页：带 ?next= 就回原来那页，否则回首页 */
  function backTo() {
    var next = "";
    try {
      next = new w.URLSearchParams(w.location.search).get("next") || "";
    } catch (e) {}
    w.location.href = NEXT_ALLOWED.indexOf(next) > -1 ? "../" + next : "../index.html";
  }

  /* 记住登录状态，全站导航据此显示用户名 / 退出 */
  function remember(name, token) {
    try {
      w.localStorage.setItem(KEY_TOKEN, token || "1");
      w.localStorage.setItem(
        KEY_SESSION,
        JSON.stringify({ name: name, at: Date.now() })
      );
    } catch (e) {}
  }

  function done(name) {
    remember(name);
    w.alert("登录成功");
    backTo();
  }

  /* 已经登录了就不必再登一次 */
  function alreadyIn() {
    try {
      var s = JSON.parse(w.localStorage.getItem(KEY_SESSION) || "null");
      return s && s.name ? s.name : "";
    } catch (e) {
      return "";
    }
  }

  /* ---------------- 登录 ---------------- */
  var loginForm = d.getElementById("loginForm");
  if (loginForm) {
    var lAccount = d.getElementById("loginAccount");
    var lPwd = d.getElementById("loginPwd");
    var lBtn = d.getElementById("loginBtn");

    /* 已经登录过就不必再登一次，直接进门 */
    if (alreadyIn()) {
      backTo();
      return;
    }

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var account = (lAccount.value || "").trim();
      var pwd = (lPwd.value || "").trim();

      mark(lAccount, !account);
      mark(lPwd, !pwd);

      if (!account || !pwd) {
        w.alert("账号和密码不能为空");
        return;
      }

      lBtn.disabled = true;
      lBtn.textContent = "登录中…";

      post("/api/auth/login", { account: account, password: pwd })
        .then(function (r) {
          if (r.local) {
            var list = readUsers();
            var hit = null;
            for (var i = 0; i < list.length; i++) {
              if (list[i].username === account || list[i].email === account) {
                hit = list[i];
                break;
              }
            }
            if (!hit) {
              w.alert("没有找到这个账号，请先注册");
              return;
            }
            if (hit.pw !== hash(pwd)) {
              mark(lPwd, true);
              w.alert("密码不正确");
              return;
            }
            done(hit.username);
            return;
          }

          if (r.ok) {
            var who = (r.data && (r.data.username || (r.data.user && r.data.user.username))) || account;
            remember(who, r.data && r.data.access_token);
            w.alert("登录成功");
            backTo();
            return;
          }

          mark(lPwd, true);
          w.alert("登录失败：" + apiMessage(r, "账号或密码不正确"));
        })
        .then(function () {
          lBtn.disabled = false;
          lBtn.textContent = "登录";
        });
    });
  }

  /* ---------------- 注册 ---------------- */
  var regForm = d.getElementById("registerForm");
  if (regForm) {
    var rName = d.getElementById("regUsername");
    var rMail = d.getElementById("regEmail");
    var rPwd = d.getElementById("regPwd");
    var rPwd2 = d.getElementById("regConfirmPwd");
    var rBtn = d.getElementById("submitBtn");

    var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    regForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var username = (rName.value || "").trim();
      var email = (rMail.value || "").trim();
      var pwd = (rPwd.value || "").trim();
      var pwd2 = (rPwd2.value || "").trim();

      mark(rName, !username);
      mark(rMail, !MAIL.test(email));
      mark(rPwd, pwd.length < 6);
      mark(rPwd2, pwd2 !== pwd);

      if (!username || !email || !pwd || !pwd2) {
        w.alert("所有内容不能为空");
        return;
      }
      if (!MAIL.test(email)) {
        w.alert("邮箱格式不正确");
        return;
      }
      if (pwd.length < 6) {
        w.alert("密码至少 6 位");
        return;
      }
      if (pwd !== pwd2) {
        w.alert("两次密码不一致");
        return;
      }

      rBtn.disabled = true;
      rBtn.textContent = "提交中…";

      post("/api/auth/register", { username: username, email: email, password: pwd })
        .then(function (r) {
          if (r.local) {
            var list = readUsers();
            for (var i = 0; i < list.length; i++) {
              if (list[i].username === username) {
                mark(rName, true);
                w.alert("这个用户名已被注册");
                return;
              }
              if (list[i].email === email) {
                mark(rMail, true);
                w.alert("这个邮箱已被注册");
                return;
              }
            }
            list.push({ username: username, email: email, pw: hash(pwd), at: Date.now() });
            writeUsers(list);
            w.alert("注册成功，去登录");
            w.location.href = "login.html";
            return;
          }

          if (r.ok) {
            w.alert("注册成功，去登录");
            w.location.href = "login.html";
            return;
          }

          w.alert("注册失败：" + apiMessage(r, "用户名或邮箱重复"));
        })
        .then(function () {
          rBtn.disabled = false;
          rBtn.textContent = "提交注册";
        });
    });
  }
})(window, document);