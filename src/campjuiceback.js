// ---------- His shield is back: a ring closes onto the fighter he flies when its small shield has filled again (card space-game-night-critic2-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: the wing's small shields fill again by themselves a few seconds after the last hit (src/campfshield.js). The moment it went down is shown (the ring of dashes that flies off, src/campjuiceshield.js); the moment
// it was whole again was only the thin bar at the foot creeping to its end, so he never knew when it was safe to turn back into the fight.
// Now, when the shield of the fighter he flies is whole again after it has been under half, a pale-blue ring closes onto the ship in about a third of a second and blinks once as it lands: the dashes that flew off,
// coming home. Once each time it fills; none for a shield that only lost a little, none in the cruiser, none for the wing (the screen stays his).
// The picture only (src/campjuice.js): his own shield number is read each frame; nothing is written. With reduced motion the ring does not travel: only the blink where it lands. No sound.
// Switch: CAMP.flags.shieldback (the N panel, View), ?shieldback=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceBackAt(age)            PURE: the ring at an age in ms: { a (strength), k (its radius over the shield's), w (its width over its own) }, or null when it is over
//   campJuiceBackStep(M, frac)      PURE but for M: one look at his shield's share (0 to 1; null: he has none): true when it has just come back whole; M is the piece's note { low }
const CAMPJBACK = {
  ms: 340, land: 130,                        // the ring closes for `ms`, then blinks for `land`
  from: 2.4,                                 // it starts at this many times the shield's radius
  half: 0.5,                                 // the shield must have been under this share for its return to be told
  k: 0.8, min: 15,                           // the shield's radius over the ship's drawn length; never under this many screen px (the shield flash's own)
  w: 1.6, a: 0.85,                           // the ring's width in screen px and its strength as it lands
  color: 0x6fd6ff                            // the player's pale blue (the shield's arc)
};
function campJuiceBackAt(age) {
  const K = CAMPJBACK; if (!(age >= 0) || age >= K.ms + K.land) return null;
  if (age < K.ms) { const q = age / K.ms, e = 1 - (1 - q) * (1 - q); return { a: K.a * (0.25 + 0.75 * q), k: K.from + (1 - K.from) * e, w: 1 }; }
  const q = (age - K.ms) / K.land; return { a: K.a * (1 - q), k: 1, w: 1 + 1.2 * (1 - q) };
}
function campJuiceBackStep(M, frac) {
  if (!M) return false;
  if (frac === null || frac === undefined || !(frac >= 0)) { M.low = false; return false; }
  if (frac < CAMPJBACK.half) { M.low = true; return false; }
  if (frac >= 1 && M.low) { M.low = false; return true; }
  return false;
}
function campJuiceBackAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]shieldback=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'shieldback', flag: 'shieldback',
  reset(s) { s.juice.back = { low: false, id: null, t0: -1e9, n: 0 }; },
  frame(s, dt, me, g) {
    const Q = s.juice.back, C = s.camp, K = CAMPJBACK; if (!Q) return;
    if (campJuiceBackAddrOff()) { Q.low = false; Q.t0 = -1e9; return; }
    const has = me && typeof campFShieldOn === 'function' && campFShieldOn(C, me) && typeof campFShieldFrac === 'function';
    if (!me || Q.id !== me.id) { Q.id = me ? me.id : null; Q.low = false; Q.t0 = -1e9; } // another ship: its shield's story starts again
    if (campJuiceBackStep(Q, has ? campFShieldFrac(me) : null)) { Q.t0 = C.t; Q.n++; }
    let age = C.t - Q.t0; if (campJuiceStill() && age >= 0 && age < K.ms) age = K.ms; // no motion wanted: only the blink where it lands
    const A = me ? campJuiceBackAt(age) : null; if (!A || !g || typeof g.strokeCircle !== 'function') return;
    const z = campJuiceUnit(s), len = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : 22, R = Math.max(len * K.k, K.min * z) * A.k;
    g.lineStyle(K.w * A.w * z, K.color, A.a);
    g.strokeCircle(me.x, me.y, R);
  },
  idle(s) { const Q = s.juice && s.juice.back; if (Q) { Q.low = false; Q.t0 = -1e9; } }
});
