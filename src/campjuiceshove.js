// ---------- A hit on you shoves the view away from the side it came from (card space-game-night-polish-12dec; the feel log's row 6, docs/night/feel-12dec.md) ----------
// Before: a hit on the fighter he flies shook the view the same way from every side (the shake, the blink, the clank): it said THAT he was hit, not FROM WHERE.
// Now the view is pushed a few px along the way the shot was going (away from the side it came from) and comes back in under a fifth of a second: a hit from the left pushes the view right. A hit the shield took whole pushes less.
// It does not stack with the kill's kick: no shove starts while the moments' nudge toward a kill is live or within CAMPJSHOVE.kill ms of his own kill, a kill of his ends a shove that is running, and a second hit inside
// CAMPJSHOVE.gap ms does not start another (a burst is one push, not a rattle). Only for the fighter he flies; with reduced motion, none.
// The picture only (src/campjuice.js): the sim's 'hit' event is read (a: the way the shot came from), nothing is written. THE CAMERA'S FOLLOW OFFSET HAS ONE OWNER, src/campmoments.js campMomentsOffset: this file writes no offset, it only
// answers campJuiceShoveOffset, which that sum asks for. The shove's clock is the scene's own (it is over by itself: a piece that was switched off leaves nothing behind). Switch: CAMP.flags.hitshove (the N panel, Systems), ?juice=0.
//   campJuiceShoveAt(age)            PURE: the push at an age in ms, 0 to 1: out fast (a quarter of its time), back slower; 0 outside its time
//   campJuiceShoveDir(a)             PURE: the unit vector the view is pushed along for a hit that came from the angle a (the event's own): away from it; null with no angle
//   campJuiceShoveTake(Q, now, e, block)   PURE: does this hit start a shove (Q.sh is written); block: a kill's kick or nudge is live
//   campJuiceShoveOffset(s)          the view's push now in world px { x, y }, or null: read by campMomentsOffset
const CAMPJSHOVE = {
  px: 6,                                     // screen px the view is pushed at the most
  gain: 2,                                   // the follow's own lag (0.12) takes about half of a push this short, so the offset asked for is `gain` times the px (as the kill's nudge does)
  ms: 190,                                   // the whole push, out and back
  out: 0.25,                                 // the share of its time it takes to go out
  shield: 0.6,                               // a hit the shield took whole pushes this share
  gap: 110,                                  // ms: a hit this soon after a shove began does not start another
  kill: 160                                  // ms after his own kill (the kick of the view) in which no shove starts
};
function campJuiceShoveAt(age) {
  const K = CAMPJSHOVE; if (!(age >= 0) || age >= K.ms) return 0;
  const p = age / K.ms;
  return p < K.out ? Math.sin(Math.PI / 2 * p / K.out) : Math.cos(Math.PI / 2 * (p - K.out) / (1 - K.out));
}
const campJuiceShoveDir = a => (typeof a === 'number' && isFinite(a) ? { x: -Math.cos(a), y: -Math.sin(a) } : null);
function campJuiceShoveTake(Q, now, e, block) {
  const K = CAMPJSHOVE, d = e ? campJuiceShoveDir(e.a) : null; if (!Q || !d || block) return false;
  if (Q.sh && now - Q.sh.t0 >= 0 && now - Q.sh.t0 < K.gap) return false;
  Q.sh = { x: d.x, y: d.y, k: e.hull ? 1 : K.shield, t0: now };
  return true;
}
const campJuiceShoveNow = s => (s && s.time && typeof s.time.now === 'number' ? s.time.now : s && s.camp ? s.camp.t : 0); // the scene's own clock (it runs on while the battle's pace is slowed, and a stepped test steps it)
function campJuiceShoveOffset(s) {
  const Q = s && s.juice && s.juice.shove, h = Q && Q.sh; if (!h || !campJuiceOn('hitshove')) return null;
  if (typeof noShakeNudge === 'function' && noShakeNudge()) return null; /* no screen shake (src/noshake.js): a hit does not shove the view */
  const n = campJuiceShoveAt(campJuiceShoveNow(s) - h.t0); if (!(n > 0)) return null;
  const cam = s.cameras && s.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, m = n * h.k * CAMPJSHOVE.px * CAMPJSHOVE.gain / z, o = Q.o;
  o.x = h.x * m; o.y = h.y * m; return o;
}
campJuicePart({
  id: 'hitshove', flag: 'hitshove',
  reset(s) { s.juice.shove = { sh: null, o: { x: 0, y: 0 } }; },
  event(s, e, me) {
    const Q = s.juice.shove, C = s.camp; if (!Q || !me) return;
    if (e.type === 'boom' && e.by === me.id) { Q.sh = null; return; } // his own kill: the kick has the view (src/campjuicekill.js), a shove that is running ends
    if (e.type !== 'hit' || e.id !== me.id || campJuiceStill()) return;
    const K = s.juice.kill, M = s.hud && s.hud.mom, block = !!(M && M.nudge) || !!(K && K.note && C.t - K.note.at >= 0 && C.t - K.note.at < CAMPJSHOVE.kill);
    campJuiceShoveTake(Q, campJuiceShoveNow(s), e, block);
  },
  idle(s) { if (s.juice && s.juice.shove) s.juice.shove.sh = null; }
});
