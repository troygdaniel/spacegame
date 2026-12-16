// ---------- The fleet answers an order: a ring on each ship that takes it (card space-game-night-critic2-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: Q then 1 (Fly to the goal), 2 (With me), 3 (Defend the cruiser) or 4 (Dock) changed a small word at the top left and, some seconds later, where the ships were. In the moment of the key nothing on the
// ships themselves said that the order had been heard, or by whom.
// Now, as a fleet order is taken, a thin mint ring opens on each ship that obeys it (the cruiser and the pilots of the wing; Hale's own fighter when the order flies him too) and fades in a third of a second, the
// nearest ship to him first and the others a moment later, like an answer passed down the line. Once an order; the same order given again while it stands is not told twice.
// The picture only (src/campjuice.js): the fleet orders' own state is read each frame (which order stands, whether it flies Hale: src/campfleetq.js); nothing is written. Only on a page with the fleet orders (the
// lab and the lane pages). With reduced motion the ring does not open: it blinks at its place. No sound.
// Switch: CAMP.flags.orderping (the N panel, View), ?orderping=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuicePingAt(age)             PURE: a ring at an age in ms: { a (strength), k (its radius over the ship's) }, or null before it starts and when it is over
//   campJuicePingKey(fq)             PURE: the order that stands, as one word (the mode, and whether it flies Hale), or '' with no fleet orders
//   campJuicePingNew(was, now)       PURE: is `now` a new order to tell after `was`: the mode changed, or it now flies Hale and did not (a key that only takes his stick back is not an order)
//   campJuicePingDelay(d)            PURE: ms a ship d px from him waits before its ring opens
const CAMPJPING = {
  ms: 340,                                   // a ring's life
  from: 0.7, to: 1.7,                        // it opens from this share of the ship's ring to this
  k: 0.8, min: 15,                           // the ship's ring: its radius over the ship's drawn length; never under this many screen px (the shield flash's own)
  w: 1.5, a: 0.8,                            // the ring's width in screen px and its strength at first
  per: 0.12, most: 420,                      // ms of waiting for each px from him, and the most a ship waits
  color: 0x7af0c8                            // the mint of the player's own marks (the hit mark, the kill's ticks)
};
function campJuicePingAt(age) { const K = CAMPJPING; if (!(age >= 0) || age >= K.ms) return null; const q = age / K.ms; return { a: K.a * (1 - q), k: K.from + (K.to - K.from) * (1 - (1 - q) * (1 - q)) }; }
const campJuicePingKey = fq => (fq && fq.mode ? String(fq.mode) + (fq.home && fq.home !== 'near' && fq.home !== 'auto' ? '+hale' : '') : '');
function campJuicePingNew(was, now) {
  if (!now || was === undefined || was === null || was === now) return false; // (the first look at a battle tells nothing: the order it starts with was not given by him)
  const m0 = String(was).split('+')[0], m1 = now.split('+')[0];
  return m0 !== m1 || (now.indexOf('+hale') > 0 && String(was).indexOf('+hale') < 0);
}
const campJuicePingDelay = d => Math.min(CAMPJPING.most, Math.max(0, (+d || 0) * CAMPJPING.per));
function campJuicePingAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]orderping=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'orderping', flag: 'orderping',
  reset(s) { s.juice.ping = { key: null, list: [], n: 0 }; },
  frame(s, dt, me, g) {
    const Q = s.juice.ping, C = s.camp, K = CAMPJPING; if (!Q) return;
    const on = typeof campFleetQOn === 'function' && campFleetQOn(C) && !campJuicePingAddrOff() && s.mode === 'play';
    const key = on ? campJuicePingKey(C.fq) : '';
    if (on && campJuicePingNew(Q.key, key)) { // a new order: a ring for each ship that takes it
      const eye = me || C.carrier, ships = [C.carrier].concat(typeof campFleetQPilots === 'function' ? campFleetQPilots(C) : []); if (me && key.indexOf('+hale') > 0) ships.push(me);
      Q.list.length = 0; Q.n++;
      ships.forEach(u => { if (u && u.hp > 0 && !u.docked && Q.list.every(m => m.id !== u.id)) Q.list.push({ id: u.id, t0: C.t + (u === me ? 0 : campJuicePingDelay(Math.hypot(u.x - eye.x, u.y - eye.y))) }); });
    }
    if (on || key === '') Q.key = on ? key : null;
    if (!Q.list.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.list.length - 1; i >= 0; i--) {
      const m = Q.list[i], u = C.by && C.by[m.id], age = C.t - m.t0;
      if (age < 0) continue; // its turn has not come
      const A = campJuicePingAt(age);
      if (!A || !u || !(u.hp > 0)) { Q.list.splice(i, 1); continue; }
      if (!g || typeof g.strokeCircle !== 'function') continue;
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, R = Math.max(len * K.k, K.min * z) * (still ? 1 : A.k);
      g.lineStyle(K.w * z, K.color, A.a); g.strokeCircle(u.x, u.y, R);
    }
  },
  idle(s) { const Q = s.juice && s.juice.ping; if (Q) { Q.list.length = 0; Q.key = null; } }
});
