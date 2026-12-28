// ---------- A BOOST YOU CAN SEE (Troy, 28 Dec 2026: look mock 29) ----------
// Before: the boost (Shift) made the flame of the fighter he flies a little longer and threw three thin streaks off the tail.
// Now, on the fighter he flies, while the boost BURNS (the store's own `on`: Shift with thrust and energy in the store):
//   THE KICK    two thin pale rings leave the engine one after the other and open wide as they fall behind, with a white flash at the nozzle
//   THE FLAME   a long blue flame, up to 2.6 hull lengths, with five bright knots along it that flicker; thin wavy lines of heat trail behind it
//   THE HULL    the stern of his own hull is lit pale blue
//   AFTER       the nozzle glows orange and cools over 1.4 s, and one puff of grey smoke is left behind
// The mock is the measure: every size below is the mock's own, as a share of the hull's length or in the mock's pixels (its fighter is 60 px long).
// One of the feel pieces (src/campjuice.js: reset, once a frame). It draws with src/hurtkit.js and src/fxkit3.js: plain Images of one atlas, all in the PLAIN blend, and thin lines.
// THE PICTURE ONLY: the store's `on`, his picture's place and his heading are read; nothing is written, no random number is read, the camera is not touched, and the flame the game
// already draws is left as it is (this one lies under it). How lit the boost is (0 to 1) is this look's own number, moved by the battle's clock.
// With reduced motion: the flame (steady), the stern's light and the nozzle's glow; no rings, no flash, no heat lines, no flicker, no smoke.
// Switch: CAMP.flags.seeboost (src/feat_seeboost.js; under 'cinema'), ?seeboost=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file. No hook in another file.
//   seeBoostStep(b, on, dt)            PURE: how lit the boost is after dt s (it rises in 0.22 s and falls in 0.5 s)
//   seeBoostPlume(b, t, still)         PURE: the flame's length in hull lengths at that share (t: s, its flutter)
//   seeBoostRing(age, out)             PURE: a ring of the kick at an age in s: { back (px behind where it left), rx, ry, a, w }, or null when it is over
//   seeBoostKnot(j, b, t, still, out)  PURE: the j-th bright knot (0..4): { at (share of the flame's length), q (its size's share), soft, hard (strengths) }
//   seeBoostHeat(i, j, t, out)         PURE: the j-th point of the i-th line of heat: { back (px behind the line's start), y (px across) }
//   seeBoostCool(age, out)             PURE: the nozzle cooling, at an age in s after the boost ended: { glow, r, a (the smoke's radius and strength) }, or null when it has not begun or is over
const SEEBOOST = {
  ref: 60,                                   // the mock's fighter is 60 px long
  cap: { ims: 40, rings: 4 },
  rise: 0.22, fall: 0.5,                     // s: the boost comes up, and dies away
  least: 0.02,                               // dimmer than this nothing is drawn
  plume: { len: [0.9, 1.7], flutter: 0.05, rate: 41 }, // the flame's length in hull lengths: at nothing, and what the whole boost adds; its flutter
  ring: { ms: 550, gap: 90, back: 40, rx: [5, 14], ry: [12, 74], a: 0.85, w: [0.6, 3], color: [190, 232, 255] }, // the kick's two rings
  heat: { n: 4, pts: 14, gap: 9, start: 0.8, step: 9, spread: 0.09, amp: 3.2, wave: 0.9, rate: 15, phase: 2.1, grow: [0.3, 0.07], a: 0.13, w: 1.3, color: [190, 226, 255] }, // the lines of heat behind the flame
  glow: [                                    // the flame's three lights: where (share of the hull's length L, or of the flame's PL, behind the stern), half sizes, colour, strength, hard middle
    { at: ['L', 0.55], rx: ['L', 0.8], ry: 0.36, color: [70, 110, 255], a: 0.75, hard: false },
    { at: ['PL', 0.5], rx: ['PL', 0.62], ry: 0.26, color: [60, 140, 255], a: 0.85, hard: true },
    { at: ['PL', 0.2], rx: ['PL', 0.24], ry: 0.07, color: [226, 244, 255], a: 0.5, hard: true }
  ],
  knot: { n: 5, at: [0.06, 0.185], shrink: 0.13, soft: { rx: 0.15, ry: 0.17, a: 0.6, fade: 0.12, color: [120, 190, 255] }, hard: { rx: 0.12, ry: 0.13, fade: 0.13, color: [255, 252, 240], flick: [0.8, 0.2, 50, 2] } },
  kick: { ms: 220, r: 46, back: 4, color: [240, 250, 255] }, // the white flash at the nozzle as it lights
  cool: { wait: 200, ms: 1400, glow: { rx: 10, ry: 8, a: 0.9, color: [255, 132, 56] }, smoke: { r: [5, 14], a: 0.34, back: 10, rise: 6, stay: 0.7, color: [206, 214, 220] } }, // after: the nozzle's orange glow, and the puff that is left behind (it keeps `stay` of the way he flies on)
  hull: { at: 0.36, rx: 0.3, ry: 0.2, a: 0.5, color: [150, 205, 255], cool: { rx: 0.2, ry: 0.14, a: 0.6, color: [255, 150, 70] } }, // the light on his stern: pale blue while it burns, orange as it cools
  depth: { under: -0.12, lines: 3.85 }       // the flame is this much under his picture; the rings and the heat are under the ships
};
const SEEBOOST_M = {}, SEEBOOST_O = {};
const seeBoostStep = (b, on, dt) => { const K = SEEBOOST, d = Math.max(0, Math.min(0.1, +dt || 0)); return on ? Math.min(1, b + d / K.rise) : Math.max(0, b - d / K.fall); };
const seeBoostPlume = (b, t, still) => { const K = SEEBOOST.plume; return (K.len[0] + K.len[1] * b) * (still ? 1 : 1 + K.flutter * Math.sin(t * K.rate)); };
function seeBoostRing(age, out) {
  const K = SEEBOOST.ring, ms = K.ms / 1000; if (!(age >= 0) || age >= ms) return null;
  const o = out || {}, f = 1 - age / ms; o.back = K.back * age; o.rx = K.rx[0] + K.rx[1] * age; o.ry = K.ry[0] + K.ry[1] * fxKit3Ease(age / ms); o.a = K.a * f; o.w = K.w[0] + K.w[1] * f; return o;
}
function seeBoostKnot(j, b, t, still, out) {
  const K = SEEBOOST.knot, o = out || {}, F = K.hard.flick;
  o.at = K.at[0] + K.at[1] * j; o.q = 1 - j * K.shrink; o.soft = b * K.soft.a * (1 - j * K.soft.fade); o.hard = b * (1 - j * K.hard.fade) * (still ? 1 : F[0] + F[1] * Math.sin(t * F[2] + j * F[3])); return o;
}
function seeBoostHeat(i, j, t, out) {
  const K = SEEBOOST.heat, o = out || {}; o.back = j * K.gap; o.y = (i - (K.n - 1) / 2) * K.step * (1 + j * K.spread) + K.amp * Math.sin(j * K.wave + t * K.rate + i * K.phase) * (K.grow[0] + j * K.grow[1]); return o;
}
function seeBoostCool(age, out) {
  const K = SEEBOOST.cool, c = age - K.wait / 1000, ms = K.ms / 1000; if (!(c > 0) || c >= ms) return null;
  const o = out || {}, f = 1 - c / ms; o.c = c; o.glow = K.glow.a * f; o.r = K.smoke.r[0] + K.smoke.r[1] * c; o.a = K.smoke.a * f; return o;
}
function seeBoostQuiet(s, Q) { if (!Q) return; hurtKitHide(Q.pool); if (Q.drawn) { const g = fxKit3G(s, 'seeboost', SEEBOOST.depth.lines); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = false; } Q.count.flame = 0; Q.count.rings = 0; Q.count.heat = 0; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'seeboost', flag: 'seeboost',
  reset(s) {
    const rings = []; for (let i = 0; i < SEEBOOST.cap.rings; i++) rings.push({ t0: -1e9, x: 0, y: 0, rot: 0 });
    s.juice.seeboost = { on: false, pool: hurtKitPool(s, 'seeboost', SEEBOOST.cap.ims), b: 0, was: false, id: '', t: -1, endAt: -1e9, litAt: -1e9, ax: 0, ay: 0, rings, ri: 0, drawn: false, count: { flame: 0, rings: 0, heat: 0 } };
    if (s._fx3g) s._fx3g.seeboost = null;
    s.juice.seeboost.on = s.juice.seeboost.pool.live && hurtKitSwitch(SEEBOOST_M, 'seeboost');
  },
  frame(s, dt, me) {
    const Q = s.juice.seeboost, C = s.camp, K = SEEBOOST; if (!Q) return;
    Q.on = Q.pool.live && hurtKitSwitch(SEEBOOST_M, 'seeboost');
    const sp = Q.on && me && me.hp > 0 && s.mode === 'play' && !s.mp ? hurtKitSp(s, me) : null;
    if (!sp) { seeBoostQuiet(s, Q); Q.b = 0; Q.was = false; Q.t = -1; Q.endAt = -1e9; Q.litAt = -1e9; for (let i = 0; i < Q.rings.length; i++) Q.rings[i].t0 = -1e9; return; }
    const now = C.t, t = now / 1000, still = campJuiceStill(), B = C.cockpit && C.cockpit.boost, on = !!B && B.on === true;
    if (Q.id !== me.id) { Q.id = me.id; Q.b = 0; Q.was = false; Q.endAt = -1e9; Q.litAt = -1e9; for (let i = 0; i < Q.rings.length; i++) Q.rings[i].t0 = -1e9; } // another fighter under him: it has none of the last one's boost
    Q.b = seeBoostStep(Q.b, on, Q.t >= 0 ? (now - Q.t) / 1000 : 0); Q.t = now;
    const L = hurtKitLen(s, me), u = L / K.ref, rot = typeof sp.rotation === 'number' ? sp.rotation : me.rot || 0, c = Math.cos(rot), n = Math.sin(rot), sx = sp.x - c * L * 0.5, sy = sp.y - n * L * 0.5;
    if (on && !Q.was) for (let k = 0; k < 2; k++) { const r = Q.rings[Q.ri]; Q.ri = (Q.ri + 1) % Q.rings.length; r.t0 = now + k * K.ring.gap; r.x = sx; r.y = sy; r.rot = rot; Q.litAt = now; } // it lights: the kick
    if (!on && Q.was) { Q.endAt = now; Q.ax = sx; Q.ay = sy; } // it ends: the nozzle begins to cool
    Q.was = on;
    const P = Q.pool, F = HURTKIT.F, N = Q.count, o = SEEBOOST_O, white = fxKit3White(), b = fxKit3Ease(Q.b), under = (sp.depth || 4) + K.depth.under, over = (sp.depth || 4) + HURTKIT.depth.over;
    const g = fxKit3G(s, 'seeboost', K.depth.lines); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = !!g; N.flame = 0; N.rings = 0; N.heat = 0;
    // the kick's rings, left where the engine was when it lit
    if (g && !still) for (let i = 0; i < Q.rings.length; i++) { const r = Q.rings[i], A = seeBoostRing((now - r.t0) / 1000, o); if (!A) continue; g.lineStyle(A.w * u, hurtKitInt(K.ring.color), A.a); fxKit3Oval(g, r.x - Math.cos(r.rot) * A.back * u, r.y - Math.sin(r.rot) * A.back * u, A.rx * u, A.ry * u, r.rot); N.rings++; }
    if (b > K.least) {
      const PL = L * seeBoostPlume(b, t, still), at = v => (v[0] === 'PL' ? PL : L) * v[1];
      if (g && !still) { const H = K.heat; g.lineStyle(H.w * u, hurtKitInt(H.color), H.a * b); // the heat: thin wavy lines behind the flame
        for (let i = 0; i < H.n; i++) { let px = 0, py = 0; for (let j = 0; j <= H.pts; j++) { const q = seeBoostHeat(i, j, t, o), d = PL * H.start + q.back * u, x = sx - c * d - n * q.y * u, y = sy - n * d + c * q.y * u; if (j) g.lineBetween(px, py, x, y); px = x; py = y; } N.heat++; } }
      for (let i = 0; i < K.glow.length; i++) { const G = K.glow[i], d = at(G.at); if (hurtKitPut(P, G.hard ? (i === 1 ? hurtKitHard(G.color) : white) : F.soft, G.hard && i === 1 ? 0xffffff : hurtKitInt(G.color), sx - c * d, sy - n * d, at(G.rx), L * G.ry, G.a * b, rot, false, under)) N.flame++; }
      for (let j = 0; j < K.knot.n; j++) { const A = seeBoostKnot(j, b, t, still, o), d = PL * A.at, x = sx - c * d, y = sy - n * d;
        hurtKitPut(P, F.soft, hurtKitInt(K.knot.soft.color), x, y, L * K.knot.soft.rx * A.q, L * K.knot.soft.ry * A.q, A.soft, rot, false, under + 0.01);
        if (hurtKitPut(P, white, hurtKitInt(K.knot.hard.color), x, y, L * K.knot.hard.rx * A.q, L * K.knot.hard.ry * A.q, A.hard, rot, false, under + 0.02)) N.flame++; }
      hurtKitPut(P, F.soft, hurtKitInt(K.hull.color), sp.x - c * L * K.hull.at, sp.y - n * L * K.hull.at, L * K.hull.rx, L * K.hull.ry, K.hull.a * b, rot, false, over); // his stern is lit
    }
    if (!still) { const ka = now - Q.litAt; if (ka >= 0 && ka < K.kick.ms) hurtKitPut(P, white, hurtKitInt(K.kick.color), sx - c * K.kick.back * u, sy - n * K.kick.back * u, K.kick.r * u, K.kick.r * u, 1 - ka / K.kick.ms, 0, false, under + 0.03); } // the flash as it lights
    const A = on ? null : seeBoostCool((now - Q.endAt) / 1000, o);
    if (A) { const G = K.cool.glow, S = K.cool.smoke;
      hurtKitPut(P, hurtKitHard(G.color), 0xffffff, sx - c * u, sy - n * u, G.rx * u, G.ry * u, A.glow, rot, false, under + 0.03);
      hurtKitPut(P, F.soft, hurtKitInt(K.hull.cool.color), sp.x - c * L * K.hull.at, sp.y - n * L * K.hull.at, L * K.hull.cool.rx, L * K.hull.cool.ry, K.hull.cool.a * A.glow / G.a, rot, false, over);
      if (!still) { const kx = Q.ax + (sx - Q.ax) * (1 - S.stay), ky = Q.ay + (sy - Q.ay) * (1 - S.stay); hurtKitPut(P, fxKit3Smoke(), hurtKitInt(S.color), kx - c * S.back * u, ky - n * S.back * u - S.rise * A.c * u, A.r * u, A.r * u, A.a, 0, false, under - 0.01); } }
    hurtKitEnd(P);
  },
  idle(s) { const Q = s.juice && s.juice.seeboost; if (!Q) return; Q.on = false; seeBoostQuiet(s, Q); }
});
