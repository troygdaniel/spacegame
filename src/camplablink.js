// ---------- The FLIGHT LAB's LIVE LINK (card space-game-flight-lab, second part; Troy, 4 Dec 2026: "i want u (ORCH/Jane) to also be involved") ----------
// While he flies in the lab, a local server (tools/lab-server.mjs, 127.0.0.1 only) lets the command line (bin/lab) read what is happening and change numbers, spawn, mend, reset, take a picture.
// The page reaches out to the server and only inside the lab: every CAMPLABLINK.pollMs it asks for commands, every CAMPLABLINK.stateMs it posts its state. Nobody can reach the page itself; the server only holds the lines.
// What a command may do is a WHITELIST (CAMPLABLINK.ops): set an N-panel row (clamped and snapped by the row, so no number goes out of its range), spawn, clear, mend, reset, fly, pick, snapshot. Nothing else; an unknown op is refused with the reason.
//   campLabLinkState(C)       what the page posts: the lab's picks, the cruiser, the enemies, the rows that are changed, the last events
//   campLabLinkDo(s, cmd)     one command; returns { ok, msg } (never throws)
//   campLabLinkNote(C, evs)   the scene hands in the events of the frame before it takes them: kills, hits on the cruiser, losses go in the lab's short log
//   campLabLinkTick(s, now)   the scene's, once a frame: the poll and the post (fetch; a failure backs off and is silent)
//   campLabLinkAddr(search)   the port from ?labport=N (default CAMPLABLINK.port)
const CAMPLABLINK = {
  host: '127.0.0.1', port: 8799, pollMs: 500, stateMs: 1000, backoffMs: 5000, logMax: 40,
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
    if (op === 'mark') { return { ok: true, msg: 'marked' }; } // the feel marker (the next landing) takes it from here
    return { ok: false, msg: 'not done' };
  } catch (e) { return { ok: false, msg: 'error ' + String(e && e.message || e).slice(0, 60) }; }
}
function campLabLinkTick(s, now) {
  const C = s && s.camp; if (!C || !C.lab || s.mp || typeof fetch !== 'function') return; const K = CAMPLABLINK;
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
