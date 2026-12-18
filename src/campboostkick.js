// ---------- THE BOOST KICKS (night of 17 Dec 2026; Troy, going to sleep: "can u improve the flying") ----------
// Measured before (the play page's rules, Hale's ship): Shift with UP from a standstill gave 243 px/s after half a second, because the boost waited on the same 1.6 s build-up as a plain press of UP (src/campbuild.js) and on the
// turn's penalty (src/campeffort.js). A boost that has to warm up is not a boost. Now, on the fighter he flies:
//   THE KICK   the moment the boost lights (Shift with UP, energy in the store) the ship is thrown CAMP.boostkick.kick px/s along its nose, at once. Not again for CAMP.boostkick.cool seconds (a hammered Shift is one kick).
//   NO WARM-UP while the boost burns the engine gives the whole push of the stick: the build-up and the turn's penalty are for the plain engine. UP alone is as it was.
//   THE PICTURE a short thump and rush, a small shake of the view, the flame flares, three streaks off the tail for a fifth of a second. With reduced motion: the sound and the flare only.
// The boost's top speed (800), its store (4 s), its drain and its refill are not touched. A stick the autopilot writes (C.fq.wrote) gets neither. Only the fighter he flies.
// The switch: CAMP.flags.boostkick (ON), and CAMP.boostkick.on (1: the lab and a lab or preview page or the night build, as src/campeffort.js; 2: every battle, the bots' measure; 0: off). ?boostkick=0 in the address is off
// (today's boost to the number), ?boostkick=1 on. The rule is pure (tests/boostkick.mjs); the picture is a piece of src/campjuice.js (it writes nothing to the sim, and ?juice=0 takes it off with the others).
//   campBoostKickOn(C)                     is it on for this battle
//   campBoostKick(C, u, S, ok)             once a step from campCockpitStep, ok: the boost burns now. The kick on the step it lights: px/s given (0: none), and the event { type: 'boostkick', id, x, y, a }
//   campBoostKickPush(C, S, ok, thF, raw)  the engine's push this step: the stick's own (raw) while the boost burns, else thF (what the build-up and the effort left)
const CAMPBOOSTKICK = { addr: 'boostkick', memo: { s: null, v: null }, fx: { ms: 200, shake: [90, 0.0035], len: 1.3, gap: 0.55, spread: 0.3, w: 1.5, a: 0.6, color: 0xbfe9ff } }; // fx: the streaks' life, the shake (ms, strength), their length and start behind the ship in ship lengths, their fan (rad), width (screen px), opacity, colour
function campBoostKickAddr() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPBOOSTKICK.memo;
    if (M.s !== s) { const m = /[?&]boostkick=([^&#]*)/i.exec(s), w = m ? String(m[1]).toLowerCase() : null; M.s = s; M.v = w === null ? null : ['0', 'off', 'false', 'no'].indexOf(w) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(w) >= 0 ? true : null; }
    return M.v;
  } catch (e) { return null; }
}
function campBoostKickOn(C) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.boostkick : null; if (!K || !(typeof campFlag === 'function' && campFlag('boostkick'))) return false;
  const a = campBoostKickAddr(); if (a === false) return false;
  return +K.on >= 2 || (+K.on >= 1 && (a === true || !!(C && C.lab) || (typeof campEffortLane === 'function' && campEffortLane())));
}
const campBoostKickHand = C => !(C && C.fq && C.fq.wrote); // the stick is his own hand's (not the fleet orders' or the docking's)
function campBoostKick(C, u, S, ok) {
  if (!S || !u) return 0; const Q = S.bk || (S.bk = { was: false, at: -1e9 }), lit = !!ok && !Q.was; Q.was = !!ok;
  if (!lit || !campBoostKickOn(C) || !campBoostKickHand(C)) return 0;
  const K = CAMP.boostkick, v = Math.max(0, +K.kick || 0); if (!(v > 0) || C.t - Q.at < Math.max(0, +K.cool || 0) * 1000) return 0;
  Q.at = C.t; u.vx = (u.vx || 0) + Math.cos(u.rot || 0) * v; u.vy = (u.vy || 0) + Math.sin(u.rot || 0) * v;
  if (S.boost) S.boost.flare = 1; // (the flame's own flare: a look's number, src/campboost.js)
  if (C.events) C.events.push({ type: 'boostkick', id: u.id, x: u.x, y: u.y, a: u.rot || 0 });
  return v;
}
const campBoostKickPush = (C, S, ok, thF, raw) => (ok && campBoostKickOn(C) && campBoostKickHand(C) ? Math.max(+thF || 0, Math.max(0, Math.min(1, +raw || 0))) : thF);
// the streaks at an age in ms: null when over, else { a (opacity 0 to 1), k (how far they have run out, 0 to 1) }
const campBoostKickFxAt = age => { const ms = CAMPBOOSTKICK.fx.ms; if (!(age >= 0) || age >= ms) return null; const p = age / ms; return { a: 1 - p, k: Math.sin(p * Math.PI / 2) }; };
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'boostkick', flag: 'boostkick',
  reset(s) { s.juice.bkick = { t0: -1e9 }; },
  event(s, e, me) {
    if (e.type !== 'boostkick' || !me || e.id !== me.id) return;
    s.juice.bkick.t0 = s.camp.t;
    campJuiceSound(t => { burst(t, 0.26, 0.11, 'bandpass', 500, 2600, 0.9, 0.2); tone(t, 'sine', 150, 70, 0.22, 0.09); });
    if (!campJuiceStill() && s.cameras && s.cameras.main && typeof s.cameras.main.shake === 'function') s.cameras.main.shake(CAMPBOOSTKICK.fx.shake[0], CAMPBOOSTKICK.fx.shake[1]);
  },
  frame(s, dt, me, g) {
    const Q = s.juice.bkick, F = CAMPBOOSTKICK.fx, A = Q && me ? campBoostKickFxAt(s.camp.t - Q.t0) : null; if (!A || !g || campJuiceStill()) return;
    const z = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, sp = s.sp && s.sp[me.id], L = sp && sp._l3 === true && typeof look3dSpriteLen === 'function' ? look3dSpriteLen(sp, me) : sp && sp.displayWidth > 0 ? sp.displayWidth : 22; // (the ship's own drawn length: the 3D look's sprite is wider than its ship)
    g.lineStyle(F.w / z, F.color, F.a * A.a);
    for (let i = -1; i <= 1; i++) { const a = (me.rot || 0) + Math.PI + i * F.spread, c = Math.cos(a), sn = Math.sin(a), r0 = L * F.gap, r1 = r0 + L * F.len * A.k * (i ? 0.7 : 1); g.lineBetween(me.x + c * r0, me.y + sn * r0, me.x + c * r1, me.y + sn * r1); }
  }
});
