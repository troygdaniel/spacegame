// ---------- THE TRANSPORT SHOWS ITS HURT (Troy, 28 Dec 2026: look mock 22): the ship he guards wears its hull on itself ----------
// Before: how the transport was doing was a number on the HUD; the ship itself looked whole until it smoked under a third of its hull.
// Now, as a TRANSPORT's hull drops (every freighter on his side; the share of its whole that is left):
//   from the first hits   scorch marks gather on the hull: five by the time it is nearly gone, always the same five places
//   under 80 percent      six orange warning lights along its sides flash, on for 0.4 s and off for 0.4 s
//   under 70 percent      a torn pod on its back vents pale gas, which streams away behind and to its left
//   under 55 percent      it loses an engine: its flame drops to half, and the dead engine sputters a spark of orange now and then
// A hit that gets through to its hull also shows: a short warm flash where it lands, a puff of dark smoke and sparks thrown back along the shot.
// The mock is the measure: every size below is the mock's own, in the mock's pixels, scaled by the hull's length over the mock's (230 px); a place on the hull is a share of its length.
// One of the feel pieces (src/campjuice.js). It draws with src/hurtkit.js (its own pools) and on the pieces' shared Graphics.
// THE PICTURE ONLY: the ship's hull, place, heading and speed, the battle's clock and the sim's 'hit' event are read; nothing is written and no random number of the sim or the page is read.
// Its speed and its engines' thrust are what they were: the lost engine is the flame's picture.
// With reduced motion: the scorch and steady lights; no gas, no sparks, no sputter.
// Switch: CAMP.flags.tphurt (src/feat_tphurt.js; under 'cinema'), ?tphurt=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
// THE HOOKS in other files: src/cineships.js asks hurtKitFlame (src/hurtkit.js) for each ship's flame; this file answers for a transport that has lost an engine.
// src/cinefxdraw.js leaves its plain burst of a hit out for a transport's hull while this is on (tpHurtOwns).
//   tpHurtShip(C, u)                 is this a ship the look is for: a freighter on his side, alive, not docked
//   tpHurtOwns(s, id)                is the picture of a hull hit on this ship this piece's now
//   tpHurtWounds(frac)               PURE: how many scorch marks a hull at that share wears (0 to 5)
//   tpHurtStage(frac, out)           PURE: { warn, gas, engine } for a hull at that share
//   tpHurtWarnOn(ms)                 PURE: are the warning lights lit at that clock
//   tpHurtGasAt(n, age, out)         PURE: the n-th puff of gas at an age in s: { x, y (from the pod, in the hull's own frame, mock px), r, a }, or null when it is over
//   tpHurtSputter(ms)                PURE: does the dead engine spark at that clock
const TPHURT = {
  ref: 230,                                  // the mock's transport is 230 px long
  kinds: ['freighter'],
  ships: 4,                                  // at most this many transports are drawn hurt at once
  wounds: [[0.3, 0.1, 16, 0.3], [-0.05, -0.12, 18, 1.4], [0.12, -0.05, 14, 2.2], [-0.28, 0.08, 17, 0.9], [-0.15, 0.15, 13, 2.6]], // each scorch: along and across the hull (shares of its length), its radius (px), its turn
  woundK: 1.15, squash: 0.62,
  warn: { under: 0.8, hz: 2.5, at: [[0.4, 0.14], [0.4, -0.14], [-0.4, 0.17], [-0.4, -0.17], [0, 0.19], [0, -0.19]], r: 6, glow: 22, glowA: 0.3, color: [255, 150, 40], glowColor: [255, 130, 40] }, // six lights: they change 2.5 times a second (on 0.4 s, off 0.4 s)
  gas: { under: 0.7, every: 33, ms: 1400, at: [-0.05, -0.12], v: [-40, -30, -60, -40], r: [4, 26], a: 0.35, color: [200, 222, 230], carry: 0.6, cap: 44 }, // the vent: a puff every 33 ms from the torn pod; its speed back (40, and up to 30 more) and to the left (60, and up to 40 more), px/s; its radius and growth; its strength; the share of the ship's speed it keeps; puffs a ship has at once
  engine: { under: 0.55, flame: 0.5, at: [-0.5, 0.13], hz: 9, over: 0.75, r: 10, a: 0.8, color: [255, 140, 60] }, // the lost engine: the flame's share that is left; where the dead engine is; its sputter (asked 9 times a second, one in four)
  hit: { ms: 600, r: [2, 30], color: [255, 230, 190], smoke: { r: [6, 30], a: 0.3, rise: 20, color: [60, 56, 52] }, sparks: { n: 10, speed: 300, spread: 2.2 }, at: [40, 26], cap: 8 }, // a hit on its hull: the flash, the puff, the sparks; where it lands (px toward the shot: along, across)
  cap: { hull: 22, smoke: 190, lights: 70 }
};
const TPHURT_M = {}, TPHURT_O = { x: 0, y: 0, r: 0, a: 0, tx: 0, ty: 0, f: 0, warn: false, gas: false, engine: false };
const tpHurtWounds = frac => { const f = +frac; if (!(f >= 0) || f >= 1) return 0; return Math.min(TPHURT.wounds.length, Math.floor((1 - f) * TPHURT.wounds.length * TPHURT.woundK)); };
function tpHurtStage(frac, out) { const K = TPHURT, f = +frac, ok = f > 0 && f < 1, o = out || {}; o.warn = ok && f < K.warn.under; o.gas = ok && f < K.gas.under; o.engine = ok && f < K.engine.under; return o; }
const tpHurtWarnOn = ms => Math.floor((+ms || 0) / 1000 * TPHURT.warn.hz) % 2 === 0;
function tpHurtGasAt(n, age, out) {
  const K = TPHURT.gas, life = K.ms / 1000; if (!(age >= 0) || age >= life) return null;
  const o = out || {}; o.x = (K.v[0] + K.v[1] * hurtKitHash(n)) * age; o.y = (K.v[2] + K.v[3] * hurtKitHash(n * 2)) * age; o.r = K.r[0] + age * K.r[1]; o.a = K.a * (1 - age / life); return o;
}
const tpHurtSputter = ms => hurtKitHash(Math.floor((+ms || 0) / 1000 * TPHURT.engine.hz)) > TPHURT.engine.over;
const tpHurtShip = (C, u) => !!u && u.hp > 0 && u.maxHp > 0 && !u.docked && u.team === 'earth' && TPHURT.kinds.indexOf(u.kind) >= 0;
const tpHurtOwns = (s, id) => { const Q = s && s.juice && s.juice.tphurt, u = Q && Q.on === true && s.camp && s.camp.by ? s.camp.by[id] : null; return !!u && tpHurtShip(s.camp, u); };
function tpHurtFlame(scene, u) { const Q = scene && scene.juice && scene.juice.tphurt; return Q && Q.on === true && tpHurtShip(scene.camp, u) && u.hp / u.maxHp < TPHURT.engine.under ? TPHURT.engine.flame : 1; }
if (typeof HURTKIT === 'object' && HURTKIT.flames.indexOf(tpHurtFlame) < 0) HURTKIT.flames.push(tpHurtFlame);
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'tphurt', flag: 'tphurt',
  reset(s) {
    const K = TPHURT, hits = []; for (let i = 0; i < K.hit.cap; i++) hits.push({ t0: -1e9, id: '', a: 0, ox: 0, oy: 0, x: 0, y: 0, vx: 0, vy: 0, seed: 0 });
    const Q = s.juice.tphurt = { on: false, gas: {}, n: 0, hits, hi: 0, seed: 0, hull: hurtKitPool(s, 'tphurt-hull', K.cap.hull), smoke: hurtKitPool(s, 'tphurt-smoke', K.cap.smoke), lights: hurtKitPool(s, 'tphurt-lights', K.cap.lights), count: { ships: 0, wounds: 0, warn: 0, gas: 0, sputter: 0, hits: 0, sparks: 0 } };
    Q.on = Q.hull.live && hurtKitSwitch(TPHURT_M, 'tphurt');
  },
  event(s, e) {
    const Q = s.juice.tphurt, C = s.camp, K = TPHURT.hit; if (!Q || !Q.on || e.type !== 'hit' || !e.hull || e.tender || typeof e.a !== 'number' || !isFinite(e.a)) return;
    const u = C.by ? C.by[e.id] : null; if (!tpHurtShip(C, u)) return;
    const h = Q.hits[Q.hi], len = hurtKitLen(s, u), k = len / TPHURT.ref; Q.hi = (Q.hi + 1) % Q.hits.length; h.seed = ++Q.seed;
    h.t0 = C.t; h.id = e.id; h.a = e.a; h.ox = Math.cos(e.a) * K.at[0] * (0.5 + hurtKitHash(h.seed * 3)) * k; h.oy = Math.sin(e.a) * K.at[1] * k; h.x = u.x + h.ox; h.y = u.y + h.oy; h.vx = u.vx || 0; h.vy = u.vy || 0;
  },
  frame(s, dt, me, g) {
    const Q = s.juice.tphurt, C = s.camp, K = TPHURT; if (!Q) return;
    Q.on = Q.hull.live && hurtKitSwitch(TPHURT_M, 'tphurt');
    const N = Q.count; N.ships = 0; N.wounds = 0; N.warn = 0; N.gas = 0; N.sputter = 0; N.hits = 0; N.sparks = 0;
    if (!Q.on || s.mode !== 'play' || s.mp) { hurtKitHide(Q.hull); hurtKitHide(Q.smoke); hurtKitHide(Q.lights); return; }
    const now = C.t, still = campJuiceStill(), F = HURTKIT.F, D = HURTKIT.depth, W = 0xffffff, o = TPHURT_O, ships = C.ships || [], P = Q.pt || (Q.pt = [0, 0]);
    for (let i = 0; i < ships.length && N.ships < K.ships; i++) {
      const u = ships[i]; if (!tpHurtShip(C, u)) continue; const sp = hurtKitSp(s, u); if (!sp) continue;
      const frac = u.hp / u.maxHp, st = tpHurtStage(frac, o), warn = st.warn, gas = st.gas, engine = st.engine; N.ships++;
      const len = hurtKitLen(s, u), k = len / K.ref, x = sp.x, y = sp.y, rot = typeof sp.rotation === 'number' ? sp.rotation : u.rot || 0, c = Math.cos(rot), n = Math.sin(rot), base = sp.depth || 4;
      const at = p => { P[0] = x + (p[0] * c - p[1] * n) * len; P[1] = y + (p[0] * n + p[1] * c) * len; };
      // the scorch marks
      const nw = tpHurtWounds(frac); for (let j = 0; j < nw; j++) { const w = K.wounds[j]; at(w); if (hurtKitPut(Q.hull, F.scorch, W, P[0], P[1], w[2] * k, w[2] * k * K.squash, 1, rot + w[3], false, base + D.over)) N.wounds++; }
      // the torn pod vents gas: each puff leaves in the hull's own frame as it was then, and keeps a share of the ship's speed
      let G = Q.gas[u.id]; if (!G) G = Q.gas[u.id] = { list: [], last: -1e9 };
      if (gas && !still && (now - G.last >= K.gas.every || now < G.last)) { G.last = now; at(K.gas.at); if (G.list.length >= K.gas.cap) G.list.shift(); G.list.push({ x: P[0], y: P[1], c, n, vx: (u.vx || 0) * K.gas.carry, vy: (u.vy || 0) * K.gas.carry, t0: now, i: ++Q.n }); }
      for (let j = G.list.length - 1; j >= 0; j--) { const p = G.list[j], age = (now - p.t0) / 1000, A = still ? null : tpHurtGasAt(p.i, age, o); if (!A) { G.list.splice(j, 1); continue; }
        if (hurtKitPut(Q.smoke, F.soft, hurtKitInt(K.gas.color), p.x + p.vx * age + (A.x * p.c - A.y * p.n) * k, p.y + p.vy * age + (A.x * p.n + A.y * p.c) * k, A.r * k, A.r * k, A.a, 0, false, base + D.over + 0.01)) N.gas++; }
      // the warning lights
      if (warn && (still || tpHurtWarnOn(now))) { const L = K.warn; for (let j = 0; j < L.at.length; j++) { at(L.at[j]); hurtKitPut(Q.lights, hurtKitHard(L.color), W, P[0], P[1], L.r * k, L.r * k, 1, 0, true, D.light); hurtKitPut(Q.lights, F.soft, hurtKitInt(L.glowColor), P[0], P[1], L.glow * k, L.glow * k, L.glowA, 0, true, D.light); N.warn++; } }
      // the dead engine sputters
      if (engine && !still && tpHurtSputter(now)) { const E = K.engine; at(E.at); hurtKitPut(Q.lights, hurtKitHard(E.color), W, P[0], P[1], E.r * k, E.r * k, E.a, 0, true, D.light); N.sputter++; }
    }
    for (const id in Q.gas) { const u = C.by ? C.by[id] : null; if (!u || !(u.hp > 0)) delete Q.gas[id]; } // a transport that is gone: its gas goes with it
    // the hits that got through to a transport's hull
    const H = K.hit, SP = HURTKIT.spark, col = hurtKitInt(SP.color);
    for (let i = 0; i < Q.hits.length; i++) {
      const h = Q.hits[i], age = (now - h.t0) / 1000; if (!(age >= 0) || age >= H.ms / 1000) continue;
      const u = C.by ? C.by[h.id] : null, sp = u && u.hp > 0 ? hurtKitSp(s, u) : null, k = (u ? hurtKitLen(s, u) : K.ref) / K.ref, f = 1 - age / (H.ms / 1000), x = sp ? sp.x + h.ox : h.x, y = sp ? sp.y + h.oy : h.y; N.hits++;
      hurtKitPut(Q.lights, hurtKitHard(H.color), W, x, y, (H.r[1] * f + H.r[0]) * k, (H.r[1] * f + H.r[0]) * k, still ? f * 0.6 : f, 0, true, D.light);
      if (still) continue;
      hurtKitPut(Q.smoke, F.soft, hurtKitInt(H.smoke.color), x, y - age * H.smoke.rise * k, (H.smoke.r[0] + age * H.smoke.r[1]) * k, (H.smoke.r[0] + age * H.smoke.r[1]) * k, H.smoke.a * f, 0, false, D.light - 0.01);
      if (g) { const bx = h.x + h.vx * age, by = h.y + h.vy * age; for (let j = 0; j < H.sparks.n; j++) { const q = hurtKitSpark(h.seed * 7, j, h.a, H.sparks.speed, H.sparks.spread, age, o); if (!q) continue; g.lineStyle(SP.w * k, col, q.f); g.lineBetween(bx + q.x * k, by + q.y * k, bx + q.tx * k, by + q.ty * k); N.sparks++; } }
    }
    hurtKitEnd(Q.hull); hurtKitEnd(Q.smoke); hurtKitEnd(Q.lights);
  },
  idle(s) { const Q = s.juice && s.juice.tphurt; if (!Q) return; Q.on = false; hurtKitHide(Q.hull); hurtKitHide(Q.smoke); hurtKitHide(Q.lights); }
});
