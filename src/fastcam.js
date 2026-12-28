// ---------- A CINEMATIC HE HAS SEEN, RUN THROUGH FAST: THE VIEW MAKES ONE SMOOTH MOVE (Troy, 28 Dec 2026: the shaking "after i kill the first 3 enemies in 1.1"; feature fastcam) ----------
// A cinematic he has already seen is not played again: the battle runs through it at about twenty times the pace, with no words (src/rvstick.js, C.rvFast: the hail of 1.1, 55 s, in about 3).
// But the story still flew its camera through every shot of it (C.m1cam, src/m1scene.js m1camFrame): the hail has nine shots (his fighter, the pirates 1,500 px away, the cruiser, the
// transport, the wide charge) and its zoom goes 0.8, 0.52, 0.94, 0.75, 0.84, 0.72, 1.02, 0.65, 1.08, 0.45. In three seconds the view was thrown from one to the next, out and in ten times,
// and the closer view of the cockpit dropped away and came back round it. That was the shaking: on a first viewing each shot has its seconds, on every retry they had a third of one each.
// While the switch is on and a seen cinematic is run through, the shots are not flown. The view stays with HIS ship (the fighter whose stick the story took and gives back, C.m1.stick),
// at the zoom he had, and follows it by one soft move:
//   THE AIM     where his ship is, taken per axis in ONE direction only (the way it first goes by more than `dead` px), and `trail` px behind it: a ship that weaves at twenty times the pace
//               does not swing the view back and forth, and the view is behind him, never ahead, when the stick comes back, so the way home (src/softback.js) goes on the same way.
//   THE ZOOM    held: the shot's zoom is the one he had, the cockpit's closer view stays in (src/campfeel.js asks fastCamHolds), and the one fight's tight view is not given back and taken
//               again (src/camponefightdraw.js asks the same).
//   THE START   the eye's change to the cruiser on the tick the stick is taken starts no glide and no ring (src/campcockpitcam.js asks fastCamHolds): the story's camera has the view from
//               the next frame, from where the view is.
// A cinematic seen for the first time is flown exactly as it was. PICTURE ONLY: the battle is read, nothing of it is written. Switch: CAMP.flags.fastcam (on), ?fastcam=0 is the camera as it was.
//   fastCamOn()            the switch                         fastCamShip(C)          his ship: the one the story took the stick of, while it lives
//   fastCamHolds(C)        a seen cinematic is being run through and his ship is there (and the switch is on)
//   fastCamAim(R, id, x, y)  PURE: the aim R { id, x, y, x0, y0, sx, sy } moved for a ship now at (x, y); a new R when there was none or the ship is another
//   fastCamView(scene, C)  the shot the story's camera flies in place of C.m1cam, or null (the aim is kept on the scene and dropped when the run is over)
const FASTCAM = {
  pan: 5,                 // how fast the view goes to the aim, per second (the story's shots have 1.1 to 7)
  dead: 40,               // px his ship must go along an axis before the view takes that way as the one way of the axis
  calm: 3,                // s of the battle's clock his place and his going are calmed over (a sixth of a second of the run)
  behind: 18,             // frames the camera's two soft steps are behind a steady mover (the pan above and the follow's own)
  share: 0.8,             // the share of all that the aim is put ahead by: under 1, so the view is a little behind him and never ahead when the stick comes back
  ease: 0.1               // the share of a frame's battle seconds taken into their calmed number (the run's steps come in uneven handfuls)
};
function fastCamOn() { return typeof campFeatureOn === 'function' && campFeatureOn('fastcam'); }
function fastCamShip(C) { const M = C && C.m1, u = M && M.stick && C.by ? C.by[M.stick] : null; return u && u.hp > 0 ? u : null; }
function fastCamHolds(C) { return !!C && C.rvFast === true && !!C.m1cine && C.m1cine.on === true && !C.result && !!fastCamShip(C) && fastCamOn(); }
function fastCamAim(R, id, x, y, t) {
  if (!R || R.id !== id) return { id, x, y, x0: x, y0: y, sx: 0, sy: 0, ax: x, ay: y, vx: 0, vy: 0, ds: 0, t };
  const K = FASTCAM, ds = Math.max(0, (t - R.t) / 1000), k = 1 - Math.exp(-ds / K.calm), ax0 = R.ax, ay0 = R.ay; R.t = t; if (!(ds > 0)) return R;
  R.ax += (x - R.ax) * k; R.ay += (y - R.ay) * k;   // where he is, calmed over `calm` s of the BATTLE's clock (the same however many steps a frame got): the view goes with where he is GOING, not with each turn of his weave
  R.vx += ((R.ax - ax0) / ds - R.vx) * k; R.vy += ((R.ay - ay0) / ds - R.vy) * k; R.ds += (ds - R.ds) * K.ease;   // his going (px a battle second) and the battle seconds a frame gets, both calmed
  const lead = (K.calm + R.ds * K.behind) * K.share;   // battle seconds the aim is put ahead along his going: what the calming and the camera's two soft steps are behind by
  const ax = (p, p0, s, v) => { if (!s && Math.abs(v - p0) > K.dead) s = v > p0 ? 1 : -1; return [s > 0 ? Math.max(p, v) : s < 0 ? Math.min(p, v) : p, s]; };
  const a = ax(R.x, R.x0, R.sx, R.ax + R.vx * lead), b = ax(R.y, R.y0, R.sy, R.ay + R.vy * lead); R.x = a[0]; R.sx = a[1]; R.y = b[0]; R.sy = b[1]; return R;
}
function fastCamView(scene, C) {
  if (!scene) return null;
  if (!fastCamHolds(C)) { if (scene.fastCam) scene.fastCam = null; return null; }
  const u = fastCamShip(C), St = typeof m1sceneState === 'function' ? m1sceneState(scene) : null, z = St && St.co ? St.co.z0 : typeof CAMZOOM === 'object' ? CAMZOOM.want : 1;
  const cam = scene.cameras && scene.cameras.main, mid = !scene.fastCam && cam && cam.midPoint && Number.isFinite(cam.midPoint.x) ? cam.midPoint : null;   // (the aim starts where the view is: his ship is in the middle of it)
  const R = scene.fastCam = scene.fastCam && scene.fastCam.id === u.id ? fastCamAim(scene.fastCam, u.id, u.x, u.y, C.t) : fastCamAim(null, u.id, mid ? mid.x : u.x, mid ? mid.y : u.y, C.t);
  return { on: true, x: R.x, y: R.y, z, pan: FASTCAM.pan, fast: true };
}
