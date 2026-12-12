(function () {
  const STATUS = window.RD_STATUS || { files: {}, stamp: '0' };
  const FILES = STATUS.files || {};
  const STAMP = STATUS.stamp || '0';
  const DEF = Object.assign({ c: '', d: '', g: '', p: 'cy', pg: 'brief', r: '', tab: '' }, window.DASH_PARAMS || {});
  const LOOK = window.DASH_LOOK || { light: { charts: [] }, dark: { charts: [] } };
  const store = new Map();
  const drawers = new Map();
  const drawnGen = new WeakMap();
  const made = new WeakMap();
  const dataFns = [];
  let gen = 1, started = false, root = null, lastW = 0;
  let noteT = 0;
  function toast(msg) {
    const n = document.getElementById('demoNote'); if (!n) return;
    n.textContent = msg; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 6500);
  }
  window.demoToast = toast;
  const SKEY = 'rdemo.params.v1';
  let params = Object.assign({}, DEF);
  try { Object.assign(params, JSON.parse(sessionStorage.getItem(SKEY) || '{}')); } catch (e) { }
  try { const h = decodeURIComponent((location.hash || '').slice(1)); if (/^[a-z][a-z0-9-]*$/i.test(h)) params.pg = h; } catch (e) { }
  const saveParams = () => { try { sessionStorage.setItem(SKEY, JSON.stringify(params)); } catch (e) { } };
  function rowsOf(j) {
    const a = Array.isArray(j) ? j : (j && typeof j === 'object' ? (Array.isArray(j.rows) ? j.rows : Array.isArray(j.data) ? j.data : null) : null);
    if (!a) return { data: j, columns: [] };
    const cols = new Set();
    const data = a.map((o) => {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
      const r = {};
      for (const k of Object.keys(o)) { cols.add(k); const v = o[k]; r[k] = v !== null && typeof v === 'object' ? JSON.stringify(v) : v; }
      return r;
    });
    return { data, columns: [...cols] };
  }
  function unpack(v) {
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = unpack(v[i]); return v; }
    if (v && typeof v === 'object') { for (const k of Object.keys(v)) v[k] = unpack(v[k]); return v; }
    if (typeof v === 'string') {
      if (v.startsWith('~L')) return unpack(JSON.parse(v.slice(2).replace(/,z(?=-?\d)/g, ',')));
      if ((v[0] === '[' || v[0] === '{') && v.indexOf('"~L') >= 0) { try { return JSON.stringify(unpack(JSON.parse(v))); } catch (e) { return v; } }
    }
    return v;
  }
  const arrived = new Map();
  window.RD_PUT = (id, j) => { arrived.set(id, j); };
  function load(id) {
    const s = store.get(id);
    if (!(id in FILES)) { s.status = 'missing'; s.message = 'Not part of the demo: ' + id; bump(); return; }
    const el = document.createElement('script');
    el.src = 'data/' + id + '.js?v=' + STAMP; el.async = true;
    el.onload = () => {
      el.remove();
      if (!arrived.has(id)) { s.status = 'error'; s.data = []; s.message = 'The file data/' + id + '.js is damaged'; bump(); return; }
      const j = arrived.get(id); arrived.delete(id);
      try { const { data, columns } = rowsOf(unpack(j)); s.data = data; s.columns = columns; s.status = 'ok'; s.message = ''; }
      catch (e) { s.status = 'error'; s.data = []; s.message = String(e && e.message || e); }
      bump();
    };
    el.onerror = () => { el.remove(); s.status = 'error'; s.data = []; s.message = 'The file data/' + id + '.js did not load'; bump(); };
    document.head.appendChild(el);
  }
  function data(id) {
    let s = store.get(id);
    if (!s) { s = { status: 'loading', data: [], columns: [], message: '' }; store.set(id, s); load(id); }
    return { status: s.status, data: s.data, columns: s.columns, message: s.message, refreshing: false, truncated: false, meta: null };
  }
  const visible = (el) => el.isConnected && !el.closest('[hidden]');
  const nested = (el) => !!(el.parentElement && el.parentElement.closest('[data-draw]'));
  function runOne(el, name, d) {
    try {
      if (typeof d === 'function') d(el);
      else if (d && typeof d === 'object') {
        if (!made.has(el)) { el.replaceChildren(); let m = null; if (d.mount) m = d.mount(el); made.set(el, m === undefined ? null : m); }
        if (d.update) d.update(el, made.get(el));
      }
    } catch (e) {
      console.error('[dash] drawing "' + name + '" failed', e);
      if (d && typeof d === 'object' && d.unmount) { try { d.unmount(el, made.get(el)); } catch (x) { } made.delete(el); }
    }
    drawnGen.set(el, gen);
  }
  function drawPass(onlyName, force) {
    if (!started || !root) return;
    const sel = onlyName ? '[data-draw="' + CSS.escape(onlyName) + '"]' : '[data-draw]';
    root.querySelectorAll(sel).forEach((el) => {
      const name = el.getAttribute('data-draw'); const d = drawers.get(name);
      if (!d || !visible(el) || nested(el)) return;
      if (!force && drawnGen.get(el) === gen) return;
      runOne(el, name, d);
    });
  }
  let passT = 0;
  const schedulePass = () => { if (passT) return; passT = requestAnimationFrame(() => { passT = 0; drawPass(null, false); }); };
  let bumpT = 0;
  function bump() {
    if (bumpT) return;
    bumpT = setTimeout(() => {
      bumpT = 0; gen++;
      dataFns.slice().forEach((f) => { try { f(); } catch (e) { console.error('[dash] onData failed', e); } });
      drawPass(null, false);
    }, 0);
  }
  const dash = {
    data,
    onData(fn) { dataFns.push(fn); if (started) { try { fn(); } catch (e) { console.error('[dash] onData failed', e); } } },
    draw(name, fn) {
      if (fn === undefined) { drawPass(name, true); return; }
      drawers.set(name, fn); if (started) drawPass(name, true);
    },
    params() { return Object.assign({}, params); },
    setParams(o) {
      let ch = false;
      for (const [k, v] of Object.entries(o || {})) {
        if (v === null || v === undefined) { if (k in params && params[k] !== (DEF[k] ?? undefined)) { if (k in DEF) params[k] = DEF[k]; else delete params[k]; ch = true; } }
        else if (params[k] !== v) { params[k] = v; ch = true; }
      }
      if (ch) { saveParams(); bump(); }
    },
    resetParams() { params = Object.assign({}, DEF); saveParams(); bump(); },
    setLink(name) { try { if (/^[a-z][a-z0-9-]*$/i.test(name)) history.replaceState(null, '', '#' + name); } catch (e) { } },
    get colors() { const dark = document.documentElement.getAttribute('data-theme') === 'dark' || (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches); return (dark ? LOOK.dark.charts : LOOK.light.charts) || []; },
    refresh(id) { if (!store.get(id)) data(id); },
    calc() { }, loader() { },
    async reloadManifest() { },
    __start() {
      if (started) return; started = true; root = document.getElementById('dash-root') || document.body;
      dataFns.slice().forEach((f) => { try { f(); } catch (e) { console.error('[dash] onData failed', e); } });
      drawPass(null, true);
      new MutationObserver(schedulePass).observe(root, { attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true });
      try { new ResizeObserver((ents) => { const w = Math.round(ents[0].contentRect.width); if (Math.abs(w - lastW) > 1) { lastW = w; bump(); } }).observe(root); } catch (e) { }
      window.addEventListener('hashchange', () => { const h = (location.hash || '').slice(1); if (/^[a-z][a-z0-9-]*$/i.test(h) && params.pg !== h) dash.setParams({ pg: h, tab: '' }); });
    },
  };
  window.dash = dash;
  const TKEY = 'rdemo.tracker.v1';
  const readNotes = () => { try { return JSON.parse(localStorage.getItem(TKEY) || '{}') || {}; } catch (e) { return {}; } };
  const writeNotes = (o) => { try { localStorage.setItem(TKEY, JSON.stringify(o)); return true; } catch (e) { return false; } };
  const colListeners = new Map();
  const docListeners = new Map();
  const REFRESH = { state: 'ok', last_refresh_at: STATUS.made || '' };
  const snapOf = (path) => {
    const [col, id] = path.split('/'); let v;
    if (path === 'status/refresh') v = REFRESH;
    else if (col === 'tracker') v = readNotes()[id];
    return { id, exists: v !== undefined && v !== null, data: () => (v === undefined ? undefined : JSON.parse(JSON.stringify(v))) };
  };
  const colSnap = (col) => {
    const docs = [];
    if (col === 'tracker') { const o = readNotes(); Object.keys(o).forEach((id) => { const v = o[id]; docs.push({ id, exists: true, data: () => JSON.parse(JSON.stringify(v)) }); }); }
    return { docs, size: docs.length, empty: !docs.length, forEach: (f) => docs.forEach(f) };
  };
  const tell = (path) => {
    const col = path.split('/')[0];
    (docListeners.get(path) || []).forEach((f) => { try { f(snapOf(path)); } catch (e) { } });
    (colListeners.get(col) || []).forEach((f) => { try { f(colSnap(col)); } catch (e) { } });
  };
  const refuse = () => { const e = new Error('not part of the demo'); e.code = 'permission_denied'; return Promise.reject(e); };
  let told = false;
  const docRef = (path) => {
    const [col, id] = path.split('/');
    const save = (fn) => {
      if (col !== 'tracker') return refuse();
      const o = readNotes(); fn(o); if (!writeNotes(o)) { const e = new Error('this browser will not keep notes'); e.code = 'unavailable'; return Promise.reject(e); }
      if (!told) { told = true; toast('Demo: the note is kept in this browser only. In the real dashboard it is shared with everyone who can edit.'); }
      tell(path); return Promise.resolve();
    };
    return {
      id, path,
      get: () => Promise.resolve(snapOf(path)),
      onSnapshot: (ok) => { const a = docListeners.get(path) || []; a.push(ok); docListeners.set(path, a); setTimeout(() => { try { ok(snapOf(path)); } catch (e) { } }, 0); return () => { const b = docListeners.get(path) || []; const i = b.indexOf(ok); if (i >= 0) b.splice(i, 1); }; },
      set: (v) => save((o) => { o[id] = v; }),
      update: (v) => save((o) => { o[id] = Object.assign({}, o[id] || {}, v); }),
      delete: () => save((o) => { delete o[id]; }),
    };
  };
  const db = {
    doc: (path) => docRef(path),
    collection: (col) => ({
      doc: (id) => docRef(col + '/' + id),
      get: () => Promise.resolve(colSnap(col)),
      onSnapshot: (ok) => { const a = colListeners.get(col) || []; a.push(ok); colListeners.set(col, a); setTimeout(() => { try { ok(colSnap(col)); } catch (e) { } }, 0); return () => { const b = colListeners.get(col) || []; const i = b.indexOf(ok); if (i >= 0) b.splice(i, 1); }; },
    }),
  };
  const ME = 'demo-viewer';
  const user = {
    id: () => Promise.resolve(ME),
    canEdit: () => Promise.resolve(true),
    isOwner: () => Promise.resolve(false),
    profiles: (ids) => Promise.resolve(Object.fromEntries((ids || []).map((i) => [i, { name: 'you (this browser)' }]))),
  };
  const downloads = {
    save: ({ filename, data }) => {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = filename || 'export'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast('Demo: the file was made in your browser from the synthetic data.');
      return Promise.resolve({ ok: true });
    },
  };
  const MARK = 'Demo · in the real dashboard an AI assistant reads the figures on the page you have open and answers your question in a few lines, quoting the numbers it used. This answer is canned.';
  const CANNED = {
    'Overview': 'Start with the positions under **Needs a decision**: they are the ones where an offer is waiting for a reply or a seat has had no candidate activity for weeks. Then look at the dial: seats filled against seats approved shows whether hiring is keeping pace.',
    Demand: 'The positions open longest are listed under **Open positions**, oldest first. The fill-rate tab shows how long seats take to fill by department.',
    Sourcing: 'Compare the sources by hires, not by candidates: the source funnel shows how many candidates from each source reach an offer.',
    Pipeline: 'The longest wait is usually between the final interview and approval. **Waiting 14+ days** lists the candidates and what they wait for.',
    Offers: 'Acceptance is offers accepted divided by offers accepted, declined, reneged or revoked. The decline reasons show what to fix first.',
    Team: 'Recruiter load counts open positions and candidates in process for each recruiter; the performance tab compares them over the period.',
    'Candidate View': 'The profile lists every step the candidate has reached, with dates, and the historical hire chance from that step.',
  };
  function stream(text, o) {
    return new Promise((res, rej) => {
      const words = text.split(/(\s+)/); let i = 0, out = '';
      const t = setInterval(() => {
        if (o && o.signal && o.signal.aborted) { clearInterval(t); const e = new Error('stopped'); e.code = 'aborted'; e.text = out; rej(e); return; }
        out += words.slice(i, i + 6).join(''); i += 6;
        if (o && o.onText) { try { o.onText({ text: out }); } catch (e) { } }
        if (i >= words.length) { clearInterval(t); res({ text }); }
      }, 40);
    });
  }
  const sample = async function (msgs, o) {
    const last = String((msgs && msgs.length && msgs[msgs.length - 1].content) || '');
    const pm = /^PAGE: ([^\n(]+)/m.exec(last); const page = pm ? pm[1].trim() : '';
    const body = CANNED[page] || 'This page answers one question; the sentence at the top gives the answer for the filters chosen, and every number can be hovered for its evidence or clicked for the people behind it.';
    return stream('**' + MARK + '**\n\n' + body, o);
  };
  sample.json = async function (prompt) {
    let j = {}; try { j = JSON.parse(prompt); } catch (e) { j = {}; }
    const base = j.o === 'h' ? 95 : j.o === 'l' ? 3 : Math.max(1, Math.min(99, Math.round(Number(j.pr) || 0)));
    await new Promise((r) => setTimeout(r, 600));
    return { score: base, reason: 'Demo · in the real dashboard an AI assistant reads this candidate’s tracker row and gives its own judgement. This answer is canned: it repeats the historical hire chance.' };
  };
  const CAPS = { db, user, downloads, sample };
  window.claude = { use: (name) => Promise.resolve(CAPS[name] || null) };
  window.RMRF = {
    state: '',
    available: () => Promise.resolve(true),
    start() { toast('Demo: in the real dashboard this rebuilds every number from the latest tracker files in your browser, checks them and updates the page for everyone, in about 20 minutes. Nothing is refreshed here.'); },
  };
})();
