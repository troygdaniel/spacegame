// ---------- ENEMIES GO DOWN IN STAGES (Troy, 28 Dec 2026: look mock 32 of round three) ----------
// Before: an enemy fighter that was shot down spun for a second, popping, and went up (src/campwreckstage.js, src/camppunchdraw.js), and left grey triangles or its cut picture.
// Now the kill is the mock's three beats, 1.7 s long, so there is a moment to see that it was yours:
//   1  ITS ENGINE BLOWS at the shot that killed it: a small blast at its stern;
//   2  IT SPINS AWAY BURNING: a fire that flickers on the hull, an engine that coughs on and off, a trail of dark smoke laid where it went (each puff lit red from inside for its first
//      moments), and it sheds two plates of its paint twice on the way;
//   3  IT GOES UP: the big blast (the game's own, as before), and eight plates in the raiders' paint are thrown from it (src/wreckplates.js).
// Every enemy fighter shot down, by him or by the wing (not the big ships: the mothership, a carrier, a tower keep their own deaths).
// DRAW ONLY: the ship is dead in the sim at the tick it always was (the 'boom' event, the score, the goal, Tab and the guns' own choice are all at that tick). What spins away is the
// picture the punch look already keeps of the dead ship: it cannot be hit, picked or run into, and no rule reads it. This file changes ONE number of that picture, how long it breaks
// before it goes up (stagedKillMs, asked by src/campwreckstage.js's campWreckBreakMs: 1.7 s for its 1 s), and draws the fire, the smoke and the engine over it. The blast's sound and his
// kill's notes wait for the blast, as they already did.
// It rides the punch look and the 'pirates come apart' look (CAMP.flags.punch, CAMP.flags.wreck): with either off, or with reduced motion, a kill is not staged and this file draws nothing
// (the plates are still thrown, at once). The plain blend only (no ADD on the world camera's layer); nothing is made per frame: the smoke is a ring of records, the oldest used again.
// Switch: CAMP.flags.stagedkill (src/feat_stagedkill.js; under 'cinema'), ?stagedkill=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
//   stagedKillMs()                     ms from the death to the blast while this look is on (0: off, the older look's own second)
//   stagedKillShed(k, age)             PURE: how many times a kill has shed plates by an age in ms (0 to 2)
//   stagedKillPuffAt(age, out)         PURE: a puff of the smoke trail at an age in s: { r, a, fire (0 to 1: lit from inside) } in the mock's px, or null when it is over
//   stagedKillEngine(now)              PURE: the share of its engine's light that shows now (it coughs: nearly full, or nearly out)
const STAGEDKILL = {
  ms: 1700,                                  // from the death to the blast (the mock's 1.0 s to 2.7 s)
  blow: { z: 0.36, back: 0.4, ms: 320, r: [10, 26], a: 0.9 }, // the engine blows: the mock's small blast (0.36 of a sampler blast), this share of the hull's length behind its middle; where the cinematic blasts are off, a flash of this life and size
  shed: [0.265, 0.62], shedN: 2, shedV: 0.6, // it sheds two plates at 0.45 s and 1.05 s of the 1.7 (as shares), at 0.6 of a blast's speed
  smoke: { every: 40, life: 2.2, r: [6, 15], grow: 1.2, a: 0.8, pow: 1.1, rgb: [34, 31, 33], spread: [12, 16], rise: 6, fire: 0.6, cap: 150 }, // the trail: a puff every 40 ms where the wreck is, 2.2 s long, 6 px growing to 21, dark; it drifts apart; lit from inside for its first 0.6 s
  fire: { red: [230, 84, 40], hot: [255, 196, 120], r: [15, 7], a: [0.85, 0.95], hz: 37, puff: [0.9, 0.45, 0.8, 1] }, // the fire on the hull (the cinematic palette's fireRed and fireHot): radii, strengths, its flicker; in a puff: the radii as shares of the puff's, the strengths
  engine: { hz: 14, on: 0.55, a: [0.9, 0.08], r: 9, back: 0.46, rgb: [255, 170, 110] }, // its engine coughs: 14 times a second it is nearly full or nearly out; the light at its stern
  lights: 190                                // the most lights at once (the fire on the hulls and in the smoke)
};
const STAGEDKILL_M = {}, STAGEDKILL_O = {}, STAGEDKILL_P = {};
function stagedKillOnNow() { return typeof hurtKitSwitch === 'function' ? hurtKitSwitch(STAGEDKILL_M, 'stagedkill') : typeof campFeatureOn === 'function' && campFeatureOn('stagedkill'); }
const stagedKillMs = () => (stagedKillOnNow() && typeof campJuiceOn === 'function' && campJuiceOn('stagedkill') ? STAGEDKILL.ms : 0);
function stagedKillShed(k, age) { const S = STAGEDKILL.shed; let n = 0; for (let i = 0; i < S.length; i++) if (k && k.ms > 0 && age >= k.ms * S[i]) n++; return n; }
function stagedKillPuffAt(age, out) {
  const S = STAGEDKILL.smoke; if (!(age >= 0) || age >= S.life) return null;
  const o = out || {}, q = Math.min(1, age / S.grow), e = q * q * (3 - 2 * q);
  o.r = S.r[0] + S.r[1] * e; o.a = S.a * Math.pow(1 - age / S.life, S.pow); o.fire = age < S.fire ? 1 - age / S.fire : 0; return o;
}
const stagedKillEngine = now => { const E = STAGEDKILL.engine; return wreckPlatesHash(Math.floor(now / 1000 * E.hz)) > E.on ? E.a[0] : E.a[1]; };
if (typeof campJuicePart === 'function' && typeof wreckPlatesPool === 'function') campJuicePart({
  id: 'stagedkill', flag: 'stagedkill',
  reset(s) {
    const K = STAGEDKILL, puffs = []; for (let i = 0; i < K.smoke.cap; i++) puffs.push({ t0: -1e9, x: 0, y: 0, sd: 0, u: 1 });
    s.juice.stagedkill = { on: false, puffs, pi: 0, n: 0, blows: [{ t0: -1e9, x: 0, y: 0, u: 1 }, { t0: -1e9, x: 0, y: 0, u: 1 }, { t0: -1e9, x: 0, y: 0, u: 1 }, { t0: -1e9, x: 0, y: 0, u: 1 }], bi: 0, smoke: wreckPlatesPool(s, 'staged-smoke', K.smoke.cap), lights: wreckPlatesPool(s, 'staged-lights', K.lights), count: { dying: 0, puffs: 0, lights: 0, blown: 0, shed: 0 } };
  },
  frame(s, dt, me) {
    const Q = s.juice.stagedkill, PL = s.juice.plates, K = STAGEDKILL; if (!Q) return;
    Q.on = stagedKillOnNow() && Q.smoke.live && !!PL && PL.on === true;
    if (!Q.on) { for (let i = 0; i < Q.puffs.length; i++) Q.puffs[i].t0 = -1e9; wreckPlatesHide(Q.smoke); wreckPlatesHide(Q.lights); Q.count.dying = 0; Q.count.puffs = 0; Q.count.lights = 0; return; }
    const now = wreckPlatesClock(s), F = WRECKPLATES_D.F, D = WRECKPLATES.depth, N = Q.count, o = STAGEDKILL_O, H = wreckPlatesHash, I = wreckPlatesInt, red = I(K.fire.red), hot = I(K.fire.hot), SM = K.smoke;
    const cam = s.cameras && s.cameras.main, V = cam && cam.worldView, inView = (x, y, m) => !V || !(V.width > 0) || (x > V.x - m && x < V.x + V.width + m && y > V.y - m && y < V.y + V.height + m);
    const light = (tint, x, y, r, a, depth) => { if (wreckPlatesPut(Q.lights, F.soft, tint, x, y, r, r, a, 0, depth)) N.lights++; };
    N.dying = 0; N.puffs = 0; N.lights = 0;
    // each kill that is breaking: its engine blows (once), it sheds plates (twice), it leaves a puff of its trail, and it burns
    for (let i = 0; i < PL.kills.length; i++) {
      const k = PL.kills[i]; if (k.t0 < 0 || !(k.ms > 0)) continue;
      const age = now - k.t0; if (age < 0 || age >= k.ms) continue;
      const p = wreckPlatesKillAt(k, age, o), x = p.x, y = p.y, u = k.len / WRECKPLATES.ref, rot = k.rot0 + (typeof campWreckSpinAt === 'function' ? campWreckSpinAt(age, k.pseed) : 0), c = Math.cos(rot), n = Math.sin(rot);
      N.dying++;
      if (!k.blown) { // 1: its engine blows
        k.blown = true; N.blown++; const B = K.blow, bx = x - c * k.len * B.back, by = y - n * k.len * B.back, CQ = s.juice.cinefx;
        if (typeof cineFxOn === 'function' && cineFxOn(s) && typeof cineFxBoom === 'function' && CQ) cineFxBoom(s, CQ, bx, by, 0, 0, B.z, false); /* the cinematic look's own small blast (src/cinefxdraw.js) */
        else { const b = Q.blows[Q.bi]; Q.bi = (Q.bi + 1) % Q.blows.length; b.t0 = now; b.x = bx; b.y = by; b.u = u; }
      }
      while (k.shed < stagedKillShed(k, age)) { wreckPlatesThrow(s, x, y, K.shedN, k.seed * 5 + 2 + k.shed, K.shedV, u); k.shed++; N.shed++; } // 2: it sheds plates on the way
      if (now - (k.puffAt === undefined || k.puffAt > now ? -1e9 : k.puffAt) >= SM.every) { k.puffAt = now; const q = Q.puffs[Q.pi]; Q.pi = (Q.pi + 1) % Q.puffs.length; q.t0 = now; q.x = x; q.y = y; q.sd = ++Q.n; q.u = u; }
      if (!inView(x, y, 80)) continue;
      const fl = 0.7 + 0.3 * Math.sin(now / 1000 * K.fire.hz), E = K.engine;
      light(red, x, y, K.fire.r[0] * u * fl, K.fire.a[0], D.fire); light(hot, x, y, K.fire.r[1] * u * fl, K.fire.a[1], D.fire);
      light(I(E.rgb), x - c * k.len * E.back, y - n * k.len * E.back, E.r * u, stagedKillEngine(now), D.fire);
    }
    // the trail: dark smoke where the wreck was, lit red from inside at first (it stays after the blast, and thins)
    for (let i = 0; i < Q.puffs.length; i++) {
      const q = Q.puffs[i]; if (q.t0 < 0) continue;
      const a = (now - q.t0) / 1000, P = stagedKillPuffAt(a, STAGEDKILL_P); if (!P) { q.t0 = -1e9; continue; }
      const x = q.x + (H(q.sd * 1.3) - 0.5) * SM.spread[0] * a * q.u, y = q.y + ((H(q.sd * 2.1) - 0.5) * SM.spread[1] - SM.rise) * a * q.u, r = P.r * q.u; if (!inView(x, y, r + 20)) continue;
      if (wreckPlatesPut(Q.smoke, F.smoke, I(SM.rgb), x, y, r, r, P.a, 0, D.smoke)) N.puffs++;
      if (P.fire > 0) { const f = K.fire.puff; light(red, x, y, r * f[0], f[2] * P.fire, D.smoke + 0.01); light(hot, x, y, r * f[1], f[3] * P.fire, D.smoke + 0.02); }
    }
    for (let i = 0; i < Q.blows.length; i++) { const b = Q.blows[i], t = now - b.t0, B = K.blow; if (!(t >= 0) || t >= B.ms) continue; const q = t / B.ms; light(hot, b.x, b.y, (B.r[0] + (B.r[1] - B.r[0]) * q) * b.u, B.a * (1 - q) * (1 - q), D.fire); }
    wreckPlatesEnd(Q.smoke); wreckPlatesEnd(Q.lights);
  },
  idle(s) { const Q = s.juice && s.juice.stagedkill; if (!Q) return; Q.on = false; for (let i = 0; i < Q.puffs.length; i++) Q.puffs[i].t0 = -1e9; wreckPlatesHide(Q.smoke); wreckPlatesHide(Q.lights); Q.count.dying = 0; Q.count.puffs = 0; Q.count.lights = 0; }
});
