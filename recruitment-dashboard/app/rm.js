(function () {
  const RM = (window.RM = {});
  const DEF = { pg: 'brief', tab: '', p: 'cy', d: '', r: '', s: '', sel: '', dl: '', dq: '', mo: '', wk: '' };
  const prm = () => ({ ...DEF, ...dash.params() });
  const set = (o) => dash.setParams(o);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const LOCKED = [];
  const LK = { ok: false, owner: false, priv: { demo: true }, cache: new Map(), phase: 'open', n: 0, msg: '', mode: '' };
  RM.lk = LK;
  function DATA(id) { return dash.data(id); }
  RM.data = DATA;
  const DRAWN = new Set(); const DRAW = (n, f) => { DRAWN.add(n); return dash.draw(n, f); };
  let rdT = null; const redrawAll = () => { clearTimeout(rdT); rdT = setTimeout(() => DRAWN.forEach((n) => dash.draw(n)), 0); };
  const lkIcon = () => document.createElement('span');
  function lockNote(e) { e._xp = null; e.classList.remove('dash-skeleton'); e.replaceChildren(el('p', 'rm-empty', 'Not part of the demo.')); }
  RM.lockNote = lockNote;
  const CMAP = { 6: 3, 7: 6 };
  const PALS = { light: ["#0e9f8a", "#212328", "#8f94a3", "#7ad3c6", "#188d81", "#5a686f", "#c7cad2"], dark: ["#4fd6c0", "#f1f1f3", "#8e93a2", "#2a8f80", "#35ecde", "#a0abb1", "#4e525f"] };
  const PAL = () => (document.querySelector('.rm.rm-dark') ? PALS.dark : PALS.light);
  RM.pal = PAL;
  const C = (i) => { const k = CMAP[i] ?? (i || 0); const p = PAL(); return p[k % p.length]; };
  RM.colL = (i) => PALS.light[(CMAP[i] ?? (i || 0)) % PALS.light.length];
  const fmt = {
    num: (v) => (v == null ? '—' : d3.format(',')(Math.round(v))),
    f1: (v) => (v == null ? '—' : d3.format(',.1f')(v)),
    pct: (v) => (v == null ? '—' : d3.format('.0%')(v)),
    pct1: (v) => (v == null ? '—' : d3.format('.1%')(v)),
    days: (v) => (v == null ? '—' : Math.round(v) + ' d'),
    amt: (v) => (v == null ? '—' : d3.format(',')(Math.round(v))),
    txt: (v) => (v == null || v === '' ? '—' : String(v)),
  };
  RM.fmt = fmt;
  const idx = new Map();
  function index(id) {
    const g = DATA(id); if (g.status !== 'ok') return null;
    const rows = g.data; let c = idx.get(id);
    if (!c || c.src !== rows) { const m = new Map(); for (const b of rows) m.set(b.p + '|' + b.d + '|' + b.r + '|' + b.k, b.x); c = { src: rows, m }; idx.set(id, c); }
    return c.m;
  }
  const val = (x) => { if (typeof x !== 'string' || !/^[\[{]/.test(x)) return x; try { return JSON.parse(x); } catch (e) { return x; } };
  function getx(m, key) {
    if (!m.has(key)) return undefined; let x = m.get(key);
    if (typeof x === 'string' && /^[\[{]/.test(x)) { x = val(x); m.set(key, x); }
    return x;
  }
  RM.status = (id) => DATA(id).status;
  RM.pick = (kind) => {
    const p = prm(); const m = RM.meta(); const L = m ? (kind === 'mo' ? m.months : m.weeks) : []; const v = p[kind]; if (v && L.some((x) => x.k === v)) return v; if (!L.length) return '';
    if (kind === 'wk') { const t = (m.asof && m.asof.trackers) || ''; const done = L.filter((x) => x.k <= t); if (done.length) return done.at(-1).k; }
    return L.at(-1).k;
  };
  const PRESETS = new Set(['cy', 'fy', 'l12', 'lfm']);
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
  RM.index = index; RM.getx = getx;
  RM.sel = () => { const p = prm(); return { p: p.p || 'cy', d: arr(p.d), r: arr(p.r), g: p.g || '', c: p.c || '' }; };
  const anyLive = (s) => s.d.length > 1 || s.r.length > 1 || !!s.g || !!s.c || !PRESETS.has(s.p);
  const pageOf = (id) => id.replace(/^remake_/, '').replace(/_more$/, '');
  function needLive(s, page, k) {
    if (!window.RME || !RME.has(page, k)) return false;
    const dims = RME.dims(page, k);
    return !!(s.g || s.c || (dims.includes('d') && s.d.length > 1) || (dims.includes('r') && s.r.length > 1) || (dims.includes('p') && !PRESETS.has(s.p)));
  }
  let liveSrc = null;
  function ingest() {
    if (!window.RME) return 'error'; const st = RME.files.map((f) => DATA(f));
    if (st.some((g) => g.status === 'error')) return 'error';
    if (st.some((g) => g.status !== 'ok' && g.status !== 'locked')) return 'loading';
    const use = st.map((g) => (g.status === 'ok' ? g.data : null));
    if (liveSrc && use.every((d, i) => d === liveSrc[i])) return 'ok';
    RME.reset(); use.forEach((d) => { if (d) RME.add(d); }); liveSrc = use; return 'ok';
  }
  RM.live = ingest;
  const metaK = () => { const m = RM.meta(); return m && m.last ? { LAST: m.last, FULL: m.full, FY0: m.fy0, NOWM: m.nowm } : null; };
  RM.period = (key) => (window.RME && metaK() ? RME.period(key, metaK()) : null);
  RM.block = function (id, k, pv) {
    const s = RM.sel(); const page = pageOf(id);
    if (needLive(s, page, k)) {
      const st = ingest(); if (st === 'loading') return { loading: true }; if (st === 'error') return { failed: true, x: null };
      let b; try { b = RME.block(page, k, s, pv); } catch (err) { if (liveSrc && liveSrc.some((d) => !d)) return { locked: true }; throw err; }
      if (b !== undefined) return b;
    }
    const m = index(id); if (!m) return null;
    const d = s.d.length === 1 ? s.d[0] : '', r = s.r.length === 1 ? s.r[0] : ''; const p0 = PRESETS.has(s.p) ? s.p : 'cy';
    for (const pp of [pv || p0, '*']) for (const dd of d ? [d, '*'] : ['', '*']) for (const rr of r ? [r, '*'] : ['', '*']) {
      const x = getx(m, pp + '|' + dd + '|' + rr + '|' + k);
      if (x !== undefined) return { x, noD: !!s.d.length && dd === '*', noR: !!s.r.length && rr === '*', noP: pp === '*', noGall: !!s.g && !!window.RME && !RME.has(page, k) };
    }
    return { x: null, missing: true };
  };
  RM.meta = () => { const m = index('remake_brief'); const x = m ? getx(m, '*|*|*|meta') : null; return x && x.asof ? x : null; };
  const src = (e) => (e.getAttribute('data-source') || '').split(' ')[0];
  function get(e) {
    const id = src(e), st = RM.status(id);
    if (st === 'error') { e._xp = null; e.replaceChildren(failed()); e.classList.remove('dash-skeleton'); return null; }
    if (st === 'locked') { lockNote(e); return null; }
    if (st !== 'ok') { e._xp = null; e.replaceChildren(); e.classList.add('dash-skeleton'); return null; }
    e.classList.remove('dash-skeleton');
    const b = RM.block(id, e.dataset.k, e.dataset.pkey ? RM.pick(e.dataset.pkey) : undefined);
    if (b && b.locked) { lockNote(e); return null; }
    if (b && b.loading) { e._xp = null; e.replaceChildren(); e.classList.add('dash-skeleton'); return null; }
    if (b && b.failed) { e._xp = null; e.replaceChildren(failed()); return null; }
    if (!b || b.x == null) { e._xp = null; e.replaceChildren(el('p', 'rm-empty', 'No activity for the filters chosen.')); return null; }
    let x = b.x; if (e.dataset.part) x = x[e.dataset.part];
    e._xp = { kind: e.getAttribute('data-draw'), x, b };
    return { x, b };
  }
  const failed = () => { const w = el('div', 'rm-failed'); w.append(el('span', 'rm-dot'), el('span', '', 'Failed to load')); return w; };
  function notes(e, b) {
    const n = [];
    const s = RM.sel();
    if (b.noR) n.push('Not split by recruiter: shows the whole ' + (s.d.length ? (s.d.length === 1 ? 'department' : 'set of departments chosen') : 'company') + '.');
    if (b.noD) n.push('Not split by department: shows the whole company.');
    if (b.noG && b.noG.length) { const g = b.noG; n.push('The programme filter does not apply to the ' + (g.length > 1 ? g.slice(0, -1).join(', ') + ' and ' + g.at(-1) : g[0]) + ', which ' + (g.length > 1 ? 'do' : 'does') + ' not record the programme.'); }
    if (b.noGall) n.push('Not split by programme.');
    if (n.length) e.append(el('p', 'rm-split', n.join(' ')));
  }
  function rich(e, html) {
    e.replaceChildren(); String(html || '').split(/(<b>.*?<\/b>)/).forEach((s) => { if (!s) return; const m = s.match(/^<b>(.*)<\/b>$/); e.append(m ? el('b', '', m[1]) : document.createTextNode(s)); });
  }
  const pickable = (row, pick) => { if (!pick || !pick[0]) return; const dim = { d: 'd', r: 'r' }[pick[0]]; if (!dim) return; row.classList.add('rm-pick'); row.dataset.pick = dim + '|' + pick[1]; const cur = RM.sel()[dim]; const on = cur.length === 1 && cur[0] === pick[1]; if (on) row.classList.add('rm-picked'); row.title = on ? 'Click to clear the filter' : 'Click to filter the dashboard to ' + pick[1]; };
  const cardTitle = (e) => { const h = e.closest('.rm-card'); const t = h && h.querySelector('h3'); return t ? t.textContent.replace(/\.$/, '').trim() : ''; };
  function qset(node, q, label, b, extra) {
    if (!q) return node; const o = Object.assign({}, q, extra || {}); o.l = q.lab || label; delete o.lab; o.pg = prm().pg;
    if (b && b.noGall) o.ng = 1; if (b && b.noP) o.sc = String(o.sc || '').replace('p', ''); if (b && b.noD) o.sc = String(o.sc || '').replace('d', ''); if (b && b.noR) o.sc = String(o.sc || '').replace('r', '');
    node.dataset.q = JSON.stringify(o); node.classList.add('rm-q');
    if (prm().dl === 'find|q' && prm().dq === node.dataset.q) node.classList.add('rm-qon');
    return node;
  }
  const FOCUS = ['Avery Fernwood', 'Jordan Slate', 'Robin Mossley'];
  DRAW('fpick', (e) => {
    const cur = RM.sel().r; const one = cur.length === 1 ? cur[0] : '';
    const mk = (label, v) => { const b = el('button', 'rm-fp', label); b.type = 'button'; b.dataset.pick = 'r|' + v; b.setAttribute('aria-pressed', String(v ? one === v : !cur.length)); return b; };
    const w = el('div', 'rm-fpw'); w.append(el('span', 'rm-bl', 'Recruiter'), mk('All three', ''), ...FOCUS.map((r) => mk(r, r)));
    if (one && !FOCUS.includes(one)) w.append(el('span', 'rm-fpo', 'Showing ' + one + ' (picked in the filter bar)'));
    if (cur.length > 1) w.append(el('span', 'rm-fpo', 'Several recruiters are picked in the filter bar: the page shows the three combined.'));
    e.replaceChildren(w);
  });
  DRAW('fgrid', (e) => {
    const id = e.getAttribute('data-source'), st = RM.status(id); e._xp = null;
    if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st !== 'ok') { e.replaceChildren(); e.classList.add('dash-skeleton'); return; }
    e.classList.remove('dash-skeleton'); const m = index(id); const g = m && getx(m, '*|*||grid');
    if (!g) { e.replaceChildren(el('p', 'rm-empty', 'No recruiter grid in this data.')); return; }
    const cur = RM.sel().r; const one = cur.length === 1 && g.recs.includes(cur[0]) ? cur[0] : '';
    const recs = one ? [one] : g.recs; const byYear = prm().fgb === 'year' && !one;
    const P = g.pers; const fn = (r) => r.split(' ')[0];
    const cols = byYear ? P.flatMap((p, pi) => recs.map((r) => [r, pi])) : recs.flatMap((r) => P.map((p, pi) => [r, pi]));
    const ctl = el('div', 'rm-fgctl');
    if (!one) { const sg = el('span', 'rm-seg rm-seg-s'); sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', 'Group the columns by');
      [['rec', 'By recruiter'], ['year', 'By year']].forEach(([k, l]) => { const b = el('button', '', l); b.type = 'button'; b.setAttribute('aria-pressed', String((prm().fgb === 'year' ? 'year' : 'rec') === k)); b.addEventListener('click', () => set({ fgb: k === 'year' ? 'year' : '' })); sg.append(b); });
      ctl.append(el('span', 'rm-bl', 'Columns'), sg); }
    const lg = el('span', 'rm-fglg'); [['rm-gc-eff', '12', 'Effective'], ['rm-gc-weak', '3', 'Ineffective'], ['rm-gc', '8', 'About the team'], ['rm-gc-left', '○', 'No offers here (others did)'], ['rm-gc-none', '·', 'None']].forEach(([c, t, l]) => { const s_ = el('span', ''); s_.append(el('i', 'rm-gc ' + c, t), document.createTextNode(l)); lg.append(s_); });
    ctl.append(lg);
    const wrap = el('div', 'rm-fgwrap'); const t = el('table', 'rm-fg'); const th = el('thead'); const h1 = el('tr'); const h2 = el('tr');
    h1.append(el('th', 'rm-fgsticky', '')); h2.append(el('th', 'rm-fgsticky', ''));
    if (byYear) P.forEach((p, pi) => { const c = el('th', 'rm-fggrp' + (p.k === 'all' ? ' rm-fgall' : ''), p.l); c.colSpan = recs.length; h1.append(c); recs.forEach((r) => h2.append(el('th', 'rm-fgsub' + (p.k === 'all' ? ' rm-fgall' : ''), fn(r)))); });
    else recs.forEach((r) => { const c = el('th', 'rm-fggrp', r); c.colSpan = P.length; h1.append(c); P.forEach((p) => h2.append(el('th', 'rm-fgsub' + (p.k === 'all' ? ' rm-fgall' : ''), p.k === 'all' ? 'All' : p.l.replace(' YTD', '*')))); });
    th.append(h1, h2); t.append(th); const tb = el('tbody');
    const edge = (i) => (i > 0 && cols[i - 1][byYear ? 1 : 0] !== cols[i][byYear ? 1 : 0] ? ' rm-fgedge' : '');
    const xr = [];
    [['off', 'Offers made', 'qoff'], ['join', 'Offers that joined', 'qjoin']].forEach(([k, l, qk]) => { const tr = el('tr', 'rm-fgtot'); tr.append(el('th', 'rm-fgsticky', l)); const xrow = { sec: 'Totals', row: l };
      cols.forEach(([r, pi], i) => { const v = g.tot[r][pi]; const td = el('td', 'rm-fgn' + edge(i) + (P[pi].k === 'all' ? ' rm-fgall' : '')); const b = el('span', '', fmt.num(v[k])); qset(b, v[qk].q, r + ' · ' + l + ' · ' + P[pi].l, {}); td.append(b); tr.append(td); xrow[r + '|' + pi] = v[k]; }); tb.append(tr); xr.push(xrow); });
    g.secs.forEach((sec, si) => {
      const hr = el('tr', 'rm-fgsec'); const hc = el('th', 'rm-fgsticky', ''); hc.append(el('b', '', sec.l), el('span', '', ' · ' + sec.s)); hr.append(hc); const fill = el('td', ''); fill.colSpan = cols.length; hr.append(fill); tb.append(hr);
      sec.rows.forEach((row, ri) => {
        const tr = el('tr', row.grp ? 'rm-fggrprow' : ''); const lab = el('th', 'rm-fgsticky' + (sec.id === 't' && !row.grp ? ' rm-fgind' : ''), row.l); if (row.gl) lab.append(el('small', '', ' ' + row.gl)); tr.append(lab);
        const xrow = { sec: sec.l, row: row.l };
        cols.forEach(([r, pi], i) => {
          const c = (row.cells[r] || [])[pi]; const all = P[pi].k === 'all'; const td = el('td', 'rm-fgc' + edge(i) + (all ? ' rm-fgall' : ''));
          if (!c) { td.classList.add('rm-fgblank'); tr.append(td); xrow[r + '|' + pi] = ''; return; }
          const k = c.k || ''; let txt, cls;
          if (k === 'left') { txt = '○'; cls = 'rm-gc-left'; } else if (sec.id !== 't' && !c.w) { txt = '·'; cls = 'rm-gc-none'; } else { txt = fmt.num(c.n); cls = k === 'eff' ? 'rm-gc-eff' : k === 'weak' ? 'rm-gc-weak' : ''; }
          const b = el('span', 'rm-gc ' + cls, txt);
          const lab0 = r + ' · ' + P[pi].l + ' · ' + (sec.id === 'g' ? 'grade ' : '') + row.l;
          if (c.q) { if (c.d) b.dataset.fx = 'G|' + si + '|' + ri + '|' + r + '|' + pi; qset(b, c.q, lab0, {}, c.d ? { fx: b.dataset.fx } : undefined); }
          b.setAttribute('aria-label', lab0 + ': ' + (k === 'left' ? 'no offers, the team made ' + c.tw : k === 'eff' ? txt + ' joined, effective' : k === 'weak' ? txt + ' joined, ineffective' : txt));
          td.append(b); tr.append(td); xrow[r + '|' + pi] = k === 'left' ? 'none (team ' + c.tw + ')' : sec.id !== 't' && !c.w ? '' : c.n + (k === 'eff' ? ' (effective)' : k === 'weak' ? ' (ineffective)' : '');
        });
        tb.append(tr); xr.push(xrow);
      });
    });
    t.append(tb); wrap.append(t);
    const note = el('p', 'rm-note', (g.rules || '') + ' * to date. Hover a cell for its evidence; click it for the deep dive and the people.');
    if (g.grad && g.grad.length) note.append(document.createTextNode(' Graduate Program drives (' + g.grad.map(([a, n, j]) => a + ': ' + fmt.num(n) + ' candidates, ' + fmt.num(j) + ' joined').join('; ') + ') are logged in the trackers under the drive, not a recruiter, so the experience rows leave them out; the grade rows (offer log) count them under the recruiter who made the offer.'));
    e.replaceChildren(ctl, wrap, note);
    e._xp = { kind: 'table', x: { cols: [{ k: 'sec', l: 'Section' }, { k: 'row', l: 'Row' }].concat(cols.map(([r, pi]) => ({ k: r + '|' + pi, l: r + ' · ' + P[pi].l }))), rows: xr }, b: {} };
  });
  const FXK = [['eff', 'Effective in'], ['fill', 'Filled (joined in the year)'], ['weak', 'Ineffective in'], ['left', 'No offers here (others did)']];
  const fxFind = (id) => {
    if (String(id || '').startsWith('G|')) {
      const [, si, ri, rec, pi] = String(id).split('|'); const m = index('remake_focus'); const g = m && getx(m, '*|*||grid');
      const sec = g && g.secs[+si]; const row = sec && sec.rows[+ri]; const c = row && row.cells[rec] && row.cells[rec][+pi];
      if (!c || !c.d) return null; return { r: rec, row: { y: g.pers[+pi].l }, c: { t: row.l, k: c.k, c: sec.id, d: c.d } };
    }
    const [r, ri, k, ci] = String(id || '').split('|'); const m = index('remake_focus'); const x = m && getx(m, '*|*|' + r + '|sum'); if (!x) return null; const row = +ri ? x.years[+ri - 1] : x.all; const c = row && row[k] && row[k][+ci]; return c ? { r, row, c } : null; };
  const pc = (a, b) => (b ? fmt.pct(a / b) : '—');
  function fxBars(rows, me, tm, who) {
    const t = el('div', 'rm-fxbars'); t.append(el('span', 'rm-fxbh', ''), el('span', 'rm-fxbh', who), el('span', 'rm-fxbh', 'Team'));
    rows.forEach(([l, a, b]) => { const w1 = me ? (100 * a) / me : 0, w2 = tm ? (100 * b) / tm : 0;
      const c1 = el('span', 'rm-fxbc'); const b1 = el('i', 'rm-fxb1'); b1.style.width = w1 + '%'; c1.append(b1, el('em', '', fmt.num(a) + ' · ' + pc(a, me)));
      const c2 = el('span', 'rm-fxbc'); const b2 = el('i', 'rm-fxb2'); b2.style.width = w2 + '%'; c2.append(b2, el('em', '', pc(b, tm)));
      t.append(el('span', 'rm-fxbl', l), c1, c2); });
    return t;
  }
  let FXLIVE = false;
  const fxList = (title, rows, more, f) => { if (!rows || !rows.length) return null; const w = el('div', 'rm-fxsec'); w.append(el('h5', '', title)); if (!FXLIVE) { w.append(el('p', 'rm-fxinl', rows.map(f).join(' · ') + (more ? ' · +' + more + ' more' : ''))); return w; } const u = el('ul', 'rm-fxul'); rows.forEach((z) => u.append(el('li', '', f(z)))); if (more) u.append(el('li', 'rm-fxmuted', '+' + more + ' more')); w.append(u); return w; };
  function fxCard(hit, live) {
    FXLIVE = !!live; const { r, row, c } = hit; const d = c.d; const fn = r.split(' ')[0]; const G = d.g === 'g';
    const unit = G ? 'offers' : 'candidates'; const what = G ? 'grade ' + c.t : c.t + ' experience' + (d.gl ? ' (grade table: ' + d.gl + ')' : '');
    const [mw, mj] = d.me, [tw, tj] = d.tm; const mr = mw ? mj / mw : null, tr = tw ? tj / tw : null; const pc = (a_, b_) => (b_ ? (G ? fmt.pct(a_ / b_) : fmt.pct1(a_ / b_)) : '—');
    const w = el('div', 'rm-fxcard rm-fxcard-' + c.k);
    const h = el('div', 'rm-fxch'); h.append(el('b', '', fn + ' · ' + what), el('span', '', d.per + (row.y.includes('YTD') ? ' to date' : ''))); w.append(h);
    const v = el('p', 'rm-fxv');
    if (c.k === 'eff') v.append(el('b', '', 'Effective. '), document.createTextNode(`${fmt.num(mj)} of ${fmt.num(mw)} ${unit} joined (${pc(mj, mw)}) against ${pc(tj, tw)} for the team (${G ? (mr - tr >= 0 ? '+' : '') + Math.round(100 * (mr - tr)) + ' points; needs +5' : (tr ? (mr / tr).toFixed(1) + '×; needs 1.2×' : '')}), and ${fn} brought in ${fmt.pct(d.sh)} of the team's joiners here against ${fmt.pct(d.sh0)} of all the team's joiners in ${d.per}.`));
    else if (c.k === 'weak') v.append(el('b', '', 'Ineffective. '), document.createTextNode(`${fmt.num(mj)} of ${fmt.num(mw)} ${unit} joined (${pc(mj, mw)}) against ${pc(tj, tw)} for the team: under half. At the team's rate ${fn} would have had about ${fmt.num(mw * tr)} joiners.`));
    else if (G) v.append(el('b', '', 'No offers in this grade. '), document.createTextNode(`The team made ${fmt.num(tw)} (${fmt.num(tj)} joined). The data doesn't record who was assigned which positions, so it can't show whether this was a choice.`));
    else v.append(el('b', '', 'No candidates in this bracket. '), document.createTextNode(`The team worked ${fmt.num(tw)} (${fmt.num(tj)} joined).`));
    w.append(v);
    if (d.oth && d.oth.length) w.append(fxList('Who made those offers', d.oth, d.omore, ([a, t_, p, n, j]) => `${a}: ${p} · ${t_} — ${n} offer${n > 1 ? 's' : ''}, ${j} joined`));
    if (d.src) { const s_ = d.src; const sw = el('div', 'rm-fxsec'); sw.append(el('h5', '', `Did ${fn} still work ${s_.b} candidates?`));
      sw.append(el('p', 'rm-fxp', s_.n ? `Yes: ${fmt.num(s_.n)} candidates, ${fmt.num(s_.j)} joined (${pc(s_.j, s_.n)}; team ${fmt.num(s_.tj)} of ${fmt.num(s_.tn)}, ${pc(s_.tj, s_.tn)}).` : `No: none in ${d.per} (the team had ${fmt.num(s_.tn)}).`));
      if (s_.n) { if (live) sw.append(el('h6', '', 'How far they got'), fxBars(s_.fun, s_.n, s_.tn, fn)); sw.append(el('h6', '', 'How it ended'), fxBars(live ? s_.out : s_.out.slice(0, 4), s_.n, s_.tn, fn));
        if (s_.tms && s_.tms.length) sw.append(el('p', 'rm-fxp', 'For: ' + s_.tms.map(([t_, n]) => t_ + ' ' + n).join(' · ')));
        if (live && s_.q) { const b = el('button', 'rm-fxlink', `List these ${fmt.num(s_.n)} candidates`); b.type = 'button'; qset(b, s_.q, `${r} · ${s_.b} candidates · ${d.per}`, {}); sw.append(b); } }
      w.append(sw); }
    if (mw && d.fun && (live || G)) { const s_ = el('div', 'rm-fxsec'); s_.append(el('h5', '', G ? 'What happened to the offers' : 'How far the candidates got (furthest step)'), fxBars(d.fun, mw, tw, fn)); w.append(s_); }
    if (mw && d.out) { const s_ = el('div', 'rm-fxsec'); s_.append(el('h5', '', 'How it ended'), fxBars(live ? d.out : d.out.slice(0, 5), mw, tw, fn)); w.append(s_); }
    if (d.why) w.append(fxList('Why offers were declined', d.why, 0, ([k, n]) => `${k} — ${n}`));
    const two = el('div', 'rm-fx2');
    [fxList('Teams', d.tms, d.tmore, ([t_, n, j]) => `${t_} — ${n} ${unit}, ${j} joined`), fxList('Positions', d.pos, d.pmore, ([t_, n, j]) => `${t_} — ${n}, ${j} joined`)].forEach((x_) => x_ && two.append(x_));
    if (two.childNodes.length) w.append(two);
    if (d.recs && d.recs.length) w.append(fxList(`Who worked ${G ? 'this grade' : 'this bracket'} (${d.per})`, d.recs, 0, ([a, n, j]) => `${a} — ${n} ${n === 1 ? unit.slice(0, -1) : unit}, ${j} joined (${pc(j, n)})`));
    if (!G || d.src) w.append(el('p', 'rm-fxfoot', 'Experience is from the trackers and leaves out Graduate Program drive candidates (logged under the drive, not a recruiter).'));
    w.append(el('p', 'rm-fxfoot', live ? 'The people are listed below.' : 'Click for the full detail: furthest step, positions, who else worked it, and the people.'));
    return w;
  }
  RM.fxCard = fxCard; RM.fxFind = fxFind; RM.el = el; RM.qset = qset; RM.prm = prm; RM.set = set; RM.C = C; RM.failed = failed; RM.tipHost = tip;
  RM.fxInject = (e) => { let q = null; try { q = JSON.parse(prm().dq || ''); } catch (err) { q = null; } if (!q || !q.fx) return; const hit = fxFind(q.fx); if (!hit) return; const hd = e.querySelector('.rm-drillhead'); const c = fxCard(hit, true); c.classList.add('rm-fxin'); if (hd) hd.after(c); else e.prepend(c); };
  DRAW('fsum', (e) => {
    const id = e.getAttribute('data-source'), st = RM.status(id); e._xp = null;
    if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st !== 'ok') { e.replaceChildren(); e.classList.add('dash-skeleton'); return; }
    e.classList.remove('dash-skeleton'); const m = index(id);
    const cur = RM.sel().r; const one = cur.length === 1 ? cur[0] : ''; const who = one ? FOCUS.filter((r) => r === one) : FOCUS;
    if (!who.length) { e.replaceChildren(el('p', 'rm-empty', 'This summary covers ' + FOCUS.slice(0, -1).join(', ') + ' and ' + FOCUS.at(-1) + '. Pick one of them above.')); return; }
    const xr = []; const out = [];
    for (const r of who) {
      const x = getx(m, '*|*|' + r + '|sum'); if (!x) continue;
      const card = el('div', 'rm-fxc'); const hd = el('div', 'rm-fxh'); const a = x.all;
      const nq = (v, q, lab) => { const s_ = el('b', 'rm-fxn', fmt.num(v)); if (q) qset(s_, q.q, lab, {}); return s_; };
      const sub = el('span', 'rm-fxs'); sub.append(nq(a.off, a.qoff, r + ' · offers ' + a.y), document.createTextNode(' offers since ' + a.y.slice(0, 4) + ' · '), nq(a.join, a.qjoin, r + ' · joined ' + a.y), document.createTextNode(' joined (' + fmt.pct(a.off ? a.join / a.off : null) + ')'));
      hd.append(el('h4', '', r), sub); card.append(hd);
      const g = el('div', 'rm-fxg'); g.append(el('span', 'rm-fxth', ''), ...FXK.map(([, l]) => el('span', 'rm-fxth', l)));
      [a, ...x.years].forEach((row, ri) => {
        const lab0 = r + ' · ' + row.y;
        const yc = el('span', 'rm-fxy' + (ri ? '' : ' rm-fxall'), ri ? row.y : 'All years'); yc.append(el('small', '', fmt.num(row.off) + ' offers · ' + fmt.num(row.join) + ' joined')); g.append(yc);
        for (const [k, l] of FXK) {
          const cell = el('span', 'rm-fxcell'); cell.dataset.l = l;
          if (k === 'fill') {
            (row.fill || []).forEach((f) => { const ln = el('span', 'rm-fxbu'); const bu = el('span', 'rm-fxbn', f.bu + ' '); bu.append(el('b', '', fmt.num(f.n))); qset(bu, f.q, lab0 + ' · joined · ' + f.bu, {}); ln.append(bu);
              const tl = el('span', 'rm-fxtm');
              f.teams.forEach((t, i) => { if (i) tl.append(document.createTextNode(' · ')); const tt = el('span', 'rm-fxt', t.t + ' ' + fmt.num(t.n)); qset(tt, t.q, lab0 + ' · joined · ' + f.bu + ' · ' + t.t, {}); tl.append(tt); });
              ln.append(tl); cell.append(ln); });
            if (!(row.fill || []).length) cell.append(el('span', 'rm-fxnone', 'No joiners'));
          } else {
            const cs = row[k] || [];
            [['g', 'Grades'], ['b', 'Experience']].forEach(([kind, kl]) => { const these = cs.map((c, ci) => [c, ci]).filter(([c]) => c.c === kind); if (!these.length) return;
              const ln = el('span', 'rm-fxln'); ln.append(el('span', 'rm-fxkl', kl));
              these.forEach(([c, ci]) => { const b = el('button', 'rm-fx rm-fx-' + k + (kind === 'b' ? ' rm-fx-x' : ''), c.t); b.type = 'button'; b.dataset.fx = r + '|' + ri + '|' + k + '|' + ci; b.title = '';
                qset(b, c.q, lab0 + ' · ' + l + ' · ' + (kind === 'g' ? 'grade ' : '') + c.t, {}, { fx: b.dataset.fx }); b.setAttribute('aria-label', (kind === 'g' ? 'Grade ' : '') + c.t + ': ' + l + '. Open the details'); ln.append(b); });
              cell.append(ln); });
            if (!cs.length) cell.append(el('span', 'rm-fxnone', k === 'eff' ? 'Nothing clearly above the team' : '—'));
          }
          g.append(cell);
        }
        const lb = (c) => (c.c === 'g' ? 'grade ' : '') + c.t;
        xr.push({ rec: r, y: row.y, off: row.off, join: row.join, eff: row.eff.map(lb).join(', '), fill: row.fill.map((f) => f.bu + ' ' + f.n + ' (' + f.teams.map((t) => t.t + ' ' + t.n).join(', ') + ')').join('; '), weak: row.weak.map(lb).join(', '), left: row.left.map(lb).join(', ') });
      });
      card.append(g); out.push(card);
    }
    const key = el('p', 'rm-note'); key.append(el('span', 'rm-fx rm-fx-eff', 'L-2'), document.createTextNode(' a grade (offer log: offers that joined). '), el('span', 'rm-fx rm-fx-eff rm-fx-x', '2–4 yrs'),
      document.createTextNode(' an experience bracket (trackers: candidates worked that joined). Effective = a clearly better join rate than the team (all recruiters: grades +5 points, brackets 1.2×) and a bigger share of the team\'s joiners there than their share overall (2+ joiners in a year, 3+ across all years). Ineffective = worked it, and at the team\'s rate would have had 2+ joiners, but joined under half the team\'s rate. No offers here = the team made 3+ offers in that grade (or had 3+ joiners in that bracket) and this recruiter had none. Hover a chip for the evidence; click it to open the evidence with the people.'));
    const gx = (getx(m, '*|*|' + who[0] + '|sum') || {}).grad || [];
    if (gx.length) key.append(document.createTextNode(' Graduate Program drives (' + gx.map(([g_, n, j]) => g_ + ': ' + fmt.num(n) + ' candidates, ' + fmt.num(j) + ' joined').join('; ') + ') are logged in the trackers under the drive, not a recruiter, so the experience view leaves them out; the grade view (offer log) includes them under the recruiter who made the offer.'));
    e.replaceChildren(...out, key);
    e._xp = { kind: 'table', x: { cols: [{ k: 'rec', l: 'Recruiter' }, { k: 'y', l: 'Period' }, { k: 'off', l: 'Offers', n: 1 }, { k: 'join', l: 'Joined', n: 1 }, { k: 'eff', l: 'Effective in' }, { k: 'fill', l: 'Filled (joined in the year)' }, { k: 'weak', l: 'Ineffective in' }, { k: 'left', l: 'No offers here (others did)' }], rows: xr }, b: {} };
  });
  function tip(host) {
    let t = host.querySelector(':scope > .rm-tip'); if (!t) { t = el('div', 'rm-tip'); t.hidden = true; host.append(t); }
    return { show(ev, title, lines) { t.replaceChildren(el('div', 'rm-tip-h', title)); lines.forEach(([c, n, v]) => { const r = el('div', 'rm-tip-l'); if (c) { const s = el('span', 'rm-sw'); s.style.background = c; r.append(s); } r.append(el('span', '', n), el('b', '', v)); t.append(r); }); t.hidden = false; const hb = host.getBoundingClientRect(); let x = ev.clientX - hb.left + 12, y = ev.clientY - hb.top + 12; if (x + t.offsetWidth > hb.width) x = Math.max(0, ev.clientX - hb.left - t.offsetWidth - 12); t.style.left = x + 'px'; t.style.top = y + 'px'; }, hide() { t.hidden = true; } };
  }
  const chip = (t, tone) => el('span', 'rm-chip' + (tone && tone !== 'none' ? ' rm-chip-' + tone : ''), t);
  const RISK = { High: 'bad', Medium: 'warn', Low: 'ok', Strong: 'ok', Weak: 'bad', Average: 'none', 'Not worked': 'warn', 'Low volume': 'none' };
  const legend = (items) => { const l = el('div', 'rm-legend'); items.forEach(([n, c, cls]) => { const i = el('span', 'rm-lg'); const s = el('span', 'rm-sw ' + (cls || '')); if (c) s.style.background = c; i.append(s, el('span', '', n)); l.append(i); }); return l; };
  DRAW('asof', (e) => {
    const m = RM.meta(); if (!m) { e.textContent = '—'; return; }
    const MON_ = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); const sd = (s, y) => { const x = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return x ? `${+x[3]} ${MON_[+x[2] - 1]}${y ? ' ' + x[1] : ''}` : String(s || '—'); };
    e.textContent = `Data to ${sd(m.asof.trackers, 1)} · offers to ${sd(m.asof.offers)} · leavers to ${sd(m.asof.leavers)}`;
    e.title = `Data as of ${m.asof.trackers} · offers to ${m.asof.offers} · leavers to ${m.asof.leavers} · numbers prepared ${m.built}`;
  });
  DRAW('sla', (e) => { const m = RM.meta(); e.textContent = m ? fmt.num(m.sla) + ' days' : '—'; });
  const cmpS = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const divOf = () => { const m = RM.meta(); return (m && m.divs) || {}; };
  function dlab(list) {
    if (!list.length) return 'All departments'; if (list.length === 1) return list[0];
    const dv = divOf(); const by = {}; Object.entries(dv).forEach(([d, v]) => { if (v) (by[v] || (by[v] = [])).push(d); });
    const S_ = new Set(list); for (const [v, ds] of Object.entries(by)) if (ds.length === list.length && ds.every((d) => S_.has(d))) return v;
    return list.length <= 2 ? list.slice().sort(cmpS).join(' + ') : list.length + ' departments';
  }
  function rlab(list) { const m = RM.meta(); const nm = (k) => (m && (m.recs.find((x) => x.k === k) || {}).l) || k; if (!list.length) return 'All recruiters'; return list.length <= 2 ? list.map(nm).join(' + ') : list.length + ' recruiters'; }
  RM.dlab = dlab; RM.rlab = rlab;
  DRAW('dlabel', (e) => { e.textContent = dlab(RM.sel().d); });
  DRAW('rlabel', (e) => { e.textContent = rlab(RM.sel().r); });
  const cbx = (label, cls, checked, data, mixed) => { const l = el('label', cls); const c = el('input'); c.type = 'checkbox'; c.checked = !!checked; if (mixed) c.indeterminate = true; Object.entries(data).forEach(([k, v]) => { c.dataset[k] = v; }); l.append(c, el('span', '', label)); return l; };
  DRAW('dpick', (e) => {
    const m = RM.meta(); if (!m) { e.replaceChildren(); return; } const cur = new Set(RM.sel().d); const dv = divOf();
    const groups = {}; m.depts.forEach((d) => { const v = dv[d] || 'Other'; (groups[v] || (groups[v] = [])).push(d); });
    const order = Object.keys(groups).sort((a, b) => (a === 'Other') - (b === 'Other') || cmpS(a, b));
    const top = el('div', 'rm-ddtop'); const all = el('button', 'rm-ddall', 'All departments'); all.type = 'button'; all.addEventListener('click', () => set({ d: [] })); top.append(all, el('span', 'rm-ddn', 'Tick one or more. A division ticks all its departments.'));
    const body = el('div', 'rm-ddlist');
    order.forEach((v) => {
      const ds = groups[v]; const n = ds.filter((d) => cur.has(d)).length; const g = el('div', 'rm-ddgrp');
      g.append(cbx(v, 'rm-ddg', n === ds.length, { div: v }, n > 0 && n < ds.length)); ds.forEach((d) => g.append(cbx(d, 'rm-ddi', cur.has(d), { dept: d }))); body.append(g);
    });
    body.addEventListener('change', (ev) => {
      const c = ev.target; const next = new Set(RM.sel().d);
      if (c.dataset.div) groups[c.dataset.div].forEach((d) => (c.checked ? next.add(d) : next.delete(d))); else if (c.dataset.dept) (c.checked ? next.add(c.dataset.dept) : next.delete(c.dataset.dept));
      set({ d: m.depts.filter((d) => next.has(d)) });
    });
    e.replaceChildren(top, body);
  });
  DRAW('rpick', (e) => {
    const m = RM.meta(); if (!m) { e.replaceChildren(); return; } const s = RM.sel(); const cur = new Set(s.r); const pairs = new Set(m.pairs); const D = s.d;
    const recs = m.recs.filter((x) => !D.length || D.some((d) => pairs.has(d + '|' + x.k)) || cur.has(x.k));
    const top = el('div', 'rm-ddtop'); const all = el('button', 'rm-ddall', D.length ? 'All recruiters in ' + dlab(D) : 'All recruiters'); all.type = 'button'; all.addEventListener('click', () => set({ r: [] })); top.append(all, el('span', 'rm-ddn', 'Tick one or more.'));
    const body = el('div', 'rm-ddlist');
    [['Active', recs.filter((x) => x.a)], ['Left or concluded', recs.filter((x) => !x.a)]].forEach(([lab, xs]) => { if (!xs.length) return; const g = el('div', 'rm-ddgrp'); g.append(el('div', 'rm-ddgh', lab)); xs.forEach((x) => g.append(cbx(x.l, 'rm-ddi', cur.has(x.k), { rec: x.k }))); body.append(g); });
    body.addEventListener('change', (ev) => { const c = ev.target; if (!c.dataset.rec) return; const next = new Set(RM.sel().r); c.checked ? next.add(c.dataset.rec) : next.delete(c.dataset.rec); set({ r: m.recs.map((x) => x.k).filter((k) => next.has(k)) }); });
    e.replaceChildren(top, body);
  });
  DRAW('ysel', (sel) => {
    const m = RM.meta(); const s = RM.sel(); const ys = (m && m.years) || [];
    const og = (label, xs) => { const g = document.createElement('optgroup'); g.label = label; xs.forEach((x) => g.append(new Option(x.l, x.k))); return g; };
    sel.replaceChildren(new Option('Past years and custom dates', ''), og('Calendar years', ys.filter((x) => x.k.startsWith('cy'))), og('Fiscal years (October to September)', ys.filter((x) => x.k.startsWith('fy'))), new Option('Custom dates…', 'custom'));
    sel.value = PRESETS.has(s.p) ? '' : s.p.startsWith('c:') ? 'custom' : s.p;
    sel.onchange = () => { const v = sel.value; if (!v) set({ p: 'cy' }); else if (v === 'custom') { const L = m.last; set({ p: `c:${RME.addm(L, -5)}:${L}` }); } else set({ p: v }); };
  });
  DRAW('live', (e) => {
    if (e.dataset.main !== '1') { e.replaceChildren(); return; }
    const st = ingest(); e.replaceChildren(el('span', 'rm-livest' + (st === 'loading' ? ' rm-liveload' : ''), st === 'loading' ? 'Working out the numbers for this selection…' : st === 'error' ? 'Could not load the data for this selection.' : 'Worked out in your browser for this selection.'));
  });
  DRAW('pdlabel', (e) => {
    const m = RM.meta(); const s = RM.sel(); let per = '';
    if (m) { per = (m.periods.find((x) => x.k === s.p) || {}).l || (m.years || []).find((x) => x.k === s.p)?.l || ''; if (!per) { const P_ = RM.period(s.p); per = P_ ? P_.label : ''; } }
    e.textContent = [per, dlab(s.d).replace(/^All/, 'all'), rlab(s.r).replace(/^All/, 'all'), s.g === 'grad' ? 'Graduate Program' : s.g === 'reg' ? 'Regular programme' : '', s.c === 'raw' ? 'raw tracker rows' : ''].filter(Boolean).join(' · ');
  });
  DRAW('spine', (e) => {
    const g = get(e); if (!g) return; const cur = prm().pg; const home = { 'q-plan': 'demand', 'q-dec': 'demand', 'q-next': 'demand', 'q-load': 'team', 'q-stall': 'pipeline', 'q-source': 'sourcing', 'q-left': 'joined', 'q-no': 'offers', 'q-net': 'joined', 'q-hard': 'demand', 'q-panel': 'pipeline', pay: 'sourcing', focus: 'team' }[cur] || cur;
    e.replaceChildren(...g.x.map((n) => { const b = el('button', 'rm-node'); b.type = 'button'; b.dataset.go = n.k; if (home === n.k) b.setAttribute('aria-current', 'page'); const h = el('span', 'rm-nl'); h.append(el('span', 'rm-dot rm-st-' + (n.st || 'none')), document.createTextNode(n.l)); b.append(h, el('span', 'rm-nv', n.v), el('span', 'rm-ns', n.s)); return b; }));
  });
  DRAW('ans', (e) => { const g = get(e); if (!g) return; rich(e, typeof g.x === 'string' ? g.x : g.x.answer); });
  DRAW('hdial', (e) => {
    const g = get(e); if (!g) return; e._xp = null;
    const s = String(typeof g.x === 'string' ? g.x : (g.x && g.x.answer) || ''); const plain = s.replace(/<\/?b>/g, '');
    const mp = s.match(/<b>(\d+(?:\.\d+)?)%<\/b>/); const mn = plain.match(/:\s*([\d,]+) seats closed with a joiner against ([\d,]+) active/);
    const p = mp ? Math.max(0, Math.min(100, +mp[1])) : null; const R = 52, CIRC = 2 * Math.PI * R;
    const sv = (t, a) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); Object.entries(a).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
    const svg = sv('svg', { viewBox: '0 0 128 128', class: 'rm-hdsvg', 'aria-hidden': 'true' });
    svg.append(sv('circle', { cx: 64, cy: 64, r: R, class: 'rm-hdtrack' }));
    if (p) { const arc = sv('circle', { cx: 64, cy: 64, r: R, class: 'rm-hdarc' + (e._hdSeen ? '' : ' rm-hdin'), 'stroke-dasharray': `${((CIRC * p) / 100).toFixed(1)} ${CIRC.toFixed(1)}`, transform: 'rotate(-90 64 64)' }); svg.append(arc); }
    e._hdSeen = 1;
    const wrap = el('div', 'rm-hdial'); const ring = el('div', 'rm-hdring'); const mid = el('div', 'rm-hdmid');
    mid.append(el('b', '', p != null ? mp[1] + '%' : '—'), el('span', '', p != null ? 'fill rate' : 'awaiting data'));
    ring.append(svg, mid); ring.title = plain; ring.setAttribute('role', 'img'); ring.setAttribute('aria-label', plain);
    wrap.append(ring);
    if (mn) { const key = el('div', 'rm-hdkey'); [['rm-hdk-f', mn[1], ' filled'], ['rm-hdk-o', mn[2], ' still open']].forEach(([c, n, t]) => { const k = el('span', 'rm-hdk'); k.append(el('i', c), el('b', '', n), document.createTextNode(t)); key.append(k); }); wrap.append(key); }
    e.replaceChildren(wrap); notes(e, g.b);
  });
  const HSHORT = { 'Interview 1': 'Interview', 'Final interview': 'Final', 'Offers extended': 'Offers' };
  DRAW('hfunnel', (e) => {
    const g = get(e); if (!g) return; e._xp.kind = 'hbars';
    const rows = (g.x.rows || g.x || []).filter((r) => r && r.value != null); const top = d3.max(rows, (r) => r.value) || 0;
    if (!rows.length || !top) { e.replaceChildren(el('p', 'rm-empty', 'Nothing for the filters chosen.')); return; }
    const h = rows.map((r) => Math.max(0.07, Math.sqrt(r.value / top))); const w = el('div', 'rm-hfun');
    rows.forEach((r, i) => {
      const col = el('div', 'rm-hfc'); const a = (1 - h[i]) * 50, b = (1 - (i + 1 < rows.length ? h[i + 1] : h[i])) * 50;
      const shape = el('span', 'rm-hfs'); const fill = el('i'); fill.style.clipPath = `polygon(0 ${a.toFixed(1)}%, 100% ${b.toFixed(1)}%, 100% ${(100 - b).toFixed(1)}%, 0 ${(100 - a).toFixed(1)}%)`; fill.style.background = C(0); fill.style.opacity = (1 - 0.09 * i).toFixed(2); shape.append(fill);
      if (i) { const pv = rows[i - 1].value; const c = el('span', 'rm-hfp', pv ? fmt.pct(r.value / pv) : '—'); c.title = pv ? `${fmt.pct(r.value / pv)} of ${rows[i - 1].label.toLowerCase()} moved on` : ''; shape.append(c); }
      col.append(el('b', 'rm-hfv', fmt.num(r.value)), shape, el('span', 'rm-hfl', HSHORT[r.label] || r.label));
      col.title = `${r.label}: ${fmt.num(r.value)}${r.sub ? ' ' + r.sub : ''}`;
      if (r.q) { qset(col, r.q, 'Funnel · ' + r.label, g.b); col.setAttribute('role', 'button'); col.tabIndex = 0; }
      w.append(col);
    });
    e.replaceChildren(w); notes(e, g.b);
  });
  const HLAB = { w_join: 'joined', w_off: 'offers extended', w_scr: 'screened', join30: 'joining, offer accepted', pipe30: 'expected from pipeline', awaitjoin: 'accepted, not yet joined' };
  DRAW('hstats', (e) => {
    const g = get(e); if (!g) return; e._xp.kind = 'list';
    const items = (g.x.items || g.x || []).slice(0, +(e.dataset.max || 3)); e._xitems = items; const w = el('div', 'rm-hst');
    items.forEach((it) => {
      const c = el('button', 'rm-hsc'); c.type = 'button'; c.append(el('b', '', it.big), el('span', '', HLAB[it.dl] || it.t)); c.title = it.t + (it.sub ? ' · ' + it.sub : '');
      if (it.dl) { c.dataset.dl = 'find|' + it.dl; if (prm().dl === c.dataset.dl) c.classList.add('rm-dlon'); } else if (it.go) c.dataset.go = it.go;
      w.append(c);
    });
    e.replaceChildren(w); if (!items.length) e.append(el('p', 'rm-empty', 'Nothing for the filters chosen.'));
    notes(e, g.b);
  });
  DRAW('kpis', (e) => {
    const g = get(e); if (!g) return; const L = { ok: 'On track', warn: 'Watch', bad: 'Off track' };
    e.replaceChildren(...g.x.kpis.map((k) => { const t = el('div', 'rm-kpi'); t.append(el('span', 'rm-kl', k.l), el('span', 'rm-kv', k.v)); const s = el('span', 'rm-ks'); if (k.st && L[k.st]) s.append(el('span', 'rm-chip rm-chip-' + k.st, L[k.st])); s.append(document.createTextNode(k.s || '')); t.append(s); if (k.q) { qset(t, k.q, k.l, g.b); t.setAttribute('role', 'button'); t.tabIndex = 0; } return t; }));
  });
  DRAW('list', (e) => {
    const g = get(e); if (!g) return; let all = g.x.items || g.x; const mode = e.dataset.trkmode || ''; let closed = 0;
    if (mode && TRK.ok) {
      const ts = all.map((it) => [it, trkState(it.pk)]);
      if (mode === 'hide') { const open = ts.filter(([, s]) => !s.closed); closed = ts.length - open.length; all = open.map(([it]) => it); }
      else all = ts.filter(([, s]) => !s.closed).concat(ts.filter(([, s]) => s.closed)).map(([it]) => it);
    }
    const items = all.slice(0, +(e.dataset.max || 99)); e._xitems = items;
    e.replaceChildren(...items.map((it) => {
      const dk = it.dl && e.dataset.card ? 'find|' + it.dl : ''; const r = el('div', 'rm-item' + (it.go || dk ? ' rm-go' : '') + (dk ? ' rm-dl' : '') + (dk && prm().dl === dk ? ' rm-dlon' : ''));
      if (dk) { r.dataset.dl = dk; r.title = 'Show who is behind this number'; } else if (it.q) qset(r, it.q, (cardTitle(e) ? cardTitle(e) + ' · ' : '') + it.t, g.b); else if (it.go) r.dataset.go = it.go;
      const big = el('span', 'rm-ib', it.big); const t = el('span', 'rm-it');
      if (it.prio) t.append(el('span', 'rm-dot rm-st-' + ({ 1: 'bad', 2: 'warn', 3: 'none' }[it.prio] || 'none')));
      t.append(it.sel ? link(it.sel, it.t) : document.createTextNode(it.t));
      if (it.sub) t.append(el('small', '', it.sub)); if (it.note) t.append(el('small', 'rm-itn', it.note));
      if (mode && it.pk && TRK.ok) trkRow(t, it);
      r.append(big, t);
      if (dk && it.go) { const ar = el('button', 'rm-ia rm-iago', '→'); ar.type = 'button'; ar.dataset.go = it.go; ar.title = 'Open the page'; r.append(ar); } else if (it.go) r.append(el('span', 'rm-ia', '→'));
      return r;
    }));
    if (!items.length) e.append(el('p', 'rm-empty', 'Nothing for the filters chosen.'));
    if (mode === 'hide') { const rest = (g.x.total || all.length) - closed - items.length; if (rest > 0) e.append(el('p', 'rm-note', rest + ' more in the decision list.')); if (closed) e.append(el('p', 'rm-note', closed + ' marked handled, snoozed or not ours.')); }
    if (g.x.more && !e.dataset.max) e.append(el('p', 'rm-note', `${g.x.more} more in the decision list.`));
    if (g.x.note) e.append(el('p', 'rm-note', g.x.note));
    notes(e, g.b);
  });
  DRAW('hbars', (e) => {
    const g = get(e); if (!g) return; const rows = (g.x.rows || g.x.by || g.x).slice(0, +(e.dataset.max || 99)); const f = fmt[e.dataset.fmt || 'num'];
    const max = e.dataset.max1 ? 1 : d3.max(rows, (r) => r.value) || 1; const col = C(+(e.dataset.color || 0));
    const w = el('div', 'rm-hbars');
    const ct = cardTitle(e);
    rows.forEach((r) => { const row = el('div', 'rm-hrow'); pickable(row, r.pick); const lab = el('span', 'rm-hl', r.label); lab.title = r.label; const tr = el('span', 'rm-ht'); const b = el('span', 'rm-hb'); b.style.width = Math.max(0.5, (100 * (r.value || 0)) / max) + '%'; b.style.background = col; tr.append(b); const v = el('span', 'rm-hv'); const vb = el('b', '', f(r.value)); v.append(vb, el('small', '', r.sub ? ' ' + r.sub : '')); row.append(lab, tr, v);
      if (r.q) { const ql = (ct ? ct + ' · ' : '') + r.label; if (row.dataset.pick) { qset(vb, r.q, ql, g.b); vb.classList.add('rm-qv'); vb.setAttribute('role', 'button'); vb.tabIndex = 0; } else { qset(row, r.q, ql, g.b); row.classList.add('rm-qrow'); } }
      w.append(row); });
    e.replaceChildren(w); if (!rows.length) e.append(el('p', 'rm-empty', 'Nothing for the filters chosen.'));
    if (g.x.note) e.append(el('p', 'rm-note', g.x.note));
    notes(e, g.b);
  });
  DRAW('board', (e) => {
    const g = get(e); if (!g) return; const rows = g.x.rows.slice(0, +(e.dataset.max || 99)); const max = d3.max(g.x.rows, (r) => r.plan) || 1;
    const w = el('div', 'rm-hbars');
    rows.forEach((r) => { const row = el('div', 'rm-hrow'); pickable(row, ['d', r.dept]); row.append(el('span', 'rm-hl', r.dept));
      const tr = el('span', 'rm-ht rm-board'); tr.style.width = Math.max(3, (100 * r.plan) / max) + '%'; const seg = (v, cls, t) => { const s = el('span', 'rm-bs ' + cls); s.style.width = Math.max(0, (100 * v) / r.plan) + '%'; s.title = t; return s; };
      const sf = seg(r.filled, 'rm-s-fill', `${r.filled} filled`), se = seg(Math.min(r.exp, Math.max(0, r.plan - r.filled)), 'rm-s-exp', `${fmt.f1(r.exp)} expected in 90 days`); sf.style.background = C(0); se.style.background = C(0);
      tr.append(sf, se, seg(Math.min(r.hold, Math.max(0, r.plan - r.filled - r.exp)), 'rm-s-hold', `${r.hold} seats on hold`));
      const outer = el('span', 'rm-ht rm-ht-clear'); outer.append(tr);
      const v = el('span', 'rm-hv'); const vb = el('b', '', `${fmt.num(r.filled)} / ${fmt.num(r.plan)}`); v.append(vb, el('small', '', r.gap > 0.5 ? ` gap ${fmt.num(r.gap)}` : ' on track')); if (r.q && r.filled) { qset(vb, r.q, 'Seats filled · ' + r.dept, g.b); vb.classList.add('rm-qv'); vb.setAttribute('role', 'button'); vb.tabIndex = 0; } row.append(outer, v); w.append(row); });
    e.replaceChildren(w, legend([['Filled', C(0)], ['Expected in 90 days', C(0), 'rm-sw-exp'], ['On hold', '', 'rm-sw-hold'], ['Plan = bar length', '', 'rm-sw-plan']]));
    if (g.x.rows.length > rows.length) e.append(el('p', 'rm-note', `${g.x.rows.length - rows.length} smaller departments are in Demand.`));
    notes(e, g.b);
  });
  DRAW('load', (e) => {
    const g = get(e); if (!g) return; const rows = g.x.rows.slice(0, +(e.dataset.max || 99)); const max = d3.max(g.x.rows, (r) => Math.max(r.seats, r.idle)) || 1;
    const w = el('div', 'rm-hbars');
    rows.forEach((r) => { const row = el('div', 'rm-hrow'); pickable(row, ['r', r.rec]); row.append(el('span', 'rm-hl', r.name));
      const tr = el('span', 'rm-ht'); const b = el('span', 'rm-hb'); b.style.width = (100 * r.seats) / max + '%'; b.style.background = r.active ? C(0) : 'var(--cds-chart-muted)'; tr.append(b);
      const i = el('span', 'rm-idle'); i.style.width = (100 * r.idle) / max + '%'; tr.append(i); if (g.x.avg) { const m = el('span', 'rm-avg'); m.style.left = (100 * g.x.avg) / max + '%'; tr.append(m); }
      const v = el('span', 'rm-hv'); v.append(el('b', '', fmt.f1(r.seats)), el('small', '', ` seats · ${r.inproc} in process · ${r.idle} idle`)); row.append(tr, v); w.append(row); });
    e.replaceChildren(w, legend([['Active seats (weighted share)', C(0)], ['Positions idle 30+ days', '', 'rm-sw-idle'], ['Team average', '', 'rm-sw-avg']]));
  });
  DRAW('wf', (e) => {
    const g = get(e); if (!g) return; const x = g.x; if (!x.n) { e.replaceChildren(el('p', 'rm-empty', 'No hires with step dates for the filters chosen.')); return; }
    const tot = d3.sum(x.steps, (s) => s.v) || 1; const worst = x.steps.slice(0, 6).reduce((a, s) => (s.v > a.v ? s : a), { v: -1 });
    const wrap = el('div', 'rm-wfw'); const bar = el('div', 'rm-wf');
    x.steps.forEach((s, i) => { if (!s.v) return; const sg = el('span', 'rm-wfs' + (s === worst ? ' rm-wf-worst' : '')); sg.style.width = (100 * s.v) / tot + '%'; sg.style.background = C(i); sg.style.color = lumOf(C(i)) > 0.5 ? '#131722' : '#FFFFFF'; if (s.v / tot > 0.07) sg.textContent = fmt.days(s.v); qset(sg, s.q, 'Where the days go · ' + s.l, g.b); sg.addEventListener('mousemove', (ev) => tip(e).show(ev, s.l, [[C(i), 'Median', fmt.days(s.v)]].concat(s.q ? [['', 'Hires with this step', fmt.num(s.q.n)], ['', 'Click', 'to list them']] : []))); sg.addEventListener('mouseleave', () => tip(e).hide()); bar.append(sg); });
    const mk = (at, cls, label) => { const m = el('span', 'rm-wfm ' + cls); m.style.left = Math.min(100, (100 * at) / tot) + '%'; m.append(el('span', '', label)); return m; };
    wrap.append(bar, mk(x.sla, 'rm-wfm-t', `target ${fmt.num(x.sla)} d`), mk(x.to_offer, 'rm-wfm-o', `offer at ${fmt.days(x.to_offer)}`));
    e.replaceChildren(wrap, legend(x.steps.map((s, i) => [`${s.l} ${fmt.days(s.v)}`, C(i)])), el('p', 'rm-note', `Medians for ${fmt.num(x.n)} hires. Medians of steps do not add up to the median journey (${fmt.days(x.tth)} screening → offer), because few hires take the longest route at every step.`));
    notes(e, g.b);
  });
  DRAW('vbars', (e) => {
    const g = get(e); if (!g) return; const x = g.x; const H = 160;
    const tot = x.cats.map((_, i) => (x.stacked ? d3.sum(x.series, (s) => s.v[i] || 0) : d3.max(x.series, (s) => s.v[i] || 0)));
    const max = d3.max(tot) || 1; const w = el('div', 'rm-vbars'); w.style.height = H + 30 + 'px';
    x.cats.forEach((c, i) => { const col = el('div', 'rm-vc'); const stack = el('div', 'rm-vs' + (x.stacked ? '' : ' rm-vs-g'));
      x.series.forEach((s) => { const v = s.v[i] || 0; const b = el('span', 'rm-vb'); b.style.height = (H * v) / max + 'px'; b.style.background = C(s.c); const mk_ = (s.qk || x.keys || [])[i]; if (s.q && v > 0 && mk_) qset(b, s.q, [cardTitle(e), s.n, c].filter(Boolean).join(' · '), g.b, { m: mk_, n: v }); stack.append(b); });
      if (x.labels && x.labels[i]) col.append(el('span', 'rm-vl', x.labels[i])); col.append(stack, el('span', 'rm-vx', c));
      col.addEventListener('mousemove', (ev) => tip(e).show(ev, c, x.series.map((s) => [C(s.c), s.n, x.fmt === 'pct' ? fmt.pct(s.v[i]) : fmt.num(s.v[i] || 0)]).concat(x.labels && x.labels[i] ? [['', x.lname || 'Acceptance', x.labels[i]]] : []))); col.addEventListener('mouseleave', () => tip(e).hide()); w.append(col); });
    e.replaceChildren(w, legend(x.series.map((s) => [s.n, C(s.c)]))); if (x.note) e.append(el('p', 'rm-note', x.note));
    notes(e, g.b);
  });
  DRAW('stack', (e) => {
    const g = get(e); if (!g) return; const rows = g.x.rows || g.x.stack || g.x; const abs = e.dataset.mode === 'abs';
    const max = abs ? d3.max(rows, (r) => d3.sum(r.parts, (p) => p.v)) || 1 : 1; const w = el('div', 'rm-hbars');
    rows.forEach((r) => { const tot = d3.sum(r.parts, (p) => p.v) || 1; const row = el('div', 'rm-hrow'); const hl_ = el('span', 'rm-hl', r.label); hl_.title = r.label; row.append(hl_); const tr = el('span', 'rm-ht rm-stk'); tr.style.width = abs ? (100 * tot) / max + '%' : '100%';
      const ct_ = cardTitle(e); r.parts.forEach((p) => { if (!p.v) return; const s = el('span', 'rm-bs'); s.style.width = (100 * p.v) / tot + '%'; s.style.background = C(p.c); if (p.q) qset(s, p.q, [ct_, r.label, p.n].filter(Boolean).join(' · '), g.b); tr.append(s); });
      tr.addEventListener('mousemove', (ev) => tip(e).show(ev, r.label, r.parts.map((p) => [C(p.c), p.n, (abs ? fmt.f1(p.v) : fmt.num(p.v)) + (abs ? '' : ' · ' + fmt.pct(p.v / tot))]))); tr.addEventListener('mouseleave', () => tip(e).hide());
      const outer = el('span', 'rm-ht rm-ht-clear'); outer.append(tr); row.append(outer, el('span', 'rm-hv', abs ? fmt.f1(tot) : fmt.num(tot))); w.append(row); });
    e.replaceChildren(w, legend((rows[0] || { parts: [] }).parts.map((p) => [p.n, C(p.c)])));
    notes(e, g.b);
  });
  function drawTable(e, T, b, o) {
    o = o || {}; const p = prm(); let rows = T.rows;
    const s = RM.sel(); const DS = new Set(s.d), RS = new Set(s.r); const G = s.g === 'grad' ? 'Graduate Program' : s.g === 'reg' ? 'Regular' : '';
    if (o.filter) rows = rows.filter((r) => (!DS.size || !('dept' in r) || DS.has(r.dept) || r.dept === '') && (!RS.size || !('rec' in r) || RS.has(r.rec)) && (!G || !('prog' in r) || r.prog === G));
    if (o.period) { if (PRESETS.has(s.p)) rows = rows.filter((r) => !('pp' in r) || String(r.pp).split(' ').includes(s.p)); else { const P_ = RM.period(s.p); if (P_) rows = rows.filter((r) => !('m' in r) || P_.ms.has(r.m)); } }
    if (o.month) rows = rows.filter((r) => r.m === RM.pick('mo'));
    if (o.week) rows = rows.filter((r) => r.wk === RM.pick('wk'));
    if (e._tk !== o.key) { e._tk = o.key; e._sort = null; }
    const st = e._sort || (e._sort = { k: null, desc: true, q: '' });
    const box = el('div', 'rm-tablebox'); e.replaceChildren(...(o.head || []));
    if (rows.length > 15) { const s = el('input', 'rm-search'); s.type = 'search'; s.placeholder = 'Search'; s.setAttribute('aria-label', 'Search table'); s.value = st.q; s.addEventListener('input', () => { st.q = s.value; dash.draw(e.getAttribute('data-draw')); setTimeout(() => { const n = e.querySelector('.rm-search'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 0); }); e.append(s); }
    const q = st.q.trim().toLowerCase(); let rs = q ? rows.filter((r) => T.cols.some((c) => String(r[c.k] ?? '').toLowerCase().includes(q))) : rows.slice();
    if (st.k) { const c = T.cols.find((x) => x.k === st.k); const sk = (c && c.sk) || st.k; rs.sort((a, b2) => { const va = a[sk], vb = b2[sk]; const dd = c && (c.n || c.sk) ? (+va || 0) - (+vb || 0) : String(va ?? '').localeCompare(String(vb ?? '')); return st.desc ? -dd : dd; }); }
    e._xrows = rs; const tb = el('table', 'rm-table'); const hr = el('tr');
    T.cols.forEach((c) => { const th = el('th', c.n ? 'rm-num' : ''); if (T.nosort) { th.append(el('span', 'rm-sort rm-nosort', c.l)); hr.append(th); return; } const bt = el('button', 'rm-sort', c.l); bt.type = 'button'; if (st.k === c.k) th.setAttribute('aria-sort', st.desc ? 'descending' : 'ascending'); bt.addEventListener('click', () => { if (st.k === c.k) st.desc = !st.desc; else { st.k = c.k; st.desc = !!c.n; } dash.draw(e.getAttribute('data-draw')); }); th.append(bt); hr.append(th); });
    const th = el('thead'); th.append(hr); tb.append(th); const body = el('tbody');
    const ct = cardTitle(e); const c0 = T.cols[0] ? T.cols[0].k : '';
    rs.forEach((r) => { const tr = el('tr', r.grp ? 'rm-grp' : ''); if (r.mp) { tr.dataset.mp = r.mp; tr.title = 'Show this company in detail below'; } else if (r.q) { qset(tr, r.q, (ct ? ct + ' · ' : '') + [r.pos, r.team].filter(Boolean).join(' · '), b); tr.classList.add('rm-qtr'); } else if (r.sel) { tr.dataset.sel = r.sel; tr.title = 'Open the profile'; }
      T.cols.forEach((c) => { const v = r[c.k]; if (c.tone) { const td = el('td'); td.append(chip(fmt.txt(v), RISK[v] || 'none')); tr.append(td); return; } const td = el('td', c.n ? 'rm-num' : '', c.f ? fmt[c.f](v) : fmt.txt(v)); if (c.q && typeof v === 'number' && v > 0 && !r.q) { qset(td, c.q, [ct, fmt.txt(r[c0]), c.l].filter(Boolean).join(' · '), b, Object.assign(r.mk ? { m: r.mk } : {}, r.qw ? { w: Object.assign({}, c.q.w || {}, r.qw) } : {})); td.classList.add('rm-qtd'); } tr.append(td); }); body.append(tr); });
    tb.append(body); box.append(tb); e.append(box);
    if (!rs.length) e.append(el('p', 'rm-empty', 'No rows for the filters chosen.'));
    if (b) notes(e, o.filter ? { ...b, noD: false, noR: false, noGall: false } : b);
    return rs;
  }
  DRAW('table', (e) => { const g = get(e); if (!g) return; drawTable(e, g.x, g.b, { filter: !!e.dataset.filter, period: !!e.dataset.period, month: !!e.dataset.mfilter, week: !!e.dataset.wfilter, key: e.dataset.k + (e.dataset.mfilter ? RM.pick('mo') : '') + (e.dataset.wfilter ? RM.pick('wk') : '') }); if (g.x.hcm) e.append(el('p', 'rm-note', 'Headcount as of ' + g.x.hcm + ' (latest headcount file). Openings are the open requisitions today.')); if (g.x.note) e.append(el('p', 'rm-note', g.x.note)); });
  const picker = (kind, all) => (s) => { const m = RM.meta(); const L = m ? (kind === 'mo' ? m.months : m.weeks) : []; s.replaceChildren(...L.slice().reverse().map((x) => new Option(x.l, x.k))); s.value = RM.pick(kind); s.onchange = () => { const o = {}; o[kind] = s.value; set(o); }; };
  DRAW('mosel', picker('mo')); DRAW('wksel', picker('wk'));
  let dlSrc = null;
  const DLCOLS = {
    fe: [['d', 'Step date'], ['stage', 'Step'], ['outcome', 'Result at the step'], ['source', 'Source']],
    fl: [['fd', 'First step'], ['stage', 'Furthest step'], ['ld', 'Furthest step date'], ['end', 'How it ended'], ['source', 'Source']],
    stl: [['waiting', 'Waiting for'], ['since', 'Since'], ['days', 'Days waiting', 1]],
    tth: [['d', 'Offer date'], ['scr_to_offer', 'Screening → offer (days)', 1]],
    stp: [['d', 'Offer date'], ['v', 'Days at this step', 1]],
    o: [['ext', 'Offer extended'], ['status', 'Offer status'], ['doj', 'Joining date'], ['source', 'Source'], ['exp', 'Experience']],
    ap: [['level', 'Approval'], ['outcome', 'Outcome'], ['req', 'Requested'], ['done', 'Decided'], ['days', 'Days', 1]],
    rs: [['m', 'Month'], ['stage', 'Step'], ['kind', 'Type'], ['reason', 'Reason'], ['raw', 'As written in the tracker']],
    qh: [['doj', 'Joined'], ['dol', 'Left'], ['days', 'Days at the company', 1], ['source', 'Source']],
    lvf: [['dol', 'Left'], ['ten', 'Time at the company'], ['reason', 'Exit reason']],
    fa: [['doj', 'Joining date'], ['bucket', 'Joins in']],
    wv: [['d', 'Step date'], ['stage', 'Step']],
    dv: [['d', 'Step date'], ['stage', 'Step'], ['outcome', 'Result at the step']],
    cp: [['d', 'Date'], ['stage', 'Step'], ['employer', 'Current employer']],
    tq: [['issue', 'What to fix'], ['fix', 'How']],
  };
  const SORTBY = { fe: 'd', stl: 'days', tth: 'd', stp: 'v', o: 'ext', ap: 'req', fl: 'fd', rs: 'm', qh: 'dol', lvf: 'dol', fa: 'doj', tq: 'issue', wv: 'd', dv: 'd', cp: 'd' };
  const STNAME = { 'Final Interview': 'Final interview', 'Offer (tracker)': 'Offer', 'Hired (tracker)': 'Hired' };
  function drillXp() {
    const w = el('span', 'rm-xp rm-xpd'); w.hidden = !RM.dlOK;
    const xl = el('button', 'rm-xpx', 'Export to Excel'); xl.type = 'button'; xl.dataset.xp = 'xlsx'; xl.title = 'Download this list as an Excel file';
    const mb = el('button', 'rm-xpbtn', 'More'); mb.type = 'button'; mb.dataset.xpm = ''; mb.setAttribute('aria-haspopup', 'menu'); mb.setAttribute('aria-expanded', 'false'); mb.title = 'Other formats';
    const mn = el('span', 'rm-xpmenu'); mn.setAttribute('role', 'menu'); mn.hidden = true;
    [['csv', 'CSV'], ['pdf', 'PDF'], ['docx', 'Word (.docx)']].forEach(([k, l]) => { const b = el('button', '', l); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.dataset.xp = k; mn.append(b); });
    w.append(xl, mb, mn); return w;
  }
  RM.drillQUse = (e) => drillQ(e);
  RM.people = (q) => {
    if (RM.ensureDL() !== 'ok') return null; const res = RME.drill(q, RM.sel(), q.pg, q.pv); if (!res) return [];
    const X = RME.dlx(); const C_ = X.C; const K_ = X['k_' + (q.t === 'qh' || q.t === 'fa' ? 'o' : q.t)];
    return res.rows.map((z, j) => {
      const i = q.t === 'qh' || q.t === 'fa' ? z.oi : res.idx[j]; const ci = z.c !== undefined && ['fe', 'ap', 'fl', 'rs', 'tq', 'wv', 'dv', 'cp'].includes(q.t) ? z.c : K_ ? K_.c[i] : -1; const p = ci >= 0 ? C_[ci] : null;
      const r = Object.assign({}, z, { name: ((q.t === 'o' || q.t === 'qh' || q.t === 'fa') && K_.nm[i]) || (p && p.n) || '(no name)', pos: z.pos || (p && p.pos) || '', team: z.team || (p && p.team) || '', rec: z.rec || (p && p.rec) || '' });
      if (q.t === 'lvf') r.name = z.n || '(no name)';
      return r;
    });
  };
  RM.ensureDL = () => {
    const g = DATA('remake_dl'); if (g.status === 'locked' || g.status === 'error') return g.status; if (g.status !== 'ok') return 'loading';
    const li = ingest(); if (li !== 'ok') return li; if (g.data !== dlSrc) { RME.addDrill(g.data); dlSrc = g.data; } return 'ok';
  };
  function drillQ(e) {
    let q = null; try { q = JSON.parse(prm().dq || ''); } catch (err) { q = null; }
    if (!q || !q.t) { e.replaceChildren(); return; }
    const head = (txt) => { const h = el('div', 'rm-drillhead'); h.append(el('b', '', q.l || 'Who is behind this number'), el('span', 'rm-drilln', txt || '')); if (txt) h.append(drillXp()); const x = el('button', 'rm-drillx', 'Close ×'); x.type = 'button'; x.dataset.dlclose = '1'; h.append(x); return h; };
    const g = DATA('remake_dl');
    if (g.status === 'error') { e.replaceChildren(head(), failed()); return; }
    if (g.status === 'locked') { e.replaceChildren(head()); const n = el('div'); lockNote(n); e.append(n); return; }
    if (g.status !== 'ok') { e.replaceChildren(head(), el('p', 'rm-note', 'Loading the names…')); return; }
    const li = ingest(); if (li !== 'ok') { e.replaceChildren(head(), el('p', 'rm-note', li === 'error' ? 'Could not load the data for this list.' : 'Loading the names…')); return; }
    if (g.data !== dlSrc) { RME.addDrill(g.data); dlSrc = g.data; }
    const s = RM.sel(); const res = RME.drill(q, s, q.pg, q.pv);
    if (!res) { e.replaceChildren(head(), el('p', 'rm-empty', 'No list for this number.')); return; }
    const X = RME.dlx(); const C_ = X.C; const K_ = X['k_' + (q.t === 'qh' || q.t === 'fa' ? 'o' : q.t)];
    const dims = q.sc || ''; const scope = [];
    if (q.m) scope.push(RME.ml ? RME.ml(q.m) : q.m); else if (dims.includes('p') && q.on) { const P_ = RM.period(s.p); if (P_) scope.push(P_.label); }
    if (dims.includes('d') && s.d.length) scope.push(dlab(s.d)); if (dims.includes('r') && s.r.length) scope.push(rlab(s.r));
    if (!q.ng && s.g) scope.push(s.g === 'grad' ? 'Graduate Program' : 'Regular programme'); if (s.c === 'raw' && q.u) scope.push('raw tracker rows');
    const PT = { ol: 'positions', dec: 'positions', rq: 'requisitions', rqf: 'requisitions', rqo: 'requisitions', rqc: 'requisitions' }[q.t];
    if (q.t === 'pn' || q.t === 'pn1') {
      const who = q.t === 'pn1' ? 'who' : 'panelist';
      const rows = res.rows.map((z) => ({ m: z.m, team: z.team || '', stage: STNAME[z.stage] || z.stage || '', outcome: z.outcome || '', who: z[who] || 'Not recorded', n: +z.n || 0 }));
      rows.sort((a, b) => (a.m < b.m ? 1 : a.m > b.m ? -1 : b.n - a.n));
      const cols = [{ k: 'm', l: 'Month' }, { k: 'team', l: 'Team' }, { k: 'stage', l: 'Step' }, { k: 'outcome', l: 'Result' }, { k: 'who', l: 'Interviewer' }, { k: 'n', l: 'Interviews', n: 1 }];
      const T = { title: q.l, cols, rows }; e._xp = { kind: 'table', x: T, b: null };
      const tot = rows.reduce((a, r) => a + r.n, 0);
      const hd = [head(' · ' + fmt.num(tot) + (tot === 1 ? ' interview' : ' interviews') + ' in ' + fmt.num(rows.length) + (rows.length === 1 ? ' line' : ' lines') + ' of the panel sheet')];
      if (scope.length) hd.push(el('p', 'rm-note', 'For ' + scope.join(' · ') + '.'));
      if (q.n !== undefined && q.n !== tot) hd.push(el('p', 'rm-split', `The number on the page is ${fmt.num(q.n)}; ${fmt.num(tot)} are listed.`));
      drawTable(e, T, null, { filter: false, period: false, key: 'q' + prm().dq, head: hd }); return;
    }
    if (PT) {
      const pk = (z) => 'p' + String(z.pos || '').trim().toLowerCase() + '|' + String(z.team || '').trim().toLowerCase();
      const PC = {
        ol: [['seats', 'Seats', 1], ['owner', 'Working on it'], ['age_days', 'Days open', 1], ['in_process', 'In process', 1], ['last', 'Last activity'], ['fill_txt', 'Expected to fill']],
        dec: [['seats', 'Seats', 1], ['owner', 'Working on it'], ['age_days', 'Days open', 1], ['cat', 'Why it is listed']],
        rq: [['dept', 'Department'], ['rec', 'Recruiter'], ['opened', 'Opened'], ['ended', 'Closed or joined'], ['status', 'Status'], ['ctype', 'How it closed']],
        rqf: [['dept', 'Department'], ['type', 'Type'], ['req_date', 'Requisition date'], ['doj', 'Joined'], ['fill_days', 'Days to fill', 1]],
        rqo: [['dept', 'Department'], ['openings', 'Openings', 1], ['req_date', 'Requisition date'], ['age_days', 'Days open', 1], ['hod', 'Head of department'], ['hold', 'Status'], ['type', 'Type']],
        rqc: [['dept', 'Department'], ['md', 'Joined (month)'], ['fill_days', 'Days to fill', 1]],
      }[q.t];
      const rows = res.rows.map((z) => { const r = { sel: pk(z), pos: z.pos || '', team: z.team || '' }; PC.forEach(([k]) => { r[k] = k === 'last' ? (typeof z.last_date === 'string' ? z.last_date + ' (' + (z.last_stage || '') + ')' : 'none logged') : z[k]; }); Object.keys(r).forEach((k) => { if (typeof r[k] === 'number' && isNaN(r[k])) r[k] = null; }); return r; });
      const sk = { ol: 'age_days', dec: 'age_days', rq: 'ended', rqf: 'doj', rqo: 'age_days', rqc: 'fill_days' }[q.t]; rows.sort((a, b) => { const va = a[sk], vb = b[sk]; if (va == null) return 1; if (vb == null) return -1; return va < vb ? 1 : va > vb ? -1 : 0; });
      const cols = [{ k: 'pos', l: 'Position' }, { k: 'team', l: 'Team' }].concat(PC.map(([k, l, n]) => (n ? { k, l, n: 1 } : { k, l })));
      const T = { title: q.l, cols, rows }; e._xp = { kind: 'table', x: T, b: null };
      const seats = q.sum ? rows.reduce((a, r) => a + (+r[q.sum] || 0), 0) : null;
      const hd = [head(' · ' + fmt.num(rows.length) + ' ' + (rows.length === 1 ? PT.slice(0, -1) : PT) + (seats !== null ? ' · ' + fmt.num(seats) + (q.sum === 'openings' ? ' openings' : ' seats') : '') + ' · click one for its candidates')];
      if (scope.length) hd.push(el('p', 'rm-note', 'For ' + scope.join(' · ') + '.'));
      const got = seats !== null ? seats : rows.length; if (q.n !== undefined && q.n !== got) hd.push(el('p', 'rm-split', `The number on the page is ${fmt.num(q.n)}; ${fmt.num(got)} are listed.`));
      drawTable(e, T, null, { filter: false, period: false, key: 'q' + prm().dq, head: hd }); return;
    }
    const rows = res.rows.map((z, j) => {
      const i = q.t === 'qh' || q.t === 'fa' ? z.oi : res.idx[j]; const ci = z.c !== undefined && ['fe', 'ap', 'fl', 'rs', 'tq', 'wv', 'dv', 'cp'].includes(q.t) ? z.c : K_ ? K_.c[i] : -1; const p = ci >= 0 ? C_[ci] : null;
      const r = { sel: p && p.pf ? p.k : null, name: ((q.t === 'o' || q.t === 'qh' || q.t === 'fa') && K_.nm[i]) || (q.t === 'tq' && z.name) || (p && p.n) || '(no name)', pos: z.pos || (p && p.pos) || '', team: z.team || (p && p.team) || '', rec: z.rec || (p && p.rec) || '', now: (p && p.out) || '' };
      if (q.t === 'lvf') { r.name = z.n || '(no name)'; r.sel = z.k || null; r.rec = ''; }
      if (q.t === 'qh' || q.t === 'fa') { const o_ = (RME.table && RME.table('o')) || []; const oz = o_[i] || {}; r.pos = oz.pos || r.pos; r.team = oz.team || r.team; }
      if (K_ && K_.d) r.d = K_.d[i]; if (K_ && K_.since) r.since = K_.since[i];
      (DLCOLS[q.t] || []).forEach(([k]) => { if (!(k in r)) r[k] = k === 'v' ? z[q.nn] : z[k]; });
      ['ext', 'doj', 'resp'].forEach((k) => { if (typeof r[k] === 'string') r[k] = r[k].slice(0, 10); });
      if (r.stage) r.stage = STNAME[r.stage] || r.stage;
      Object.keys(r).forEach((k) => { if (typeof r[k] === 'number' && isNaN(r[k])) r[k] = null; });
      return r;
    });
    const sk = SORTBY[q.t]; rows.sort((a, b) => { const va = a[sk], vb = b[sk]; if (va == null && vb == null) return 0; if (va == null) return 1; if (vb == null) return -1; return va < vb ? 1 : va > vb ? -1 : 0; });
    const cols = [{ k: 'name', l: q.t === 'lvf' || q.t === 'qh' ? 'Name' : 'Candidate' }, { k: 'pos', l: q.t === 'lvf' ? 'Designation' : 'Position' }, { k: 'team', l: 'Team' }].concat(q.t === 'lvf' ? [] : [{ k: 'rec', l: 'Recruiter' }]).concat((DLCOLS[q.t] || []).map(([k, l, n]) => (n ? { k, l, n: 1 } : { k, l }))).concat(['o', 'qh', 'lvf', 'fa'].includes(q.t) ? [] : [{ k: 'now', l: 'Where they are now' }]);
    const T = { title: q.l, cols, rows }; e._xp = { kind: 'table', x: T, b: null };
    const nTxt = ' · ' + fmt.num(rows.length) + (rows.length === 1 ? ' person' : ' people') + (rows.some((r) => r.sel) ? ' · click a name for the profile' : '');
    const hd = [head(nTxt)]; if (scope.length) hd.push(el('p', 'rm-note', 'For ' + scope.join(' · ') + '.'));
    if (q.n !== undefined && q.n !== rows.length) hd.push(el('p', 'rm-split', `The number on the page is ${fmt.num(q.n)}; ${fmt.num(rows.length)} are listed.`));
    drawTable(e, T, null, { filter: false, period: false, key: 'q' + prm().dq, head: hd });
  }
  DRAW('drill', (e) => {
    if (prm().dl === 'find|q') { if (window.EV && EV.panel(e)) return; drillQ(e); RM.fxInject(e); return; }
    const [card, k] = String(prm().dl || '').split('|'); if (card !== e.dataset.card || !k) { e.replaceChildren(); return; }
    const st = RM.status('remake_people'); if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st === 'locked') { lockNote(e); return; }
    if (st !== 'ok') { e.replaceChildren(el('p', 'rm-note', 'Loading names…')); return; }
    const bk = RM.block('remake_people', k); if (!bk || !bk.x) { e.replaceChildren(el('p', 'rm-empty', 'No list for this number.')); return; }
    const T = bk.x; e._xp = { kind: 'table', x: T, b: bk };
    const h = el('div', 'rm-drillhead'); const t = el('b', '', T.title || ''); const n = el('span', 'rm-drilln', ''); const x = el('button', 'rm-drillx', 'Close ×'); x.type = 'button'; x.dataset.dlclose = '1';
    h.append(t, n, drillXp(), x); const head = [h]; if (T.note) head.push(el('p', 'rm-note', T.note));
    const rs = drawTable(e, T, null, { filter: true, period: false, key: k, head });
    n.textContent = ' · ' + fmt.num(rs.length) + (rs.length === 1 ? ' row' : ' rows') + (rs.some((r) => r.sel) ? ' · click a name for the profile' : '');
  });
  const TYPES = { pos: 'Positions', team: 'Teams', dept: 'Departments', rec: 'Recruiters', pan: 'Interviewers', emp: 'Employers', inst: 'Institutes', deg: 'Degrees', cand: 'Candidates', left: 'Leavers' };
  const ORDER = ['pos', 'team', 'dept', 'rec', 'pan', 'emp', 'inst', 'deg', 'cand', 'left'];
  const ORG = { e: 1, u: 1, g: 1 };
  const sx = { q: '', ft: '', cache: null, cc: new Map() };
  RM.sx = sx;
  function sindex() {
    const g = DATA('remake_search'); if (g.status !== 'ok') return null;
    const gp = LK.priv ? DATA('remake_search_p') : null; const pd = gp && gp.status === 'ok' ? gp.data : null;
    if (!sx.cache || sx.cache.src !== g.data || sx.cache.psrc !== pd) {
      const by = new Map(); const pp = new Map();
      const mk = (r) => { const o = { t: r.t, k: r.k, n: String(r.n), s: String(r.s || ''), x: r.x, o: +r.o || 0 }; o.nl = o.n.toLowerCase(); o.h = o.nl + ' ' + o.s.toLowerCase(); by.set(o.k, o); return o; };
      const rows = g.data.map(mk);
      if (pd) pd.forEach((r) => { if (r.t === 'pp') pp.set(r.k, r.x); else rows.push(mk(r)); });
      sx.cache = { src: g.data, psrc: pd, rows, by, pp, locked: !pd };
    }
    return sx.cache;
  }
  function cindex(id) {
    const g = DATA(id); if (g.status !== 'ok') return null; let c = sx.cc.get(id);
    if (!c || c.src !== g.data) { const m = new Map(); g.data.forEach((r) => m.set(r.k, r.x)); c = { src: g.data, m }; sx.cc.set(id, c); }
    return c.m;
  }
  DRAW('sres', (e) => {
    const st = RM.status('remake_search');
    if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st !== 'ok') { e.replaceChildren(el('p', 'rm-note', 'Loading the search list…')); return; }
    const I = sindex(); const q = sx.q.trim().toLowerCase(); const sel = prm().sel || '';
    if (q.length < 2 && prm().dl) { e.replaceChildren(); return; }
    if (q.length < 2) {
      const c = {}; I.rows.forEach((r) => { c[r.t] = (c[r.t] || 0) + 1; });
      e.replaceChildren(el('p', 'rm-note', (I.locked ? 'Candidate, leaver and interviewer records are restricted. ' : '') + 'Type at least two letters. Searches ' + ORDER.filter((t) => c[t]).map((t) => fmt.num(c[t]) + ' ' + TYPES[t].toLowerCase()).join(', ') + '. Candidates and interviewers are those with a step in the last 24 months.'));
      return;
    }
    const toks = q.split(/\s+/).filter(Boolean); const hits = [];
    for (const r of I.rows) {
      if (sx.ft && !(r.t === sx.ft || (sx.ft === 'team' && r.t === 'dept') || (sx.ft === 'org' && (r.t === 'emp' || r.t === 'inst' || r.t === 'deg')) || (sx.ft === 'cand' && r.t === 'left'))) continue;
      if (!toks.every((t) => r.h.includes(t))) continue;
      const sc = r.nl.startsWith(q) ? 0 : (' ' + r.nl).includes(' ' + q) ? 1 : r.nl.includes(q) ? 2 : toks.every((t) => r.nl.includes(t)) ? 3 : 4;
      hits.push([sc, r.o, r]);
    }
    hits.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2].n.localeCompare(b[2].n));
    const per = sx.ft ? 80 : 6; const groups = new Map(); hits.forEach((h) => { const t = h[2].t; if (!groups.has(t)) groups.set(t, []); groups.get(t).push(h[2]); });
    const out = [];
    ORDER.forEach((t) => {
      const g = groups.get(t); if (!g) return;
      out.push(el('div', 'rm-sgh', TYPES[t] + ' · ' + fmt.num(g.length)));
      g.slice(0, per).forEach((r) => { const b = el('button', 'rm-sr'); b.type = 'button'; b.dataset.sel = r.k; if (r.k === sel) b.setAttribute('aria-current', 'true'); b.append(el('b', '', r.n), el('small', '', r.s)); out.push(b); });
      if (g.length > per) { const m = el('button', 'rm-a', sx.ft ? 'First ' + per + ' shown. Type more to narrow.' : 'Show all ' + fmt.num(g.length) + ' ' + TYPES[t].toLowerCase()); m.type = 'button'; if (!sx.ft) m.dataset.ft = t === 'dept' ? 'team' : (t === 'emp' || t === 'inst' || t === 'deg') ? 'org' : t; out.push(m); }
    });
    if (!hits.length) out.push(el('p', 'rm-empty', 'Nothing matches. Try part of a name, a position or a team.'));
    if (I.locked) { const w = el('p', 'rm-note rm-lknote'); w.append(lkIcon(), document.createTextNode(' Some records are not part of the demo.')); out.push(w); }
    e.replaceChildren(...out);
  });
  const link = (k, text) => { const b = el('button', 'rm-a', text); b.type = 'button'; b.dataset.sel = k; return b; };
  const posKey = (pos, team) => 'p' + String(pos || '').trim().toLowerCase() + '|' + String(team || '').trim().toLowerCase();
  const kp = (items) => { const w = el('div', 'rm-pk'); items.filter(Boolean).forEach(([l, v]) => { const d = el('div'); d.append(el('span', '', l), el('b', '', v)); w.append(d); }); return w; };
  const pcard = (type, name) => { const c = el('div', 'rm-pc'); c.append(el('span', 'rm-pt', type), el('h3', '', name)); return c; };
  const pline = (...parts) => { const p = el('div', 'rm-pline'); parts.filter((x) => x !== '' && x != null && x !== false).forEach((x) => p.append(typeof x === 'string' ? el('span', '', x) : x)); return p; };
  const ph = (t) => el('div', 'rm-ph', t);
  const plist = (rows) => { const w = el('div', 'rm-plist'); rows.forEach(([a, b]) => { const r = el('div'); r.append(typeof a === 'string' ? el('span', '', a) : a, typeof b === 'string' ? el('small', '', b) : b); w.append(r); }); return w; };
  const pbars = (rows) => { const max = d3.max(rows, (r) => r.v) || 1; const w = el('div', 'rm-hbars'); rows.forEach((r) => { const row = el('div', 'rm-hrow'); const tr = el('span', 'rm-ht'); const b = el('span', 'rm-hb'); b.style.width = Math.max(0.5, (100 * r.v) / max) + '%'; b.style.background = C(0); tr.append(b); row.append(el('span', 'rm-hl', r.l), tr, el('span', 'rm-hv', fmt.num(r.v))); w.append(row); }); return w; };
  const pmini = (ms) => { const max = d3.max(ms, (m) => m[1]) || 1; const w = el('div', 'rm-mini'); ms.forEach(([l, v]) => { const s = el('span'); s.style.height = (100 * v) / max + '%'; s.title = l + ': ' + v; w.append(s); }); const x = el('div', 'rm-minix'); x.append(el('span', '', ms[0][0]), el('span', '', ms[ms.length - 1][0])); const box = el('div'); box.append(w, x); return box; };
  const pickBtn = (dim, v) => { const b = el('button', 'rm-pick-btn', (prm()[dim] || '') === v ? 'Clear this filter' : 'Filter the dashboard to ' + v); b.type = 'button'; b.dataset.pick = dim + '|' + v; return b; };
  const PROF = {
    pos(x) {
      const c = pcard('Position', x.pos);
      c.append(pline(link('t' + x.dept + '|' + x.team, x.team), x.dept));
      c.append(pline(chip(x.status, x.status === 'Open' ? 'ok' : x.status === 'On hold' ? 'warn' : 'none'), x.seats ? x.seats + ' seat' + (x.seats !== 1 ? 's' : '') : '', x.age != null ? 'open ' + x.age + ' days · approved ' + (x.opened || '—') : ''));
      if (x.owner) c.append(pline('Working on it:', link('r' + x.owner, x.owner), x.second ? 'with ' + x.second : '', x.owner_status === 'Left' ? chip('has left', 'bad') : ''));
      if (x.fill && x.status === 'Open') c.append(pline('Expected to fill:', el('b', '', x.fill), chip(x.risk + ' risk', RISK[x.risk])));
      if (x.decision) c.append(pline(chip('Needs a decision', 'warn'), x.decision));
      if (x.last) c.append(pline('Last activity: ' + x.last));
      c.append(kp([['In process now', fmt.num(x.ninproc)], ['Hired, 12 months', fmt.num(x.nhires)], ['Median days to offer', fmt.days(x.tth)]]));
      c.append(ph('Candidates first screened in the last 12 months, by furthest stage'), pbars(x.stages));
      if (x.inproc && x.inproc.length) { c.append(ph('In process now (' + x.ninproc + ')'), plist(x.inproc.map(([k, n, stg, d]) => [link(k, n), stg + (d != null ? ' · ' + d + ' d ago' : '')]))); if (x.ninproc > x.inproc.length) c.append(el('p', 'rm-note', 'Most recent ' + x.inproc.length + ' shown.')); }
      if (x.hires && x.hires.length) c.append(ph('Hired in the last 12 months'), plist(x.hires.map(([k, n]) => [link(k, n), ''])));
      return c;
    },
    team(x, r) {
      const isD = r.t === 'dept'; const c = pcard(isD ? 'Department' : 'Team', isD ? x.dept : x.team);
      if (!isD) c.append(pline('Department:', link('d' + x.dept, x.dept)));
      c.append(kp([['Open seats', fmt.num(x.open) + (x.hold ? ' (' + x.hold + ' on hold)' : '')], ['Hires, 12 months', fmt.num(x.hires)], ['Median days to offer', fmt.days(x.tth)], ['Left, 12 months', fmt.num(x.left)], ['Headcount ' + x.hcm, fmt.num(x.hc)]]));
      if (x.positions && x.positions.length) c.append(ph('Open positions (' + x.npos + ')'), plist(x.positions.map(([k, p, s, a, stt]) => [link(k, p), s + ' seat' + (s !== 1 ? 's' : '') + ' · ' + a + ' d' + (stt === 'On hold' ? ' · on hold' : '')])));
      else c.append(el('p', 'rm-note', 'No open positions today.'));
      if (x.recs && x.recs.length) c.append(ph('Recruiters working it (tracker steps, last 90 days)'), plist(x.recs.map(([n, v]) => [link('r' + n, n), fmt.num(v) + ' steps'])));
      if (x.pick) c.append(pickBtn('d', x.pick));
      return c;
    },
    rec(x) {
      const c = pcard('Recruiter', x.rec);
      if (x.status) c.append(pline(chip(x.status, x.status === 'Active' ? 'ok' : 'none')));
      c.append(kp([x.seats != null && ['Active seats', fmt.f1(x.seats)], x.inproc != null && ['In process now', fmt.num(x.inproc)], x.idle != null && ['Idle positions', fmt.num(x.idle)], ['Screened, 12 months', fmt.num(x.scr)], ['Interview 1, 12 months', fmt.num(x.i1)], ['Offers, 12 months', fmt.num(x.off)], ['Acceptance', fmt.pct(x.acc)], ['Hires, 12 months', fmt.num(x.hires)], ['Median days to offer', fmt.days(x.tth)]]));
      if (x.scr30 != null) c.append(pline('Last 30 days: ' + fmt.num(x.scr30) + ' screened · last 90 days: ' + fmt.num(x.int90) + ' interviews, ' + fmt.num(x.off90) + ' offers, ' + fmt.num(x.hire90) + ' hires'));
      if (x.positions && x.positions.length) c.append(ph('Positions owned (' + x.positions.length + ')'), plist(x.positions.map(([k, p, t, s, a]) => [link(k, p), t + ' · ' + s + ' seat' + (s !== 1 ? 's' : '') + ' · ' + a + ' d'])));
      if (x.pick) c.append(pickBtn('r', x.pick));
      return c;
    },
    pan(x) {
      const c = pcard('Interviewer', x.who);
      c.append(pline('Last interview ' + x.last));
      c.append(kp([['Interviews, 12 months', fmt.num(x.n12)], ['Last 24 months', fmt.num(x.n24)], ['Pass rate', fmt.pct(x.pass_)], ['No-shows', fmt.num(x.ns)], ['No result yet', fmt.num(x.aw)]]));
      if (x.stages && x.stages.length) c.append(ph('By round, last 12 months'), plist(x.stages.map((s) => [s.l, fmt.num(s.n) + ' · ' + fmt.pct(s.p) + ' passed'])));
      if (x.months && x.months.length) c.append(ph('Interviews per month'), pmini(x.months));
      if (x.teams && x.teams.length) c.append(ph('Mostly for'), plist(x.teams.map(([t, n]) => [t, fmt.num(n)])));
      return c;
    },
  };
  PROF.dept = PROF.team;
  const BADO = /^(Rejected|No-show|Withdrew|Not shortlisted|Not interested|No answer)$/;
  function candCard(x) {
    const c = pcard(x.kind || 'Candidate', x.n);
    c.append(pline(link(posKey(x.pos, x.team), x.pos || '—'), link('t' + x.dept + '|' + x.team, x.team || '—'), x.dept));
    c.append(pline(chip(x.out, x.tone)));
    if (x.kind !== 'Leaver') c.append(pline('Recruiter:', x.rec ? link('r' + x.rec, x.rec) : '—', 'Source: ' + (x.src || '—'), x.exp, x.prog));
    if (x.extra) c.append(kp(x.extra.filter(([, v]) => v).map(([l, v]) => [l, v])));
    if (x.hire) c.append(pline('Hiring record:', link(x.hire, 'Open their candidate profile →')));
    if (x.note) c.append(el('p', 'rm-note', x.note));
    c.append(pline(x.emp ? 'Employer:' : '', x.emp ? link('e' + x.emp, x.emp) : '', x.inst ? 'Institute:' : '', x.inst ? link('u' + x.inst, x.inst) : '', x.deg ? 'Degree:' : '', x.deg ? link('g' + x.deg, x.deg) : ''));
    if (x.steps && x.steps.length) {
      const ol = el('ol', 'rm-steps');
      x.steps.forEach(([l, d, oc, who]) => { const li = el('li', BADO.test(oc) || l === 'Offer declined' ? 'rm-bad' : /^(Joined|Joining|Offer accepted)$/.test(l) ? 'rm-good' : ''); const t = el('span'); t.append(document.createTextNode(oc ? oc : '')); (who || []).forEach((w, i) => { t.append(document.createTextNode(i ? ', ' : (oc ? ' · ' : ''))); t.append(link('i' + w, w)); }); li.append(el('span', 'rm-sd', d), el('span', '', l), t); ol.append(li); });
      c.append(ph('Steps'), ol);
    }
    if (x.other && x.other.length) { const I = sindex(); c.append(ph('Other applications'), plist(x.other.map((k) => { const r = I && I.by.get(k); const s = r ? r.s.split(' · ') : [k]; return [link(k, s[0]), s.slice(1).join(' · ')]; }))); }
    return c;
  }
  const pickHint = () => el('p', 'rm-note', 'Choose a result to see its profile.');
  DRAW('sprof', (e) => {
    const sel = prm().sel || ''; if (sel[0] === 'c' || ORG[sel[0]]) { e.replaceChildren(); return; }
    const st = RM.status('remake_search'); if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st !== 'ok') { e.replaceChildren(); e.classList.add('dash-skeleton'); return; } e.classList.remove('dash-skeleton');
    if (!sel) { e.replaceChildren(pickHint()); return; }
    const I = sindex(); const r = I.by.get(sel);
    if (!r && I.locked && sel[0] === 'i') { lockNote(e); return; }
    if (!r || !PROF[r.t]) { e.replaceChildren(el('p', 'rm-empty', 'Not in the search list: no activity in the last 24 months.')); return; }
    let x = val(r.x); if (r.t === 'pos') { const pp = I.pp.get(r.k); if (pp) x = { ...x, ...val(pp) }; }
    const card = PROF[r.t](x, r);
    if (r.t === 'pos' && I.locked && (x.ninproc || x.nhires)) { const w = el('p', 'rm-note rm-lknote'); w.append(lkIcon(), document.createTextNode(' Candidate names are not part of the demo.')); card.append(w); }
    e.replaceChildren(card);
  });
  const OF = (RM.of = { sel: '', f: {} });
  const DLAB = { pos: 'Positions applied for', emp: 'Employers', inst: 'Institutes', deg: 'Degrees' };
  const DNAME = { pos: 'Position', emp: 'Employer', inst: 'Institute', deg: 'Degree' };
  const DPRE = { emp: 'e', inst: 'u', deg: 'g' };
  const DI = { pos: 1, emp: 2, inst: 3, deg: 4 };
  const TONES = ['none', 'ok', 'warn', 'bad'];
  const FARL = ['Screened', 'Assessed', 'Interviewed', 'Final interview', 'Offer', 'Hired'];
  function ofBars(rows, key, cur) {
    const max = d3.max(rows, (r) => r.v) || 1; const w = el('div', 'rm-hbars');
    rows.forEach((r) => { const row = el('div', 'rm-hrow rm-pick' + (cur === r.id ? ' rm-picked' : '')); row.dataset.of = key + '|' + r.id; row.title = cur === r.id ? 'Click to clear' : 'Show only these candidates';
      const tr = el('span', 'rm-ht'); const b = el('span', 'rm-hb'); b.style.width = Math.max(0.5, (100 * r.v) / max) + '%'; b.style.background = C(0); tr.append(b);
      const lab = el('span', 'rm-hl', r.l); lab.title = r.l; row.append(lab, tr, el('span', 'rm-hv', fmt.num(r.v))); w.append(row); });
    return w;
  }
  function orgCard(x, sel) {
    if (OF.sel !== sel) { OF.sel = sel; OF.f = {}; }
    const f = OF.f; const I = sindex(); const on = Object.keys(f).length;
    const val_ = (r, d) => x.dims[d][r[DI[d]]];
    const rows = x.cands.filter((r) => Object.entries(f).every(([d, v]) => (d === 'far' ? r[5] >= v : val_(r, d) === v)));
    const c = pcard(x.kind, x.name);
    c.append(kp([['Candidates, 24 months', fmt.num(x.n)], ['Screened, 12 months', fmt.num(x.n12)], ['Hired', fmt.num(x.hires)], ['Hire rate', fmt.pct1(x.rate)], ['In process now', fmt.num(x.inproc)]]));
    if (on) {
      const bar = el('div', 'rm-ofbar'); bar.append(el('b', '', fmt.num(rows.length) + ' of ' + fmt.num(x.n)), document.createTextNode(' candidates from ' + x.name + ' who match:'));
      Object.entries(f).forEach(([d, v]) => { const b = el('button', 'rm-ofchip', (d === 'far' ? 'Reached ' + FARL[v].toLowerCase() : DNAME[d] + ': ' + v) + ' ×'); b.type = 'button'; b.dataset.of = d + '|' + v; b.title = 'Remove this filter'; bar.append(b); });
      const cl = el('button', 'rm-a', 'Clear all'); cl.type = 'button'; cl.dataset.ofclear = '1'; bar.append(cl);
      c.append(bar);
      const go = Object.entries(f).filter(([d]) => DPRE[d]); if (go.length) c.append(pline(...go.map(([d, v]) => link(DPRE[d] + v, 'Open the whole ' + v + ' profile →'))));
    } else c.append(el('p', 'rm-note', 'Click a stage, position, employer, institute or degree below to see which of these candidates it covers. Click it again to clear.'));
    c.append(ph('How far they got' + (on ? ' (filtered)' : '') + ' — click a stage to keep those who reached it'), ofBars(FARL.map((l, j2) => ({ id: j2, l, v: rows.filter((r) => r[5] >= j2).length })), 'far', f.far));
    ['pos', 'inst', 'emp', 'deg'].forEach((d) => {
      if (d === x.col) return; const cnt = new Map(); rows.forEach((r) => { const v = val_(r, d); cnt.set(v, (cnt.get(v) || 0) + 1); });
      const top = [...cnt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([v, n]) => ({ id: v, l: v, v: n }));
      if (top.length) { c.append(ph(DLAB[d] + (cnt.size > top.length ? ' (top ' + top.length + ' of ' + cnt.size + ')' : ''))); c.append(ofBars(top, d, f[d])); }
    });
    const nm = (r) => { const s = I && I.by.get(r[0]); return s ? [s.n, s.s.split(' · ').slice(2).join(' · ')] : [r[0], '']; };
    const crow = (r) => { const [n, out] = nm(r); const s = el('span', 'rm-pline'); s.append(el('span', '', val_(r, 'pos')), chip(out || FARL[r[5]], TONES[r[6]])); return [link(r[0], n), s]; };
    if (on) { c.append(ph('Candidates who match (' + rows.length + ')'), plist(rows.slice(0, 100).map(crow))); if (rows.length > 100) c.append(el('p', 'rm-note', 'Latest 100 shown.')); }
    else {
      const h = rows.filter((r) => r[5] >= 5); if (h.length) c.append(ph('Hired (' + h.length + ')'), plist(h.slice(0, 20).map(crow)));
      c.append(ph('Most recent candidates'), plist(rows.slice(0, 15).map(crow))); if (x.n > 15) c.append(el('p', 'rm-note', 'Latest 15 of ' + fmt.num(x.n) + '. Click a bar above to narrow down.'));
    }
    return c;
  }
  DRAW('oprof', (e) => {
    const sel = prm().sel || ''; if (!ORG[sel[0]]) { e.replaceChildren(); return; }
    const st = RM.status(src(e)); if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st === 'locked') { lockNote(e); return; }
    if (st !== 'ok') { e.replaceChildren(); e.classList.add('dash-skeleton'); return; } e.classList.remove('dash-skeleton');
    const x = cindex(src(e)).get(sel); if (x == null) { e.replaceChildren(el('p', 'rm-empty', 'Not in the search list: no candidates in the last 24 months.')); return; }
    e.replaceChildren(orgCard(val(x), sel));
  });
  DRAW('cprof', (e) => {
    const sel = prm().sel || ''; if (sel[0] !== 'c') { e.replaceChildren(); return; }
    const st = RM.status(src(e)); if (st === 'error') { e.replaceChildren(failed()); return; }
    if (st === 'locked') { lockNote(e); return; }
    if (st !== 'ok') { e.replaceChildren(); e.classList.add('dash-skeleton'); return; } e.classList.remove('dash-skeleton');
    const x = cindex(src(e)).get(sel); if (x == null) { e.replaceChildren(el('p', 'rm-empty', 'Candidate not found.')); return; }
    e.replaceChildren(candCard(val(x)));
  });
  const TRK = (RM.trk = { ok: false, canWrite: false, map: new Map(), names: {}, edit: '', db: null, user: null, me: null });
  const today = () => new Date().toISOString().slice(0, 10);
  const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
  const trkId = (pk) => 'd' + fnv(pk);
  const SHORT = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }); };
  function trkState(pk) {
    const d = TRK.map.get(pk); if (!d) return { closed: false };
    if (d.status === 'handled') return { doc: d, closed: true, label: 'Handled', tone: 'ok' };
    if (d.status === 'notours') return { doc: d, closed: true, label: 'Not ours', tone: 'none' };
    if (d.status === 'snoozed') return d.until >= today() ? { doc: d, closed: true, label: 'Snoozed to ' + SHORT(d.until), tone: 'warn' } : { doc: d, closed: false, label: 'Snooze ended ' + SHORT(d.until), tone: 'warn' };
    return { doc: d, closed: false, label: 'Note', tone: 'none' };
  }
  function trkRow(t, it) {
    const s = trkState(it.pk);
    if (s.doc) { const w = el('small', 'rm-trk'); w.append(chip(s.label, s.tone)); if (s.doc.note) w.append(document.createTextNode(' ' + s.doc.note)); const who = (TRK.names[s.doc.by] || {}).name; w.append(el('span', 'rm-trkby', ' — ' + (who || 'Someone') + ', ' + SHORT(s.doc.at))); t.append(w); }
    if (!TRK.canWrite) return;
    const bar = el('span', 'rm-trkbar');
    if (TRK.edit === it.pk) {
      const inp = el('input', 'rm-trkin'); inp.type = 'text'; inp.maxLength = 300; inp.placeholder = 'Note for the team'; inp.value = (s.doc && s.doc.note) || ''; inp.dataset.trkin = it.pk;
      const sv = el('button', 'rm-trkb rm-trkb-on', 'Save note'); sv.type = 'button'; sv.dataset.trk = 'note|' + it.pk;
      const cn = el('button', 'rm-trkb', 'Cancel'); cn.type = 'button'; cn.dataset.trk = 'cancel|' + it.pk;
      bar.append(inp, sv, cn); setTimeout(() => { if (document.activeElement !== inp && TRK.edit === it.pk) inp.focus(); }, 0);
    } else {
      [['handled', 'Handled'], ['snoozed', 'Snooze 2 weeks'], ['notours', 'Not ours'], ['edit', s.doc && s.doc.note ? 'Edit note' : 'Add note']].forEach(([k, l]) => { const b = el('button', 'rm-trkb' + (s.doc && s.doc.status === k ? ' rm-trkb-on' : ''), l); b.type = 'button'; b.dataset.trk = k + '|' + it.pk; bar.append(b); });
      if (s.doc) { const b = el('button', 'rm-trkb', 'Clear'); b.type = 'button'; b.dataset.trk = 'clear|' + it.pk; bar.append(b); }
    }
    t.append(bar);
  }
  async function trkAct(act, pk, item) {
    if (!pk || !['handled', 'snoozed', 'notours', 'note', 'clear', 'edit', 'cancel'].includes(act)) return;
    if (act === 'edit') { TRK.edit = pk; dash.draw('list'); return; }
    if (act === 'cancel') { TRK.edit = ''; dash.draw('list'); return; }
    if (!TRK.db || !TRK.canWrite) return;
    const ref = TRK.db.collection('tracker').doc(trkId(pk)); const cur = TRK.map.get(pk) || {};
    const [pos, team] = String(item || '').split(' — ');
    const base = { pk, pos: cur.pos || pos || '', team: cur.team || team || '', note: cur.note || '', status: cur.status || 'open', by: TRK.me || '', at: new Date().toISOString() };
    try {
      if (act === 'clear') await ref.delete();
      else if (act === 'note') { const i = [...document.querySelectorAll('[data-trkin]')].find((x) => x.dataset.trkin === pk); TRK.edit = ''; await ref.set({ ...base, note: i ? i.value.trim().slice(0, 300) : base.note }); }
      else { const d = new Date(); d.setDate(d.getDate() + 14); await ref.set({ ...base, status: cur.status === act && act !== 'snoozed' ? 'open' : act, until: act === 'snoozed' ? d.toISOString().slice(0, 10) : '' }); }
    } catch (e) { if (e && e.code === 'invalid_argument') { TRK.canWrite = false; dash.draw('list'); } else console.warn('Decision tracker not saved:', e && e.code); }
  }
  RM.trkAct = trkAct;
  (async () => {
    const cu = window.claude && window.claude.use; if (!cu) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db) return;
    TRK.db = db; TRK.user = user;
    if (user) { try { TRK.canWrite = !!(await user.canEdit()); TRK.me = await user.id(); } catch (e) { TRK.canWrite = false; } }
    db.collection('tracker').onSnapshot(async (snap) => {
      const m = new Map(); snap.docs.forEach((d) => { const x = d.data(); if (x && x.pk) m.set(x.pk, x); });
      TRK.map = m; TRK.ok = true;
      if (user) { const ids = [...new Set([...m.values()].map((x) => x.by).filter(Boolean))]; if (ids.length) { try { TRK.names = await user.profiles(ids); } catch (e) { } } }
      dash.draw('list');
    }, () => { TRK.ok = false; dash.draw('list'); });
  })();
  DRAW('lock', (e) => { e.replaceChildren(); });
  DRAW('tidy', (e) => { e.replaceChildren(); });
  const RF = { ok: false, sys: null, db: null, open: false };
  (async () => {
    const cu = window.claude && window.claude.use; if (!cu) return;
    try { const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; RF.db = db; if (!(await user.canEdit())) return; } catch (e) { return; }
    RF.ok = true;
    RF.db.doc('status/refresh').onSnapshot((s_) => { RF.sys = s_.exists ? s_.data() : null; dash.draw('refresh'); }, () => {});
    dash.draw('refresh');
  })();
  const rfPanel = (show) => { RF.open = show; document.querySelectorAll('#dash-root .rm-rfpanel').forEach((p) => { p.hidden = !show; }); document.querySelectorAll('#dash-root .rm-rfdone').forEach((x) => { x.hidden = true; }); dash.draw('refresh'); };
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('#dash-root')) return;
    if (ev.target.closest('[data-rfclose]')) { rfPanel(false); return; }
    const cp = ev.target.closest('[data-rfcopy]'); if (!cp) return;
    const ta = [...document.querySelectorAll('#dash-root .rm-rfpanel textarea')][0]; if (!ta) return;
    const done = () => document.querySelectorAll('#dash-root .rm-rfdone').forEach((x) => { x.hidden = false; });
    const pick = () => { ta.focus(); ta.select(); };
    try { navigator.clipboard.writeText(ta.value).then(done, () => { pick(); document.execCommand && document.execCommand('copy') && done(); }); } catch (e) { pick(); }
  });
  DRAW('refresh', (e) => {
    if (!RF.ok) { e.replaceChildren(); return; }
    if (RF.can === undefined && window.RMRF && !RF.canP) RF.canP = window.RMRF.available().then((v) => { RF.can = !!v; dash.draw('refresh'); }, () => { RF.can = false; });
    const sys = RF.sys || {}; const last = sys.last_refresh_at;
    const f = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); };
    const recent = (iso, h) => !!iso && Date.now() - new Date(iso).getTime() < h * 3600e3;
    const running = sys.state === 'running' && recent(sys.started_at, 0.5);
    const here = window.RMRF && window.RMRF.state === 'running';
    const b = el('button', 'rm-refreshb', here ? 'Refreshing…' : 'Refresh data'); b.type = 'button'; b.disabled = here;
    b.title = 'Demo: in the real dashboard this rebuilds every number from the latest tracker files and updates the page for everyone.';
    b.onclick = () => { if (window.RMRF) window.RMRF.start(); };
    if (!RF.can) b.hidden = true;
    const t = [running && !here ? `Refresh running since ${f(sys.started_at)}` : '',
      !running && sys.state === 'failed' ? `Last refresh failed: ${String(sys.result || '').slice(0, 120)}` : '',
      last ? `Last refresh ${f(last)}` : ''].filter(Boolean).join(' · ');
    e.replaceChildren(b, el('span', '', t));
  });
  const PAGES = ['brief', 'demand', 'sourcing', 'pipeline', 'offers', 'joined', 'team', 'workspace', 'reports', 'q-plan', 'q-load', 'q-stall', 'q-source', 'q-left', 'q-next', 'q-dec', 'q-no', 'q-net', 'q-hard', 'q-panel', 'month', 'week', 'focus', 'cv'];
  const PAGEF = { brief: 'pdrg', demand: 'pdr', sourcing: 'pdrgc', pipeline: 'pdrgc', offers: 'pdrg', joined: 'pdrg', team: 'pdgc', month: 'drgc', week: '',
    'q-plan': 'pd', 'q-dec': 'pd', 'q-next': 'pd', 'q-load': 'pd', 'q-stall': 'pdrgc', 'q-source': 'pdrgc', 'q-left': 'pdrg', 'q-no': 'pdrg', 'q-net': 'pd', 'q-hard': 'pd', 'q-panel': 'pd',
    workspace: '', reports: '', focus: '', cv: '' };
  function show() {
    const p = prm(); const pg = PAGES.includes(p.pg) ? p.pg : 'brief';
    const PF = PAGEF[pg] ?? 'pdrgc';
    document.querySelectorAll('#dash-root [data-f]').forEach((x) => { x.hidden = !PF.includes(x.dataset.f); });
    document.querySelectorAll('#dash-root .rm-barrow[data-frow]').forEach((x) => { x.hidden = ![...x.dataset.frow].some((k) => PF.includes(k)); });
    document.querySelectorAll('#dash-root .rm-reset').forEach((x) => { x.hidden = !PF; });
    document.querySelectorAll('.rm-page').forEach((s) => { s.hidden = s.id !== 'pg-' + pg; });
    const rmEl = document.querySelector('#dash-root .rm'); if (rmEl) rmEl.classList.toggle('rm-athome', pg === 'brief');
    document.querySelectorAll('#dash-root .rm > .rm-spine').forEach((x) => { x.hidden = pg === 'brief'; });
    const page = document.getElementById('pg-' + pg);
    if (page) { const tabs = [...page.querySelectorAll('[data-tab]')]; const tab = tabs.some((b) => b.dataset.tab === p.tab) ? p.tab : (tabs[0] && tabs[0].dataset.tab); tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab))); page.querySelectorAll('[data-panel]').forEach((x) => { x.hidden = x.dataset.panel !== tab; }); }
    const sl = RM.sel();
    document.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === sl.p)));
    document.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === sl.g)));
    document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === sl.c)));
    const cust = sl.p.startsWith('c:'); document.querySelectorAll('.rm-cust').forEach((x) => { x.hidden = !cust; });
    if (cust) { const [, a, b] = sl.p.split(':'); const m = RM.meta(); document.querySelectorAll('.rm-from, .rm-to').forEach((i) => { if (m && m.last) i.max = m.last; if (i !== document.activeElement) i.value = i.classList.contains('rm-from') ? a : b; }); }
    document.querySelectorAll('.rm-livebox').forEach((x) => { x.hidden = !anyLive(sl); });
    document.querySelectorAll('.rm-ddb').forEach((b) => b.classList.toggle('rm-ddon', !!sl[b.dataset.dd].length));
    document.querySelectorAll('.rm-util [data-go]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === pg)));
    document.querySelectorAll('.rm-home').forEach((b) => { b.hidden = pg === 'brief'; });
    const open = p.s === '1'; const f = document.getElementById('rm-find'); if (f) f.hidden = !open;
    document.querySelectorAll('[data-find="toggle"]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
    const sel = p.sel || ''; const isC = sel[0] === 'c'; const bk = isC ? parseInt(sel.slice(1), 10) % 4 : -1;
    const isO = !!ORG[sel[0]];
    document.querySelectorAll('[data-draw="sprof"]').forEach((x) => { x.hidden = isC || isO; });
    const ob = isO ? [...sel].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 4 : -1;
    document.querySelectorAll('[data-draw="oprof"]').forEach((x) => { x.hidden = !(isO && +x.dataset.b === ob); });
    document.querySelectorAll('[data-draw="cprof"]').forEach((x) => { x.hidden = !(isC && +x.dataset.b === bk); });
    const dlc = String(p.dl || '').split('|')[0];
    document.querySelectorAll('[data-draw="drill"]').forEach((x) => { x.hidden = !dlc || x.dataset.card !== dlc; });
    chips();
  }
  const chips = () => document.querySelectorAll('.rm-chips [data-ft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ft === sx.ft)));
  const finder = () => document.getElementById('rm-find');
  const focusFind = () => setTimeout(() => { const i = document.getElementById('rm-findin'); if (i) { i.focus(); i.select(); } }, 30);
  dash.onData(show);
  function lumOf(c) {
    c = String(c || '').trim(); let v = null;
    const hx = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (hx) { let h = hx[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
    const rg = c.match(/^rgba?\(([^)]+)\)/i); if (rg) v = rg[1].split(/[ ,/]+/).slice(0, 3).map(Number);
    if (v) return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255;
    const ok = c.match(/^(oklch|oklab|lch|lab)\(\s*([\d.]+)(%?)/i); if (ok) { const L = +ok[2]; return ok[3] ? L / 100 : (/^ok/i.test(ok[1]) ? L : L / 100); }
    return 1;
  }
  function paint() {
    const th = ['light', 'dark'].includes(prm().th) ? prm().th : '';
    document.querySelectorAll('#dash-root [data-th]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.th === th)));
    document.querySelectorAll('.rm').forEach((r) => {
      r.classList.toggle('rm-th-light', th === 'light'); r.classList.toggle('rm-th-dark', th === 'dark');
      r.style.setProperty('--rm-find', 'var(--color-fg)'); r.style.setProperty('--rm-home', 'var(--rm-orange)');
      r.classList.toggle('rm-dark', lumOf(getComputedStyle(r).getPropertyValue('--color-bg')) < 0.45);
      const p = PAL(); r.style.setProperty('--rm-accent', p[0]); r.style.setProperty('--rm-orange', p[5]);
    });
  }
  paint(); dash.onData(paint);
  async function askClaude(btn) {
    const note = btn.parentElement && btn.parentElement.querySelector('.rm-asknote'); if (note) note.hidden = true;
    if (window.RMAI && window.RMAI.open) window.RMAI.open(btn); else if (note) note.hidden = false;
  }
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(paint, 50)); } catch (e) { }
  const go = (pg, tab) => { set({ pg, tab: tab || '', dl: '' }); try { dash.setLink(pg); } catch (e) { } const top = document.getElementById('rm-top'); if (top && top.scrollIntoView) top.scrollIntoView({ block: 'start' }); };
  const closeDD = (keep) => document.querySelectorAll('[data-ddp]').forEach((p) => { if (p.dataset.ddp !== keep) { p.hidden = true; document.querySelectorAll(`[data-dd="${p.dataset.ddp}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false')); } });
  document.addEventListener('click', (ev) => {
    document.querySelectorAll('#dash-root details.rm-qmenu[open]').forEach((d) => { if (!d.contains(ev.target) || ev.target.closest('[data-go]')) d.open = false; });
    const thb = ev.target.closest('[data-th]'); if (thb && thb.closest('#dash-root')) { set({ th: thb.dataset.th }); return; }
    const akb = ev.target.closest('[data-ask]'); if (akb && akb.closest('#dash-root')) { askClaude(akb); return; }
    if (!ev.target.closest('.rm-dd')) closeDD('');
    const qn = ev.target.closest('[data-q]'); if (qn && qn.closest('#dash-root') && !ev.target.closest('.rm-xp')) { const on = prm().dl === 'find|q' && prm().dq === qn.dataset.q; set(on ? { dl: '', dq: '' } : { s: '1', sel: '', dl: 'find|q', dq: qn.dataset.q, dt: qn.closest('#rm-find') ? prm().dt || 'ev' : 'ev', db: qn.closest('#rm-find') ? prm().db || '' : '' }); if (!on) { const f = finder(); if (f && f.scrollIntoView) setTimeout(() => f.scrollIntoView({ block: 'start', behavior: 'smooth' }), 30); } return; }
    const ddb = ev.target.closest('[data-dd]'); if (ddb && ddb.closest('#dash-root')) { const k = ddb.dataset.dd; closeDD(k); document.querySelectorAll(`[data-ddp="${k}"]`).forEach((p) => { p.hidden = !p.hidden; ddb.setAttribute('aria-expanded', String(!p.hidden)); }); dash.draw(k + 'pick'); return; }
    if (ev.target.closest('.rm-ddp')) return;
    const gb = ev.target.closest('[data-g]'); if (gb && gb.closest('#dash-root')) { set({ g: gb.dataset.g }); return; }
    const cb = ev.target.closest('[data-c]'); if (cb && cb.closest('#dash-root')) { set({ c: cb.dataset.c }); return; }
    const tk = ev.target.closest('[data-trk]'); if (tk && tk.closest('#dash-root')) { ev.stopPropagation(); const [act, ...rest] = tk.dataset.trk.split('|'); const it = tk.closest('.rm-it'); trkAct(act, rest.join('|'), it ? (it.querySelector('.rm-a') || it.childNodes[1] || {}).textContent : ''); return; }
    if (ev.target.closest('.rm-trkbar')) return;
    const sl = ev.target.closest('[data-sel]'); if (sl && sl.closest('#dash-root')) { const inFind = !!sl.closest('#rm-find'); set({ s: '1', sel: sl.dataset.sel }); if (sl.closest('[data-draw="drill"]')) setTimeout(() => { const pf = document.querySelector('#rm-find .rm-prof'); if (pf && pf.scrollIntoView) pf.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); if (!inFind) { const f = finder(); if (f && f.scrollIntoView) setTimeout(() => f.scrollIntoView({ block: 'start' }), 30); } return; }
    const fd = ev.target.closest('[data-find]'); if (fd && fd.closest('#dash-root')) { const v = fd.dataset.find; if (v === 'close' || (v === 'toggle' && prm().s === '1')) set({ s: '', sel: '', dl: '' }); else { set({ s: '1' }); focusFind(); } return; }
    const of = ev.target.closest('[data-of]'); if (of && of.closest('#dash-root')) { const s = of.dataset.of; const i = s.indexOf('|'); const d = s.slice(0, i); let v = s.slice(i + 1); if (d === 'far') v = +v; if (OF.f[d] === v) delete OF.f[d]; else OF.f[d] = v; dash.draw('oprof'); return; }
    const ofc = ev.target.closest('[data-ofclear]'); if (ofc && ofc.closest('#dash-root')) { OF.f = {}; dash.draw('oprof'); return; }
    const ft = ev.target.closest('[data-ft]'); if (ft && ft.closest('#dash-root')) { sx.ft = ft.dataset.ft; chips(); dash.draw('sres'); return; }
    const g = ev.target.closest('[data-go]'); if (g && g.closest('#dash-root')) { const [pg, tab] = g.dataset.go.split('/'); go(pg, tab); return; }
    const dc = ev.target.closest('[data-dlclose]'); if (dc && dc.closest('#dash-root')) { set({ dl: '' }); return; }
    const dlr = ev.target.closest('[data-dl]'); if (dlr && dlr.closest('#dash-root')) { set({ s: '1', sel: '', dl: dlr.dataset.dl }); const f = finder(); if (f && f.scrollIntoView) setTimeout(() => f.scrollIntoView({ block: 'start' }), 30); return; }
    const t = ev.target.closest('[data-tab]'); if (t && t.closest('#dash-root')) { set({ tab: t.dataset.tab }); return; }
    const pp = ev.target.closest('[data-p]'); if (pp && pp.closest('#dash-root')) { set({ p: pp.dataset.p }); return; }
    const pk = ev.target.closest('[data-pick]'); if (pk && pk.closest('#dash-root')) { const [dim, v] = pk.dataset.pick.split('|'); const cur = RM.sel()[dim]; const o = {}; o[dim] = cur.length === 1 && cur[0] === v ? [] : [v]; set(o); }
  });
  let tmr = null; const inp = document.getElementById('rm-findin');
  if (inp) {
    inp.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { sx.q = inp.value; dash.draw('sres'); }, 120); });
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { clearTimeout(tmr); sx.q = inp.value; dash.draw('sres'); const first = document.querySelector('#rm-find .rm-sr'); if (first) set({ sel: first.dataset.sel }); } });
  }
  document.addEventListener('keydown', (ev) => {
    const tag = (ev.target && ev.target.tagName) || '';
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.dataset && ev.target.dataset.q && !/BUTTON|INPUT/.test(tag)) { ev.preventDefault(); ev.target.click(); return; }
    if (ev.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(tag) && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); set({ s: '1' }); focusFind(); }
    else if (ev.key === 'Escape' && document.querySelector('[data-ddp]:not([hidden])')) closeDD('');
    else if (ev.key === 'Escape' && prm().s === '1') set({ s: '', sel: '', dl: '' });
  });
  document.querySelectorAll('.rm-from, .rm-to').forEach((i) => i.addEventListener('change', () => {
    const box = i.closest('.rm-cust'); if (!box) return; const a = box.querySelector('.rm-from'), b = box.querySelector('.rm-to');
    const ok = (x) => /^\d{4}-\d{2}$/.test(x.value) && x.value >= '2022-01' && (!x.max || x.value <= x.max);
    if (ok(a) && ok(b)) set({ p: `c:${a.value}:${b.value}` });
  }));
  document.querySelectorAll('.rm-reset').forEach((b) => b.addEventListener('click', () => set({ p: 'cy', d: [], r: [], g: '', c: '' })));
  const h = (location.hash || '').slice(1); if (PAGES.includes(h)) set({ pg: h });
})();
