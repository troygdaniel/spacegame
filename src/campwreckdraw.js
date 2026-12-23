// ---------- PIRATES COME APART AS HE SHOOTS THEM DOWN: the picture (Troy, 22 Dec 2026; option B of the mock) ----------
// WHAT is shown is src/campwreckstage.js's answer (pure, tests/wreckstage.mjs). This file draws the parts that are new: the SCORCH MARKS and the CRACK on a hurt hostile's hull (on a plain layer of its own
// just over the ships: soot is not light), the FIRE that trails behind a stage 3 ship and a spinning wreck (a ring of records made at the reset, the oldest used again: campWreckCaps), and the STRAY SPARKS
// (the punch look's own sparks). The smoke by stage and the kill's spin and pops are asked for where the punch look already draws its smoke and its kills (src/camppunchdraw.js: campWreckShip, campWreckKill).
// THE PICTURE ONLY: a ship's hull, place, heading and speed are read; nothing of the sim is written. Nothing is made per frame. The clock is the punch look's (the battle's: a pause holds it all still).
// Switch: CAMP.flags.wreck, ?wreck=0 (and ?punch=0, ?juice=0 above it).
//   campWreckShip(s, Q, u, stage, now, z, len, g)   once a frame for each hurt hostile in view (from the punch look's own pass over them): its fire and its stray sparks
//   campWreckKill(s, Q, k, age, x, y, z, im)        once a frame for each kill that is breaking: the spin of its picture, the pops, its smoke and fire; true when it drew the picture's turn and tint
//   campWreckCaps()                                 the most puffs of fire up at once
const CAMPWRECK_O = {}, CAMPWRECK_M = {};
const campWreckCaps = () => (typeof CAMP === 'object' && CAMP && CAMP.wreck ? Math.max(0, Math.min(96, CAMP.wreck.fire.cap | 0)) : 0);
function campWreckFire(V, now, x, y, vx, vy) { if (!V || !V.fire.length) return; const p = V.fire[V.fi]; V.fi = (V.fi + 1) % V.fire.length; p.t0 = now; p.x = x; p.y = y; p.vx = vx; p.vy = vy; }
function campWreckSeed(id) { const t = String(id == null ? '' : id); let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 9973; return h; }
function campWreckShip(s, Q, u, stage, now, z, len, g, own) {
  const V = s.juice && s.juice.wreck2; if (!V || !(stage >= 2)) return;
  const W = CAMP.wreck, c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0), T = V.at[u.id] || (V.at[u.id] = { f: -1e9, s: -1e9 });
  const fe = campWreckFireEvery(stage, own);
  if (fe > 0 && (now - T.f >= fe || now < T.f)) { T.f = now; V.n++; const j = campPunchJit(V.n, 3), F = W.fire; campWreckFire(V, now, u.x - c * len * F.back - n * j * len * 0.12, u.y - n * len * F.back + c * j * len * 0.12, (u.vx || 0) * F.carry - n * j * F.side, (u.vy || 0) * F.carry + c * j * F.side); }
  const se = campWreckSparkEvery(stage, own);
  if (se > 0 && (now - T.s >= se || now < T.s)) { T.s = now; V.n++; const S = W.sparks, j = campPunchJit(V.n, 5), j2 = campPunchJit(V.n, 6) * 0.5 + 0.5; campPunchSpark(Q, now, u.x - c * len * 0.15, u.y - n * len * 0.15, (u.rot || 0) + Math.PI + j * 1.9, (S.far[0] + (S.far[1] - S.far[0]) * j2) * z, S.ms, V.n % 2 ? CAMP.punch.hit.ember : CAMP.punch.hit.hot, CAMP.punch.hit.w); }
}
function campWreckKill(s, Q, k, age, x, y, z, im) {
  const V = s.juice && s.juice.wreck2, ms = campWreckBreakMs(); if (!V || !(ms > 0) || !campWreckOn()) return false;
  const W = CAMP.wreck.kill, P = CAMP.punch, now = campPunchClock(s);
  const pops = campWreckPops(age, k.seed);
  while ((k.pops | 0) < pops) { // a pop of the chain: a burst of sparks and a small glow somewhere on the hull, a puff of fire
    const i = k.pops | 0; k.pops = i + 1; const a = campPunchJit(k.seed, 40 + i) * Math.PI, d = k.R * 0.45 * (campPunchJit(k.seed, 60 + i) * 0.5 + 0.5), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    for (let j = 0; j < W.popSparks; j++) campPunchSpark(Q, now, px, py, a + campPunchJit(k.seed, 80 + i * 7 + j) * Math.PI, (14 + 20 * (campPunchJit(k.seed, 90 + i * 7 + j) * 0.5 + 0.5)) * z, 260, j % 2 ? P.hit.ember : P.hit.hot, P.hit.w);
    if (Q.glows.length) { const p = Q.glows[Q.gi]; Q.gi = (Q.gi + 1) % Q.glows.length; p.t0 = now; p.id = ''; p.ox = 0; p.oy = 0; p.x = px; p.y = py; p.k = 1; p.cool = false; }
    campWreckFire(V, now, px, py, Math.cos(a) * 18, Math.sin(a) * 18);
  }
  if (now - (k.smokeAt || -1e9) >= W.smokeEvery && Q.puffs.length) { k.smokeAt = now; V.n++; const p = Q.puffs[Q.pi]; Q.pi = (Q.pi + 1) % Q.puffs.length; const j = campPunchJit(V.n, 8), j2 = campPunchJit(V.n, 9); p.t0 = now; p.x = x; p.y = y; p.vx = j * 16; p.vy = j2 * 16; p.level = 2; }
  if (now - (k.fireAt || -1e9) >= W.fireEvery) { k.fireAt = now; V.n++; const j = campPunchJit(V.n, 13), j2 = campPunchJit(V.n, 14); campWreckFire(V, now, x + j * k.R * 0.35, y + j2 * k.R * 0.35, j * 12, j2 * 12); }
  if (im && k.pic && typeof im.setRotation === 'function') {
    im.setPosition(x, y).setRotation((k.rot0 || 0) + campWreckSpinAt(age, k.seed)).setVisible(true);
    if (campWreckPopFlash(age, k.seed)) { if (typeof im.setTintFill === 'function') im.setTintFill(0xffffff); } else if (typeof im.setTint === 'function') im.setTint(P.kill.colors.warm);
    return true;
  }
  return false;
}
function campWreckG(s) { // the soot's own layer (the plain blend), just over the ships and under the breaking pictures
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.wreck2G || (s.wreck2G.active === false && !s.wreck2G.scene)) { const g = s.add.graphics(); if (!g || typeof g.fillCircle !== 'function') return null; if (typeof g.setDepth === 'function') g.setDepth(3.05); s.wreck2G = g; }
  return s.wreck2G;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'wreck', flag: 'wreck',
  reset(s) { const fire = []; for (let i = 0, n = campWreckCaps(); i < n; i++) fire.push({ t0: -1e9, x: 0, y: 0, vx: 0, vy: 0 }); s.juice.wreck2 = { fire, fi: 0, at: {}, n: 0, drawn: false, marks: 0, fires: 0 }; s.wreck2G = null; },
  idle(s) { const V = s.juice && s.juice.wreck2; if (V) { V.own = 0; V.marks = 0; V.fires = 0; for (let i = 0; i < V.fire.length; i++) V.fire[i].t0 = -1e9; if (V.drawn && s.wreck2G && typeof s.wreck2G.clear === 'function') { s.wreck2G.clear(); V.drawn = false; } } },
  frame(s, dt, me, g) {
    const V = s.juice.wreck2, C = s.camp; if (!V) return;
    const on = campWreckOn() && typeof campPunchLive === 'function' && campPunchLive(s), sg = on || V.drawn ? campWreckG(s) : null;
    if (sg && typeof sg.clear === 'function') sg.clear(); V.drawn = false; V.marks = 0; V.fires = 0; V.own = 0;
    if (!on) return;
    const W = CAMP.wreck, now = campPunchClock(s), z = campJuiceUnit(s), cam = s.cameras && s.cameras.main, vw = cam && cam.worldView, play = s.mode === 'play';
    const inView = (x, y, m) => !vw || !(vw.width > 0) || (x > vw.x - m && x < vw.x + vw.width + m && y > vw.y - m && y < vw.y + vw.height + m);
    // the scorch marks and the crack, on each hurt hostile in view
    if (sg && play && C.ships) {
      const not = typeof CAMPJSMOKE === 'object' && CAMPJSMOKE.not ? CAMPJSMOKE.not : [], M = W.mark, K = W.crack, o = CAMPWRECK_M, ownU = campWreckOwn(C, me); // (ownU: the fighter he flies wears the same marks, src/campbubble.js)
      for (let i = 0; i < C.ships.length; i++) {
        const u = C.ships[i], own = !!u && u === ownU; if (!u || !(u.hp > 0) || !(u.maxHp > 0) || (!own && (u.team !== 'alien' || u.kind === 'mother' || not.indexOf(u.kind) >= 0))) continue;
        const stage = campWreckStage(u.hp / u.maxHp, own); if (!stage || !inView(u.x, u.y, 60) || (!own && typeof campSeen === 'function' && !campSeen(C, u))) continue;
        const sp = s.sp && s.sp[u.id], rot = sp && typeof sp.rotation === 'number' && sp._l3 !== true ? sp.rotation : u.rot || 0, x0 = sp && typeof sp.x === 'number' ? sp.x : u.x, y0 = sp && typeof sp.y === 'number' ? sp.y : u.y; // (the picture's own turn and place: the marks rock with it)
        const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, c = Math.cos(rot), n = Math.sin(rot), seed = campWreckSeed(u.id), nm = campWreckMarks(stage, own);
        for (let k = 0; k < nm; k++) {
          const m = campWreckMark(seed, k, o), x = x0 + (c * m.along - n * m.side) * len, y = y0 + (n * m.along + c * m.side) * len, r = m.r * len;
          sg.fillStyle(M.rim, M.rimA); sg.fillCircle(x, y, r * 1.35); sg.fillStyle(M.color, M.a); sg.fillCircle(x, y, r); V.marks++;
        }
        if (campWreckCrack(stage) && typeof sg.lineBetween === 'function') { // a broken line across the hull, the fire seen through it
          const pts = [[0.2, -0.16], [0.06, -0.03], [0.1, 0.05], [-0.1, 0.12], [-0.16, 0.24]], j = campPunchJit(seed, 21) * 0.06;
          for (let k = 0; k + 1 < pts.length; k++) {
            const a = pts[k], b = pts[k + 1], ax = x0 + (c * (a[0] + j) - n * a[1]) * len, ay = y0 + (n * (a[0] + j) + c * a[1]) * len, bx = x0 + (c * (b[0] + j) - n * b[1]) * len, by = y0 + (n * (b[0] + j) + c * b[1]) * len;
            sg.lineStyle(K.w * 2.2 * z, K.color, K.a); sg.lineBetween(ax, ay, bx, by);
            if (g) { g.lineStyle(K.w * z, K.glow, K.glowA * (campWreckBurns(stage, own) ? 1 : 0.55) * (0.7 + 0.3 * campPunchJit(Math.floor(now / 90), seed + k))); g.lineBetween(ax, ay, bx, by); }
          }
        }
        V.drawn = true; if (own) V.own = stage;
      }
    }
    // the fire: bright at first, then orange, then a dull red, smaller as it goes
    if (g && !campJuiceStill()) { const F = W.fire, A = CAMPWRECK_O;
      for (let i = 0; i < V.fire.length; i++) {
        const p = V.fire[i], age = now - p.t0, S = campWreckFireAt(age, A); if (!(S.a > 0)) continue;
        const q = age / 1000, x = p.x + p.vx * q, y = p.y + p.vy * q; V.fires++;
        g.fillStyle(age > F.ms * 0.55 ? F.colors.low : F.colors.mid, S.a * 0.55); g.fillCircle(x, y, S.r * 1.6 * z);
        g.fillStyle(F.colors.mid, S.a); g.fillCircle(x, y, S.r * z);
        if (S.hot > 0) { g.fillStyle(F.colors.hot, S.hot); g.fillCircle(x, y, S.r * 0.5 * z); }
      }
    }
  }
});
