/* ============================================================
   Dominant System — Integración de Cal.com (reserva de llamadas)
   Extraído del HTML en línea para poder eliminar 'unsafe-inline'
   de la CSP de script-src (ver _headers).
   - Solo DEFINE la cola de Cal; no descarga nada hasta loadCalEmbeds().
   - loadCalEmbeds() la invoca assets/cookies.js SOLO tras el consentimiento.
   ============================================================ */
(function () {
  'use strict';

  // Bootstrap de Cal: define la cola; no descarga nada hasta Cal("init", ...).
  (function (C, A, L) {
    var p = function (a, ar) { a.q.push(ar); };
    var d = C.document;
    C.Cal = C.Cal || function () {
      var cal = C.Cal; var ar = arguments;
      if (!cal.loaded) {
        cal.ns = {}; cal.q = cal.q || [];
        d.head.appendChild(d.createElement('script')).src = A;
        cal.loaded = true;
      }
      if (ar[0] === L) {
        var api = function () { p(api, arguments); };
        var namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === 'string') {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar);
          p(cal, ['initNamespace', namespace]);
        } else {
          p(cal, ar);
        }
        return;
      }
      p(cal, ar);
    };
  })(window, 'https://app.cal.com/embed/embed.js', 'init');

  // Carga real de los embeds (solo tras consentimiento de cookies).
  window.loadCalEmbeds = function () {
    if (window.__calLoaded) return;
    window.__calLoaded = true;
    document.querySelectorAll('.cal-inline').forEach(function (n) {
      n.setAttribute('data-cal-loaded', '1');
    });

    // Videollamada completa — 30 min
    Cal('init', '30min', { origin: 'https://cal.com' });
    Cal.ns['30min']('inline', {
      elementOrSelector: '#cal-inline-30min',
      config: { layout: 'month_view', theme: 'light' },
      calLink: 'dominant/30min'
    });
    Cal.ns['30min']('ui', {
      cssVarsPerTheme: { light: { 'cal-brand': '#2563eb' } },
      hideEventTypeDetails: false,
      layout: 'month_view'
    });

    // Llamada rápida — 15 min
    Cal('init', '15min', { origin: 'https://cal.com' });
    Cal.ns['15min']('inline', {
      elementOrSelector: '#cal-inline-15min',
      config: { layout: 'month_view', theme: 'light' },
      calLink: 'dominant/15min'
    });
    Cal.ns['15min']('ui', {
      cssVarsPerTheme: { light: { 'cal-brand': '#2563eb' } },
      hideEventTypeDetails: false,
      layout: 'month_view'
    });
  };

  // Pestañas: alternar entre los dos calendarios.
  function initTabs() {
    var tabs = document.querySelectorAll('.reserva-tab');
    var panels = document.querySelectorAll('.reserva-embed');
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-cal-tab');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.getAttribute('data-cal-panel') === key);
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTabs);
  } else {
    initTabs();
  }
})();
