// ---------- REVIEW B7: A STEADIER VIEW (Troy said yes, 26 Dec 2026) ----------
// The zoom jumped: 1.51 to 0.28 when he came aboard, 0.5 to 1.06, and the big fight sat at about 0.7, where his own fighter is a speck. Two rules now, on the Campaign's camera only:
//   EASED   whatever the game asks for, the zoom on the glass goes to it smoothly: most of the way in CAMP.rvb.viewEase seconds (0.6), in the log of the zoom so in and out feel the same. A change his own
//           hand makes (the wheel, the zoom keys) is not slowed: for RVBVIEW.handMs after one the zoom is the game's own.
//   FLOOR   while he flies a fighter the view is no further out than CAMP.rvb.viewFloor (0.9), unless something asks for more room: the map, a cinematic, a glide to another ship or a place (the F key, a
//           peek, a pick), the drag's zoom about a point, or his own wheel or zoom keys (the floor is then his until he boards or the flight starts again).
// THE ONE-FIGHT TEST PAGE (?lab=1&onefight=1) keeps its own camera rules: no floor there (its fixed zoom is CAMPOF.cam.zoom); the ease still smooths it.
// Under reduced motion nothing is eased (the zoom is where the game puts it, at once); the floor still holds.
// THE CAMERA ONLY: src/camzoom.js camzoomFrame asks rvbViewZoom for the zoom to write, once a frame, after everything else has had its say. The sim is not read beyond which ship he flies and is never written.
// Switch: CAMP.flags.rvbview under the master (src/rvb.js). Pure on top (tests/review-b.mjs).
//   rvbViewFloor(z, floor, on)            PURE: the zoom the game asks for, held at the floor when it applies
//   rvbViewNext(shown, target, ms, ease)  PURE: the zoom on the glass after ms more, on its way from shown to target
//   rvbViewFloorOn(s)                     does the floor apply now
//   rvbViewHand()                         his own hand moved the zoom (the wheel and the zoom keys call it)
//   rvbViewZoom(s, c, z, ms)              the zoom to write this frame
const RVBVIEW = { handMs: 500, snap: 0.002, speed: 2.2, handAt: -1e9, handFree: false }; // ms after his own wheel or zoom key in which nothing is slowed; the share of the zoom under which it is there
const rvbViewClock = () => (typeof performance === 'object' && performance && typeof performance.now === 'function' ? performance.now() : Date.now());
function rvbViewHand() { RVBVIEW.handAt = rvbViewClock(); RVBVIEW.handFree = true; }
function rvbViewFloor(z, floor, on) { return on && floor > 0 && z < floor ? floor : z; }
function rvbViewNext(shown, target, ms, ease) {
  if (!(shown > 0) || !(target > 0)) return target;
  if (!(ease > 0) || !(ms > 0)) return ms > 0 ? target : shown;
  const d = Math.log(target / shown); if (Math.abs(d) < RVBVIEW.snap) return target;
  const k = 1 - Math.exp(-(ms / 1000) / (ease / 3)); // (three time constants in `ease` seconds: 95 percent of the way)
  const step = Math.min(Math.abs(d) * k, RVBVIEW.speed / ease * ms / 1000) * (d < 0 ? -1 : 1); // (and never faster than RVBVIEW.speed / ease a second, so a big change does not start with a jerk)
  const z = shown * Math.exp(step); return Math.abs(Math.log(target / z)) < RVBVIEW.snap ? target : z;
}
function rvbViewFloorOn(s) {
  const C = s && s.camp; if (!C || s.mode !== 'play' || s.mp || s.leaving || s.dead) return false;
  const me = typeof rvbFlown === 'function' ? rvbFlown(C) : null; if (!me || !(me.hp > 0) || me.kind !== 'fighter' || s.launchUnder === true) { RVBVIEW.handFree = false; return false; } // (aboard, or the launch picture: the floor is not his; the wheel's leave ends)
  if (RVBVIEW.handFree) return false;
  if (C.onefight && !C.onefight.game) return false;                   // the one-fight test page: its own camera
  if (C.m1cine && C.m1cine.on) return false;                          // a cinematic
  if ((s.peek && s.peek.zoom) || (s.focus && s.focus.zoom) || s.pickZoom || (s._cz && s._cz.anchor)) return false; // a glide, a peek, a pick, the drag's zoom
  return true;
}
function rvbViewZoom(s, c, z, ms) {
  if (!c) return z;
  if (!(typeof rvbOn === 'function' && rvbOn('rvbview')) || !s || !s.camp) { c.rvbZ = null; return z; }
  const K = typeof CAMP === 'object' && CAMP && CAMP.rvb ? CAMP.rvb : {}, target = rvbViewFloor(z, +K.viewFloor, rvbViewFloorOn(s));
  const cut = c.rvbZ == null || !(c.rvbZ > 0) || s.leaving || s.dead || (typeof rvbStill === 'function' && rvbStill()) || rvbViewClock() - RVBVIEW.handAt < RVBVIEW.handMs;
  c.rvbZ = cut ? target : rvbViewNext(c.rvbZ, target, ms, +K.viewEase);
  return c.rvbZ;
}
