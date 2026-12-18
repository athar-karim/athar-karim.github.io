/* Portfolio analytics. The Google tag (GA4) never loads until the visitor opts in.
   Cookieless GoatCounter and Cloudflare Web Analytics load on the live site only. */
(function () {
  'use strict';
  if (window.top !== window.self || location.protocol !== 'https:' ||
      location.hostname !== 'athar-karim.github.io' || window.akPortfolioAnalytics) return;
  window.akPortfolioAnalytics = true;
  /* Cookieless analytics: no cookies, no consent needed, independent of the GA4 opt-in. */
  (function () {
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
    if (local) return;
    if (!document.querySelector('script[data-goatcounter]') && !window.goatcounter) {
      var gc = document.createElement('script');
      gc.async = true;
      gc.setAttribute('data-goatcounter', 'https://athar-karim.goatcounter.com/count');
      gc.src = 'https://gc.zgo.at/count.js';
      document.head.appendChild(gc);
    }
    if (!document.querySelector('script[data-cf-beacon]')) {
      var cf = document.createElement('script');
      cf.type = 'module';
      cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      cf.setAttribute('data-cf-beacon', '{"token": "5e651b4ad6024350ae4b67f65f9d0e08"}');
      document.head.appendChild(cf);
    }
  }());
  var ID = 'G-CX1H0SPCW2';
  var KEY = 'ak-portfolio-analytics-v1';
  var MODES = { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' };
  var ENABLED = { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' };
  var ROUTES = new Set(["/acquisition-payback/","/attrition-cost/","/benefits-toolkit/","/billing-code-and-uptake-map/","/c-steam-delegation/","/compensation-review/","/decision-split/","/executive-summary/","/forecast-accuracy-scorecard/","/forecasting-engine/","/hisab/","/","/invoice-variance-commentary/","/key-person-capacity/","/managed-services-revenue-check/","/moments/ibex-superhero-appraisal/","/nine-box-talent-grid/","/order-to-billing-check/","/position-priority-score/","/price-increase-impact/","/problem-register/","/recruitment-dashboard/","/revenue-ambition-bridge/","/revenue-flash/","/revenue-ops-case-study/","/task-board/","/workforce-dashboard/","/fpa-revenue-forecasting/","/revenue-operations/","/people-analytics/","/operations-decision-systems/","/kpi-glossary/"]);
  var STORAGE_DAYS = 180;
  var choice = readChoice(), loaded = false, viewed = false;
  var pane, manage, actionAccept, actionDecline;
  function cleanPath(path) {
    if (path.endsWith('/index.html')) path = path.slice(0, -10);
    if (!path.endsWith('/')) path += '/';
    return ROUTES.has(path) ? path : '/404.html';
  }
  function safeReferrer() {
    if (!document.referrer) return '';
    try { var url = new URL(document.referrer); return /^https?:$/.test(url.protocol) ? url.origin + '/' : ''; }
    catch (_) { return ''; }
  }
  function readChoice() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.choice === 'yes' || v.choice === 'no') &&
          Number.isFinite(v.time) && Date.now() - v.time < STORAGE_DAYS * 86400000) return v.choice;
    } catch (_) {}
    return null;
  }
  function send() { window.dataLayer.push(arguments); }
  function activate() {
    if (choice !== 'yes') return;
    window['ga-disable-' + ID] = false;
    if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      send('consent', 'default', MODES);
      send('consent', 'update', ENABLED);
      send('js', new Date());
      var path = cleanPath(location.pathname);
      var pageTitle = path === '/' ? 'Portfolio home' :
        path === '/404.html' ? 'Page not found' : path.slice(1,-1);
      send('config', ID, {
        send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
        page_location:location.origin + path, page_referrer:safeReferrer(), page_title:pageTitle
      });
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.appendChild(tag);
    } else send('consent', 'update', ENABLED);
    if (!viewed) {
      viewed = true;
      send('event', 'page_view', {send_to:ID, page_location:location.origin + cleanPath(location.pathname)});
    }
  }
  function stop() {
    window['ga-disable-' + ID] = true;
    if (loaded) send('consent', 'update', MODES);
    if (!loaded) return;
    ['_ga','_ga_' + ID.slice(2)].forEach(function (name) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure; SameSite=Lax';
    });
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(KEY, JSON.stringify({choice:value, time:Date.now()})); } catch (_) {}
    if (value === 'yes') activate(); else stop();
    render(false);
    manage.focus();
  }
  function button(label, cls, action) {
    var el = document.createElement('button');
    el.type = 'button'; el.className = cls; el.textContent = label;
    el.addEventListener('click', action);
    return el;
  }
  function render(editing) {
    if (!pane) return;
    pane.hidden = !editing && !!choice;
    manage.hidden = !pane.hidden;
    manage.setAttribute('aria-expanded', String(!pane.hidden));
    actionAccept.setAttribute('aria-pressed', String(choice === 'yes'));
    actionDecline.setAttribute('aria-pressed', String(choice === 'no'));
  }
  function mount() {
    var style = document.createElement('style');
    style.textContent = '#ak-analytics-wrap{position:fixed;z-index:2147483000;bottom:max(10px,env(safe-area-inset-bottom));right:max(10px,env(safe-area-inset-right));width:min(354px,calc(100vw - 20px));display:flex;justify-content:flex-end;font:500 13px/1.45 Manrope,system-ui,sans-serif;color:#1e222b;pointer-events:none}#ak-analytics-wrap [hidden]{display:none!important}#ak-analytics-wrap .ak-ap{pointer-events:auto;background:#fff;color:#1e222b;border:1px solid #d9e1e6;border-radius:12px;padding:12px 14px;box-shadow:0 6px 24px #11182726}#ak-analytics-wrap .ak-ap p{margin:4px 0 9px;color:inherit;font:inherit}#ak-analytics-wrap .ak-ab{display:flex;flex-wrap:wrap;gap:7px}#ak-analytics-wrap button{appearance:none;cursor:pointer;border-radius:8px;font:700 12px/1.2 Manrope,system-ui,sans-serif;min-height:34px;padding:6px 10px;background:#fff;border:1px solid #8b9ba4;color:#22303c}#ak-analytics-wrap .ak-am{pointer-events:auto;min-height:28px;font-size:11px;padding:4px 8px}#ak-analytics-wrap button:focus-visible{outline:2px solid #087768;outline-offset:2px}#ak-analytics-wrap button[aria-pressed=true]{border:2px solid #087768;padding:5px 9px}';
    document.head.appendChild(style);
    var wrap = document.createElement('div'); wrap.id = 'ak-analytics-wrap';
    pane = document.createElement('section'); pane.id = 'ak-analytics-preferences'; pane.className = 'ak-ap';
    pane.setAttribute('aria-label','Optional analytics');
    var title = document.createElement('strong'); title.textContent = 'Optional analytics';
    var copy = document.createElement('p');
    copy.textContent = 'With your permission, Google Analytics measures visits and demo clicks. You can change this any time.';
    var actions = document.createElement('div'); actions.className = 'ak-ab';
    actionAccept = button('Allow analytics','ak-allow',function () { save('yes'); });
    actionDecline = button('Decline','ak-decline',function () { save('no'); });
    manage = button('Analytics settings','ak-am',function () { render(true); actionAccept.focus(); });
    manage.setAttribute('aria-controls',pane.id);
    actions.appendChild(actionAccept); actions.appendChild(actionDecline);
    pane.appendChild(title); pane.appendChild(copy); pane.appendChild(actions);
    wrap.appendChild(pane); wrap.appendChild(manage); document.body.appendChild(wrap);
    pane.addEventListener('keydown', function (event) { if (event.key === 'Escape' && choice) { render(false); manage.focus(); } });
    render(false);
  }
  document.addEventListener('click', function (event) {
    if (choice !== 'yes' || !loaded) return;
    var link = event.target && event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var url;
    try { url = new URL(link.href,location.href); } catch (_) { return; }
    var path = cleanPath(url.pathname);
    if (url.origin !== location.origin || path === '/' || path === '/404.html' || path === cleanPath(location.pathname)) return;
    if (path.indexOf('/moments/') === 0) return;
    send('event','portfolio_demo_click',{send_to:ID,demo_path:path});
  }, true);
  window.addEventListener('storage', function (event) {
    if (event.key !== KEY) return;
    choice = readChoice();
    if (choice === 'yes') activate(); else stop();
    render(false);
  });
  if (choice === 'yes') activate(); else stop();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
}());
