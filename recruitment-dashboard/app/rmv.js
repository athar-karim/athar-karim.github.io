(function () {
  const RM = window.RM; if (!RM || !window.RME) return;
  const { el, fmt } = RM;
  const prm = () => RM.prm(), set = (o) => RM.set(o);
  const UNIT = { o: ['offer', 'offers'], fe: ['candidate', 'candidates'], fl: ['candidate', 'candidates'], rs: ['decision', 'decisions'], qh: ['joiner', 'joiners'], lvf: ['leaver', 'leavers'],
    rq: ['requisition', 'requisitions'], rqf: ['position', 'positions'], ap: ['approval request', 'approval requests'], wv: ['candidate', 'candidates'], dv: ['candidate', 'candidates'],
    cp: ['candidate', 'candidates'], stl: ['candidate', 'candidates'], tth: ['offer', 'offers'], stp: ['offer', 'offers'], ol: ['position', 'positions'], dec: ['position', 'positions'],
    rqo: ['requisition', 'requisitions'], tq: ['tracker row', 'tracker rows'], fa: ['joiner', 'joiners'], rqc: ['filled requisition', 'filled requisitions'], pn: ['interview', 'interviews'], pn1: ['interview seat', 'interview seats'] };
  let UQ = null;
  const unit = (t, n) => { const u = t === 'o' && UQ && UQ.w && UQ.w.status === 'Hired' ? ['joiner', 'joiners'] : UNIT[t] || ['row', 'rows']; return n === 1 ? u[0] : u[1]; };
  const OUTC = { o: ['status', 'How the offers ended'], fe: ['outcome', 'Result at the step'], fl: ['end', 'How it ended'], rs: ['kind', 'Kind of decision'], ap: ['outcome', 'Approval outcome'],
    lvf: ['reason', 'Why they left'], rq: ['ctype', 'How it closed'], wv: ['stage', 'Step'], dv: ['outcome', 'Result at the step'], cp: ['stage', 'Step'], ol: ['hold', 'Status'],
    dec: ['cat', 'Why it is listed'], rqo: ['hold', 'Status'], tq: ['issue', 'What to fix'], rqf: ['type', 'Type'], fa: ['bucket', 'Joins in'], stl: ['waiting', 'Waiting for'], qh: ['source', 'Source'], pn: ['outcome', 'Interview result'], pn1: ['outcome', 'Interview result'] };
  const OLAB = { Hired: 'Joined', 'Accepted - Declined': 'Accepted, then did not join', Declined: 'Declined the offer', 'Offer Revoked': 'Revoked', Pipeline: 'Still pending' };
  const DIMS = [['team', 'Team'], ['pos', 'Position'], ['rec', 'Recruiter'], ['source', 'Source'], ['dept', 'Department'], ['div', 'Business unit'], ['stage', 'Step'], ['outcome', 'Result'],
    ['status', 'Offer status'], ['end', 'How it ended'], ['grade', 'Grade'], ['exp', 'Experience'], ['xb', 'Experience bracket'], ['prog', 'Programme'], ['level', 'Level'], ['reason', 'Reason'],
    ['kind', 'Kind'], ['ctype', 'How it closed'], ['employer', 'Employer'], ['hod', 'Head of department'], ['owner', 'Working on it'], ['cat', 'Why listed'], ['who', 'Interviewer'], ['panelist', 'Interviewer'], ['ten', 'Time at the company']];
  const WHERE = [['team', 'Teams'], ['pos', 'Positions'], ['rec', 'Recruiters'], ['source', 'Sources']];
  const MCOL = { o: 'me', fe: 'm', fl: 'm', rs: 'm', qh: 'm', lvf: 'm', rq: 'om', ap: 'm', wv: 'm', cp: 'm', tth: 'm', stp: 'm', rqf: 'dm' };
  const SNAP = new Set(['stl', 'ol', 'dec', 'rqo', 'tq']);
  const isM = (v) => typeof v === 'string' && /^\d{4}-\d\d$/.test(v);
  const clone = (q) => JSON.parse(JSON.stringify(q));
  const back = (v) => (typeof v === 'string' && /^\d{4}/.test(v) ? String(+v.slice(0, 4) - 1) + v.slice(4) : v);
  const monthCol = (q) => { if (SNAP.has(q.t)) return null; if (q.on && !/wk/.test(q.on)) return q.on; for (const op of ['ge', 'le', 'sw']) if (q[op]) for (const k of Object.keys(q[op])) if (/^(m|me|md|om|em|dm)$/.test(k)) return k; return MCOL[q.t] || null; };
  const pc = (a, b) => (b ? fmt.pct(a / b) : '—');
  function ready(q) {
    const live = RM.live(); if (live !== 'ok') return live;
    if (['o', 'stl', 'tth', 'stp', 'ol', 'dec'].includes(q.t)) return 'ok';
    return RM.ensureDL();
  }
  const run = (q) => { const r = RME.drill(q, RM.sel(), q.pg, q.pv); if (!r) return null; return { rows: r.rows, n: q.sum ? r.rows.reduce((a, z) => a + (+z[q.sum] || 0), 0) : r.idx.length }; };
  function teamQ(q) {
    const y = clone(q); const s = RM.sel(); let what = '';
    if (y.i && y.i.rec) { delete y.i.rec; what = 'all recruiters'; }
    if (y.w && y.w.rec) { delete y.w.rec; what = 'all recruiters'; }
    const dims = y.sc || '';
    if (!what && dims.includes('r') && s.r.length) { y.sc = dims.replace('r', ''); what = 'all recruiters'; }
    else if (!what && dims.includes('d') && s.d.length) { y.sc = dims.replace('d', ''); what = 'the whole company'; }
    delete y.fx; return what ? { q: y, what } : null;
  }
  function lastYearQ(q) {
    const mc = monthCol(q); if (!mc) return null; const y = clone(q); let moved = false;
    if (y.m) { y.m = back(y.m); moved = true; if (!y.on) y.on = mc; }
    for (const op of ['ge', 'le', 'sw']) if (y[op]) for (const k of Object.keys(y[op])) if (/^\d{4}/.test(String(y[op][k]))) { y[op][k] = back(y[op][k]); moved = true; }
    if (y.w) for (const k of Object.keys(y.w)) if (k === mc && /^\d{4}/.test(String(y.w[k]))) { y.w[k] = back(y.w[k]); moved = true; }
    if (!y.m && y.on && (y.sc || '').includes('p') && !/wk/.test(y.on)) {
      const pg = y.pg; let ms = null;
      if (pg === 'month') ms = [RM.pick('mo')]; else if (pg === 'week') ms = null; else { const P_ = RM.period(RM.sel().p); ms = P_ && P_.ms ? [...P_.ms] : null; }
      if (ms && ms.every(isM)) { y.mset = ms.map(back); moved = true; }
    }
    delete y.fx; return moved ? y : null;
  }
  function scopeOf(q) {
    const s = RM.sel(); const dims = q.sc || ''; const out = [];
    if (q.m) out.push(RME.ml ? RME.ml(q.m) : q.m); else if (dims.includes('p') && q.on) { if (q.pg === 'month') out.push(RME.ml ? RME.ml(RM.pick('mo')) : RM.pick('mo')); else if (q.pg === 'week') out.push('the week'); else { const P_ = RM.period(s.p); if (P_) out.push(P_.label); } }
    if (dims.includes('d') && s.d.length) out.push(RM.dlab(s.d)); if (dims.includes('r') && s.r.length) out.push(RM.rlab(s.r));
    return out.join(' · ');
  }
  const counts = (rows, col, sum) => { const m = new Map(); for (const z of rows) { const k = z[col] == null || z[col] === '' ? '(not recorded)' : String(z[col]); m.set(k, (m.get(k) || 0) + (sum ? +z[sum] || 0 : 1)); } return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const cache = new Map();
  function evidence(q) {
    const key = JSON.stringify(q) + '|' + JSON.stringify(RM.sel()) + '|' + (RM.pick('mo') || '');
    if (cache.has(key)) return cache.get(key);
    const me = run(q); if (!me) return null;
    const tq = teamQ(q); const tm = tq ? run(tq.q) : null;
    const lq = lastYearQ(q); const ly = lq ? run(lq) : null;
    const ltq = lq && tq ? teamQ(lq) : null;
    const ev = { q, me, tm, tw: tq && tq.what, ly, lyq: lq, lyTeam: ltq ? run(ltq.q) : null };
    if (cache.size > 200) cache.clear(); cache.set(key, ev); return ev;
  }
  function bars(rows, aN, bN, aLab, bLab) {
    const t = el('div', 'rm-fxbars'); t.append(el('span', 'rm-fxbh', ''), el('span', 'rm-fxbh', aLab), el('span', 'rm-fxbh', bLab || ''));
    rows.forEach(([l, a, b]) => { const c1 = el('span', 'rm-fxbc'); const b1 = el('i', 'rm-fxb1'); b1.style.width = (aN ? (100 * a) / aN : 0) + '%'; c1.append(b1, el('em', '', fmt.num(a) + ' · ' + pc(a, aN)));
      const c2 = el('span', 'rm-fxbc'); if (bLab) { const b2 = el('i', 'rm-fxb2'); b2.style.width = (bN ? (100 * b) / bN : 0) + '%'; c2.append(b2, el('em', '', pc(b, bN))); } else c2.classList.add('rm-fxbnone');
      t.append(el('span', 'rm-fxbl', l), c1, c2); });
    return t;
  }
  const line = (lab, txt) => { const p = el('p', 'rm-evl'); p.append(el('span', 'rm-evk', lab), document.createTextNode(txt)); return p; };
  function card(q, full, live, shown) {
    UQ = q; const w = el('div', 'rm-fxcard rm-evcard');
    const h = el('div', 'rm-fxch'); h.append(el('b', '', q.l || 'This number'), el('span', '', scopeOf(q))); w.append(h);
    const st = ready(q);
    if (st !== 'ok') {
      if (q.n != null) w.append(el('p', 'rm-evn', fmt.num(q.n) + ' ' + unit(q.t, q.n)));
      w.append(el('p', 'rm-fxp', st === 'locked' ? 'The comparison and what this number is made of are not part of the demo.' : st === 'error' ? 'Could not load the data behind this number.' : 'Loading the data behind this number…'));
      if (!live) w.append(el('p', 'rm-fxfoot', 'Click for the deep dive.'));
      return w;
    }
    const ev = evidence(q); if (!ev) { w.append(el('p', 'rm-fxp', 'No breakdown for this number.')); return w; }
    const n = ev.me.n; const big = el('p', 'rm-evn');
    const num_ = (t_) => { const m = String(t_ || '').replace(/,/g, '').match(/^\s*(-?\d+(\.\d+)?)\s*$/); return m ? +m[1] : null; };
    const isCount = q.n != null ? q.n === n : shown != null ? num_(shown) === n : true;
    if (isCount) big.append(el('b', '', fmt.num(n)), document.createTextNode(' ' + (q.sum === 'seats' || q.sum === 'openings' ? (n === 1 ? q.sum.replace(/s$/, '') : q.sum) : unit(q.t, n) + (q.sum && q.sum !== 'n' ? ' (' + q.sum + ', summed)' : ''))));
    else { if (shown) big.append(el('b', '', String(shown).trim()), document.createTextNode(' ')); big.append(document.createTextNode('worked out from ' + fmt.num(n) + ' ' + unit(q.t, n))); }
    w.append(big);
    if (ev.tm) w.append(line('Team', `${fmt.num(n)} of ${fmt.num(ev.tm.n)} for ${ev.tw} (${pc(n, ev.tm.n)})`));
    if (ev.ly) { const d = n - ev.ly.n; w.append(line('Last year', `${fmt.num(ev.ly.n)} in the same period (${d === 0 ? 'no change' : (d > 0 ? '+' : '−') + fmt.num(Math.abs(d)) + (ev.ly.n >= 10 ? ', ' + (d > 0 ? '+' : '−') + fmt.pct(Math.abs(d) / ev.ly.n) : '')})` + (ev.lyTeam ? `; ${pc(ev.ly.n, ev.lyTeam.n)} of ${ev.tw} then` : ''))); }
    else if (!SNAP.has(q.t) && !full) w.append(line('Last year', 'not comparable for this number'));
    const oc = OUTC[q.t]; const rows = ev.me.rows;
    if (oc && rows.length && rows[0] && oc[0] in rows[0]) {
      const cmp = ev.tm || ev.ly; const cl = ev.tm ? (ev.tw === 'all recruiters' ? 'Team' : 'Company') : ev.ly ? 'Last year' : '';
      const a = counts(rows, oc[0], q.sum); const bm = cmp ? new Map(counts(cmp.rows, oc[0], q.sum)) : new Map();
      const vals = a.length > 1 || cmp ? a : [];
      if (vals.length) { const s = el('div', 'rm-fxsec'); s.append(el('h5', '', oc[1]), bars(vals.map(([k, v]) => [OLAB[k] || k, v, bm.get(k) || 0]), n, cmp ? cmp.n : 0, 'This', cl)); w.append(s); }
    }
    const wh = el('div', 'rm-fx2');
    WHERE.forEach(([c, l]) => { if (!rows.length || !(c in rows[0])) return; const a = counts(rows, c, q.sum); if (a.length < 2 && !full) return; const s = el('div', 'rm-fxsec'); s.append(el('h5', '', l));
      if (full) { const u = el('ul', 'rm-fxul'); a.forEach(([k, v]) => u.append(el('li', '', k + ' — ' + fmt.num(v)))); s.append(u); } else s.append(el('p', 'rm-fxinl', a.map(([k, v]) => k + ' ' + fmt.num(v)).join(' · '))); wh.append(s); });
    if (wh.childNodes.length) w.append(wh);
    if (!live) w.append(el('p', 'rm-fxfoot', 'Click for the deep dive: trend, breakdowns and the people.'));
    return w;
  }
  const HOV = { node: null, timer: null };
  const pops = () => document.querySelectorAll('#dash-root [data-draw="evpop"]');
  function place(pop, r) {
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
    const W = Math.round(Math.min(380, vw - 24)); pop.style.width = W + 'px'; pop.style.right = ''; pop.style.bottom = '';
    const h = Math.min(pop.offsetHeight || 420, 560); let x, y;
    if (r.right + 14 + W <= vw - 12) { x = r.right + 14; y = r.top - 12; }
    else if (r.left - 14 - W >= 12) { x = r.left - 14 - W; y = r.top - 12; }
    else { x = Math.min(Math.max(12, r.left), vw - W - 12); y = r.bottom + 10; }
    if (y + h > vh - 8) y = Math.max(8, vh - 8 - h); if (y < 8) y = 8;
    pop.style.left = Math.round(x) + 'px'; pop.style.top = Math.round(y) + 'px';
  }
  function show(node) {
    let q = null; try { q = JSON.parse(node.dataset.q); } catch (e) { return; }
    let c = null;
    try { if (node.dataset.fx && RM.fxFind) { const hit = RM.fxFind(node.dataset.fx); if (hit) c = RM.fxCard(hit, false); } if (!c) c = card(q, false, false, (node.textContent || '').trim().slice(0, 24)); } catch (e) { c = null; }
    if (!c) return;
    pops().forEach((p) => { p.replaceChildren(c.cloneNode(true)); p.classList.add('rm-evshow'); place(p, node.getBoundingClientRect()); });
    document.querySelectorAll('#dash-root .rm').forEach((x) => x.classList.add('rm-evon'));
  }
  let hideT = null;
  const hideSoon = () => { clearTimeout(hideT); hideT = setTimeout(hide, 450); };
  function hide() { clearTimeout(hideT); clearTimeout(HOV.timer); HOV.node = null; pops().forEach((p) => { p.classList.remove('rm-evshow'); p.replaceChildren(); }); document.querySelectorAll('#dash-root .rm').forEach((x) => x.classList.remove('rm-evon')); }
  const target = (t) => (t && t.closest ? t.closest('[data-q]') : null);
  const canHover = () => !window.matchMedia || window.matchMedia('(hover: hover)').matches;
  document.addEventListener('mouseover', (ev) => {
    if (!canHover()) return; const n = target(ev.target); if (!n || !n.closest('#dash-root')) return; if (n === HOV.node) return;
    clearTimeout(hideT); clearTimeout(HOV.timer); HOV.node = n; const up = [...pops()].some((p) => p.classList.contains('rm-evshow'));
    HOV.timer = setTimeout(() => { if (HOV.node === n && n.isConnected) show(n); }, up ? 70 : 220);
  });
  document.addEventListener('mouseout', (ev) => { const n = target(ev.target); if (!n || n !== HOV.node) return; if (ev.relatedTarget && n.contains(ev.relatedTarget)) return; clearTimeout(HOV.timer); hideSoon(); });
  document.addEventListener('focusin', (ev) => { const n = target(ev.target); if (n && n.closest('#dash-root') && n.matches(':focus-visible')) { HOV.node = n; show(n); } });
  document.addEventListener('focusout', (ev) => { if (target(ev.target)) hide(); });
  document.addEventListener('click', () => hide(), true);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') hide(); });
  dash.draw('evpop', (e) => { if (!HOV.node || !HOV.node.isConnected) { e.replaceChildren(); e.classList.remove('rm-evshow'); return; } setTimeout(() => { if (HOV.node) show(HOV.node); }, 0); });
  const TABS = [['ev', 'Evidence'], ['tr', 'Trend'], ['bd', 'Breakdown'], ['pp', 'People']];
  function head(q) {
    const h = el('div', 'rm-drillhead'); h.append(el('b', '', q.l || 'This number'), el('span', 'rm-drilln', scopeOf(q) ? ' · ' + scopeOf(q) : ''));
    const x = el('button', 'rm-drillx', 'Close ×'); x.type = 'button'; x.addEventListener('click', () => set({ dl: '', dq: '', dt: '', db: '' })); h.append(x); return h;
  }
  function tabs(cur) {
    const t = el('div', 'rm-evtabs'); t.setAttribute('role', 'tablist');
    TABS.forEach(([k, l]) => { const b = el('button', 'rm-evtab', l); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(k === cur)); b.addEventListener('click', () => set({ dt: k })); t.append(b); });
    return t;
  }
  function trend(q) {
    const w = el('div', 'rm-evtr'); const mc = monthCol(q);
    if (!mc) { w.append(el('p', 'rm-fxp', SNAP.has(q.t) ? 'This number is a snapshot of today, so it has no month-by-month trend.' : 'No month-by-month trend for this number.')); return w; }
    const y = clone(q); delete y.m; delete y.mset; delete y.fx; y.sc = String(y.sc || '').replace('p', '');
    for (const op of ['ge', 'le', 'sw']) if (y[op]) { for (const k of Object.keys(y[op])) if (k === mc || /^\d{4}/.test(String(y[op][k]))) delete y[op][k]; if (!Object.keys(y[op]).length) delete y[op]; }
    if (y.w && mc in y.w) delete y.w[mc];
    const r = run(y); if (!r) { w.append(el('p', 'rm-fxp', 'No trend for this number.')); return w; }
    const by = new Map(); for (const z of r.rows) { const v = String(z[mc] || '').slice(0, 7); if (!isM(v)) continue; by.set(v, (by.get(v) || 0) + (q.sum ? +z[q.sum] || 0 : 1)); }
    if (!by.size) { w.append(el('p', 'rm-fxp', 'No dated rows behind this number.')); return w; }
    const meta = RM.meta(); const last = (meta && meta.nowm) || [...by.keys()].sort().at(-1); const Y = +last.slice(0, 4);
    const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cur = MN.map((_, i) => `${Y}-${String(i + 1).padStart(2, '0')}`), prev = cur.map(back);
    const max = Math.max(1, ...cur.concat(prev).map((k) => by.get(k) || 0)); const H = 150;
    const ch = el('div', 'rm-vbars rm-evbars'); ch.style.height = H + 30 + 'px';
    MN.forEach((mn, i) => { const col = el('div', 'rm-vc'); const stack = el('div', 'rm-vs rm-vs-g');
      [[prev[i], 6], [cur[i], 0]].forEach(([k, ci]) => { const v = by.get(k) || 0; const b = el('span', 'rm-vb'); b.style.height = (H * v) / max + 'px'; b.style.background = RM.C(ci);
        if (v && k <= last) RM.qset(b, Object.assign(clone(y), { on: mc, m: k, sc: String(q.sc || '').replace('p', '') }), (q.l || '') + ' · ' + (RME.ml ? RME.ml(k) : k), {}); stack.append(b); });
      col.append(stack, el('span', 'rm-vx', mn));
      col.addEventListener('mousemove', (e2) => RM.tipHost(ch).show(e2, mn, [[RM.C(0), String(Y), cur[i] <= last ? fmt.num(by.get(cur[i]) || 0) : '—'], [RM.C(6), String(Y - 1), fmt.num(by.get(prev[i]) || 0)]]));
      col.addEventListener('mouseleave', () => RM.tipHost(ch).hide()); ch.append(col); });
    const lg = el('div', 'rm-evlg'); [[0, String(Y)], [6, String(Y - 1)]].forEach(([ci, l]) => { const s = el('span', ''); const d = el('i', ''); d.style.background = RM.C(ci); s.append(d, document.createTextNode(l)); lg.append(s); });
    const ys = new Map(); for (const [k, v] of by) ys.set(k.slice(0, 4), (ys.get(k.slice(0, 4)) || 0) + v);
    const yr = el('p', 'rm-fxp'); yr.append(el('b', '', 'By year: '), document.createTextNode([...ys.entries()].sort().map(([k, v]) => `${k}${+k === Y ? ' to date' : ''} ${fmt.num(v)}`).join(' · ')));
    w.append(ch, lg, yr, el('p', 'rm-note', `The same number month by month, ignoring the period filter (${mc === 'md' ? 'by joining month' : mc === 'me' ? 'by offer month' : 'by month'}). Click a bar to look at that month.`));
    return w;
  }
  function breakdown(q) {
    const w = el('div', 'rm-evbd'); const r = run(q); if (!r || !r.rows.length) { w.append(el('p', 'rm-fxp', 'Nothing to break down.')); return w; }
    const have = DIMS.filter(([c]) => c in r.rows[0] && !(q.w && c in q.w) && counts(r.rows, c).length > 1);
    if (!have.length) { w.append(el('p', 'rm-fxp', 'Every row here shares the same team, position, recruiter and source.')); return w; }
    const pick = have.some(([c]) => c === prm().db) ? prm().db : have[0][0];
    const bar = el('div', 'rm-evdims'); have.forEach(([c, l]) => { const b = el('button', 'rm-evdim', l); b.type = 'button'; b.setAttribute('aria-pressed', String(c === pick)); b.addEventListener('click', () => set({ db: c })); bar.append(b); });
    const tq = teamQ(q); const tm = tq ? run(tq.q) : null; const tmM = tm ? new Map(counts(tm.rows, pick, q.sum)) : null;
    const a = counts(r.rows, pick, q.sum); const tot = r.n; const list = el('div', 'rm-evlist');
    const hd = el('div', 'rm-evrow rm-evrowh'); hd.append(el('span', '', (have.find(([c]) => c === pick) || [])[1] || ''), el('span', '', 'Count'), el('span', '', 'Share'), el('span', '', tm ? 'Share of ' + tq.what + "'s" : '')); list.append(hd);
    a.forEach(([k, v]) => { const row = el('div', 'rm-evrow'); const nm = el('button', 'rm-evv', OLAB[k] || k); nm.type = 'button';
      if (k !== '(not recorded)') RM.qset(nm, Object.assign(clone(q), { w: Object.assign({}, q.w || {}, { [pick]: k }), lab: (q.l || '') + ' · ' + k, n: v, fx: undefined }), (q.l || '') + ' · ' + k, {});
      const sh = el('span', 'rm-evsh'); const bi = el('i', ''); bi.style.width = (tot ? (100 * v) / tot : 0) + '%'; sh.append(bi, el('em', '', pc(v, tot)));
      row.append(nm, el('span', 'rm-num', fmt.num(v)), sh, el('span', 'rm-num', tmM ? pc(v, tmM.get(k) || 0) : '')); list.append(row); });
    w.append(bar, list, el('p', 'rm-note', 'Click a value to narrow the number to it; the panel then shows that slice.' + (tm ? ` The last column is this number's share of ${tq.what}' total for that value.` : '')));
    return w;
  }
  window.EV = {
    card,
    panel(e) {
      let q = null; try { q = JSON.parse(prm().dq || ''); } catch (err) { q = null; }
      if (!q || !q.t) return false;
      const cur = TABS.some(([k]) => k === prm().dt) ? prm().dt : 'ev';
      if (cur === 'pp') { RM.drillQUse(e); const hd = e.querySelector('.rm-drillhead'); const tb = tabs('pp'); if (hd) hd.after(tb); else e.prepend(tb); return true; }
      e._xp = null; const body = el('div', 'rm-evbody'); const st = ready(q);
      if (cur === 'ev') { let c = null; if (q.fx && RM.fxFind) { const hit = RM.fxFind(q.fx); if (hit) c = RM.fxCard(hit, true); } body.append(c || card(q, true, true)); }
      else if (st === 'locked') { const n = el('div'); RM.lockNote(n); body.append(n); }
      else if (st !== 'ok') body.append(el('p', 'rm-note', st === 'error' ? 'Could not load the data behind this number.' : 'Loading…'));
      else body.append(cur === 'tr' ? trend(q) : breakdown(q));
      e.replaceChildren(head(q), tabs(cur), body);
      return true;
    },
  };
})();
