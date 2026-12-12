(function () {
  const RM = window.RM; if (!RM || !window.dash) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const prm = () => dash.params();
  const CV = { q: '', o: 'open', k: '', dc: '', rc: '', tk: '', sort: 'ld', lim: 100, empty: false, ai: new Map(), aiBusy: new Set(), sample: null };
  const J = (v, d) => { if (v == null || v === '') return d; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return d; } };
  const nf = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));
  const dfmt = (s) => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return s || '—'; const d = new Date(s + 'T00:00:00'); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  (async () => { try { CV.sample = await window.claude.use('sample'); } catch (e) { CV.sample = null; } if (CV.sample) dash.draw('cvprof'); })();
  let META = null, metaSig = '';
  function meta() {
    const g = RM.data('remake_cvmeta'); if (g.status !== 'ok' || !g.data || !g.data[0]) return null;
    const r = g.data[0]; const sig = r.made + '|' + r.n; if (META && metaSig === sig) return META;
    metaSig = sig;
    META = { asof: r.asof, n: +r.n, shards: +r.shards, cols: J(r.cols, []), groups: J(r.groups, []), stages: J(r.stages, []), prob: J(r.prob, {}), hist: J(r.hist_n, {}),
      staleDays: +r.stale_days || 120, open: +r.open, hired: +r.hired, out: +r.out, stale: +r.stale };
    META.ci = new Map(META.cols.map((c, i) => [c, i]));
    return META;
  }
  let IDX = null, idxRef = null;
  function index() {
    const g = RM.data('remake_cvx');
    if (g.status !== 'ok') return { status: g.status };
    if (idxRef !== g.data) {
      idxRef = g.data;
      const rows = g.data.map((x) => ({ ...x, k: +x.k, w: +x.w, pr: +x.pr, s: +x.s, stale: +x.stale, idle: x.idle == null || x.idle === '' ? null : +x.idle,
        _q: [x.n, x.po, x.dp, x.tm, x.rc, x.em, x.ph, x.ci, x.st, x.lo].join(' ').toLowerCase() }));
      const byId = new Map(rows.map((x) => [x.i, x])); const byG = new Map();
      rows.forEach((x) => { if (!byG.has(x.g)) byG.set(x.g, []); byG.get(x.g).push(x); });
      IDX = { rows, byId, byG };
    }
    return { status: 'ok', ...IDX };
  }
  const shardMaps = new Map();
  function fullRow(x) {
    const id = 'remake_cv' + x.s; const g = RM.data(id);
    if (g.status !== 'ok') return { status: g.status };
    let m = shardMaps.get(id);
    if (!m || m.ref !== g.data) { m = { ref: g.data, map: new Map(g.data.map((r) => [r.i, r.v])) }; shardMaps.set(id, m); }
    const v = m.map.get(x.i); if (v == null) return { status: 'missing' };
    return { status: 'ok', v: Array.isArray(v) ? v : J(v, []) };
  }
  const later = (name) => setTimeout(() => dash.draw(name), 300);
  const safe = (fn) => (e) => { try { fn(e); } catch (err) { console.error('[cv]', err); e.replaceChildren(el('p', 'rm-note rm-cvwarn', 'This part of the page hit an error: ' + (err && err.message || err) + '. Reload the page; if it stays, tell the dashboard owner.')); } };
  const OUT = { open: 'Open', h: 'Hired', l: 'Out of process' };
  const outLabel = (x) => (x.o === 'h' ? 'Hired' : x.o === 'l' ? 'Out' : x.stale ? 'Open · idle' : 'Open');
  function filtered(ix) {
    const q = CV.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let a = ix.rows.filter((x) => (CV.o === 'all' || (CV.o === 'open' ? x.o === 'o' && !x.stale : CV.o === 'idle' ? x.o === 'o' && x.stale : x.o === CV.o))
      && (CV.k === '' || x.k === +CV.k) && (!CV.dc || x.dc === CV.dc) && (!CV.rc || x.rc === CV.rc || x.tk === CV.rc) && q.every((w) => x._q.includes(w)));
    const s = CV.sort;
    a.sort(s === 'pr' ? (p, r) => r.pr - p.pr || (r.ld || '').localeCompare(p.ld || '') : s === 'n' ? (p, r) => (p.n || '').localeCompare(r.n || '') : s === 'k' ? (p, r) => r.k - p.k || r.pr - p.pr : (p, r) => (r.ld || '').localeCompare(p.ld || ''));
    return a;
  }
  function fillSelect(sel, vals, all) {
    const cur = sel.value; if (sel.dataset.filled === String(vals.length)) return;
    sel.replaceChildren(el('option', '', all)); sel.firstChild.value = '';
    vals.forEach((v) => { const a = Array.isArray(v); const o = el('option', '', a ? v[1] : v); o.value = a ? v[0] : v; sel.append(o); });
    sel.value = cur; sel.dataset.filled = String(vals.length);
  }
  function tools(ix, m) {
    const root = document.getElementById('pg-cv'); if (!root) return;
    const uniq = (f) => [...new Set(ix.rows.map(f).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const s = (n) => root.querySelector('[data-cvf="' + n + '"]');
    if (s('dc')) fillSelect(s('dc'), uniq((x) => (x.dc !== '—' ? x.dc : '')), 'All department classes');
    if (s('rc')) {
      const M = RM.meta && RM.meta(); const act = new Set(((M && M.recs) || []).filter((r) => r.a).map((r) => r.k));
      const prog = 'Graduate ' + String((m && m.asof) || '').slice(0, 4);
      const pool = new Set(); ix.rows.forEach((x) => [x.rc, x.tk].forEach((v) => { if (v && v !== '(Sourcing)' && (!act.size || act.has(v) || v === prog)) pool.add(v); }));
      const opts = [...pool].sort((a, b) => (a === prog) - (b === prog) || a.localeCompare(b)).map((v) => [v, v === prog ? v + ' (graduate programme)' : v]);
      if (ix.rows.some((x) => x.tk === '(Sourcing)')) opts.push(['(Sourcing)', 'Sourcing only (no recruiter yet)']);
      fillSelect(s('rc'), opts, 'All recruiters');
    }
    if (s('k') && m) fillSelect(s('k'), m.stages.map((l, i) => [String(i), l]), 'Any step');
    root.querySelectorAll('[data-cvo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cvo === CV.o)));
  }
  dash.draw('cvsum', (e) => {
    document.querySelectorAll('#pg-cv [data-cvo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cvo === CV.o)));
    const m = meta(); if (!m) { e.textContent = '—'; return; }
    e.replaceChildren(el('span', '', `${nf(m.n)} candidates from this year's trackers · ${nf(m.open - m.stale)} open, ${nf(m.stale)} open but idle ${m.staleDays}+ days, ${nf(m.hired)} hired, ${nf(m.out)} out of process · trackers as of ${dfmt(m.asof)}`));
  });
  dash.draw('cvlist', safe((e) => {
    const m = meta(); const ix = index();
    if (ix.status === 'locked') { RM.lockNote(e); return; }
    if (ix.status !== 'ok' || !m) { e.replaceChildren(el('p', 'rm-note', ix.status === 'error' || ix.status === 'missing' ? 'The candidate list could not be opened.' : 'Loading the candidate list…')); if (ix.status !== 'error') later('cvlist'); return; }
    tools(ix, m);
    const a = filtered(ix); const sel = prm().cvid || '';
    const box = el('div', 'rm-cvlistbox');
    box.append(el('p', 'rm-note rm-cvcount', `${nf(a.length)} candidate${a.length === 1 ? '' : 's'} match` + (a.length > CV.lim ? ` · showing ${nf(CV.lim)}` : '')));
    const tw = el('div', 'rm-tablebox rm-cvtw'); const t = el('table', 'rm-table rm-cvt');
    const hr = el('tr'); ['Candidate', 'Position', 'Recruiter', 'Step reached', 'Status', 'Last activity', 'Hire chance'].forEach((h, i) => { const th = el('th', i === 6 ? 'rm-num' : '', h); th.scope = 'col'; hr.append(th); });
    t.appendChild(el('thead')).append(hr); const tb = t.appendChild(el('tbody'));
    a.slice(0, CV.lim).forEach((x) => {
      const tr = el('tr', 'rm-cvr' + (x.i === sel ? ' rm-cvsel' : '') + (x.stale ? ' rm-cvidle' : '')); tr.dataset.cvid = x.i; tr.tabIndex = 0;
      const nm = el('td'); nm.append(el('b', '', x.n || '(no name)'), el('small', '', x.dc && x.dc !== '—' ? x.dc : x.tk)); tr.append(nm);
      tr.append(el('td', '', x.po || '—'), el('td', '', x.rc || '—'));
      const st = el('td'); st.append(el('span', '', m.stages[x.k] || '—'), el('small', '', x.st || '')); tr.append(st);
      tr.append(el('td', 'rm-cvo-' + (x.stale ? 'i' : x.o), outLabel(x)), el('td', '', x.ld ? dfmt(x.ld) : '—'));
      const pc = el('td', 'rm-num'); pc.append(bar(x)); tr.append(pc);
      tb.append(tr);
    });
    tw.append(t); box.append(tw);
    if (!a.length) box.append(el('p', 'rm-empty', 'No candidate matches. Clear the search or pick "All".'));
    if (a.length > CV.lim) { const more = el('button', 'rm-a rm-cvmore', `Show ${nf(Math.min(200, a.length - CV.lim))} more`); more.type = 'button'; more.dataset.cvmore = '1'; box.append(more); }
    e.replaceChildren(box);
  }));
  function bar(x) {
    const w = el('span', 'rm-cvbar'); const v = x.o === 'h' ? 100 : x.o === 'l' ? 0 : x.pr;
    const f = el('i'); f.style.width = Math.max(2, Math.min(100, v)) + '%'; w.append(f);
    w.append(el('b', '', x.o === 'h' ? 'Hired' : x.o === 'l' ? '—' : (v < 10 ? v.toFixed(1) : Math.round(v)) + '%'));
    w.title = x.o === 'o' ? 'Share of past candidates at this step who were hired' : ''; return w;
  }
  const STEP_COLS = [['Initial Screening Status', 'Screening Date'], ['Assessment Status', 'Assessment Date'], ['HR Interview Status', 'HR Interview Date'],
    ['Technical Interview Stage 1 Status', 'Technical Interview Stage 1 Date'], ['Technical Interview Stage 2 Status', 'Technical Interview Stage 2 Date'],
    ['Technical Interview Stage 3 Status', 'Technical Interview Stage 3 Date'], ['Final Interview Status', 'Final Interview Date'],
    [['HOD Approval Status', 'HR Head Approval Status', 'Executive Approval Status'], ['HOD Approval Date', 'HR Head Approval Date', 'Executive Approval Date']],
    ['Offer Status', 'Offer Extended Date']];
  const LOSTW = /not |no show|no answer|fail|reject|withdraw|declin|revok|not interested|other dept/i;
  const PASSW = /^(qualified|shortlisted|approved|recommended|hired)/i;
  const PRIVATE = /^(Candidate Name|Email|Primary Contact|Candidate ID)$/i;
  dash.draw('cvprof', safe((e) => {
    const m = meta(); const ix = index(); const id = prm().cvid || '';
    if (ix.status === 'locked') { e.replaceChildren(); return; }
    if (ix.status !== 'ok' || !m) { e.replaceChildren(); return; }
    const x = ix.byId.get(id);
    if (!x) { e.replaceChildren(el('div', 'rm-cvpick', 'Pick a candidate in the list to see the whole profile: every tracker column, the hire chance, and the AI assessment.')); return; }
    const fr = fullRow(x);
    const card = el('article', 'rm-card rm-cvcard');
    const head = el('div', 'rm-cvhead');
    const ttl = el('div'); ttl.append(el('h3', '', x.n || '(no name)'), el('p', 'rm-cvsub', [x.po, x.tm, x.dp].filter(Boolean).join(' · ') || '—'));
    const close = el('button', 'rm-a', 'Close ×'); close.type = 'button'; close.dataset.cvclose = '1';
    head.append(ttl, close); card.append(head);
    const tags = el('div', 'rm-cvtags');
    [['Recruiter', x.rc], ['Tracker', x.tk], ['Department group', x.dc !== '—' ? x.dc : ''], ['Type', x.ty], ['Location', x.lo], ['Source', x.src], ['Experience', x.ex ? x.ex + ' yrs' : '']]
      .filter((p) => p[1]).forEach(([k, v]) => { const t = el('span', 'rm-cvtag'); t.append(el('small', '', k), el('b', '', v)); tags.append(t); });
    card.append(tags);
    const sc = el('div', 'rm-cvscores');
    sc.append(probCard(x, m), aiCard(x, m, fr));
    card.append(sc);
    card.append(journey(x, m, fr));
    const others = (ix.byG.get(x.g) || []).filter((y) => y.i !== x.i);
    if (others.length) {
      const o = el('div', 'rm-cvsec'); o.append(el('h4', '', `Other applications (${others.length})`));
      const ul = el('ul', 'rm-cvother');
      others.sort((a, b) => (b.ld || '').localeCompare(a.ld || '')).slice(0, 12).forEach((y) => {
        const li = el('li'); const b = el('button', 'rm-link', y.po || '(no position)'); b.type = 'button'; b.dataset.cvid = y.i;
        li.append(b, el('span', '', ` · ${m.stages[y.k]} · ${outLabel(y)}${y.ld ? ' · ' + dfmt(y.ld) : ''} · ${y.tk}`)); ul.append(li);
      });
      o.append(ul); card.append(o);
    }
    const all = el('div', 'rm-cvsec');
    const ah = el('div', 'rm-cvsech'); ah.append(el('h4', '', 'Everything in the tracker'));
    const lab = el('label', 'rm-chk'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = CV.empty; cb.dataset.cvempty = '1'; lab.append(cb, document.createTextNode(' Show empty columns')); ah.append(lab);
    all.append(ah);
    if (fr.status === 'locked') RM.lockNote(all);
    else if (fr.status !== 'ok') { all.append(el('p', 'rm-note', fr.status === 'missing' ? 'This row is not in the data file.' : fr.status === 'error' ? 'The profile file could not be opened.' : 'Loading the profile…')); if (fr.status === 'loading') later('cvprof'); }
    else {
      m.groups.forEach((g) => {
        const items = g.cols.map((i) => [m.cols[i], fr.v[i] || '']).filter(([, v]) => CV.empty || v);
        if (!items.length) return;
        const d = el('details', 'rm-cvgrp'); d.open = !/^(Other columns)$/.test(g.name);
        d.append(el('summary', '', `${g.name} (${items.filter(([, v]) => v).length})`));
        const dl = el('dl', 'rm-cvdl');
        items.forEach(([k, v]) => {
          const long = String(v).length > 90; const w = el('div', long ? 'rm-cvlong' : '');
          const vv = /^\d{4}-\d\d-\d\d$/.test(v) ? dfmt(v) : v;
          const dd = el('dd'); if (/^https:\/\//i.test(v)) { const a = el('a', '', v); a.href = v; a.target = '_blank'; a.rel = 'noopener noreferrer'; dd.append(a); } else dd.textContent = vv || '—';
          w.append(el('dt', '', k), dd); dl.append(w);
        });
        d.append(dl); all.append(d);
      });
    }
    card.append(all);
    e.replaceChildren(card);
  }));
  function probCard(x, m) {
    const c = el('div', 'rm-kpi rm-cvscore');
    c.append(el('span', 'rm-kl', 'Hire chance (history)'));
    if (x.o === 'h') { c.append(el('span', 'rm-kv', 'Hired')); c.append(el('span', 'rm-ks', 'Joined or marked hired in the tracker.')); return c; }
    if (x.o === 'l') { c.append(el('span', 'rm-kv', '—')); c.append(el('span', 'rm-ks', `Out of the process at ${m.stages[x.k]}${x.st ? ': ' + x.st : ''}.`)); return c; }
    const p = x.pr; c.append(el('span', 'rm-kv', (p < 10 ? p.toFixed(1) : Math.round(p)) + '%'));
    const step = m.stages[Math.min(x.w, m.stages.length - 1)]; const all = (m.prob['*'] || [])[x.w]; const n = (m.hist['*'] || [])[x.w]; const nd = (m.hist[x.dc] || [])[x.w];
    let t = `Waiting at ${step}. Of ${nf(n)} past candidates with a known outcome who got this far, ${Math.round((all || 0) * 1000) / 10}% were hired`;
    if (x.dc && x.dc !== '—' && nd) t += `; for ${x.dc} (${nf(nd)} candidates) the blended figure is ${(p < 10 ? p.toFixed(1) : Math.round(p))}%`;
    c.append(el('span', 'rm-ks', t + '.'));
    if (x.stale) c.append(el('span', 'rm-ks rm-cvwarn', `No activity for ${nf(x.idle)} days: probably dropped, even though the tracker still shows the candidate as open.`));
    return c;
  }
  function aiCard(x, m, fr) {
    const c = el('div', 'rm-kpi rm-cvscore rm-cvai');
    c.append(el('span', 'rm-kl', 'AI assessment'));
    const got = CV.ai.get(x.i);
    if (got && got.score != null) {
      c.append(el('span', 'rm-kv', got.score + '%'));
      c.append(el('span', 'rm-ks', got.reason || ''));
      const b = el('button', 'rm-link', 'Ask again'); b.type = 'button'; b.dataset.cvai = x.i; c.append(b);
      return c;
    }
    if (!CV.sample) { c.append(el('span', 'rm-ks', 'The AI assistant isn\'t available on this page for you.')); return c; }
    if (CV.aiBusy.has(x.i)) { c.append(el('span', 'rm-ks', 'Reading the tracker row…')); return c; }
    if (got && got.err) c.append(el('span', 'rm-ks rm-cvwarn', got.err));
    const b = el('button', 'rm-lkgo', 'Get AI assessment'); b.type = 'button'; b.dataset.cvai = x.i; b.disabled = fr.status !== 'ok';
    c.append(el('span', 'rm-ks', 'Reads the remarks, scores, experience, pay and timing in this row and says how likely a hire looks.'), b);
    return c;
  }
  function journey(x, m, fr) {
    const w = el('div', 'rm-cvsec'); w.append(el('h4', '', 'Journey'));
    const ol = el('ol', 'rm-cvsteps');
    const v = fr.status === 'ok' ? fr.v : null;
    const get = (c) => (v && m.ci.has(c) ? v[m.ci.get(c)] || '' : '');
    m.stages.forEach((label, i) => {
      const [sc, dc] = STEP_COLS[i] || [[], []];
      const scs = [].concat(sc), dcs = [].concat(dc);
      let st = ''; let dt = '';
      scs.forEach((c, j) => { const s = get(c); if (s) { st = s; dt = get(dcs[j]) || dt; } });
      if (!dt) dt = get(dcs[0]);
      const cls = st ? (LOSTW.test(st) ? 'lost' : PASSW.test(st) ? 'pass' : 'open') : i <= x.k ? (i === x.k && x.o === 'l' ? 'lost' : i < x.k ? 'skip' : 'open') : 'none';
      const li = el('li', 'rm-cvst rm-cvst-' + cls);
      li.append(el('b', '', label), el('span', '', st || (i <= x.k ? (i < x.k ? 'Not recorded' : 'Here') : '')), el('small', '', dt ? dfmt(dt) : ''));
      ol.append(li);
    });
    w.append(ol); return w;
  }
  async function judge(id) {
    const ix = index(); const m = meta(); if (ix.status !== 'ok' || !m || !CV.sample) return;
    const x = ix.byId.get(id); if (!x) return; const fr = fullRow(x); if (fr.status !== 'ok') return;
    const fields = m.cols.map((c, i) => [c, fr.v[i]]).filter(([c, v]) => v && !PRIVATE.test(c)).map(([c, v]) => `${c}: ${String(v).slice(0, 1500)}`).join('\n');
    const hist = x.o === 'o' ? `${x.pr}% of past candidates at this step (${m.stages[x.w]}) were hired` : x.o === 'h' ? 'already hired' : 'already out of the process';
    const prompt = JSON.stringify({ demo: 'judge', pr: x.pr, o: x.o, k: x.k, n: fields.length, h: hist.length });
    CV.aiBusy.add(id); CV.ai.delete(id); dash.draw('cvprof');
    try {
      const r = await CV.sample.json(prompt, { modelTier: 'default' });
      const s = Math.round(Number(r && r.score));
      CV.ai.set(id, Number.isFinite(s) ? { score: Math.max(0, Math.min(100, s)), reason: String((r && r.reason) || '').slice(0, 300) } : { err: 'The AI answer could not be read. Try again.' });
    } catch (e) {
      const c = e && e.code;
      CV.ai.set(id, { err: c === 'not_granted' ? 'The AI assistant isn\'t allowed on this page for you.' : c === 'rate_limited' ? 'The AI assistant is busy. Try again in a minute.' : 'The AI assistant couldn\'t answer just now. Try again.' });
      if (c === 'not_granted') CV.sample = null;
    } finally { CV.aiBusy.delete(id); dash.draw('cvprof'); }
  }
  const redraw = () => { dash.draw('cvlist'); };
  document.addEventListener('click', (ev) => {
    const pg = ev.target.closest('#pg-cv'); if (!pg) return;
    const r = ev.target.closest('[data-cvid]'); if (r) { dash.setParams({ cvid: r.dataset.cvid }); setTimeout(() => { const p = document.querySelector('#pg-cv .rm-cvprof'); if (p && window.innerWidth < 1100 && p.scrollIntoView) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); return; }
    if (ev.target.closest('[data-cvclose]')) { dash.setParams({ cvid: null }); return; }
    const o = ev.target.closest('[data-cvo]'); if (o) { CV.o = o.dataset.cvo; CV.lim = 100; redraw(); return; }
    if (ev.target.closest('[data-cvmore]')) { CV.lim += 200; redraw(); return; }
    const a = ev.target.closest('[data-cvai]'); if (a) { judge(a.dataset.cvai); return; }
  });
  document.addEventListener('keydown', (ev) => { const r = ev.target.closest && ev.target.closest('#pg-cv tr[data-cvid]'); if (r && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); r.click(); } });
  document.addEventListener('change', (ev) => {
    if (!ev.target.closest('#pg-cv')) return;
    const f = ev.target.dataset.cvf; if (f) { CV[f] = ev.target.value; CV.lim = 100; redraw(); return; }
    if (ev.target.dataset.cvempty) { CV.empty = ev.target.checked; dash.draw('cvprof'); }
  });
  let qt = null;
  document.addEventListener('input', (ev) => { if (ev.target.dataset && ev.target.dataset.cvf === 'q') { clearTimeout(qt); qt = setTimeout(() => { CV.q = ev.target.value; CV.lim = 100; redraw(); }, 150); } });
  RM.cv = CV;
})();
