// ---------- THE BAYSIDE over the launch (card space-game-undocking-polish; Troy, 11 Dec 2026; PLAY LANE ONLY, NOT FOR MAIN) ----------
// The launch is still the flight's own (src/rearbaydraw.js: the lifts at the bow, seen from above). Before it, for about eight seconds, the picture is the bay from the side (src/hangarart.js): the three fighters stand on their
// lifts from the first frame, the warning lights turn, the ceiling opens to space, Hale's lift carries him up to the flight deck and he goes. The top-down launch waits under it (its clock held just after its start) and takes over
// as his engines' light fills the frame: it joins where he has left his lift and the wing's lifts are next, so nothing is seen twice and there is no cut through black. The long form only (a retry's short launch and the docking are as they were).
// Skip (Enter, Space, Escape, a click) is the launch's own and ends both. Behind CAMP.flags.hangar (on); ?hangar=0 is the launch as it was.
//   hangarStart(scene, B)      called by rbayStart for the long form: puts the picture up; false when it is off
//   hangarFrame(scene, B, ms)  called by rbayFrame before its clock: true while the top-down launch is held under the picture
//   hangarPost(scene, B)       called by rbayPost after the camera is set: the picture covers the window at any zoom
//   hangarEnd(scene, B)        the picture is taken away (the end, a skip)
const HANGARPLAY = { key: 'hangarstage', hold: 0.3, join: 8.2, wide: 3.4, depth: 57, cues: [['warn', 'tick'], ['doors', 'dock'], ['lift', 'thrusters'], ['go', 'cruiseOn']] }; // hold: the launch's clock while it waits; join: where it goes on from (all three are off their lifts and flying, s of its own clock)
function hangarOn() {
  if (typeof document === 'undefined' || typeof BAYSIDE !== 'object' || typeof OPENART !== 'object') return false;
  try { const m = /[?&]hangar=([^&]*)/.exec(location.search); if (m) return !/^(0|off|no|false)$/i.test(m[1]); } catch (e) {}
  try { const c = document.createElement('canvas'), x = c && c.getContext && c.getContext('2d'); if (!(x && typeof x.createRadialGradient === 'function' && typeof x.setTransform === 'function')) return false; } catch (e) { return false; }
  return typeof campFlag === 'function' && campFlag('hangar');
}
function hangarStart(scene, B) {
  try {
    if (!hangarOn() || !scene || !scene.textures || !B) return false;
    BAYSIDE.build(99);
    const w = Math.round((1280 + 2 * BAYSIDE.OX) * BAYSIDE.K), h = Math.round(720 * BAYSIDE.K), tex = scene.textures.exists(HANGARPLAY.key) ? scene.textures.get(HANGARPLAY.key) : scene.textures.createCanvas(HANGARPLAY.key, w, h);
    const img = scene.add.image(0, 0, HANGARPLAY.key).setDepth(HANGARPLAY.depth);
    B.hangar = { t: 0, img, tex, ctx: tex.context || tex.getContext('2d'), joined: false, said: false, cued: {}, words: { tower: uiText('walkin.launch.tower'), line: uiText('walkin.launch.l1') } };
    B.mute = true; B.wide = HANGARPLAY.wide; B.t = HANGARPLAY.hold; hangarFrame(scene, B, 0); hangarPost(scene, B);
    return true;
  } catch (e) { if (B) B.hangar = null; return false; }
}
function hangarFrame(scene, B, ms) {
  const G = B && B.hangar; if (!G) return false;
  const T = BAYSIDE.T; G.t += Math.max(0, Math.min(100, +ms || 0)) / 1000;
  if (!G.said && G.t >= T.line) { G.said = true; if (typeof rbaySayOnce === 'function') rbaySayOnce(B, 'walkin.launch.l1'); } // (the deck's line is said by the launch's own player, as it always was)
  HANGARPLAY.cues.forEach(([k, name]) => { const at = Array.isArray(T[k]) ? T[k][0] : T[k]; if (G.t >= at && !G.cued[k]) { G.cued[k] = true; if (typeof sfx === 'function') sfx(name); } });
  if (G.t >= T.end) { hangarEnd(scene, B); return false; }
  BAYSIDE.draw(G.ctx, G.t, G.words); G.tex.refresh(); G.img.setAlpha(1 - BAYSIDE.ss(T.join, T.end, G.t));
  if (G.t < T.join) { B.t = HANGARPLAY.hold; return true; }
  if (!G.joined) { G.joined = true; B.t = HANGARPLAY.join; B.cued = { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true }; } // the launch goes on from where the picture left it (its own sounds up to here are not played again)
  return false;
}
function hangarPost(scene, B) { // the picture's 1280 by 720 frame is the window's safe area, whatever the flight's camera is doing under it
  const G = B && B.hangar; if (!G || !G.img || !scene.cameras) return;
  const cam = scene.cameras.main, v = cam.worldView, fw = typeof fillW === 'function' ? fillW() : W; if (!v || !(v.width > 0)) return;
  const s = v.width / fw; // world px for one px of the window's own 1280-wide layout (the camera's own measure of what it shows: right at any zoom and any sharpness)
  G.img.setPosition(v.centerX, v.centerY).setDisplaySize((1280 + 2 * BAYSIDE.OX) * s, Math.max(720 * s * 1.03, v.height * 1.03)); // (a window a little taller than 16:9: the picture is stretched the few px it takes to cover it)
}
function hangarEnd(scene, B) { const G = B && B.hangar; if (!G) return; B.hangar = null; try { if (G.img && G.img.destroy) G.img.destroy(); } catch (e) { /* the scene is going */ } }
