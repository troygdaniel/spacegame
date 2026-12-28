// ---------- YOUR SHIP WEARS THE DAMAGE (Troy, 28 Dec 2026: look mock 16, "love 15, 16"): the fighter he flies shows its hull on itself ----------
// Before: his fighter looked the same at a full hull and at a fifth of it, but for a thin grey smoke under 60 percent and the painter's darker plates.
// Now, as HIS fighter's hull drops (the share of its whole that is left):
//   from the first hit    scorch marks gather on the hull: six by the time it is nearly gone, always the same six places
//   under 85 percent      a smoke trail, which thickens and darkens the less hull is left
//   under 70 percent      a broken red light on his back flickers
//   under 60 percent      the wound on his left side spits sparks, every fifth of a second to two thirds of one
//   under 50 percent      the engine coughs: its flame drops for a sixth of a second with a puff of black smoke, more often the less hull is left
//   under 30 percent      a small fire burns at the wound on his right side
// The mock is the measure: every size below is the mock's own, in the mock's pixels, scaled by his hull's length over the mock's (110 px); a place on the hull is a share of its length.
// One of the feel pieces (src/campjuice.js). It draws with src/hurtkit.js (its own pools) and on the pieces' shared Graphics.
// THE PICTURE ONLY: his hull, place, heading and speed and the battle's clock are read; nothing is written and no random number of the sim or the page is read (what flickers is counted from
// the clock). His guns, his speed and his hull are what they were: the cough is the flame's picture, not the engine's thrust.
// With reduced motion: the scorch, a steady light and a steady fire; no smoke, no sparks, no cough.
// Switch: CAMP.flags.wearhull (src/feat_wearhull.js; under 'cinema'), ?wearhull=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
// THE HOOKS in other files (each one line; each is "not me" with the switch off):
//   src/campjuicehurt.js, src/campjuicesmoke.js   wearHullOwns(s, u): his fighter's own grey puffs are left out (one smoke trail, not three)
//   src/cineships.js                             asks hurtKitFlame (src/hurtkit.js) for each ship's flame; wearHullCough answers for his fighter: 1, or a fifth while the engine coughs
//   wearHullOwns(s, u)                 is this ship's hurt this piece's picture now (the fighter he flies, the piece on)
//   wearHullWounds(frac)               PURE: how many scorch marks a hull at that share wears (0 to 6)
//   wearHullStage(frac, out)           PURE: { smoke, light, sparks, cough, fire } for a hull at that share
//   wearHullSmokeAt(k, age, out)       PURE: a puff of the trail left at damage k (0 whole, 1 gone) at an age in s: { r (mock px), a, rgb }, or null when it is over
//   wearHullCoughs(frac, ms)           PURE: is the engine coughing at that clock (the same answer for the same sixth of a second)
//   wearHullLightOn(ms)                PURE: is the broken light lit at that clock
//   wearHullSparkGap(ms)               PURE: s between two spits of sparks at that clock
//   wearHullFire(ms)                   PURE: the fire's size now, 0.4 to 1
const WEARHULL = {
  ref: 110,                                  // the mock's fighter is 110 px long
  wounds: [[0.16, 0.13, 10, 0.4], [-0.1, -0.2, 12, 1.2], [0.02, 0.05, 9, 2.1], [-0.22, 0.18, 11, 0.7], [0.24, -0.08, 8, 2.8], [-0.04, -0.06, 13, 1.9]], // each scorch: along and across the hull (shares of its length), its radius (px), its turn
  woundK: 1.1,                               // the marks come a little faster than the hull goes: all six are there with a tenth of it left
  squash: 0.62,                              // a scorch is this flat (as src/readhits.js's)
  smoke: { under: 0.85, every: 33, ms: 2400, at: [-0.22, 0.1], r: [6, 26], grow: 26, a: [0.18, 0.4], rgb: [[80, 76, 72], [50, 48, 44]], drift: [-10, 6], carry: 0.6, cap: 80 }, // the trail: a puff every 33 ms from the wound on his right; its radius (6, and 26 more by damage) and its growth (px/s); its strength; its grey, and how much darker by damage; its drift; the share of his speed it keeps
  light: { under: 0.7, at: [0.05, -0.17], hz: 14, lit: 0.45, r: [6, 2], a: [1, 0.3], color: [255, 80, 80] }, // the broken light: 14 times a second it is lit (more often than not) or nearly out
  sparks: { under: 0.6, at: [-0.1, -0.2], turn: Math.PI * 0.75, n: 7, speed: 240, spread: 2.2, gap: [0.18, 0.5], hz: 5, cap: 6 }, // the wound spits: 7 sparks thrown back and to his left
  cough: { under: 0.5, hz: 6, k: 0.9, flame: 0.2, at: [-0.55, 0], r: 14, a: 0.5, rgb: [30, 28, 26] }, // the engine coughs: asked 6 times a second, likelier the less hull (0.9 for each share under a half); the flame is no more than `flame` of itself while it coughs; the black puff at the nozzle
  fire: { under: 0.3, at: [-0.22, 0.18], back: 10, r: [18, 7], a: 0.9, color: [255, 140, 50], glow: 26, glowA: 0.3, glowColor: [255, 120, 40], hz: [23, 11] }, // the small fire: a flame laid back along his heading and a soft light round it
  cap: { hull: 8, lights: 16 }
};
const WEARHULL_M = {}, WEARHULL_O = { r: 0, a: 0, rgb: [0, 0, 0], smoke: false, light: false, sparks: false, cough: false, fire: false, x: 0, y: 0, tx: 0, ty: 0, f: 0 };
const wearHullWounds = frac => { const f = +frac; if (!(f >= 0) || f >= 1) return 0; return Math.min(WEARHULL.wounds.length, Math.floor((1 - f) * WEARHULL.wounds.length * WEARHULL.woundK)); };
function wearHullStage(frac, out) { const K = WEARHULL, f = +frac, o = out || {}, ok = f > 0 && f < 1; o.smoke = ok && f < K.smoke.under; o.light = ok && f < K.light.under; o.sparks = ok && f < K.sparks.under; o.cough = ok && f < K.cough.under; o.fire = ok && f < K.fire.under; return o; }
function wearHullSmokeAt(k, age, out) {
  const K = WEARHULL.smoke, life = K.ms / 1000; if (!(age >= 0) || age >= life) return null;
  const d = k < 0 ? 0 : k > 1 ? 1 : +k || 0, o = out || {}; o.r = K.r[0] + K.r[1] * d + age * K.grow; o.a = (K.a[0] + K.a[1] * d) * (1 - age / life);
  o.rgb = o.rgb || [0, 0, 0]; for (let i = 0; i < 3; i++) o.rgb[i] = Math.round(K.rgb[0][i] - K.rgb[1][i] * d);
  return o;
}
const wearHullCoughs = (frac, ms) => { const K = WEARHULL.cough, f = +frac; return f > 0 && f < K.under && hurtKitHash(Math.floor((+ms || 0) / 1000 * K.hz)) < (K.under - f) * K.k; };
const wearHullLightOn = ms => hurtKitHash(Math.floor((+ms || 0) / 1000 * WEARHULL.light.hz)) > WEARHULL.light.lit;
const wearHullSparkGap = ms => WEARHULL.sparks.gap[0] + hurtKitHash(Math.floor((+ms || 0) / 1000 * WEARHULL.sparks.hz)) * WEARHULL.sparks.gap[1];
const wearHullFire = ms => { const t = (+ms || 0) / 1000, H = WEARHULL.fire.hz; return 0.7 + 0.3 * Math.sin(t * H[0]) * Math.sin(t * H[1]); };
const wearHullOwns = (s, u) => { const Q = s && s.juice && s.juice.wearhull; return !!Q && Q.on === true && !!u && Q.id !== '' && Q.id === u.id; };
function wearHullCough(scene, u) { // for src/hurtkit.js hurtKitFlame: the share of his flame that is left this frame
  const Q = scene && scene.juice && scene.juice.wearhull; if (!Q || Q.on !== true || !u || Q.id !== u.id || !Q.coughing) return 1;
  return WEARHULL.cough.flame;
}
if (typeof HURTKIT === 'object' && HURTKIT.flames.indexOf(wearHullCough) < 0) HURTKIT.flames.push(wearHullCough);
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'wearhull', flag: 'wearhull',
  reset(s) {
    const K = WEARHULL, bursts = []; for (let i = 0; i < K.sparks.cap; i++) bursts.push({ t0: -1e9, x: 0, y: 0, vx: 0, vy: 0, a: 0, seed: 0 });
    const Q = s.juice.wearhull = { on: false, id: '', coughing: false, puffs: [], lastPuff: -1e9, bursts, bi: 0, lastSpark: -1e9, seed: 0, hull: hurtKitPool(s, 'wearhull-hull', K.cap.hull), smoke: hurtKitPool(s, 'wearhull-smoke', K.smoke.cap + 2), lights: hurtKitPool(s, 'wearhull-lights', K.cap.lights), count: { wounds: 0, puffs: 0, light: 0, sparks: 0, cough: 0, fire: 0 } };
    Q.on = Q.hull.live && hurtKitSwitch(WEARHULL_M, 'wearhull');
  },
  frame(s, dt, me, g) {
    const Q = s.juice.wearhull, C = s.camp, K = WEARHULL; if (!Q) return;
    Q.on = Q.hull.live && hurtKitSwitch(WEARHULL_M, 'wearhull');
    const N = Q.count; N.wounds = 0; N.puffs = 0; N.light = 0; N.sparks = 0; N.cough = 0; N.fire = 0; Q.coughing = false;
    const sp = Q.on && me && me.hp > 0 && me.maxHp > 0 && s.mode === 'play' && !s.mp ? hurtKitSp(s, me) : null;
    if (!sp) { Q.id = Q.on && me && me.hp > 0 ? me.id : ''; Q.puffs.length = 0; hurtKitHide(Q.hull); hurtKitHide(Q.smoke); hurtKitHide(Q.lights); return; }
    if (Q.id !== me.id) { Q.id = me.id; Q.puffs.length = 0; Q.lastPuff = -1e9; Q.lastSpark = C.t; for (let i = 0; i < Q.bursts.length; i++) Q.bursts[i].t0 = -1e9; }
    const now = C.t, still = campJuiceStill(), F = HURTKIT.F, D = HURTKIT.depth, W = 0xffffff, o = WEARHULL_O, frac = me.hp / me.maxHp, st = wearHullStage(frac, o);
    const smoke = st.smoke, light = st.light, sparks = st.sparks, cough = st.cough, fire = st.fire;
    const len = hurtKitLen(s, me), u = len / K.ref, x = sp.x, y = sp.y, rot = typeof sp.rotation === 'number' ? sp.rotation : me.rot || 0, c = Math.cos(rot), n = Math.sin(rot), base = sp.depth || 4;
    const at = (p, out) => { out[0] = x + (p[0] * c - p[1] * n) * len; out[1] = y + (p[0] * n + p[1] * c) * len; return out; }, P = Q.pt || (Q.pt = [0, 0]);
    // the smoke trail, under his picture: it thickens and darkens with the damage
    if (smoke && !still && (now - Q.lastPuff >= K.smoke.every || now < Q.lastPuff)) { Q.lastPuff = now; at(K.smoke.at, P); if (Q.puffs.length >= K.smoke.cap) Q.puffs.shift(); Q.puffs.push({ x: P[0], y: P[1], vx: (me.vx || 0) * K.smoke.carry + K.smoke.drift[0] * u, vy: (me.vy || 0) * K.smoke.carry + K.smoke.drift[1] * u, t0: now, k: 1 - frac }); }
    for (let i = Q.puffs.length - 1; i >= 0; i--) { const p = Q.puffs[i], age = (now - p.t0) / 1000, A = still ? null : wearHullSmokeAt(p.k, age, o); if (!A) { Q.puffs.splice(i, 1); continue; } if (hurtKitPut(Q.smoke, F.soft, hurtKitInt(A.rgb), p.x + p.vx * age, p.y + p.vy * age, A.r * u, A.r * u, A.a, 0, false, base + D.under)) N.puffs++; }
    // the engine coughs: a black puff at the nozzle (the flame drops in src/cineships.js, which asks wearHullCough)
    if (cough && !still && wearHullCoughs(frac, now)) { Q.coughing = true; N.cough = 1; at(K.cough.at, P); hurtKitPut(Q.smoke, F.soft, hurtKitInt(K.cough.rgb), P[0], P[1], K.cough.r * u, K.cough.r * u, K.cough.a, 0, false, base + D.under); }
    // the scorch marks
    const nw = wearHullWounds(frac);
    for (let i = 0; i < nw; i++) { const w = K.wounds[i]; at(w, P); if (hurtKitPut(Q.hull, F.scorch, W, P[0], P[1], w[2] * u, w[2] * u * K.squash, 1, rot + w[3], false, base + D.over)) N.wounds++; }
    // the broken light
    if (light) { const on = still || wearHullLightOn(now), L = K.light; at(L.at, P); hurtKitPut(Q.lights, hurtKitHard(L.color), W, P[0], P[1], L.r[on ? 0 : 1] * u, L.r[on ? 0 : 1] * u, L.a[on ? 0 : 1], 0, true, D.light); N.light = on ? 1 : 0.3; }
    // the wound spits sparks: each spit keeps the speed he had
    if (sparks && !still && now - Q.lastSpark > wearHullSparkGap(now) * 1000) { Q.lastSpark = now; const S = K.sparks, b = Q.bursts[Q.bi]; Q.bi = (Q.bi + 1) % Q.bursts.length; at(S.at, P); b.t0 = now; b.x = P[0]; b.y = P[1]; b.vx = me.vx || 0; b.vy = me.vy || 0; b.a = rot + S.turn; b.seed = ++Q.seed * 13; }
    if (now < Q.lastSpark) Q.lastSpark = now;
    if (g && !still) { const S = K.sparks, SP = HURTKIT.spark, col = hurtKitInt(SP.color); for (let i = 0; i < Q.bursts.length; i++) { const b = Q.bursts[i], age = (now - b.t0) / 1000; if (!(age >= 0) || age > SP.life[0] + SP.life[1]) continue; const bx = b.x + b.vx * age, by = b.y + b.vy * age;
      for (let k = 0; k < S.n; k++) { const q = hurtKitSpark(b.seed, k, b.a, S.speed, S.spread, age, o); if (!q) continue; g.lineStyle(SP.w * u, col, q.f); g.lineBetween(bx + q.x * u, by + q.y * u, bx + q.tx * u, by + q.ty * u); N.sparks++; } } }
    // the small fire
    if (fire) { const R = K.fire, fl = still ? 0.85 : wearHullFire(now); at(R.at, P); hurtKitPut(Q.lights, hurtKitHard(R.color), W, P[0] - c * R.back * u, P[1] - n * R.back * u, R.r[0] * fl * u, R.r[1] * fl * u, R.a, rot, true, D.light); hurtKitPut(Q.lights, F.soft, hurtKitInt(R.glowColor), P[0], P[1], R.glow * u, R.glow * u, R.glowA, 0, true, D.light); N.fire = 1; }
    hurtKitEnd(Q.hull); hurtKitEnd(Q.smoke); hurtKitEnd(Q.lights);
  },
  idle(s) { const Q = s.juice && s.juice.wearhull; if (!Q) return; Q.on = false; Q.id = ''; Q.coughing = false; Q.puffs.length = 0; hurtKitHide(Q.hull); hurtKitHide(Q.smoke); hurtKitHide(Q.lights); }
});
