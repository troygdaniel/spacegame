// ---------- The FLIGHT LAB's LIVE LINK (card space-game-flight-lab, second part; Troy, 4 Dec 2026: "i want u (ORCH/Jane) to also be involved") ----------
// While he flies in the lab, a local server (tools/lab-server.mjs, 127.0.0.1 only) lets the command line (bin/lab) read what is happening and change numbers, spawn, mend, reset, take a picture.
// The page reaches out to the server and only inside the lab: every CAMPLABLINK.pollMs it asks for commands, every CAMPLABLINK.stateMs it posts its state. Nobody can reach the page itself; the server only holds the lines.
// What a command may do is a WHITELIST (CAMPLABLINK.ops): set an N-panel row (clamped and snapped by the row, so no number goes out of its range), spawn, clear, mend, reset, fly, pick, snapshot. Nothing else; an unknown op is refused with the reason.
//   campLabLinkState(C)       what the page posts: the lab's picks, the cruiser, the enemies, the rows that are changed, the last events
//   campLabLinkDo(s, cmd)     one command; returns { ok, msg } (never throws)
//   campLabLinkNote(C, evs)   the scene hands in the events of the frame before it takes them: kills, hits on the cruiser, losses go in the lab's short log
//   campLabLinkTick(s, now)   the scene's, once a frame: the poll and the post (fetch; a failure backs off and is silent)
//   campLabMark(C, text)      THE FEEL MARKER: the moment, written down: the time, what he wrote, the lab's picks, the feel numbers, every N row that is changed, the cruiser, the last events; one line (campLabMarkLine) for the log
//   campLabMarkOpen(s)        F3 in the lab: the moment is taken at once and a one-line box opens; Enter writes it (with the line he typed, or none), Esc drops it
//   campLabLinkAddr(search)   the port from ?labport=N (default CAMPLABLINK.port)
const CAMPLABLINK = {
  host: '127.0.0.1', port: 8801, pollMs: 500, stateMs: 1000, backoffMs: 5000, logMax: 40,
  ops: ['set', 'spawn', 'clear', 'heal', 'reset', 'fly', 'pick', 'snapshot', 'mark'],
  evKinds: ['kill', 'hull', 'lost', 'shield']
};
function campLabLinkAddr(search) { const m = /[?&]labport=(\d{3,5})(?:&|$)/.exec(search || ''); const p = m ? +m[1] : CAMPLABLINK.port; return p >= 1024 && p <= 65535 ? p : CAMPLABLINK.port; }
function campLabLinkState(C) {
  if (!C || !C.lab) return null; const c = C.carrier, L = C.lab, hostile = C.ships.filter(u => u.team === 'alien' && u.hp > 0), by = {};
  hostile.forEach(u => { by[u.kind] = (by[u.kind] || 0) + 1; });
  const tune = {}; if (typeof CAMP_TUNE === 'object') Object.keys(CAMP_TUNE.state.over).forEach(id => { tune[id] = CAMP_TUNE.state.over[id]; });
  const feel = {}; if (typeof CAMPLAB === 'object') Object.keys(CAMPLAB.feel).forEach(k => { feel[k] = CAMPLAB.feel[k]; });
  return {
    t: Math.round(C.t), lab: { kind: L.kind, n: L.n, where: L.where, fly: L.fly, spawned: L.spawned },
    cruiser: c ? { hp: Math.round(c.hp), max: Math.round(c.maxHp || c.hp), shield: Math.round(C.shield || 0), x: Math.round(c.x), y: Math.round(c.y), speed: Math.round(Math.hypot(c.vx || 0, c.vy || 0)) } : null,
    wing: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0).length,
    enemies: hostile.length, byKind: by, tune, feel, events: (L.log || []).slice(-CAMPLABLINK.logMax)
  };
}
function campLabLinkNote(C, evs) {
  if (!C || !C.lab || !evs) return; const L = C.lab; L.log = L.log || []; L.seen = L.seen || new WeakSet();
  evs.forEach(e => { if (!e || L.seen.has(e) || CAMPLABLINK.evKinds.indexOf(e.type) < 0) return; L.seen.add(e); L.log.push({ t: Math.round(C.t), type: e.type, id: e.id || '', kind: e.kind || '', v: typeof e.v === 'number' ? Math.round(e.v) : (typeof e.dmg === 'number' ? Math.round(e.dmg) : 0) }); });
  if (L.log.length > CAMPLABLINK.logMax * 2) L.log.splice(0, L.log.length - CAMPLABLINK.logMax);
}
function campLabLinkDo(s, cmd) {
  try {
    const C = s && s.camp; if (!C || !C.lab) return { ok: false, msg: 'not in the lab' }; if (!cmd || typeof cmd !== 'object') return { ok: false, msg: 'no command' };
    const op = String(cmd.op || ''), L = C.lab; if (CAMPLABLINK.ops.indexOf(op) < 0) return { ok: false, msg: 'unknown op ' + op.slice(0, 20) };
    const num = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    if (op === 'set') {
      const id = String(cmd.id || ''), row = typeof campTuneRow === 'function' ? campTuneRow(id) : null; if (!row) return { ok: false, msg: 'no row ' + id.slice(0, 30) };
      const v = typeof campTuneIsFlag === 'function' && campTuneIsFlag(row) ? (+cmd.value ? 1 : 0) : +cmd.value; if (!isFinite(v)) return { ok: false, msg: 'not a number' };
      const got = campTuneSet(id, v); return got === null || got === undefined ? { ok: false, msg: 'row ' + id + ' cannot be set' } : { ok: true, msg: id + ' = ' + got };
    }
    if (op === 'pick') { if (cmd.kind !== undefined) { if (CAMPLAB.kinds.indexOf(cmd.kind) < 0) return { ok: false, msg: 'no kind ' + String(cmd.kind).slice(0, 20) }; L.kind = cmd.kind; } if (cmd.n !== undefined) L.n = num(cmd.n, 1, CAMPLAB.max, L.n) | 0; if (cmd.where !== undefined) { if (CAMPLAB.wheres.indexOf(cmd.where) < 0) return { ok: false, msg: 'no place ' + String(cmd.where).slice(0, 20) }; L.where = cmd.where; } return { ok: true, msg: L.n + ' ' + L.kind + ' ' + L.where }; }
    if (op === 'spawn') { const k = cmd.kind === undefined ? L.kind : cmd.kind, w = cmd.where === undefined ? L.where : cmd.where; if (CAMPLAB.kinds.indexOf(k) < 0) return { ok: false, msg: 'no kind ' + String(k).slice(0, 20) }; if (CAMPLAB.wheres.indexOf(w) < 0) return { ok: false, msg: 'no place ' + String(w).slice(0, 20) }; const m = campLabSpawn(C, k, cmd.n === undefined ? L.n : num(cmd.n, 1, CAMPLAB.max, L.n) | 0, w); return { ok: m > 0, msg: m + ' ' + k + ' ' + w }; }
    if (op === 'clear') return { ok: true, msg: campLabClear(C) + ' removed' };
    if (op === 'heal') { campLabHeal(C); return { ok: true, msg: 'mended' }; }
    if (op === 'reset') { campLabReset(C); return { ok: true, msg: 'reset' }; }
    if (op === 'fly') { campLabFly(C, cmd.which === 'cruiser' ? 'cruiser' : 'fighter'); return { ok: true, msg: 'flying the ' + L.fly }; }
    if (op === 'snapshot') { s.labSnap = true; return { ok: true, msg: 'picture asked' }; }
    if (op === 'mark') { const m = campLabMark(C, cmd.text); campLabMarkPost(s, m); return { ok: true, msg: 'marked ' + m.n }; }
    return { ok: false, msg: 'not done' };
  } catch (e) { return { ok: false, msg: 'error ' + String(e && e.message || e).slice(0, 60) }; }
}
function campLabLinkTick(s, now) {
  const C = s && s.camp; if (!C || !C.lab || C.school || s.mp || typeof fetch !== 'function') return; const K = CAMPLABLINK;
  const L = s.labLink = s.labLink || { base: 'http://' + K.host + ':' + campLabLinkAddr(typeof location === 'object' && location ? location.search : '') + '/lab/', pollAt: 0, stateAt: 0, busy: false, off: 0 };
  if (now < L.off) return; const fail = () => { L.off = Date.now() + K.backoffMs; L.busy = false; };
  if (!L.busy && now >= L.pollAt) {
    L.pollAt = now + K.pollMs; L.busy = true;
    fetch(L.base + 'cmd').then(r => r.json()).then(j => { L.busy = false; (j.cmds || []).slice(0, 20).forEach(cmd => { const r = campLabLinkDo(s, cmd); L.out = L.out || []; L.out.push({ id: cmd && cmd.cid, ok: r.ok, msg: r.msg }); }); }).catch(fail);
  }
  if (now >= L.stateAt) {
    L.stateAt = now + K.stateMs; const body = { state: campLabLinkState(C), results: (L.out || []).splice(0) };
    fetch(L.base + 'state', { method: 'POST', body: JSON.stringify(body) }).catch(fail);
    if (s.labSnap && s.game && s.game.renderer && typeof s.game.renderer.snapshot === 'function') { s.labSnap = false; s.game.renderer.snapshot(img => { try { fetch(L.base + 'snap', { method: 'POST', body: String(img && img.src || '') }).catch(() => {}); } catch (e) {} }); }
  }
}

function campLabMark(C, text) {
  const st = campLabLinkState(C); if (!st) return null; const L = C.lab; L.marks = L.marks || [];
  const m = { n: L.marks.length + 1, t: st.t, text: String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300), lab: st.lab, feel: st.feel, tune: st.tune, cruiser: st.cruiser, enemies: st.enemies, events: st.events.slice(-8) };
  L.marks.push(m); if (L.marks.length > 200) L.marks.shift(); return m;
}
function campLabMarkLine(m) {
  if (!m) return ''; const kv = o => Object.keys(o).map(k => k + '=' + o[k]).join(' '), ev = m.events.map(e => e.type + (e.kind ? ':' + e.kind : '')).join(',');
  return 'MARK #' + m.n + ' t=' + m.t + 's' + (m.text ? ' "' + m.text + '"' : '') + ' | ' + m.lab.n + ' ' + m.lab.kind + ' ' + m.lab.where + ' flying ' + m.lab.fly + ' | feel ' + kv(m.feel) + ' | changed ' + (kv(m.tune) || 'none') + (m.cruiser ? ' | cruiser ' + m.cruiser.hp + '/' + m.cruiser.max + ' shield ' + m.cruiser.shield : '') + ' | enemies ' + m.enemies + ' | last ' + (ev || 'none');
}
function campLabMarkPost(s, m) { // the line to the server's log when the link is up (the log is outside the repo); the mark is kept in the lab either way
  try { if (!m || typeof fetch !== 'function') return; const base = (s.labLink && s.labLink.base) || 'http://' + CAMPLABLINK.host + ':' + campLabLinkAddr(typeof location === 'object' && location ? location.search : '') + '/lab/'; fetch(base + 'log', { method: 'POST', body: JSON.stringify({ text: campLabMarkLine(m) }) }).catch(() => {}); } catch (e) {}
}
function campLabMarkSave(s, m, text) { const C = s.camp; m.text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300); m.n = C.lab.marks.length + 1; C.lab.marks.push(m); if (C.lab.marks.length > 200) C.lab.marks.shift(); campLabMarkPost(s, m); if (typeof toast === 'function') toast(s, 'Marked #' + m.n, '#ffd37a'); return m; }
function campLabMarkOpen(s) {
  const C = s && s.camp; if (!C || !C.lab) return false; const m = campLabMark(C, ''); if (!m) return false; C.lab.marks.pop(); // the moment is taken now; it is kept only when he presses Enter (campLabMarkSave)
  if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') { campLabMarkSave(s, m, ''); return true; } // no page: written at once
  if (s.labMarkBox) return true; const box = s.labMarkBox = document.createElement('input');
  box.type = 'text'; box.maxLength = 200; box.placeholder = 'how did that feel?  Enter saves, Esc drops'; box.style.cssText = 'position:fixed;left:50%;bottom:44px;transform:translateX(-50%);width:min(520px,80vw);z-index:2147483000;font:14px monospace;padding:6px 10px;background:#0b1620;color:#cfe8f5;border:1px solid #5fa8d3;border-radius:3px';
  const close = () => { try { box.remove(); } catch (e) {} s.labMarkBox = null; };
  box.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { campLabMarkSave(s, m, box.value); close(); } else if (ev.key === 'Escape') close(); });
  document.body.appendChild(box); box.focus(); return true;
}
