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
    '#ak-bar nav a[aria-current]{background:#e3f4f2;color:#07574e;font-weight:700}' +
    '#ak-bar a:focus-visible{outline:2.5px solid #0e9f8a;outline-offset:2px}' +
    '@media (max-width:720px){#ak-bar{gap:10px;padding:0 10px}#ak-bar .ak-wide{display:none}#ak-bar .ak-me img{display:none}}' +
    '@media (max-width:880px){#ak-bar .ak-wide{display:none}}@media (max-width:520px){#ak-bar .ak-mid{display:none}}@media (max-width:420px){#ak-bar .ak-back .ak-word{display:none}}' +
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
      '<a class="ak-mid"' + (/\/methods\//.test(location.pathname) ? ' aria-current="page"' : '') + ' href="' + root + 'methods/">Methods</a>' +
      '<a class="ak-wide" href="' + root + '#systems">Systems</a>' +
      '<a class="ak-wide" href="' + root + '#career">Career</a>' +
      '<a class="ak-wide" href="' + root + 'Athar-Karim-CV.pdf">CV</a>' +
      '<a class="ak-wide" href="https://atharinth.com/">Atharinth</a>' +
      '<a class="ak-wide" href="https://www.linkedin.com/in/athar-karim/">LinkedIn</a>' +
      '<a href="https://github.com/athar-karim">GitHub</a>' +
    '</nav>';
  // Keep the reading link in the existing bar so full-screen demos retain their workspace.
  var essays = {
  "forecasting-engine": [
    "https://atharinth.com/articles/tl-0114-forecast-horizon-is-part-of-the-requirement/",
    "A Forecast Horizon Is Part Of The Requirement",
    "Forecast Horizons"
  ],
  "executive-summary": [
    "https://atharinth.com/articles/tl-0041-sending-vs-understanding/",
    "Sending Is Not The Same As Being Understood",
    "Making A Message Clear"
  ],
  "revenue-flash": [
    "https://atharinth.com/articles/tl-0080-when-should-a-dashboard-interrupt-attention/",
    "When Should A Dashboard Interrupt You?",
    "When To Flag A Change"
  ],
  "order-to-billing-check": [
    "https://atharinth.com/articles/tl-0105-polished-dashboard-not-yet-tested-workflow/",
    "A Polished Dashboard Is Not Yet A Tested Workflow",
    "Testing The Workflow"
  ],
  "billing-code-and-uptake-map": [
    "https://atharinth.com/articles/tl-0108-kpis-reward-activity-instead-of-impact/",
    "What Gets Missed When KPIs Reward Activity Instead Of Impact?",
    "What KPIs Miss"
  ],
  "managed-services-revenue-check": [
    "https://atharinth.com/articles/tl-0053-failure-is-collective-solutions-stop-at-80/",
    "Failure Is Collective; Solutions Stop At 80%",
    "Unresolved Exceptions"
  ],
  "forecast-accuracy-scorecard": [
    "https://atharinth.com/articles/tl-0113-backtesting-the-rule-that-picks-a-forecast/",
    "Backtesting The Rule That Picks A Forecast",
    "Forecast Backtesting"
  ],
  "invoice-variance-commentary": [
    "https://atharinth.com/articles/tl-0090-a-good-edit-preserves-what-was-already-right/",
    "A Good Edit Preserves What Was Already Right",
    "Editing Commentary"
  ],
  "revenue-ambition-bridge": [
    "https://atharinth.com/articles/tl-0079-record-why-a-decision-made-sense/",
    "Record Why A Decision Made Sense, Not Just What Was Decided",
    "Recording Assumptions"
  ],
  "price-increase-impact": [
    "https://atharinth.com/articles/tl-0091-high-price-vs-premium-quality/",
    "A High Price Does Not Make A Product Premium",
    "Price And Quality"
  ],
  "acquisition-payback": [
    "https://atharinth.com/articles/tl-0079-record-why-a-decision-made-sense/",
    "Record Why A Decision Made Sense, Not Just What Was Decided",
    "Investment Decisions"
  ],
  "revenue-ops-case-study": [
    "https://atharinth.com/articles/tl-0105-polished-dashboard-not-yet-tested-workflow/",
    "A Polished Dashboard Is Not Yet A Tested Workflow",
    "Testing The Workflow"
  ],
  "compensation-review": [
    "https://atharinth.com/articles/tl-0069-fair-score-vs-fair-competition/",
    "A Fair Score Does Not Guarantee A Fair Race",
    "Fair Comparisons"
  ],
  "recruitment-dashboard": [
    "https://atharinth.com/articles/tl-0009-assessing-ethical-reasoning-in-interviews/",
    "Assessing Ethical Reasoning In Interviews And Teaching It To Juniors",
    "Interview Questions"
  ],
  "benefits-toolkit": [
    "https://atharinth.com/articles/tl-0077-visibility-vs-representativeness/",
    "What You See Most Isn't Always What Happens Most",
    "Visible And Hidden Needs"
  ],
  "attrition-cost": [
    "https://atharinth.com/articles/tl-0083-exit-interview-after-the-tipping-point/",
    "An Exit Interview Tells You What Happened After The Tipping Point",
    "Why People Leave"
  ],
  "workforce-dashboard": [
    "https://atharinth.com/articles/tl-0131-away-status-misses-quiet-work/",
    "An Away Status Can't See Quiet Work",
    "Invisible Work"
  ],
  "position-priority-score": [
    "https://atharinth.com/articles/tl-0087-professional-judgment-one-negative-outweighs-positives/",
    "Professional Judgment: Why One Negative Can Outweigh Several Positives",
    "Weighing Risks"
  ],
  "nine-box-talent-grid": [
    "https://atharinth.com/articles/tl-0069-fair-score-vs-fair-competition/",
    "A Fair Score Does Not Guarantee A Fair Race",
    "Fair Scoring"
  ],
  "problem-register": [
    "https://atharinth.com/articles/tl-0053-failure-is-collective-solutions-stop-at-80/",
    "Failure Is Collective; Solutions Stop At 80%",
    "Unresolved Problems"
  ],
  "c-steam-delegation": [
    "https://atharinth.com/articles/tl-0056-main-quests-side-quests-and-management-layers/",
    "Main Quests, Side Quests And The Layers Between Makers And Executives",
    "Delegation"
  ],
  "key-person-capacity": [
    "https://atharinth.com/articles/tl-0056-main-quests-side-quests-and-management-layers/",
    "Main Quests, Side Quests And The Layers Between Makers And Executives",
    "Management Layers"
  ],
  "decision-split": [
    "https://atharinth.com/articles/tl-0079-record-why-a-decision-made-sense/",
    "Record Why A Decision Made Sense, Not Just What Was Decided",
    "Recording Decisions"
  ],
  "hisab": [
    "https://atharinth.com/articles/tl-0078-powerful-tool-loses-you-before-first-result/",
    "A Powerful Tool Can Lose You Before The First Result",
    "First-Time Use"
  ],
  "task-board": [
    "https://atharinth.com/articles/tl-0108-kpis-reward-activity-instead-of-impact/",
    "What Gets Missed When KPIs Reward Activity Instead Of Impact?",
    "Activity And Impact"
  ]
};
  var essay = essays[location.pathname.split('/').filter(Boolean)[0]];
  if (essay) {
    var reading = document.createElement('a');
    reading.className = 'ak-reading';
    reading.href = essay[0];
    reading.title = essay[1];
    reading.setAttribute('aria-label', 'Read on Atharinth: ' + essay[1]);
    reading.innerHTML = 'Read<span class="ak-topic"> · </span><span class="ak-narrow"> Essay</span>';
    reading.querySelector('.ak-topic').appendChild(document.createTextNode(essay[2]));
    bar.querySelector('nav').insertBefore(reading, bar.querySelector('nav').firstChild);
    style.textContent += '#ak-bar nav .ak-reading{background:#e3f4f2;color:#07574e;font-weight:700}#ak-bar .ak-narrow{display:none}' +
      '@media(max-width:1060px){#ak-bar .ak-topic{display:none}#ak-bar .ak-narrow{display:inline}}' +
      '@media(max-width:960px){#ak-bar .ak-wide{display:none}}@media(max-width:600px){#ak-bar .ak-mid{display:none}}' +
      '@media(max-width:480px){#ak-bar nav .ak-reading{display:none}}' +
      '@media(max-width:360px){#ak-bar nav a{padding-inline:6px}#ak-bar{gap:4px;padding-inline:5px}}';
  }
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
