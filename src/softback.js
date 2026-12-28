// ---------- THE CAMERA GLIDES BACK AFTER A CINEMATIC, AND NOTHING FIGHTS THE STORY FOR IT (Troy, 28 Dec 2026: "fix it all.. make it smooth"; feature softback) ----------
// The story flies the camera through a cinematic (C.m1cam, src/m1scene.js m1camFrame: the opening jump of 1.1, the hail, the slip to Ceres). Two rough edges, both found by reading:
//   AT ITS START  the story takes the stick the same tick, so the eye changes to the cruiser, and the scene started the cockpit's 0.4 s glide to the cruiser (and the hand-back ring)
//                 while the story's own shot began. The two wrote the camera together, and when the glide landed it took the follow, which the story took back the frame after: Phaser's
//                 startFollow puts the camera ON its target at once, so the view jumped from the cruiser to the story's shot (85 px at the opening jump, 0.4 s into the spool).
//   AT ITS END    the story's camera chased the ship he flies and, within 140 px of it (or after 1.5 s), handed over with startFollow: the same jump, up to 140 px of the world, on the
//                 frame the bars lift. Since the fighter he flies is locked in the middle of the view (CAMPFEEL.center) nothing softens it.
// While the switch is on: an eye change while the story has the camera starts no glide and no ring (the story's shot is the only writer), and when the story lets go the view comes home
// by the cockpit's own glide (src/campcockpitcam.js: 0.4 s, eased in and out, from where the view IS to where the ship is NOW, landing exactly on it), which then starts the follow.
// The zoom goes back as before (the wheel's own ease). With reduced motion, or a ship the glide cannot find, the old hand-over is used. CAMERA ONLY: nothing of the sim is read by a rule or written.
// Switch: CAMP.flags.softback (on), ?softback=0 is the camera as it was.
//   softBackOn()                       the switch
//   softBackHolds(scene)               the story has the camera now: an eye change starts no glide (src/campcockpitcam.js campCamEye asks)
//   softBackBegin(scene)               the story takes the camera: a glide of the cockpit's that still runs is ended (true when one was)
//   softBackTake(scene, cam, e, sp)    the story has let go: true when the cockpit's glide brings the view home to the ship e (it is started here unless one to e already runs); false: the caller hands over as it did
function softBackOn() { return typeof campFeatureOn === 'function' && campFeatureOn('softback'); }
function softBackHolds(scene) { const C = scene && scene.camp; return !!C && !!C.m1cam && C.m1cam.on === true && softBackOn(); }
function softBackBegin(scene) { if (!softBackOn() || !scene || typeof campCamState !== 'function') return false; const X = campCamState(scene); if (!X.glide) return false; X.glide = null; return true; }
function softBackTake(scene, cam, e, sp) {
  if (!softBackOn() || !scene || !cam || !e || !sp || typeof cam.stopFollow !== 'function') return false;
  if (typeof campCamState !== 'function' || typeof campCamMid !== 'function' || typeof campCamFrame !== 'function') return false;
  if (typeof campCamReduced === 'function' && campCamReduced()) return false;
  const C = scene.camp; if (!C || !C.by || C.by[e.id] !== e || !(e.hp > 0) || scene.panned) return false;
  const X = campCamState(scene);
  if (!X.glide || X.glide.id !== e.id) { const mid = campCamMid(cam); cam.stopFollow(); X.glide = { id: e.id, from: { x: mid.x, y: mid.y }, t: 0 }; }
  else if (cam._follow) cam.stopFollow();   // (a glide to him already runs, begun when the stick came back: it is the one writer now)
  return true;
}
