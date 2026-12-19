// ---------- The view shakes for what is NEAR what you are looking at, not for a hit on the cruiser a long way off (night of 18 Dec 2026; Troy, going to sleep: "minor improvements ... for fighting ... just to make it that much more enjoyable") ----------
// Before: every shot the cruiser's shield took shook the view (60 ms), and so did a torpedo going off within 400 px of her (260 ms), WHEREVER the view was. In Mission 1 she guards the transport and takes fire for
// most of the ambush while he flies Hale at the torpedo boats a screen or more away: his view trembled for hits he could not see, while he was aiming.
// Now those two shakes are scaled by how far the thing is from the middle of the view: whole while it is well on the screen (within CAMPSHAKENEAR.full of the distance to the screen's corner), less toward the
// edge, nothing beyond CAMPSHAKENEAR.none of it. A shake is never stronger than CAMPSHAKENEAR.cap, and with reduced motion (src/campmoments.js campMomentsStill) these two do not shake at all.
// Flying the cruiser the view is on her, so her hits shake it exactly as before. The hit on the ship he flies, the kill's kick, the boost's kick, the cruiser's death and the rival's ram are not touched.
// The picture only: the camera and the view are read; nothing of the sim is read by a rule or written. Switch: CAMP.flags.shakenear (ON; set here, so the sim's table is not touched), ?shakenear=0 in the address;
// off, the two shakes are the plain ones they were.
//   campShakeNearK(d, corner)             PURE: the share of a shake for a thing d world px from the middle of a view whose corner is `corner` world px from its middle: 1 near, 0 far
//   campShakeNearOn()                     the switch, and the address
//   campShakeNear(scene, x, y, ms, k)     shake the scene's view for something at (x, y): the strength it shook with (0: not at all)
const CAMPSHAKENEAR = { full: 0.5, none: 1.25, cap: 0.006, least: 0.0005 }; // shares of the distance to the screen's corner; the strongest shake these give; under `least` it is not worth a shake
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.shakenear === undefined) CAMP.flags.shakenear = true;
function campShakeNearK(d, corner) {
  const K = CAMPSHAKENEAR; if (!(d >= 0) || !(corner > 0)) return 1; // no place or no view to measure: the whole shake, as before
  const q = d / corner; return q <= K.full ? 1 : q >= K.none ? 0 : 1 - (q - K.full) / (K.none - K.full);
}
function campShakeNearOn() {
  let on = typeof campFlag === 'function' && campFlag('shakenear');
  try { if (on && typeof location !== 'undefined' && location && /[?&]shakenear=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function campShakeNear(scene, x, y, ms, k) {
  const cam = scene && scene.cameras && scene.cameras.main; if (!cam || typeof cam.shake !== 'function') return 0;
  if (!campShakeNearOn()) { cam.shake(ms, k); return k; }
  if (typeof campMomentsStill === 'function' && campMomentsStill()) return 0;
  const z = cam.zoom > 0 ? cam.zoom : 1, w = cam.width > 0 ? cam.width : (typeof W === 'number' ? W : 1280), h = cam.height > 0 ? cam.height : (typeof H === 'number' ? H : 720);
  const eye = scene.camp && typeof campEye === 'function' ? campEye(scene.camp) : null, mid = cam.midPoint && isFinite(cam.midPoint.x) && isFinite(cam.midPoint.y) ? cam.midPoint : eye;
  const d = mid && isFinite(x) && isFinite(y) ? Math.hypot(x - mid.x, y - mid.y) : NaN, out = Math.min(CAMPSHAKENEAR.cap, k * campShakeNearK(d, Math.hypot(w, h) / 2 / z));
  if (!(out >= CAMPSHAKENEAR.least)) return 0;
  cam.shake(ms, out); return out;
}
