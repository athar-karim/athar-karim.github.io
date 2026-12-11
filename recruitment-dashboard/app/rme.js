(function (root) {
  const E = {};
  function pyFixed(x, d) {
    if (!isFinite(x)) return String(x);
    const neg = x < 0 || Object.is(x, -0); const ax = Math.abs(x);
    if (ax >= 1e21) return (neg ? '-' : '') + ax.toFixed(d);
    const full = ax.toFixed(Math.min(100, d + 60)); const dot = full.indexOf('.');
    const ip = full.slice(0, dot), fp = full.slice(dot + 1);
    const keep = fp.slice(0, d), rest = fp.slice(d);
    let digits = ip + keep; let up = false;
    if (rest[0] > '5') up = true; else if (rest[0] === '5') { if (/[1-9]/.test(rest.slice(1))) up = true; else up = (+(digits[digits.length - 1] || 0)) % 2 === 1; }
    if (up) digits = (BigInt(digits) + 1n).toString().padStart(digits.length, '0');
    const ilen = digits.length - d; const out = d ? digits.slice(0, ilen) + '.' + digits.slice(ilen) : digits;
    return (neg ? '-' : '') + (out.startsWith('.') ? '0' + out : out);
  }
  const group = (s) => { const neg = s[0] === '-'; if (neg) s = s.slice(1); const [i, f] = s.split('.'); const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (neg ? '-' : '') + g + (f !== undefined ? '.' + f : ''); };
  const nan = (v) => v === null || v === undefined || (typeof v === 'number' && isNaN(v));
  const pyRound = (v) => { const n = +pyFixed(v, 0); return n === 0 ? 0 : n; };
  const num = (v) => (nan(v) ? '—' : group(String(pyRound(v))));
  const agestr = (z) => (!nan(z.age_days) ? `${num(z.age_days)} d open` : !nan(z.days_since) ? `waiting ${num(z.days_since)} d` : '');
  const f1 = (v) => (nan(v) ? '—' : group(pyFixed(v, 1)));
  const pct = (v) => (nan(v) ? '—' : pyFixed(v * 100, 0) + '%');
  const pct1_ = (v) => (v === null || v === undefined ? '—' : pyFixed(v * 100, 1) + '%');
  const days = (v) => (nan(v) ? '—' : pyRound(v) + ' d');
  const ratio = (a, b) => (b && !nan(b) ? a / b : (typeof b === 'number' && isNaN(b) ? a / b : null));
  const tone = (good, warn) => (good ? 'ok' : warn ? 'warn' : 'bad');
  const worst = (...s) => (s.includes('bad') ? 'bad' : s.includes('warn') ? 'warn' : s.includes('ok') ? 'ok' : '');
  const int = (v) => (nan(v) ? v : Math.trunc(v));
  const tr = (v) => (v === null || v === undefined ? true : typeof v === 'number' ? v !== 0 : typeof v === 'string' ? v !== '' : !!v);
  const ps = (v) => (v === null || v === undefined ? 'nan' : String(v));
  const pymax = (a, b) => (b > a ? b : a);
  function clean(x) {
    if (typeof x === 'number') return isNaN(x) ? null : Number.isInteger(x) ? x : +pyFixed(x, 3);
    if (Array.isArray(x)) return x.map(clean);
    if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x)) { if (x[k] !== undefined) o[k] = clean(x[k]); } return o; }
    return x;
  }
  E.fmt = { pyFixed, num, f1, pct, pct1_, days, clean };
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const pad = (n, w) => String(n).padStart(w, '0');
  const addm = (m, k) => { const y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + k; return pad(y + Math.floor(mo / 12), 4) + '-' + pad((((mo % 12) + 12) % 12) + 1, 2); };
  const months = (a, b) => { const out = []; let m = a; while (m <= b && out.length < 600) { out.push(m); m = addm(m, 1); } return out; };
  const ml = (m) => (typeof m === 'string' && /^\d{4}-\d{2}/.test(m)) ? `${MON[+m.slice(5, 7) - 1]} ’${m.slice(2, 4)}` : '(awaiting data)';
  const dayAdd = (d, k) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
  E.addm = addm; E.months = months; E.ml = ml;
  let K = null, T = {};
  function mkP(key, a, b, label, end) {
    const ms = months(a, b); return { key, ms: new Set(ms), mlist: ms, prev: new Set(ms.map((m) => addm(m, -12))), prevlist: ms.map((m) => addm(m, -12)), label, end, first: ms[0], last: ms[ms.length - 1] };
  }
  E.period = function (key, k2) {
    const KK = k2 || K; if (!KK) return null; const L = KK.LAST, FULL = KK.FULL;
    if (key === 'cy') return mkP('cy', L.slice(0, 4) + '-01', L, `CY ${L.slice(0, 4)} to date`, L.slice(0, 4) + '-12');
    if (key === 'fy') { const a = KK.FY0; return mkP('fy', a, L, `FY${String(+a.slice(0, 4) + 1).slice(2)} to date`, String(+a.slice(0, 4) + 1) + '-09'); }
    if (key === 'l12') return mkP('l12', addm(L, -11), L, 'the last 12 months', null);
    if (key === 'lfm') return mkP('lfm', FULL, FULL, ml(FULL), null);
    let m = /^cy(\d{4})$/.exec(key || '');
    if (m) { const y = m[1]; const b = y + '-12' > L ? L : y + '-12'; return mkP(key, y + '-01', b < y + '-01' ? y + '-01' : b, `CY ${y}` + (b < y + '-12' ? ' to date' : ''), null); }
    m = /^fy(\d{4})$/.exec(key || '');
    if (m) { const y = +m[1]; const a = (y - 1) + '-10', e = y + '-09'; const b = e > L ? L : e; return mkP(key, a, b < a ? a : b, `FY${String(y).slice(2)} (Oct ’${String(y - 1).slice(2)}–Sep ’${String(y).slice(2)})` + (b < e ? ' to date' : ''), null); }
    m = /^c:(\d{4}-\d{2}):(\d{4}-\d{2})$/.exec(key || '');
    if (m) { let a = m[1], b = m[2]; if (a > b) [a, b] = [b, a]; const bb = b > L ? L : b; return mkP(key, a, bb < a ? a : bb, a === bb ? ml(a) : `${ml(a)} – ${ml(bb)}`, null); }
    return null;
  };
  const MP = (m) => ({ key: m, ms: new Set([m]), mlist: [m], prev: new Set([addm(m, -12)]), prevlist: [addm(m, -12)], label: ml(m) + (m === K.NOWM ? ' (to date)' : ''), end: null, first: m, last: m, pm: addm(m, -1) });
  const WP = (w) => ({ key: w, start: dayAdd(w, -6), end: w, label: K.WLAB[w], m: w.slice(0, 7), y: w.slice(0, 4), prev: dayAdd(w, -7), last4: [1, 2, 3, 4].map((k) => dayAdd(w, -7 * k)) });
  const TAB = {
    o: { d: 'dept', r: 'rec', g: 'prog', l: 'offer log' }, pl: { d: 'dept', l: 'plan' }, ol: { d: 'dept', r: 'owner', l: 'open positions' }, fw: { d: 'dept', g: 'prog', l: 'expected joiners' },
    dec: { d: 'dept', r: 'owner', l: 'decision list' }, stp: { d: 'dept', r: 'rec', g: 'prog' }, tth: { d: 'dept', r: 'rec', g: 'prog' }, stl: { d: 'dept', r: 'rec', g: 'prog' },
    qoh: { d: 'dept', r: 'rec', g: 'prog' }, lv: { d: 'dept', l: 'leavers' }, rsn: { d: 'dept', r: 'rec', g: 'prog' }, xt: { d: 'dept', l: 'leavers' }, hc: { d: 'dept', l: 'headcount' },
    rqc: { d: 'dept', l: 'closed requisitions' }, mk: { d: 'dept', g: 'prog' }, dly: { d: 'dept', r: 'rec', g: 'prog' }, f: { d: 'dept', r: 'rec', g: 'prog' }, flow: { d: 'dept', r: 'rec', g: 'prog' },
    pn: { d: 'dept', g: 'prog' }, pn1: { d: 'dept', g: 'prog' }, wkdf: { d: 'dept', r: 'rec', g: 'prog' }, cmp: { d: 'dept', r: 'rec', g: 'prog' },
  };
  const FILES = { core: 1, fun: 1, flow: 1, pan: 1, wk: 1 };
  E.files = Object.keys(FILES).map((k) => 'remake_live_' + k);
  const val = (x) => (typeof x === 'string' && /^[\[{]/.test(x) ? JSON.parse(x) : x);
  E.add = function (items) { const out = E.decode(items); for (const [name, rows] of Object.entries(out)) { if (name === 'K') K = rows; else T[name] = rows; } };
  E.decode = function (items) {
    const cols = {}; const res = {};
    for (const it of items) {
      if (it.t === 'K') { res.K = val(it.v); continue; }
      const t = cols[it.t] || (cols[it.t] = { n: 0, c: {} });
      if (it.k === 'rows') { t.n = +it.v; continue; }
      const v = val(it.v);
      if (it.k === 'd') { const d = val(it.d); t.c[it.c] = v.map((i) => (i < 0 ? null : d[i])); }
      else if (it.k === 'b') t.c[it.c] = v.map((i) => (i === null ? null : !!i));
      else t.c[it.c] = v.map((x) => (x === null ? NaN : x));
    }
    for (const [name, t] of Object.entries(cols)) {
      const ks = Object.keys(t.c); const rows = new Array(t.n);
      for (let i = 0; i < t.n; i++) { const r = {}; for (const k of ks) r[k] = t.c[k][i]; rows[i] = r; }
      res[name] = rows;
    }
    return res;
  };
  E.ready = () => !!K && ['o', 'f', 'flow', 'pn', 'wkdf'].every((t) => T[t]);
  E.K = () => K;
  E.reset = () => { K = null; T = {}; };
  let S = null, ctx = null;
  function F(name, o) {
    o = o || {}; const m = TAB[name]; const dcol = 'd' in o ? o.d : m.d, rcol = 'r' in o ? o.r : m.r, gcol = 'g' in o ? o.g : m.g;
    const rows = T[name];
    if (S.G && !gcol && o.g !== null) ctx.gmiss.add(m.l || name);
    if (!S.D && !S.R && !S.G) return rows;
    return rows.filter((z) => (!S.D || !dcol || S.D.has(z[dcol])) && (!S.R || !rcol || S.R.has(z[rcol])) && (!S.G || !gcol || z[gcol] === S.G));
  }
  const U = () => (S.raw ? 'n' : 'u');
  const r9 = (v) => Math.floor(v * 1e9 + 0.5) / 1e9;
  const sum = (rows, k) => { let s = 0; for (const z of rows) { const v = z[k]; if (typeof v === 'number' && !isNaN(v)) s += v; } return s; };
  const cnt = (rows, fn) => { let n = 0; for (const z of rows) if (fn(z)) n++; return n; };
  function median(a) { const x = a.filter((v) => typeof v === 'number' && !isNaN(v)).sort((p, q) => p - q); if (!x.length) return null; const m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; }
  const med = (rows, k) => median(rows.map((z) => z[k]));
  const medNaN = (rows, k) => { const v = median(rows.map((z) => z[k])); return v === null ? NaN : v; };
  function percentile(a, q) { const x = a.slice().sort((p, r) => p - r); const i = (x.length - 1) * q; const lo = Math.floor(i), hi = Math.ceil(i); return x[lo] + (x[hi] - x[lo]) * (i - lo); }
  const cmpS = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  function groupBy(rows, key) { const m = new Map(); for (const z of rows) { const k = typeof key === 'function' ? key(z) : z[key]; if (k === null || k === undefined || (typeof k === 'number' && isNaN(k))) continue; let g = m.get(k); if (!g) m.set(k, (g = [])); g.push(z); } return [...m.entries()].sort((a, b) => cmpS(a[0], b[0])); }
  const sortDesc = (arr, f) => arr.map((x, i) => [x, i]).sort((a, b) => { const va = f(a[0]), vb = f(b[0]); const na = nan(va), nb = nan(vb); if (na || nb) return na === nb ? a[1] - b[1] : na ? 1 : -1; return vb - va || a[1] - b[1]; }).map((x) => x[0]);
  const sortAsc = (arr, f) => arr.map((x, i) => [x, i]).sort((a, b) => { const va = f(a[0]), vb = f(b[0]); const na = nan(va), nb = nan(vb); if (na || nb) return na === nb ? a[1] - b[1] : na ? 1 : -1; return va - vb || a[1] - b[1]; }).map((x) => x[0]);
  const gsumDesc = (rows, key, v) => sortDesc(groupBy(rows, key).map(([k, g]) => [k, v ? sum(g, v) : g.length]), (x) => x[1]);
  function vcounts(rows, key) { const m = new Map(); for (const z of rows) { const k = z[key]; if (k === null || k === undefined) continue; m.set(k, (m.get(k) || 0) + 1); } return sortDesc([...m.entries()], (x) => x[1]); }
  const ACC = new Set(['Hired', 'Pipeline']), DECL = new Set(['Declined', 'Accepted - Declined', 'Offer Revoked']);
  const hires = (rows, ms) => rows.filter((z) => z.status === 'Hired' && ms.has(z.md));
  function ostats(rows, ms) {
    const e = rows.filter((z) => ms.has(z.me)); const a = cnt(e, (z) => ACC.has(z.status)); const dcl = cnt(e, (z) => DECL.has(z.status));
    return { ext: e.length, acc: a, dec: dcl, ren: cnt(e, (z) => z.status === 'Accepted - Declined'), rev: cnt(e, (z) => z.status === 'Offer Revoked'), rate: ratio(a, a + dcl) };
  }
  const scount = (rows, stage, ms) => int(sum(rows.filter((z) => z.stage === stage && ms.has(z.m)), U()));
  const recname = (r) => r + (r.startsWith('Graduate') ? ' (concluded)' : K.STATUS[r] === 'Left' ? ' (left)' : '');
  const DL = () => S.dlab, RL = () => S.rlab;
  const one = () => !!S.D && S.D.size === 1;
  function plan_rows(pp) {
    const x = F('pl', { r: null }); const out = []; const fw = F('fw', { r: null }); const ol = T.ol;
    for (const [dept, v] of groupBy(x, 'dept')) {
      const plan = sum(v.filter((z) => z.m === pp.first), 'open_start') + sum(v.filter((z) => pp.ms.has(z.m)), 'approved');
      const filled = sum(v.filter((z) => pp.ms.has(z.m)), 'filled'); const other = sum(v.filter((z) => pp.ms.has(z.m)), 'closed_other');
      const exp = sum(fw.filter((z) => z.dept === dept), 'n'); const hold = sum(ol.filter((z) => z.dept === dept && z.hold === 'Hold'), 'seats');
      if (plan > 0) out.push({ dept, plan: int(plan), filled: int(filled), other: int(other), exp, hold: int(hold), gap: plan - filled - exp, q: { t: 'rq', on: 'em', w: { fl: 1, dept }, n: int(filled) } });
    }
    return sortDesc(out, (z) => z.gap);
  }
  function plan_tot(pp, prev) {
    const x = F('pl', { r: null }); const ms = prev ? pp.prev : pp.ms; const first = prev ? pp.prevlist[0] : pp.first;
    const plan = sum(x.filter((z) => z.m === first), 'open_start') + sum(x.filter((z) => ms.has(z.m)), 'approved'); const filled = sum(x.filter((z) => ms.has(z.m)), 'filled');
    return [int(plan), int(filled), int(sum(x.filter((z) => ms.has(z.m)), 'closed_other'))];
  }
  function projection(pp) {
    if (!pp.end || S.G) return null;
    const [plan, filled] = plan_tot(pp); if (!plan) return null;
    const reg = F('o', { r: null, g: null }).filter((z) => z.prog !== 'Graduate Program');
    const last6 = months(addm(K.FULL, -5), K.FULL); const by = last6.map((m) => hires(reg, new Set([m])).length);
    const pace = percentile(by, 0.5), q1 = percentile(by, 0.25), q3 = percentile(by, 0.75);
    const left = months(addm(pp.last, 1), pp.end).length;
    const pipe = sum(F('ol', { r: null }).filter((z) => z.hold !== 'Hold').map((z) => ({ v: nan(z.exp_from_pipeline) ? 0 : z.exp_from_pipeline })), 'v');
    return { plan, filled, pipe, pace, left, mid: filled + pipe + pace * left, lo: filled + pipe + q1 * left, hi: filled + pipe + q3 * left, end: pp.end };
  }
  const lines_for = () => F('ol');
  function fill_tot(pp) {
    const filled = int(sum(F('pl', { r: null }).filter((z) => pp.ms.has(z.m)), 'filled'));
    const active = int(sum(F('ol', { r: null }).filter((z) => z.hold !== 'Hold'), 'seats'));
    return [filled, active, ratio(filled, filled + active)];
  }
  const decisions_for = () => F('dec').map((x, i) => [x, i]).sort((a, b) => (a[0].prio - b[0].prio) || ((nan(a[0].age_days) || nan(b[0].age_days)) ? (nan(a[0].age_days) ? 1 : 0) - (nan(b[0].age_days) ? 1 : 0) : b[0].age_days - a[0].age_days) || a[1] - b[1]).map((x) => x[0]);
  const STEPS = [['s1', 'Screen → assess'], ['s2', 'Assess → 1st interview'], ['s3', 'Extra rounds'], ['s4', 'Last → final'], ['s5', 'Final → approvals'], ['s6', 'Approvals → offer'], ['s7', 'Offer → accept'], ['s8', 'Accept → join']];
  function steps_meds(pp) { const x = F('stp').filter((z) => pp.ms.has(z.m)); return [STEPS.map(([k, l]) => ({ l, v: med(x, k) || 0 })), x.length]; }
  const tth_med = (pp, prev) => med(F('tth').filter((z) => (prev ? pp.prev : pp.ms).has(z.m)), 'scr_to_offer');
  function qoh_years() {
    const out = [];
    for (const [y, v] of groupBy(F('qoh'), (z) => z.m.slice(0, 4))) {
      const h = sum(v, 'hires'), e = sum(v, 'elig_365'), l = sum(v, 'left_365'), l90 = sum(v, 'left_90');
      if (h && e / h >= 0.9) out.push({ y, h: int(h), e: int(e), l: int(l), l90: int(l90), rate: e ? l / e : null });
    }
    return out;
  }
  const B = {};
  const SACC = ['Hired', 'Pipeline'], SDECL = ['Declined', 'Accepted - Declined', 'Offer Revoked'];
  const reg = (page, k, dims, fn) => { (B[page] || (B[page] = {}))[k] = [dims, fn]; };
  reg('brief', 'spine', 'pdr', (pp) => {
    const [plan, filled] = plan_tot(pp), [pplan, pfilled] = plan_tot(pp, true); const rate = ratio(filled, plan), prate = ratio(pfilled, pplan);
    const open_seats = int(sum(lines_for(), 'seats'));
    const s_dem = rate === null || prate === null ? '' : tone(rate >= prate, rate >= prate - 0.05);
    const scr = scount(F('f'), 'Screening', pp.ms);
    const oo = F('o'); const hs = hires(oo, pp.ms); const src = vcounts(hs.filter((z) => z.source !== '(Not recorded)' && z.source !== ''), 'source');
    const tsh = src.length ? ratio(src[0][1], hs.length) : null;
    const t = tth_med(pp); const s_pip = t === null ? '' : tone(t <= K.SLA, t <= K.SLA * 1.2);
    const wait = cnt(F('stl'), (z) => z.days >= 14);
    const os_ = ostats(oo, pp.ms); const t12 = ostats(oo, new Set(months(addm(pp.last, -11), pp.last))).rate;
    const s_off = os_.rate === null || t12 === null ? '' : tone(os_.rate >= t12, os_.rate >= t12 - 0.05);
    const h = hs.length, hp = hires(oo, pp.prev).length; const ch = ratio(h - hp, hp); const s_join = ch === null ? '' : tone(ch >= 0, ch >= -0.2);
    const q = qoh_years(); const ql = q.length ? q[q.length - 1] : null; const n = K.TL.n, idle = K.TL.idle;
    return [
      { k: 'demand', l: 'Demand', v: `${num(open_seats)} open`, s: `${pct(fill_tot(pp)[2])} fill rate`, st: '' },
      { k: 'sourcing', l: 'Sourcing', v: `${num(scr)} screened`, s: src.length ? `top: ${src[0][0]} (${pct(tsh)})` : 'no hires yet', st: tsh && tsh > 0.5 ? 'warn' : tsh ? 'ok' : '' },
      { k: 'pipeline', l: 'Pipeline', v: `${num(wait)} waiting 14+ d`, s: `${days(t)} to offer`, st: worst(s_pip, wait > 25 ? 'warn' : 'ok') },
      { k: 'offers', l: 'Offers', v: `${pct(os_.rate)} accepted`, s: `${num(os_.ext)} extended`, st: s_off },
      { k: 'joined', l: 'Joined', v: `${num(h)} hires`, s: ql ? `${pct(ql.rate)} of ${ql.y} hires left < 1 yr` : '', st: s_join },
      { k: 'team', l: 'Team', v: `${n} recruiters`, s: `${idle} idle positions`, st: tone(idle === 0, idle <= 3) },
    ];
  });
  reg('brief', 'lead', 'pdr', (pp) => {
    const parts = []; const who = S.D ? ` in ${DL()}` : '';
    const [filled, active, rate] = fill_tot(pp);
    if (filled + active) parts.push(`<b>${pct(rate)}</b> fill rate${who} in ${pp.label}: ${num(filled)} seats closed with a joiner against ${num(active)} active open seats.`);
    if (S.R) parts.push(` Fill rate covers the whole ${S.D ? (one() ? 'department' : 'departments chosen') : 'company'}; it is not split by recruiter.`);
    return parts.join('');
  });
  const pkOf = (z) => z.pos.trim().toLowerCase() + '|' + z.team.trim().toLowerCase();
  reg('brief', 'do', 'dr', () => {
    const all = decisions_for();
    return { items: all.slice(0, 30).map((z) => ({ big: String(int(z.seats)), t: `${z.pos} — ${z.team}`, sub: [z.cat, agestr(z), z.owner ? z.owner : 'nobody working it'].filter(Boolean).join(' · '), go: 'q-dec', prio: int(z.prio), pk: pkOf(z), sel: 'p' + pkOf(z) })), total: all.length };
  });
  reg('brief', 'next', 'dr', () => {
    const x = F('fw', { r: null }); const x30 = x.filter((z) => z.bucket === '0–30 days');
    const acc = r9(sum(x30.filter((z) => z.kind.startsWith('Accepted')), 'n')), pipe = r9(sum(x30.filter((z) => z.kind.startsWith('Pipeline')), 'n'));
    const aw = F('o').filter((z) => z.status === 'Pipeline'); const ln = lines_for();
    const p180 = cnt(ln, (z) => z.hold !== 'Hold' && z.age_days >= 150 && z.age_days < 180);
    return { items: [
      { big: num(acc), t: 'joiners with an accepted offer', sub: 'joining date within 30 days', go: 'q-next', dl: 'join30' },
      { big: f1(pipe), t: 'more expected from the pipeline', sub: 'candidates in process × historical hire rate', go: 'q-next', dl: 'pipe30' },
      { big: num(aw.length), t: 'accepted offers not yet joined', sub: 'offer log status "Pipeline"', go: 'q-next', dl: 'awaitjoin' },
      { big: num(p180), t: 'positions about to pass 180 days open', sub: 'active, 150–179 days today', go: 'demand', dl: 'p180' },
      { big: num(cnt(ln, (z) => z.fill_risk === 'High')), t: 'active positions at high risk', sub: 'not expected to fill within 6 months at the current pace', go: 'demand/open', dl: 'risk' },
    ] };
  });
  reg('brief', 'week', 'dr', () => {
    const win = (a) => { const d0 = dayAdd(a, -6); return (s) => { const v = s === null || s === undefined ? 'nan' : String(s); return v >= d0 && v <= a; }; };
    const wo = win(K.AS_O); const oo = F('o');
    const j = cnt(oo, (z) => z.status === 'Hired' && wo(z.doj)), e = cnt(oo, (z) => wo(z.ext));
    const a = cnt(oo, (z) => wo(z.resp) && ACC.has(z.status)), dc = cnt(oo, (z) => wo(z.resp) && DECL.has(z.status));
    const dl = F('dly'); const wt = win(K.AS_T);
    const scr = int(sum(dl.filter((z) => z.stage === 'Screening' && wt(z.d)), U())), ints = int(sum(dl.filter((z) => /^(Interview|Final)/.test(z.stage) && wt(z.d)), U()));
    return { items: [
      { big: num(j), t: 'joined', sub: `offer log to ${K.AS_O}`, go: 'week', dl: 'w_join' },
      { big: num(e), t: 'offers extended', sub: `${a} accepted · ${dc} declined`, go: 'week', dl: 'w_off' },
      { big: num(scr), t: 'screened', sub: `${ints} interviews held · trackers to ${K.AS_T}`, go: 'week', dl: 'w_scr' },
    ] };
  });
  reg('brief', 'qnext', 'd', () => {
    const x = F('fw', { r: null }); const acc = r9(sum(x.filter((z) => z.kind.startsWith('Accepted')), 'n')), pipe = r9(sum(x.filter((z) => z.kind.startsWith('Pipeline')), 'n'));
    const seats = int(sum(F('ol', { r: null }).filter((z) => z.hold !== 'Hold'), 'seats'));
    return `About <b>${f1(acc + pipe)}</b> joiners are expected in the next 90 days${S.D ? ' in ' + DL() : ''} against ${num(seats)} active seats: ${num(acc)} with an accepted offer and ${f1(pipe)} from candidates in process × the historical hire rate at their stage.`;
  });
  reg('brief', 'qdec', 'dr', () => {
    const x = decisions_for(); if (!x.length) return 'No positions need a decision for the filters chosen.';
    const h = x.filter((z) => /hold/.test(z.cat)), i = x.filter((z) => /No activity|Nobody/.test(z.cat)), l = x.filter((z) => /left/.test(z.cat));
    return `<b>${num(x.length)}</b> positions need a decision: ${num(h.length)} on hold 60+ days (${num(sum(h, 'seats'))} seats), ${num(i.length)} with no recruiter activity or nobody working them, ${num(l.length)} whose owner has left. Top of the list: ${x.slice(0, 3).map((z) => z.pos).join(', ')}.`;
  });
  reg('brief', 'changed', 'dr', () => {
    if (!K.CHG) return { first: 1, items: [], note: 'Changes show after the next refresh: this is the first build with a saved snapshot.' };
    const x = K.CHG.filter((c) => (!S.D || S.D.has(c.dept)) && (!S.R || S.R.has(c.rec)));
    const item = (kind, t, go, sub) => {
      const v = x.filter((c) => c.kind === kind); const n = v.reduce((s, c) => s + c.n, 0);
      const cm = new Map(); for (const c of v) cm.set(c.label, (cm.get(c.label) || 0) + c.n);
      const top = sortDesc([...cm.entries()], (z) => z[1]).slice(0, 2);
      return { big: num(n), t, sub: sub || top.map(([k, m]) => k + (m > 1 ? ` ×${m}` : '')).join(', ') + (v.length > 2 ? ' …' : ''), go, dl: n ? 'c_' + kind : '' };
    };
    const items = [item('hire', 'new hires recorded', 'joined'), item('offer', 'offers extended', 'offers'), item('decl', 'offers turned down', 'q-no'),
      item('stuck', 'candidates newly waiting 14+ days', 'workspace/stalled'), item('hold', 'seats moved to hold', 'demand/open'),
      item('opened', 'seats opened', 'demand/open'), item('closed', 'seats closed or filled', 'demand')];
    if (!S.R) items.push(item('left', 'leavers recorded', 'q-net'));
    const pa = K.PREV;
    return { items, since: pa.trackers, note: `Compared with the refresh of ${pa.trackers} (offers to ${pa.offers}, leavers to ${pa.leavers}).` + (S.R ? ' Leavers are not split by recruiter.' : '') };
  });
  reg('demand', 'head', 'pdr', (pp) => {
    const [plan, filled, other] = plan_tot(pp), [pplan, pfilled] = plan_tot(pp, true);
    const ln = lines_for(); const open_ = int(sum(ln, 'seats')); const hold = int(sum(ln.filter((z) => z.hold === 'Hold'), 'seats'));
    const act = ln.filter((z) => z.hold !== 'Hold'); const idle = cnt(act, (z) => nan(z.days_since) || z.days_since >= 30);
    const exp90 = r9(sum(F('fw', { r: null }), 'n')); const rate = ratio(filled, plan), prate = ratio(pfilled, pplan);
    const s1 = rate === null || prate === null ? '' : tone(rate >= prate, rate >= prate - 0.05);
    const gap = plan_rows(pp);
    const [f_, a_, fr] = fill_tot(pp);
    let ans = `<b>${pct(fr)}</b> fill rate${S.D ? ' in ' + DL() : ''} in ${pp.label}: ${num(f_)} seats closed with a joiner against ${num(a_)} active open seats.`;
    ans += ` ${num(open_)} seats are open today (${num(hold)} on hold); <b>${num(idle)}</b> active positions have had no activity for 30+ days. About ${f1(exp90)} joiners are expected in the next 90 days.`;
    const hi = act.filter((z) => z.fill_risk === 'High');
    if (hi.length) ans += ` <b>${num(hi.length)}</b> active positions (${num(sum(hi, 'seats'))} seats) are not expected to fill within 6 months at the current pace.`;
    if (S.R) ans += ` Open positions are those ${RL()} works; the fill rate is not split by recruiter.`;
    return { answer: ans, kpis: [
      { l: 'Fill rate', v: pct(fr), s: `${num(f_)} closed ÷ ${num(f_ + a_)} (active + closed)`, q: { t: 'rq', on: 'em', w: { fl: 1 }, n: int(f_), lab: 'Seats closed with a joiner · the requisitions' } },
      { l: 'Open seats now', v: num(open_), s: `${num(open_ - hold)} active, ${num(hold)} on hold`, q: { t: 'ol', sum: 'seats', n: open_, lab: 'Open seats now · the positions' } },
      { l: 'Active positions idle 30+ days', v: num(idle), s: 'no tracker activity for 30+ days', st: idle ? 'warn' : 'ok', q: { t: 'ol', f: 'idle', n: idle } }] };
  });
  reg('demand', 'board', 'pd', (pp) => ({ rows: plan_rows(pp) }));
  reg('demand', 'trend', 'pd', (pp) => {
    const x = F('pl', { r: null }).filter((z) => pp.ms.has(z.m)); const g = new Map(groupBy(x, 'm'));
    const s = (k) => pp.mlist.map((m) => (g.has(m) ? sum(g.get(m), k) : 0));
    return { cats: pp.mlist.map(ml), keys: pp.mlist, series: [{ n: 'Approved', v: s('approved'), c: 1, q: { t: 'rq', on: 'om' } }, { n: 'Filled', v: s('filled'), c: 0, q: { t: 'rq', on: 'em', w: { fl: 1 } } }, { n: 'Closed without hire', v: s('closed_other'), c: 7, q: { t: 'rq', on: 'em', w: { co: 1 } } }] };
  });
  reg('demand', 'open', 'dr', () => {
    const x = sortDesc(lines_for(), (z) => z.age_days);
    const risk = (z) => (z.hold === 'Hold' ? 'On hold' : !tr(z.in_process) ? 'Nobody in process' : tr(z.late_stage) ? 'Late-stage candidate' : 'Early stage only');
    return { cols: [{ k: 'pos', l: 'Position' }, { k: 'team', l: 'Team' }, { k: 'seats', l: 'Seats', n: 1 }, { k: 'status', l: 'Status' }, { k: 'age', l: 'Days open', n: 1 }, { k: 'owner', l: 'Working on it' }, { k: 'inproc', l: 'In process', n: 1 }, { k: 'fill', l: 'Expected to fill', sk: 'fd' }, { k: 'risk', l: 'Risk', tone: 1 }, { k: 'last', l: 'Last activity' }],
      rows: x.map((z) => ({ sel: 'p' + pkOf(z), pos: z.pos, team: z.team, seats: int(z.seats), status: risk(z), age: int(z.age_days), owner: z.owner || '—', inproc: int(z.in_process),
        fill: z.fill_txt, fd: nan(z.fill_days) ? 9999 : z.fill_days, risk: z.fill_risk, last: typeof z.last_date === 'string' ? `${z.last_date} (${ps(z.last_stage)})` : 'none logged' })) };
  });
  reg('demand', 'dec', 'dr', () => ({ items: decisions_for().map((z) => ({ big: String(int(z.seats)), t: `${z.pos} — ${z.team}`, sub: [z.cat, agestr(z), z.owner || 'nobody working it', `acts: ${ps(z.who)}`].filter(Boolean).join(' · '), note: z.comment, prio: int(z.prio), pk: pkOf(z), sel: 'p' + pkOf(z) })) }));
  reg('demand', 'why', 'dr', () => {
    const x = decisions_for();
    const C = [['hold', 'On hold 60+ days'], ['No activity since approval', 'No activity since approval'], ['No activity in 30', 'Idle 30+ days'], ['Nobody working', 'Nobody working it'], ['Owner has left', 'Owner has left'], ['Open 90', 'Open 90+ days, nothing near an offer'], ['Approval waiting', 'Approval waiting 7+ days'], ['Passed final', 'Passed final, no offer logged']];
    return { rows: C.map(([k, l]) => ({ label: l, value: cnt(x, (z) => z.cat.includes(k)), q: { t: 'dec', has: { cat: k } } })).filter((z) => z.value), total: x.length };
  });
  reg('demand', 'next', 'd', () => {
    const x = F('fw', { r: null }); const Bk = ['0–30 days', '31–60 days', '61–90 days'];
    const st = Bk.map((b) => ({ label: b, parts: [{ n: 'Accepted offer', v: sum(x.filter((z) => z.bucket === b && z.kind.startsWith('Accepted')), 'n'), c: 2, q: { t: 'fa', w: { bucket: b } } }, { n: 'Pipeline × hire rate', v: sum(x.filter((z) => z.bucket === b && z.kind.startsWith('Pipeline')), 'n'), c: 0 }] }));
    return { stack: st, by: gsumDesc(x, 'dept', 'n').filter((z) => z[1] > 0).map(([k, v]) => ({ label: k, value: v, pick: ['d', k] })) };
  });
  const okSrc = (z) => z.source !== '(Not recorded)' && z.source !== '';
  reg('sourcing', 'head', 'pdr', (pp) => {
    const scr = scount(F('f'), 'Screening', pp.ms); const hs = hires(F('o'), pp.ms); const n = hs.length || 1;
    const src = vcounts(hs.filter(okSrc), 'source'); const fresh = cnt(hs, (z) => z.exp === 'Fresh') / n, fem = cnt(hs, (z) => z.gender === 'Female') / n;
    const ts = src.length ? ratio(src[0][1], hs.length) : null;
    const ans = (src.length ? `<b>${src[0][0]}</b> brought ${pct(ts)} of the ${num(hs.length)} hires in ${pp.label}; ` : `No hires with a recorded source in ${pp.label}; `) + `<b>${pct(fresh)}</b> were new graduates and ${pct(fem)} were women. ${num(scr)} candidates were screened.`;
    const HQ = (w) => ({ t: 'o', on: 'md', w: Object.assign({ status: 'Hired' }, w) });
    return { answer: ans, kpis: [{ l: 'Top hiring source', v: src.length ? src[0][0] : '—', s: src.length ? `${pct(ts)} of hires` : '', st: ts && ts > 0.5 ? 'warn' : ts ? 'ok' : '', q: src.length ? Object.assign(HQ({ source: src[0][0] }), { n: src[0][1] }) : null },
      { l: 'New graduates', v: pct(fresh), s: 'share of hires', q: Object.assign(HQ({ exp: 'Fresh' }), { n: cnt(hs, (z) => z.exp === 'Fresh') }) }, { l: 'Women', v: pct(fem), s: 'share of hires', q: Object.assign(HQ({ gender: 'Female' }), { n: cnt(hs, (z) => z.gender === 'Female') }) }] };
  });
  reg('sourcing', 'hires', 'pdr', (pp) => {
    const hs = hires(F('o'), pp.ms); const scr = new Map(groupBy(F('f').filter((z) => z.stage === 'Screening' && pp.ms.has(z.m)), 'source').map(([k, g]) => [k, sum(g, U())]));
    const by = vcounts(hs.filter(okSrc), 'source').slice(0, 10);
    return { rows: by.map(([k, v]) => ({ label: k, value: v, sub: scr.get(k) ? `· 1 in ${num(scr.get(k) / v)} screened` : '', pick: ['s', k], q: { t: 'o', on: 'md', w: { status: 'Hired', source: k } } })), total: hs.length };
  });
  reg('sourcing', 'table', 'pdr', (pp) => {
    const ff = F('f').filter((z) => pp.ms.has(z.m)); const oo = F('o');
    const g = (st) => new Map(groupBy(ff.filter((z) => z.stage === st), 'source').map(([k, v]) => [k, sum(v, U())]));
    const scr = g('Screening'), ass = g('Assessment'), i1 = g('Interview 1'), fin = g('Final Interview');
    const off = new Map(groupBy(oo.filter((z) => pp.ms.has(z.me)), 'source').map(([k, v]) => [k, v.length])); const hs = new Map(groupBy(hires(oo, pp.ms), 'source').map(([k, v]) => [k, v.length]));
    const keys = sortDesc([...scr.entries()], (z) => z[1]).map((z) => z[0]).filter((k) => k !== '' && k !== '(Blank)').slice(0, 15);
    let tot = 0; for (const v of scr.values()) tot += v; tot = tot || 1;
    const G = (m, k) => m.get(k) || 0;
    const FQ = (st) => ({ t: 'fe', on: 'm', w: { stage: st }, u: 1 });
    return { cols: [{ k: 'src', l: 'Source' }, { k: 'scr', l: 'Screened', n: 1, q: FQ('Screening') }, { k: 'share', l: 'Share', n: 1, f: 'pct' }, { k: 'ass', l: 'Assessed', n: 1, q: FQ('Assessment') }, { k: 'i1', l: 'Interview 1', n: 1, q: FQ('Interview 1') }, { k: 'fin', l: 'Final', n: 1, q: FQ('Final Interview') }, { k: 'off', l: 'Offers', n: 1, q: { t: 'o', on: 'me' } }, { k: 'hire', l: 'Hires', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { k: 'conv', l: 'Screened → hired', n: 1, f: 'pct1' }],
      rows: keys.map((k) => ({ src: k, qw: { source: k }, scr: int(G(scr, k)), share: G(scr, k) / tot, ass: int(G(ass, k)), i1: int(G(i1, k)), fin: int(G(fin, k)), off: int(G(off, k)), hire: int(G(hs, k)), conv: ratio(G(hs, k), G(scr, k)) })) };
  });
  reg('sourcing', 'stage', 'pdr', (pp) => {
    const x = F('flow').filter((z) => pp.ms.has(z.m)); const Sx = ['Screened', 'Assessment', 'Interview', 'Final interview', 'Offer', 'Joined'];
    const top = gsumDesc(x, 'source', 'n').map((z) => z[0]).filter((k) => k !== '(Not recorded)' && k !== '').slice(0, 8);
    return { rows: top.map((k) => { const v = new Map(groupBy(x.filter((z) => z.source === k), 'stage').map(([s, g]) => [s, sum(g, 'n')])); return { label: k, parts: Sx.map((s, i) => ({ n: s === 'Screened' ? 'Screened only' : s, v: int(v.get(s) || 0), c: i, q: { t: 'fl', on: 'm', w: { source: k, stage: s } } })), pick: ['s', k] }; }) };
  });
  const EXP = ['Fresh', 'Junior', 'Mid 2+', 'Mid 4+', 'Senior 7+', 'Senior 12+'];
  reg('sourcing', 'exp', 'pdr', (pp) => { const hs = hires(F('o'), pp.ms); const v = new Map(vcounts(hs, 'exp')); return { rows: EXP.map((e) => ({ label: e, value: v.get(e) || 0, pick: ['x', e], q: { t: 'o', on: 'md', w: { status: 'Hired', exp: e } } })) }; });
  reg('sourcing', 'gender', 'dr', () => {
    const x = F('o').filter((z) => z.status === 'Hired' && z.md >= '2022-01');
    return { rows: groupBy(x, (z) => z.md.slice(0, 4)).map(([y, v]) => { const fm = cnt(v, (z) => z.gender === 'Female'); return { label: y, value: fm / v.length, sub: `· ${fm} of ${v.length}`, q: { t: 'o', w: { status: 'Hired', gender: 'Female' }, sw: { md: y }, n: fm } }; }) };
  });
  reg('sourcing', 'pay', 'd', () => {
    const x = F('mk', { r: null });
    const byx = EXP.filter((e) => cnt(x, (z) => z.exp === e) >= 5).map((e) => { const v = x.filter((z) => z.exp === e); return { exp: e, n: v.length, cur: med(v, 'cur'), expd: med(v, 'expd') }; });
    for (const z of byx) z.raise = z.cur && z.expd ? ratio(z.expd, z.cur) - 1 : null;
    const co = sortDesc(groupBy(x, 'employer').map(([k, v]) => ({ co: k, n: v.length, cur: medNaN(v, 'cur'), expd: medNaN(v, 'expd') })), (z) => z.n).slice(0, 12);
    return { n: x.length,
      byx: { cols: [{ k: 'exp', l: 'Experience' }, { k: 'n', l: 'Candidates', n: 1 }, { k: 'cur', l: 'Median current pay', n: 1, f: 'amt' }, { k: 'expd', l: 'Median expected', n: 1, f: 'amt' }, { k: 'raise', l: 'Raise asked', n: 1, f: 'pct' }], rows: byx },
      co: { cols: [{ k: 'co', l: 'Current employer' }, { k: 'n', l: 'Candidates', n: 1 }, { k: 'cur', l: 'Median current pay', n: 1, f: 'amt' }, { k: 'expd', l: 'Median expected', n: 1, f: 'amt' }], rows: co } };
  });
  reg('pipeline', 'head', 'pdr', (pp) => {
    const ff = F('f'); const scr = scount(ff, 'Screening', pp.ms), i1 = scount(ff, 'Interview 1', pp.ms); const off = cnt(F('o'), (z) => pp.ms.has(z.me));
    const t = tth_med(pp); const wait = cnt(F('stl'), (z) => z.days >= 14);
    const [meds] = steps_meds(pp); const m2 = sortDesc(meds.slice(0, 6).filter((m) => m.v), (z) => z.v);
    const s1 = t === null ? '' : tone(t <= K.SLA, t <= K.SLA * 1.2);
    let ans = `${num(scr)} candidates screened in ${pp.label}; median <b>${days(t)}</b> from screening to offer (target ${num(K.SLA)}).`;
    if (m2.length) ans += ` Most time is lost at <b>${m2[0].l.toLowerCase()}</b> (${days(m2[0].v)})` + (m2.length > 1 ? ` and ${m2[1].l.toLowerCase()} (${days(m2[1].v)}).` : '.');
    ans += ` <b>${num(wait)}</b> candidates have waited 14+ days for a next step.`;
    return { answer: ans, kpis: [{ l: 'Time to hire (median)', v: days(t), s: `screening → offer · target ${num(K.SLA)} d`, st: s1, q: { t: 'tth', on: 'm', n: cnt(F('tth'), (z) => pp.ms.has(z.m)) } }, { l: 'Waiting 14+ days', v: num(wait), s: 'candidates with no next step logged', st: wait > 25 ? 'warn' : 'ok', q: { t: 'stl', ge: { days: 14 }, n: wait } }, { l: 'Interview 1 → offer', v: pct(ratio(off, i1)), s: `${num(off)} offers from ${num(i1)} first interviews` , q: { t: 'o', on: 'me', n: off } }] };
  });
  reg('pipeline', 'wf', 'pdr', (pp) => { const [meds, n] = steps_meds(pp); if (!n) return { steps: [], n: 0 }; const xs = F('stp').filter((z) => pp.ms.has(z.m)); meds.forEach((m_, i) => { const k_ = STEPS[i][0]; m_.q = { t: 'stp', on: 'm', nn: k_, n: cnt(xs, (z) => !nan(z[k_])) }; }); return { steps: meds, n, to_offer: meds.slice(0, 6).reduce((s, m) => s + m.v, 0), sla: K.SLA, tth: tth_med(pp) }; });
  reg('pipeline', 'funnel', 'pdr', (pp) => {
    const ff = F('f'), oo = F('o');
    const Sx = [['Screened', (ms) => scount(ff, 'Screening', ms)], ['Assessed', (ms) => scount(ff, 'Assessment', ms)], ['Interview 1', (ms) => scount(ff, 'Interview 1', ms)], ['Final interview', (ms) => scount(ff, 'Final Interview', ms)], ['Offers extended', (ms) => cnt(oo, (z) => ms.has(z.me))], ['Hires', (ms) => hires(oo, ms).length]];
    const Q = [{ t: 'fe', on: 'm', w: { stage: 'Screening' }, u: 1 }, { t: 'fe', on: 'm', w: { stage: 'Assessment' }, u: 1 }, { t: 'fe', on: 'm', w: { stage: 'Interview 1' }, u: 1 }, { t: 'fe', on: 'm', w: { stage: 'Final Interview' }, u: 1 }, { t: 'o', on: 'me' }, { t: 'o', on: 'md', w: { status: 'Hired' } }];
    const rows = []; let prev = null;
    Sx.forEach(([l, fn], i) => { const v = fn(pp.ms), pv = fn(pp.prev); rows.push({ label: l, value: v, sub: (prev ? `· ${pct(ratio(v, prev))} of previous` : '') + ` · last year ${num(pv)}`, pick: ['g', l], q: Q[i] }); prev = v; });
    return { rows };
  });
  reg('pipeline', 'stuck', 'dr', () => {
    const x = F('stl').filter((z) => z.days >= 14); const w = vcounts(x, 'waiting').slice(0, 7);
    const pos = sortDesc(groupBy(x, (z) => (z.pos === null || z.team === null ? null : JSON.stringify([z.pos, z.team]))).map(([k, g]) => ({ k: JSON.parse(k), n: g.length, mx: Math.max(...g.map((z) => z.days)) })), (z) => z.n).slice(0, 5);
    return { total: x.length, q: { t: 'stl', ge: { days: 14 }, n: x.length }, rows: w.map(([k, v]) => ({ label: k, value: v, q: { t: 'stl', ge: { days: 14 }, w: { waiting: k } } })), items: pos.map((z) => ({ big: String(z.n), t: `${z.k[0]} · ${z.k[1]}`, sub: `longest wait ${int(z.mx)} d`, q: { t: 'stl', ge: { days: 14 }, w: { pos: z.k[0], team: z.k[1] }, n: z.n } })) };
  });
  reg('pipeline', 'monthly', 'pdr', (pp) => {
    const ff = F('f'), oo = F('o');
    const rows = pp.mlist.map((m) => { const one_ = new Set([m]); const s = scount(ff, 'Screening', one_), i = scount(ff, 'Interview 1', one_), fi = scount(ff, 'Final Interview', one_); const of_ = cnt(oo, (z) => z.me === m); const h = hires(oo, one_).length; return { m: ml(m), mk: m, scr: s, i1: i, fin: fi, off: of_, hire: h, conv: ratio(of_, s) }; });
    return { cols: [{ k: 'm', l: 'Month' }, { k: 'scr', l: 'Screened', n: 1, q: { t: 'fe', on: 'm', w: { stage: 'Screening' }, u: 1 } }, { k: 'i1', l: 'Interview 1', n: 1, q: { t: 'fe', on: 'm', w: { stage: 'Interview 1' }, u: 1 } }, { k: 'fin', l: 'Final', n: 1, q: { t: 'fe', on: 'm', w: { stage: 'Final Interview' }, u: 1 } }, { k: 'off', l: 'Offers', n: 1, q: { t: 'o', on: 'me' } }, { k: 'hire', l: 'Hires', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { k: 'conv', l: 'Offers per screened', n: 1, f: 'pct1' }], rows };
  });
  reg('pipeline', 'tth', 'pdr', (pp) => {
    const x = F('tth').filter((z) => pp.ms.has(z.m)); const key = one() ? 'team' : 'dept';
    const g = sortDesc(groupBy(x, key).map(([k, v]) => ({ k, median: medNaN(v, 'scr_to_offer'), size: v.length })), (z) => z.median);
    return { by: one() ? 'team' : 'department', rows: g.filter((z) => !isNaN(z.median)).map((z) => ({ label: z.k, value: z.median, sub: `· ${z.size} hires`, pick: one() ? null : ['d', z.k], q: { t: 'tth', on: 'm', w: { [key]: z.k }, n: z.size } })), sla: K.SLA };
  });
  reg('offers', 'head', 'pdr', (pp) => {
    const oo = F('o'); const s = ostats(oo, pp.ms); const t12 = ostats(oo, new Set(months(addm(pp.last, -11), pp.last))).rate;
    const s1 = s.rate === null || t12 === null ? '' : tone(s.rate >= t12, s.rate >= t12 - 0.05);
    const rr = gsumDesc(F('rsn').filter((z) => z.kind === 'Offer decline' && pp.ms.has(z.m)), 'reason', 'n');
    const ans = `<b>${num(s.ext)}</b> offers extended in ${pp.label}; <b>${pct(s.rate)}</b> accepted (12-month average ${pct(t12)}). ${num(s.dec)} were declined, reneged or revoked` + (rr.length ? `, most often "${rr[0][0]}".` : '.');
    return { answer: ans, kpis: [{ l: 'Offers extended', v: num(s.ext), s: pp.label, q: { t: 'o', on: 'me', n: s.ext } }, { l: 'Offer acceptance', v: pct(s.rate), s: `12-month average ${pct(t12)}`, st: s1, q: { t: 'o', on: 'me', i: { status: SACC }, n: s.acc } }, { l: 'Declined, reneged or revoked', v: num(s.dec), s: `${num(s.ren)} accepted then declined · ${num(s.rev)} revoked`, q: { t: 'o', on: 'me', i: { status: SDECL }, n: s.dec } }] };
  });
  reg('offers', 'month', 'pdr', (pp) => {
    const oo = F('o'); const ms = pp.mlist; const c = (m, f) => cnt(oo, (z) => z.me === m && f(z.status));
    const acc = ms.map((m) => c(m, (s) => ACC.has(s))), dcl = ms.map((m) => c(m, (s) => s === 'Declined')), ren = ms.map((m) => c(m, (s) => s === 'Accepted - Declined')), rev = ms.map((m) => c(m, (s) => s === 'Offer Revoked'));
    const rate = acc.map((a, i) => ratio(a, a + dcl[i] + ren[i] + rev[i]));
    return { cats: ms.map(ml), keys: ms, stacked: 1, series: [{ n: 'Accepted', v: acc, c: 2, q: { t: 'o', on: 'me', i: { status: SACC } } }, { n: 'Declined', v: dcl, c: 5, q: { t: 'o', on: 'me', w: { status: 'Declined' } } }, { n: 'Accepted then declined', v: ren, c: 1, q: { t: 'o', on: 'me', w: { status: 'Accepted - Declined' } } }, { n: 'Revoked', v: rev, c: 7, q: { t: 'o', on: 'me', w: { status: 'Offer Revoked' } } }], labels: rate.map((x) => (x !== null ? pct(x) : '')) };
  });
  const off_reasons = (kind) => (pp) => { const x = gsumDesc(F('rsn').filter((z) => z.kind === kind && pp.ms.has(z.m)), 'reason', 'n'); return { total: int(x.reduce((s, z) => s + z[1], 0)), rows: x.slice(0, 8).map(([k, v]) => ({ label: k, value: int(v), q: { t: 'rs', on: 'm', w: { kind, reason: k } } })) }; };
  reg('offers', 'decl', 'pdr', off_reasons('Offer decline')); reg('offers', 'rej', 'pdr', off_reasons('Rejection')); reg('offers', 'wd', 'pdr', off_reasons('Withdrawal'));
  reg('offers', 'year', 'dr', () => {
    const oo = F('o'); const ys = [...new Set(oo.map((z) => z.me.slice(0, 4)))].filter((y) => y !== 'nan').sort(cmpS); const rows = [];
    for (const y of ys) { if (y < '2022') continue; const s = ostats(oo, new Set(oo.map((z) => z.me).filter((m) => m.startsWith(y)))); if (s.ext) rows.push({ label: y, value: s.rate, sub: `· ${s.acc} of ${s.acc + s.dec}`, q: { t: 'o', sw: { me: y }, i: { status: SACC.concat(SDECL) }, n: s.acc + s.dec } }); }
    return { rows };
  });
  reg('joined', 'head', 'pdr', (pp) => {
    const oo = F('o'); const h = hires(oo, pp.ms).length, hp = hires(oo, pp.prev).length; const ch = ratio(h - hp, hp);
    const lvv = int(sum(F('lv', { r: null }).filter((z) => pp.ms.has(z.m)), 'n')); const q = qoh_years(); const ql = q.length ? q[q.length - 1] : null;
    let ans = `<b>${num(h)}</b> hires in ${pp.label}` + (ch !== null ? ` (${ch >= 0 ? 'up' : 'down'} ${pct(Math.abs(ch))} on the same months a year earlier)` : '') + `; ${num(lvv)} people left${S.D ? ' ' + DL() : ''}, so net hire is ${h - lvv >= 0 ? '+' : ''}${num(h - lvv)}.` + (ql ? ` <b>${pct(ql.rate)}</b> of ${ql.y} hires left within a year.` : '');
    if (S.R) ans += ' Leavers are not split by recruiter.';
    const kp = [{ l: 'Hires', v: num(h), s: ch !== null ? `${ch >= 0 ? '+' : ''}${pct(ch)} vs last year` : pp.label, st: ch === null ? '' : tone(ch >= 0, ch >= -0.2), q: { t: 'o', on: 'md', w: { status: 'Hired' }, n: h } }, { l: 'Net hires', v: (h - lvv >= 0 ? '+' : '') + num(h - lvv), s: `${num(h)} joined, ${num(lvv)} left`, q: { t: 'lvf', on: 'm', n: lvv, lab: 'Net hires · the people who left' } }, { l: 'Left within a year', v: ql ? pct(ql.rate) : '—', s: ql ? `people hired in ${ql.y}` : '', q: ql ? { t: 'qh', sw: { m: ql.y }, w: { left_365: 1 }, n: ql.l } : null }];
    return { answer: ans, kpis: kp };
  });
  reg('joined', 'month', 'pdr', (pp) => { const oo = F('o'); return { cats: pp.mlist.map(ml), keys: pp.mlist, series: [{ n: 'This period', v: pp.mlist.map((m) => hires(oo, new Set([m])).length), c: 0, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { n: 'Same month a year earlier', v: pp.prevlist.map((m) => hires(oo, new Set([m])).length), c: 7, q: { t: 'o', on: 'md', w: { status: 'Hired' } }, qk: pp.prevlist }] }; });
  reg('joined', 'jl', 'pd', (pp) => { const oo = F('o', { r: null }); const l_ = F('lv', { r: null }); return { cats: pp.mlist.map(ml), keys: pp.mlist, series: [{ n: 'Joined', v: pp.mlist.map((m) => hires(oo, new Set([m])).length), c: 2, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { n: 'Left', v: pp.mlist.map((m) => int(sum(l_.filter((z) => z.m === m), 'n'))), c: 5, q: { t: 'lvf', on: 'm' } }], note: `Leavers to ${K.AS_L}.` }; });
  reg('joined', 'qoh', 'dr', () => ({ rows: qoh_years().map((z) => ({ label: z.y, value: z.rate, sub: `· ${z.l} of ${z.e} · ${z.l90} in the first 90 days`, q: { t: 'qh', sw: { m: z.y }, w: { left_365: 1 }, n: z.l } })) }));
  const join_early = (by) => () => {
    const x = F('qoh').filter((z) => z[by] !== '' && z[by] !== '(Not recorded)');
    const g = sortDesc(groupBy(x, by).map(([k, v]) => ({ k, e: sum(v, 'elig_365'), l: sum(v, 'left_365') })).filter((z) => z.e >= 5).map((z) => ({ ...z, rate: z.l / z.e })), (z) => z.rate).slice(0, 8);
    return { rows: g.map((z) => ({ label: by === 'rec' ? recname(z.k) : z.k, value: z.rate, sub: `· ${int(z.l)} of ${int(z.e)}`, pick: by === 'rec' && K.RECS.includes(z.k) ? ['r', z.k] : by === 'source' ? ['s', z.k] : null, q: { t: 'qh', w: { [by]: z.k, left_365: 1 }, n: int(z.l) } })) };
  };
  reg('joined', 'esrc', 'dr', join_early('source')); reg('joined', 'erec', 'd', join_early('rec'));
  function team_perf(pp) {
    const ff = F('f', { r: null }).filter((z) => pp.ms.has(z.m)); const oo = F('o', { r: null }); const tt = F('tth', { r: null }).filter((z) => pp.ms.has(z.m));
    const rows = [];
    for (const k of K.RECS) {
      const x = ff.filter((z) => z.rec === k); const s = int(sum(x.filter((z) => z.stage === 'Screening'), U())); const ok_ = oo.filter((z) => z.rec === k);
      if (!s && !ok_.length) continue;
      const os_ = ostats(ok_, pp.ms); const h = hires(ok_, pp.ms).length;
      if (!(s || os_.ext || h)) continue;
      rows.push({ rec: recname(k), qw: { rec: k }, scr: s, i1: int(sum(x.filter((z) => z.stage === 'Interview 1'), U())), off: os_.ext, hire: h, acc: os_.rate, tth: med(tt.filter((z) => z.rec === k), 'scr_to_offer') });
    }
    return { cols: [{ k: 'rec', l: 'Recruiter' }, { k: 'scr', l: 'Screened', n: 1, q: { t: 'fe', on: 'm', w: { stage: 'Screening' }, u: 1 } }, { k: 'i1', l: 'Interview 1', n: 1, q: { t: 'fe', on: 'm', w: { stage: 'Interview 1' }, u: 1 } }, { k: 'off', l: 'Offers', n: 1, q: { t: 'o', on: 'me' } }, { k: 'hire', l: 'Hires', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { k: 'acc', l: 'Acceptance', n: 1, f: 'pct' }, { k: 'tth', l: 'Median days to offer', n: 1, f: 'days' }], rows: sortDesc(rows, (z) => z.scr) };
  }
  reg('team', 'perf', 'pd', team_perf);
  reg('qno', 'nohead', 'pdr', (pp) => {
    const s = ostats(F('o'), pp.ms); const rr = F('rsn').filter((z) => pp.ms.has(z.m));
    const dr = gsumDesc(rr.filter((z) => z.kind === 'Offer decline'), 'reason', 'n'); const wd = rr.filter((z) => z.kind === 'Withdrawal');
    const ns = int(sum(wd.filter((z) => z.reason === 'No show'), 'n')); const wo = gsumDesc(wd.filter((z) => z.reason !== 'No show'), 'reason', 'n'); const wos = int(wo.reduce((a, z) => a + z[1], 0));
    const scr = scount(F('f'), 'Screening', pp.ms);
    const ans = `In ${pp.label}, <b>${num(s.dec)}</b> of ${num(s.acc + s.dec)} answered offers were declined, reneged or revoked (${pct(ratio(s.dec, s.acc + s.dec))})` + (dr.length ? `; the most common reason typed in the trackers is "${dr[0][0]}".` : '; the trackers give no reason for them.') + ` Earlier in the process, <b>${num(ns)}</b> candidates did not show up and ${num(wos)} withdrew` + (wo.length ? `, most often "${wo[0][0]}" (${num(wo[0][1])}).` : '.');
    return { answer: ans, kpis: [{ l: 'Offers turned down', v: num(s.dec), s: `${pct(ratio(s.dec, s.acc + s.dec))} of answered offers · ${num(s.ren)} after accepting`, q: { t: 'o', on: 'me', i: { status: SDECL }, n: s.dec } }, { l: 'No-shows', v: num(ns), s: `${pct1_(ratio(ns, scr))} of ${num(scr)} screened`, st: scr && ns / scr > 0.05 ? 'warn' : 'ok', q: QNS(ns) }, { l: 'Withdrew', v: num(wos), s: wo.length ? `top reason: ${wo[0][0]}` : 'no reasons recorded', q: QWD(wos) }] };
  });
  const QNS = (n) => Object.assign({ t: 'rs', on: 'm', w: { kind: 'Withdrawal', reason: 'No show' } }, n === undefined ? {} : { n });
  const QWD = (n) => Object.assign({ t: 'rs', on: 'm', w: { kind: 'Withdrawal' }, ni: { reason: ['No show'] } }, n === undefined ? {} : { n });
  reg('qno', 'nostage', 'pdr', (pp) => {
    const rr = F('rsn').filter((z) => z.kind === 'Withdrawal' && pp.ms.has(z.m)); const top = gsumDesc(rr, 'reason', 'n').map((z) => z[0]).slice(0, 5);
    const rows = [];
    for (const st of ['Screening', 'Assessment', 'Interview 1', 'Interview 2', 'Final Interview']) {
      const v = rr.filter((z) => z.stage === st); if (!sum(v, 'n')) continue; const g = new Map(groupBy(v, 'reason').map(([k, x]) => [k, sum(x, 'n')]));
      let other = 0; for (const [k, x] of g) if (!top.includes(k)) other += x;
      rows.push({ label: st, parts: top.map((k, i) => ({ n: k, v: int(g.get(k) || 0), c: i, q: { t: 'rs', on: 'm', w: { kind: 'Withdrawal', stage: st, reason: k } } })).concat([{ n: 'Other', v: int(other), c: 7, q: { t: 'rs', on: 'm', w: { kind: 'Withdrawal', stage: st }, ni: { reason: top } } }]) });
    }
    return { rows };
  });
  reg('qno', 'nomonth', 'pdr', (pp) => {
    const oo = F('o'); const wd = F('rsn').filter((z) => z.kind === 'Withdrawal'); const ms = pp.mlist;
    return { cats: ms.map(ml), keys: ms, stacked: 1, series: [{ n: 'No-show', v: ms.map((m) => int(sum(wd.filter((z) => z.m === m && z.reason === 'No show'), 'n'))), c: 7, q: QNS() }, { n: 'Withdrew', v: ms.map((m) => int(sum(wd.filter((z) => z.m === m && z.reason !== 'No show'), 'n'))), c: 1, q: QWD() }, { n: 'Turned down an offer', v: ms.map((m) => cnt(oo, (z) => z.me === m && DECL.has(z.status))), c: 5, q: { t: 'o', on: 'me', i: { status: SDECL } } }] };
  });
  function qnet_rows(pp) {
    const oo = hires(F('o', { r: null }), pp.ms); const ll = F('lv', { r: null }).filter((z) => pp.ms.has(z.m)); const key = one() ? 'team' : 'dept';
    const j = new Map(groupBy(oo, key).map(([k, v]) => [k, v.length])); const l_ = new Map(groupBy(ll, key).map(([k, v]) => [k, sum(v, 'n')])); const h0 = new Map(groupBy(F('hc', { r: null }), key).map(([k, v]) => [k, sum(v, 'n')]));
    const out = [];
    for (const k of [...new Set([...j.keys(), ...l_.keys()])].sort(cmpS)) {
      if (!k || k === '(Blank)') continue; const a = int(j.get(k) || 0), b = int(l_.get(k) || 0);
      out.push({ dept: k, join: a, left: b, net: a - b, hc: int(h0.get(k) || 0) || null, rate: ratio(b, h0.get(k) || 0), qw: { [key]: k } });
    }
    return sortAsc(out, (z) => z.net);
  }
  reg('qnet', 'nethead', 'pd', (pp) => {
    const oo = F('o', { r: null }); const lv = F('lv', { r: null });
    const h = hires(oo, pp.ms).length, l_ = int(sum(lv.filter((z) => pp.ms.has(z.m)), 'n')), hp = hires(oo, pp.prev).length, lp = int(sum(lv.filter((z) => pp.prev.has(z.m)), 'n'));
    const rows = qnet_rows(pp); const behind = rows.filter((z) => z.net < 0);
    let ans = `In ${S.D ? DL() + ' in ' : ''}${pp.label}, <b>${num(h)}</b> people joined and <b>${num(l_)}</b> left: net <b>${h - l_ >= 0 ? '+' : ''}${num(h - l_)}</b>, or ${f1(l_ ? ratio(h, l_) * 10 : null)} joiners for every 10 leavers (a year earlier: ${num(hp)} joined, ${num(lp)} left).`;
    if (!one() && behind.length) ans += ` Leavers outnumber joiners in <b>${behind.length}</b> ${S.D ? 'of the departments chosen' : 'departments'}, most in ${behind[0].dept} (${behind[0].net >= 0 ? '+' : ''}${num(behind[0].net)}).`;
    ans += ` Leavers are recorded to ${K.AS_L}.`;
    return { answer: ans, kpis: [{ l: 'Joined', v: num(h), s: `a year earlier ${num(hp)}`, q: { t: 'o', on: 'md', w: { status: 'Hired' }, n: h } }, { l: 'Left', v: num(l_), s: `a year earlier ${num(lp)}`, q: { t: 'lvf', on: 'm', n: l_ } }, { l: 'Net', v: (h - l_ >= 0 ? '+' : '') + num(h - l_), s: `${f1(l_ ? ratio(h, l_) * 10 : null)} joiners per 10 leavers`, st: tone(h >= l_, h >= 0.8 * l_) }] };
  });
  reg('qnet', 'nettable', 'pd', (pp) => ({ cols: [{ k: 'dept', l: one() ? 'Team' : 'Department' }, { k: 'join', l: 'Joined', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { k: 'left', l: 'Left', n: 1, q: { t: 'lvf', on: 'm' } }, { k: 'net', l: 'Net', n: 1 }, { k: 'hc', l: `Headcount ${ml(K.HCM)}`, n: 1 }, { k: 'rate', l: 'Left as share of headcount', n: 1, f: 'pct1' }], rows: qnet_rows(pp) }));
  reg('qnet', 'nettenure', 'pd', (pp) => { const ll = new Map(groupBy(F('lv', { r: null }).filter((z) => pp.ms.has(z.m)), 'tenure_band').map(([k, v]) => [k, sum(v, 'n')])); return { rows: ['0-2 yrs', '2-4 yrs', '4+ yrs'].map((k) => ({ label: k, value: int(ll.get(k) || 0), q: { t: 'lvf', on: 'm', w: { ten: k } } })) }; });
  reg('qnet', 'netwhy', 'pd', (pp) => {
    const x = gsumDesc(F('xt', { r: null }).filter((z) => pp.ms.has(z.m)), 'reason', 'n'); const g = new Map(x); const nr = int(g.get('Not recorded') || 0); const tot = int(x.reduce((s, z) => s + z[1], 0));
    return { rows: x.slice(0, 8).map(([k, v]) => ({ label: k, value: int(v), q: { t: 'lvf', on: 'm', w: { reason: k } } })), total: tot, note: tot && nr / tot > 0.3 ? `${nr} of ${tot} leavers have no exit reason in the attrition log.` : '' };
  });
  function qhard_rows(pp) {
    const oo = hires(F('o', { r: null }), pp.ms); const h = new Map(groupBy(oo, 'pk').map(([k, v]) => [k, v.length]));
    const rc = F('rqc', { r: null }).filter((z) => pp.ms.has(z.md)); const fd = new Map(groupBy(rc, 'pk').map(([k, v]) => [k, medNaN(v, 'fill_days')]));
    const tt = F('tth', { r: null }).filter((z) => pp.ms.has(z.m)); const to = new Map(groupBy(tt, 'pk').map(([k, v]) => [k, medNaN(v, 'scr_to_offer')]));
    const sc = new Map(groupBy(F('f', { r: null }).filter((z) => z.stage === 'Screening' && pp.ms.has(z.m)), 'pk').map(([k, v]) => [k, sum(v, U())]));
    const oln = F('ol', { r: null }); const op = new Map(groupBy(oln, 'pk').map(([k, v]) => [k, sum(v, 'seats')])); const oa = new Map(groupBy(oln, 'pk').map(([k, v]) => [k, Math.max(...v.map((z) => z.age_days))]));
    const names = new Map(); for (const z of oo.concat(oln)) if (!names.has(z.pk)) names.set(z.pk, z);
    const rows = [];
    for (const [k, z] of names) {
      const hh = int(h.get(k) || 0), seats = int(op.get(k) || 0); if (!hh && !seats) continue;
      const scv = sc.get(k) || 0;
      rows.push({ sel: 'p' + k, qw: { pk: k }, pos: z.pos, team: z.team, hires: hh, fill: fd.has(k) ? fd.get(k) : null, offer: to.has(k) ? to.get(k) : null, per: hh && scv ? scv / hh : null, open: seats, age: seats ? int(oa.get(k)) : null });
    }
    for (const z of rows) z.score = pymax(z.fill === null ? 0 : (tr(z.fill) ? z.fill : 0), z.age === null ? 0 : (z.age || 0));
    return sortDesc(rows, (z) => z.score);
  }
  reg('qhard', 'hardhead', 'pd', (pp) => {
    const rows = qhard_rows(pp); const top = rows.slice(0, 3); const rc = F('rqc', { r: null }).filter((z) => pp.ms.has(z.md)); const mfd = med(rc, 'fill_days');
    const old = rows.filter((z) => z.age && z.age >= 90);
    let ans = `Positions filled in ${pp.label}${S.D ? ' in ' + DL() : ''} took a median <b>${days(mfd)}</b> from requisition to joining (${num(rc.length)} closed requisitions).`;
    if (top.length) ans += ' Hardest: ' + top.map((z) => `<b>${z.pos}</b> (${z.team}, ` + (z.age && z.age >= (z.fill === null ? 0 : tr(z.fill) ? z.fill : 0) ? `${num(z.age)} d open` : `${days(z.fill)} to fill`) + ')').join('; ') + '.';
    ans += ` ${num(old.length)} positions open today have been open 90+ days.`;
    return { answer: ans, kpis: [{ l: 'Requisition to joining (median)', v: days(mfd), s: `${num(rc.length)} requisitions closed`, q: { t: 'rqc', on: 'md', n: rc.length } }, { l: 'Open 90+ days', v: num(old.length), s: 'positions open today', st: old.length ? 'warn' : 'ok', q: { t: 'ol', ge: { age_days: 90 }, n: old.length } }, { l: 'Screened per hire', v: f1(median(rows.filter((z) => z.per).map((z) => z.per))), s: 'median across positions with a hire' }] };
  });
  reg('qhard', 'hardtable', 'pd', (pp) => ({ cols: [{ k: 'pos', l: 'Position' }, { k: 'team', l: 'Team' }, { k: 'hires', l: 'Hires', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' } } }, { k: 'fill', l: 'Requisition → join', n: 1, f: 'days' }, { k: 'offer', l: 'Screening → offer', n: 1, f: 'days' }, { k: 'per', l: 'Screened per hire', n: 1, f: 'f1' }, { k: 'open', l: 'Open seats now', n: 1, q: { t: 'ol', sum: 'seats' } }, { k: 'age', l: 'Days open now', n: 1 }], rows: qhard_rows(pp).map(({ score, ...z }) => z) }));
  reg('qhard', 'hardteams', 'pd', (pp) => {
    const rc = F('rqc', { r: null }).filter((z) => pp.ms.has(z.md)); const key = one() ? 'team' : 'dept';
    const g = sortDesc(groupBy(rc, key).map(([k, v]) => ({ k, median: medNaN(v, 'fill_days'), size: v.length })).filter((z) => z.size >= 2), (z) => z.median).slice(0, 10);
    return { rows: g.map((z) => ({ label: z.k, value: z.median, sub: `· ${z.size} filled`, pick: one() ? null : ['d', z.k], q: { t: 'rqc', on: 'md', w: { [key]: z.k }, n: z.size } })) };
  });
  reg('qpan', 'panhead', 'pd', (pp) => {
    const x = F('pn', { r: null }).filter((z) => pp.ms.has(z.m)); const n = int(sum(x, 'n'));
    const [q, rj, ns] = ['Qualified', 'Rejected', 'No Show'].map((k) => int(sum(x.filter((z) => z.outcome === k), 'n')));
    const nr = int(sum(x.filter((z) => z.panelist === ''), 'n')); const aw = int(sum(x.filter((z) => z.outcome === 'Pending' || z.outcome === 'Not updated'), 'n'));
    const y = gsumDesc(F('pn1', { r: null }).filter((z) => pp.ms.has(z.m)), 'who', 'n');
    let ans = `<b>${num(n)}</b> interviews were held in ${pp.label}${S.D ? ' in ' + DL() : ''} by ${num(y.length)} named interviewers; <b>${pct(ratio(q, q + rj))}</b> of decided interviews passed and ${pct1_(ratio(ns, n))} were no-shows.`;
    if (y.length) ans += ` ${y[0][0]} sat on the most (${num(y[0][1])}).`;
    ans += ` <b>${num(nr)}</b> interviews (${pct(ratio(nr, n))}) have no interviewer recorded and ${num(aw)} still show no result.`;
    const rr = ratio(nr, n);
    return { answer: ans, kpis: [{ l: 'Interviews held', v: num(n), s: `${num(y.length)} named interviewers`, q: { t: 'pn', on: 'm', sum: 'n', n } }, { l: 'Pass rate', v: pct(ratio(q, q + rj)), s: `${num(q)} passed · ${num(rj)} rejected`, q: { t: 'pn', on: 'm', i: { outcome: ['Qualified', 'Rejected'] }, sum: 'n', n: q + rj } }, { l: 'No interviewer recorded', v: pct(rr), s: `${num(nr)} interviews · ${num(aw)} with no result`, q: { t: 'pn', on: 'm', w: { panelist: '' }, sum: 'n', n: nr }, st: tone(rr !== null && rr < 0.05, rr !== null && rr < 0.15) }] };
  });
  reg('qpan', 'pantable', 'pd', (pp) => {
    const y = F('pn1', { r: null }).filter((z) => pp.ms.has(z.m));
    const rows = groupBy(y, 'who').map(([k, v]) => {
      const n = int(sum(v, 'n')), q = int(sum(v.filter((z) => z.outcome === 'Qualified'), 'n')), rj = int(sum(v.filter((z) => z.outcome === 'Rejected'), 'n')), ns = int(sum(v.filter((z) => z.outcome === 'No Show'), 'n'));
      const tm = groupBy(v, 'team').map(([t, g]) => [t, sum(g, 'n')]); let best = null; for (const [t, s] of tm) if (best === null || s > best[1]) best = [t, s];
      return { sel: 'i' + k, qw: { who: k }, who: k, n, i1: int(sum(v.filter((z) => z.stage === 'Interview 1'), 'n')), fin: int(sum(v.filter((z) => z.stage === 'Final Interview'), 'n')), pass_: ratio(q, q + rj), ns, aw: int(sum(v.filter((z) => z.outcome === 'Pending' || z.outcome === 'Not updated'), 'n')), team: best ? best[0] : null };
    });
    return { cols: [{ k: 'who', l: 'Interviewer' }, { k: 'team', l: 'Mostly for' }, { k: 'n', l: 'Interviews', n: 1, q: { t: 'pn1', on: 'm', sum: 'n' } }, { k: 'i1', l: 'Interview 1', n: 1, q: { t: 'pn1', on: 'm', sum: 'n', w: { stage: 'Interview 1' } } }, { k: 'fin', l: 'Final', n: 1, q: { t: 'pn1', on: 'm', sum: 'n', w: { stage: 'Final Interview' } } }, { k: 'pass_', l: 'Pass rate', n: 1, f: 'pct' }, { k: 'ns', l: 'No-shows', n: 1, q: { t: 'pn1', on: 'm', sum: 'n', w: { outcome: 'No Show' } } }, { k: 'aw', l: 'No result yet', n: 1, q: { t: 'pn1', on: 'm', sum: 'n', i: { outcome: ['Pending', 'Not updated'] } } }], rows: sortDesc(rows, (z) => z.n) };
  });
  reg('qpan', 'panstage', 'pd', (pp) => {
    const x = F('pn', { r: null }).filter((z) => pp.ms.has(z.m)); const rows = [];
    for (const st of ['Interview 1', 'Interview 2', 'Interview 3', 'Final Interview']) { const v = x.filter((z) => z.stage === st); const q = int(sum(v.filter((z) => z.outcome === 'Qualified'), 'n')), rj = int(sum(v.filter((z) => z.outcome === 'Rejected'), 'n')); if (sum(v, 'n')) rows.push({ label: st, value: ratio(q, q + rj), sub: `· ${q} of ${q + rj} · ${int(sum(v.filter((z) => z.outcome === 'No Show'), 'n'))} no-shows`, q: { t: 'pn', on: 'm', w: { stage: st }, i: { outcome: ['Qualified', 'Rejected'] }, sum: 'n', n: q + rj } }); }
    return { rows };
  });
  const chg = (a, b) => { if (b === null || b === undefined) return ''; const d = a - b; return d === 0 ? '±0' : d > 0 ? `+${num(d)}` : `−${num(-d)}`; };
  reg('month', 'head', 'dr', (pp) => {
    const m = pp.key, pm = addm(m, -1), py = addm(m, -12); const oo = F('o'), ff = F('f'), tt = F('tth'), lv = F('lv', { r: null });
    const H = (mm) => hires(oo, new Set([mm])).length, OS = (mm) => ostats(oo, new Set([mm])), SC = (mm) => scount(ff, 'Screening', new Set([mm]));
    const TT = (mm) => med(tt.filter((z) => z.m === mm), 'scr_to_offer'), LV = (mm) => int(sum(lv.filter((z) => z.m === mm), 'n'));
    const h = H(m), s0 = OS(m), sc = SC(m), t = TT(m), l_ = LV(m);
    let ans = `In <b>${pp.label}</b>${S.D ? ' in ' + DL() : ''}: <b>${num(h)}</b> hires (${num(H(pm))} in ${ml(pm)}, ${num(H(py))} in ${ml(py)}), ${num(s0.ext)} offers extended with ${pct(s0.rate)} of answers accepted, ${num(sc)} candidates screened, and a median ${days(t)} from screening to offer. ${num(l_)} people left, so net hire was ${h - l_ >= 0 ? '+' : ''}${num(h - l_)}.`;
    if (S.R) ans += ' Leavers are not split by recruiter.';
    const k_ = (l, v, a, b) => ({ l, v: num(v), s: typeof v === 'number' && a !== null && b !== null ? `${chg(v, a)} vs ${ml(pm)} · ${chg(v, b)} vs ${ml(py)}` : '' });
    const nt = cnt(tt, (z) => z.m === m);
    return { answer: ans, kpis: [Object.assign(k_('Hires', h, H(pm), H(py)), { q: { t: 'o', on: 'md', m, w: { status: 'Hired' }, n: h } }), Object.assign(k_('Offers extended', s0.ext, OS(pm).ext, OS(py).ext), { q: { t: 'o', on: 'me', m, n: s0.ext } }), { l: 'Offer acceptance', v: pct(s0.rate), s: `${pct(OS(pm).rate)} in ${ml(pm)} · ${pct(OS(py).rate)} in ${ml(py)}`, q: { t: 'o', on: 'me', m, i: { status: SACC }, n: s0.acc } },
      Object.assign(k_('Screened', sc, SC(pm), SC(py)), { q: { t: 'fe', on: 'm', m, w: { stage: 'Screening' }, u: 1, n: sc } }), { l: 'Median days to offer', v: days(t), s: `${days(TT(pm))} in ${ml(pm)} · ${days(TT(py))} in ${ml(py)}`, q: { t: 'tth', on: 'm', m, n: nt } }, { l: 'Net hire', v: (h - l_ >= 0 ? '+' : '') + num(h - l_), s: `${num(h)} joined, ${num(l_)} left`, q: { t: 'lvf', on: 'm', m, n: l_, lab: 'Net hire · the people who left' } }] };
  });
  const OUTC = { Qualified: 'Passed', Shortlisted: 'Passed', Rejected: 'Rejected', 'Not Shortlisted': 'Rejected', Withdrawn: 'Withdrew', 'Not Interested': 'Withdrew', 'No Show': 'No-show', 'No Answer': 'No answer' };
  reg('month', 'outcome', 'dr', (pp) => {
    const ff = F('f').filter((z) => pp.ms.has(z.m)); const P_ = ['Passed', 'Rejected', 'Withdrew', 'No-show', 'No answer', 'Pending or other'], C_ = [2, 5, 1, 7, 6, 4]; const rows = [];
    for (const [st, lab] of [['Screening', 'Screening'], ['Assessment', 'Assessment'], ['Interview 1', 'Interview 1'], ['Interview 2', 'Interview 2'], ['Interview 3', 'Interview 3'], ['Final Interview', 'Final interview']]) {
      const v = ff.filter((z) => z.stage === st); if (!sum(v, U())) continue;
      const g = new Map(groupBy(v, (z) => OUTC[z.outcome] || 'Pending or other').map(([k, x]) => [k, sum(x, U())]));
      rows.push({ label: lab, parts: P_.map((p, i) => ({ n: p, v: int(g.get(p) || 0), c: C_[i], q: Object.assign({ t: 'fe', on: 'm', m: pp.key, w: { stage: st }, u: 1 }, p === 'Pending or other' ? { ni: { outcome: Object.keys(OUTC) } } : { i: { outcome: Object.keys(OUTC).filter((k) => OUTC[k] === p) } }) })) });
    }
    return { rows };
  });
  const mon_top = (col) => (pp) => { const hs = hires(F('o'), pp.ms).filter((z) => z[col] !== '' && z[col] !== '(Not recorded)' && z[col] !== '(Blank)'); return { rows: vcounts(hs, col).slice(0, 8).map(([k, n]) => ({ label: k, value: n, pick: null, q: { t: 'o', on: 'md', m: pp.key, w: { status: 'Hired', [col]: k } } })) }; };
  reg('month', 'toppos', 'dr', mon_top('pos')); reg('month', 'topsrc', 'dr', mon_top('source')); reg('month', 'topteam', 'dr', mon_top('team'));
  reg('month', 'byrec', 'd', (pp) => { const x = team_perf(pp); x.cols.forEach((c) => { if (c.q) c.q = Object.assign({}, c.q, { m: pp.key }); }); return x; });
  function wk_counts(w) {
    const x = F('wkdf', { r: null }).filter((z) => z.wk === w); const oo = F('o', { r: null }); const ll = F('xt', { r: null }).filter((z) => z.wk === w);
    return { scr: int(sum(x.filter((z) => z.stage === 'Screening'), U())), ints: int(sum(x.filter((z) => /^(Interview|Final)/.test(z.stage)), U())), off: cnt(oo, (z) => z.wk_ext === w), join: cnt(oo, (z) => z.status === 'Hired' && z.wk_doj === w), left: int(sum(ll, 'n')) };
  }
  reg('week', 'head', 'd', (pp) => {
    const w = pp.key, c = wk_counts(w), pv = wk_counts(pp.prev), l4 = pp.last4.map(wk_counts); const avg = {}; for (const k of Object.keys(c)) avg[k] = l4.reduce((s, z) => s + z[k], 0) / 4;
    let ans = `<b>${pp.label}</b>${S.D ? ' in ' + DL() : ''}: ${num(c.scr)} screened, ${num(c.ints)} interviews, <b>${num(c.off)}</b> offers extended, <b>${num(c.join)}</b> joined and ${num(c.left)} left (net ${c.join - c.left >= 0 ? '+' : ''}${num(c.join - c.left)}). The week before: ${num(pv.scr)} screened, ${num(pv.off)} offers, ${num(pv.join)} joined.`;
    if (w === K.WK_LAST) ans += ` This week runs to Sunday; trackers are in to ${K.AS_T}, offers to ${K.AS_O}, leavers to ${K.AS_L}.`;
    const L = [['scr', 'Screened'], ['ints', 'Interviews'], ['off', 'Offers extended'], ['join', 'Joined'], ['left', 'Left']];
    const Q = { scr: { t: 'wv', w: { wk: w, stage: 'Screening' }, u: 1 }, ints: { t: 'wv', w: { wk: w }, i: { stage: ['Interview 1', 'Interview 2', 'Interview 3', 'Final Interview'] }, u: 1 }, off: { t: 'o', w: { wk_ext: w } }, join: { t: 'o', w: { wk_doj: w, status: 'Hired' } }, left: { t: 'lvf', w: { wk: w } } };
    return { answer: ans, kpis: L.map(([k, l]) => ({ l, v: num(c[k]), s: `${chg(c[k], pv[k])} vs week before · 4-week average ${f1(avg[k])}`, q: Object.assign({}, Q[k], { n: c[k] }) })) };
  });
  reg('week', 'trend', 'd', (pp) => { const ws = K.WEEKS.filter((x) => x <= pp.key).slice(-12); const cs = ws.map(wk_counts); return { cats: ws.map((x) => `${+x.slice(8)} ${MON[+x.slice(5, 7) - 1]}`), keys: ws, series: [{ n: 'Offers extended', v: cs.map((z) => z.off), c: 0, q: { t: 'o', on: 'wk_ext' } }, { n: 'Joined', v: cs.map((z) => z.join), c: 2, q: { t: 'o', on: 'wk_doj', w: { status: 'Hired' } } }, { n: 'Left', v: cs.map((z) => z.left), c: 5, q: { t: 'lvf', on: 'wk' } }] }; });
  reg('week', 'companies', 'd', (pp) => {
    const w = pp.key, mN = pp.m, mP = addm(mN, -1); const c = F('cmp', { r: null }); const rows = new Map();
    for (const z of c) {
      if (!(z.wk === w || z.m === mN || z.m === mP)) continue;
      let t = rows.get(z.employer); if (!t) rows.set(z.employer, (t = { emp: z.employer, wh: 0, wf: 0, mh: 0, mf: 0, ph: 0, pf: 0, sel: 'e' + ps(z.employer), qw: { employer: z.employer } })); const hr = z.stage === 'HR call';
      if (z.wk === w) t[hr ? 'wh' : 'wf'] += int(z.n); if (z.m === mN) t[hr ? 'mh' : 'mf'] += int(z.n); if (z.m === mP) t[hr ? 'ph' : 'pf'] += int(z.n);
    }
    const rs = [...rows.values()].map((t, i) => [t, i]).sort((a, b) => (b[0].wh + b[0].wf) - (a[0].wh + a[0].wf) || (b[0].mh + b[0].mf) - (a[0].mh + a[0].mf) || a[1] - b[1]).map((x) => x[0]).slice(0, 80);
    const CQ = (w_) => ({ t: 'cp', w: w_ });
    return { cols: [{ k: 'emp', l: 'Current employer' }, { k: 'wh', l: 'HR interviews · week', n: 1, q: CQ({ wk: w, stage: 'HR call' }) }, { k: 'wf', l: 'Finals · week', n: 1, q: CQ({ wk: w, stage: 'Final interview' }) }, { k: 'mh', l: 'HR interviews · ' + ml(mN), n: 1, q: CQ({ m: mN, stage: 'HR call' }) }, { k: 'mf', l: 'Finals · ' + ml(mN), n: 1, q: CQ({ m: mN, stage: 'Final interview' }) }, { k: 'ph', l: 'HR interviews · ' + ml(mP), n: 1, q: CQ({ m: mP, stage: 'HR call' }) }, { k: 'pf', l: 'Finals · ' + ml(mP), n: 1, q: CQ({ m: mP, stage: 'Final interview' }) }], rows: rs };
  });
  const SEN3 = new Set(['Mid 2+', 'Mid 4+', 'Senior 7+', 'Senior 12+']);
  reg('week', 'net', 'd', (pp) => {
    const ms_ = months(pp.y + '-01', pp.y + '-12').filter((m) => m <= pp.m); const oo = F('o', { r: null }), ll = F('xt', { r: null });
    const rows = ms_.map((m) => {
      const hj = oo.filter((z) => z.status === 'Hired' && z.md === m); const jj = cnt(hj, (z) => !SEN3.has(z.exp)), sj = cnt(hj, (z) => SEN3.has(z.exp));
      const lm = ll.filter((z) => z.m === m); const jl = int(sum(lm.filter((z) => z.level === 'Junior'), 'n')), sl = int(sum(lm.filter((z) => z.level === 'Senior'), 'n'));
      return { m: ml(m), mk: m, jj, jl, jn: jj - jl, sj, sl, sn: sj - sl, tn: hj.length - int(sum(lm, 'n')) };
    });
    const S3 = [...SEN3].sort(cmpS);
    return { cols: [{ k: 'm', l: 'Month' }, { k: 'jj', l: 'Junior joined', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' }, ni: { exp: S3 } } }, { k: 'jl', l: 'Junior left', n: 1, q: { t: 'lvf', on: 'm', w: { level: 'Junior' } } }, { k: 'jn', l: 'Junior net', n: 1 }, { k: 'sj', l: 'Senior joined', n: 1, q: { t: 'o', on: 'md', w: { status: 'Hired' }, i: { exp: S3 } } }, { k: 'sl', l: 'Senior left', n: 1, q: { t: 'lvf', on: 'm', w: { level: 'Senior' } } }, { k: 'sn', l: 'Senior net', n: 1 }, { k: 'tn', l: 'Net hire, all', n: 1 }], rows, nosort: 1 };
  });
  reg('week', 'why', 'd', (pp) => {
    const x = gsumDesc(F('xt', { r: null }).filter((z) => z.m >= pp.y + '-01' && z.m <= pp.m), 'reason', 'n'); const g = new Map(x); const nr = int(g.get('Not recorded') || 0); const tot = int(x.reduce((s, z) => s + z[1], 0));
    return { rows: x.slice(0, 10).map(([k, v]) => ({ label: k, value: int(v), q: { t: 'lvf', ge: { m: pp.y + '-01' }, le: { m: pp.m }, w: { reason: k } } })), note: tot && nr / tot > 0.3 ? `${nr} of ${tot} leavers this year have no reason recorded.` : '' };
  });
  E.has = (page, k) => !!(B[page] && B[page][k]);
  E.dims = (page, k) => (B[page] && B[page][k] ? B[page][k][0] : null);
  const DIVLAB = () => { const m = {}; for (const [d, v] of Object.entries(K.DIV || {})) if (v) (m[v] || (m[v] = [])).push(d); return m; };
  E.dlab = function (D) {
    if (!D || !D.size) return ''; const ds = [...D].sort(cmpS); if (ds.length === 1) return ds[0];
    const dv = DIVLAB(); for (const [v, list] of Object.entries(dv)) if (list.length === ds.length && list.every((d) => D.has(d))) return v;
    return ds.length <= 3 ? ds.join(' + ') : `${ds.length} departments`;
  };
  E.rlab = function (R) { if (!R || !R.size) return ''; const rs = [...R].sort(cmpS); return rs.length <= 3 ? rs.join(' + ') : `${rs.length} recruiters`; };
  let DLX = null;
  const decCols = (o) => { const ks = Object.keys(o).filter((k) => k !== '_n'); const cols = {}; for (const k of ks) { const v = o[k]; cols[k] = Array.isArray(v) ? v : v.i.map((i) => (i < 0 ? null : v.d[i])); } const rows = new Array(o._n); for (let i = 0; i < o._n; i++) { const r = {}; for (const k of ks) r[k] = cols[k][i]; rows[i] = r; } return rows; };
  E.addDrill = function (items) { const X = {}; for (const it of items) { const v = typeof it.x === 'string' ? JSON.parse(it.x) : it.x; X[it.t] = it.t[0] === 'k' ? v : decCols(v); } DLX = X; };
  E.drillReady = () => !!DLX && !!K;
  E.dlx = () => DLX;
  E.table = (n) => T[n];
  const DTAB = { fe: { d: 'dept', r: 'rec', g: 'prog' }, ap: { d: 'dept', r: 'rec' }, fl: { d: 'dept', r: 'rec', g: 'prog' }, rs: { d: 'dept', r: 'rec', g: 'prog' }, qh: { d: 'dept', r: 'rec', g: 'prog' }, lvf: { d: 'dept' }, rq: { d: 'dept' }, rqf: { d: 'dept' }, fa: { d: 'dept', g: 'prog' }, tq: {}, wv: { d: 'dept', r: 'rec', g: 'prog' }, dv: { d: 'dept', r: 'rec', g: 'prog' }, cp: { d: 'dept', r: 'rec', g: 'prog' }, rqo: { d: 'dept' } };
  const NAMED = { idle: (z) => z.hold !== 'Hold' && (nan(z.days_since) || z.days_since >= 30),
    pipe: (z, q) => SACC.includes(z.status) && String(z.ext) <= q.e && !(/^\d{4}/.test(String(z.doj)) && String(z.doj) <= q.e) };
  E.drill = function (q, sel, page, pv) {
    if (!K || (DTAB[q.t] && !DLX)) return null;
    const dims = q.sc || ''; const tab = DTAB[q.t] || TAB[q.t]; const src = DTAB[q.t] ? DLX[q.t] : T[q.t];
    if (!tab || !src) return null;
    const D = sel.d && sel.d.length ? new Set(sel.d) : null, R = sel.r && sel.r.length ? new Set(sel.r) : null;
    const G = q.ng ? null : sel.g === 'grad' ? 'Graduate Program' : sel.g === 'reg' ? 'Regular' : null; const raw = sel.c === 'raw';
    const Dx = dims.includes('d') ? D : null, Rx = dims.includes('r') ? R : null;
    let ms = null;
    if (q.mset) ms = new Set(q.mset);
    else if (q.m) ms = new Set([q.m]);
    else if (q.on && dims.includes('p')) { const pp = page === 'month' ? MP(pv) : page === 'week' ? WP(pv) : E.period(sel.p || 'cy'); ms = pp && pp.ms ? pp.ms : null; }
    const w = q.w ? Object.entries(q.w) : [], ge = q.ge ? Object.entries(q.ge) : [], sw = q.sw ? Object.entries(q.sw) : [], inl = q.i ? Object.entries(q.i) : [], has = q.has ? Object.entries(q.has) : [], nin = q.ni ? Object.entries(q.ni) : [], le = q.le ? Object.entries(q.le) : []; const nf = q.f ? NAMED[q.f] : null;
    const idx = [];
    for (let i = 0; i < src.length; i++) {
      const z = src[i];
      if (Dx && tab.d && !Dx.has(z[tab.d])) continue;
      if (Rx && tab.r && !Rx.has(z[tab.r])) continue;
      if (G && tab.g && z[tab.g] !== G) continue;
      if (q.on && ms && !ms.has(z[q.on])) continue;
      if (q.nn && nan(z[q.nn])) continue;
      if (q.u && !raw && z.first !== 1) continue;
      let ok = true;
      for (const [k, v] of w) if (z[k] !== v) { ok = false; break; }
      if (ok) for (const [k, v] of ge) if (!(z[k] >= v)) { ok = false; break; }
      if (ok) for (const [k, v] of inl) if (!v.includes(z[k])) { ok = false; break; }
      if (ok) for (const [k, v] of nin) if (v.includes(z[k])) { ok = false; break; }
      if (ok) for (const [k, v] of has) if (!(typeof z[k] === 'string' && z[k].includes(v))) { ok = false; break; }
      if (ok) for (const [k, v] of le) if (!(z[k] <= v)) { ok = false; break; }
      if (ok && nf && !nf(z, q)) ok = false;
      if (ok) for (const [k, v] of sw) if (!(typeof z[k] === 'string' && z[k].startsWith(v))) { ok = false; break; }
      if (ok) idx.push(i);
    }
    return { t: q.t, idx, rows: idx.map((i) => src[i]) };
  };
  function qsc(x, dims) {
    if (Array.isArray(x)) x.forEach((v) => qsc(v, dims));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'q' && v && typeof v === 'object' && !Array.isArray(v)) v.sc = dims; else qsc(v, dims); }
    return x;
  }
  const AWT = 'awaiting the requisition log';
  E.awaitx = function (page, k, x) {
    if (!K || !K.NOREQ || x == null) return x;
    const na = (z) => { const o = {}; for (const [kk, vv] of Object.entries(z)) if (kk !== 'q') o[kk] = vv; o.v = '—'; o.s = AWT; o.st = ''; return o; };
    if (page === 'brief' && k === 'spine') return x.map((z) => (z.k === 'demand' ? { ...z, v: 'Awaiting data', s: 'Requisition log not linked yet', st: '' } : z));
    if (page === 'brief' && k === 'lead') return '<b>Plan and open positions are awaiting data</b>: they come from the requisition log, which is not linked yet.' + (x ? ' ' + x : '');
    if (page === 'demand' && k === 'head') return { ...x, answer: '<b>Awaiting data.</b> Seats to fill, seats filled and open positions come from the requisition log, which is not linked to the dashboard yet.', kpis: x.kpis.map(na) };
    if (page === 'qhard' && k === 'hardhead') return { ...x, answer: '<b>Awaiting data.</b> Requisition-to-joining days and days open come from the requisition log, which is not linked yet. The table below ranks positions by hires and screening-to-offer days meanwhile.', kpis: x.kpis.map((z, i) => (i < 2 ? na(z) : z)) };
    if (page === 'team' && k === 'head') { const i0 = x.answer.indexOf('. '); return { ...x, answer: x.answer.split(' carry ')[0] + ' are working candidates; open seats per recruiter are ' + AWT + '. ' + (i0 >= 0 ? x.answer.slice(i0 + 2) : x.answer), kpis: x.kpis.map((z, i) => (i === 1 ? na(z) : z)) }; }
    return x;
  };
  E.block = function (page, k, sel, pv) {
    if (!K || !B[page] || !B[page][k]) return undefined;
    const [dims, fn] = B[page][k];
    const D = sel.d && sel.d.length ? new Set(sel.d) : null, R = sel.r && sel.r.length ? new Set(sel.r) : null;
    S = { D: dims.includes('d') ? D : null, R: dims.includes('r') ? R : null, G: sel.g === 'grad' ? 'Graduate Program' : sel.g === 'reg' ? 'Regular' : null, raw: sel.c === 'raw' };
    S.dlab = E.dlab(S.D); S.rlab = E.rlab(S.R);
    ctx = { gmiss: new Set() };
    let pp = null;
    if (page === 'month') pp = MP(pv); else if (page === 'week') pp = WP(pv); else if (dims.includes('p')) pp = E.period(sel.p || 'cy');
    if (dims.includes('p') && !pp) return { x: null, missing: true };
    const x = qsc(clean(E.awaitx(page, k, clean(fn(pp)))), dims);
    return { x, noD: !!D && !dims.includes('d'), noR: !!R && !dims.includes('r'), noG: [...ctx.gmiss], live: true };
  };
  root.RME = E;
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
