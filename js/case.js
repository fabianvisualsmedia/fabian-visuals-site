/* Fabian Visuals — Kundenseiten: Smooth Scroll, Reveals, Autoplay, Lightbox */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  const loadVideo = (v) => { if (v.dataset.src && !v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } };
  const play = (v) => { loadVideo(v); const p = v.play(); if (p) p.catch(() => {}); };

  /* ---------- clock ---------- */
  const clock = $('[data-clock]');
  if (clock) {
    const tick = () => { clock.textContent = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduced && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ duration: 1.2, smoothWheel: true });
    if (hasGsap) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const toTop = $('.to-top');
  if (toTop) toTop.addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0 })));

  /* ---------- menu + nav ---------- */
  const nav = $('#nav');
  const burger = $('.nav-burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    nav.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-hidden', y > lastY && y > 300 && !menu.classList.contains('is-open'));
    lastY = y;
  }, { passive: true });

  /* ---------- autoplay: Videos laufen nur, wenn sichtbar ---------- */
  const vids = $$('.cf-v, .ci-v');
  const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) play(e.target); else e.target.pause();
  }), { rootMargin: '150px 0px', threshold: 0.05 });
  vids.forEach((v) => { if (v.tagName === 'VIDEO') vio.observe(v); });

  /* ---------- reveals ---------- */
  if (hasGsap && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    const title = $('.case-title .split-words');
    if (title) {
      const words = title.textContent.split(/(\s+)/).filter(Boolean);
      title.innerHTML = words.map((w) => (/^\s+$/.test(w) ? ' ' : `<span class="word">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`)).join('');
      gsap.from($$('.word', title), { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.06, delay: 0.15 });
    }
    gsap.from(['.case-back', '.case-logo', '.case-kicker'], { y: 20, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 });
    gsap.from(['.case-lede', '.case-meta > div'], { y: 26, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: 0.35 });

    // Hauptvideo öffnet sich beim Scrollen von einem schmalen Fenster auf volle Größe
    const cf = $('.cf-frame');
    if (cf) {
      gsap.fromTo(cf, { clipPath: 'inset(9% 14% 9% 14% round 14px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none',
        scrollTrigger: { trigger: cf, start: 'top 92%', end: 'top 25%', scrub: true },
      });
      const inner = $('.cf-v', cf);
      if (inner) gsap.fromTo(inner, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: cf, start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // Grid: jede Karte wischt von unten auf
    $$('.case-item').forEach((it) => {
      const m = $('.ci-media', it);
      gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: it, start: 'top 90%' } });
      gsap.from($('figcaption', it), { y: 14, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.2, scrollTrigger: { trigger: it, start: 'top 90%' } });
    });
    // Ergebnisse: Zahlen zählen hoch
    $$('.cs-val[data-to]').forEach((el) => {
      const to = Number(el.dataset.to), suf = el.dataset.suffix || '', o = { v: 0 };
      const fmt = (v) => Math.round(v).toLocaleString('de-DE') + suf;
      el.textContent = fmt(0);
      gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.from('.cs-item', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.case-stats', start: 'top 85%' } });
    const cn = $('.cn-title');
    if (cn) gsap.from(cn, { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: cn, start: 'top 92%' } });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox');
  const stage = $('.lb-stage', lb);
  const items = $$('.lb-data template', lb).map((t) => ({ ...t.dataset }));
  let cur = 0;
  if (items.length < 2) lb.classList.add('is-single');
  const show = (i) => {
    cur = (i + items.length) % items.length;
    const it = items[cur];
    stage.style.setProperty('--r', it.ratio);
    stage.innerHTML = '';
    let el;
    if (it.kind === 'img') { el = document.createElement('img'); el.src = it.src; el.alt = it.label; }
    else {
      el = document.createElement('video');
      Object.assign(el, { src: it.src, poster: it.poster, muted: true, loop: true, playsInline: true, controls: true });
      el.setAttribute('playsinline', '');
      el.muted = true;
    }
    stage.appendChild(el);
    if (el.tagName === 'VIDEO') { const p = el.play(); if (p) p.catch(() => {}); }
    $('.lb-count', lb).textContent = `${String(cur + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    $('.lb-label', lb).textContent = it.label;
  };
  const open = (i) => {
    show(i);
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    vids.forEach((v) => v.tagName === 'VIDEO' && v.pause());
    if (lenis) lenis.stop();
  };
  const close = () => {
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    setTimeout(() => { if (!lb.classList.contains('is-open')) stage.innerHTML = ''; }, 500);
    if (lenis) lenis.start();
    vids.forEach((v) => { if (v.tagName !== 'VIDEO') return; const r = v.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) play(v); });
  };
  $$('[data-index]').forEach((f) => f.addEventListener('click', () => open(Number(f.dataset.index))));
  $('.lb-close', lb).addEventListener('click', close);
  $('.lb-prev', lb).addEventListener('click', () => show(cur - 1));
  $('.lb-next', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (lb.classList.contains('is-open')) close(); else if (menu.classList.contains('is-open')) setMenu(false); }
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  });
  let tx = null;
  lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- cursor ---------- */
  const cursor = $('.cursor');
  const label = $('.cursor-label');
  if (finePointer && cursor && !reduced) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-label'); });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-label'));
    });
    $$('a, button').forEach((el) => {
      if (el.closest('[data-cursor]')) return;
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
  } else if (cursor) cursor.style.display = 'none';

  /* ---------- Leistungs-Dropdown: Vorschaubild wechselt ---------- */
  document.querySelectorAll('.nav-drop').forEach((d) => {
    const img = d.querySelector('.np-preview img');
    if (!img) return;
    const links = [...d.querySelectorAll('[data-np-img]')];
    let pre = false;
    d.addEventListener('mouseenter', () => { if (pre) return; pre = true; links.forEach((a) => { new Image().src = a.dataset.npImg; }); });
    links.forEach((a) => a.addEventListener('mouseenter', () => {
      const s = a.dataset.npImg;
      if (img.getAttribute('src') === s) return;
      img.classList.add('is-swap');
      setTimeout(() => { img.onload = () => img.classList.remove('is-swap'); img.src = s; if (img.complete) img.classList.remove('is-swap'); }, 160);
    }));
  });
})();
