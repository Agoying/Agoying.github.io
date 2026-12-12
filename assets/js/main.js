/* Ago影的一亩三分地 · 交互（无依赖） */
(function () {
  'use strict';

  var doc = document.documentElement;
  var isNotePage = document.body.classList.contains('page-note');

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    doc.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(doc.dataset.theme === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- 移动端菜单 ---------- */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  if (burger && links) {
    var closeMenu = function () {
      links.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', '打开菜单');
    };
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 780) closeMenu();
    });
  }

  /* ---------- 导航吸顶 + 进度条 ---------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progressBar');
  var toTop = document.getElementById('toTop');
  var docH = doc.scrollHeight - window.innerHeight;

  function onScroll() {
    var y = window.scrollY || doc.pageYOffset;
    if (nav) nav.classList.toggle('is-stuck', y > 8);
    if (toTop) toTop.classList.toggle('is-show', y > 520);
    if (bar) {
      var total = doc.scrollHeight - window.innerHeight;
      bar.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { docH = doc.scrollHeight - window.innerHeight; });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 进场动画（往下淡入，划回去再退场） ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (entry.isIntersecting) {
          el.style.transitionDelay = el.dataset.delay || '0ms';
          el.classList.add('in');
        } else {
          // 退场不排队，直接收回去
          el.style.transitionDelay = '0ms';
          el.classList.remove('in');
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      el.dataset.delay = (Math.min(i % 4, 3) * 60) + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 首页：当前栏目高亮 ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));
  if (!isNotePage && sections.length && 'IntersectionObserver' in window) {
    var linkFor = {};
    document.querySelectorAll('.nav__links a[href^="#"]').forEach(function (a) {
      linkFor[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        Object.keys(linkFor).forEach(function (k) {
          linkFor[k].classList.toggle('is-current', k === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 笔记页：代码复制 ---------- */
  document.querySelectorAll('.prose pre').forEach(function (pre) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      var text = code ? code.innerText : pre.innerText;
      var done = function (ok) {
        btn.textContent = ok ? '已复制' : '复制失败';
        setTimeout(function () { btn.textContent = '复制'; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        document.body.removeChild(ta);
      }
    });
    pre.appendChild(btn);
  });

  /* ---------- 笔记页：目录高亮 ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.note-toc__item'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var headings = Array.prototype.slice.call(document.querySelectorAll('.prose h2[id], .prose h3[id]'));
    var tocSpy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-12% 0px -70% 0px' });
    headings.forEach(function (h) { tocSpy.observe(h); });
  }

  /* ---------- 小玩意：圣诞树 iframe ---------- */
  // 注入到 iframe 内：整页禁选中（长按不再把文字刷蓝），画布隐藏系统指针并接管触摸手势
  var TOY_STYLE = [
    'html,body{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;',
    '-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}',
    'canvas{cursor:none !important;touch-action:none}'
  ].join('');

  function patchToyFrame(frame) {
    var doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head || doc.getElementById('toy-embed-style')) return;
    var style = doc.createElement('style');
    style.id = 'toy-embed-style';
    style.textContent = TOY_STYLE;
    doc.head.appendChild(style);
  }

  Array.prototype.forEach.call(document.querySelectorAll('.toy-stage'), function (stage) {
    var frame = stage.querySelector('iframe');
    if (!frame) return;
    if (window.matchMedia && window.matchMedia('(max-width: 780px)').matches) return;

    var src = frame.getAttribute('data-src');
    var started = false;
    var start = function () {
      if (started || !src) return;
      started = true;
      frame.src = src;
    };

    var finished = false;
    var settle = function () {
      if (finished) return;
      finished = true;
      patchToyFrame(frame);
      stage.classList.add('is-ready');
    };

    frame.addEventListener('load', settle);

    // 内联了 1.4MB 脚本的树页会先画出 canvas，但 load 可能被外部字体拖住，
    // 所以额外轮询一次 canvas 是否就绪。
    var tries = 0;
    var poll = setInterval(function () {
      tries += 1;
      var doc = null;
      try { doc = frame.contentDocument; } catch (e) { doc = null; }
      if (doc && doc.querySelector('canvas')) {
        settle();
        clearInterval(poll);
        return;
      }
      if (tries > 150) clearInterval(poll); // 60s 后放弃
    }, 400);

    if (!('IntersectionObserver' in window)) {
      start();
      return;
    }
    // 板块滚进视口再加载，避免首页一打开就吃掉 1.4MB
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        start();
        io.disconnect();
      });
    }, { rootMargin: '200px 0px' });
    io.observe(stage);
  });

  /* ---------- 年份 ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
