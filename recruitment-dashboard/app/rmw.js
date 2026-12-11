(function () {
  const RM = window.RM; if (!RM) return;
  const { el, fmt } = RM; const prm = () => RM.prm(), set = (o) => RM.set(o);
  const DIVS = [['Technology', 'Technology'], ['Commercial', 'Commercial'], ['Corporate', 'Corporate'], ['all', 'Whole company']];
  const div = () => { const v = prm().wd || 'Technology'; return DIVS.some(([k]) => k === v) ? v : 'Technology'; };
  const dkey = (v) => (v === 'all' ? '' : v);
  const fileOf = (v) => (v === 'Technology' ? 'remake_wrev' : 'remake_wrevx');
  const n0 = (v) => fmt.num(v || 0);
  const box = (cls, ...kids) => { const d = el('div', cls); d.append(...kids.filter(Boolean)); return d; };
  const sg = (d) => (d > 0 ? '+' : d < 0 ? '−' : '±') + fmt.f1(Math.abs(d)).replace(/\.0$/, '');
  const pc = (v) => (v == null ? '—' : fmt.pct(v));
  function get(k, wk) {
    const v = div(); const id = fileOf(v); const st = RM.status(id); if (st !== 'ok') return { st };
    const m = RM.index(id); return { st, x: m ? RM.getx(m, (k === 'snap' ? '*' : wk) + '|' + dkey(v) + '||' + k) : null };
  }
  function getPay(wk) { const st = RM.status('remake_wrevp'); if (st !== 'ok') return { st }; const m = RM.index('remake_wrevp'); return { st, x: m ? RM.getx(m, wk + '|' + dkey(div()) + '||pay') : null }; }
  RM.wrev = { get, getPay, div, label: () => (DIVS.find(([k]) => k === div()) || [])[1] };
  const Q = (node, q, lab, n) => { if (q && node) RM.qset(node, n != null ? Object.assign({}, q, { n }) : q, lab, {}); return node; };
  const card = (title, sub, ...kids) => { const c = el('section', 'rm-wc'); const h = el('div', 'rm-wch'); const t = el('h3', '', title); t.append(el('span', 'rm-dotp', '.')); h.append(t); if (sub) h.append(el('p', 'rm-wcs', sub)); c.append(h, ...kids.filter(Boolean)); return c; };
  const big = (v, l, s, q, lab) => { const b = el('div', 'rm-wbig'); const n = el('b', '', typeof v === 'string' ? v : n0(v)); Q(n, q, lab || l, typeof v === 'number' ? v : null); b.append(n, el('span', '', l)); if (s) b.append(el('small', '', s)); return b; };
  const list = (rows, fmtr, q, lab) => { const u = el('ul', 'rm-wl'); (rows || []).forEach((z) => { const li = el('li', ''); const k = el('span', '', z.k); const n = el('b', '', n0(z.n)); if (q) Q(n, q(z), lab + ' · ' + z.k, z.n); li.append(k, n); u.append(li); }); if (!(rows || []).length) u.append(el('li', 'rm-wnone', 'None')); return u; };
  const hbars = (rows, max, q, lab) => { const w = el('div', 'rm-whb'); max = max || Math.max(1, ...(rows || []).map((z) => z.n)); (rows || []).forEach((z) => { const r = el('div', 'rm-whr'); const b = el('span', 'rm-whbar'); const i = el('i', ''); i.style.width = (100 * z.n) / max + '%'; b.append(i); const n = el('b', '', n0(z.n)); if (q) Q(n, q(z), lab + ' · ' + z.k, z.n); r.append(el('span', 'rm-whk', z.k), b, n); w.append(r); }); if (!(rows || []).length) w.append(el('p', 'rm-wnone', 'None')); return w; };
  function tile(l, v, pw, a4, q, bad) {
    const t = el('div', 'rm-wt'); t.append(el('span', 'rm-wtl', l)); const n = el('b', 'rm-wtv', n0(v)); Q(n, q, l, v); t.append(n);
    const d = v - a4; const tone = Math.abs(d) < Math.max(1, 0.15 * a4) ? '' : (d > 0) !== !!bad ? ' rm-wgood' : ' rm-wbad';
    const s = el('span', 'rm-wtd' + tone, (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + sg(d) + ' vs 4-week avg ' + fmt.f1(a4).replace(/\.0$/, ''));
    t.append(s, el('small', '', 'Last week ' + n0(pw))); return t;
  }
  function svgBars(vals, H, hi, cls) {
    const W = 220, n = vals.length, mx = Math.max(1, ...vals), bw = W / n; const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('width', '100%'); s.setAttribute('height', H); s.setAttribute('class', cls || 'rm-wsv');
    vals.forEach((v, i) => { const r = document.createElementNS(ns, 'rect'); const h = Math.max(v ? 2 : 0, (H - 4) * v / mx); r.setAttribute('x', i * bw + 1.5); r.setAttribute('width', Math.max(1, bw - 3)); r.setAttribute('y', H - h); r.setAttribute('height', h); r.setAttribute('rx', 2); r.setAttribute('class', i === hi ? 'rm-wsvhi' : 'rm-wsvb'); s.append(r); });
    return s;
  }
  dash.draw('wrev', (e) => {
    const wk = RM.pick('wk'); const v = div();
    document.querySelectorAll('#dash-root [data-wd]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.wd === v)));
    const R = get('rev', wk), S = get('snap', wk);
    if (R.st === 'error') { e.replaceChildren(el('p', 'rm-empty', 'Could not load the weekly review.')); return; }
    if (R.st !== 'ok' || !R.x) { e.replaceChildren(el('p', 'rm-note', R.st === 'ok' ? 'No review for this week.' : 'Loading the weekly review…')); return; }
    const x = R.x, s = S.x || null, P = getPay(wk); const K = x.kpi; const who = RM.wrev.label();
    const out = [];
    const late = []; if (x.end > x.asof.o) late.push('offers and joiners (offer log to ' + x.asof.o + ')'); if (x.end > x.asof.l) late.push('leavers (to ' + x.asof.l + ')'); if (x.end > x.asof.t) late.push('tracker steps (to ' + x.asof.t + ')');
    if (late.length) out.push(el('p', 'rm-wwarn', 'This week is not complete for ' + late.join(', ') + '. Those numbers will rise as the files catch up.'));
    const hl = el('p', 'rm-wlead'); String(x.headline || '').split(/(<b>.*?<\/b>)/).forEach((t) => { if (!t) return; const m = t.match(/^<b>(.*)<\/b>$/); hl.append(m ? el('b', '', m[1]) : document.createTextNode(t)); }); out.push(hl);
    const tiles = el('div', 'rm-wtiles'); const L = { scr: 'Screened', ass: 'Assessed', tech: 'Technical interviews', fin: 'Final interviews', off: 'Offers', join: 'Joined', left: 'Left' };
    Object.keys(L).forEach((m) => tiles.append(tile(L[m], K.now[m], K.pw[m], K.a4[m], K.q[m], m === 'left')));
    const net = K.now.join - K.now.left; const nt = el('div', 'rm-wt rm-wtnet'); nt.append(el('span', 'rm-wtl', 'Net hire'), el('b', 'rm-wtv', (net > 0 ? '+' : '') + net), el('span', 'rm-wtd', 'joined − left'), el('small', '', 'Last week ' + ((K.pw.join - K.pw.left) > 0 ? '+' : '') + (K.pw.join - K.pw.left))); tiles.append(nt);
    out.push(tiles);
    const ch = el('div', 'rm-wch2'); const moves = x.changed.filter((z) => z.sig).sort((a, b) => Math.abs(b.d) / Math.max(1, b.a4) - Math.abs(a.d) / Math.max(1, a.a4));
    if (!moves.length) ch.append(el('p', 'rm-wcalm', 'A steady week: every measure is within a quarter of its 4-week average.'));
    moves.forEach((z) => {
      const r = el('div', 'rm-wmv' + (((z.d > 0) !== (z.m === 'left')) ? ' rm-wgood' : ' rm-wbad'));
      const hd = el('div', 'rm-wmvh'); const vb = el('b', '', n0(z.v)); Q(vb, z.q, z.l + ' · ' + x.label, z.v);
      hd.append(el('span', 'rm-wmvl', z.l), vb, el('span', 'rm-wmva', `${z.d > 0 ? '▲' : '▼'} ${sg(z.d)} vs 4-week avg ${fmt.f1(z.a4).replace(/\.0$/, '')} · last week ${n0(z.pw)}`));
      const mx = Math.max(z.v, z.a4, 1); const bar = el('div', 'rm-wmvb'); const b1 = el('i', 'rm-wmv1'); b1.style.width = (100 * z.v) / mx + '%'; const b2 = el('i', 'rm-wmv2'); b2.style.left = (100 * z.a4) / mx + '%'; bar.append(b1, b2);
      const why = el('div', 'rm-wwhy'); why.append(el('span', 'rm-wwhyl', 'Why'));
      z.drivers.slice(0, 6).forEach((d) => { const c = el('span', 'rm-wdrv'); c.append(el('small', '', d.by), document.createTextNode(' ' + d.k + ' '), el('b', '', sg(d.d))); c.title = `${d.k}: ${n0(d.v)} this week against a 4-week average of ${fmt.f1(d.a4)}`; Q(c, d.q, z.l + ' · ' + d.k, d.v); why.append(c); });
      r.append(hd, bar, why); ch.append(r);
    });
    out.push(card('What changed, and why', 'Each measure against its 4-week average; the teams, recruiters and sources that moved it most.', ch));
    const tr = el('div', 'rm-wsm'); const T = x.trend;
    T.series.forEach((z) => { const c = el('div', 'rm-wsmc'); c.append(el('span', 'rm-wsml', z.n), el('b', '', n0(z.v.at(-1))), svgBars(z.v, 46, z.v.length - 1)); c.title = T.cats.map((k, i) => `${k}: ${z.v[i]}`).join('\n'); tr.append(c); });
    const fu = el('div', 'rm-wfu'); const mx = Math.max(1, ...x.funnel.steps.map((z) => Math.max(z.v, z.a4)));
    x.funnel.steps.forEach((z) => { const r = el('div', 'rm-wfur'); const b = el('span', 'rm-wfub'); const i = el('i', ''); i.style.width = (100 * z.v) / mx + '%'; const a = el('em', ''); a.style.left = (100 * z.a4) / mx + '%'; a.title = '4-week average ' + z.a4; b.append(i, a); const n = el('b', '', n0(z.v)); Q(n, K.q[z.k], z.l, z.v); r.append(el('span', 'rm-wfuk', z.l), b, n, el('small', '', 'avg ' + fmt.f1(z.a4).replace(/\.0$/, ''))); fu.append(r); });
    const po = el('table', 'rm-wtab'); po.innerHTML = '<thead><tr><th>Step</th><th>Decided</th><th>Passed</th><th>Rejected</th><th>Dropped out</th><th>Pass rate</th></tr></thead>';
    const pb = el('tbody'); x.funnel.outcomes.forEach((z) => { const r = el('tr'); [z.st, n0(z.n), n0(z.ok), n0(z.rej), n0(z.drop), pc(z.pass_)].forEach((t, i) => r.append(el(i ? 'td' : 'th', i ? 'rm-num' : '', t))); pb.append(r); }); po.append(pb);
    const two = el('div', 'rm-w2'); two.append(card('12 weeks at a glance', 'This week is the darker bar. Hover a chart for the weekly numbers.', tr), card('This week’s funnel', 'Bars: this week; marks: the 4-week average. Below: what was decided at each step.', fu, po)); out.push(two);
    const pl = x.plan; const pgrid = el('div', 'rm-wbigs');
    pgrid.append(big(pl.approved_ytd, 'seats approved this year'), big(pl.filled_ytd, 'filled this year', pl.approved_ytd ? pc(pl.filled_ytd / Math.max(1, pl.approved_ytd + pl.open_start)) + ' of approved + carried in' : ''), big(pl.closed_ytd, 'closed without a hire'), big(pl.active, 'seats open and active', null), big(pl.hold, 'seats on hold'));
    const mb = el('div', 'rm-wmb'); const mm = Math.max(1, ...pl.months.map((z) => Math.max(z.approved, z.filled)));
    pl.months.forEach((z) => { const c = el('div', 'rm-wmbc'); const st = el('div', 'rm-wmbs'); [['approved', 'rm-wmba'], ['filled', 'rm-wmbf']].forEach(([k, cl]) => { const b = el('i', cl); b.style.height = (90 * z[k]) / mm + 'px'; b.title = `${z.m}: ${z[k]} ${k}`; st.append(b); }); c.append(st, el('span', '', z.m.split(' ')[0])); mb.append(c); });
    const lg = el('p', 'rm-wlg'); lg.innerHTML = '<i class="rm-wmba"></i>Approved <i class="rm-wmbf"></i>Filled';
    out.push(card('Hiring against plan', `${who}, ${x.wk.slice(0, 4)} to ${pl.m}: approved seats, seats filled by a joiner, and what is open now.`, pgrid, mb, lg));
    const tt = x.teams; const tb = el('table', 'rm-wtab rm-wteams'); const th = el('thead'); const hr = el('tr'); tt.cols.forEach((c) => hr.append(el('th', c.n ? 'rm-num' : '', c.l))); th.append(hr); tb.append(th);
    const bd = el('tbody'); const cmax = {}; tt.cols.forEach((c) => { if (c.n) cmax[c.k] = Math.max(1, ...tt.rows.filter((r) => !r.grp).map((r) => Math.abs(r[c.k] || 0))); });
    tt.rows.forEach((r) => { const row = el('tr', r.grp ? 'rm-wgrp' : ''); tt.cols.forEach((c, i) => { if (!i) { row.append(el('th', '', r.label.trim())); return; } const v = r[c.k]; const td = el('td', 'rm-num'); const sp = el('span', '', v ? (c.k === 'net' && v > 0 ? '+' : '') + n0(v) : '·'); if (v && c.q) Q(sp, Object.assign({}, c.q, r.qw ? { w: Object.assign({}, c.q.w || {}, r.qw) } : {}), `${c.l} · ${r.label.trim()}`, c.k === 'open' ? null : v); if (!r.grp && v && !['hc', 'net'].includes(c.k)) td.style.setProperty('--h', Math.min(1, Math.abs(v) / cmax[c.k]).toFixed(2)); td.append(sp); row.append(td); }); bd.append(row); });
    tb.append(bd); const tw = el('div', 'rm-wscroll'); tw.append(tb);
    out.push(card('Teams this week', `Openings and headcount (${tt.hcm || 'latest'}) for context; the week’s activity by team; joining pipeline, on notice and retentions.`, tw));
    const names = (q, cols) => { const rows = RM.people(q); if (rows == null) return el('p', 'rm-wlock', 'Names are not part of the demo.'); if (!rows.length) return null; const u = el('ul', 'rm-wnames'); rows.slice(0, 25).forEach((z) => u.append(el('li', '', [z.name, ...cols.map((k) => z[k])].filter(Boolean).join(' · ')))); if (rows.length > 25) u.append(el('li', 'rm-wnone', '+' + (rows.length - 25) + ' more: click the number')); return u; };
    const of = x.offers, jn = x.joiners, lv = x.leavers;
    const c1 = card('Offers', `${n0(of.n)} extended this week; acceptance over the last 12 weeks ${pc(of.rate12)} (${n0(of.acc12)} accepted, ${n0(of.dcl12)} declined or revoked).`,
      box('rm-wbigs', big(of.n, 'offers this week', `${n0(of.level.junior)} junior · ${n0(of.level.senior)} senior`, of.q), big(of.pipe, 'accepted, yet to join')),
      el('h4', '', 'By team'), list(of.by_team, null, (z) => Object.assign({}, of.q, { w: Object.assign({}, of.q.w, { team: z.k }) }), 'Offers'), el('h4', '', 'Why offers were declined (last 3 months)'), list(of.reasons), names(of.q, ['pos', 'team', 'status']));
    const c2 = card('Joiners', `${n0(jn.n)} joined this week; ${n0(jn.due_next)} accepted offers are due to join next week.`,
      box('rm-wbigs', big(jn.n, 'joined', `${n0(jn.level.junior)} junior · ${n0(jn.level.senior)} senior`, jn.q), big(jn.due_next, 'due next week')),
      el('h4', '', 'By team'), list(jn.by_team, null, (z) => Object.assign({}, jn.q, { w: Object.assign({}, jn.q.w, { team: z.k }) }), 'Joined'), el('h4', '', 'By source'), list(jn.by_source, null, (z) => Object.assign({}, jn.q, { w: Object.assign({}, jn.q.w, { source: z.k }) }), 'Joined'), names(jn.q, ['pos', 'team', 'source']));
    const c3 = card('Leavers', `${n0(lv.n)} left this week; ${n0(lv.ytd)} this year against ${n0(lv.ytd_join)} joiners; ${n0(lv.notice)} on notice now.`,
      box('rm-wbigs', big(lv.n, 'left this week', null, lv.q), big(lv.ytd, 'left this year'), big(pc(lv.early90), 'of joiners left within 90 days', '12 months to 3 months ago')),
      el('h4', '', 'This year: why'), hbars(lv.ytd_reason), lv.ytd && lv.ytd_nr / lv.ytd > 0.3 ? el('p', 'rm-wwarn', `${n0(lv.ytd_nr)} of ${n0(lv.ytd)} leavers this year have no reason recorded in the attrition sheet.`) : null,
      el('h4', '', 'This year: time at the company'), hbars(lv.ytd_tenure), names(lv.q, ['pos', 'team', 'ten']));
    const three = el('div', 'rm-w3'); three.append(c1, c2, c3); out.push(three);
    const nm = el('div', 'rm-wnet'); const nmx = Math.max(1, ...x.net.map((z) => Math.max(z.jj + z.sj, z.jl + z.sl)));
    x.net.forEach((z) => { const c = el('div', 'rm-wnc'); const up = el('div', 'rm-wnu'); const dn = el('div', 'rm-wnd'); [['jj', 'rm-wnj'], ['sj', 'rm-wns']].forEach(([k, cl]) => { const b = el('i', cl); b.style.height = (60 * z[k]) / nmx + 'px'; up.append(b); }); [['jl', 'rm-wnj'], ['sl', 'rm-wns']].forEach(([k, cl]) => { const b = el('i', cl); b.style.height = (60 * z[k]) / nmx + 'px'; dn.append(b); });
      const nn = z.jj + z.sj - z.jl - z.sl; c.title = `${z.m}: joined ${z.jj} junior + ${z.sj} senior; left ${z.jl} junior + ${z.sl} senior; net ${nn}`; c.append(up, el('b', nn < 0 ? 'rm-wneg' : '', (nn > 0 ? '+' : '') + nn), dn, el('span', '', z.m.split(' ')[0])); nm.append(c); });
    const nl = el('p', 'rm-wlg'); nl.innerHTML = '<i class="rm-wnj"></i>Junior (up to 2 years) <i class="rm-wns"></i>Senior (over 2 years) · joiners above the line, leavers below';
    out.push(card('Net hire this year', 'Joiners and leavers by month, junior and senior.', nm, nl));
    const mk = x.market; const ct = el('table', 'rm-wtab'); ct.innerHTML = '<thead><tr><th>Candidates’ current employer</th><th class="rm-num">HR interviews · week</th><th class="rm-num">Finals · week</th><th class="rm-num">HR interviews · month</th><th class="rm-num">Finals · month</th></tr></thead>';
    const cb = el('tbody'); mk.companies.forEach((z) => { const r = el('tr'); r.append(el('th', '', z.emp)); [['wh', 'HR call', 'wk'], ['wf', 'Final interview', 'wk'], ['mh', 'HR call', 'm'], ['mf', 'Final interview', 'm']].forEach(([k, st, per]) => { const td = el('td', 'rm-num'); const sp = el('span', '', z[k] ? n0(z[k]) : '·'); if (z[k]) Q(sp, { t: 'cp', w: Object.assign({ employer: z.emp, stage: st }, per === 'wk' ? { wk: x.wk } : { m: x.wk.slice(0, 7) }) }, `${z.emp} · ${st}`, z[k]); td.append(sp); r.append(td); }); cb.append(r); }); ct.append(cb);
    const pay = P.st === 'ok' && P.x ? P.x : null;
    const mk2 = el('div', 'rm-w2'); const mL = el('div', ''); mL.append(el('h4', '', 'Where our candidates come from'), ct, el('p', 'rm-note', `${n0(mk.n_cand_week)} candidates with a recorded employer were screened this week, from ${n0(mk.n_emp_week)} companies.`));
    const mR = el('div', ''); mR.append(el('h4', '', `Notice period (${x.wk.slice(0, 4)}, ${n0(mk.cand_year)} candidates)`), hbars(mk.notice));
    mk2.append(mL, mR); out.push(card('Market survey', 'Which employers our candidates work at and how soon they can join.', mk2));
    const pn = x.panels; const pt = el('table', 'rm-wtab'); pt.innerHTML = '<thead><tr><th>Interview round</th><th class="rm-num">Held</th><th class="rm-num">Qualified</th><th class="rm-num">Rejected</th><th class="rm-num">No-show</th><th class="rm-num">Awaiting result</th></tr></thead>';
    const ptb = el('tbody'); pn.stages.forEach((z) => { const r = el('tr'); [z.st, n0(z.n), n0(z.ok), n0(z.rej), n0(z.ns), n0(z.pend)].forEach((t, i) => r.append(el(i ? 'td' : 'th', i ? 'rm-num' + (i === 5 && z.pend ? ' rm-wflag' : '') : '', t))); ptb.append(r); }); pt.append(ptb);
    const pR = el('div', ''); pR.append(el('h4', '', 'Awaiting a result, by team'), hbars(pn.teams.filter((z) => z.pend).map((z) => ({ k: z.k, n: z.pend }))));
    if (pay && pay.panel && pay.panel.length) pR.append(el('h4', '', 'Interviewer load this month'), hbars(pay.panel.map((z) => ({ k: z.k + (z.pend ? ` (${z.pend} awaiting)` : ''), n: z.n }))));
    const ap = pn.approvals; const pL = el('div', ''); pL.append(pt, box('rm-wbigs', big(pn.pend, 'interviews awaiting a result', pn.m), big(ap.n, 'approval requests', ap.days != null ? `median ${fmt.f1(ap.days)} days to decide` : ''), big(x.speed.s2o != null ? x.speed.s2o + ' d' : '—', 'screening to offer (median)', `previous 3 months ${x.speed.s2o3 != null ? x.speed.s2o3 + ' d' : '—'}`), big(x.speed.o2j != null ? x.speed.o2j + ' d' : '—', 'offer to joining (median)', `previous 3 months ${x.speed.o2j3 != null ? x.speed.o2j3 + ' d' : '—'}`)));
    const p2 = el('div', 'rm-w2'); p2.append(pL, pR); out.push(card('Interview panels, approvals and speed', `${pn.m} to date: the panels’ results, feedback still awaited, approvals and how long hiring takes.`, p2));
    if (s) {
      const dt = el('table', 'rm-wtab'); dt.innerHTML = '<thead><tr><th>#</th><th>Position</th><th>Team</th><th class="rm-num">Seats</th><th class="rm-num">Days open</th><th>Why it needs a decision</th><th>Detail</th></tr></thead>';
      const db = el('tbody'); s.decisions.slice(0, 12).forEach((z) => { const r = el('tr'); [String(z.prio), z.pos, z.team, n0(z.seats), n0(z.age), z.cat, z.comment].forEach((t, i) => r.append(el(i === 1 ? 'th' : 'td', [3, 4].includes(i) ? 'rm-num' : '', t))); db.append(r); }); dt.append(db);
      const dw = el('div', 'rm-wscroll'); dw.append(dt);
      const wt = el('div', ''); wt.append(el('h4', '', `Candidates waiting on a next step (${n0(s.wait_n)}; ${n0(s.wait_14)} for 14+ days)`), hbars(s.waiting.map((z) => ({ k: `${z.k} · median ${fmt.f1(z.med)} d`, n: z.n }))));
      const fw = el('div', ''); const fb = {}; s.forward.forEach((z) => { fb[z.bucket] = (fb[z.bucket] || 0) + z.n; });
      fw.append(el('h4', '', 'Joiners expected (accepted offers + pipeline × historical hire rate)'), hbars(Object.entries(fb).map(([k, n]) => ({ k, n: Math.round(n * 10) / 10 }))), el('h4', '', 'Next 30 days by team'), hbars(s.forward_team));
      const b2 = el('div', 'rm-w2'); b2.append(wt, fw);
      out.push(card('Decisions needed, bottlenecks and the next 90 days', `Today’s position (data to ${s.asof}): ${n0(s.idle)} open positions had no candidate activity in 30 days; ${n0(s.over180)} have been open 180+ days.`, dw, b2));
    }
    out.push(el('p', 'rm-note', `Weeks run Monday to Sunday. Data: tracker steps to ${x.asof.t}, offers to ${x.asof.o}, leavers to ${x.asof.l}. Hover any number for its evidence; click it for the deep dive and the people.`));
    e.replaceChildren(...out);
    e._xp = null;
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-wd]'); if (b && b.closest('#dash-root')) { set({ wd: b.dataset.wd }); return; }
    const d = ev.target.closest('[data-deck]'); if (d && d.closest('#dash-root') && window.RMD) { window.RMD.deck(d); }
  });
})();
