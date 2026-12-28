// ---------- NO SCREEN SHAKE: the view moves only when he steers (Troy, 28 Dec 2026: "the shaking still takes place. fix it all.. make it smooth"; feature noshake) ----------
// Troy has asked for no shake three times. The Campaign shook the view from several different kinds of place, and a fix to one left the others:
//   1 THE CAMERA'S OWN SHAKE   about twenty calls of Phaser's camera.shake: a hit on the fighter he flies (by its size, src/camphurtcuesdraw.js), a kill's kick (src/campjuicekill.js,
//                              src/camppunchdraw.js, src/campsixdraw.js), the boost's kick (src/campboostkick.js), a shield hit on the cruiser and a torpedo's blast near the view
//                              (src/campshakenear.js), a big ship's end (src/campblastdraw.js), the ambush's alarm, the one-fight's hits, the warp of level 2 (src/campwarp.js), the
//                              clamps of the walk-in's landing (src/walklanding.js).
//   4 THE LAUNCH'S PICTURE     the clamps' thud jittered the whole launch picture up to 4 px for 0.7 s (src/walklaunchdraw.js).
//   2 THE FOLLOW'S OFFSET      a kill pushed the view 2 px toward it (src/campmoments.js) and a hit shoved it 6 px from the side it came (src/campjuiceshove.js). Both were written
//                              when the view followed softly and ask for twice the px; since the fighter he flies sits locked in the middle of the view (CAMPFEEL.center, 20 Dec)
//                              they arrive whole: 4 px and 12 px.
//   3 HIS OWN GUN              each shot kicks his fighter's PICTURE back up to 2 px for 90 ms (src/camppunchdraw.js). The view is locked on that picture, so the kick could not be
//                              seen on the ship: the whole world jumped instead, at every shot he fired.
// While the switch is on none of the four moves the view, in every scene of the Campaign (NOSHAKE.scenes; the Long Haul is not touched). What does not move the view stays: the flash
// on the hull, the red edge, the sparks, the rings, the sounds, the short hold of the fight on a kill.
// PICTURE ONLY: nothing of the sim is read by a rule or written. Switch: CAMP.flags.noshake (on), the N panel's row "No screen shake", ?noshake=0 is the game as it was, to the letter.
//   noShakeOn()            the switch                                   noShakeScene(key)       PURE: is that scene one of the Campaign's
//   noShakeStops(cam)      does this camera's shake not happen now       noShakeWrap(proto)      wraps a camera class's shake once: true when it did (the old one is kept and called while the switch is off)
//   noShakeNudge()         the kill's nudge and the hit's shove are not put on the view (src/campmoments.js, src/campjuiceshove.js ask)
//   noShakeRecoil()        his gun does not kick the picture the view is locked on (src/camppunchdraw.js asks)
const NOSHAKE = {
  scenes: ['Campaign', 'CampWarp', 'CampHub', 'WalkIn', 'WalkLaunch', 'DockFly', 'BayView'],   // the Campaign's scenes: a shake asked of a camera of one of these does not happen
  stopped: 0                                                                    // how many shakes were not made (a test and the console can read it; nothing else does)
};
function noShakeOn() { return typeof campFeatureOn === 'function' && campFeatureOn('noshake'); }
function noShakeScene(key) { return typeof key === 'string' && NOSHAKE.scenes.indexOf(key) >= 0; }
function noShakeKey(cam) { try { const s = cam && cam.scene, y = s && s.sys, t = y && y.settings; return t && typeof t.key === 'string' ? t.key : ''; } catch (e) { return ''; } }
function noShakeStops(cam) { return noShakeOn() && noShakeScene(noShakeKey(cam)); }
function noShakeWrap(proto) {
  if (!proto || typeof proto.shake !== 'function' || Object.prototype.hasOwnProperty.call(proto, '_noShakeWas')) return false;
  const was = proto.shake;
  proto._noShakeWas = was;
  proto.shake = function () { if (noShakeStops(this)) { NOSHAKE.stopped++; return this; } return was.apply(this, arguments); };
  return true;
}
const noShakeNudge = () => noShakeOn();
const noShakeRecoil = () => noShakeOn();
// the page's own camera class, once, as this file loads (the node harness has no Phaser: nothing is wrapped there, and a test wraps a class of its own)
try { if (typeof Phaser === 'object' && Phaser && typeof Phaser.VERSION === 'string' && Phaser.Cameras && Phaser.Cameras.Scene2D && Phaser.Cameras.Scene2D.Camera) noShakeWrap(Phaser.Cameras.Scene2D.Camera.prototype); } catch (e) { /* no camera class: nothing to wrap */ }
