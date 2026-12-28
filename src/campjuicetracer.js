// ---------- Your own shots carry a short bright tail (night of 18 Dec 2026; Troy, going to sleep: "minor improvements ... for fighting ... just to make it that much more enjoyable") ----------
// Before: a shot of the fighter he flies was the same small mint bolt as every shot of Pim, Noor and the cruiser's turrets. With four friendly guns on one hostile he could not tell his own stream from theirs, so
// he could not walk his fire onto a turning target by eye.
// Now each shot of the fighter HE flies draws a thin tail behind it along its flight: CAMPJTRACER.len px on the screen (it keeps that size as the view goes out), a faint wide line under a brighter thin one, in
// the mint of his own hits. The tail never reaches back past his own ship (a shot just fired has a short one). Nobody else's shots have it; a weapon ladder shot and the beam keep their own pictures.
// The tail is part of the bolt, not a new movement, so it stays with reduced motion. The picture only (src/campjuice.js): the sim's shots are read (place, speed, whose), nothing is written, nothing is kept.
// Switch: CAMP.flags.mytracer (ON; set here, so the sim's table is not touched), ?mytracer=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceTracerIs(b, me)        PURE: is this shot one of his that gets a tail
//   campJuiceTracerSeg(b, me, z)    PURE: the tail of the shot b when a screen px is z world px: { x0, y0 (at the shot), x1, y1 (its end) }, or null (not his, or too near his ship to have one)
const CAMPJTRACER = {
  len: 22, clear: 12, least: 4,              // screen px: the tail's length; it ends this far from his ship's middle at the nearest; a tail shorter than `least` is not drawn
  wide: [3.2, 0.16], thin: [1.3, 0.55],      // the two lines: [width in screen px, strength]
  color: 0x7df0c0, cap: 40                   // the mint of his own hits (src/campjuicehit.js); the most tails drawn in a frame
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.mytracer === undefined) CAMP.flags.mytracer = true;
const campJuiceTracerIs = (b, me) => !!(b && me && !b.dead && b.from === me.id && b.team === 'earth' && !b.beam && !(b.tier > 1));
function campJuiceTracerSeg(b, me, z) {
  if (!campJuiceTracerIs(b, me)) return null;
  const K = CAMPJTRACER, u = z > 0 ? z : 1, sp = Math.hypot(b.vx || 0, b.vy || 0), ux = sp > 1 ? b.vx / sp : Math.cos(b.rot || 0), uy = sp > 1 ? b.vy / sp : Math.sin(b.rot || 0);
  const len = Math.min(K.len * u, Math.hypot(b.x - me.x, b.y - me.y) - K.clear * u); if (!(len >= K.least * u)) return null;
  return { x0: b.x, y0: b.y, x1: b.x - ux * len, y1: b.y - uy * len };
}
function campJuiceTracerAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]mytracer=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'mytracer', flag: 'mytracer',
  reset(s) { s.juice.tracer = { n: 0 }; },
  frame(s, dt, me, g) {
    const Q = s.juice.tracer, C = s.camp, K = CAMPJTRACER; if (!Q) return; Q.n = 0;
    if (!me || !g || !C.bullets || !C.bullets.length || campJuiceTracerAddrOff()) return;
    if (typeof cineFxOn === 'function' && cineFxOn(s)) return; /* the cinematic look's bolt is its own streak */
    const z = campJuiceUnit(s), segs = [];
    for (let i = 0; i < C.bullets.length && segs.length < K.cap; i++) { const q = campJuiceTracerSeg(C.bullets[i], me, z); if (q) segs.push(q); }
    if (!segs.length) return;
    g.lineStyle(K.wide[0] * z, K.color, K.wide[1]); segs.forEach(q => g.lineBetween(q.x0, q.y0, q.x1, q.y1));
    g.lineStyle(K.thin[0] * z, K.color, K.thin[1]); segs.forEach(q => g.lineBetween(q.x0, q.y0, q.x1, q.y1));
    Q.n = segs.length;
  }
});
