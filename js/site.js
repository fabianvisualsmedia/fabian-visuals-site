/* Fabian Visuals — motion layer (GSAP + ScrollTrigger + Lenis) */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const root = document.documentElement;

  /* ---------- word splitting ---------- */
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'word';
            s.textContent = w;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return $$('.word, .dot', el);
  }

  /* ---------- lazy video helper ---------- */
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
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? document.body : $(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });
  $('.to-top').addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0 })));

  /* ---------- menu ---------- */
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

  /* ---------- nav: colour follows the section underneath, hides on scroll down ---------- */
  const darkSections = $$('.hero, .chapter, .archive, .partners, .about, .footer');
  let lastY = 0;
  const onScrollNav = () => {
    const y = window.scrollY;
    const probe = 34;
    const onDark = darkSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
    nav.classList.toggle('on-dark', onDark);
    nav.classList.toggle('is-solid', y > window.innerHeight * 0.9);
    nav.classList.toggle('is-hidden', y > lastY && y > 300 && !menu.classList.contains('is-open'));
    lastY = y;
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- hero: videos cycle on their own ---------- */
  const heroVideos = $$('.hero-video');
  const HERO_DUR = 5500;
  let heroIdx = 0, heroElapsed = 0, heroLast = performance.now(), heroVisible = true, heroRunning = false;
  const setHero = (i) => {
    heroIdx = (i + heroVideos.length) % heroVideos.length;
    heroVideos.forEach((v, k) => {
      const on = k === heroIdx;
      v.classList.toggle('is-active', on);
      if (on) { v.currentTime = 0; play(v); } else setTimeout(() => { if (!v.classList.contains('is-active')) v.pause(); }, 1300);
    });
    heroElapsed = 0;
    loadVideo(heroVideos[(heroIdx + 1) % heroVideos.length]);
  };
  if (!reduced) {
    const heroTick = (now) => {
      const dt = now - heroLast; heroLast = now;
      if (heroVisible && heroRunning && !document.hidden) {
        heroElapsed += dt;
        if (heroElapsed >= HERO_DUR) setHero(heroIdx + 1);
      }
      requestAnimationFrame(heroTick);
    };
    requestAnimationFrame(heroTick);
    loadVideo(heroVideos[1]);
  }

  /* ---------- play videos only while visible ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const el = en.target;
      if (el.classList.contains('hero')) {
        heroVisible = en.isIntersecting;
        const v = heroVideos[heroIdx];
        en.isIntersecting ? play(v) : v.pause();
        return;
      }
      const v = el.tagName === 'VIDEO' ? el : $('video', el);
      if (!v) return;
      if (en.isIntersecting) { if (el.dataset.hoverOnly !== '1') play(v); } else v.pause();
    });
  }, { rootMargin: '200px 0px' });
  io.observe($('.hero'));
  $$('.chapter-media video, .frame video').forEach((v) => io.observe(v));

  /* ---------- works: filter + view ---------- */
  const works = $('.works');
  const tiles = $$('.tile', works);
  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    const show = tiles.filter((t) => f === 'all' || t.dataset.cat === f);
    const apply = () => tiles.forEach((t) => t.classList.toggle('is-hidden', !show.includes(t)));
    if (hasGsap && !reduced) {
      gsap.to(tiles, { opacity: 0, duration: 0.3, ease: 'power2.out', onComplete: () => {
        apply();
        gsap.fromTo(show, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
      } });
    } else apply();
  }));
  $$('button[data-view]').forEach((btn) => btn.addEventListener('click', () => {
    $$('button[data-view]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const swap = () => { works.dataset.view = btn.dataset.view; if (hasGsap) ScrollTrigger.refresh(); };
    if (hasGsap && !reduced) gsap.to(works, { opacity: 0, duration: 0.3, onComplete: () => { swap(); gsap.to(works, { opacity: 1, duration: 0.8, ease: 'power2.out' }); } });
    else swap();
  }));
  /* hover: tile opens to the clip's native aspect ratio (16:9, 4:3, 9:16 ...) */
  if (finePointer) {
    tiles.forEach((t) => {
      const media = $('.tile-media', t);
      const frame = document.createElement('div');
      frame.className = 'tile-frame';
      while (media.firstChild) frame.appendChild(media.firstChild);
      media.appendChild(frame);
      media.classList.add('has-frame');
      let closeT;
      const el = $('video, img', frame);
      const ratio = () => (el.videoWidth ? el.videoWidth / el.videoHeight : el.naturalWidth ? el.naturalWidth / el.naturalHeight : 16 / 9);
      const reset = () => { frame.style.left = frame.style.top = '0px'; frame.style.width = frame.style.height = '100%'; };
      t.addEventListener('mouseenter', () => {
        if (works.dataset.view === 'list') return;
        const w0 = media.offsetWidth, h0 = media.offsetHeight, r = ratio();
        const area = w0 * h0 * 1.35;
        let w = Math.sqrt(area * r), h = Math.sqrt(area / r);
        const box = works.getBoundingClientRect(), mr = media.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(works).paddingLeft) || 0;
        w = Math.min(w, box.width - pad * 2); h = w / r;
        let left = (w0 - w) / 2;
        const minL = box.left + pad - mr.left, maxL = box.right - pad - mr.left - w;
        left = Math.max(minL, Math.min(maxL, left));
        const top = (h0 - h) / 2;
        clearTimeout(closeT); t.classList.add('is-open');
        Object.assign(frame.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
      });
      t.addEventListener('mouseleave', () => { reset(); clearTimeout(closeT); closeT = setTimeout(() => t.classList.remove('is-open'), 750); });
      reset();
    });
  }
  tiles.forEach((t) => {
    const v = $('video', t);
    if (!v) return;
    if (finePointer) {
      t.dataset.hoverOnly = '1';
      t.addEventListener('mouseenter', () => play(v));
      t.addEventListener('mouseleave', () => v.pause());
    } else io.observe(t);
  });

  /* ---------- hover preview (list view + services) ---------- */
  const preview = $('.hover-preview');
  const previewImg = $('img', preview);
  let tx = 0, ty = 0;
  const showPreview = (src) => { previewImg.src = src; preview.classList.add('is-on'); };
  const hidePreview = () => preview.classList.remove('is-on');
  if (finePointer) {
    tiles.forEach((t) => {
      t.addEventListener('mouseenter', () => { if (works.dataset.view === 'list') showPreview(t.dataset.img); });
      t.addEventListener('mouseleave', hidePreview);
    });
    $$('.svc').forEach((s) => {
      const sum = $('summary', s);
      sum.addEventListener('mouseenter', () => showPreview(s.dataset.img));
      sum.addEventListener('mouseleave', hidePreview);
    });
  }

  /* ---------- accordions ---------- */
  const accordion = (selector) => {
    const items = $$(selector);
    const open = (d) => {
      d.open = true;
      const body = d.lastElementChild;
      if (hasGsap && !reduced) gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.8, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
    };
    const close = (d) => {
      const body = d.lastElementChild;
      if (hasGsap && !reduced) gsap.to(body, { height: 0, opacity: 0, duration: 0.55, ease: 'expo.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      else d.open = false;
    };
    items.forEach((d) => {
      $('summary', d).addEventListener('click', (e) => {
        e.preventDefault();
        const opening = !d.open;
        items.forEach((o) => { if (o !== d && o.open) close(o); });
        opening ? open(d) : close(d);
      });
    });
  };
  accordion('.svc');
  accordion('.qa');

  /* ---------- contact form (AJAX to Formspree) ---------- */
  const form = $('#contact-form');
  const status = $('.form-status', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const services = data.getAll('leistung');
    data.delete('leistung');
    if (services.length) data.append('leistung', services.join(', '));
    status.textContent = 'Wird gesendet …';
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = 'Danke. Ich melde mich innerhalb von 48 Stunden.';
    } catch (err) {
      status.textContent = 'Das hat nicht geklappt. Schreib mir gern direkt an kontakt@fabianvisuals.de';
    }
  });

  /* ---------- cursor ---------- */
  const cursor = $('.cursor');
  const cursorLabel = $('.cursor-label');
  if (finePointer && !reduced) {
    let cx = innerWidth / 2, cy = innerHeight / 2, mx = cx, my = cy;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
    const loop = () => {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      tx += (mx - tx) * 0.1; ty += (my - ty) * 0.1;
      preview.style.transform = `translate3d(${tx + 30}px, ${ty - 150}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => { cursorLabel.textContent = el.dataset.cursor; cursor.classList.add('is-label'); });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-label'));
    });
    $$('a, button, summary, .chips label').forEach((el) => {
      if (el.closest('[data-cursor]')) return;
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
  } else {
    cursor.remove();
  }

  /* ================== GSAP SCENES ================== */
  if (!hasGsap || reduced) {
    $('.loader')?.remove();
    heroRunning = true;
    $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count));
    $$('.pstep').forEach((s) => s.classList.add('is-active'));
    $$('.chapter-media video').forEach(loadVideo);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('is-loading');
  if (lenis) lenis.stop();

  gsap.set('.loader-mark img', { yPercent: 110 });

  /* ---------- preloader ---------- */
  const count = $('.loader-count');
  const counter = { v: 0 };
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to('.loader-mark img', { yPercent: 0, duration: 1.1 }, 0)
    .to(counter, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => (count.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
    .to('.loader-bar i', { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
    .to('.loader-mark img', { yPercent: -110, duration: 0.8, ease: 'expo.in' }, 1.9)
    .fromTo('.loader', { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, 2.3)
    .fromTo('.hero-media', { scale: 1.15 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, 2.4)
    .add(() => { root.classList.remove('is-loading'); if (lenis) lenis.start(); $('.loader').remove(); heroRunning = true; ScrollTrigger.refresh(); }, 3.5);

  /* ---------- hero scroll-out ---------- */
  gsap.to('.hero-media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- word reveals ---------- */
  $$('.reveal-words').forEach((el) => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: 0.15 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true } });
  });
  $$('.split-words').forEach((el) => {
    if (el.closest('.hero')) return;
    const words = splitWords(el);
    gsap.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* ---------- chapters: parallax + text rise ---------- */
  $$('.chapter').forEach((ch) => {
    gsap.fromTo($('.chapter-media', ch), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo($('.chapter-media video', ch), { scale: 1.18 }, { scale: 1.04, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($$('.chapter-body > *', ch), { y: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: ch, start: 'top 45%' } });
  });

  /* ---------- facts / tiles / rows ---------- */
  gsap.from('.facts > div', { y: 30, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.facts', start: 'top 88%' } });
  ScrollTrigger.batch('.tile', {
    start: 'top 92%', once: true,
    onEnter: (batch) => gsap.fromTo(batch, { clipPath: 'inset(0 0 100% 0)', y: 40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.4, stagger: 0.08, ease: 'expo.out', clearProps: 'clipPath,transform' })
  });
  gsap.from('.svc', { y: 40, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.svc-list', start: 'top 85%' } });

  /* ---------- archive horizontal scroll ---------- */
  const track = $('.archive-track');
  const hScroll = gsap.to(track, {
    x: () => -(track.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: {
      trigger: '.archive', pin: '.archive-pin', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth),
      scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (self) => gsap.set('.archive-progress i', { scaleX: self.progress })
    }
  });
  $$('.frame > img, .frame > video').forEach((m) => {
    gsap.fromTo(m, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true } });
  });

  /* ---------- partners ---------- */
  gsap.from('.client-table tbody tr', { opacity: 0, y: 14, duration: 0.9, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: '.client-table', start: 'top 85%' } });
  gsap.from('.logo-cell', { opacity: 0, duration: 1.2, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: '.logo-row', start: 'top 90%' } });
  $$('[data-count]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: Number(el.dataset.count), duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')) });
  });

  /* ---------- process ---------- */
  const pcNow = $('.pc-now');
  $$('.pstep').forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step, start: 'top 60%', end: 'bottom 60%',
      onToggle: (self) => {
        step.classList.toggle('is-active', self.isActive);
        if (!self.isActive) return;
        const n = String(i + 1).padStart(2, '0');
        if (pcNow.textContent !== n) gsap.fromTo(pcNow, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', onStart: () => (pcNow.textContent = n) });
      }
    });
  });

  /* ---------- about ---------- */
  gsap.fromTo('.about-banner img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about-banner', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.about-table > div', { opacity: 0, y: 14, duration: 0.9, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: '.about-table', start: 'top 85%' } });

  /* ---------- faq + contact ---------- */
  gsap.from('.qa', { y: 24, opacity: 0, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: '.faq-list', start: 'top 88%' } });
  gsap.from('.contact-grid > *', { y: 40, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.contact-grid', start: 'top 85%' } });

  /* ---------- footer wordmark ---------- */
  gsap.fromTo('.footer-mark img', { yPercent: 100 }, { yPercent: 0, ease: 'expo.out', duration: 1.8, scrollTrigger: { trigger: '.footer-mark', start: 'top 95%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
