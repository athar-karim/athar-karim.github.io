/* Shared dashboard kit for Athar Karim's framework demos: utilities, routing, tooltips,
   drill-down drawer, search, SVG charts, sortable tables with CSV export. No dependencies. */
(function () {
  'use strict';
  const K = window.K = {};

  /* ---------- utilities ---------- */
  K.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.ok = v => typeof v === 'number' && isFinite(v);
  K.sum = a => a.reduce((t, v) => t + (K.ok(v) ? v : 0), 0);
  K.mean = a => { const b = a.filter(K.ok); return b.length ? K.sum(b) / b.length : NaN; };
  K.median = a => { const b = a.filter(K.ok).sort((x, y) => x - y); if (!b.length) return NaN; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  K.uniq = a => [...new Set(a)];
  K.group = (a, f) => { const m = new Map(); a.forEach(x => { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };
  K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  K.rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  K.pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  K.fN = (v, d) => K.ok(v) ? v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) : '–';
  K.fP = (v, d) => K.ok(v) ? (v * 100).toFixed(d || 0) + '%' : '–';
  K.f1 = v => K.ok(v) ? v.toFixed(1) : '–';
  K.f2 = v => K.ok(v) ? v.toFixed(2) : '–';
  K.sgn = (v, f) => K.ok(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + (f || K.f1)(Math.abs(v)) : '–';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  K.day = 864e5;
  K.addDays = (d, n) => new Date(d.getTime() + n * K.day);
  K.fD = d => d.getDate() + ' ' + MON[d.getMonth()];
  K.fDY = d => d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  K.fM = d => MON[d.getMonth()] + " '" + String(d.getFullYear()).slice(2);
  K.mkey = d => d.getFullYear() * 12 + d.getMonth();
  K.mfrom = k => new Date(Math.floor(k / 12), k % 12, 1);
  K.days = (a, b) => Math.round((b - a) / K.day);

  /* ---------- theme ---------- */
  K.theme = function (key) {
    let t = 'auto';
    try { const s = localStorage.getItem(key + ':theme'); if (s === 'light' || s === 'dark') t = s; } catch (e) {}
    const apply = () => {
      const r = document.documentElement;
      if (t === 'light' || t === 'dark') r.setAttribute('data-theme', t); else r.removeAttribute('data-theme');
      document.querySelectorAll('[data-th]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === t)));
    };
    document.addEventListener('click', e => { const b = e.target.closest('[data-th]'); if (!b) return; t = b.dataset.th; try { localStorage.setItem(key + ':theme', t); } catch (x) {} apply(); });
    apply();
  };

  /* ---------- tooltip ---------- */
  const tip = document.createElement('div'); tip.className = 'kit-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  function placeTip(x, y) {
    const r = tip.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    let L = x + 14, T = y + 14;
    if (L + r.width > w - 8) L = Math.max(8, x - r.width - 14);
    if (T + r.height > h - 8) T = Math.max(8, y - r.height - 14);
    tip.style.left = L + 'px'; tip.style.top = T + 'px';
  }
  function showTip(el, x, y) { const h = el.getAttribute('data-tip'); if (!h) return; tip.innerHTML = h; tip.hidden = false; placeTip(x, y); }
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  document.addEventListener('mousemove', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tip.hidden = true; return; }
    showTip(el, e.clientX, e.clientY);
  });
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.bottom); } });
  document.addEventListener('focusout', () => { tip.hidden = true; });
  document.addEventListener('scroll', () => { tip.hidden = true; }, true);

  /* ---------- drawer (drill-down) ---------- */
  let drawer, dBody, dTitle, dLast = null;
  function makeDrawer() {
    drawer = document.createElement('aside'); drawer.className = 'kit-drawer'; drawer.hidden = true; drawer.setAttribute('aria-label', 'Details');
    drawer.innerHTML = '<div class="kit-dhead"><h3></h3><button type="button" class="btn kit-dclose" aria-label="Close details">Close</button></div><div class="kit-dbody"></div>';
    const sh = document.createElement('div'); sh.className = 'kit-shade'; sh.hidden = true;
    document.body.appendChild(sh); document.body.appendChild(drawer);
    dBody = drawer.querySelector('.kit-dbody'); dTitle = drawer.querySelector('h3');
    const close = () => { drawer.hidden = true; sh.hidden = true; if (dLast && dLast.focus) dLast.focus(); };
    drawer.querySelector('.kit-dclose').addEventListener('click', close); sh.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) close(); });
    K.closeDrill = close; K._shade = sh;
  }
  K.drill = function (title, html) {
    if (!drawer) makeDrawer();
    dLast = document.activeElement;
    dTitle.textContent = title; dBody.innerHTML = html; dBody.scrollTop = 0;
    drawer.hidden = false; K._shade.hidden = false;
    drawer.querySelector('.kit-dclose').focus();
    return dBody;
  };

  /* ---------- router ---------- */
  K.router = function (opt) {
    const pages = () => [...document.querySelectorAll('section.kit-page')];
    let cur = opt.first, params = {};
    function show(id, p, push) {
      if (!document.getElementById('pg-' + id)) id = opt.first;
      cur = id; params = p || {};
      pages().forEach(s => { s.hidden = s.id !== 'pg-' + id; });
      document.querySelectorAll('[data-go]').forEach(b => { if (b.closest('.kit-spine')) b.setAttribute('aria-current', b.dataset.go === id ? 'page' : 'false'); });
      document.querySelectorAll('.kit-home').forEach(b => b.hidden = id === opt.first);
      if (push !== false) { try { history.replaceState(null, '', id === opt.first ? location.pathname : '#' + id); } catch (e) {} }
      document.querySelectorAll('details.kit-q[open]').forEach(d => d.open = false);
      opt.render(id, params);
      window.scrollTo(0, 0);
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      e.preventDefault();
      let p = {}; if (b.dataset.p) { try { p = JSON.parse(b.dataset.p); } catch (x) {} }
      if (K.closeDrill && drawer && !drawer.hidden && !b.closest('.kit-drawer')) K.closeDrill();
      if (drawer && !drawer.hidden) K.closeDrill();
      show(b.dataset.go, p);
    });
    K.go = (id, p) => show(id, p);
    K.cur = () => cur; K.params = () => params;
    K.rerender = () => opt.render(cur, params);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => opt.render(cur, params), 150); });
    show(location.hash ? location.hash.slice(1) : opt.first, {}, false);
  };
  K.goAttr = (id, p) => `data-go="${id}"` + (p ? ` data-p='${K.esc(JSON.stringify(p))}'` : '');

  /* ---------- search ---------- */
  K.search = function (opt) {
    const box = document.getElementById(opt.box), inp = box.querySelector('input'), res = box.querySelector('.kit-sres'), btn = document.getElementById(opt.button);
    let type = '';
    const open = v => { box.hidden = !v; btn.setAttribute('aria-expanded', String(v)); if (v) { inp.focus(); run(); } };
    btn.addEventListener('click', () => open(box.hidden));
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); open(true); }
      if (e.key === 'Escape' && !box.hidden && (!drawer || drawer.hidden)) open(false);
    });
    box.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { type = b.dataset.st; box.querySelectorAll('[data-st]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); run(); }));
    function run() {
      const q = inp.value.trim().toLowerCase(), idx = opt.index();
      const hits = idx.filter(x => (!type || x.type === type) && (!q || (x.label + ' ' + (x.sub || '') + ' ' + (x.keys || '')).toLowerCase().includes(q)));
      res.innerHTML = hits.length ? hits.slice(0, 40).map((x, i) => `<button type="button" class="kit-hit" data-i="${idx.indexOf(x)}"><span class="tag">${K.esc(x.typeLabel || x.type)}</span><b>${K.esc(x.label)}</b><span>${K.esc(x.sub || '')}</span></button>`).join('') + (hits.length > 40 ? `<p class="note">${hits.length - 40} more: type more letters to narrow the list.</p>` : '')
        : '<p class="note">Nothing matches. Try a person, a department or a task.</p>';
      res.querySelectorAll('.kit-hit').forEach(b => b.addEventListener('click', () => { idx[+b.dataset.i].act(); }));
    }
    inp.addEventListener('input', run);
    K.closeSearch = () => open(false);
  };

  /* ---------- CSV export ---------- */
  K.csv = function (name, cols, rows) {
    const q = v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const txt = [cols.map(c => q(c.h)).join(',')].concat(rows.map(r => cols.map(c => q(c.x ? c.x(r) : (typeof c.k === 'function' ? c.k(r) : r[c.k]))).join(','))).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  /* ---------- sortable table ---------- */
  // cols: [{h, k (key or fn), f (format fn returning html), al:'l'|'r', w, tip(row), x (csv value)}]
  K.table = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const st = el._st || (el._st = { k: o.sort || null, d: o.desc ? -1 : 1, n: o.max || 0 });
    const val = (c, r) => typeof c.k === 'function' ? c.k(r) : r[c.k];
    let rows = o.rows.slice();
    if (st.k != null) { const c = o.cols[st.k]; rows.sort((a, b) => { const x = val(c, a), y = val(c, b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * st.d; }); }
    const lim = st.n && rows.length > st.n ? st.n : rows.length;
    const head = o.cols.map((c, i) => `<th class="${c.al === 'l' ? 'l' : ''}"${c.w ? ` style="width:${c.w}"` : ''}><button type="button" class="kit-th" data-c="${i}" aria-sort="${st.k === i ? (st.d > 0 ? 'ascending' : 'descending') : 'none'}">${K.esc(c.h)}${st.k === i ? (st.d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('');
    const body = rows.slice(0, lim).map((r, i) => `<tr class="${o.onRow ? 'row kit-click' : ''}${o.rowClass ? ' ' + o.rowClass(r) : ''}" data-r="${i}"${o.onRow ? ' tabindex="0"' : ''}>` +
      o.cols.map(c => `<td class="${c.al === 'l' ? 'l' : ''}"${c.tip ? ` data-tip="${K.esc(c.tip(r))}"` : ''}>${c.f ? c.f(r) : K.esc(val(c, r))}</td>`).join('') + '</tr>').join('');
    const foot = o.total ? `<tr class="tot">${o.cols.map((c, i) => `<td class="${c.al === 'l' ? 'l' : ''}">${o.total(c, i, rows) ?? ''}</td>`).join('')}</tr>` : '';
    el.innerHTML = (o.csv ? `<div class="kit-tbar"><span class="note" style="margin:0">${rows.length} row${rows.length === 1 ? '' : 's'}${lim < rows.length ? `, first ${lim} shown` : ''}</span><span>${lim < rows.length ? '<button type="button" class="btn kit-more">Show all</button> ' : ''}<button type="button" class="btn kit-csv">Export CSV</button></span></div>` : '') +
      `<div class="tw sc"><table><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td class="l" colspan="${o.cols.length}">${o.empty || 'Nothing to show for these filters.'}</td></tr>`}${foot}</tbody></table></div>`;
    el.querySelectorAll('.kit-th').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.c; if (st.k === i) st.d = -st.d; else { st.k = i; st.d = typeof val(o.cols[i], o.rows[0] || {}) === 'number' ? -1 : 1; } K.table(el, o); }));
    if (o.onRow) el.querySelectorAll('tr.kit-click').forEach(tr => { const go = () => o.onRow(rows[+tr.dataset.r]); tr.addEventListener('click', go); tr.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); });
    const m = el.querySelector('.kit-more'); if (m) m.addEventListener('click', () => { st.n = 0; K.table(el, o); });
    const x = el.querySelector('.kit-csv'); if (x) x.addEventListener('click', () => K.csv(o.csv, o.cols, rows));
  };

  /* ---------- SVG charts ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const W = el => Math.max(260, Math.floor((el.clientWidth || el.parentElement.clientWidth || 600)));
  function nice(max) { if (!(max > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(max))), f = max / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  function wire(el, handlers) {
    el.querySelectorAll('[data-a]').forEach(n => {
      const h = handlers[+n.getAttribute('data-a')]; if (!h) return;
      n.classList.add('kit-hit-svg'); n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button');
      n.addEventListener('click', h); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h(); } });
    });
  }
  K.legend = s => `<div class="legend">${s.map(x => `<span><i style="background:${x.color}${x.dash ? ';height:2px' : ''}"></i>${K.esc(x.name)}</span>`).join('')}</div>`;

  // Vertical bars. o: {cats, series:[{name,color,values}], stacked, h, fmt, refs:[{v,label,color}], tip(i,s), click(i,s), max}
  K.bars = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const w = W(el), h = o.h || 220, L = 40, R = 8, T = 12, B = 34, iw = w - L - R, ih = h - T - B, n = o.cats.length, S = o.series;
    const tot = i => o.stacked ? K.sum(S.map(s => Math.max(0, s.values[i] || 0))) : Math.max(...S.map(s => s.values[i] || 0));
    const mx = nice(Math.max(o.max || 0, ...o.cats.map((c, i) => tot(i)), ...(o.refs || []).map(r => r.v)));
    const y = v => T + ih - (v / mx) * ih, bw = iw / n, gap = Math.min(10, bw * 0.25);
    const fm = o.fmt || K.fN, H = []; let a = 0, s = '';
    for (let g = 0; g <= 4; g++) { const v = mx * g / 4; s += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" class="kit-grid"/><text x="${L - 6}" y="${y(v) + 4}" class="kit-ax" text-anchor="end">${K.esc(fm(v))}</text>`; }
    const every = Math.ceil(n / Math.max(1, Math.floor(iw / 46)));
    o.cats.forEach((c, i) => {
      const x0 = L + i * bw + gap / 2, cw = bw - gap;
      if (o.stacked) {
        let acc = 0;
        S.forEach((se, j) => { const v = Math.max(0, se.values[i] || 0); if (!v) return; const y1 = y(acc + v), y0 = y(acc); acc += v;
          const t = o.tip ? o.tip(i, j) : `<b>${K.esc(c)}</b><br>${K.esc(se.name)}: ${K.esc(fm(v))}`;
          if (o.click) H[a] = () => o.click(i, j);
          s += `<rect x="${x0}" y="${y1}" width="${cw}" height="${Math.max(0, y0 - y1)}" fill="${se.color}" data-tip="${K.esc(t)}"${o.click ? ` data-a="${a++}"` : ''}/>`; });
      } else {
        const bw2 = cw / S.length;
        S.forEach((se, j) => { const v = se.values[i]; if (!K.ok(v)) return;
          const t = o.tip ? o.tip(i, j) : `<b>${K.esc(c)}</b><br>${K.esc(se.name)}: ${K.esc(fm(v))}`;
          if (o.click) H[a] = () => o.click(i, j);
          s += `<rect x="${x0 + j * bw2 + (S.length > 1 ? 1 : 0)}" y="${y(Math.max(0, v))}" width="${Math.max(1, bw2 - (S.length > 1 ? 2 : 0))}" height="${Math.abs(y(0) - y(Math.max(0, v)))}" rx="2" fill="${se.color}" data-tip="${K.esc(t)}"${o.click ? ` data-a="${a++}"` : ''}/>`; });
      }
      if (i % every === 0) s += `<text x="${x0 + cw / 2}" y="${h - B + 16}" class="kit-ax" text-anchor="middle">${K.esc(c)}</text>`;
    });
    (o.refs || []).forEach(r => { s += `<line x1="${L}" x2="${w - R}" y1="${y(r.v)}" y2="${y(r.v)}" stroke="${r.color || 'var(--ink)'}" stroke-dasharray="4 3" stroke-width="1.5"/><text x="${w - R}" y="${y(r.v) - 4}" class="kit-ax" text-anchor="end" style="fill:${r.color || 'var(--ink)'};font-weight:700">${K.esc(r.label)}</text>`; });
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="kit-svg" role="img" aria-label="${K.esc(o.label || 'Bar chart')}">${s}</svg>` + (o.legend === false || S.length < 2 && !o.legend ? '' : K.legend(S));
    wire(el, H);
  };

  // Horizontal bars. o: {rows:[{label, value, color, tip, sub, click, marker}], max, fmt, refs:[{v,label}], h}
  K.hbars = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const w = W(el), lw = Math.min(o.lw || 170, w * 0.42), vw = 52, rh = o.rh || 26, R = 8, T = (o.refs || []).length ? 16 : 4;
    const h = T + o.rows.length * rh + 6, iw = w - lw - vw - R;
    const mx = o.max || nice(Math.max(...o.rows.map(r => r.value), ...(o.refs || []).map(r => r.v), 0.0001));
    const x = v => lw + K.clamp(v / mx, 0, 1) * iw, fm = o.fmt || K.fN, H = []; let a = 0, s = '';
    o.rows.forEach((r, i) => {
      const yy = T + i * rh, t = r.tip || `<b>${K.esc(r.label)}</b><br>${K.esc(fm(r.value))}`;
      if (r.click) H[a] = r.click;
      s += `<g data-tip="${K.esc(t)}"${r.click ? ` data-a="${a++}"` : ''}><rect x="0" y="${yy}" width="${w}" height="${rh}" fill="transparent"/>` +
        `<text x="${lw - 8}" y="${yy + rh / 2 + 4}" class="kit-lb" text-anchor="end">${K.esc(r.label.length > 26 ? r.label.slice(0, 25) + '…' : r.label)}</text>` +
        `<rect x="${lw}" y="${yy + 5}" width="${iw}" height="${rh - 10}" rx="4" class="kit-track"/>` +
        `<rect x="${lw}" y="${yy + 5}" width="${Math.max(0, x(r.value) - lw)}" height="${rh - 10}" rx="4" fill="${r.color || 'var(--acc2)'}"/>` +
        (K.ok(r.marker) ? `<rect x="${x(r.marker) - 1}" y="${yy + 2}" width="2.5" height="${rh - 4}" fill="var(--ink)"/>` : '') +
        `<text x="${w - R}" y="${yy + rh / 2 + 4}" class="kit-lb" text-anchor="end" style="font-weight:700">${K.esc(fm(r.value))}</text></g>`;
    });
    (o.refs || []).forEach(r => { s = `<line x1="${x(r.v)}" x2="${x(r.v)}" y1="${T - 4}" y2="${h - 4}" stroke="${r.color || 'var(--ink3)'}" stroke-dasharray="3 3"/><text x="${x(r.v)}" y="${T - 6}" class="kit-ax" text-anchor="middle" style="fill:${r.color || 'var(--ink3)'};font-weight:700">${K.esc(r.label)}</text>` + s; });
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="kit-svg" role="img" aria-label="${K.esc(o.label || 'Bar chart')}">${s}</svg>`;
    wire(el, H);
  };

  // Tornado. o: {rows:[{label, lo, hi, loText, hiText, tip, click}], base, fmt} - lo/hi are results at each end, drawn around base
  K.tornado = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const w = W(el), lw = Math.min(o.lw || 190, w * 0.36), R = 8, rh = o.rh || 30, T = 18, h = T + o.rows.length * rh + 8, iw = w - lw - R;
    const span = Math.max(...o.rows.flatMap(r => [Math.abs(r.lo - o.base), Math.abs(r.hi - o.base)]), 1e-9) * 1.15;
    const x = v => lw + iw / 2 + (v - o.base) / span * iw / 2, fm = o.fmt || K.fN, H = []; let a = 0;
    let s = `<line x1="${x(o.base)}" x2="${x(o.base)}" y1="${T - 6}" y2="${h - 4}" stroke="var(--ink)" stroke-width="1.5"/><text x="${x(o.base)}" y="${T - 8}" class="kit-ax" text-anchor="middle">${K.esc(fm(o.base))}</text>`;
    o.rows.forEach((r, i) => {
      const yy = T + i * rh, a1 = Math.min(r.lo, r.hi), a2 = Math.max(r.lo, r.hi), t = r.tip || `<b>${K.esc(r.label)}</b><br>${K.esc(fm(r.lo))} to ${K.esc(fm(r.hi))}`;
      if (r.click) H[a] = r.click;
      s += `<g data-tip="${K.esc(t)}"${r.click ? ` data-a="${a++}"` : ''}><rect x="0" y="${yy}" width="${w}" height="${rh}" fill="transparent"/>` +
        `<text x="${lw - 8}" y="${yy + rh / 2 + 4}" class="kit-lb" text-anchor="end">${K.esc(r.label.length > 30 ? r.label.slice(0, 29) + '\u2026' : r.label)}</text>` +
        `<rect x="${x(a1)}" y="${yy + 6}" width="${Math.max(1, x(o.base) - x(a1))}" height="${rh - 12}" rx="3" fill="var(--bad)" opacity=".8"/>` +
        `<rect x="${x(o.base)}" y="${yy + 6}" width="${Math.max(1, x(a2) - x(o.base))}" height="${rh - 12}" rx="3" fill="var(--ok)" opacity=".8"/>` +
        (r.loText ? `<text x="${x(a1) - 4}" y="${yy + rh / 2 + 4}" class="kit-ax" text-anchor="end">${K.esc(r.loText)}</text>` : '') +
        (r.hiText ? `<text x="${x(a2) + 4}" y="${yy + rh / 2 + 4}" class="kit-ax">${K.esc(r.hiText)}</text>` : '') + '</g>';
    });
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="kit-svg" role="img" aria-label="${K.esc(o.label || 'Sensitivity chart')}">${s}</svg>`;
    wire(el, H);
  };

  // Lines. o: {cats, series:[{name,color,values,dash,area}], bands:[{from,to,color,label}], refs:[{v,label,color}], fmt, h, tip(i), click(i), min, max}
  K.line = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const w = W(el), h = o.h || 220, L = 44, R = 10, T = 12, B = 34, iw = w - L - R, ih = h - T - B, n = o.cats.length;
    const all = o.series.flatMap(s => s.values).filter(K.ok).concat((o.refs || []).map(r => r.v)).concat((o.bands || []).map(b => b.to).filter(v => v < 1e9));
    const lo = o.min != null ? o.min : Math.min(0, ...all), hi = o.max != null ? o.max : nice(Math.max(...all, 0.0001));
    const x = i => L + (n < 2 ? iw / 2 : i * iw / (n - 1)), y = v => T + ih - (K.clamp(v, lo, hi) - lo) / (hi - lo) * ih, fm = o.fmt || K.fN;
    let s = '', H = [], a = 0;
    (o.bands || []).forEach(b => { s += `<rect x="${L}" y="${y(Math.min(b.to, hi))}" width="${iw}" height="${Math.max(0, y(Math.max(b.from, lo)) - y(Math.min(b.to, hi)))}" fill="${b.color}" opacity=".5"/>` + (b.label ? `<text x="${L + 6}" y="${y(Math.min(b.to, hi)) + 12}" class="kit-ax">${K.esc(b.label)}</text>` : ''); });
    for (let g = 0; g <= 4; g++) { const v = lo + (hi - lo) * g / 4; s += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" class="kit-grid"/><text x="${L - 6}" y="${y(v) + 4}" class="kit-ax" text-anchor="end">${K.esc(fm(v))}</text>`; }
    const every = Math.ceil(n / Math.max(1, Math.floor(iw / 46)));
    o.cats.forEach((c, i) => { if (i % every === 0 || i === n - 1 && n < 30) s += `<text x="${x(i)}" y="${h - B + 16}" class="kit-ax" text-anchor="middle">${K.esc(c)}</text>`; });
    (o.refs || []).forEach(r => { s += `<line x1="${L}" x2="${w - R}" y1="${y(r.v)}" y2="${y(r.v)}" stroke="${r.color || 'var(--ink)'}" stroke-dasharray="4 3" stroke-width="1.5"/><text x="${w - R}" y="${y(r.v) - 4}" class="kit-ax" text-anchor="end" style="fill:${r.color || 'var(--ink)'};font-weight:700">${K.esc(r.label)}</text>`; });
    o.series.forEach(se => {
      let d = '', pen = false;
      se.values.forEach((v, i) => { if (!K.ok(v)) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' '; pen = true; });
      if (se.area) { const pts = se.values.map((v, i) => K.ok(v) ? [x(i), y(v)] : null).filter(Boolean); if (pts.length) s += `<path d="M${pts[0][0]} ${y(Math.max(lo, 0))} ${pts.map(p => 'L' + p[0] + ' ' + p[1]).join(' ')} L${pts[pts.length - 1][0]} ${y(Math.max(lo, 0))}Z" fill="${se.color}" opacity=".14"/>`; }
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width || 2.25}"${se.dash ? ' stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    });
    const cw = n < 2 ? iw : iw / (n - 1);
    o.cats.forEach((c, i) => {
      const t = o.tip ? o.tip(i) : `<b>${K.esc(c)}</b>` + o.series.map(se => `<br><i class="kit-sw" style="background:${se.color}"></i>${K.esc(se.name)}: ${K.esc(fm(se.values[i]))}`).join('');
      if (o.click) H[a] = () => o.click(i);
      o.series.forEach(se => { if (K.ok(se.values[i]) && !se.dash && n <= 60) s += `<circle cx="${x(i)}" cy="${y(se.values[i])}" r="${n > 30 ? 1.8 : 3}" fill="${se.color}"/>`; });
      s += `<rect x="${x(i) - cw / 2}" y="${T}" width="${cw}" height="${ih}" fill="transparent" data-tip="${K.esc(t)}"${o.click ? ` data-a="${a++}"` : ''}/>`;
    });
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="kit-svg" role="img" aria-label="${K.esc(o.label || 'Line chart')}">${s}</svg>` + (o.legend === false ? '' : K.legend(o.series));
    wire(el, H);
  };

  // Gauge (semicircle) for a ratio with bands. o: {value, max, bands:[{to,color}], label, sub}
  K.gauge = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const w = 220, h = 128, cx = 110, cy = 112, r = 90, mx = o.max || 2;
    const pt = v => { const a = Math.PI * (1 - K.clamp(v, 0, mx) / mx); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    const arc = (a, b, c) => { const p = pt(a), q = pt(b); return `<path d="M${p[0]} ${p[1]} A${r} ${r} 0 0 1 ${q[0]} ${q[1]}" stroke="${c}" stroke-width="16" fill="none"/>`; };
    let s = '', from = 0; (o.bands || []).forEach(b => { s += arc(from, Math.min(b.to, mx), b.color); from = Math.min(b.to, mx); });
    const p = pt(o.value);
    s += `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="var(--ink)"/>`;
    el.innerHTML = `<div class="kit-gauge"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${K.esc(o.label + ' ' + o.text)}">${s}</svg><b>${K.esc(o.text)}</b><span>${K.esc(o.sub || '')}</span></div>`;
  };

  // Heat grid. o: {rows, cols, v(r,c), fmt, color(v), tip(r,c), click(r,c), lw}
  K.heat = function (el, o) {
    if (typeof el === 'string') el = document.getElementById(el);
    const H = []; let a = 0;
    const head = `<tr><th class="l"></th>${o.cols.map(c => `<th>${K.esc(c)}</th>`).join('')}</tr>`;
    const body = o.rows.map((r, i) => `<tr><td class="l" style="white-space:nowrap">${K.esc(r)}</td>` + o.cols.map((c, j) => {
      const v = o.v(i, j); if (o.click) H[a] = () => o.click(i, j);
      return `<td class="kit-cell" style="background:${K.ok(v) ? o.color(v) : 'transparent'}"${o.tip ? ` data-tip="${K.esc(o.tip(i, j))}"` : ''}${o.click ? ` data-a="${a++}"` : ''}>${K.ok(v) ? K.esc((o.fmt || K.fN)(v)) : '–'}</td>`;
    }).join('') + '</tr>').join('');
    el.innerHTML = `<div class="tw"><table class="kit-heat"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
    wire(el, H);
  };
  K.mix = (c1, c2, t) => `color-mix(in srgb, ${c2} ${Math.round(K.clamp(t, 0, 1) * 100)}%, ${c1})`;

  /* ---------- small builders ---------- */
  K.kpi = (label, value, sub, opt) => { opt = opt || {}; const go = opt.go ? ` ${K.goAttr(opt.go, opt.p)} role="button" tabindex="0"` : ''; return `<div class="kpi${opt.go ? ' kit-click' : ''}"${go}${opt.tip ? ` data-tip="${K.esc(opt.tip)}"` : ''}><span>${label}</span><b${opt.cls ? ` class="${opt.cls}"` : ''}>${value}</b><i>${sub || ''}</i></div>`; };
  K.seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${K.esc(name)}">${opts.map(o => `<button type="button" data-seg="${K.esc(name)}" data-v="${K.esc(o[0])}" aria-pressed="${String(o[0]) === String(cur)}">${K.esc(o[1])}</button>`).join('')}</div>`;
  K.tag = (txt, cls) => `<span class="tag ${cls || ''}">${K.esc(txt)}</span>`;
})();
