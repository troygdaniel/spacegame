// ---------- One more burst: a hostile your shot has left nearly dead says so (Troy, 19 Dec 2026, before a nap: "improve mission one to make it more enjoyable to play, to shoot ... whatever micro user delights") ----------
// Before: every hit of the fighter he flies answered the same (the tick and the mint X of src/campjuicehit.js), whether the ship had nine tenths of its hull or a sliver; whether to stay on it for one more
// burst or break off was a guess, or a look away at a thin bar.
// Now the hit of HIS that first takes a hostile's hull under CAMPJFINISH.under of its whole cracks (a short low snap under the tick) and a white ring snaps IN onto the ship; and each hit of his on it after
// that draws a second, white X just outside the mint one while it lives. Once a ship for the crack and the ring. Only for the fighter he flies, only for a hit that got through to the hull.
// The picture and the sound only (src/campjuice.js): the sim's 'hit' event and the ship's hull are read, nothing is written, no random number is drawn. With reduced motion the ring does not close: it blinks.
// Switch: CAMP.flags.finishmark (ON; set here, so the sim's table is not touched), ?finishmark=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceFinishIs(u)          PURE: is this ship nearly dead (alive, and under the share of its whole hull)
//   campJuiceFinishRingAt(age)    PURE: the ring at an age in ms: { a, r (screen px outside the hull) }, or null when it is over
//   campJuiceFinishXAt(age)       PURE: the white X at an age in ms: { a }, or null when it is over
const CAMPJFINISH = {
  under: 0.3,                                // the share of its whole hull a ship is nearly dead under
  ring: { ms: 260, r: [30, 6], w: 2 },       // the ring: its life, from how far out to how near the hull (screen px), its width
  x: { ms: 180, r: 12, len: 7, w: 2 },       // the white X: its life, px outside the hull's edge, the ticks' length and width (the mint X of the hit mark is at 5)
  crack: { f: [210, 90], dur: 0.07, vol: 0.06, noise: 0.03 }, // the crack: a short falling low note and a snap of noise
  color: 0xffffff, cap: 8
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.finishmark === undefined) CAMP.flags.finishmark = true;
const campJuiceFinishIs = u => !!u && u.hp > 0 && u.maxHp > 0 && u.hp < u.maxHp * CAMPJFINISH.under;
function campJuiceFinishRingAt(age) { const R = CAMPJFINISH.ring; if (!(age >= 0) || age >= R.ms) return null; const q = age / R.ms, e = 1 - Math.pow(1 - q, 3); return { a: 0.9 * (1 - q * q), r: R.r[0] + (R.r[1] - R.r[0]) * e }; }
function campJuiceFinishXAt(age) { const X = CAMPJFINISH.x; if (!(age >= 0) || age >= X.ms) return null; const q = age / X.ms; return { a: 1 - q * q }; }
function campJuiceFinishAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]finishmark=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'finishmark', flag: 'finishmark',
  reset(s) { s.juice.finish = { told: {}, rings: [], xs: [], n: 0 }; },
  event(s, e, me) {
    const Q = s.juice.finish, C = s.camp, K = CAMPJFINISH; if (!Q || e.type !== 'hit' || !me || e.by !== me.id || e.side !== 'own' || e.hull !== true || e.id === me.id || campJuiceFinishAddrOff()) return;
    const u = C.by && C.by[e.id]; if (!u || u.team !== 'alien' || u.kind === 'torpedo' || !campJuiceFinishIs(u)) return;
    if (!Q.told[u.id]) { // the first time: the crack and the ring
      Q.told[u.id] = true; Q.n++;
      if (Q.rings.length >= K.cap) Q.rings.shift();
      Q.rings.push({ id: u.id, t0: C.t });
      const N = K.crack; campJuiceSound(t => { tone(t, 'square', N.f[0], N.f[1], N.dur, N.vol * 0.5); burst(t, 0.04, N.noise, 'bandpass', 900, 400, 1.2); });
      return;
    }
    const old = Q.xs.findIndex(m => m.id === u.id); if (old >= 0) Q.xs.splice(old, 1);
    if (Q.xs.length >= K.cap) Q.xs.shift();
    Q.xs.push({ id: u.id, t0: C.t });
  },
  frame(s, dt, me, g) {
    const Q = s.juice.finish, C = s.camp, K = CAMPJFINISH; if (!Q || (!Q.rings.length && !Q.xs.length)) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.rings.length - 1; i >= 0; i--) {
      const m = Q.rings[i], A = campJuiceFinishRingAt(C.t - m.t0), u = C.by && C.by[m.id]; if (!A || !u || !(u.hp > 0)) { Q.rings.splice(i, 1); continue; }
      if (!g) continue;
      g.lineStyle(K.ring.w * z, K.color, A.a); g.strokeCircle(u.x, u.y, (u.r || 8) + (still ? K.ring.r[1] : A.r) * z);
    }
    for (let i = Q.xs.length - 1; i >= 0; i--) {
      const m = Q.xs[i], A = campJuiceFinishXAt(C.t - m.t0), u = C.by && C.by[m.id]; if (!A || !u || !(u.hp > 0)) { Q.xs.splice(i, 1); continue; }
      if (!g) continue;
      const inner = (typeof campJuiceHitInner === 'function' ? campJuiceHitInner(s, u, z) : (u.r || 8) + 5 * z) + (K.x.r - 5) * z, r1 = inner + K.x.len * z; // just outside the hit mark's own ticks
      g.lineStyle(K.x.w * z, K.color, A.a);
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); g.lineBetween(u.x + c * inner, u.y + sn * inner, u.x + c * r1, u.y + sn * r1); }
    }
  }
});
