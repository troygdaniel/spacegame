// ---------- NEAR MISSES YOU CAN FEEL (Troy, 28 Dec 2026: look mock 31) ----------
// Before: a hostile shot that just missed the fighter he flies made a whoosh and left a thin pale line 30 px long (src/campjuicemiss.js); who was shooting at him was one small flash among many.
// Now, for the fighter he flies:
//   THE SHOTS AT HIM   a hostile shot near him trails a faint pink tail, and the gun of a raider whose shot is coming AT him flashes long and pink as it fires: he sees who is shooting.
//   THE NEAR MISS      a shot that just misses whips past: a bright pale streak 72 px long through the place it passed with a hot pink light along it, three small sparks thrown on along its
//                      way, the side of his hull it passed lit pink for a fifth of a second, and his ship flinches a little away from it.
// WHAT A NEAR MISS IS stays the game's own rule (src/campjuicemiss.js campJuiceMissPass: a hostile shot that was closing on him and passes within 26 px of his hit circle without hitting),
// and its whoosh stays that piece's.
// THE FLINCH IS DRAWN ONLY, AND GENTLE: his PICTURE is turned by at most 0.04 rad for a fifth of a second. His place in the sim, his heading in the sim and the camera are not touched
// (the mock also slid him 3.5 px: left out, because the camera follows his picture's place and the view must not move).
// The mock is the measure: every size below is the mock's own, in the mock's pixels, scaled by his hull's length over the mock's (60 px).
// One of the feel pieces (src/campjuice.js: reset, once a frame). It draws with src/hurtkit.js and src/fxkit3.js: plain Images of one atlas, all in the PLAIN blend, and thin lines.
// THE PICTURE ONLY: the shots' places and speeds, who fired each, his place and his picture are read; nothing of the sim is written (which shots were seen is kept in WeakSets of this
// scene, not on the shot; where a shot passed is draw-only data the rules never read), no random number of the sim or the page is read.
// With reduced motion: the streak, the light on his hull and the gun's flash stand; no sparks, no flinch, no tails.
// Switch: CAMP.flags.feelmiss (src/feat_feelmiss.js; under 'cinema'), ?feelmiss=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
// THE HOOKS in other files (each one line; each asks feelMissOwns, which is false with the switch off):
//   src/campjuicemiss.js   its thin pale line is left out (its whoosh stays)
//   src/cinefxdraw.js      its soft pale streak beside him is left out
//   feelMissOwns(s)                     is the picture of a near miss this piece's now
//   feelMissThreat(b, me)               PURE: is this hostile shot coming AT him (closing, its line within `flash.near` px of his hit circle, no farther than `flash.reach`)
//   feelMissPass(b, me, out)            PURE: where a shot that has just missed passed him: { x, y (the point of its path abeam of him), a (its heading), side (1 or -1: which side of its path he is) }
//   feelMissAt(age, out)                PURE: the near miss at an age in s: { f (1 to 0), w (the streak's width) }, or null when it is over
//   feelMissSpark(seed, q, f, out)      PURE: the q-th spark (0..2) when the miss's strength is f: { along, across (px from the pass point, along and across the shot's way) }
//   feelMissFlinch(list, now)           PURE: how far his picture turns now (rad) for the passes of that list ({ t0 (ms), side })
const FEELMISS = {
  ref: 60,                                   // the mock's fighter is 60 px long
  cap: { ims: 60, passes: 6, flashes: 8, tails: 24 },
  ms: 200,                                   // a near miss is over after this
  tail: { len: 44, w: 2, a: 0.3, reach: 420, color: [255, 111, 168] }, // a hostile shot within `reach` px of him trails this
  flash: { ms: 80, rx: [8, 14], ry: 6, near: 60, reach: 900, color: [255, 200, 220] }, // the gun that fired a shot coming at him
  streak: { half: 36, w: [0.8, 1.6], color: [255, 236, 244], glow: { rx: 46, ry: 4.5, a: 0.85, color: [255, 111, 168] } }, // the whip past him
  hull: { r: 30, a: 0.8, reach: [18, 16], color: [255, 150, 190] }, // the light on the side of his hull it passed: no farther from his middle than this (along, across)
  spark: { n: 3, r: 2.6, on: [20, 70], wide: 40, color: [255, 220, 232] },
  flinch: { rot: 0.04 },                     // his picture turns away by at most this (rad)
  depth: { lines: 7.58, light: 7.6 }
};
const FEELMISS_M = {}, FEELMISS_O = {}, FEELMISS_P = {};
function feelMissThreat(b, me) {
  if (!b || !me || b.dead || b.team !== 'alien') return false;
  const K = FEELMISS.flash, rx = b.x - me.x, ry = b.y - me.y, vx = b.vx - (me.vx || 0), vy = b.vy - (me.vy || 0), sp = Math.hypot(vx, vy); if (!(sp > 0)) return false;
  return (rx * vx + ry * vy) / sp < 0 && Math.hypot(rx, ry) <= K.reach && Math.abs(rx * vy - ry * vx) / sp <= (me.r || 0) + 2 + K.near;
}
function feelMissPass(b, me, out) {
  const o = out || {}, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, rx = b.x - me.x, ry = b.y - me.y, along = rx * ux + ry * uy;
  o.x = b.x - ux * along; o.y = b.y - uy * along; o.a = Math.atan2(uy, ux); o.side = (me.x - o.x) * -uy + (me.y - o.y) * ux >= 0 ? 1 : -1; return o;
}
function feelMissAt(age, out) { const K = FEELMISS, ms = K.ms / 1000; if (!(age >= 0) || age >= ms) return null; const o = out || {}; o.f = 1 - age / ms; o.w = K.streak.w[0] + K.streak.w[1] * o.f; return o; }
function feelMissSpark(seed, q, f, out) { const K = FEELMISS.spark, H = hurtKitHash, e = 1 - f, o = out || {}; o.along = (K.on[0] + K.on[1] * e) * (0.5 + H(seed + q)); o.across = (H(seed * 3 + q) - 0.5) * K.wide * e; return o; }
function feelMissFlinch(list, now) { let v = 0; for (let i = 0; i < list.length; i++) { const A = feelMissAt((now - list[i].t0) / 1000, FEELMISS_P); if (A) v += A.f * list[i].side; } return fxKit3Clamp(v, -1, 1) * FEELMISS.flinch.rot; }
const feelMissOwns = s => { const Q = s && s.juice && s.juice.feelmiss; return !!Q && Q.on === true; };
function feelMissUnturn(Q, sp) { if (sp && Q.turn && sp.rotation === Q.turnTo) sp.rotation -= Q.turn; Q.turn = 0; } // his picture as the game set it (when the game has not set it again since)
function feelMissQuiet(s, Q, sp) { if (!Q) return; feelMissUnturn(Q, sp); hurtKitHide(Q.pool); if (Q.drawn) { const g = fxKit3G(s, 'feelmiss', FEELMISS.depth.lines); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = false; } Q.count.tails = 0; Q.count.passes = 0; Q.count.flashes = 0; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'feelmiss', flag: 'feelmiss',
  reset(s) {
    const K = FEELMISS.cap, ring = (n, mk) => { const a = []; for (let i = 0; i < n; i++) a.push(mk()); return a; };
    s.juice.feelmiss = { on: false, pool: hurtKitPool(s, 'feelmiss', K.ims), coming: new WeakSet(), seen: new WeakSet(), passes: ring(K.passes, () => ({ t0: -1e9, x: 0, y: 0, a: 0, side: 1, seed: 0 })), pi: 0, flashes: ring(K.flashes, () => ({ t0: -1e9, id: '', x: 0, y: 0, ox: 0, oy: 0, a: 0 })), fi: 0, seed: 0, turn: 0, turnTo: 0, drawn: false, count: { tails: 0, passes: 0, flashes: 0, made: 0 } };
    if (s._fx3g) s._fx3g.feelmiss = null;
    s.juice.feelmiss.on = s.juice.feelmiss.pool.live && hurtKitSwitch(FEELMISS_M, 'feelmiss');
  },
  frame(s, dt, me) {
    const Q = s.juice.feelmiss, C = s.camp, K = FEELMISS; if (!Q) return;
    Q.on = Q.pool.live && hurtKitSwitch(FEELMISS_M, 'feelmiss') && typeof campJuiceMissPass === 'function';
    const sp = me && me.hp > 0 ? hurtKitSp(s, me) : null;
    if (!Q.on || !sp || s.mode !== 'play' || s.mp || C.result) { feelMissQuiet(s, Q, me && s.sp ? s.sp[me.id] : null); return; }
    feelMissUnturn(Q, sp);
    const now = C.t, still = campJuiceStill(), L = hurtKitLen(s, me), u = L / K.ref, B = C.bullets || [], P = Q.pool, N = Q.count, F = HURTKIT.F, white = fxKit3White(), o = FEELMISS_O;
    const g = fxKit3G(s, 'feelmiss', K.depth.lines); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = !!g; N.tails = 0; N.passes = 0; N.flashes = 0;
    if (g && !still) g.lineStyle(K.tail.w * u, hurtKitInt(K.tail.color), K.tail.a);
    for (let i = 0; i < B.length; i++) {
      const b = B[i]; if (!b || b.dead || b.team !== 'alien') continue;
      const fresh = !Q.seen.has(b); if (fresh) Q.seen.add(b);
      if (fresh && feelMissThreat(b, me)) { // a shot coming at him, seen for the first time: its gun flashes
        const fl = Q.flashes[Q.fi], from = C.by ? C.by[b.from] : null, sv = Math.hypot(b.vx, b.vy) || 1, a = Math.atan2(b.vy, b.vx), fs = from && from.hp > 0 ? hurtKitSp(s, from) : null; Q.fi = (Q.fi + 1) % Q.flashes.length;
        fl.t0 = now; fl.a = a; fl.id = fs ? from.id : ''; const nose = fs ? hurtKitLen(s, from) / 2 : 0; fl.ox = b.vx / sv * nose; fl.oy = b.vy / sv * nose; fl.x = fs ? fs.x + fl.ox : b.x; fl.y = fs ? fs.y + fl.oy : b.y;
      }
      if (g && !still && N.tails < K.cap.tails && Math.hypot(b.x - me.x, b.y - me.y) <= K.tail.reach * u) { const sv = Math.hypot(b.vx, b.vy) || 1; g.lineBetween(b.x, b.y, b.x - b.vx / sv * K.tail.len * u, b.y - b.vy / sv * K.tail.len * u); N.tails++; }
      const st = campJuiceMissPass(b, me);
      if (st === 'coming') { Q.coming.add(b); continue; }
      if (!Q.coming.has(b)) continue; // it never came at him, or it is already counted
      Q.coming.delete(b); if (st !== 'miss') continue;
      const p = Q.passes[Q.pi], A = feelMissPass(b, me, o); Q.pi = (Q.pi + 1) % Q.passes.length; p.t0 = now; p.x = A.x; p.y = A.y; p.a = A.a; p.side = A.side; p.seed = ++Q.seed; N.made++;
    }
    // the gun's flash: it rides the ship that fired
    for (let i = 0; i < Q.flashes.length; i++) {
      const fl = Q.flashes[i], q = (now - fl.t0) / K.flash.ms; if (!(q >= 0) || q >= 1) continue;
      const sh = fl.id && C.by ? C.by[fl.id] : null, fs = sh && sh.hp > 0 ? hurtKitSp(s, sh) : null, x = fs ? fs.x + fl.ox : fl.x, y = fs ? fs.y + fl.oy : fl.y, f = still ? 0.6 : 1 - q;
      if (hurtKitPut(P, white, hurtKitInt(K.flash.color), x, y, (K.flash.rx[0] + K.flash.rx[1] * f) * u, K.flash.ry * u, f, fl.a, false, K.depth.light)) N.flashes++;
    }
    // the near misses
    const rot = typeof sp.rotation === 'number' ? sp.rotation : me.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot), over = (sp.depth || 4) + HURTKIT.depth.over;
    for (let i = 0; i < Q.passes.length; i++) {
      const p = Q.passes[i], A = feelMissAt((now - p.t0) / 1000, o); if (!A) continue;
      const f = A.f, c = Math.cos(p.a), n = Math.sin(p.a), S = K.streak; N.passes++;
      if (g) { g.lineStyle(A.w * u, hurtKitInt(S.color), f); g.lineBetween(p.x - c * S.half * u, p.y - n * S.half * u, p.x + c * S.half * u, p.y + n * S.half * u); }
      hurtKitPut(P, white, hurtKitInt(S.glow.color), p.x, p.y, S.glow.rx * u, S.glow.ry * u, S.glow.a * f, p.a, false, K.depth.light);
      const dx = p.x - sp.x, dy = p.y - sp.y, lx = fxKit3Clamp(dx * cr + dy * sr, -K.hull.reach[0] * u, K.hull.reach[0] * u), ly = fxKit3Clamp(-dx * sr + dy * cr, -K.hull.reach[1] * u, K.hull.reach[1] * u); // the side of his hull it passed
      hurtKitPut(P, F.soft, hurtKitInt(K.hull.color), sp.x + lx * cr - ly * sr, sp.y + lx * sr + ly * cr, K.hull.r * u, K.hull.r * u, K.hull.a * f, 0, false, over);
      if (!still) for (let q = 0; q < K.spark.n; q++) { const k = feelMissSpark(p.seed, q, f, FEELMISS_P); hurtKitPut(P, white, hurtKitInt(K.spark.color), p.x + (c * k.along - n * k.across) * u, p.y + (n * k.along + c * k.across) * u, K.spark.r * u, K.spark.r * u, f, 0, false, K.depth.light); }
    }
    hurtKitEnd(P);
    // the flinch: his PICTURE turns a little away from the shot (the sim's heading and the camera are not touched; the game sets the picture's turn again every frame)
    if (!still && typeof sp.rotation === 'number') { const v = feelMissFlinch(Q.passes, now); if (v) { sp.rotation += v; Q.turn = v; Q.turnTo = sp.rotation; } }
  },
  idle(s) { const Q = s.juice && s.juice.feelmiss; if (!Q) return; Q.on = false; const me = typeof campJuiceMe === 'function' && s.camp ? campJuiceMe(s.camp) : null; feelMissQuiet(s, Q, me && s.sp ? s.sp[me.id] : null); }
});
