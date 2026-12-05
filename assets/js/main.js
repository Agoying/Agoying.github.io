/* =========================================================
   Agoying · personal site scripts
   Vanilla JS. No dependencies. Progressive enhancement.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, fb) { try { return localStorage.getItem(k) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };

  /* ---------- theme ---------- */
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (metaTheme) metaTheme.content = theme === 'light' ? '#f6f7fb' : '#070a12';
    store.set('theme', theme);
  };
  const savedTheme = store.get('theme', null);
  if (savedTheme) applyTheme(savedTheme);
  else applyTheme(window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  document.getElementById('themeBtn')?.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  });

  /* ---------- i18n ---------- */
  const en = {
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.notes': 'Notes',
    'nav.files': 'Files',
    'nav.contact': 'Contact',
    'hero.badge': 'Learning in public · Files shared freely',
    'hero.hi': "Hi, I'm",
    'hero.desc': 'Notes I take while learning, plus the files I keep reusing. No sign-up, no newsletter - open a link and read, take what you need.',
    'hero.cta1': 'Read the notes',
    'hero.cta2': 'Download files',
    'about.title': 'What this site is for',
    'about.p1': "I'm learning to code, and writing down what I pick up as I go. The notes are mine - rough, but kept up to date. Most of the files are cheat sheets and templates I reach for again and again.",
    'about.p2': 'This site does two things: keeping what I learn, and handing out what I use. No account, no subscription - any link works for anyone.',
    'about.p3': "It keeps growing. If you're learning too, feel free to add something.",
    'about.tagMore': 'still learning...',
    'notes.title': 'Notes',
    'notes.sub': 'Written while learning, mostly for myself - and maybe a little useful to you. Click a title to expand.',
    'notes.n1t': 'Three habits for taking notes',
    'notes.n1b': '<ul><li>Start every note with the question it answers. If you cannot write that sentence, the note is not ready.</li><li>Keep commands and code in code blocks so they still run when you paste them next year.</li><li>Left unfinished? Leave a <code>- [ ]</code> checkbox and pick it up tomorrow.</li></ul>',
    'notes.n2t': 'Look at the diff before you commit',
    'notes.n2b': '<p>Run <code>git status</code> &rarr; <code>git diff</code> &rarr; <code>git add</code> &rarr; <code>git commit</code> in that order and you will stop committing unrelated changes.</p><p>Commit messages explain <em>why</em>, not <em>what</em>. The version of you reading the log in six months will be grateful.</p>',
    'notes.n3t': 'Three things I learned putting files on GitHub Pages',
    'notes.n3b': '<ol><li>Small files (PDF, images, archives) go straight into the repo <code>files/</code> folder - push, and they are downloadable.</li><li>Keep single files small: past 50MB the repo gets slow, past 100MB the push is rejected.</li><li>For big files use Releases - up to 2GB per asset, versioned, and the download URL never changes.</li></ol>',
    'notes.hint': 'Cheat sheets live in the files section: <a href="files/git-cheatsheet.md">Git commands</a> · <a href="files/markdown-cheatsheet.md">Markdown syntax</a>',
    'files.title': 'Files',
    'files.sub': 'Hit download and you are done - no login. Drop a new file into the repo files/ folder and it shows up here.',
    'files.th1': 'File',
    'files.th2': 'What it is',
    'files.th3': 'Size',
    'files.th4': 'Updated',
    'files.th5': 'Download',
    'files.f1d': 'Git cheat sheet: the daily trio, undo, branches',
    'files.f2d': 'Markdown cheat sheet: headings, lists, tables, details',
    'files.f3d': 'What goes in files/, how to upload, size limits',
    'files.dl': 'Get',
    'files.t1t': 'Add a file',
    'files.t1d': 'Drop it into <code>files/</code>, push, then add one row to the table in <code>index.html</code>.',
    'files.t2t': 'Big files',
    'files.t2d': 'Over 50MB? Use <a href="https://github.com/Agoying/Agoying.github.io/releases" target="_blank" rel="noopener">Releases</a> - up to 2GB per asset.',
    'files.t3t': 'Links are shareable',
    'files.t3d': 'Every file has a stable URL such as <code>/files/git-cheatsheet.md</code>. Send it to anyone.',
    'contact.title': 'Something to say?',
    'contact.desc': 'Spotted a mistake, want a file, or want to add something? Find me on GitHub - an issue is the fastest way to reach me.',
    'contact.btn': 'Open an issue',
    'contact.btn2': 'Read the source',
    'footer.rights': 'All rights reserved.',
    'footer.built': 'Hand-written HTML / CSS / JS',
    'footer.source': 'Source'
  };

  const roles = {
    zh: ['还在学习的人', '笔记整理癖', '文件分享', '折腾小工具'],
    en: ['Still learning', 'Note hoarder', 'File sharer', 'Tinkerer']
  };

  const originals = new WeakMap();
  const i18nNodes = [...document.querySelectorAll('[data-i18n]')];

  const setLang = (lang) => {
    root.dataset.lang = lang;
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.getElementById('langLabel').textContent = lang === 'en' ? '中' : 'EN';

    i18nNodes.forEach((el) => {
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      const key = el.dataset.i18n;
      el.innerHTML = lang === 'en' && en[key] ? en[key] : originals.get(el);
    });

    startTyping(lang);
    store.set('lang', lang);
  };

  document.getElementById('langBtn')?.addEventListener('click', () => {
    setLang(root.dataset.lang === 'en' ? 'zh' : 'en');
  });

  /* ---------- typewriter ---------- */
  const typedEl = document.getElementById('typed');
  let typingTimer = null;

  function startTyping(lang) {
    if (!typedEl) return;
    clearTimeout(typingTimer);
    const list = roles[lang] || roles.zh;
    let word = 0, char = 0, deleting = false;

    if (prefersReduced) { typedEl.textContent = list[0]; return; }

    const tick = () => {
      const current = list[word];
      typedEl.textContent = current.slice(0, char);

      if (!deleting && char < current.length) {
        char++;
        typingTimer = setTimeout(tick, 90 + Math.random() * 60);
      } else if (!deleting) {
        deleting = true;
        typingTimer = setTimeout(tick, 1600);
      } else if (char > 0) {
        char--;
        typingTimer = setTimeout(tick, 42);
      } else {
        deleting = false;
        word = (word + 1) % list.length;
        typingTimer = setTimeout(tick, 260);
      }
    };
    char = 0; deleting = false; word = 0;
    tick();
  }

  /* ---------- nav ---------- */
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const burger = document.getElementById('burger');
  const progress = document.getElementById('progressBar');
  const toTop = document.getElementById('toTop');

  burger?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });

  navLinks?.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      navLinks.classList.remove('is-open');
      burger?.setAttribute('aria-expanded', 'false');
    }
  });

  const onScroll = () => {
    const y = window.scrollY;
    nav?.classList.toggle('is-stuck', y > 12);
    toTop?.classList.toggle('is-visible', y > 600);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ---------- scrollspy ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const linkFor = (id) => document.querySelector(`.nav__links a[href="#${id}"]`);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('.nav__links a').forEach((a) => a.classList.remove('is-active'));
        linkFor(entry.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...(el.parentElement?.children || [])].filter((n) => n.classList.contains('reveal'));
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 70, 280) + 'ms';
        el.classList.add('in');
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = Number(el.dataset.count) || 0;
    const infinity = el.hasAttribute('data-infinity');
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      if (infinity) {
        el.textContent = p < 1 ? String(Math.round(target * eased)) : '∞';
      } else {
        el.textContent = Math.round(target * eased).toLocaleString('en-US');
      }
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (prefersReduced) {
    counters.forEach((el) => {
      el.textContent = el.hasAttribute('data-infinity')
        ? '∞'
        : Number(el.dataset.count).toLocaleString('en-US');
    });
  } else if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- misc ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Subtle parallax on the hero orb (pointer devices only).
  const orb = document.querySelector('.orb');
  if (orb && !prefersReduced && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 12;
      const y = (e.clientY / window.innerHeight - 0.5) * 12;
      orb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }, { passive: true });
  }

  /* ---------- boot ---------- */
  setLang(store.get('lang', 'zh') === 'en' ? 'en' : 'zh');
})();
