// ---------- SMOOTH CAMERA: the flight's pictures are not snapped to whole pixels (Troy, 28 Dec 2026: "the shaking still takes place. fix it all.. make it smooth"; feature smoothcam) ----------
// Phaser 3.80 rounds every corner of every picture to a whole pixel while a camera's roundPixels is true, and it is true for every camera unless the game says otherwise (and
// startFollow(sprite, true, ...) sets it again at every follow). At a zoom of 1 that is harmless. The flight is drawn at 0.5 to 2.4, and the view glides: so each ship, rock and
// star ticked a pixel at its own moment while the view moved slowly, a turning ship's four corners snapped one by one (its picture swam), and the ship the view is locked on
// trembled against the world. It reads as a fine shake that no shake switch stops.
// While the switch is on the two cameras that draw the flight (the world's and the sky's under it, src/camzoom.js) do not round; the HUD's camera still does (its words stay crisp).
// It is put right before each frame is drawn (the scene's prerender event), after anything the frame did to the cameras. PICTURE ONLY: nothing of the sim is read or written.
// Switch: CAMP.flags.smoothcam (on), the N panel's row, ?smoothcam=0 is the drawing as it was (the cameras round again from the next frame).
//   smoothCamOn()               the switch
//   smoothCamApply(cz, on)      PURE on what it is given: the world's and the sky's camera of cz ({ main, bg, ui }) round (on false) or do not (on true); the HUD's is never written. How many it changed
//   smoothCamInstall(scene)     from the Campaign scene's create(), after camzoomSetup: the frame's hook, taken off when the scene shuts down
function smoothCamOn() { return typeof campFeatureOn === 'function' && campFeatureOn('smoothcam'); }
function smoothCamApply(cz, on) {
  if (!cz) return 0; let n = 0; const want = !on;
  if (cz.main && cz.main.roundPixels !== want) { cz.main.roundPixels = want; n++; }
  if (cz.bg && cz.bg.roundPixels !== want) { cz.bg.roundPixels = want; n++; }
  return n;
}
function smoothCamInstall(scene) {
  if (!scene || !scene.events || typeof scene.events.on !== 'function' || !scene._cz) return false;
  let touched = false;
  const frame = () => { const on = smoothCamOn(); if (on || touched) { smoothCamApply(scene._cz, on); touched = on; } };   // (off from the start: the cameras are never written)
  const off = () => { scene.events.off('prerender', frame); };
  scene.events.on('prerender', frame); scene.events.once('shutdown', off);
  return true;
}
