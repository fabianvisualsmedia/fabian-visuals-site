/* Terminbuchung: öffnet Cal.com als Pop-up über der Seite.
   Das Cal.com-Script wird erst beim ersten Klick geladen (Datenschutz + Ladezeit).
   Ohne JS öffnet der Link einfach die Cal.com-Seite in einem neuen Tab. */
(function () {
  'use strict';
  var ready = false;

  function load() {
    if (ready) return;
    ready = true;
    /* offizielles Embed-Snippet von Cal.com */
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); }
          else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, 'https://app.cal.com/embed/embed.js', 'init');
    window.Cal('init', { origin: 'https://app.cal.com' });
    window.Cal('ui', {
      theme: 'dark',
      cssVarsPerTheme: { dark: { 'cal-brand': '#ffffff', 'cal-brand-emphasis': '#ff2a1f', 'cal-brand-text': '#0b0b0b' } },
      hideEventTypeDetails: false,
      layout: 'month_view'
    });
    /* Lenis (Smooth-Scroll) soll das Scrollen im Pop-up nicht abfangen */
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 1 && /^CAL-/.test(n.nodeName)) n.setAttribute('data-lenis-prevent', '');
        });
      });
    }).observe(document.body, { childList: true });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-cal]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var link = a.getAttribute('href').replace(/^https:\/\/cal\.com\//, '');
    e.preventDefault();
    load();
    window.Cal('modal', { calLink: link, config: { layout: 'month_view', theme: 'dark' } });
  });
})();
