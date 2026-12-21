/* Site bar: the same top bar on every demo page.
   Load it as the first thing inside <body>: <script src="../site-bar.js"></script>
   It adds a fixed bar (back to the portfolio, name, links) and moves the page's own
   sticky headers down so nothing hides behind it. */
(function () {
  if (window.top !== window.self || document.getElementById('ak-bar')) return; // not inside the Hisab phone frame
  var script = document.currentScript;
  var root = new URL('./', script ? script.src : location.href).href;
  var H = 48;

  var css = '' +
    ':root{--ak-bar:' + H + 'px}' +
    'html{scroll-padding-top:var(--ak-bar)}' +
    '#ak-bar-space{height:var(--ak-bar)}' +
    '#ak-bar{position:fixed;top:0;left:0;right:0;height:var(--ak-bar);z-index:55;box-sizing:border-box;' +
      'display:flex;align-items:center;gap:14px;padding:0 20px;background:#fff;border-bottom:1px solid #e3e5ea;' +
      'font:500 13.5px/1 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;color:#1e222b;-webkit-font-smoothing:antialiased}' +
    '#ak-bar *{box-sizing:border-box}' +
    '#ak-bar a{color:inherit;text-decoration:none}' +
    '#ak-bar .ak-back{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 14px 0 11px;border-radius:9px;' +
      'background:#1e222b;color:#fff;font-weight:700;white-space:nowrap}' +
    '#ak-bar .ak-back:hover{background:#0e9f8a}' +
    '#ak-bar .ak-back svg{width:15px;height:15px;flex:none}' +
    '#ak-bar .ak-me{display:inline-flex;align-items:center;gap:9px;font-weight:800;font-size:15px;letter-spacing:-.02em;white-space:nowrap}' +
    '#ak-bar .ak-me img{width:28px;height:28px;border-radius:8px;display:block}' +
    '#ak-bar nav{margin-left:auto;display:flex;gap:2px}' +
    '#ak-bar nav a{padding:8px 11px;border-radius:8px;font-weight:600;color:#4b5266;white-space:nowrap}' +
    '#ak-bar nav a:hover{background:#eef0f3;color:#1e222b}' +
    '#ak-bar a:focus-visible{outline:2.5px solid #0e9f8a;outline-offset:2px}' +
    '@media (max-width:720px){#ak-bar{gap:10px;padding:0 10px}#ak-bar .ak-wide{display:none}#ak-bar .ak-me img{display:none}}' +
    '@media (max-width:420px){#ak-bar .ak-back .ak-word{display:none}}' +
    '@media print{#ak-bar,#ak-bar-space{display:none}}';

  var style = document.createElement('style');
  style.id = 'ak-bar-style';
  style.textContent = css;
  document.head.appendChild(style);

  var arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var bar = document.createElement('div');
  bar.id = 'ak-bar';
  bar.setAttribute('role', 'banner');
  bar.innerHTML =
    '<a class="ak-back" href="' + root + '">' + arrow + '<span>Back to <span class="ak-word">the </span>portfolio</span></a>' +
    '<a class="ak-me" href="' + root + '"><img src="' + root + 'img/avatar.png" width="28" height="28" alt="">Athar Karim</a>' +
    '<nav aria-label="Site">' +
      '<a class="ak-wide" href="' + root + '#systems">All work</a>' +
      '<a class="ak-wide" href="' + root + 'Athar-Karim-CV.pdf">CV</a>' +
      '<a class="ak-wide" href="https://atharinth.com/">Atharinth</a>' +
      '<a class="ak-wide" href="https://www.linkedin.com/in/athar-karim/">LinkedIn</a>' +
      '<a href="https://github.com/athar-karim">GitHub</a>' +
    '</nav>';
  var space = document.createElement('div');
  space.id = 'ak-bar-space';
  var b = document.body;
  b.insertBefore(space, b.firstChild);
  b.insertBefore(bar, b.firstChild);

  /* Move the page's own sticky (and low fixed) elements down by the bar's height, but only those that
     stick to the window (not ones that stick inside a scrolling panel). */
  function sticksToWindow(el) {
    for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      var o = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(o.overflowY + o.overflowX)) return false;
    }
    return true;
  }
  function stickyRules(list, out) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.cssRules && !r.selectorText) { try { stickyRules(r.cssRules, out); } catch (e) {} continue; }
      if (r.style && /sticky|fixed/.test(r.style.position || '') && r.selectorText) out.push(r);
    }
  }
  var rules = null, seenSheets = -1;
  function adjust() {
    if (!rules || seenSheets !== document.styleSheets.length) {
      seenSheets = document.styleSheets.length;
      rules = [];
      for (var s = 0; s < document.styleSheets.length; s++) {
        var sh = document.styleSheets[s];
        if (sh.ownerNode && sh.ownerNode.id === 'ak-bar-style') continue;
        try { stickyRules(sh.cssRules, rules); } catch (e) {}
      }
    }
    for (var i = 0; i < rules.length; i++) {
      var els;
      try { els = document.querySelectorAll(rules[i].selectorText); } catch (e) { continue; }
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (el.hasAttribute('data-ak-top') || el.closest('#ak-bar')) continue;
        var cs = getComputedStyle(el);
        if ((cs.position !== 'sticky' && cs.position !== 'fixed') || cs.top === 'auto') { el.setAttribute('data-ak-top', 'skip'); continue; }
        /* fixed pop-ups and drawers (z-index 55 and up) sit above the bar; only fixed page furniture below it moves down */
        if (cs.position === 'fixed' && (cs.zIndex === 'auto' || +cs.zIndex >= 55)) { el.setAttribute('data-ak-top', 'skip'); continue; }
        if (cs.position === 'sticky' && !sticksToWindow(el)) { el.setAttribute('data-ak-top', 'inner'); continue; }
        el.setAttribute('data-ak-top', cs.top);
        el.style.setProperty('top', 'calc(' + cs.top + ' + var(--ak-bar))', 'important');
        var h = rules[i].style.height, mh = rules[i].style.maxHeight;
        if (/vh/.test(h)) el.style.setProperty('height', 'calc(' + h + ' - var(--ak-bar))', 'important');
        if (/vh/.test(mh)) el.style.setProperty('max-height', 'calc(' + mh + ' - var(--ak-bar))', 'important');
      }
    }
  }
  var queued = false;
  function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; adjust(); }); }
  document.addEventListener('DOMContentLoaded', function () {
    adjust();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  });
  window.addEventListener('load', queue);
})();

/* Shared optional analytics on the public portfolio shell, not embedded app frames. */
(function () {
  if (window.top !== window.self || location.protocol !== 'https:' ||
      location.hostname !== 'athar-karim.github.io') return;
  var tracker = document.createElement('script');
  tracker.src = '/portfolio-analytics.js';
  tracker.defer = true;
  document.head.appendChild(tracker);
}());
