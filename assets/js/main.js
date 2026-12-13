/* main.js — خفيف، بدون مكتبات. إيقاع 7: لودر 7→0، عدّاد 7 ثواني، مسطرة سكرول. */
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine) and (min-width:861px)').matches;
  root.classList.remove('no-js');

  /* ---- تقسيم العناوين لكلمات (مع الحفاظ على النص للقارئ) ---- */
  d.querySelectorAll('[data-split]').forEach(el => {
    const text = el.textContent.trim(), html = el.innerHTML;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let i = 0;
    const walk = (node, parent) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { parent.appendChild(d.createTextNode(' ')); return; }
            const w = d.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const s = d.createElement('span'); s.textContent = t; s.style.setProperty('--i', i++);
            w.appendChild(s); parent.appendChild(w);
          });
        } else if (n.nodeType === 1) {
          const c = n.cloneNode(false); parent.appendChild(c); walk(n, c);
        }
      });
    };
    const tmp = d.createElement('div'); tmp.innerHTML = html;
    walk(tmp, el);
  });

  /* ---- لودر 7→0 (مرة في الجلسة، بحد أقصى ثانيتين) ---- */
  const pre = d.querySelector('.pre');
  const seen = sessionStorage.getItem('7s-seen');
  let started = false;
  const start = () => {
    if (started) return; started = true;
    root.classList.add('is-ready');
    if (pre) { pre.classList.add('out'); setTimeout(() => pre.remove(), 800); }
    sessionStorage.setItem('7s-seen', '1');
    runCounter();
    setTimeout(observe, 60);
  };
  if (pre && !reduce && !seen && !location.search.includes('nopre')) {
    const n = pre.querySelector('.pre__n'); let v = 7;
    const tick = setInterval(() => { v--; if (n) n.textContent = v; if (v <= 0) { clearInterval(tick); start(); } }, 110);
    pre.querySelector('.pre__skip')?.addEventListener('click', () => { clearInterval(tick); start(); });
  } else { pre?.remove(); requestAnimationFrame(start); }

  /* ---- عدّاد 7 ثواني في الهيرو ---- */
  function runCounter() {
    const clock = d.querySelector('.clock b');
    const seven = d.querySelector('.seven');
    if (!clock || !seven) return;
    if (reduce) { clock.textContent = '7'; root.classList.add('is-done'); return; }
    root.classList.add('is-run');
    const hero = d.querySelector('.hero');
    let t0 = performance.now(), fast = false;
    const speed = () => { if (!fast) { fast = true; t0 -= 3000; } };
    ['scroll', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, speed, { once: true, passive: true }));
    const f = now => {
      const s = Math.min(7, Math.floor((now - t0) / 1000));
      if (clock.textContent != s) clock.textContent = s;
      if (s >= 3) hero?.classList.add('is-three');
      if (s >= 5) hero?.classList.add('is-five');
      if (s < 7) requestAnimationFrame(f); else { root.classList.add('is-done'); hero?.classList.add('is-lime'); }
    };
    requestAnimationFrame(f);
  }

  /* ---- ظهور عند الدخول ---- */
  function observe() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: .05 });
    d.querySelectorAll('[data-reveal],[data-split]').forEach((el, k) => {
      if (el.hasAttribute('data-reveal') && !el.style.getPropertyValue('--i')) el.style.setProperty('--i', k % 4);
      io.observe(el);
    });
    setTimeout(() => d.querySelectorAll('[data-reveal]:not(.in)').forEach(el => el.classList.add('in')), 2500);
    if (reduce) d.querySelectorAll('[data-reveal],[data-split]').forEach(el => el.classList.add('in'));
  }

  /* ---- هيدر + مسطرة السكرول + شريط موبايل (rAF، من غير قياسات في الـscroll) ---- */
  const header = d.querySelector('.header');
  const rail = d.querySelector('.rail');
  const sticky = d.querySelector('.sticky-cta');
  const endEl = d.querySelector('.closing, .footer');
  const steps = d.querySelector('.steps__list');
  let y = 0, last = 0, ticking = false, docH = 1, vh = innerHeight;
  const measure = () => { docH = Math.max(1, root.scrollHeight - innerHeight); vh = innerHeight; };
  const frame = () => {
    ticking = false;
    header.classList.toggle('is-stuck', y > 20);
    header.classList.toggle('is-hidden', y > last && y > 400 && !header.classList.contains('is-open'));
    last = y;
    if (rail) {
      const p = Math.min(1, y / docH);
      rail.style.setProperty('--p', p.toFixed(3));
      rail.querySelector('.rail__n').textContent = Math.min(7, Math.round(p * 7));
    }
    sticky?.classList.toggle('on', y > vh * .7);
    if (sticky && endEl) sticky.classList.toggle('off', endEl.getBoundingClientRect().top < vh);
    if (steps) { const r = steps.getBoundingClientRect(); steps.style.setProperty('--p', Math.max(0, Math.min(1, (vh * .6 - r.top) / r.height)).toFixed(3)); }
  };
  addEventListener('scroll', () => { y = scrollY; if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', measure); addEventListener('load', measure); measure(); frame();

  const EN = root.lang === 'en';
  const T = EN ? { menu: 'Menu', close: 'Close', subject: 'Discovery call request',
    map: { marketing: 'Digital marketing & growth', 'web-app': 'Website or app', automation: 'Automation & AI' },
    req: 'This field is required.', email: 'Enter a valid email, like name@company.com.', tel: 'Enter the number with country code, like 966500000000.' }
  : { menu: 'القائمة', close: 'إغلاق', subject: 'طلب مكالمة استكشافية',
    map: { marketing: 'تسويق رقمي ونمو', 'web-app': 'موقع أو تطبيق', automation: 'أتمتة وذكاء اصطناعي' },
    req: 'هذا الحقل مطلوب.', email: 'اكتب بريدًا إلكترونيًا صحيحًا، مثل name@company.com.', tel: 'اكتب الرقم مع رمز الدولة، مثل 966500000000.' };

  /* ---- قائمة الموبايل ---- */
  const mb = d.querySelector('.menu-btn');
  const setMenu = o => {
    header.classList.toggle('is-open', o);
    if (o) header.classList.remove('is-hidden');
    mb.setAttribute('aria-expanded', o); mb.textContent = o ? T.close : T.menu;
    d.body.style.overflow = o ? 'hidden' : '';
  };
  mb?.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  /* Esc أو الضغط على رابط يقفلها */
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); mb.focus(); } });
  d.getElementById('nav')?.addEventListener('click', e => { if (mb && e.target.closest('a')) setMenu(false); });

  /* ---- ثيم ---- */
  d.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    try { localStorage.setItem('7s-theme', t); } catch (e) {}
  });
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', e => {
    let saved = null; try { saved = localStorage.getItem('7s-theme'); } catch (x) {}
    if (!saved) root.dataset.theme = e.matches ? 'light' : 'dark';
  });

  /* ---- تبديل اللغة: لنفس الصفحة المقابلة ---- */
  d.querySelectorAll('[data-lang-switch]').forEach(a => { try { localStorage.setItem('7s-lang', root.lang); } catch (e) {} });

  /* ---- أكورديون الأسئلة ---- */
  d.querySelectorAll('[data-acc] button').forEach(b => b.addEventListener('click', () => {
    const o = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', o);
    b.closest('[data-acc]').classList.toggle('open', o);
  }));
  if (location.hash) {
    const t = d.querySelector(location.hash + ' button, [data-acc]' + location.hash);
    t?.click?.();
  }

  /* ---- manifesto: الكلمات تسخن مع السكرول (ديسكتوب وبدون reduced-motion) ---- */
  const scrubs = d.querySelectorAll('[data-scrub]');
  if (scrubs.length && !reduce && matchMedia('(min-width:861px)').matches) {
    const words = [];
    scrubs.forEach(p => {
      const parts = p.innerHTML.split(/(<[^>]+>)/);
      p.innerHTML = parts.map(t => t.startsWith('<') ? t : t.split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : '<span class="sw">' + w + '</span>').join('')).join('');
    });
    d.querySelectorAll('.scrub .sw').forEach(w => words.push(w));
    const upd = () => {
      const line = innerHeight * .78;
      words.forEach(w => { w.classList.toggle('on', w.getBoundingClientRect().top < line); });
    };
    addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd();
  }

  /* ---- نموذج التواصل (ثابت، بدون خادم): يفتح mailto/واتساب بمكان معلّم ---- */
  const form = d.querySelector('[data-form]');
  if (form) {
    const MAIL = form.dataset.mail || '', WA = form.dataset.wa || '';  // تُملأ من build.py لما صلاح يبعت البريد/الواتساب
    if (!WA) form.querySelector('[data-wa]')?.remove();
    const q = new URLSearchParams(location.search).get('service');
    const map = T.map;
    if (q && map[q]) form.elements.service.value = map[q];
    const msg = T;
    const check = f => {
      const fld = f.closest('.fld'), e = fld?.querySelector('.fld__e'); let m = '';
      if (f.required && !String(f.value).trim()) m = msg.req;
      else if (f.type === 'email' && f.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)) m = msg.email;
      else if (f.type === 'tel' && f.value && !/^\+?\d{8,15}$/.test(f.value.replace(/[\s-]/g, ''))) m = msg.tel;
      if (e) e.textContent = m; fld?.classList.toggle('bad', !!m);
      return !m;
    };
    form.querySelectorAll('input:not([type=checkbox]),select,textarea').forEach(f => f.addEventListener('blur', () => check(f)));
    const body = () => [...form.querySelectorAll('input:not([type=checkbox]),select,textarea')].map(f => {
      const l = f.closest('.fld')?.querySelector('label')?.textContent; return l + ': ' + f.value;
    }).join('\n');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = [...form.querySelectorAll('input:not([type=checkbox]),select,textarea')].map(check).every(Boolean) && form.elements.consent.checked;
      const err = form.querySelector('.form__err'), okp = form.querySelector('.form__ok');
      err.hidden = true; okp.hidden = true;
      if (!ok) {
        const bad = form.querySelector('.bad input,.bad select,.bad textarea');
        if (bad) bad.focus(); else form.elements.consent.reportValidity();  // الموافقة كانت بتفشل من غير رسالة
        return;
      }
      /* من غير بريد مفيش إرسال فعلي، فما نقولش «وصلنا طلبك» */
      if (!MAIL) { err.hidden = false; return; }
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(body());
      okp.hidden = false;
    });
    form.querySelector('[data-wa]')?.addEventListener('click', e => {
      e.preventDefault(); open('https://wa.me/' + WA + '?text=' + encodeURIComponent(body()), '_blank', 'noopener');
    });
  }

  /* ---- ديسكتوب بس: كيرسر + زر مغناطيسي ---- */
  if (fine && !reduce) {
    const c = d.querySelector('.cursor');
    if (c) {
      let x = 0, yy = 0, cx = 0, cy = 0;
      addEventListener('pointermove', e => { x = e.clientX; yy = e.clientY; c.classList.add('on'); }, { passive: true });
      (function loop() { cx += (x - cx) * .22; cy += (yy - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
      d.querySelectorAll('a,button,.svc').forEach(el => {
        el.addEventListener('pointerenter', () => c.classList.add('big'));
        el.addEventListener('pointerleave', () => c.classList.remove('big'));
      });
    }
    d.querySelectorAll('[data-magnet]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - .5) * 16, dy = ((e.clientY - r.top) / r.height - .5) * 10;
        el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();
