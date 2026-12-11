(function () {
  const RM = window.RM; if (!RM) return;
  let DL = null;
  const fmtNum = (v, f) => (v == null || v === '' ? '—' : typeof v !== 'number' ? String(v) : (RM.fmt[f] || RM.fmt.num)(v));
  const plain = (h) => String(h || '').replace(/<\/?b>/g, '');
  const numish = (v) => (typeof v === 'string' && /^-?[\d,]*\.?\d+$/.test(v.trim()) ? +v.replace(/,/g, '') : v);
  const visible = (x) => !x.closest('[hidden]');
  const KL = { ok: 'On track', warn: 'Watch', bad: 'Off track' };
  function partOf(e) {
    const p = e._xp; if (!p || p.x == null) return null; const x = p.x, f = e.dataset.fmt || 'num', isP = f === 'pct' || f === 'pct1';
    const T = (head, rows, pct) => ({ table: { head, rows, pct: pct || head.map(() => false) } });
    switch (p.kind) {
      case 'ans': return { para: plain(typeof x === 'string' ? x : x.answer) };
      case 'kpis': return { kpis: (x.kpis || []).map((k) => ({ label: k.l, value: k.v, vs: k.st ? KL[k.st] || '' : '', sub: k.s || '' })) };
      case 'list': { const it = e._xitems || x.items || x; const tr = RM.trk; return T(['', 'Item', 'Detail'].concat(tr && tr.ok && e.dataset.trkmode ? ['Decision tracker'] : []), it.map((i) => { const r = [numish(i.big), i.t, [i.sub, i.note].filter(Boolean).join(' · ')]; if (tr && tr.ok && e.dataset.trkmode) { const d = tr.map.get(i.pk); r.push(d ? [({ handled: 'Handled', notours: 'Not ours', snoozed: 'Snoozed to ' + d.until, open: 'Note' })[d.status] || d.status, d.note].filter(Boolean).join(' · ') : ''); } return r; })); }
      case 'hbars': { const rows = (x.rows || x.by || x).slice(0, +(e.dataset.max || 99)).map((r) => [r.label, r.value == null ? null : +r.value, String(r.sub || '').replace(/^·\s*/, '')]);
        return { bars: { fmt: f, max1: !!e.dataset.max1, rows }, table: { head: ['', isP ? 'Share' : f === 'days' ? 'Days' : 'Value', 'Detail'], rows, pct: [false, isP, false] } }; }
      case 'board': return { chart: { type: 'board', rows: x.rows.slice(0, +(e.dataset.max || 99)), max: d3.max(x.rows, (r) => r.plan) || 1 }, ...T(['Department', 'Seats to fill (plan)', 'Filled', 'Expected in 90 days', 'On hold', 'Gap left'], x.rows.slice(0, +(e.dataset.max || 99)).map((r) => [r.dept, r.plan, r.filled, r.exp, r.hold, r.gap])) };
      case 'load': return { chart: { type: 'load', rows: x.rows.slice(0, +(e.dataset.max || 99)), avg: x.avg, max: d3.max(x.rows, (r) => Math.max(r.seats, r.idle)) || 1 }, ...T(['Recruiter', 'Active seats', 'In process', 'Idle positions', 'Screened, 30 days', 'Interviews, 90 days', 'Offers, 90 days', 'Hires, 90 days'], x.rows.map((r) => [r.name, r.seats, r.inproc, r.idle, r.scr30, r.int90, r.off90, r.hire90])) };
      case 'wf': return x.n ? { chart: { type: 'wf', steps: x.steps, sla: x.sla, to_offer: x.to_offer, n: x.n }, ...T(['Step', 'Median days'], x.steps.map((s) => [s.l, s.v])) } : null;
      case 'vbars': return { chart: { type: 'vbars', cats: x.cats, series: x.series, stacked: !!x.stacked, labels: x.labels || null }, ...T([''].concat(x.series.map((s) => s.n), x.labels ? ['Acceptance'] : []), x.cats.map((c, i) => [c].concat(x.series.map((s) => s.v[i] == null ? null : +s.v[i]), x.labels ? [x.labels[i] || ''] : []))) };
      case 'stack': { const rows = x.rows || x.stack || x; const names = [...new Set(rows.flatMap((r) => r.parts.map((q) => q.n)))];
        return { chart: { type: 'stack', rows, abs: e.dataset.mode === 'abs' }, ...T([''].concat(names, ['Total']), rows.map((r) => [r.label].concat(names.map((n) => { const q = r.parts.find((z) => z.n === n); return q ? +q.v : null; }), [d3.sum(r.parts, (q) => +q.v || 0)]))) }; }
      case 'table': { const rows = e._xrows || x.rows; const pc = x.cols.map((c) => c.f === 'pct' || c.f === 'pct1');
        return T(x.cols.map((c) => c.l), rows.map((r) => x.cols.map((c) => { const v = r[c.k]; if (v == null || v === '') return ''; return c.n || c.f ? (isFinite(+v) ? +v : v) : String(v); })), pc); }
      case 'text': return { plain: Array.isArray(x) ? x : String(x).split('\n') };
      default: return null;
    }
  }
  function collectCard(card) {
    const h = card.querySelector('h3'); const title = h ? h.textContent.trim().replace(/\.$/, '') : 'Card';
    const notes = [...card.querySelectorAll('.rm-note')].filter(visible).filter((n) => !n.closest('[data-draw]')).map((n) => n.textContent.trim()).filter(Boolean);
    const parts = [...card.querySelectorAll('[data-draw]')].filter(visible).map(partOf).filter(Boolean);
    return { title, notes, parts };
  }
  const calcCtx = (title) => ({ title: 'Offer calculator — ' + title, line: '', per: '', stamp: 'Prepared ' + new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) });
  const baseName = (t, per) => ['Recruitment Dashboard', t, per, new Date().toISOString().slice(0, 10)].filter(Boolean).join(' - ');
  function context(title) {
    const m = RM.meta(); const s = RM.sel();
    let per = m ? (m.periods.find((z) => z.k === s.p) || (m.years || []).find((z) => z.k === s.p) || {}).l || '' : ''; if (!per) { const P_ = RM.period(s.p); per = P_ ? P_.label : ''; }
    const line = [per, RM.dlab(s.d), RM.rlab(s.r), s.g === 'grad' ? 'Graduate Program' : s.g === 'reg' ? 'Regular programme' : '', s.c === 'raw' ? 'raw tracker rows' : '', m ? 'Data as of ' + m.asof.trackers : ''].filter(Boolean).join(' · ');
    return { title: 'Recruitment Dashboard — ' + title, line, per: per || '', stamp: 'Exported ' + new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) };
  }
  const fname = (s, ext) => s.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 150) + ext;
  const enc = new TextEncoder();
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const chunks = [], central = []; let off = 0;
    const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    files.forEach(([name, data]) => {
      const nb = enc.encode(name), d = typeof data === 'string' ? enc.encode(data) : data, c = crc32(d);
      const lh = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nb.length), ...u16(0)]);
      chunks.push(lh, nb, d);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
      off += lh.length + nb.length + d.length;
    });
    const cs = central.reduce((s, a) => s + a.length, 0);
    chunks.push(...central, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), ...u16(0)]));
    return new Blob(chunks);
  }
  const xesc = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const colName = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function sheetXml(sh) {
    const rows = []; let r = 0; const widths = []; let freeze = 0, filter = null;
    const w = (i, v) => { const l = String(v == null ? '' : v).length; widths[i] = Math.min(60, Math.max(widths[i] || 8, l + 2)); };
    const cellXml = (ci, v, style) => {
      const ref = colName(ci) + (r + 1);
      if (v == null || v === '') return style ? `<c r="${ref}" s="${style}"/>` : '';
      if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${style ? ` s="${style}"` : ''}><v>${v}</v></c>`;
      return `<c r="${ref}" t="inlineStr"${style ? ` s="${style}"` : ''}><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;
    };
    const row = (cells, ht) => { r++; rows.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cells.join('')}</row>`); };
    row([cellXml(0, sh.ctx.title, 2)], 20); row([cellXml(0, sh.ctx.line, 4)]); row([cellXml(0, sh.ctx.stamp, 4)]);
    sh.blocks.forEach((b, bi) => {
      row([]);
      if (b.title) row([cellXml(0, b.title, 3)], 16);
      (b.notes || []).forEach((n) => row([cellXml(0, n, 4)]));
      if (b.lines) { b.lines.forEach((l) => row([cellXml(0, l, 0)])); return; }
      if (!b.head) return;
      row(b.head.map((h, i) => { w(i, h); return cellXml(i, h || '', 1); }));
      const hr = r; if (sh.blocks.length === 1 && bi === 0) { freeze = r; }
      b.rows.forEach((cells) => row(cells.map((v, i) => { w(i, typeof v === 'number' ? (b.pct[i] ? '100.0%' : v.toFixed(1)) : v); return cellXml(i, v, typeof v === 'number' ? (b.pct[i] ? 5 : (Number.isInteger(v) ? 6 : 7)) : 0); })));
      if (sh.blocks.length === 1) filter = `A${hr}:${colName(Math.max(0, b.head.length - 1))}${r}`;
    });
    const cols = widths.length ? `<cols>${widths.map((wd, i) => `<col min="${i + 1}" max="${i + 1}" width="${wd || 10}" customWidth="1"/>`).join('')}</cols>` : '';
    const view = freeze ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${freeze}" topLeftCell="A${freeze + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${view}${cols}<sheetData>${rows.join('')}</sheetData>${filter ? `<autoFilter ref="${filter}"/>` : ''}</worksheet>`;
  }
  function xlsx(sheets) {
    const used = new Set();
    const nm = (s) => { let b = String(s || 'Sheet').replace(/[\[\]:*?\/\\]/g, ' ').trim().slice(0, 28) || 'Sheet'; let n = b, i = 2; while (used.has(n.toLowerCase())) n = b.slice(0, 26) + ' ' + i++; used.add(n.toLowerCase()); return n; };
    const names = sheets.map((s) => nm(s.name));
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.0"/></numFmts>' +
      '<fonts count="4"><font><sz val="10"/><name val="Manrope"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Manrope"/></font><font><b/><sz val="13"/><name val="Manrope"/></font><font><i/><sz val="9"/><color rgb="FF666666"/><name val="Manrope"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1E222B"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="8">' + [[0, 0, 0, ''], [0, 1, 2, '<alignment wrapText="1" vertical="top"/>'], [0, 2, 0, ''], [0, 2, 0, ''], [0, 3, 0, ''], [9, 0, 0, ''], [3, 0, 0, ''], [164, 0, 0, '']].map(([n, f, fl, al]) => `<xf numFmtId="${n}" fontId="${f}" fillId="${fl}" borderId="0" xfId="0"${n ? ' applyNumberFormat="1"' : ''}${f ? ' applyFont="1"' : ''}${fl ? ' applyFill="1"' : ''}${al ? ' applyAlignment="1">' + al + '</xf>' : '/>'}`).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    const files = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + names.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + names.map((n, i) => `<sheet name="${xesc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + names.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles],
      ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)]),
    ];
    return zip(files);
  }
  const WIN = { '–': 150, '—': 151, '’': 146, '‘': 145, '“': 147, '”': 148, '…': 133, '•': 149, '·': 183, '×': 215, '€': 128 };
  const pdfStr = (s) => { let o = ''; for (const ch of String(s).replace(/→/g, '->').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/−/g, '-')) { let c = ch.charCodeAt(0); if (WIN[ch]) c = WIN[ch]; else if (c > 255) c = 63; o += c === 40 || c === 41 || c === 92 ? '\\' + ch : String.fromCharCode(c); } return '(' + o + ')'; };
  const mctx = document.createElement('canvas').getContext('2d');
  const tw = (s, size, bold) => { mctx.font = `${bold ? 'bold ' : ''}${size}px Helvetica, Arial, sans-serif`; return mctx.measureText(String(s)).width; };
  const fit = (s, w, size, bold) => { s = String(s); if (tw(s, size, bold) <= w) return s; while (s.length > 1 && tw(s + '…', size, bold) > w) s = s.slice(0, -1); return s + '…'; };
  const wrapText = (s, w, size, bold) => {
    const out = [];
    String(s == null ? '' : s).split(/\r?\n/).forEach((para) => {
      let line = '';
      para.split(/\s+/).filter(Boolean).forEach((wd) => {
        while (tw(wd, size, bold) > w && wd.length > 1) {
          let k = wd.length; while (k > 1 && tw((line ? line + ' ' : '') + wd.slice(0, k), size, bold) > w) k--;
          if (k <= 1 && line) { out.push(line); line = ''; continue; }
          out.push((line ? line + ' ' : '') + wd.slice(0, Math.max(1, k))); line = ''; wd = wd.slice(Math.max(1, k));
        }
        const t = line ? line + ' ' + wd : wd;
        if (tw(t, size, bold) > w && line) { out.push(line); line = wd; } else line = t;
      });
      out.push(line);
    });
    while (out.length > 1 && out[out.length - 1] === '') out.pop();
    return out.length ? out : [''];
  };
  async function pdf(ctx, kpis, cards) {
    const PW = 842, PH = 595, M = 32, CW = PW - 2 * M; const pages = []; const images = []; let ops = [], y = 0;
    const newPage = () => { ops = []; pages.push(ops); y = PH - M; };
    const ensure = (h) => { if (y - h < M + 14) newPage(); };
    const text = (x, yy, s, size, bold, col) => ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${col ? col.map((v) => v.toFixed(3)).join(' ') : '0.075 0.090 0.133'} rg ${x.toFixed(1)} ${yy.toFixed(1)} Td ${pdfStr(s)} Tj ET`);
    const rect = (x, yy, w, h, col) => ops.push(`${col.map((v) => v.toFixed(3)).join(' ')} rg ${x.toFixed(1)} ${yy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    const GREY = [0.294, 0.322, 0.400], HEAD = [0.118, 0.133, 0.169], ACC = [0.118, 0.133, 0.169];
    newPage();
    wrapText(ctx.title, CW, 16, true).forEach((l) => { text(M, y - 14, l, 16, true); y -= 20; }); y -= 2;
    wrapText(ctx.line, CW, 8.5).forEach((l) => { text(M, y - 9, l, 8.5, false, GREY); y -= 12; }); text(M, y - 9, ctx.stamp, 8.5, false, GREY); y -= 18;
    (ctx.para || []).forEach((p) => { wrapText(p, CW, 10).forEach((l) => { ensure(14); text(M, y - 10, l, 10); y -= 14; }); y -= 6; });
    if (kpis.length) {
      const per = Math.min(6, kpis.length), bw = (CW - (per - 1) * 8) / per, iw = bw - 12;
      const lay = kpis.map((k) => ({ k, lab: wrapText(k.label, iw, 7.5, true), val: wrapText(k.value, iw, 15, true), vs: k.vs ? wrapText(k.vs, iw, 6.8) : [], sub: k.sub ? wrapText(k.sub, iw, 6.5) : [] }));
      const hOf = (l) => 8 + l.lab.length * 9 + l.val.length * 17 + l.vs.length * 8.5 + l.sub.length * 8 + 6;
      for (let s = 0; s < lay.length; s += per) {
        const row = lay.slice(s, s + per), bh = Math.max(...row.map(hOf));
        ensure(bh + 8);
        row.forEach((l, j) => {
          const x = M + j * (bw + 8); let yy = y - 8;
          rect(x, y - bh, bw, bh, [0.925, 0.933, 0.953]);
          l.lab.forEach((s1) => { yy -= 7.5; text(x + 6, yy, s1, 7.5, true, GREY); yy -= 1.5; });
          l.val.forEach((s1) => { yy -= 15; text(x + 6, yy, s1, 15, true); yy -= 2; });
          l.vs.forEach((s1) => { yy -= 7; text(x + 6, yy, s1, 6.8, false, HEAD); yy -= 1.5; });
          l.sub.forEach((s1) => { yy -= 6.5; text(x + 6, yy, s1, 6.5, false, GREY); yy -= 1.5; });
        });
        y -= bh + 8;
      }
      y -= 6;
    }
    for (const c of cards) {
      ensure(40);
      wrapText(c.title, CW, 11.5, true).forEach((l, i) => { if (i) ensure(15); text(M, y - 11, l, 11.5, true); y -= 15; }); y -= 2;
      c.notes.forEach((n) => wrapText(n, CW, 7.5).forEach((l) => { ensure(10); text(M, y - 8, l, 7.5, false, GREY); y -= 10; }));
      y -= 3;
      for (const p of c.parts) {
        if (p.para) { wrapText(p.para, CW, 9).forEach((l) => { ensure(12); text(M, y - 9, l, 9); y -= 12; }); y -= 4; continue; }
        if (p.plain) { p.plain.forEach((l) => { if (!String(l).trim()) { y -= 6; return; } const head = /^(Offer|Base pay|Benefits|Total)/.test(l); wrapText(l, CW, 9.5, head).forEach((ln) => { ensure(13); text(M + (/^\s/.test(l) ? 10 : 0), y - 10, ln.trim(), 9.5, head); y -= 13; }); }); y -= 4; continue; }
        if (p.bars && p.bars.rows.length) {
          const B = p.bars, lw = Math.min(220, CW * 0.32), vw = 150, bw = CW - lw - vw - 12, isP = B.fmt === 'pct' || B.fmt === 'pct1';
          const max = B.max1 ? 1 : Math.max(1e-9, ...B.rows.map((r) => +r[1] || 0));
          B.rows.forEach((r) => { ensure(13); text(M, y - 9, fit(r[0], lw - 6, 8), 8); const w = Math.max(0.5, (bw * Math.max(0, +r[1] || 0)) / max); rect(M + lw, y - 10, bw, 9, [0.957, 0.961, 0.976]); rect(M + lw, y - 10, w, 9, ACC);
            text(M + lw + bw + 8, y - 9, fit(fmtNum(r[1], B.fmt) + (r[2] ? '  ' + r[2] : ''), vw, 8), 8); y -= 13; });
          y -= 6; continue;
        }
        if (p.lines) { p.lines.forEach((l) => wrapText('• ' + l, CW, 8.5).forEach((ln) => { ensure(12); text(M, y - 9, ln, 8.5); y -= 12; })); y -= 4; continue; }
        const t = p.table; if (!t || !t.head) continue;
        const fs = 7.2, lh = 8.6, pad = 3, fmtv = (v, i) => (typeof v === 'number' ? (t.pct[i] ? d3.format('.0%')(v) : Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.1f')(v)) : v == null ? '' : String(v));
        const n = t.head.length, sample = t.rows.slice(0, 400);
        const isNum = t.head.map((_, i) => sample.some((r) => typeof r[i] === 'number') && sample.every((r) => r[i] == null || r[i] === '' || typeof r[i] === 'number'));
        const longestWord = (s, bold) => Math.max(0, ...String(s).split(/\s+/).map((wd) => tw(wd, fs, bold)));
        const natural = t.head.map((h, i) => Math.max(isNum[i] ? Math.max(tw(h, fs, true) * 0.6, longestWord(h, true)) : tw(h, fs, true), ...sample.map((r) => tw(fmtv(r[i], i), fs))) + 2 * pad + 2);
        const minW = t.head.map((h, i) => isNum[i] ? Math.max(...sample.map((r) => tw(fmtv(r[i], i), fs)), longestWord(h, true), 18) + 2 * pad + 2
          : Math.min(natural[i], Math.max(46, longestWord(h, true) + 2 * pad, Math.min(120, Math.max(...sample.map((r) => longestWord(fmtv(r[i], i)))) + 2 * pad))));
        let ws = natural.slice();
        if (d3.sum(ws) > CW) {
          ws = minW.slice(); let room = CW - d3.sum(ws);
          if (room < 0) ws = ws.map((w) => (w * CW) / d3.sum(minW));
          else {
            const want = natural.map((w, i) => Math.max(0, w - ws[i])); const tot = d3.sum(want);
            ws = ws.map((w, i) => w + (tot ? (want[i] / tot) * room : 0));
          }
        }
        const cellLines = (s, i, bold) => (isNum[i] && !bold ? [s] : wrapText(s, ws[i] - 2 * pad, fs, bold));
        const tableW = d3.sum(ws);
        const header = () => {
          const hl = t.head.map((h, i) => wrapText(h, ws[i] - 2 * pad, fs, true)); const hh = Math.max(...hl.map((l) => l.length)) * lh + 4;
          ensure(hh + lh + 6); rect(M, y - hh, tableW, hh, HEAD);
          let x = M; hl.forEach((ls, i) => { ls.forEach((s, j) => text(isNum[i] ? x + ws[i] - pad - tw(s, fs, true) : x + pad, y - 2 - (j + 1) * lh + 2, s, fs, true, [1, 1, 1])); x += ws[i]; });
          y -= hh;
        };
        header();
        t.rows.forEach((r, ri) => {
          const cl = t.head.map((_, i) => cellLines(fmtv(r[i], i), i));
          const rh = Math.max(...cl.map((l) => l.length)) * lh + 4;
          if (y - rh < M + 14) { newPage(); header(); }
          if (ri % 2) rect(M, y - rh, tableW, rh, [0.957, 0.961, 0.976]);
          let x = M; cl.forEach((ls, i) => { ls.forEach((s, j) => text(isNum[i] && typeof r[i] === 'number' ? x + ws[i] - pad - tw(s, fs) : x + pad, y - 2 - (j + 1) * lh + 2, s, fs)); x += ws[i]; });
          y -= rh;
        });
        y -= 8;
      }
      y -= 6;
    }
    const objs = []; const add = (s) => { objs.push(s); return objs.length; };
    const cat = add(null), pagesId = add(null), f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'), f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const imIds = images.map((im) => add({ head: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>`, bin: im.bytes }));
    const xo = images.length ? `/XObject << ${imIds.map((id, i) => `/Im${i + 1} ${id} 0 R`).join(' ')} >>` : '';
    const pageIds = pages.map((o, i) => {
      o.push(`BT /F1 7 Tf 0.5 0.5 0.5 rg ${M} 16 Td ${pdfStr(ctx.title + ' · page ' + (i + 1) + ' of ' + pages.length)} Tj ET`);
      const body = o.join('\n'); const cid = add({ head: `<< /Length ${body.length} >>`, str: body });
      return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> ${xo} >> /Contents ${cid} 0 R >>`);
    });
    objs[cat - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`; objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => id + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`;
    const bin = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
    const parts = [bin('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')]; let off = parts[0].length; const xref = [];
    objs.forEach((o, i) => {
      xref.push(off); let chunk;
      if (typeof o === 'string') chunk = [bin(`${i + 1} 0 obj\n${o}\nendobj\n`)];
      else chunk = [bin(`${i + 1} 0 obj\n${o.head}\nstream\n`), o.bin || bin(o.str), bin('\nendstream\nendobj\n')];
      chunk.forEach((c) => { parts.push(c); off += c.length; });
    });
    parts.push(bin(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${xref.map((x) => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${off}\n%%EOF`));
    return new Blob(parts);
  }
  const blockOf = (c) => {
    const out = [];
    c.parts.forEach((p, i) => {
      const b = { title: out.length ? '' : c.title, notes: out.length ? [] : c.notes };
      if (p.table) out.push({ ...b, head: p.table.head, rows: p.table.rows, pct: p.table.pct });
      else if (p.para) out.push({ ...b, lines: [p.para] });
      else if (p.plain) out.push({ ...b, lines: p.plain });
      else if (p.kpis) out.push({ ...b, head: ['Measure', 'Value', 'Status', 'Detail'], rows: p.kpis.map((k) => [k.label, k.value, k.vs, k.sub]), pct: [false, false, false, false] });
    });
    if (!out.length) out.push({ title: c.title, notes: c.notes });
    return out;
  };
  const pdfCard = (c) => ({ title: c.title, notes: c.notes, parts: c.parts.filter((p) => !p.kpis).map((p) => (p.bars ? { bars: p.bars } : p)) });
  async function save(name, blob, btn) {
    if (!DL) return;
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    try { await DL.save({ filename: name, data: blob }); }
    catch (e) { if (e && e.code && !['declined', 'rate_limited'].includes(e.code)) console.warn('Export not saved:', e.code); }
    finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
  }
  function cardDoc(card) {
    const c = collectCard(card); const page = card.closest('.rm-page'); const isCalc = !!(page && page.id === 'pg-calc'); if (isCalc) c.notes = [];
    const ph = page && page.querySelector('h2');
    const ctx = isCalc ? calcCtx(c.title) : context((ph ? ph.textContent.trim().replace(/\.$/, '') + ' — ' : '') + c.title);
    return { one: true, ctx, ans: [], kp: [], cards: [c], base: baseName(isCalc ? 'Offer calculator - ' + c.title : c.title, ctx.per) };
  }
  function pageDoc(page) {
    const h2 = page.querySelector('h2'); const title = h2 ? h2.textContent.trim().replace(/\.$/, '') : 'Overview';
    const ctx = page.id === 'pg-calc' ? { ...calcCtx('Offer'), title: 'Offer calculator — candidate offer' } : context(title);
    const ans = [...page.querySelectorAll('[data-draw="ans"]')].filter(visible).filter((e) => !e.closest('.rm-card')).map(partOf).filter(Boolean);
    const kp = [...page.querySelectorAll('[data-draw]')].filter(visible).filter((e) => !e.closest('.rm-card') && e._xp && e._xp.kind === 'kpis').map(partOf).filter(Boolean).flatMap((p) => p.kpis);
    const cards = [...page.querySelectorAll('.rm-card')].filter(visible).filter((c) => !c.hasAttribute('data-xskip')).map(collectCard).map((c) => (page.id === 'pg-calc' ? { ...c, notes: [] } : c)).filter((c) => c.parts.length);
    return { one: false, ctx, ans, kp, cards, base: baseName(page.id === 'pg-calc' ? 'Offer calculator - Offer' : title, ctx.per) };
  }
  const EXT = { xlsx: '.xlsx', pdf: '.pdf', docx: '.docx', pptx: '.pptx', png: '.png', csv: '.csv' };
  async function exportDoc(d, kind, btn) {
    if (kind === 'xlsx') {
      const sheets = [];
      if (d.ans.length || d.kp.length) sheets.push({ name: 'Summary', ctx: d.ctx, blocks: [...d.ans.map((a) => ({ title: 'Answer', lines: [a.para] })), ...(d.kp.length ? [{ title: 'Scorecards', head: ['Measure', 'Value', 'Status', 'Detail'], rows: d.kp.map((k) => [k.label, k.value, k.vs, k.sub]), pct: [false, false, false, false] }] : [])] });
      d.cards.forEach((c) => sheets.push({ name: c.title, ctx: d.ctx, blocks: blockOf(c) }));
      if (sheets.length) await save(fname(d.base, '.xlsx'), xlsx(sheets), btn);
      return;
    }
    if (kind === 'pdf') { await save(fname(d.base, '.pdf'), await pdf({ ...d.ctx, para: d.ans.map((a) => a.para) }, d.kp, d.cards.map(pdfCard)), btn); return; }
    const F = RM._fmt && RM._fmt[kind]; if (!F) return;
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    let blob = null; try { blob = await F(d); } catch (e) { console.warn('Export failed:', kind, e); }
    if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
    if (blob) await save(fname(d.base, EXT[kind]), blob, btn);
  }
  const exportCard = (card, kind, btn) => exportDoc(cardDoc(card), kind, btn);
  function drillDoc(dr) {
    const p = partOf(dr); const T = dr._xp && dr._xp.x; const title = (T && T.title) || 'People';
    const notes = [...dr.querySelectorAll('.rm-note, .rm-split')].map((n) => n.textContent.trim()).filter(Boolean);
    const ctx = context('Candidates — ' + title);
    return { one: true, ctx, ans: [], kp: [], cards: [{ title, notes, parts: p ? [p] : [] }], base: baseName('Candidates - ' + title, ctx.per) };
  }
  const exportPage = (page, kind, btn) => exportDoc(pageDoc(page), kind, btn);
  RM._x = { blockOf, collectCard, partOf, zip, xesc, colName, fmtNum, KL };
  RM._save = (name, blob, btn) => save(name, blob, btn);
  RM.exportCard = exportCard; RM.exportPage = exportPage; RM.xlsx = (s) => xlsx(s); RM.pdf = (a, b, c) => pdf(a, b, c);
  const closeMenus = (keep) => document.querySelectorAll('.rm-xpmenu').forEach((m) => { if (m !== keep && !m.hidden) { m.hidden = true; const t = m.parentElement && m.parentElement.querySelector('[data-xpm]'); if (t) t.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-xpm]');
    if (t && t.closest('#dash-root')) { ev.stopPropagation(); const m = t.parentElement.querySelector('.rm-xpmenu'); if (!m) return; closeMenus(m); m.hidden = !m.hidden; t.setAttribute('aria-expanded', String(!m.hidden)); return; }
    const b = ev.target.closest('[data-xp]');
    if (!b || !b.closest('#dash-root')) { closeMenus(); return; }
    ev.stopPropagation(); closeMenus();
    if (b.dataset.xpage) { const pg = b.closest('.rm-page'); if (pg) exportPage(pg, b.dataset.xp, b); }
    else { const dr = b.closest('[data-draw="drill"]'); if (dr) { if (dr._xp) exportDoc(drillDoc(dr), b.dataset.xp, b); return; } const card = b.closest('.rm-card'); if (card) exportCard(card, b.dataset.xp, b); }
  }, true);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeMenus(); });
  if (window.claude && window.claude.use) window.claude.use('downloads').then((d) => { DL = d; RM.dlOK = !!d; if (d) document.querySelectorAll('.rm-xp').forEach((x) => { x.hidden = false; }); }).catch(() => {});
})();
