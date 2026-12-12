(function () {
  const AI = (window.RMAI = { sample: null, msgs: [], busy: false, ctl: null });
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const prm = () => (window.dash ? dash.params() : {});
  const PAGE_NAMES = { brief: 'Overview', demand: 'Demand', sourcing: 'Sourcing', pipeline: 'Pipeline', offers: 'Offers', joined: 'Joined', team: 'Team',
    workspace: 'Recruiting workspace', reports: 'Definitions', month: 'Monthly review', week: 'Weekly review', focus: 'Focus', cv: 'Candidate View' };
  (async () => {
    try { AI.sample = await window.claude.use('sample'); } catch (e) { AI.sample = null; }
    if (!AI.sample) return;
    document.querySelectorAll('#dash-root [data-ask]').forEach((b) => { b.hidden = false; b.title = 'Ask about what this page shows'; });
  })();
  function pageText() {
    const p = prm(); const pg = p.pg || 'brief';
    const sec = document.getElementById('pg-' + pg);
    const bar = [...document.querySelectorAll('#dash-root .rm-bar .rm-ddb, #dash-root .rm-bar [aria-pressed="true"]')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    let txt = sec ? sec.innerText : document.getElementById('dash-root').innerText;
    txt = txt.replace(/\n{3,}/g, '\n\n');
    if (txt.length > 24000) txt = txt.slice(0, 24000) + '\n[…page text cut short]';
    const asof = (document.querySelector('#dash-root [data-draw="asof"]') || {}).innerText || '';
    return { pg, name: PAGE_NAMES[pg] || pg, bar: [...new Set(bar)].join(' · '), asof, txt };
  }
  function buildPanel() {
    if (AI.root) return AI.root;
    const host = document.querySelector('#dash-root .rm') || document.getElementById('dash-root');
    const r = el('aside', 'rmai'); r.hidden = true; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Ask about this page');
    const head = el('div', 'rmai-head');
    const ttl = el('div', 'rmai-ttl'); ttl.append(el('b', '', 'Ask about this page'), el('span', 'rmai-sub', ''));
    const close = el('button', 'rmai-x', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close'); close.onclick = () => AI.close();
    head.append(ttl, close);
    const log = el('div', 'rmai-log'); log.setAttribute('aria-live', 'polite');
    const hint = el('p', 'rmai-hint', 'Ask about anything on the page you have open: a number, a trend, who or what is behind it. Answers use the figures on screen.');
    const chips = el('div', 'rmai-chips');
    const form = el('form', 'rmai-form');
    const ta = el('textarea', 'rmai-in'); ta.id = 'rmai-in'; ta.rows = 2; ta.placeholder = 'Type a question'; ta.setAttribute('aria-label', 'Your question');
    const go = el('button', 'rmai-go', 'Ask'); go.type = 'submit';
    const stop = el('button', 'rmai-stop', 'Stop'); stop.type = 'button'; stop.hidden = true; stop.onclick = () => { if (AI.ctl) AI.ctl.abort(); };
    const clear = el('button', 'rmai-clear', 'New chat'); clear.type = 'button'; clear.onclick = () => { AI.msgs = []; log.replaceChildren(hint); };
    const acts = el('div', 'rmai-acts'); acts.append(clear, stop, go);
    form.append(ta, acts);
    form.addEventListener('submit', (ev) => { ev.preventDefault(); const q = ta.value.trim(); if (q && !AI.busy) { ta.value = ''; ask(q); } });
    ta.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); } });
    log.append(hint);
    r.append(head, chips, log, form);
    r.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') AI.close(); });
    host.append(r);
    Object.assign(AI, { root: r, log, ta, go, stop, chips, sub: ttl.querySelector('.rmai-sub') });
    return r;
  }
  function suggestions(ctx, rowText) {
    if (rowText) return ['Explain this number', 'Who or what is behind it?', 'Is this good or bad, and why?'];
    const s = { brief: ['What should I worry about first?', 'Summarise this period in three lines'], offers: ['Which offers are at risk?', 'How does acceptance compare with last year?'],
      pipeline: ['Where are candidates getting stuck?'], demand: ['Which positions have waited longest?'], team: ['Who is carrying the most load?'], cv: ['Summarise this candidate', 'What are the risks with this candidate?'] }[ctx.pg];
    return s || ['Summarise this page', 'What stands out here?'];
  }
  AI.open = (btn) => {
    if (!AI.sample) return;
    const r = buildPanel(); const ctx = pageText();
    AI.sub.textContent = ' · ' + ctx.name;
    const row = btn && btn.dataset.ask === 'row' ? btn.closest('.rm-qrow') : null;
    AI.rowText = row ? row.innerText.replace(/\s+/g, ' ').trim().slice(0, 600) : '';
    AI.chips.replaceChildren(...suggestions(ctx, AI.rowText).map((q) => { const b = el('button', 'rmai-chip', q); b.type = 'button'; b.onclick = () => { if (!AI.busy) ask(q); }; return b; }));
    r.hidden = false; setTimeout(() => AI.ta.focus(), 30);
  };
  AI.close = () => { if (AI.root) AI.root.hidden = true; };
  function bubble(role, text) {
    const b = el('div', 'rmai-msg rmai-' + role); render(b, text); AI.log.append(b); AI.log.scrollTop = AI.log.scrollHeight; return b;
  }
  function render(b, text) {
    b.replaceChildren();
    let ul = null;
    String(text || '').split('\n').forEach((line) => {
      const t = line.trim();
      if (!t) { ul = null; return; }
      const m = t.match(/^[-*•]\s+(.*)$/);
      const host = m ? (ul || (ul = b.appendChild(el('ul')))) : b;
      if (!m) ul = null;
      const p = el(m ? 'li' : 'p');
      (m ? m[1] : t).split(/(\*\*[^*]+\*\*)/).forEach((part) => { if (/^\*\*[^*]+\*\*$/.test(part)) p.append(el('b', '', part.slice(2, -2))); else if (part) p.append(document.createTextNode(part)); });
      host.append(p);
    });
  }
  async function ask(q) {
    const ctx = pageText();
    if (AI.log.querySelector('.rmai-hint')) AI.log.replaceChildren();
    bubble('user', q);
    const p = prm();
    const head = [
      'You answer questions from a recruiting team about their Recruitment Dashboard.',
      'Use only the figures and names in the PAGE TEXT below (what the reader sees right now). If the answer is not there, say so in one line and say which page or filter of the dashboard would show it.',
      'Be brief: at most about 150 words, plain English, no tables. Lead with the answer. Quote numbers exactly as the page shows them. Never invent people, dates or figures.',
      '',
      'PAGE: ' + ctx.name + (ctx.asof ? ' (' + ctx.asof.trim() + ')' : ''),
      'FILTERS: ' + (ctx.bar || 'defaults') + ' [period=' + (p.p || '') + (p.d ? ', departments=' + p.d : '') + (p.r ? ', recruiters=' + p.r : '') + ']',
      AI.rowText ? 'THE READER ASKED ABOUT THIS LINE: ' + AI.rowText : '',
      '',
      'PAGE TEXT:', ctx.txt,
    ].filter((x) => x !== '').join('\n');
    const msgs = AI.msgs.slice(-8);
    msgs.push({ role: 'user', content: head + '\n\nQUESTION: ' + q });
    const out = bubble('assistant', 'Thinking…'); out.classList.add('rmai-wait');
    AI.busy = true; AI.go.disabled = true; AI.stop.hidden = false; AI.ctl = new AbortController();
    try {
      const r = await AI.sample(msgs, { modelTier: 'default', cache: false, signal: AI.ctl.signal, onText: ({ text }) => { out.classList.remove('rmai-wait'); render(out, text); AI.log.scrollTop = AI.log.scrollHeight; } });
      render(out, r.text || '(no answer)'); out.classList.remove('rmai-wait');
      AI.msgs.push({ role: 'user', content: 'QUESTION: ' + q + ' (page: ' + ctx.name + ')' }, { role: 'assistant', content: r.text || '' });
    } catch (e) {
      out.classList.remove('rmai-wait');
      const c = e && e.code;
      const msg = c === 'not_granted' ? 'The AI assistant isn\'t allowed on this page for you. Allow it when the page asks, or ask an editor.'
        : c === 'rate_limited' ? 'The AI assistant is busy. Try again in a minute.'
        : (e && e.name === 'AbortError') || c === 'aborted' || c === 'cancelled' ?(e && e.text ? e.text + '\n\n(stopped)' : 'Stopped.')
        : 'The AI assistant couldn\'t answer just now' + (e && e.message ? ' (' + e.message + ')' : '') + '. Try again.';
      render(out, (e && e.text && c !== 'aborted' && c !== 'cancelled' ? e.text + '\n\n' : '') + msg); out.classList.add('rmai-err');
    } finally { AI.busy = false; AI.go.disabled = false; AI.stop.hidden = true; AI.ctl = null; AI.rowText = ''; }
  }
})();
