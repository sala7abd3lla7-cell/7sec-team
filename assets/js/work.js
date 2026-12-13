/* 7-SEC TEAM — أعمالنا + الخبراء. بدون مكتبات. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== ظهور تدريجي ===== */
  const revealables = $$('.wcard, .ex');
  if (calm || !('IntersectionObserver' in window)) {
    revealables.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(el => io.observe(el));
  }

  /* ===== بارالاكس خفيف (transform فقط، عبر متغير) ===== */
  const media = $$('.wcard__media');
  if (!calm && media.length) {
    const live = new Set();
    const vis = new IntersectionObserver(es => es.forEach(e => {
      e.isIntersecting ? live.add(e.target) : live.delete(e.target);
    }), { rootMargin: '10% 0px' });
    media.forEach(m => vis.observe(m));
    let tick = false;
    const paint = () => {
      tick = false;
      const vh = innerHeight;
      live.forEach(m => {
        const r = m.getBoundingClientRect();
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 تقريبًا
        m.firstElementChild.style.setProperty('--py', (p * -14).toFixed(1) + 'px');
      });
    };
    const req = () => { if (!tick) { tick = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    req();
  }

  /* ===== فلتر الخدمة ===== */
  const cards = $$('#works .wcard');
  const groups = $$('#works .wk__group');
  const chips = $$('.wchip[data-f]');
  const place = () => {
    groups.forEach(g => {
      let k = 0;
      $$('.wcard', g).forEach(c => { if (!c.hidden) { c.dataset.k = k; c.style.setProperty('--k', k); k++; } });
      g.hidden = k === 0;
    });
  };
  place();
  chips.forEach(ch => ch.addEventListener('click', () => {
    const f = ch.dataset.f;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === ch)));
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.svc === f;
      c.hidden = !show;
      if (show) { c.classList.remove('is-in'); void c.offsetWidth; c.classList.add('is-in'); }
    });
    place();
    const live = $('#wk-live');
    if (live) live.textContent = ch.dataset.say.replace('{n}', cards.filter(c => !c.hidden).length);
  }));

  /* ===== نافذة التفاصيل (dialog أصلي) ===== */
  let opener = null, savedY = 0;
  const root = document.documentElement;
  const lock = () => {
    savedY = scrollY;
    document.body.style.top = -savedY + 'px';
    document.body.classList.add('is-locked');
  };
  const unlock = () => {
    document.body.classList.remove('is-locked');
    document.body.style.top = '';
    root.style.scrollBehavior = 'auto';       // base.css يفعّل smooth؛ نمنعه لحظة الاسترجاع
    scrollTo(0, savedY);
    root.style.scrollBehavior = '';
  };
  $$('[data-open]').forEach(b => b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.open);
    if (!d || d.open) return;
    opener = b;
    lock();
    d.showModal();
    const x = $('.wdlg__x', d);
    if (x) x.focus({ preventScroll: true });
  }));
  $$('.wdlg').forEach(d => {
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
    });
    d.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = $$('a[href],button:not([disabled])', d).filter(n => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    d.addEventListener('close', () => {
      unlock();
      if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    });
  });

  /* ===== الخبراء: لمس/كيبورد يفتح اللوحة، والهوفر يعمل بـCSS ===== */
  const exs = $$('.ex');
  exs.forEach(ex => {
    const t = $('.ex__tap', ex);
    t.addEventListener('click', () => {
      const on = !ex.classList.contains('is-open');
      exs.forEach(o => { o.classList.remove('is-open'); $('.ex__tap', o).setAttribute('aria-expanded', 'false'); });
      ex.classList.toggle('is-open', on);
      t.setAttribute('aria-expanded', String(on));
    });
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') exs.forEach(o => { o.classList.remove('is-open'); $('.ex__tap', o).setAttribute('aria-expanded', 'false'); });
  });
})();
