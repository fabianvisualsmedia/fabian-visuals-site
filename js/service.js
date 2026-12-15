/* Fabian Visuals — Leistungs-Seiten: Smooth Scroll, Reveals, Autoplay, FAQ, Cursor */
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
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(t, { offset: -90, duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));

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
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-hidden', y > lastY && y > 300 && !menu.classList.contains('is-open'));
    lastY = y;
  }, { passive: true });

  /* ---------- Leistungs-Dropdown: Vorschaubild wechselt ---------- */
  $$('.nav-drop').forEach((d) => {
    const img = $('.np-preview img', d);
    if (!img) return;
    let pre = false;
    d.addEventListener('mouseenter', () => { if (pre) return; pre = true; $$('[data-np-img]', d).forEach((a) => { new Image().src = a.dataset.npImg; }); });
    $$('[data-np-img]', d).forEach((a) => a.addEventListener('mouseenter', () => {
      const s = a.dataset.npImg;
      if (img.getAttribute('src') === s) return;
      img.classList.add('is-swap');
      setTimeout(() => { img.onload = () => img.classList.remove('is-swap'); img.src = s; if (img.complete) img.classList.remove('is-swap'); }, 160);
    }));
  });

  /* ---------- autoplay: Videos laufen nur, wenn sichtbar ---------- */
  const vids = $$('.sv-v, .sv-hero-v');
  const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
    const card = e.target.closest('.sv-card');
    if (card) card.classList.toggle('is-live', e.isIntersecting && e.intersectionRatio > 0.6);
    if (e.isIntersecting) play(e.target); else e.target.pause();
  }), { rootMargin: '100px 0px', threshold: [0, 0.6] });
  vids.forEach((v) => { if (v.tagName === 'VIDEO') vio.observe(v); });

  /* ---------- FAQ: weich auf- und zuklappen ---------- */
  const qas = $$('.sv-qa');
  qas.forEach((d) => {
    $('summary', d).addEventListener('click', (e) => {
      if (!hasGsap || reduced) return;
      e.preventDefault();
      const body = $('p', d);
      gsap.killTweensOf(body);
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, paddingBottom: 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        const pb = getComputedStyle(body).paddingBottom;
        gsap.fromTo(body, { height: 0, opacity: 0, paddingBottom: 0 }, { height: 'auto', opacity: 1, paddingBottom: pb, duration: 0.6, ease: 'power3.inOut', clearProps: 'height,paddingBottom', onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });

  /* ---------- reveals ---------- */
  if (hasGsap && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    const title = $('.sv-title .split-words');
    if (title) {
      const words = title.textContent.split(/(\s+)/).filter(Boolean);
      title.innerHTML = words.map((w) => (/^\s+$/.test(w) ? ' ' : `<span class="w-wrap"><span class="word">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></span>`)).join('');
      gsap.from($$('.word', title), { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.07, delay: 0.15 });
    }
    gsap.from(['.sv-crumbs', '.sv-hero .case-kicker'], { y: 18, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 });
    gsap.from(['.sv-hero .case-lede', '.sv-hero .sv-btn'], { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: 0.45 });

    // Hero-Video: leichter Zoom-out + Parallaxe beim Scrollen
    const hv = $('.sv-hero-v');
    if (hv) {
      gsap.fromTo(hv, { scale: 1.18 }, { scale: 1.08, duration: 2.4, ease: 'expo.out' });
      gsap.to(hv, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.sv-hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // Intro: Absätze heben sich zeilenweise
    $$('[data-reveal] p').forEach((p) => {
      gsap.from(p, { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 88%' } });
    });
    $$('.sv-head').forEach((h) => {
      gsap.from($$('.sv-label, .sv-h2', h), { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    gsap.from('.sv-offer-i', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.sv-offer-grid', start: 'top 85%' } });

    // Projekte: Bild wischt von unten auf
    $$('.sv-card').forEach((c, i) => {
      gsap.fromTo($('.svc-media', c), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: c, start: 'top 90%' } });
      gsap.from($('.svc-meta', c), { y: 16, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.2 + (i % 3) * 0.08, scrollTrigger: { trigger: c, start: 'top 90%' } });
    });

    // Ergebnisse zählen hoch
    $$('.cs-val[data-to]').forEach((el) => {
      const to = Number(el.dataset.to), suf = el.dataset.suffix || '', o = { v: 0 };
      const fmt = (v) => Math.round(v).toLocaleString('de-DE') + suf;
      el.textContent = fmt(0);
      gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.from('.cs-item', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.sv-stats', start: 'top 85%' } });
    gsap.from('.sv-steps li', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.sv-steps', start: 'top 85%' } });
    gsap.from('.sv-qa', { y: 20, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.sv-faq-list', start: 'top 88%' } });
    gsap.from('.sv-cta-t', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.sv-cta', start: 'top 85%' } });
    gsap.from('.sv-others-list a', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.sv-others-list', start: 'top 88%' } });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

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
    $$('a, button, summary').forEach((el) => {
      if (el.closest('[data-cursor]')) return;
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
  } else if (cursor) cursor.style.display = 'none';
})();
