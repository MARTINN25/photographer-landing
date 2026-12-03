/* =========================================================
   Adrian Vale — Photographer landing · vanilla JS
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Year & grid line stagger ---------- */
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
  $$('.grid-lines span').forEach((s, i) => s.style.setProperty('--i', i));

  /* ---------- Split text into animated letters ---------- */
  function splitChars(el) {
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(word => {
            if (!word) return;
            if (/^\s+$/.test(word)) { frag.append(document.createTextNode(' ')); return; }
            const wrap = document.createElement('span');
            wrap.className = 'word-wrap';
            [...word].forEach(ch => {
              const c = document.createElement('span');
              c.className = 'char';
              c.textContent = ch;
              wrap.append(c);
            });
            frag.append(wrap);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
    $$('.char', el).forEach((c, i) => (c.style.transitionDelay = `${i * 35}ms`));
  }
  $$('[data-split]').forEach(splitChars);

  /* Quote: split into words that light up while scrolling */
  const quote = $('[data-words]');
  if (quote) {
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.textContent = part;
            frag.append(w);
          });
          child.replaceWith(frag);
        } else walk(child);
      });
    };
    walk(quote);
  }
  const quoteWords = quote ? $$('.w', quote) : [];

  /* ---------- Preloader (waits for hero image) ---------- */
  const countEl = $('[data-count]');
  const bar = $('.loader__bar span');
  const heroImg = $('.hero__img img');
  let progress = 0;
  let loaded = false;

  const markLoaded = () => (loaded = true);
  if (heroImg.complete) markLoaded();
  else { heroImg.addEventListener('load', markLoaded); heroImg.addEventListener('error', markLoaded); }
  setTimeout(markLoaded, 4000); // never block forever

  function tickLoader() {
    const target = loaded ? 100 : 86;
    progress = Math.min(target, progress + (loaded ? 2.4 : 0.9));
    countEl.textContent = Math.floor(progress);
    bar.style.width = progress + '%';
    if (progress < 100) requestAnimationFrame(tickLoader);
    else setTimeout(start, 250);
  }

  function start() {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    setTimeout(() => $('.hero__title').classList.add('is-in'), 500);
    setTimeout(() => $$('.hero .reveal-up').forEach(el => el.classList.add('is-in')), 900);
    initObservers();
  }

  if (reduceMotion) { progress = 100; start(); }
  else requestAnimationFrame(tickLoader);

  /* ---------- Reveal on scroll ---------- */
  function initObservers() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        if (e.target.hasAttribute('data-counter')) runCounter(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    $$('.reveal-up, .reveal-clip, .section-title, .shot, [data-counter]')
      .filter(el => !el.closest('.hero'))
      .forEach(el => io.observe(el));

    // stagger gallery images in each row
    $$('.gallery__col').forEach(col => $$('.shot', col).forEach((s, i) => (s.style.transitionDelay = `${i * 60}ms`)));
    $$('.about__row').forEach((r, i) => (r.style.transitionDelay = `${i * 120}ms`));
    $$('.stat').forEach((r, i) => (r.style.transitionDelay = `${i * 100}ms`));
  }

  /* ---------- Counters ---------- */
  function runCounter(el) {
    const end = +el.dataset.counter;
    const suffix = el.dataset.suffix || '';
    const dur = 1800;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Scroll: header, progress, parallax, quote ---------- */
  const header = $('.header');
  const progressBar = $('.progress');
  const parallaxEls = $$('[data-speed]');
  const cols = $$('[data-col-speed]');
  const contactBig = $('.contact__big');
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    header.classList.toggle('is-scrolled', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > vh * 0.8);
    lastY = y;

    if (!reduceMotion) {
      parallaxEls.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const offset = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.speed);
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });

      if (window.innerWidth > 860) {
        cols.forEach(col => {
          const r = col.parentElement.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          const offset = (r.top - vh / 2) * parseFloat(col.dataset.colSpeed);
          col.style.transform = `translate3d(0, ${offset}px, 0)`;
        });
      }

      if (contactBig) {
        const r = contactBig.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          const p = (vh - r.top) / (vh + r.height); // 0..1
          contactBig.style.transform = `translate3d(${(0.5 - p) * 30}%, 0, 0)`;
        }
      }
    }

    // quote words light up as the block moves through the viewport
    if (quoteWords.length) {
      const r = quote.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.round(p * quoteWords.length);
      quoteWords.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    }

    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger');
  const menu = $('#mobile-menu');
  const toggleMenu = (open = !document.body.classList.contains('menu-open')) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    if (open) header.classList.remove('is-hidden');
  };
  burger.addEventListener('click', () => toggleMenu());
  $$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Custom cursor + magnetic buttons ---------- */
  const cursor = $('.cursor');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const pos = { ...mouse };

  if (finePointer && !reduceMotion) {
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    (function loop() {
      pos.x = lerp(pos.x, mouse.x, 0.2);
      pos.y = lerp(pos.y, mouse.y, 0.2);
      cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      requestAnimationFrame(loop);
    })();

    $$('a, button, .service, .chips label').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
    $$('.shot').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });

    $$('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1), border-color .4s, color .4s';
        btn.style.transform = '';
        setTimeout(() => (btn.style.transition = ''), 600);
      });
    });
  } else {
    cursor.remove();
  }

  /* ---------- Gallery filter ---------- */
  const shots = $$('.shot');
  $$('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.filter').forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn); });
      const f = btn.dataset.filter;
      shots.forEach(s => s.classList.toggle('is-dim', f !== 'all' && !s.dataset.cat.split(' ').includes(f)));
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = $('.lightbox');
  const lbImg = $('img', lb);
  const lbCap = $('figcaption', lb);
  let current = 0;
  let lastFocus = null;
  const visibleShots = () => shots.filter(s => !s.classList.contains('is-dim'));

  function show(i) {
    const list = visibleShots();
    current = (i + list.length) % list.length;
    const s = list[current];
    const img = $('img', s);
    lbImg.classList.remove('is-loaded');
    lbImg.onload = () => lbImg.classList.add('is-loaded');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = `${$('figcaption', s).textContent.replace(/^(\d+)/, '$1 — ')}  ·  ${current + 1} / ${list.length}`;
    if (lbImg.complete) lbImg.classList.add('is-loaded');
  }
  function openLb(shot) {
    lastFocus = document.activeElement;
    show(visibleShots().indexOf(shot));
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    $('.lightbox__close', lb).focus();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lastFocus && lastFocus.focus();
  }
  shots.forEach(s => {
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.addEventListener('click', () => openLb(s));
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(s); } });
  });
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  $('.lightbox__nav--prev', lb).addEventListener('click', () => show(current - 1));
  $('.lightbox__nav--next', lb).addEventListener('click', () => show(current + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggleMenu(false);
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
  // swipe on touch
  let touchX = null;
  lb.addEventListener('touchstart', e => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Services hover preview ---------- */
  const preview = $('.service-preview');
  const previewImg = $('img', preview);
  if (finePointer) {
    const p = { x: 0, y: 0 }, t = { x: 0, y: 0 };
    let active = false;
    $$('.service').forEach(s => {
      s.addEventListener('mouseenter', () => {
        previewImg.src = s.dataset.img;
        preview.classList.add('is-visible');
        if (!active) { p.x = t.x; p.y = t.y; }
        active = true;
      });
      s.addEventListener('mouseleave', () => { preview.classList.remove('is-visible'); active = false; });
      s.addEventListener('click', () => $('#contact').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }));
    });
    window.addEventListener('mousemove', e => { t.x = e.clientX + 30; t.y = e.clientY - 160; });
    (function follow() {
      p.x = lerp(p.x, t.x, 0.12);
      p.y = lerp(p.y, t.y, 0.12);
      const rot = (t.x - p.x) * 0.04;
      preview.style.translate = `${p.x}px ${p.y}px`;
      preview.style.rotate = `${Math.max(-8, Math.min(8, rot))}deg`;
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- Contact form (front-end validation demo) ---------- */
  const form = $('.form');
  const status = $('.form__success', form);
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const validate = field => {
    const input = $('input, textarea', field);
    let ok = input.value.trim().length > 1;
    if (input.type === 'email') ok = emailRe.test(input.value.trim());
    field.classList.toggle('has-error', !ok);
    return ok;
  };
  $$('.field', form).forEach(f => {
    const input = $('input, textarea', f);
    input.addEventListener('blur', () => input.value && validate(f));
    input.addEventListener('input', () => f.classList.contains('has-error') && validate(f));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = $$('.field', form).map(validate);
    if (results.includes(false)) {
      status.classList.remove('is-ok');
      status.textContent = '';
      $('.has-error input, .has-error textarea', form).focus();
      return;
    }
    const btn = $('button[type="submit"]', form);
    const label = $('span', btn);
    btn.disabled = true;
    label.textContent = 'Sending…';
    // Demo only: plug in Formspree / EmailJS / your backend here.
    setTimeout(() => {
      const name = $('#name').value.trim().split(' ')[0];
      status.classList.add('is-ok');
      status.textContent = `Thank you, ${name}. Your request is in — I'll reply within 24 hours.`;
      form.reset();
      label.textContent = 'Send request';
      btn.disabled = false;
    }, 1100);
  });
})();
