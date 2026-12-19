// ---------- You shot a torpedo down: a bright double tick and a ring that snaps open where it was (night of 18 Dec 2026; Troy, going to sleep: "minor improvements ... for fighting ... just to make it that much more enjoyable") ----------
// Before: a torpedo shot down by the fighter he flies went off like any small kill (the blast and its sound); the kill confirm (src/campjuicekill.js) is for ships only, so the hardest and most useful shot of an
// escort, the one that saves the transport, was the one shot nothing answered.
// Now a torpedo that dies to HIS shot answers with two quick high ticks and a thin mint ring with six short rays that snaps open where it was and fades in CAMPJTORP.ms. A torpedo the turrets, the wing or a
// missile stopped is as it was. No kick of the view. With reduced motion the ring does not grow: it stands at its full size and fades.
// The picture and the sound only (src/campjuice.js): the sim's own events are read (a 'hit' on the torpedo names who fired; 'torpedo' with the stage 'shot' says it was shot down, in the same tick); nothing is
// written. Switch: CAMP.flags.torpdown (ON; set here, so the sim's table is not touched), ?torpdown=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceTorpMarkAt(age)      PURE: the ring at an age in ms: { a, r (screen px), ray (the rays' length, screen px) }, or null when it is over
const CAMPJTORP = {
  ms: 460, r: [6, 30], ray: 8, rays: 6, w: 2, color: 0x7df0c0, cap: 4, // the ring: how long, its radius from and to (screen px), the rays, the line; the mint of his own hits; the most kept
  note: { f: [1320, 1760], gap: 0.06, dur: [0.05, 0.1], vol: 0.045 },  // the two ticks: Hz, s between them, how long each is, their level before the effects volume
  same: 50                                                             // ms: the shot-down must follow his hit on it within this (they come in one tick of the sim)
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.torpdown === undefined) CAMP.flags.torpdown = true;
function campJuiceTorpMarkAt(age) {
  const K = CAMPJTORP; if (!(age >= 0) || age >= K.ms) return null;
  const q = age / K.ms, e = 1 - Math.pow(1 - q, 3);
  return { a: 1 - q, r: K.r[0] + (K.r[1] - K.r[0]) * e, ray: K.ray * (1 - 0.5 * q) };
}
function campJuiceTorpAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]torpdown=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'torpdown', flag: 'torpdown',
  reset(s) { s.juice.torp = { hit: { id: null, t: -1e9 }, marks: [], n: 0 }; },
  event(s, e, me) {
    const Q = s.juice.torp, C = s.camp, K = CAMPJTORP; if (!Q || !me || campJuiceTorpAddrOff()) return;
    if (e.type === 'hit' && e.by === me.id && e.id != null) { Q.hit.id = e.id; Q.hit.t = C.t; return; } // his last hit: on what, and when
    if (e.type !== 'torpedo' || e.stage !== 'shot' || e.id !== Q.hit.id || !(C.t - Q.hit.t >= 0 && C.t - Q.hit.t <= K.same)) return;
    Q.hit.id = null; Q.n++;
    if (Q.marks.length >= K.cap) Q.marks.shift();
    Q.marks.push({ x: e.x, y: e.y, t0: C.t });
    const N = K.note; campJuiceSound(t => { tone(t, 'triangle', N.f[0], N.f[0], N.dur[0], N.vol); tone(t + N.gap, 'triangle', N.f[1], N.f[1] * 0.99, N.dur[1], N.vol); });
  },
  frame(s, dt, me, g) {
    const Q = s.juice.torp, C = s.camp, K = CAMPJTORP; if (!Q || !Q.marks.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.marks.length - 1; i >= 0; i--) {
      const m = Q.marks[i], A = campJuiceTorpMarkAt(C.t - m.t0); if (!A) { Q.marks.splice(i, 1); continue; }
      if (!g) continue;
      const r = (still ? K.r[1] : A.r) * z, r1 = r + A.ray * z;
      g.lineStyle(K.w * z, K.color, A.a);
      g.strokeCircle(m.x, m.y, r);
      for (let k = 0; k < K.rays; k++) { const a = k * Math.PI * 2 / K.rays, c = Math.cos(a), sn = Math.sin(a); g.lineBetween(m.x + c * (r + 3 * z), m.y + sn * (r + 3 * z), m.x + c * (r1 + 3 * z), m.y + sn * (r1 + 3 * z)); }
    }
  }
});
