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
      if (lenis) { lenis.start(); lenis.scrollTo(target, { duration: 1.6 }); }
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
  /* ---------- project bundles: one card per client, clips cycle inside ---------- */
  const SLIDE_MS = 2800;
  const loadSlide = (el) => {
    if (!el.dataset.src || el.getAttribute('src')) return;
    el.src = el.dataset.src;
    if (el.tagName === 'VIDEO') el.load();
  };
  const bundles = tiles.filter((t) => t.classList.contains('bundle')).map((t) => {
    const media = $('.tile-media', t), frame = $('.tile-frame', t);
    const slides = $$('.slide', frame), bars = $$('.bc-bars i', frame);
    const count = $('.bc-count', frame), label = $('.bc-label', frame);
    const total = String(slides.length).padStart(2, '0');
    const st = { t, media, frame, slides, bars, idx: 0, timer: null, open: false, closeT: null };
    const playSlide = (el) => { if (el.tagName === 'VIDEO') { el.currentTime = 0; play(el); } };
    const fit = () => {
      if (!st.open) return;
      const r = parseFloat(slides[st.idx].dataset.ratio) || 16 / 9;
      const w0 = media.offsetWidth, h0 = media.offsetHeight;
      const area = w0 * h0 * 1.35;
      const box = works.getBoundingClientRect(), mr = media.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(works).paddingLeft) || 0;
      let w = Math.min(Math.sqrt(area * r), box.width - pad * 2); const h = w / r;
      const minL = box.left + pad - mr.left, maxL = box.right - pad - mr.left - w;
      const left = Math.max(minL, Math.min(maxL, (w0 - w) / 2));
      Object.assign(frame.style, { left: `${left}px`, top: `${(h0 - h) / 2}px`, width: `${w}px`, height: `${h}px` });
    };
    const paintBars = () => bars.forEach((b, k) => {
      b.classList.remove('is-run');
      b.classList.toggle('is-done', k < st.idx);
      if (k === st.idx && slides.length > 1) { void b.offsetWidth; b.classList.add('is-run'); }
    });
    const show = (i) => {
      const prev = slides[st.idx];
      st.idx = (i + slides.length) % slides.length;
      const el = slides[st.idx];
      loadSlide(el);
      slides.forEach((s) => s.classList.toggle('is-active', s === el));
      playSlide(el);
      if (prev !== el && prev.tagName === 'VIDEO') setTimeout(() => { if (!prev.classList.contains('is-active')) prev.pause(); }, 700);
      count.textContent = `${String(st.idx + 1).padStart(2, '0')} / ${total}`;
      label.textContent = el.dataset.label || '';
      paintBars(); fit();
      loadSlide(slides[(st.idx + 1) % slides.length]);
    };
    st.start = () => {
      clearInterval(st.timer);
      playSlide(slides[st.idx]); paintBars();
      loadSlide(slides[(st.idx + 1) % slides.length]);
      if (slides.length > 1) st.timer = setInterval(() => show(st.idx + 1), SLIDE_MS);
    };
    st.stop = () => { clearInterval(st.timer); st.timer = null; slides.forEach((s) => { if (s.tagName === 'VIDEO') s.pause(); }); bars.forEach((b) => b.classList.remove('is-run')); };
    st.reset = () => { frame.style.left = frame.style.top = '0px'; frame.style.width = frame.style.height = '100%'; };
    t.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      window.location.href = `/${t.id}`;
    });
    if (finePointer) {
      t.addEventListener('mouseenter', () => {
        if (works.dataset.view === 'list') return;
        clearTimeout(st.closeT); st.open = true; t.classList.add('is-open'); fit(); st.start();
      });
      t.addEventListener('mouseleave', () => {
        st.open = false; st.stop(); st.reset();
        clearTimeout(st.closeT); st.closeT = setTimeout(() => t.classList.remove('is-open'), 750);
      });
    }
    return st;
  });
  if (!finePointer) {
    const bio = new IntersectionObserver((ents) => ents.forEach((en) => {
      const st = bundles.find((b) => b.t === en.target);
      if (st) (en.isIntersecting ? st.start : st.stop)();
    }), { threshold: 0.35 });
    bundles.forEach((st) => bio.observe(st.t));
  }

  /* partner logos jump to their project bundle */
  $$('[data-bundle-link]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.getElementById(`projekt-${a.dataset.bundleLink}`);
    if (!target) return;
    e.preventDefault();
    $$('[data-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
    tiles.forEach((t) => { t.classList.remove('is-hidden'); t.style.opacity = ''; });
    const go = () => { target.classList.remove('is-flash'); void target.offsetWidth; target.classList.add('is-flash'); };
    if (lenis) { lenis.scrollTo(target, { offset: -120, duration: 1.6, onComplete: go }); } else { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(go, 900); }
  }));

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
    const DUR = 0.6, EASE = 'power3.inOut';
    const open = (d) => {
      d.open = true;
      const body = d.lastElementChild;
      if (hasGsap && !reduced) {
        gsap.killTweensOf(body);
        const pb = getComputedStyle(body).paddingBottom;
        gsap.fromTo(body, { height: 0, opacity: 0, paddingBottom: 0 }, { height: 'auto', opacity: 1, paddingBottom: pb, duration: DUR, ease: EASE, clearProps: 'height,paddingBottom', onComplete: () => ScrollTrigger.refresh() });
      }
    };
    const close = (d) => {
      const body = d.lastElementChild;
      if (hasGsap && !reduced) {
        gsap.killTweensOf(body);
        gsap.to(body, { height: 0, opacity: 0, paddingBottom: 0, duration: DUR, ease: EASE, onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else d.open = false;
    };
    items.forEach((d) => {
      $('summary', d).addEventListener('click', (e) => {
        e.preventDefault();
        const opening = !d.open;
        const sum = e.currentTarget;
        const above = items.some((o) => o !== d && o.open && (o.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING));
        items.forEach((o) => { if (o !== d && o.open) close(o); });
        opening ? open(d) : close(d);
        // keep the tapped row in place while an item above it collapses
        if (above && hasGsap && !reduced) {
          let last = sum.getBoundingClientRect().top;
          const keep = () => {
            const now = sum.getBoundingClientRect().top, dy = now - last;
            if (Math.abs(dy) > 0.5) { lenis ? lenis.scrollTo(lenis.scroll + dy, { immediate: true, force: true }) : window.scrollBy(0, dy); }
            last = sum.getBoundingClientRect().top;
          };
          gsap.ticker.add(keep);
          gsap.delayedCall(DUR + 0.05, () => gsap.ticker.remove(keep));
        }
      });
    });
  };
  accordion('.svc');
  accordion('.qa');

  /* ---------- contact form (eigenes Backend /api/anfrage, Formspree als Notfall-Ersatz) ---------- */
  const form = $('#contact-form');
  const status = $('.form-status', form);
  const FAIL = 'Das hat nicht geklappt. Schreib mir gern direkt an kontakt@fabianvisuals.de';

  /* Spamschutz (Cloudflare Turnstile, unsichtbar): lädt erst, wenn jemand das Formular benutzt */
  let tsId = null, tsLoading = null;
  const tsLoad = () => {
    if (tsLoading || !form.dataset.tsSitekey) return tsLoading;
    tsLoading = new Promise((resolve) => {
      window.fvTsReady = () => {
        try { tsId = window.turnstile.render($('.ts-box', form), { sitekey: form.dataset.tsSitekey, appearance: 'interaction-only', size: 'flexible' }); } catch (err) {}
        resolve();
      };
      const sc = document.createElement('script');
      sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=fvTsReady';
      sc.async = true; sc.onerror = () => resolve();
      document.head.appendChild(sc);
    });
    return tsLoading;
  };
  const tsToken = async () => {
    await Promise.race([tsLoad(), new Promise((r) => setTimeout(r, 4000))]);
    for (let i = 0; i < 40; i++) {  // max. ~6 s auf das Token warten
      const t = window.turnstile && tsId !== null ? window.turnstile.getResponse(tsId) : '';
      if (t) return t;
      if (!window.turnstile) break;
      await new Promise((r) => setTimeout(r, 150));
    }
    return '';
  };
  form.addEventListener('focusin', tsLoad, { once: true });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = 'Wird gesendet …';
    const token = await tsToken();
    const data = new FormData(form);
    data.delete('cf-turnstile-response');
    if (token) data.append('cf-turnstile-response', token);
    data.append('page', location.href);
    let res = null;
    try { res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } }); } catch (err) { res = null; }
    if (res && res.status === 400) {
      status.textContent = 'Bitte Name, E-Mail und Nachricht prüfen.';
      if (window.turnstile && tsId !== null) window.turnstile.reset(tsId);
      return;
    }
    let confirm = false;
    if (res && res.ok) confirm = !!(await res.clone().json().catch(() => ({}))).confirm;
    if (!res || !res.ok) {
      // Notfall: Formspree
      try {
        const fb = new FormData(form);
        const services = fb.getAll('leistung'); fb.delete('leistung');
        if (services.length) fb.append('leistung', services.join(', '));
        fb.delete('website'); fb.delete('cf-turnstile-response');
        res = await fetch(form.dataset.fallback, { method: 'POST', body: fb, headers: { Accept: 'application/json' } });
      } catch (err) { res = null; }
    }
    if (res && res.ok) {
      form.reset();
      if (window.turnstile && tsId !== null) window.turnstile.reset(tsId);
      status.textContent = confirm ? 'Danke! Du bekommst gleich eine Bestätigung per Mail. Ich melde mich innerhalb von 48 Stunden.' : 'Danke. Ich melde mich innerhalb von 48 Stunden.';
    } else {
      status.textContent = FAIL;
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
  /* Rückkehr von einer Kundenseite (index.html#projekt-x): kein Preloader, direkt zur Karte */
  const deep = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (deep) {
    $('.loader').remove(); heroRunning = true;
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
      if (lenis) lenis.scrollTo(deep, { immediate: true, offset: -110, force: true }); else deep.scrollIntoView();
      if (deep.classList.contains('bundle')) { deep.classList.remove('is-flash'); void deep.offsetWidth; deep.classList.add('is-flash'); }
    });
  } else {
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
  }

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
