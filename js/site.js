/* Fabian Visuals — motion layer (GSAP + ScrollTrigger + Lenis) */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const root = document.documentElement;

  /* ---------- text splitting (keeps inline children like the red dot) ---------- */
  function splitChars(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((ch) => {
            const s = document.createElement('span');
            s.className = 'char';
            s.textContent = ch === ' ' ? ' ' : ch;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('red-dot')) {
          walk(n);
        }
      });
    };
    walk(el);
    return $$('.char, .red-dot', el);
  }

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
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
    return $$('.word', el);
  }

  /* ---------- clock ---------- */
  const clock = $('[data-clock]');
  if (clock) {
    const tick = () => {
      clock.textContent = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date());
    };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- mobile menu ---------- */
  const burger = $('.nav-burger');
  const menu = $('#menu');
  const nav = $('#nav');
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

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduced && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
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
      if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -10, duration: 1.6 });
      else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });
  $('.to-top').addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0 })));

  /* ---------- nav hide/show ---------- */
  let lastY = 0;
  const onScrollNav = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !menu.classList.contains('is-open'));
    lastY = y;
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- works: filter + view ---------- */
  const works = $('.works');
  const tiles = $$('.tile', works);
  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    const show = tiles.filter((t) => f === 'all' || t.dataset.cat === f);
    if (hasGsap && !reduced) {
      gsap.to(tiles, { opacity: 0, y: 20, duration: 0.25, ease: 'power2.in', onComplete: () => {
        tiles.forEach((t) => t.classList.toggle('is-hidden', !show.includes(t)));
        gsap.fromTo(show, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
      } });
    } else {
      tiles.forEach((t) => t.classList.toggle('is-hidden', !show.includes(t)));
    }
  }));
  $$('[data-view]').forEach((btn) => btn.addEventListener('click', () => {
    if (!btn.matches('button')) return;
    $$('button[data-view]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const swap = () => { works.dataset.view = btn.dataset.view; if (hasGsap) ScrollTrigger.refresh(); };
    if (hasGsap && !reduced) {
      gsap.to(works, { opacity: 0, duration: 0.25, onComplete: () => { swap(); gsap.fromTo(works, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }); } });
    } else swap();
  }));
  // video tiles play on hover
  tiles.forEach((t) => {
    const v = $('video', t);
    if (!v) return;
    if (finePointer) {
      t.addEventListener('mouseenter', () => v.play().catch(() => {}));
      t.addEventListener('mouseleave', () => v.pause());
    } else {
      v.autoplay = true; v.play().catch(() => {});
    }
  });

  /* ---------- hover preview (list view + services) ---------- */
  const preview = $('.hover-preview');
  const previewImg = $('img', preview);
  let px = 0, py = 0, tx = 0, ty = 0;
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

  /* ---------- services/faq accordion (one open, animated) ---------- */
  const accordion = (selector) => {
    const items = $$(selector);
    items.forEach((d) => {
      const sum = $('summary', d);
      sum.addEventListener('click', (e) => {
        e.preventDefault();
        const opening = !d.open;
        items.forEach((o) => { if (o !== d && o.open) close(o); });
        opening ? open(d) : close(d);
      });
    });
    function open(d) {
      d.open = true;
      const body = d.lastElementChild;
      if (hasGsap && !reduced) gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.7, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
    }
    function close(d) {
      const body = d.lastElementChild;
      if (hasGsap && !reduced) gsap.to(body, { height: 0, opacity: 0, duration: 0.5, ease: 'expo.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      else d.open = false;
    }
  };
  accordion('.svc');
  accordion('.qa');

  /* ---------- reel sound ---------- */
  const reelVideo = $('.reel-video');
  const soundBtn = $('.reel-sound');
  soundBtn.addEventListener('click', () => {
    reelVideo.muted = !reelVideo.muted;
    soundBtn.setAttribute('aria-pressed', String(!reelVideo.muted));
    soundBtn.textContent = reelVideo.muted ? 'Sound aus' : 'Sound an';
  });
  $('.reel-frame').addEventListener('click', () => soundBtn.click());

  /* ---------- reel playlist ---------- */
  const playlist = (reelVideo.dataset.playlist || '').split(';').filter(Boolean).map((e) => { const [src, title] = e.split('|'); return { src, title }; });
  const reelTitle = $('.reel-title'), reelCount = $('.reel-time');
  let reelIdx = 0;
  if (playlist.length > 1) {
    reelVideo.addEventListener('ended', () => {
      reelIdx = (reelIdx + 1) % playlist.length;
      reelVideo.src = playlist[reelIdx].src;
      reelVideo.play().catch(() => {});
      reelTitle.textContent = playlist[reelIdx].title;
      reelCount.textContent = String(reelIdx + 1).padStart(2, '0') + ' / ' + String(playlist.length).padStart(2, '0');
    });
  } else {
    reelVideo.loop = true;
  }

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
      status.textContent = '● Danke! Ich melde mich innerhalb von 48 Stunden.';
    } catch (err) {
      status.textContent = 'Das hat nicht geklappt. Schreib mir gern direkt an kontakt@fabianvisuals.de';
    }
  });

  /* ---------- 3D ring carousel ---------- */
  const ring = $('[data-ring]');
  const cards = $$('.ring-card', ring);
  let ringX = 0, ringVel = 0, dragging = false, dragStartX = 0, dragLast = 0;
  const ringDrift = reduced ? 0 : -0.35;
  function layoutRing() {
    const W = ring.clientWidth;
    const cw = cards[0].offsetWidth;
    const step = cw * 1.08;
    const total = step * cards.length;
    const half = W / 2;
    cards.forEach((c, i) => {
      let x = ((i * step + ringX) % total + total) % total;
      if (x > total / 2) x -= total;
      const n = Math.max(-1.4, Math.min(1.4, x / half));
      const rot = -n * 32;
      const z = Math.abs(n) * Math.abs(n) * 120;
      const scale = 1 + Math.abs(n) * 0.08;
      c.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, ${z}px) rotateY(${rot}deg) scale(${scale})`;
      c.style.opacity = Math.abs(n) > 1.25 ? 0 : 1;
      c.style.zIndex = String(100 - Math.round(Math.abs(n) * 50));
    });
  }
  ring.addEventListener('pointerdown', (e) => { dragging = true; dragStartX = dragLast = e.clientX; ring.classList.add('is-drag'); ring.setPointerCapture(e.pointerId); });
  ring.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - dragLast; dragLast = e.clientX; ringX += dx; ringVel = dx; });
  const endDrag = () => { dragging = false; ring.classList.remove('is-drag'); };
  ring.addEventListener('pointerup', endDrag);
  ring.addEventListener('pointercancel', endDrag);
  let scrollBoost = 0;
  function ringLoop() {
    if (!dragging) { ringVel *= 0.94; ringX += ringVel + ringDrift + scrollBoost; scrollBoost *= 0.9; }
    layoutRing();
    requestAnimationFrame(ringLoop);
  }
  layoutRing();
  if (!reduced) requestAnimationFrame(ringLoop);
  window.addEventListener('resize', layoutRing);

  /* ---------- cursor + magnetic ---------- */
  const cursor = $('.cursor');
  const cursorLabel = $('.cursor-label');
  if (finePointer && !reduced) {
    let cx = innerWidth / 2, cy = innerHeight / 2, mx = cx, my = cy;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
    const loop = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      tx += (mx - tx) * 0.12; ty += (my - ty) * 0.12;
      const rot = Math.max(-12, Math.min(12, (mx - tx) * 0.15));
      preview.style.transform = `translate3d(${tx + 24}px, ${ty - 160}px, 0) rotate(${rot}deg) ${preview.classList.contains('is-on') ? 'scale(1)' : 'scale(.6)'}`;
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
    $$('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.3;
        const y = (e.clientY - r.top - r.height / 2) * 0.4;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
        el.style.transform = '';
        setTimeout(() => (el.style.transition = ''), 600);
      });
    });
  } else {
    cursor.remove();
  }

  /* ================== GSAP SCENES ================== */
  if (!hasGsap || reduced) {
    $('.loader')?.remove();
    $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || '')));
    $$('.pstep').forEach((s) => s.classList.add('is-active'));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('is-loading');
  if (lenis) lenis.stop();

  const heroChars = $$('.hero-title .split-chars').flatMap(splitChars);
  gsap.set(heroChars, { yPercent: 110 });
  gsap.set('.hero-row > *, .hero-side > *', { opacity: 0, y: 20 });
  const ringTrack = $('.ring-track');
  gsap.set(ringTrack, { opacity: 0 });
  gsap.set('.loader-mark img', { y: 0, yPercent: 110 });

  /* ---------- preloader ---------- */
  const count = $('.loader-count');
  const counter = { v: 0 };
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.loader-mark img', { yPercent: 0, duration: 1.1 }, 0)
    .to(counter, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => (count.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
    .to('.loader-bar i', { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
    .to('.loader-mark img', { yPercent: -110, duration: 0.8, ease: 'expo.in' }, 1.9)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 2.3)
    .add(() => { root.classList.remove('is-loading'); if (lenis) lenis.start(); $('.loader').remove(); ScrollTrigger.refresh(); }, 3.4)
    .to(heroChars, { yPercent: 0, duration: 1.4, stagger: 0.035 }, 2.8)
    .to(ringTrack, { opacity: 1, duration: 1.2 }, 2.6)
    .add(() => { ringVel = -38; }, 2.6)
    .fromTo(ringTrack, { scale: 0.7, rotateX: 25 }, { scale: 1, rotateX: 0, duration: 2, ease: 'expo.out' }, 2.6)
    .to('.hero-row > *, .hero-side > *', { opacity: 1, y: 0, duration: 1, stagger: 0.06 }, 3.1);
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });

  /* ---------- hero parallax on scroll ---------- */
  gsap.to('.hero-title', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to(ring, { yPercent: -18, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  ScrollTrigger.create({ onUpdate: (self) => { scrollBoost = self.getVelocity() / -400; } });

  /* ---------- ticker (scroll-velocity reactive) ---------- */
  const ticker = $('.ticker-track');
  const tickLoop = gsap.to(ticker, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.ticker', start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = self.getVelocity();
      gsap.to(tickLoop, { timeScale: (v < 0 ? -1 : 1) * Math.min(6, 1 + Math.abs(v) / 300), duration: 0.2, overwrite: true });
      gsap.to(tickLoop, { timeScale: v < 0 ? -1 : 1, duration: 1.2, delay: 0.2 });
    }
  });

  /* ---------- showreel expand ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: 0.8,
      onUpdate: (s) => $('.reel').classList.toggle('is-open', s.progress > 0.85) }
  })
    .fromTo('.reel-frame', { clipPath: 'inset(30% 34% 30% 34% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut' }, 0)
    .fromTo('.reel-video', { scale: 1.25 }, { scale: 1, ease: 'power2.inOut' }, 0)
    .to('.reel-word--l', { xPercent: -80, opacity: 0, ease: 'power2.in' }, 0)
    .to('.reel-word--r', { xPercent: 80, opacity: 0, ease: 'power2.in' }, 0);

  /* ---------- word reveals ---------- */
  $$('.reveal-words').forEach((el) => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: true } });
  });

  /* ---------- big title char reveals ---------- */
  $$('.split-chars').forEach((el) => {
    if (el.closest('.hero')) return;
    const chars = splitChars(el);
    gsap.fromTo(chars, { yPercent: 110, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: 0.04,
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- hero lede line fade ---------- */
  /* (handled by intro timeline) */

  /* ---------- counters ---------- */
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => (el.textContent = Math.round(o.v) + suffix) });
  });

  /* ---------- tiles stagger in with clip reveal ---------- */
  ScrollTrigger.batch('.tile', {
    start: 'top 92%',
    onEnter: (batch) => gsap.fromTo(batch, { clipPath: 'inset(100% 0 0 0)', y: 60 }, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out', clearProps: 'clipPath' }),
    once: true
  });

  /* ---------- service rows slide in ---------- */
  gsap.from('.svc', { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.svc-list', start: 'top 85%' } });

  /* ---------- archive horizontal scroll ---------- */
  const track = $('.archive-track');
  const frameImgs = $$('.frame img, .frame video');
  const skewTo = gsap.quickTo(frameImgs, 'skewX', { duration: 0.5, ease: 'power3' });
  const hScroll = gsap.to(track, {
    x: () => -(track.scrollWidth - innerWidth),
    ease: 'none',
    scrollTrigger: {
      trigger: '.archive', pin: '.archive-pin', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth),
      scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (self) => {
        skewTo(Math.max(-8, Math.min(8, self.getVelocity() / -300)));
        gsap.set('.archive-progress i', { scaleX: self.progress });
      }
    }
  });
  frameImgs.forEach((img) => {
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true } });
  });

  /* ---------- partners ---------- */
  gsap.from('.partner', { opacity: 0, scale: 0.92, duration: 1, stagger: { each: 0.07, grid: 'auto', from: 'start' }, ease: 'expo.out', scrollTrigger: { trigger: '.partner-grid', start: 'top 85%' } });

  /* ---------- process steps ---------- */
  const pcNow = $('.pc-now');
  $$('.pstep').forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step, start: 'top 60%', end: 'bottom 60%',
      onToggle: (self) => {
        step.classList.toggle('is-active', self.isActive);
        if (self.isActive) {
          const n = String(i + 1).padStart(2, '0');
          if (pcNow.textContent !== n) gsap.fromTo(pcNow, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', onStart: () => (pcNow.textContent = n) });
        }
      }
    });
  });

  /* ---------- about spread ---------- */
  gsap.fromTo('.spread', { clipPath: 'inset(8% 8% 8% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'top 20%', scrub: true } });
  gsap.fromTo('.spread-big img', { scale: 1.3, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.spread-small img', { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- faq + contact fade ---------- */
  gsap.from('.qa', { y: 30, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.faq-list', start: 'top 88%' } });
  gsap.from('.contact-grid > *', { y: 50, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.contact-grid', start: 'top 85%' } });

  /* ---------- footer wordmark rise ---------- */
  gsap.fromTo('.footer-mark img', { yPercent: 100 }, { yPercent: 0, ease: 'expo.out', duration: 1.6, scrollTrigger: { trigger: '.footer-mark', start: 'top 95%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
