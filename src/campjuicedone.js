// ---------- A click order that is done says so: a ring closes on the ship and a tick shows over it (card space-game-critic3-12dec; Troy, 12 Dec 2026: "keep going": the same brief as the night) ----------
// Before: a click order (click Hale or the cruiser, then a target: src/campclickord.js) showed itself while it stood (the dashed line, the ring on its target) and was simply gone when it was over. Seen in the walk:
// Hale, sent at a torpedo boat, killed it in two seconds, the line went, and he coasted to a stop while the convoy flew on. Nothing in that moment said "done: he is waiting for you".
// Now, when Hale's click order ends BY ITSELF (the hostile is dead, the point is reached, the rock is cut), or the cruiser's trip that a click gave is over, a thin mint ring closes onto that ship, a small tick is
// drawn over it for CAMPJDONE.ms, and one quiet rising note sounds, a beat (CAMPJDONE.wait) after the order ended so it is not lost in the kill's own marks (half the level of the game's other beeps; nobody has heard it). Not when his own hand ended the order (a flight key: the "Flying Hale" line says
// that), not when another order replaced it, not when the ship was lost.
// The picture and the sound only (src/campjuice.js): Hale's is read from the sim's own event (clickord, end, done), the cruiser's from the click orders' state each frame; nothing is written. With reduced motion
// the ring does not close: it blinks at its place.
// Switch: CAMP.flags.orderdone (the N panel, View), ?orderdone=0 in the address, and ?juice=0 with the rest of the feel pieces. Off: as before.
//   campJuiceDoneAt(age)            PURE: the mark at an age in ms: { a (strength), k (the ring's radius over the ship's ring), tick (0..1: how much of the tick is drawn) }, or null when it is over
//   campJuiceDoneCruiser(was, S, nav)   PURE: did the cruiser's click order just end by itself: it stood the frame before (was), is gone now, no new order was given, and no trip is on
const CAMPJDONE = {
  ms: 700,                                   // the mark's life
  wait: 320,                                 // ms after the order ends before the mark begins: the kill that ended it has its own marks and notes, and this is the beat after them
  from: 2.1, to: 1,                          // the ring closes from this many times the ship's ring to this
  k: 0.8, min: 15,                           // the ship's ring: its radius over the ship's drawn length; never under this many screen px (the order ring's own)
  w: 1.5, a: 0.85,                           // the line's width in screen px and its strength at first
  tick: 7, up: 1.5,                          // the tick's size in screen px, and how far over the ship it sits (in ship rings)
  draw: 0.3,                                 // the tick is drawn over this share of the life, then stays and fades
  color: 0x7af0c8,                           // the mint of the player's own marks
  note: [620, 0.05, 0.02, 250]               // the sound: Hz, seconds, level (the game's beeps are 0.04), the rise in Hz
};
function campJuiceDoneAt(age) {
  const K = CAMPJDONE; if (!(age >= 0) || age >= K.ms) return null;
  const q = age / K.ms, e = 1 - (1 - q) * (1 - q) * (1 - q);
  return { a: K.a * (1 - q * q), k: K.from + (K.to - K.from) * e, tick: Math.min(1, q / K.draw) };
}
const campJuiceDoneCruiser = (was, S, nav) => !!was && !!S && !S.cruiser && S.n === was.n && !(nav && nav.on);
function campJuiceDoneAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]orderdone=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceDoneMark(s, id) {
  const Q = s.juice.done, K = CAMPJDONE; if (!Q || !id) return false;
  Q.list = Q.list.filter(m => m.id !== id); Q.list.push({ id, t0: s.camp.t + K.wait, heard: false }); Q.n++;
  return true;
}
campJuicePart({
  id: 'orderdone', flag: 'orderdone',
  reset(s) { s.juice.done = { list: [], n: 0, was: null }; },
  event(s, e, me) { if (e.type === 'clickord' && e.stage === 'end' && e.why === 'done' && e.who === 'hale' && me && s.mode === 'play' && !campJuiceDoneAddrOff()) campJuiceDoneMark(s, me.id); },
  frame(s, dt, me, g) {
    const Q = s.juice.done, C = s.camp, K = CAMPJDONE; if (!Q) return;
    if (campJuiceDoneAddrOff() || s.mode !== 'play') { Q.list.length = 0; Q.was = null; return; }
    const S = C.clickord || null;
    if (campJuiceDoneCruiser(Q.was, S, C.nav) && C.carrier && C.carrier.hp > 0) campJuiceDoneMark(s, C.carrier.id);
    Q.was = S && S.cruiser ? { n: S.n } : null;
    if (!Q.list.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.list.length - 1; i >= 0; i--) {
      const m = Q.list[i], u = C.by && C.by[m.id]; if (C.t < m.t0 && u && u.hp > 0) continue; // its beat has not come
      const A = campJuiceDoneAt(C.t - m.t0);
      if (!A || !u || !(u.hp > 0)) { Q.list.splice(i, 1); continue; }
      if (!m.heard) { m.heard = true; if (typeof beep === 'function') { try { beep(K.note[0], K.note[1], 'triangle', K.note[2], K.note[3]); } catch (e) { /* no sound: the mark is the message */ } } }
      if (!g || typeof g.strokeCircle !== 'function') continue;
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, R = Math.max(len * K.k, K.min * z);
      g.lineStyle(K.w * z, K.color, A.a); g.strokeCircle(u.x, u.y, R * (still ? 1 : A.k));
      const t = K.tick * z, cx = u.x, cy = u.y - R * K.up - t, p = still ? 1 : A.tick; // the tick: a short stroke down to its corner, then a long one up
      const a = Math.min(1, p / 0.4), b = Math.max(0, (p - 0.4) / 0.6);
      g.lineBetween(cx - t, cy, cx - t + t * 0.7 * a, cy + t * 0.7 * a);
      if (b > 0) g.lineBetween(cx - t * 0.3, cy + t * 0.7, cx - t * 0.3 + t * 1.5 * b, cy + t * 0.7 - t * 1.5 * b);
    }
  },
  idle(s) { const Q = s.juice && s.juice.done; if (Q) { Q.list.length = 0; Q.was = null; } }
});
