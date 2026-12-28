// 通用逻辑：导航登录状态、轮播、搜索、列表渲染、详情、评论、登录注册
// 说明：账号与评论保存在浏览器 localStorage，仅为本地演示，无服务器。
(function () {
  "use strict";
  var LS_USERS = "poetry_users", LS_SESSION = "poetry_session", LS_COMMENTS = "poetry_comments";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function readJSON(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "h" + h.toString(16); }
  function currentUser() { return readJSON(LS_SESSION, null); }

  // ---------- 导航 ----------
  function renderNav() {
    var box = $("#nav-auth"); if (!box) return;
    var u = currentUser();
    if (u) {
      box.innerHTML = '<span class="nav-user">你好，' + esc(u) + '</span>' +
        '<button class="btn btn-ghost" id="logout-btn" type="button">退出</button>';
      $("#logout-btn").addEventListener("click", function () {
        localStorage.removeItem(LS_SESSION); renderNav(); location.reload();
      });
    } else {
      box.innerHTML = '<a class="nav-link" href="login.html">登录</a>' +
        '<a class="btn btn-primary" href="register.html">注册</a>';
    }
    var page = document.body.getAttribute("data-page");
    $$(".nav-links a").forEach(function (a) {
      if (a.getAttribute("data-nav") === page) a.classList.add("active");
    });
  }

  // ---------- 轮播 ----------
  function initCarousel() {
    var root = $("#carousel"); if (!root) return;
    var slides = $$(".slide", root), dotsBox = $(".carousel-dots", root), idx = 0, timer = null;
    slides.forEach(function (_, i) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "dot" + (i === 0 ? " active" : "");
      d.setAttribute("aria-label", "第 " + (i + 1) + " 张");
      d.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(d);
    });
    var dots = $$(".dot", root);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle("active", j === idx); });
      dots.forEach(function (d, j) { d.classList.toggle("active", j === idx); });
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 4500); }
    var prev = $(".carousel-prev", root), next = $(".carousel-next", root);
    if (prev) prev.addEventListener("click", function () { go(idx - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(idx + 1); restart(); });
    root.addEventListener("mouseenter", function () { clearInterval(timer); });
    root.addEventListener("mouseleave", restart);
    var startX = null;
    root.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, {passive: true});
    root.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    }, {passive: true});
    go(0); restart();
  }

  // ---------- 诗词卡片 ----------
  function poemCard(p) {
    return '<article class="card"><div class="card-meta"><span class="tag">' + esc(p.dynasty) +
      '</span><span class="tag tag-soft">' + esc(p.theme) + '</span></div>' +
      '<h3><a href="poem.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.title) + '</a></h3>' +
      '<p class="card-author">' + esc(p.dynasty) + " · " + esc(p.author) + '</p>' +
      '<p class="card-lines">' + esc(p.lines[0]) + '</p>' +
      '<a class="card-more" href="poem.html?id=' + encodeURIComponent(p.id) + '">读全文 →</a></article>';
  }
  function renderGrid(el, list) {
    if (!el) return;
    el.innerHTML = list.length ? list.map(poemCard).join("")
      : '<p class="empty">没有找到相关诗词，换个关键词试试。</p>';
  }
  function searchPoems(q) {
    q = (q || "").trim(); if (!q) return POEMS.slice();
    return POEMS.filter(function (p) {
      return p.title.indexOf(q) >= 0 || p.author.indexOf(q) >= 0 ||
        p.theme.indexOf(q) >= 0 || p.lines.join("").indexOf(q) >= 0;
    });
  }

  // ---------- 首页 ----------
  function initHome() {
    var grid = $("#featured-grid"); if (!grid) return;
    renderGrid(grid, POEMS.slice(0, 6));
    var today = $("#today-poem");
    if (today) {
      var d = new Date(), seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
      var todayIdx = seed % POEMS.length;
      function renderToday() {
        var p = POEMS[todayIdx];
        today.innerHTML = '<div class="today-body"><p class="today-label">今日一诗</p><h3><a href="poem.html?id=' +
          encodeURIComponent(p.id) + '">' + esc(p.title) + '</a></h3><p class="card-author">' +
          esc(p.dynasty) + " · " + esc(p.author) + '</p><p class="today-lines">' +
          p.lines.map(esc).join("<br>") + '</p></div>' +
          '<button id="today-refresh" class="today-refresh" type="button" aria-label="换一首">↻ 换一首</button>';
        var refreshBtn = $("#today-refresh", today);
        if (refreshBtn) refreshBtn.addEventListener("click", function (e) {
          e.preventDefault(); e.stopPropagation();
          var next = todayIdx;
          while (POEMS.length > 1 && next === todayIdx) {
            next = Math.floor(Math.random() * POEMS.length);
          }
          todayIdx = next;
          today.classList.add("today-fading");
          setTimeout(function () {
            renderToday();
            today.classList.remove("today-fading");
          }, 220);
        });
      }
      renderToday();
    }
    var input = $("#search-input"), btn = $("#search-btn"), result = $("#search-results");
    function doSearch() {
      var q = input.value.trim();
      if (!q) { result.innerHTML = ""; return; }
      result.innerHTML = '<h2 class="section-title">搜索结果</h2><div class="grid">' +
        (searchPoems(q).length ? searchPoems(q).map(poemCard).join("")
          : '<p class="empty">没有找到相关诗词。</p>') + "</div>";
      result.scrollIntoView({behavior: "smooth"});
    }
    if (btn) btn.addEventListener("click", doSearch);
    if (input) input.addEventListener("keydown", function (e) { if (e.key === "Enter") doSearch(); });
    initComments("guestbook", $("#guestbook"));
  }

  // ---------- 分类页 ----------
  function initCategory() {
    var grid = $("#category-grid"); if (!grid) return;
    var cat = document.body.getAttribute("data-category");
    var list = POEMS.filter(function (p) { return p.category === cat; });
    renderGrid(grid, list);
    var input = $("#search-input");
    if (input) input.addEventListener("input", function () {
      var q = input.value.trim();
      renderGrid(grid, q ? list.filter(function (p) {
        return p.title.indexOf(q) >= 0 || p.author.indexOf(q) >= 0 || p.lines.join("").indexOf(q) >= 0;
      }) : list);
    });
  }

  // ---------- 诗人页 ----------
  function initPoets() {
    var box = $("#poet-grid"); if (!box) return;
    var params = new URLSearchParams(location.search), who = params.get("name");
    if (who) {
      var poet = POETS.filter(function (x) { return x.name === who; })[0];
      var works = POEMS.filter(function (p) { return p.author === who; });
      box.innerHTML = '<div class="poet-detail"><h2>' + esc(who) + '</h2>' +
        (poet ? '<p class="card-author">' + esc(poet.dynasty) + " · " + esc(poet.years) +
          '</p><p>' + esc(poet.intro) + "</p>" : "") +
        '<p><a href="shiren.html">← 返回诗人列表</a></p></div>' +
        '<h2 class="section-title">他的作品</h2><div class="grid">' +
        (works.length ? works.map(poemCard).join("") : '<p class="empty">本站暂未收录。</p>') + "</div>";
      return;
    }
    box.innerHTML = POETS.map(function (poet) {
      var n = POEMS.filter(function (p) { return p.author === poet.name; }).length;
      return '<article class="card"><div class="card-meta"><span class="tag">' + esc(poet.dynasty) +
        '</span></div><h3><a href="shiren.html?name=' + encodeURIComponent(poet.name) + '">' +
        esc(poet.name) + '</a></h3><p class="card-author">' + esc(poet.years) + " · 收录 " + n +
        ' 首</p><p class="card-lines">' + esc(poet.intro) + "</p></article>";
    }).join("");
  }

  // ---------- 二级页评论区（每页独立） ----------
  function initPageComments() {
    var box = $("#page-comments"); if (!box) return;
    var key = box.getAttribute("data-comment-key") || "page:unknown";
    var page = document.body.getAttribute("data-page");
    if (page === "shiren") {
      var who = new URLSearchParams(location.search).get("name");
      if (who) {
        key = "poet:" + who;
        var sec = box.closest(".page-comments");
        if (sec) {
          var h = $("h2", sec), d = $(".comments-desc", sec);
          if (h) h.textContent = who + " · 评论区";
          if (d) d.textContent = "聊聊你对" + who + "及其作品的看法。";
        }
      }
    }
    initComments(key, box);
  }

  // ---------- 评论区（localStorage 本地演示） ----------
  function initComments(key, box) {
    if (!box) return;
    var u = currentUser();
    box.innerHTML =
      '<form class="comment-form">' +
      (u ? '<p class="comment-as">以 <strong>' + esc(u) + '</strong> 的身份发表</p>'
         : '<label>昵称<input name="nick" maxlength="20" placeholder="未登录可填昵称（也可先去登录）"></label>') +
      '<label>评论<textarea name="text" rows="3" maxlength="500" placeholder="写下你的读后感…" required></textarea></label>' +
      '<button class="btn btn-primary" type="submit">发表评论</button>' +
      '<p class="form-note">评论保存在本机浏览器（localStorage）中，为本地演示，不会上传服务器。</p></form>' +
      '<ul class="comment-list"></ul>';
    var listEl = $(".comment-list", box), form = $(".comment-form", box);
    function load() { return readJSON(LS_COMMENTS, {})[key] || []; }
    function save(arr) { var all = readJSON(LS_COMMENTS, {}); all[key] = arr; writeJSON(LS_COMMENTS, all); }
    function render() {
      var arr = load();
      listEl.innerHTML = arr.length ? arr.slice().reverse().map(function (c) {
        var mine = u && c.author === u;
        return '<li class="comment"><div class="comment-head"><strong>' + esc(c.author) +
          '</strong><time>' + esc(c.time) + "</time>" +
          (mine ? '<button type="button" class="comment-del" data-id="' + c.id + '">删除</button>' : "") +
          '</div><p>' + esc(c.text) + "</p></li>";
      }).join("") : '<li class="empty">还没有评论，来写第一条吧。</li>';
      $$(".comment-del", listEl).forEach(function (b) {
        b.addEventListener("click", function () {
          save(load().filter(function (c) { return String(c.id) !== b.getAttribute("data-id"); }));
          render();
        });
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = form.text.value.trim(); if (!text) return;
      var author = u || (form.nick && form.nick.value.trim()) || "访客";
      var arr = load();
      arr.push({id: Date.now(), author: author, text: text,
        time: new Date().toLocaleString("zh-CN", {hour12: false})});
      save(arr); form.reset(); render();
    });
    render();
  }

  // ---------- 详情页 ----------
  function initPoem() {
    var box = $("#poem-detail"); if (!box) return;
    var id = new URLSearchParams(location.search).get("id");
    var p = POEMS.filter(function (x) { return x.id === id; })[0] || POEMS[0];
    document.title = p.title + " · 古诗词网";
    var poet = POETS.filter(function (x) { return x.name === p.author; })[0];
    var idx = POEMS.indexOf(p);
    var prev = POEMS[(idx - 1 + POEMS.length) % POEMS.length];
    var next = POEMS[(idx + 1) % POEMS.length];
    box.innerHTML =
      '<p class="crumb"><a href="index.html">首页</a> / <a href="' + p.category + '.html">' +
      ({tangshi: "唐诗", songci: "宋词", yuanqu: "元曲"})[p.category] + "</a> / " + esc(p.title) + "</p>" +
      '<h1>' + esc(p.title) + '</h1><p class="poem-author">' + esc(p.dynasty) + " · " +
      '<a href="shiren.html?name=' + encodeURIComponent(p.author) + '">' + esc(p.author) + "</a></p>" +
      '<div class="poem-body">' + p.lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div>" +
      '<section class="poem-note"><h2>赏析</h2><p>' + esc(p.appreciation) + "</p></section>" +
      (poet ? '<section class="poem-note"><h2>诗人简介</h2><p>' + esc(poet.intro) + "</p></section>" : "") +
      '<nav class="poem-nav"><a href="poem.html?id=' + prev.id + '">← 上一首：' + esc(prev.title) +
      '</a><a href="poem.html?id=' + next.id + '">下一首：' + esc(next.title) + " →</a></nav>" +
      '<section class="comments"><h2>评论区</h2><div id="poem-comments"></div></section>';
    initComments("poem:" + p.id, $("#poem-comments"));
  }

  // ---------- 登录 / 注册 ----------
  function formError(form, msg) {
    var e = $(".form-error", form);
    if (!e) { e = document.createElement("p"); e.className = "form-error"; form.prepend(e); }
    e.textContent = msg;
  }
  function initAuth() {
    var login = $("#login-form"), register = $("#register-form");
    if (register) register.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = register.username.value.trim(), pw = register.password.value, pw2 = register.password2.value;
      if (name.length < 2) return formError(register, "用户名至少 2 个字符。");
      if (pw.length < 6) return formError(register, "密码至少 6 位。");
      if (pw !== pw2) return formError(register, "两次输入的密码不一致。");
      var users = readJSON(LS_USERS, {});
      if (users[name]) return formError(register, "该用户名已注册，请直接登录。");
      users[name] = {pw: hash(pw), created: new Date().toISOString()};
      writeJSON(LS_USERS, users);
      writeJSON(LS_SESSION, name);
      location.href = "index.html";
    });
    if (login) login.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = login.username.value.trim(), pw = login.password.value;
      var users = readJSON(LS_USERS, {});
      if (!users[name]) return formError(login, "账号不存在，请先注册。");
      if (users[name].pw !== hash(pw)) return formError(login, "密码不正确。");
      writeJSON(LS_SESSION, name);
      location.href = "index.html";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderNav(); initCarousel(); initHome(); initCategory(); initPoets(); initPoem(); initPageComments(); initAuth();
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  });
})();
