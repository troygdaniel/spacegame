// ---------- THE ENGINE FLAME ANSWERS THE STICK: the picture (Troy, 22 Dec 2026; item 1 of the night's looks) ----------
// WHAT is shown is src/campflame.js's answer (pure, tests/flame.mjs). This file draws it where the flight feel draws the flames of the ship he flies (src/campfeel.js campFeelDraw asks campFlameDraw and, when
// it answers true, leaves its own flames out): the SAME layers (campFeelFlameParts: glow, plume, core, the disc at the nozzle) on the SAME Graphics (ADD, under the ship), at the length, width and flicker the
// rule gives, with a soft halo on the boost and one puff at each nozzle where the flame went out.
// THE PICTURE ONLY: the engine's state (src/campboost.js campFlameState) and the ship's heading are read; nothing of the sim is written. Its memory is on the look's own state (S.flameM), one for the ship he
// flies; the puffs' places are four numbers kept there. The fighter only (the cruiser keeps her flames).
// Switch: CAMP.flags.flame, ?flame=0 (and ?feel=0 above it: no flight feel, no flame of it).
// THE 3D LOOK (src/look3d.js, on for every player): his fighter is painted by src/look3dpaint.js, exhaust and all, and the flight feel's flames are quiet. There the painter asks campFlameL3 once a frame and
// paints the answer: the engine's state is the stick's own thrust as the painter already reads it (look3dPush: his key, a fleet order's share, the brake's burn), the boost as it IS (the store's `on`: a dry
// store is no boost) and the flare of a start. The memory is on the picture's own state (st.flameM). The other fighters have no stick to read and keep their exhaust.
//   campFlameL3(C, u, st, fly, t)                  the flame of the fighter he flies for the painter: { on, l3, wid, flick, hot, glow, haloW, haloL, haloA, puffA, puffR, puffBack }, or null (not his, or the switch off)
//   campFlameDraw(g, S, u, noz, f, t, dw, look)    once a frame from campFeelDraw: g its Graphics, S the look's state, u the ship he flies, noz its nozzles' places, f the engine's state, t the battle's clock (ms),
//                                                  dw the ship's drawn length, look its own proportions; true when the flames were drawn here
const CAMPFLAME_A = {}, CAMPFLAME_P = {}, CAMPFLAME_F = { th: 0, boost: 0, flare: 0 };
function campFlameDraw(g, S, u, noz, f, t, dw, look) {
  if (typeof campFlameOn !== 'function' || !campFlameOn() || !g || !S || !u || u.kind === 'carrier' || !noz || !(dw > 0) || typeof campFeelFlameParts !== 'function') return false;
  if (!S.flameM || S.flameId !== u.id) { S.flameM = campFlameNew(); S.flameId = u.id; S.flameP = [0, 0, 0, 0, 0, 0, 0, 0]; }
  const M = S.flameM, P = S.flameP, K = CAMP.flame, F = CAMPFEEL.flame, still = typeof campJuiceStill === 'function' && campJuiceStill(), lk = look || CAMPFEEL.look.default;
  const rot = u.rot || 0, c = Math.cos(rot), n = Math.sin(rot);
  if (campFlameStep(M, f, t, still)) for (let i = 0; i < noz.length && i < 4; i++) { P[i * 2] = noz[i].x; P[i * 2 + 1] = noz[i].y; } // the engine went out: the puffs stay where it did
  const A = campFlameAt(M, f, CAMPFLAME_A);
  if (A.on) {
    const len0 = dw * F.thrust * (lk.len > 0 ? lk.len : 1) * A.len, wid = dw * F.wid * (lk.wid > 0 ? lk.wid : 1) * A.wid;
    for (let i = 0; i < noz.length; i++) {
      const p = noz[i], fk = still ? 1 : campFlameFlick(t, i, A.flick);
      if (A.glow > 0) { const hw = wid * K.halo.wid / 2, L = len0 * fk * K.halo.len; g.fillStyle(F.hot, K.halo.a * A.glow); g.fillTriangle(p.x - n * hw, p.y + c * hw, p.x + n * hw, p.y - c * hw, p.x - c * L, p.y - n * L); }
      const parts = campFeelFlameParts(p.x, p.y, rot, len0, wid, fk, A.hot);
      for (let k = 0; k < parts.length; k++) { const o = parts[k]; g.fillStyle(o.color, o.a); if (o.kind === 'disc') g.fillCircle(o.x, o.y, o.r); else g.fillTriangle(o.pts[0], o.pts[1], o.pts[2], o.pts[3], o.pts[4], o.pts[5]); }
    }
  }
  const Q = campFlamePuffAt(t - M.puffAt, CAMPFLAME_P);
  if (Q.a > 0 && !still) { const wl = dw * (lk.wid > 0 ? lk.wid : 1) * 0.5; g.fillStyle(K.puff.color, Q.a); for (let i = 0; i < noz.length && i < 4; i++) g.fillCircle(P[i * 2] - c * Q.back * dw, P[i * 2 + 1] - n * Q.back * dw, Math.max(0.5, Q.r * wl)); }
  S.flameN = A.on ? noz.length : 0;
  return true;
}
function campFlameL3(C, u, st, fly, t) {
  if (typeof campFlameOn !== 'function' || !campFlameOn() || !C || !u || !st || !fly || u.kind !== 'fighter') return null;
  const M = st.flameM || (st.flameM = campFlameNew()), A = st.flameA || (st.flameA = {}), eng = CAMPFLAME_F, K = CAMP.flame, still = typeof campJuiceStill === 'function' && campJuiceStill();
  const push = typeof look3dPush === 'function' ? look3dPush(C, fly) : (fly.thrust > 0 ? 1 : 0), B = typeof campBoostHolder === 'function' ? campBoostHolder(C) : null;
  eng.th = push === null || push === undefined ? campFlame01(((st.thrust || 0) - L3D.idle) / ((1 - L3D.idle) * 0.85)) : campFlame01(push); // (null: an order flies him, and his exhaust is worked out from his speed, as the painter's own is)
  eng.boost = B && B.on && eng.th > 0 ? 1 : 0; eng.flare = B ? campFlame01(B.flare) : 0;
  campFlameStep(M, eng, t, still); campFlameAt(M, eng, A);
  A.l3 = A.on ? campFlameL3Len(M.k) : 0; A.haloW = K.halo.wid; A.haloL = K.halo.len; A.haloA = K.halo.a;
  const Q = campFlamePuffAt((+t || 0) - M.puffAt, CAMPFLAME_P); A.puffA = still ? 0 : Q.a; A.puffR = Q.r * 0.5; A.puffBack = Q.back;
  return A;
}
