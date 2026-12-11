(function () {
  const RM = window.RM; if (!RM || !RM._x) return;
  const fmt = RM.fmt;
  const SW = 12192000, SH = 6858000, IN = 914400, PT = 12700, M = Math.round(0.45 * IN);
  const NAVY = '131722', BLUE = '1E222B', ORANGE = '0E9F8A', SKY = 'ECEEF3', SKY2 = 'E6E8EF', PALE = 'F4F5F9', MID = '8C93A6', LIGHT = 'DDE0E8', WHITE = 'FFFFFF', OHI = '0B7C6C';
  const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n0 = (v) => fmt.num(v || 0), pc = (v) => (v == null ? '—' : fmt.pct(v)), f1 = (v) => (v == null ? '—' : fmt.f1(v).replace(/\.0$/, ''));
  const sg = (d) => (d > 0 ? '+' : d < 0 ? '−' : '±') + f1(Math.abs(d));
  const AMT = (v) => (v == null ? '—' : '' + (v >= 1000 ? Math.round(v / 1000).toLocaleString('en-US') + 'k' : n0(v)));
  const SHADOW = '<a:effectLst><a:outerShdw blurRad="152400" dist="25400" dir="5400000" algn="t" rotWithShape="0"><a:srgbClr val="1E222B"><a:alpha val="16000"/></a:srgbClr></a:outerShdw></a:effectLst>';
  let ID = 10; const nid = () => ++ID;
  const run = (t, o) => { o = o || {}; const f = o.f || 'Manrope'; return `<a:r><a:rPr lang="en-GB" sz="${Math.round((o.sz || 12) * 100)}"${o.b ? ' b="1"' : ''}${o.i ? ' i="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${o.c || NAVY}"/></a:solidFill><a:latin typeface="${f}"/><a:cs typeface="${f}"/></a:rPr><a:t>${esc(t)}</a:t></a:r>`; };
  const para = (p) => { const sz = (p.runs && p.runs[0] && p.runs[0].sz) || 12;
    const ppr = `<a:pPr algn="${p.algn || 'l'}"${p.bullet ? ' marL="2d2d37" indent="-171450"' : ''}><a:lnSpc><a:spcPct val="${p.ls || 100}000"/></a:lnSpc>${p.sp ? `<a:spcBef><a:spcPts val="${Math.round(p.sp * 100)}"/></a:spcBef>` : ''}${p.bullet ? `<a:buClr><a:srgbClr val="${p.bc || BLUE}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>` : '<a:buNone/>'}</a:pPr>`;
    return `<a:p>${ppr}${(p.runs || []).map((r) => run(r.t, r)).join('')}<a:endParaRPr lang="en-GB" sz="${Math.round(sz * 100)}"/></a:p>`; };
  const P = (t, o) => ({ runs: [Object.assign({ t }, o || {})], algn: o && o.algn, sp: o && o.sp, bullet: o && o.bullet, ls: o && o.ls });
  function sp(x, y, w, h, o) {
    o = o || {}; const id = nid(); const ins = o.ins || [0, 0, 0, 0];
    const geom = o.r ? 'roundRect' : o.geom || 'rect'; const adj = o.r ? `<a:gd name="adj" fmla="val ${o.r}"/>` : '';
    const fill = o.fill ? `<a:solidFill><a:srgbClr val="${o.fill}"/></a:solidFill>` : '<a:noFill/>';
    const line = o.line ? `<a:ln w="${Math.round((o.lw || 1) * PT)}"><a:solidFill><a:srgbClr val="${o.line}"/></a:solidFill>${o.dash ? '<a:prstDash val="dash"/>' : ''}</a:ln>` : '<a:ln><a:noFill/></a:ln>';
    const body = o.paras ? `<p:txBody><a:bodyPr wrap="square" lIns="${ins[0]}" tIns="${ins[1]}" rIns="${ins[2]}" bIns="${ins[3]}" anchor="${o.anchor || 't'}"><a:noAutofit/></a:bodyPr><a:lstStyle/>${o.paras.map(para).join('')}</p:txBody>` : '';
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(o.name || 'Shape')} ${id}"/><p:cNvSpPr${!o.fill && !o.line && o.paras ? ' txBox="1"' : ''}/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.max(1, Math.round(w))}" cy="${Math.max(1, Math.round(h))}"/></a:xfrm><a:prstGeom prst="${geom}"><a:avLst>${adj}</a:avLst></a:prstGeom>${fill}${line}${o.shadow ? SHADOW : ''}</p:spPr>${body}</p:sp>`;
  }
  const text = (x, y, w, h, paras, o) => sp(x, y, w, h, Object.assign({ paras, name: 'Text' }, o || {}));
  const card = (x, y, w, h, o) => sp(x, y, w, h, Object.assign({ fill: WHITE, r: 6000, shadow: true, name: 'Card' }, o || {}));
  function table(x, y, w, cols, rows, o) {
    o = o || {}; const id = nid(); const sz = o.sz || 9; const rh = Math.round((o.rh || sz * 2.05) * PT); const tot = cols.reduce((a, c) => a + (c.w || 1), 0);
    const cw = cols.map((c) => Math.round((w * (c.w || 1)) / tot));
    const cell = (v, ri, ci) => { const hd = ri === 0; const c = typeof v === 'object' && v ? v : { t: v }; const num = cols[ci].num;
      const fill = hd ? BLUE : c.fill || (o.zebra && ri % 2 === 0 ? PALE : null);
      return `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="${num ? 'r' : 'l'}"/>${run(c.t == null ? '' : String(c.t), { sz, b: hd || c.b, c: hd ? WHITE : c.c || NAVY })}</a:p></a:txBody><a:tcPr marL="54864" marR="54864" marT="18288" marB="18288" anchor="ctr"><a:lnL w="0"><a:noFill/></a:lnL><a:lnR w="0"><a:noFill/></a:lnR><a:lnT w="0"><a:noFill/></a:lnT><a:lnB w="6350"><a:solidFill><a:srgbClr val="${SKY2}"/></a:solidFill></a:lnB>${fill ? `<a:solidFill><a:srgbClr val="${fill}"/></a:solidFill>` : '<a:noFill/>'}</a:tcPr></a:tc>`; };
    const all = [cols.map((c) => c.l)].concat(rows);
    return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.round(w)}" cy="${rh * all.length}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${cw.map((c) => `<a:gridCol w="${c}"/>`).join('')}</a:tblGrid>${all.map((r, ri) => `<a:tr h="${rh}">${r.map((c, ci) => cell(c, ri, ci)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
  }
  function hbars(x, y, w, rows, o) {
    o = o || {}; const lh = Math.round((o.lh || 0.27) * IN); const lw = Math.round(w * (o.lab || 0.42)); const nw = Math.round(0.5 * IN); const bw = w - lw - nw - 60000;
    const mx = Math.max(1, ...rows.map((z) => z.n)); let s = '';
    rows.forEach((z, i) => { const yy = y + i * lh; s += text(x, yy, lw - 40000, lh, [P(z.k, { sz: o.sz || 10 })], { anchor: 'ctr' });
      s += sp(x + lw, yy + lh * 0.28, bw, lh * 0.44, { fill: SKY, r: 50000 }); if (z.n) s += sp(x + lw, yy + lh * 0.28, Math.max(30000, (bw * z.n) / mx), lh * 0.44, { fill: z.c || o.c || BLUE, r: 50000 });
      s += text(x + lw + bw + 40000, yy, nw, lh, [P(o.fmt ? o.fmt(z.n) : n0(z.n), { sz: o.sz || 10, b: true, algn: 'r' })], { anchor: 'ctr' }); });
    return s;
  }
  function vbars(x, y, w, h, groups, colors, o) {
    o = o || {}; const n = groups.length; const gw = w / Math.max(1, n); const ns = Math.max(1, (groups[0] || { v: [] }).v.length); const bw = Math.min(gw * 0.7 / ns, 0.32 * IN);
    const mx = Math.max(1, ...groups.flatMap((g) => g.v)); const lab = Math.round(0.24 * IN); const ch = h - lab - (o.vals ? Math.round(0.2 * IN) : 0); let s = '';
    s += sp(x, y + h - lab, w, 6350, { fill: SKY2 });
    groups.forEach((g, i) => { const gx = x + i * gw + (gw - bw * ns) / 2;
      g.v.forEach((v, k) => { const bh = Math.max(v ? 25400 : 0, (ch * v) / mx); const bx = gx + k * bw; if (bh) s += sp(bx + 6000, y + h - lab - bh, bw - 12000, bh, { fill: (g.hi != null && g.hi === k) || g.hiAll ? (o.hi || BLUE) : colors[k % colors.length], name: 'Bar' });
        if (o.vals && v) s += text(bx - 40000, y + h - lab - bh - Math.round(0.2 * IN), bw + 80000, Math.round(0.2 * IN), [P(n0(v), { sz: 8, algn: 'ctr' })], { anchor: 'b' }); });
      s += text(x + i * gw, y + h - lab + 20000, gw, lab, [P(g.l, { sz: 8, algn: 'ctr' })]); });
    return s;
  }
  const legend = (x, y, items) => { let s = '', xx = x; items.forEach(([c, l]) => { s += sp(xx, y + 45000, 110000, 110000, { fill: c, r: 20000 }); s += text(xx + 150000, y, 1500000, 200000, [P(l, { sz: 9 })], { anchor: 'ctr' }); xx += 150000 + Math.min(1500000, (l.length * 9 * PT * 0.55) + 200000); }); return s; };
  async function logoPng() {
    const svg = document.querySelector('#dash-root .rm-logo'); if (!svg) return null;
    try {
      const c = svg.cloneNode(true); const src = svg.querySelectorAll('*'); const dst = c.querySelectorAll('*');
      src.forEach((n, i) => { const cs = getComputedStyle(n); if (cs.fill && cs.fill !== 'none') dst[i].setAttribute('fill', /rgb\(255, 255, 255\)/.test(cs.fill) ? '#131722' : cs.fill); });
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); const vb = (svg.getAttribute('viewBox') || '0 0 176 38').split(/\s+/).map(Number);
      const W = 880, H = Math.round((W * vb[3]) / vb[2]); c.setAttribute('width', W); c.setAttribute('height', H);
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
      const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0, W, H);
      const b = await new Promise((res) => cv.toBlob(res, 'image/png')); return { bytes: new Uint8Array(await b.arrayBuffer()), w: W, h: H };
    } catch (e) { return null; }
  }
  const pic = (x, y, w, h) => { const id = nid(); return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="logo"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rLogo"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.round(w)}" cy="${Math.round(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`; };
  async function build() {
    const wk = RM.pick('wk'); const R = RM.wrev.get('rev', wk), S = RM.wrev.get('snap', wk), PY = RM.wrev.getPay(wk);
    if (R.st !== 'ok' || !R.x) return null;
    const x = R.x, s = S.x, pay = PY.st === 'ok' ? PY.x : null; const K = x.kpi, who = RM.wrev.label();
    const unlocked = RM.ensureDL() === 'ok';
    const logo = await logoPng(); const LW = Math.round(1.35 * IN), LH = logo ? Math.round((LW * logo.h) / logo.w) : 0;
    const slides = []; ID = 10;
    const stamp = `${who} · ${x.label}`;
    const add = (body, notes, o) => slides.push({ body, notes: notes || [], bg: (o && o.bg) || WHITE, chrome: !(o && o.bare) });
    const head = (title, sub) => text(M, Math.round(0.32 * IN), SW - 2 * M - Math.round(2.6 * IN), Math.round(0.6 * IN), [{ runs: [{ t: title, sz: 26 }, { t: '.', sz: 26, c: ORANGE }] }], { anchor: 'b' })
      + (sub ? text(M, Math.round(0.95 * IN), SW - 2 * M, Math.round(0.34 * IN), [P(sub, { sz: 11.5 })]) : '')
      + text(SW - M - Math.round(2.6 * IN), Math.round(0.38 * IN), Math.round(2.6 * IN), Math.round(0.3 * IN), [P(stamp, { sz: 9, c: BLUE, algn: 'r', b: true })], { anchor: 't' });
    const TOP = Math.round(1.42 * IN), BOT = SH - Math.round(0.55 * IN), CW = SW - 2 * M;
    const late = []; if (x.end > x.asof.o) late.push(`offers and joiners only to ${x.asof.o}`); if (x.end > x.asof.l) late.push(`leavers only to ${x.asof.l}`); if (x.end > x.asof.t) late.push(`tracker steps only to ${x.asof.t}`);
    const lateNote = late.length ? `Data note: this week is not complete yet (${late.join('; ')}).` : `Data: tracker steps to ${x.asof.t}, offers to ${x.asof.o}, leavers to ${x.asof.l}.`;
    const L = { scr: 'Screened', ass: 'Assessed', tech: 'Technical interviews', fin: 'Final interviews', off: 'Offers', join: 'Joined', left: 'Left' };
    const net = K.now.join - K.now.left;
    const moves = x.changed.filter((z) => z.sig).sort((a, b) => Math.abs(b.d) / Math.max(1, b.a4) - Math.abs(a.d) / Math.max(1, a.a4));
    const plain = (h) => String(h || '').replace(/<\/?b>/g, '');
    {
      let b = sp(0, 0, SW, SH, { fill: WHITE });
      b += sp(Math.round(7.35 * IN), 0, SW - Math.round(7.35 * IN), SH, { fill: BLUE });
      b += sp(Math.round(6.9 * IN), Math.round(1.1 * IN), Math.round(5.6 * IN), Math.round(4.9 * IN), { fill: WHITE, r: 7000, shadow: true });
      if (logo) b += pic(M, Math.round(0.5 * IN), Math.round(2.4 * IN), Math.round((2.4 * IN * logo.h) / logo.w));
      b += text(M, Math.round(1.9 * IN), Math.round(6.2 * IN), Math.round(1.5 * IN), [{ runs: [{ t: 'Weekly review', sz: 46 }, { t: '.', sz: 46, c: ORANGE }], ls: 90 }], { anchor: 'b' });
      b += text(M, Math.round(3.45 * IN), Math.round(6.2 * IN), Math.round(1.2 * IN), [P(who, { sz: 22, c: BLUE }), P(x.label.replace(' (to date)', ''), { sz: 16, sp: 4 }), P(`Recruiting team · prepared ${new Date().toISOString().slice(0, 10)}`, { sz: 11, sp: 8 })]);
      b += text(M, Math.round(5.6 * IN), Math.round(6.2 * IN), Math.round(0.6 * IN), [P(lateNote, { sz: 9 }), P(unlocked ? 'Synthetic demo data.' : 'Counts only.', { sz: 9, b: true, c: unlocked ? OHI : BLUE })]);
      const cx = Math.round(7.25 * IN), cw = Math.round(4.9 * IN);
      b += text(cx, Math.round(1.35 * IN), cw, Math.round(0.4 * IN), [P('THE WEEK IN NUMBERS', { sz: 10, b: true, c: BLUE })]);
      [['off', 'offers extended'], ['join', 'joined'], ['left', 'left']].forEach(([k, l], i) => { const yy = Math.round((1.85 + i * 1.05) * IN);
        b += text(cx, yy, Math.round(1.6 * IN), Math.round(0.9 * IN), [P(n0(K.now[k]), { sz: 40, c: k === 'left' ? NAVY : BLUE })], { anchor: 'ctr' });
        b += text(cx + Math.round(1.65 * IN), yy, cw - Math.round(1.65 * IN), Math.round(0.9 * IN), [P(l, { sz: 14, b: true }), P(`last week ${n0(K.pw[k])} · 4-week avg ${f1(K.a4[k])}`, { sz: 10 })], { anchor: 'ctr' }); });
      b += sp(cx, Math.round(5.0 * IN), cw, 6350, { fill: SKY2 });
      b += text(cx, Math.round(5.08 * IN), cw, Math.round(0.7 * IN), [{ runs: [{ t: 'Net hire ', sz: 13, b: true }, { t: (net > 0 ? '+' : '') + net, sz: 20, c: net < 0 ? OHI : BLUE, b: true }, { t: `   ·   ${n0(K.now.scr)} screened · ${n0(K.now.tech + K.now.fin)} interviews`, sz: 11 }] }], { anchor: 'ctr' });
      add(b, [plain(x.headline), lateNote, 'Open with the three numbers on the right, then go to "What changed and why" for the reasons.'], { bare: true });
    }
    {
      let b = head('The week at a glance', plain(x.headline).split('. ')[0] + '.');
      const ks = Object.keys(L); const tw = (CW - 3 * Math.round(0.18 * IN)) / 4, th = Math.round(1.62 * IN);
      ks.concat(['net']).forEach((m, i) => { const col = i % 4, row = Math.floor(i / 4); const xx = M + col * (tw + Math.round(0.18 * IN)), yy = TOP + row * (th + Math.round(0.22 * IN));
        if (m === 'net') { b += card(xx, yy, tw, th, { fill: BLUE }); b += text(xx + 150000, yy + 110000, tw - 300000, th - 220000, [P('NET HIRE', { sz: 10, b: true, c: WHITE }), P((net > 0 ? '+' : '') + net, { sz: 36, c: WHITE, sp: 2 }), P(`joined − left · last week ${(K.pw.join - K.pw.left) > 0 ? '+' : ''}${K.pw.join - K.pw.left}`, { sz: 10, c: WHITE })]); return; }
        const v = K.now[m], a = K.a4[m], d = v - a; const tone = Math.abs(d) < Math.max(1, 0.15 * a) ? NAVY : ((d > 0) !== (m === 'left')) ? BLUE : OHI;
        b += card(xx, yy, tw, th); b += sp(xx, yy, Math.round(0.07 * IN), th, { fill: tone === OHI ? ORANGE : tone === BLUE ? BLUE : SKY2 });
        b += text(xx + 170000, yy + 110000, tw - 300000, th - 220000, [P(L[m].toUpperCase(), { sz: 10, b: true, c: BLUE }), P(n0(v), { sz: 36, sp: 2 }), P(`${d > 0 ? '▲' : d < 0 ? '▼' : ''} ${sg(d)} vs 4-week avg ${f1(a)}`, { sz: 10.5, b: true, c: tone }), P(`last week ${n0(K.pw[m])}`, { sz: 10 })]); });
      b += text(M, BOT - Math.round(0.3 * IN), CW, Math.round(0.3 * IN), [P(lateNote, { sz: 9, i: true })]);
      add(b, [plain(x.headline), ...ks.map((m) => `${L[m]}: ${n0(K.now[m])} (last week ${n0(K.pw[m])}, 4-week average ${f1(K.a4[m])}).`), lateNote]);
    }
    {
      let b = head('What changed, and why', 'Each measure against its 4-week average, with the teams, recruiters and sources that moved it most.');
      const rows = moves.slice(0, 5); const notes = [];
      if (!rows.length) { b += card(M, TOP, CW, Math.round(1.4 * IN)); b += text(M + 200000, TOP, CW - 400000, Math.round(1.4 * IN), [P('A steady week: every measure is within a quarter of its 4-week average.', { sz: 18 })], { anchor: 'ctr' }); notes.push('Nothing moved by more than a quarter against the 4-week average.'); }
      const rh = Math.min(Math.round(0.98 * IN), Math.round((BOT - TOP - Math.round(0.1 * IN)) / Math.max(1, rows.length)));
      rows.forEach((z, i) => { const yy = TOP + i * rh; const good = (z.d > 0) !== (z.m === 'left'); const col = good ? BLUE : ORANGE;
        b += card(M, yy, CW, rh - Math.round(0.12 * IN)); b += sp(M, yy, Math.round(0.07 * IN), rh - Math.round(0.12 * IN), { fill: col });
        b += text(M + 180000, yy + 40000, Math.round(2.6 * IN), rh - 160000, [P(z.l, { sz: 12, b: true }), { runs: [{ t: n0(z.v), sz: 24, c: good ? BLUE : OHI }, { t: `  ${z.d > 0 ? '▲' : '▼'} ${sg(z.d)}`, sz: 12, b: true, c: good ? BLUE : OHI }] }, P(`4-week avg ${f1(z.a4)} · last week ${n0(z.pw)}`, { sz: 9 })], { anchor: 'ctr' });
        const dr = z.drivers.slice(0, 6); const dx = M + Math.round(2.9 * IN), dw = CW - Math.round(3.05 * IN);
        b += text(dx, yy + 40000, dw, Math.round(0.25 * IN), [P('WHY', { sz: 9, b: true, c: BLUE })]);
        let cx = dx; const cy = yy + Math.round(0.33 * IN);
        dr.forEach((d) => { const label = `${d.k}  ${sg(d.d)}`; const ww = Math.min(Math.round(2.9 * IN), Math.round((label.length * 6.2 + 34) * PT * 0.95)); if (cx + ww > dx + dw) return;
          b += sp(cx, cy, ww, Math.round(0.42 * IN), { fill: SKY, r: 50000, paras: [{ runs: [{ t: d.by.toUpperCase() + '  ', sz: 7, b: true, c: BLUE }, { t: d.k + '  ', sz: 10 }, { t: sg(d.d), sz: 10, b: true }], algn: 'ctr' }], anchor: 'ctr', ins: [45720, 0, 45720, 0] }); cx += ww + 60000; });
        notes.push(`${z.l}: ${n0(z.v)} against a 4-week average of ${f1(z.a4)} (${sg(z.d)}). Drivers: ${dr.map((d) => `${d.k} (${d.by}) ${sg(d.d)}`).join('; ') || 'spread across teams'}.`); });
      add(b, notes.length ? notes : ['A steady week.']);
    }
    {
      let b = head('Twelve weeks at a glance', 'Weekly counts; this week is the blue bar.');
      const T = x.trend; const ser = T.series; const cols = 4, gw = (CW - 3 * Math.round(0.2 * IN)) / cols, gh = Math.round(2.15 * IN);
      ser.forEach((z, i) => { const col = i % cols, row = Math.floor(i / cols); const xx = M + col * (gw + Math.round(0.2 * IN)), yy = TOP + row * (gh + Math.round(0.2 * IN));
        b += card(xx, yy, gw, gh); b += text(xx + 120000, yy + 70000, gw - 240000, Math.round(0.5 * IN), [P(z.n.toUpperCase(), { sz: 9, b: true, c: BLUE }), P(n0(z.v.at(-1)), { sz: 20 })]);
        b += vbars(xx + 100000, yy + Math.round(0.62 * IN), gw - 200000, gh - Math.round(0.72 * IN), T.cats.map((c, k) => ({ l: k % 3 === 2 || k === T.cats.length - 1 ? c : '', v: [z.v[k]], hiAll: k === T.cats.length - 1 })), [LIGHT]); });
      const tot = (k) => T.series.find((z) => z.k === k).v.reduce((a, v) => a + v, 0);
      const xx = M + 3 * (gw + Math.round(0.2 * IN)), yy = TOP + (gh + Math.round(0.2 * IN));
      b += card(xx, yy, gw, gh, { fill: PALE }); b += text(xx + 120000, yy + 90000, gw - 240000, gh - 180000, [P('12-WEEK TOTALS', { sz: 9, b: true, c: BLUE }), P(`${n0(tot('scr'))} screened`, { sz: 12, sp: 4 }), P(`${n0(tot('tech') + tot('fin'))} interviews`, { sz: 12 }), P(`${n0(tot('off'))} offers`, { sz: 12 }), P(`${n0(tot('join'))} joined · ${n0(tot('left'))} left`, { sz: 12 }), P(`net ${sg(tot('join') - tot('left'))}`, { sz: 12, b: true, c: tot('join') - tot('left') < 0 ? OHI : BLUE })]);
      add(b, [`Over the last 12 weeks: ${n0(tot('scr'))} screened, ${n0(tot('off'))} offers, ${n0(tot('join'))} joined and ${n0(tot('left'))} left (net ${sg(tot('join') - tot('left'))}).`, `Weeks: ${T.cats[0]} to ${T.cats.at(-1)}.`]);
    }
    {
      let b = head('This week’s funnel', 'Volume at each step against the 4-week average, and what was decided at each step.');
      const st = x.funnel.steps; const mx = Math.max(1, ...st.map((z) => Math.max(z.v, z.a4))); const fx = M, fw = Math.round(6.2 * IN), rh = Math.round(0.6 * IN);
      b += card(fx, TOP, fw, rh * st.length + Math.round(0.5 * IN));
      st.forEach((z, i) => { const yy = TOP + Math.round(0.25 * IN) + i * rh; const bx = fx + Math.round(1.8 * IN), bw = fw - Math.round(2.9 * IN);
        b += text(fx + 150000, yy, Math.round(1.65 * IN), rh, [P(z.l, { sz: 11, b: true })], { anchor: 'ctr' });
        b += sp(bx, yy + rh * 0.25, bw, rh * 0.5, { fill: SKY, r: 30000 }); if (z.v) b += sp(bx, yy + rh * 0.25, Math.max(25400, (bw * z.v) / mx), rh * 0.5, { fill: BLUE, r: 30000 });
        b += sp(bx + (bw * z.a4) / mx, yy + rh * 0.12, 25400, rh * 0.76, { fill: ORANGE });
        b += text(bx + bw + 60000, yy, Math.round(1.0 * IN), rh, [P(n0(z.v), { sz: 14, b: true }), P('avg ' + f1(z.a4), { sz: 8 })], { anchor: 'ctr' }); });
      b += legend(fx + 150000, TOP + rh * st.length + Math.round(0.28 * IN), [[BLUE, 'This week'], [ORANGE, '4-week average']]);
      const tx = fx + fw + Math.round(0.3 * IN), tw = CW - fw - Math.round(0.3 * IN);
      b += text(tx, TOP, tw, Math.round(0.3 * IN), [P('DECISIONS TAKEN THIS WEEK', { sz: 9, b: true, c: BLUE })]);
      b += table(tx, TOP + Math.round(0.35 * IN), tw, [{ l: 'Step', w: 2.2 }, { l: 'Decided', num: 1 }, { l: 'Passed', num: 1 }, { l: 'Rejected', num: 1 }, { l: 'Dropped', num: 1 }, { l: 'Pass rate', num: 1 }],
        x.funnel.outcomes.map((z) => [z.st, n0(z.n), n0(z.ok), n0(z.rej), n0(z.drop), pc(z.pass_)]), { sz: 10, zebra: true });
      const ph = (x.funnel.p_hire || []).filter((z) => ['Screening', 'Interview 1', 'Final Interview'].includes(z.st));
      if (ph.length) b += text(tx, TOP + Math.round(2.75 * IN), tw, Math.round(1.2 * IN), [P('HISTORICAL CHANCE OF A HIRE', { sz: 9, b: true, c: BLUE }), ...ph.map((z) => P(`From ${z.st.toLowerCase()}: ${pc(z.p)}`, { sz: 11, bullet: true, sp: 3 }))]);
      add(b, [`Funnel this week: ${st.map((z) => `${z.l} ${n0(z.v)} (avg ${f1(z.a4)})`).join('; ')}.`, `Pass rates: ${x.funnel.outcomes.filter((z) => z.n).map((z) => `${z.st} ${pc(z.pass_)} of ${n0(z.ok + z.rej)} decided`).join('; ') || 'no decisions logged'}.`]);
    }
    {
      const pl = x.plan; let b = head('Hiring against plan', `${who}, ${x.wk.slice(0, 4)} to ${pl.m}: seats approved, filled by a joiner, closed without a hire, and open now.`);
      const bw = (CW - 4 * Math.round(0.18 * IN)) / 5, bh = Math.round(1.25 * IN);
      [[pl.approved_ytd, 'seats approved this year', BLUE], [pl.filled_ytd, 'filled by a joiner', BLUE], [pl.closed_ytd, 'closed without a hire', NAVY], [pl.active, 'open and active now', BLUE], [pl.hold, 'on hold now', OHI]].forEach(([v, l, c], i) => { const xx = M + i * (bw + Math.round(0.18 * IN));
        b += card(xx, TOP, bw, bh); b += text(xx + 140000, TOP + 80000, bw - 280000, bh - 160000, [P(n0(v), { sz: 32, c }), P(l, { sz: 11, b: true })], { anchor: 'ctr' }); });
      const gy = TOP + bh + Math.round(0.3 * IN), gh = BOT - gy - Math.round(0.35 * IN);
      b += card(M, gy, CW, gh); b += text(M + 150000, gy + 60000, CW, Math.round(0.3 * IN), [P('APPROVED AND FILLED, BY MONTH', { sz: 9, b: true, c: BLUE })]);
      b += vbars(M + 200000, gy + Math.round(0.4 * IN), CW - 400000, gh - Math.round(0.75 * IN), pl.months.map((z) => ({ l: z.m, v: [z.approved, z.filled] })), [LIGHT, BLUE], { vals: true });
      b += legend(M + 200000, gy + gh - Math.round(0.32 * IN), [[LIGHT, 'Approved'], [BLUE, 'Filled']]);
      const rate = pl.approved_ytd + pl.open_start ? pl.filled_ytd / (pl.approved_ytd + pl.open_start) : null;
      add(b, [`${n0(pl.approved_ytd)} seats approved this year on top of ${n0(pl.open_start)} open at the start of the year; ${n0(pl.filled_ytd)} filled by a joiner (${pc(rate)}), ${n0(pl.closed_ytd)} closed without a hire.`, `Open now: ${n0(pl.active)} active and ${n0(pl.hold)} on hold.`]);
    }
    {
      const tt = x.teams; const ks = ['open', 'hc', 'scr', 'ass', 'tech', 'fin', 'off', 'pipe', 'join', 'left', 'net', 'notice', 'rytd'];
      const lab = Object.fromEntries(tt.cols.map((c) => [c.k, c.l])); const rows = tt.rows.filter((r) => r.grp || ks.some((k) => k !== 'hc' && r[k]));
      const per = 16; for (let i = 0; i < rows.length; i += per) {
        let b = head('Teams this week' + (rows.length > per ? ` (${i / per + 1} of ${Math.ceil(rows.length / per)})` : ''), `Openings and headcount (${tt.hcm || 'latest'}) for context; the week’s activity; joining pipeline, on notice and retentions this year.`);
        b += table(M, TOP, CW, [{ l: 'Department / team', w: 3 }].concat(ks.map((k) => ({ l: lab[k] || k, num: 1, w: 1 }))),
          rows.slice(i, i + per).map((r) => [{ t: r.label.trim(), b: !!r.grp, fill: r.grp ? SKY : null }].concat(ks.map((k) => ({ t: r[k] ? (k === 'net' && r[k] > 0 ? '+' : '') + n0(r[k]) : '·', b: !!r.grp, fill: r.grp ? SKY : null })))), { sz: 9, rh: 19 });
        const top = rows.filter((r) => !r.grp).sort((a, b2) => (b2.scr + b2.off + b2.join) - (a.scr + a.off + a.join)).slice(0, 3);
        add(b, [`Most active teams this week: ${top.map((r) => `${r.label.trim()} (${n0(r.scr)} screened, ${n0(r.off)} offers, ${n0(r.join)} joined)`).join('; ') || 'no activity logged'}.`, 'Openings come from the requisition log; headcount from the latest headcount snapshot.']);
      }
    }
    const peopleTable = (q, cols, max) => { if (!unlocked) return null; const rows = RM.people(q) || []; return rows.slice(0, max).map((z) => cols.map((c) => (typeof c === 'function' ? c(z) : z[c] || ''))); };
    {
      const of = x.offers; let b = head('Offers', `${n0(of.n)} extended this week · acceptance over the last 12 weeks ${pc(of.rate12)} (${n0(of.acc12)} accepted, ${n0(of.dcl12)} declined or revoked)`);
      const lw = Math.round(3.6 * IN); b += card(M, TOP, lw, BOT - TOP);
      b += text(M + 150000, TOP + 80000, lw - 300000, Math.round(1.2 * IN), [P(n0(of.n), { sz: 40, c: BLUE }), P('offers this week', { sz: 12, b: true }), P(`${n0(of.level.junior)} junior · ${n0(of.level.senior)} senior · ${n0(of.pipe)} accepted, yet to join`, { sz: 10 })]);
      b += text(M + 150000, TOP + Math.round(1.45 * IN), lw - 300000, Math.round(0.3 * IN), [P('BY TEAM', { sz: 9, b: true, c: BLUE })]);
      b += hbars(M + 150000, TOP + Math.round(1.75 * IN), lw - 300000, (of.by_team || []).slice(0, 5));
      b += text(M + 150000, TOP + Math.round(3.25 * IN), lw - 300000, Math.round(0.3 * IN), [P('WHY OFFERS WERE DECLINED (3 MONTHS)', { sz: 9, b: true, c: BLUE })]);
      b += hbars(M + 150000, TOP + Math.round(3.55 * IN), lw - 300000, (of.reasons || []).slice(0, 4), { c: ORANGE });
      const rx = M + lw + Math.round(0.25 * IN), rw = CW - lw - Math.round(0.25 * IN);
      const pt = peopleTable(of.q, ['name', 'pos', 'team', 'rec', 'status', (z) => String(z.ext || '').slice(0, 10)], 16);
      if (pt && pt.length) b += table(rx, TOP, rw, [{ l: 'Candidate', w: 2 }, { l: 'Position', w: 2.4 }, { l: 'Team', w: 1.8 }, { l: 'Recruiter', w: 1.4 }, { l: 'Status', w: 1.2 }, { l: 'Extended', w: 1.1 }], pt, { sz: 9, zebra: true });
      else { b += card(rx, TOP, rw, Math.round(1.1 * IN), { fill: PALE }); b += text(rx + 150000, TOP, rw - 300000, Math.round(1.1 * IN), [P(unlocked ? 'No offers extended this week.' : 'Names are not part of the demo.', { sz: 12 })], { anchor: 'ctr' }); }
      add(b, [`${n0(of.n)} offers this week (${(of.by_team || []).map((z) => `${z.k} ${z.n}`).join(', ') || 'none'}).`, `12-week acceptance ${pc(of.rate12)}. Decline reasons in the last 3 months: ${(of.reasons || []).map((z) => `${z.k} (${z.n})`).join(', ') || 'none recorded'}.`, `${n0(of.pipe)} accepted offers are yet to join.`]);
    }
    {
      const jn = x.joiners; let b = head('Joiners', `${n0(jn.n)} joined this week · ${n0(jn.due_next)} accepted offers due next week`);
      const lw = Math.round(3.6 * IN); b += card(M, TOP, lw, BOT - TOP);
      b += text(M + 150000, TOP + 80000, lw - 300000, Math.round(1.2 * IN), [P(n0(jn.n), { sz: 40, c: BLUE }), P('joined this week', { sz: 12, b: true }), P(`${n0(jn.level.junior)} junior · ${n0(jn.level.senior)} senior`, { sz: 10 })]);
      b += text(M + 150000, TOP + Math.round(1.45 * IN), lw - 300000, Math.round(0.3 * IN), [P('BY TEAM', { sz: 9, b: true, c: BLUE })]); b += hbars(M + 150000, TOP + Math.round(1.75 * IN), lw - 300000, (jn.by_team || []).slice(0, 5));
      b += text(M + 150000, TOP + Math.round(3.25 * IN), lw - 300000, Math.round(0.3 * IN), [P('BY SOURCE', { sz: 9, b: true, c: BLUE })]); b += hbars(M + 150000, TOP + Math.round(3.55 * IN), lw - 300000, (jn.by_source || []).slice(0, 4), { c: MID });
      const rx = M + lw + Math.round(0.25 * IN), rw = CW - lw - Math.round(0.25 * IN);
      const pt = peopleTable(jn.q, ['name', 'pos', 'team', 'source', 'rec', (z) => String(z.doj || '').slice(0, 10)], 16);
      if (pt && pt.length) b += table(rx, TOP, rw, [{ l: 'Joiner', w: 2 }, { l: 'Position', w: 2.4 }, { l: 'Team', w: 1.8 }, { l: 'Source', w: 1.4 }, { l: 'Recruiter', w: 1.4 }, { l: 'Joined', w: 1.1 }], pt, { sz: 9, zebra: true });
      else { b += card(rx, TOP, rw, Math.round(1.1 * IN), { fill: PALE }); b += text(rx + 150000, TOP, rw - 300000, Math.round(1.1 * IN), [P(unlocked ? 'Nobody joined this week.' : 'Names are not part of the demo.', { sz: 12 })], { anchor: 'ctr' }); }
      add(b, [`${n0(jn.n)} joined this week (${(jn.by_team || []).map((z) => `${z.k} ${z.n}`).join(', ') || 'none'}); sources: ${(jn.by_source || []).map((z) => `${z.k} ${z.n}`).join(', ') || '—'}.`, `${n0(jn.due_next)} accepted offers are due to join next week.`]);
    }
    {
      const lv = x.leavers; let b = head('Leavers and attrition', `${n0(lv.n)} left this week · ${n0(lv.ytd)} this year against ${n0(lv.ytd_join)} joiners · ${n0(lv.notice)} on notice`);
      const cw3 = (CW - 2 * Math.round(0.2 * IN)) / 3;
      b += card(M, TOP, cw3, BOT - TOP);
      b += text(M + 150000, TOP + 80000, cw3 - 300000, Math.round(2.4 * IN), [P(n0(lv.n), { sz: 40, c: lv.n ? OHI : BLUE }), P('left this week', { sz: 12, b: true }), P(`${n0(lv.ytd)} left this year · ${n0(lv.ytd_join)} joined`, { sz: 11, sp: 6 }), P(`${pc(lv.early90)} of joiners left within 90 days, ${pc(lv.early365)} within a year`, { sz: 11, sp: 4 }), P(`${n0(lv.notice)} employees on notice now`, { sz: 11, sp: 4 })]);
      if (lv.ytd && lv.ytd_nr / lv.ytd > 0.3) b += sp(M + 150000, TOP + Math.round(2.75 * IN), cw3 - 300000, Math.round(1.0 * IN), { fill: 'E0F5F1', line: '7AD3C6', r: 8000, paras: [P(`${n0(lv.ytd_nr)} of ${n0(lv.ytd)} leavers this year have no reason recorded in the attrition sheet.`, { sz: 10 })], anchor: 'ctr', ins: [91440, 45720, 91440, 45720] });
      const x2 = M + cw3 + Math.round(0.2 * IN); b += card(x2, TOP, cw3, BOT - TOP);
      b += text(x2 + 150000, TOP + 80000, cw3 - 300000, Math.round(0.3 * IN), [P('THIS YEAR: WHY THEY LEFT', { sz: 9, b: true, c: BLUE })]); b += hbars(x2 + 150000, TOP + Math.round(0.4 * IN), cw3 - 300000, (lv.ytd_reason || []).slice(0, 7), { c: ORANGE, lab: 0.55 });
      b += text(x2 + 150000, TOP + Math.round(2.55 * IN), cw3 - 300000, Math.round(0.3 * IN), [P('THIS YEAR: TIME AT THE COMPANY', { sz: 9, b: true, c: BLUE })]); b += hbars(x2 + 150000, TOP + Math.round(2.85 * IN), cw3 - 300000, lv.ytd_tenure || [], { lab: 0.35 });
      const x3 = x2 + cw3 + Math.round(0.2 * IN);
      const pt = peopleTable(lv.q, ['name', 'pos', 'team', (z) => z.ten || '', (z) => String(z.dol || '').slice(0, 10)], 12);
      if (pt && pt.length) b += table(x3, TOP, cw3, [{ l: 'Leaver', w: 2 }, { l: 'Position', w: 2 }, { l: 'Team', w: 1.6 }, { l: 'Tenure', w: 1 }, { l: 'Left', w: 1.2 }], pt, { sz: 8, zebra: true });
      else { b += card(x3, TOP, cw3, BOT - TOP); b += text(x3 + 150000, TOP + 80000, cw3 - 300000, Math.round(0.3 * IN), [P('THIS WEEK BY TEAM', { sz: 9, b: true, c: BLUE })]); b += hbars(x3 + 150000, TOP + Math.round(0.4 * IN), cw3 - 300000, (lv.by_team || []).slice(0, 6), { c: ORANGE });
        b += text(x3 + 150000, BOT - Math.round(0.9 * IN), cw3 - 300000, Math.round(0.7 * IN), [P(unlocked ? (lv.n ? '' : 'Nobody left this week.') : 'Names are not part of the demo.', { sz: 10, i: true })]); }
      add(b, [`${n0(lv.n)} left this week; ${n0(lv.ytd)} this year against ${n0(lv.ytd_join)} joiners.`, `Early attrition of recent hires: ${pc(lv.early90)} within 90 days, ${pc(lv.early365)} within a year (hires from 12 to 3 months ago).`, lv.ytd_nr ? `Data gap: ${n0(lv.ytd_nr)} of ${n0(lv.ytd)} leavers this year have no reason recorded; ask HR to complete the attrition sheet.` : '']);
    }
    {
      let b = head('Net hire this year', 'Joiners and leavers by month, junior (up to 2 years) and senior (over 2 years).');
      b += card(M, TOP, CW, BOT - TOP);
      b += vbars(M + 200000, TOP + Math.round(0.25 * IN), CW - 400000, BOT - TOP - Math.round(0.85 * IN), x.net.map((z) => ({ l: z.m, v: [z.jj, z.sj, z.jl, z.sl] })), [BLUE, MID, ORANGE, '7AD3C6'], { vals: true });
      b += legend(M + 200000, BOT - Math.round(0.45 * IN), [[BLUE, 'Junior joined'], [MID, 'Senior joined'], [ORANGE, 'Junior left'], ['7AD3C6', 'Senior left']]);
      const T = x.net.reduce((a, z) => ({ jj: a.jj + z.jj, sj: a.sj + z.sj, jl: a.jl + z.jl, sl: a.sl + z.sl }), { jj: 0, sj: 0, jl: 0, sl: 0 });
      add(b, [`This year: ${n0(T.jj)} junior and ${n0(T.sj)} senior joined; ${n0(T.jl)} junior and ${n0(T.sl)} senior left. Net junior ${sg(T.jj - T.jl)}, net senior ${sg(T.sj - T.sl)}.`]);
    }
    {
      const mk = x.market; let b = head('Market survey', 'Where our candidates work, how soon they can join and what they ask.');
      const lw = Math.round(5.6 * IN);
      b += table(M, TOP, lw, [{ l: 'Current employer', w: 3 }, { l: 'HR interviews · wk', num: 1, w: 1.2 }, { l: 'Finals · wk', num: 1, w: 1.1 }, { l: 'HR interviews · mth', num: 1, w: 1.3 }, { l: 'Finals · mth', num: 1, w: 1.2 }],
        (mk.companies || []).slice(0, 12).map((z) => [z.emp, z.wh ? n0(z.wh) : '·', z.wf ? n0(z.wf) : '·', z.mh ? n0(z.mh) : '·', z.mf ? n0(z.mf) : '·']), { sz: 9, zebra: true });
      const rx = M + lw + Math.round(0.25 * IN), rw = CW - lw - Math.round(0.25 * IN);
      b += card(rx, TOP, rw, BOT - TOP);
      b += text(rx + 150000, TOP + 70000, rw / 2 - 200000, Math.round(0.3 * IN), [P('NOTICE PERIOD', { sz: 9, b: true, c: BLUE })]); b += hbars(rx + 150000, TOP + Math.round(0.35 * IN), rw / 2 - 200000, (mk.notice || []).slice(0, 5), { lab: 0.5, sz: 9, lh: 0.25 });
      const py = TOP + Math.round(2.05 * IN);
      if (pay && pay.q3) {
        b += text(rx + 150000, py, rw - 300000, Math.round(0.3 * IN), [P('PAY, LAST 90 DAYS (MEDIAN)', { sz: 9, b: true, c: BLUE })]);
        b += table(rx + 150000, py + Math.round(0.32 * IN), rw - 300000, [{ l: 'Experience', w: 1.6 }, { l: 'Cand.', num: 1, w: 0.8 }, { l: 'Current', num: 1, w: 1.3 }, { l: 'Asked', num: 1, w: 1.3 }, { l: 'Raise', num: 1, w: 0.9 }],
          [[{ t: 'All', b: true }, { t: n0(pay.q3.n), b: true }, { t: AMT(pay.q3.cur), b: true }, { t: AMT(pay.q3.exp), b: true }, { t: pc(pay.q3.hike), b: true }]].concat(pay.bands.map((z) => [z.k, n0(z.n), AMT(z.cur), AMT(z.exp), pc(z.hike)])), { sz: 9 });
      } else b += text(rx + 150000, py, rw - 300000, Math.round(0.8 * IN), [P('Pay is not part of the demo.', { sz: 11, i: true })]);
      add(b, [`${n0(mk.n_cand_week)} candidates screened this week from ${n0(mk.n_emp_week)} companies; top employers this week: ${(mk.companies || []).slice(0, 5).map((z) => z.emp).join(', ') || '—'}.`, pay && pay.q3 ? `Pay (last 90 days, ${n0(pay.q3.n)} candidates): median current ${AMT(pay.q3.cur)}, asked ${AMT(pay.q3.exp)}, a ${pc(pay.q3.hike)} raise.` : 'Pay figures are omitted (locked).', `Notice periods this year: ${(mk.notice || []).map((z) => `${z.k} ${z.n}`).join(', ')}.`]);
    }
    {
      const pn = x.panels, sd = x.speed; let b = head('Interview panels, approvals and speed', `${pn.m} to date.`);
      const lw = Math.round(6.4 * IN);
      b += table(M, TOP, lw, [{ l: 'Interview round', w: 2 }, { l: 'Held', num: 1 }, { l: 'Qualified', num: 1 }, { l: 'Rejected', num: 1 }, { l: 'No-show', num: 1 }, { l: 'Awaiting result', num: 1, w: 1.3 }],
        pn.stages.map((z) => [z.st, n0(z.n), n0(z.ok), n0(z.rej), n0(z.ns), { t: n0(z.pend), b: !!z.pend, c: z.pend ? OHI : NAVY }]), { sz: 10, zebra: true });
      const by = TOP + Math.round(1.6 * IN); const bw = (lw - 3 * Math.round(0.15 * IN)) / 4;
      [[n0(pn.pend), 'interviews awaiting a result'], [n0(pn.approvals.n), 'approval requests' + (pn.approvals.days != null ? ` · median ${f1(pn.approvals.days)} d` : '')], [sd.s2o != null ? sd.s2o + ' d' : '—', `screening → offer (prev. 3 months ${sd.s2o3 != null ? sd.s2o3 + ' d' : '—'})`], [sd.o2j != null ? sd.o2j + ' d' : '—', `offer → joining (prev. 3 months ${sd.o2j3 != null ? sd.o2j3 + ' d' : '—'})`]].forEach(([v, l], i) => { const xx = M + i * (bw + Math.round(0.15 * IN));
        b += card(xx, by, bw, Math.round(1.35 * IN)); b += text(xx + 110000, by + 70000, bw - 220000, Math.round(1.2 * IN), [P(v, { sz: 26, c: BLUE }), P(l, { sz: 9.5, b: true })], { anchor: 'ctr' }); });
      const rx = M + lw + Math.round(0.25 * IN), rw = CW - lw - Math.round(0.25 * IN);
      b += card(rx, TOP, rw, BOT - TOP);
      if (pay && pay.panel && pay.panel.length) { b += text(rx + 150000, TOP + 70000, rw - 300000, Math.round(0.3 * IN), [P('INTERVIEWER LOAD THIS MONTH', { sz: 9, b: true, c: BLUE })]); b += hbars(rx + 150000, TOP + Math.round(0.38 * IN), rw - 300000, pay.panel.slice(0, 10).map((z) => ({ k: z.k + (z.pend ? ` · ${z.pend} awaiting` : ''), n: z.n })), { lab: 0.6, sz: 9, lh: 0.3 }); }
      else { b += text(rx + 150000, TOP + 70000, rw - 300000, Math.round(0.3 * IN), [P('AWAITING A RESULT, BY TEAM', { sz: 9, b: true, c: BLUE })]); b += hbars(rx + 150000, TOP + Math.round(0.38 * IN), rw - 300000, pn.teams.filter((z) => z.pend).slice(0, 8).map((z) => ({ k: z.k, n: z.pend })), { lab: 0.6, sz: 9, lh: 0.3, c: ORANGE }); }
      add(b, [`${pn.m}: ${pn.stages.map((z) => `${z.st} ${n0(z.n)} held, ${n0(z.pend)} awaiting a result`).join('; ')}.`, pn.pend ? `Ask the panels for ${n0(pn.pend)} pending results: ${pn.teams.filter((z) => z.pend).slice(0, 4).map((z) => `${z.k} (${z.pend})`).join(', ')}.` : 'No interview results are pending.', `Median screening to offer ${sd.s2o != null ? sd.s2o + ' days' : '—'}; offer to joining ${sd.o2j != null ? sd.o2j + ' days' : '—'}.`]);
    }
    if (s) {
      let b = head('Decisions needed from the head of department', `Positions that need a call (data to ${s.asof}).`);
      const rows = s.decisions.slice(0, 12);
      if (rows.length) b += table(M, TOP, CW, [{ l: '#', w: 0.4 }, { l: 'Position', w: 2.6 }, { l: 'Team', w: 2 }, { l: 'Seats', num: 1, w: 0.6 }, { l: 'Days open', num: 1, w: 0.8 }, { l: 'Why it needs a decision', w: 2.2 }, { l: 'Detail', w: 4.2 }],
        rows.map((z) => [String(z.prio), z.pos, z.team, n0(z.seats), n0(z.age), { t: z.cat, b: true }, z.comment]), { sz: 9, zebra: true });
      else { b += card(M, TOP, CW, Math.round(1.2 * IN)); b += text(M + 200000, TOP, CW, Math.round(1.2 * IN), [P('No open position needs a decision.', { sz: 16 })], { anchor: 'ctr' }); }
      add(b, ['Decisions to ask for:', ...rows.slice(0, 8).map((z) => `${z.pos} (${z.team}, ${z.seats} seat${z.seats > 1 ? 's' : ''}, ${z.age} days open): ${z.cat}.`)]);
      let b2 = head('Bottlenecks and the next 90 days', `${n0(s.wait_n)} candidates waiting on a next step (${n0(s.wait_14)} for 14+ days) · ${n0(s.idle)} positions with no activity in 30 days · ${n0(s.over180)} open 180+ days`);
      const lw = Math.round(6.2 * IN); b2 += card(M, TOP, lw, BOT - TOP);
      b2 += text(M + 150000, TOP + 70000, lw - 300000, Math.round(0.3 * IN), [P('CANDIDATES WAITING, BY WHAT THEY WAIT FOR', { sz: 9, b: true, c: BLUE })]);
      b2 += hbars(M + 150000, TOP + Math.round(0.4 * IN), lw - 300000, s.waiting.slice(0, 8).map((z) => ({ k: `${z.k} · median ${f1(z.med)} d`, n: z.n })), { lab: 0.62, sz: 9.5, lh: 0.36, c: ORANGE });
      const rx = M + lw + Math.round(0.25 * IN), rw = CW - lw - Math.round(0.25 * IN); b2 += card(rx, TOP, rw, BOT - TOP);
      const fb = {}; s.forward.forEach((z) => { fb[z.bucket] = (fb[z.bucket] || 0) + z.n; });
      b2 += text(rx + 150000, TOP + 70000, rw - 300000, Math.round(0.3 * IN), [P('JOINERS EXPECTED', { sz: 9, b: true, c: BLUE })]);
      b2 += hbars(rx + 150000, TOP + Math.round(0.4 * IN), rw - 300000, Object.entries(fb).map(([k, n]) => ({ k, n: Math.round(n * 10) / 10 })), { lab: 0.4, fmt: f1 });
      b2 += text(rx + 150000, TOP + Math.round(1.45 * IN), rw - 300000, Math.round(0.3 * IN), [P('NEXT 30 DAYS BY TEAM', { sz: 9, b: true, c: BLUE })]);
      b2 += hbars(rx + 150000, TOP + Math.round(1.75 * IN), rw - 300000, s.forward_team.slice(0, 7), { lab: 0.55, fmt: f1, c: MID });
      add(b2, [`${n0(s.wait_n)} candidates are waiting on a next step; the biggest queue is "${(s.waiting[0] || {}).k || '—'}" (${n0((s.waiting[0] || {}).n)}).`, `Expected joiners: ${Object.entries(fb).map(([k, n]) => `${k} ${f1(n)}`).join(', ')} (accepted offers plus the pipeline weighted by historical hire rates).`, `${n0(s.idle)} open positions had no candidate activity in the last 30 days.`]);
    }
    {
      const teams = x.teams.rows.filter((r) => !r.grp && (r.scr + r.ass + r.tech + r.fin + r.off + r.join + r.left + r.open) > 0).sort((a, b) => (b.scr + b.off * 5 + b.join * 5 + b.open) - (a.scr + a.off * 5 + a.join * 5 + a.open)).slice(0, 8);
      if (teams.length) { let b = sp(0, 0, SW, SH, { fill: BLUE }); b += text(M, Math.round(2.6 * IN), CW, Math.round(1.6 * IN), [{ runs: [{ t: 'Appendix', sz: 44, c: WHITE }, { t: '.', sz: 44, c: ORANGE }] }, P('One page per team with activity this week.', { sz: 16, c: WHITE, sp: 6 })]); add(b, ['Team pages follow, most active first.'], { bare: true }); }
      teams.forEach((r) => {
        let b = head(r.label.trim(), `${r.dept} · ${n0(r.open)} openings · headcount ${n0(r.hc)}`);
        const ks = [['scr', 'Screened'], ['ass', 'Assessed'], ['tech', 'Tech interviews'], ['fin', 'Final interviews'], ['off', 'Offers'], ['pipe', 'To join'], ['join', 'Joined'], ['left', 'Left'], ['notice', 'On notice'], ['rytd', 'Retained this year']];
        const bw = (CW - 4 * Math.round(0.15 * IN)) / 5, bh = Math.round(1.3 * IN);
        ks.forEach(([k, l], i) => { const xx = M + (i % 5) * (bw + Math.round(0.15 * IN)), yy = TOP + Math.floor(i / 5) * (bh + Math.round(0.18 * IN));
          b += card(xx, yy, bw, bh); b += text(xx + 120000, yy + 60000, bw - 240000, bh - 120000, [P(n0(r[k]), { sz: 30, c: k === 'left' && r[k] ? OHI : BLUE }), P(l, { sz: 11, b: true })], { anchor: 'ctr' }); });
        add(b, [`${r.label.trim()}: ${n0(r.scr)} screened, ${n0(r.tech + r.fin)} interviews, ${n0(r.off)} offers, ${n0(r.join)} joined, ${n0(r.left)} left; ${n0(r.open)} openings.`]);
      });
    }
    return { slides, logo, name: `Weekly review - ${who} - ${x.wk}${unlocked ? '' : ' (counts only)'}.pptx` };
  }
  function pack(D) {
    const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    const rels = (items) => `${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}${type}" Target="${target}"/>`).join('')}</Relationships>`;
    const TPL = RM._ppt && RM._ppt.TPL; if (!TPL) throw new Error('template missing');
    const files = []; const N = D.slides.length; const CW = SW - 2 * M;
    const LW = Math.round(0.85 * IN), LH = D.logo ? Math.round((LW * D.logo.h) / D.logo.w) : 0;
    D.slides.forEach((s, i) => {
      let chrome = '';
      if (s.chrome) {
        chrome += sp(M, SH - Math.round(0.42 * IN), CW, 6350, { fill: SKY2 });
        chrome += text(M, SH - Math.round(0.38 * IN), Math.round(6 * IN), Math.round(0.28 * IN), [P('Synthetic demo data · Weekly review', { sz: 8 })], { anchor: 'ctr' });
        chrome += text(SW - M - Math.round(1.6 * IN) - (D.logo ? LW + 100000 : 0), SH - Math.round(0.38 * IN), Math.round(1.6 * IN), Math.round(0.28 * IN), [P(String(i + 1), { sz: 8, algn: 'r', b: true })], { anchor: 'ctr' });
        if (D.logo) chrome += pic(SW - M - LW, SH - Math.round(0.38 * IN) + Math.round((Math.round(0.28 * IN) - LH) / 2), LW, LH);
      }
      files.push([`ppt/slides/slide${i + 1}.xml`, `${XH}<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${s.bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${s.body}${chrome}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`]);
      const sr = [['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'notesSlide', `../notesSlides/notesSlide${i + 1}.xml`]]; if (D.logo) sr.push(['rLogo', 'image', '../media/logo.png']);
      files.push([`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels(sr)]);
      const np = (s.notes || []).filter(Boolean).map((t) => `<a:p><a:r><a:rPr lang="en-GB" sz="1200" dirty="0"/><a:t>${esc(t)}</a:t></a:r></a:p>`).join('') || '<a:p><a:endParaRPr lang="en-GB"/></a:p>';
      files.push([`ppt/notesSlides/notesSlide${i + 1}.xml`, `${XH}<p:notes ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${np}</p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`]);
      files.push([`ppt/notesSlides/_rels/notesSlide${i + 1}.xml.rels`, rels([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${i + 1}.xml`]])]);
    });
    if (D.logo) files.push(['ppt/media/logo.png', D.logo.bytes]);
    const nm = `${XH}<p:notesMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +
      `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="191f1e" y="685800"/><a:ext cx="6096000" cy="3429000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln w="12700"><a:solidFill><a:prstClr val="black"/></a:solidFill></a:ln></p:spPr></p:sp>` +
      `<p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" sz="quarter" idx="3"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="4343400"/><a:ext cx="5486400" cy="4114800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-GB"/></a:p></p:txBody></p:sp>` +
      `</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:notesStyle><a:lvl1pPr marL="0" algn="l" defTabSz="085b4f" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:notesStyle></p:notesMaster>`;
    const pres = `${XH}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId6"/></p:notesMasterIdLst><p:sldIdLst>${D.slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${10 + i}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SW}" cy="${SH}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`;
    const ov = (p, t) => `<Override PartName="${p}" ContentType="application/vnd.openxmlformats-officedocument.${t}"/>`;
    const ct = `${XH}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>` +
      ov('/ppt/presentation.xml', 'presentationml.presentation.main+xml') + ov('/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster+xml') + ov('/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout+xml') +
      ov('/ppt/theme/theme1.xml', 'theme+xml') + ov('/ppt/theme/theme2.xml', 'theme+xml') + ov('/ppt/notesMasters/notesMaster1.xml', 'presentationml.notesMaster+xml') + ov('/ppt/presProps.xml', 'presentationml.presProps+xml') +
      ov('/ppt/viewProps.xml', 'presentationml.viewProps+xml') + ov('/ppt/tableStyles.xml', 'presentationml.tableStyles+xml') + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      D.slides.map((_, i) => ov(`/ppt/slides/slide${i + 1}.xml`, 'presentationml.slide+xml') + ov(`/ppt/notesSlides/notesSlide${i + 1}.xml`, 'presentationml.notesSlide+xml')).join('') + '</Types>';
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const core = `${XH}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:${"dc"}="http://${""}purl.org/dc/elements/1.1/" xmlns:dcterms="http://${""}purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(D.name.replace(/\.pptx$/, ''))}</dc:title><dc:creator>Recruitment Dashboard demo</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created></cp:coreProperties>`;
    files.unshift(['[Content_Types].xml', ct], ['_rels/.rels', `${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
      ['docProps/core.xml', core], ['ppt/presentation.xml', pres],
      ['ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'theme', 'theme/theme1.xml'], ['rId3', 'presProps', 'presProps.xml'], ['rId4', 'viewProps', 'viewProps.xml'], ['rId5', 'tableStyles', 'tableStyles.xml'], ['rId6', 'notesMaster', 'notesMasters/notesMaster1.xml'], ...D.slides.map((_, i) => ['rId' + (10 + i), 'slide', `slides/slide${i + 1}.xml`])])],
      ['ppt/presProps.xml', `${XH}<p:presentationPr ${NS}/>`], ['ppt/viewProps.xml', `${XH}<p:viewPr ${NS}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="80000"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`],
      ['ppt/tableStyles.xml', `${XH}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-${''}85BDC9FD1C3A}"/>`],
      ['ppt/theme/theme1.xml', TPL.theme], ['ppt/theme/theme2.xml', TPL.theme], ['ppt/slideMasters/slideMaster1.xml', TPL.master], ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
      ['ppt/slideLayouts/slideLayout1.xml', TPL.layout], ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
      ['ppt/notesMasters/notesMaster1.xml', nm], ['ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['rId1', 'theme', '../theme/theme2.xml']])]);
    return RM._x.zip(files);
  }
  window.RMD = {
    build, pack,
    async deck(btn) {
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
      try {
        const D = await build(); if (!D) return;
        const blob = new Blob([await pack(D).arrayBuffer()], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
        if (RM._save) await RM._save(D.name, blob, null); window.__deck = { name: D.name, blob, n: D.slides.length };
      } catch (e) { console.warn('Weekly deck failed:', e && e.message); }
      finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
    },
  };
})();
