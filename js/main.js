/*
 * Testera marketing site
 * Intro, course carousel, book modal, scroll effects and auth tabs.
 * Plain JavaScript, no build step.
 */
(function () {
  'use strict';

  var cfg = window.TESTERA_CONFIG || {};
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var DEFAULT_ICON = 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z M4 19a2 2 0 0 1 2-2h13';
  var DEFAULT_COLOR = '#153D7A';

  var page = document.getElementById('page');
  var carousel = document.getElementById('carousel');
  var cam = document.querySelector('.cam');
  var hero = document.getElementById('top');
  var curName = document.getElementById('curName');
  var statusEl = document.getElementById('carouselStatus');
  var modal = document.getElementById('bookModal');
  var book = document.getElementById('book');
  var closeBtn = document.getElementById('closeBookBtn');

  var state = { phase: 'idle', idx: 0, book: null, auth: 'signup' };
  var courses = [];
  var cards = [];
  var timers = [];
  var touched = false;     // true once the visitor has used the carousel: stops auto-turning
  var dragged = false;
  var downX = null;
  var lastFocus = null;
  var hideTimer = null;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; hideTimer = null; }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function iconSvg(d, size, stroke) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', size); svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', stroke); svg.setAttribute('stroke-width', '1');
    svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  /* ---------------------------------------------------------------------
     Links to the Testera app (log in / sign up). This site never collects
     passwords: every account action happens in the app.
     --------------------------------------------------------------------- */
  function appLink(kind) {
    var base = String(cfg.APP_URL || '').trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(base)) return '#signup';
    var paths = {
      login: cfg.LOGIN_PATH || '/login',
      signup: cfg.SIGNUP_PATH || '/signup',
      forgot: cfg.FORGOT_PASSWORD_PATH || '/forgot-password'
    };
    return base + (paths[kind] || '');
  }
  var appReady = appLink('login') !== '#signup';
  Array.prototype.forEach.call(document.querySelectorAll('[data-app-link]'), function (a) {
    var kind = a.getAttribute('data-app-link');
    a.href = appLink(kind);
    if (appReady) return;
    // No app yet: top-bar links open the matching tab; card buttons say "opening soon".
    if (kind === 'forgot') { a.hidden = true; return; }
    a.addEventListener('click', function (e) {
      if (a.classList.contains('auth-submit')) {
        e.preventDefault();
        var note = a.parentNode.querySelector('.auth-note');
        if (note) note.textContent = 'Testera accounts open soon. Thanks for your interest!';
      } else {
        setAuth(kind === 'login' ? 'login' : 'signup');
      }
    });
  });

  /* ---------------------------------------------------------------------
     Course data: API_URL + '/public/exams' when set, else data/courses.js
     --------------------------------------------------------------------- */
  function str(v) { return v == null ? '' : String(v).trim(); }
  function safeColor(c) {
    c = str(c);
    if (c && window.CSS && CSS.supports && CSS.supports('color', c)) return c;
    return DEFAULT_COLOR;
  }
  function safeIcon(d) {
    d = str(d);
    return d && /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s\-+eE]+$/.test(d) ? d : DEFAULT_ICON;
  }
  function normalizeCourse(x, i) {
    if (!x || typeof x !== 'object') return null;
    var name = str(x.name || x.title);
    if (!name) return null;
    var subjects = Array.isArray(x.subjects) ? x.subjects : [];
    return {
      id: str(x.id || x.slug || x.code) || 'exam-' + i,
      category: str(x.category || x.cat),
      name: name,
      color: safeColor(x.color || x.tone),
      icon: safeIcon(x.icon),
      about: str(x.about || x.description),
      subjects: subjects.map(function (s) { return str(typeof s === 'string' ? s : s && s.name); }).filter(Boolean)
    };
  }
  function normalizeList(list) {
    if (list && !Array.isArray(list)) list = list.exams || list.courses || list.data || list.items;
    if (!Array.isArray(list)) return null;
    var out = list.map(normalizeCourse).filter(Boolean);
    return out.length ? out : null;
  }
  function loadFromApi() {
    var base = str(cfg.API_URL).replace(/\/+$/, '');
    if (!base || !window.fetch) return;
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch(base + '/public/exams', {
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (json) {
        var list = normalizeList(json);
        if (list) setCourses(list);
      })
      .catch(function (err) {
        if (window.console) console.warn('Testera: could not load courses from the API, using data/courses.js.', err);
      })
      .then(function () { clearTimeout(t); });
  }

  /* ---------------------------------------------------------------------
     Cover-flow carousel
     --------------------------------------------------------------------- */
  function setCourses(list) {
    courses = list;
    state.idx = Math.min(state.idx, courses.length - 1);
    buildCarousel();
  }

  function buildCarousel() {
    carousel.textContent = '';
    cards = courses.map(function (c, i) {
      var wrap = el('div', 'cf');
      var btn = el('button', 'cf-btn');
      btn.type = 'button';
      var cover = el('div', 'cover-book refl');
      cover.style.setProperty('--tone', c.color);
      var frame = el('div', 'cover-frame');
      frame.setAttribute('aria-hidden', 'true');
      cover.appendChild(frame);
      cover.appendChild(el('span', 'cover-cat', c.category));
      cover.appendChild(iconSvg(c.icon, 92, '#EBD9A8'));
      cover.appendChild(el('span', 'cover-title', c.name));
      cover.appendChild(el('span', 'cover-mark', 'TESTERA'));
      btn.appendChild(cover);
      wrap.appendChild(btn);
      var cap = el('p', 'cf-caption', c.name);
      cap.setAttribute('aria-hidden', 'true');
      wrap.appendChild(cap);

      btn.addEventListener('click', function () {
        if (dragged) { dragged = false; return; }
        touched = true;
        if (i === state.idx) openBook(i, btn);
        else go(i, true);
      });
      carousel.appendChild(wrap);
      return { wrap: wrap, btn: btn };
    });
    layout();
  }

  function scaleFactor() {
    var vw = window.innerWidth || 1280;
    return vw < 640 ? 0.68 : (vw < 1000 ? 0.85 : 1);
  }

  function layout() {
    var n = courses.length;
    if (!n) return;
    var k = scaleFactor();
    cards.forEach(function (card, i) {
      var d = i - state.idx;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      var ad = Math.abs(d), sg = d < 0 ? -1 : 1;
      var x = ad === 0 ? 0 : sg * (ad === 1 ? 280 : 500) * k;
      card.wrap.style.transform =
        'translateX(' + x.toFixed(0) + 'px) translateZ(' + (-ad * 180) + 'px) rotateY(' +
        (ad === 0 ? 0 : sg * 30) + 'deg) scale(' + ((ad === 0 ? 1.06 : 1) * k).toFixed(3) + ')';
      card.wrap.style.opacity = ad >= 3 ? 0 : (ad === 2 ? 0.55 : 1);
      card.wrap.style.zIndex = 10 - ad;
      card.wrap.style.pointerEvents = ad >= 3 ? 'none' : 'auto';
      card.wrap.setAttribute('aria-hidden', ad >= 3 ? 'true' : 'false');
      card.btn.tabIndex = ad === 0 ? 0 : -1;
      card.btn.setAttribute('aria-label', ad === 0 ? 'Open the ' + courses[i].name + ' course book' : 'Show ' + courses[i].name);
    });
    curName.textContent = courses[state.idx].name;
  }

  function go(i, announce) {
    var n = courses.length;
    if (!n) return;
    var hadFocus = cards.some(function (c) { return c.btn === document.activeElement; });
    state.idx = ((i % n) + n) % n;
    layout();
    if (hadFocus) cards[state.idx].btn.focus({ preventScroll: true });
    if (announce) statusEl.textContent = courses[state.idx].name + ', ' + (state.idx + 1) + ' of ' + n;
  }

  function autoTick() {
    if (touched || reduceMotion) return;
    if (state.book === null && state.phase === 'entered' && !document.hidden) go(state.idx + 1, false);
    later(autoTick, 4000);
  }

  document.getElementById('prevBtn').addEventListener('click', function () { touched = true; go(state.idx - 1, true); });
  document.getElementById('nextBtn').addEventListener('click', function () { touched = true; go(state.idx + 1, true); });
  document.getElementById('openCurBtn').addEventListener('click', function (e) { openBook(state.idx, e.currentTarget); });

  // Any keyboard focus inside the carousel counts as interaction (stops auto-turning).
  document.getElementById('courses').addEventListener('focusin', function () { touched = true; });

  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); touched = true; go(state.idx - 1, true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); touched = true; go(state.idx + 1, true); }
  });

  // Drag (mouse) and swipe (touch / pen)
  cam.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    downX = e.clientX; dragged = false;
  });
  window.addEventListener('pointerup', function (e) {
    if (downX == null) return;
    var dx = e.clientX - downX;
    downX = null;
    if (Math.abs(dx) > 40) {
      dragged = true; touched = true;
      go(state.idx + (dx < 0 ? 1 : -1), true);
      later(function () { dragged = false; }, 300);
    }
  });
  window.addEventListener('pointercancel', function () { downX = null; });
  cam.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // Gentle camera tilt following the mouse
  var rafId = null;
  hero.addEventListener('mousemove', function (e) {
    if (rafId || reduceMotion) return;
    var x = e.clientX, y = e.clientY;
    rafId = requestAnimationFrame(function () {
      rafId = null;
      var w = window.innerWidth || 1, h = window.innerHeight || 1;
      setCam(-(y / h - 0.5) * 6, (x / w - 0.5) * 10);
    });
  });
  hero.addEventListener('mouseleave', function () { setCam(0, 0); });
  function setCam(rx, ry) {
    cam.style.transform = 'perspective(1800px) rotateX(' + (4 + rx).toFixed(2) + 'deg) rotateY(' +
      ry.toFixed(2) + 'deg) translate3d(' + (-ry * 2).toFixed(1) + 'px, 0, 0)';
  }

  var resizeRaf = null;
  window.addEventListener('resize', function () {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(function () { resizeRaf = null; layout(); });
  });

  /* ---------------------------------------------------------------------
     Book modal: cover turns, then the title page turns
     --------------------------------------------------------------------- */
  function fillBook(c) {
    modal.setAttribute('aria-label', c.name + ' course book');
    each('.js-sel-name', function (n) { n.textContent = c.name; });
    each('.js-sel-cat', function (n) { n.textContent = c.category; });
    each('.js-sel-about', function (n) { n.textContent = c.about; });
    each('.js-sel-tone', function (n) { n.style.setProperty('--tone', c.color); });
    each('.js-sel-icon', function (n) { n.setAttribute('d', c.icon); });
    each('.js-sel-subjects', function (list) {
      list.textContent = '';
      c.subjects.forEach(function (s) { list.appendChild(el('li', null, s)); });
    });
  }
  function each(sel, fn) { Array.prototype.forEach.call(modal.querySelectorAll(sel), fn); }

  function openBook(i, opener) {
    if (!courses[i]) return;
    touched = true;
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    lastFocus = opener || document.activeElement;
    state.book = i;
    fillBook(courses[i]);
    book.className = 'book closed';
    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeBtn.focus({ preventScroll: true });
    later(function () { if (state.book === i) book.className = 'book is-open'; }, 80);
  }

  function closeBook(restoreFocus) {
    if (state.book === null || hideTimer) return;
    book.className = 'book closed';
    document.body.classList.remove('modal-open');
    var finish = function () {
      hideTimer = null;
      modal.hidden = true;
      state.book = null;
    };
    if (reduceMotion) finish();
    else hideTimer = later(finish, 1700);
    if (restoreFocus !== false && lastFocus && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function hideBookNow() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    book.className = 'book closed';
    modal.hidden = true;
    state.book = null;
    document.body.classList.remove('modal-open');
  }

  closeBtn.addEventListener('click', function () { closeBook(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeBook(); });
  Array.prototype.forEach.call(document.querySelectorAll('.js-book-signup'), function (a) {
    a.addEventListener('click', function () { setAuth('signup'); closeBook(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (state.book === null || modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeBook(); return; }
    if (e.key === 'Tab') {
      // Keep focus inside the open book
      var f = Array.prototype.filter.call(modal.querySelectorAll('button, a[href]'), function (n) {
        return n.offsetParent !== null || n === closeBtn;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------------------
     Sign up / Log in tabs
     --------------------------------------------------------------------- */
  var tabs = { signup: document.getElementById('tab-signup'), login: document.getElementById('tab-login') };
  var panels = { signup: document.getElementById('panel-signup'), login: document.getElementById('panel-login') };

  function setAuth(mode, focusTab) {
    state.auth = mode;
    Object.keys(tabs).forEach(function (k) {
      var on = k === mode;
      tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[k].tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focusTab) tabs[mode].focus();
  }
  tabs.signup.addEventListener('click', function () { setAuth('signup'); });
  tabs.login.addEventListener('click', function () { setAuth('login'); });
  document.querySelector('.auth-tabs').addEventListener('keydown', function (e) {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) === -1) return;
    e.preventDefault();
    var next = e.key === 'Home' ? 'signup' : e.key === 'End' ? 'login' : (state.auth === 'signup' ? 'login' : 'signup');
    setAuth(next, true);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.js-show-login'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); setAuth('login', true); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.js-show-signup'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); setAuth('signup', true); });
  });

  /* ---------------------------------------------------------------------
     Intro: pen floats → cap slides off → ink drop → splash → hero pulls in
     --------------------------------------------------------------------- */
  function setPhase(p) {
    state.phase = p;
    page.classList.remove('p-idle', 'p-open', 'p-entered');
    page.classList.add('p-' + p);
  }

  function startIntro() {
    if (state.phase !== 'idle') return;
    setPhase('open');
    later(function () {
      setPhase('entered');
      later(function () { page.classList.add('intro-gone'); }, 2000);
      later(autoTick, 4500);
    }, 4300);
  }

  function replay() {
    clearTimers();
    hideBookNow();
    touched = false;
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    page.classList.remove('intro-gone');
    setPhase('idle');
    state.idx = 0;
    layout();
    later(startIntro, 1900);
  }
  document.getElementById('replayBtn').addEventListener('click', replay);

  /* ---------------------------------------------------------------------
     Scroll effects: fade up (.rv), tilt in (.tilt), bars grow (.bars)
     --------------------------------------------------------------------- */
  function initScrollEffects() {
    var targets = document.querySelectorAll('.rv, .tilt, .bars');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(targets, function (t) { t.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        // Small stagger for things that come into view together (cards, columns)
        if (t.classList.contains('rv')) t.style.animationDelay = Math.min(n++, 4) * 90 + 'ms';
        t.classList.add('in');
        io.unobserve(t);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(targets, function (t) { io.observe(t); });
  }

  /* ---------------------------------------------------------------------
     Start
     --------------------------------------------------------------------- */
  setCourses(normalizeList(window.TESTERA_COURSES) || []);
  loadFromApi();
  initScrollEffects();

  if (reduceMotion) {
    setPhase('entered');
    page.classList.add('intro-gone');
  } else {
    later(startIntro, 1000);
  }
})();
