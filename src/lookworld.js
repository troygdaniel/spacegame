// ---------- THE PAINTED WORLD's frame: one line in the scene for the five looks of the world (Troy's look mocks 1, 10, 11, 12, 13; 28 Dec 2026) ----------
// src/campaignscene.js update() calls lookWorldFrame once a frame, after the ships' pictures and the story's scenery are in place. Each look is a file pair of its own with a switch of
// its own, and each is asked only when its file is loaded; the order matters only among the three that share the painted rocks (the rocks are painted, then shadows are laid in
// their pictures, then a blast's light is added over them).
// PICTURES ONLY, AND A PICTURE MUST NEVER STOP THE GAME: a look that throws is told once on the console, written down in LOOKWORLD.bad, and left out for the rest of the page; the
// flight goes on without it.
//   lookWorldFrame(scene, dt)     once a frame
//   lookWorldAdd(scene)           the blend an added light is drawn with: 'ADD' where there is no WebGL, else a blend of its own (see below)
// ADDED LIGHT MUST NOT DARKEN A SQUARE ROUND ITSELF (a dark box round an ice crystal by an engine, 28 Dec 2026). The flight's world camera is finished by a pass of its own
// (src/cinebgfx.js), so it draws into a layer that is clear where the world is empty and part clear under fog. Phaser's own ADD is (ONE, DST_ALPHA): it multiplies what is
// already in the layer by the layer's alpha over the WHOLE of the light's square, corners too, which showed as a box. This blend is (ONE, ONE) for the colour and leaves the
// layer's alpha alone: light is added inside the light's own soft round shape and nothing else in its square changes.
const LOOKWORLD = { bad: {}, parts: ['nebDepthFrame', 'touchRocksFrame', 'rockShadowFrame', 'blastRocksFrame', 'iceDustFrame'] };
function lookWorldAdd(scene) {
  const r = scene && scene.game && scene.game.renderer, gl = r && r.gl; if (!gl || typeof r.addBlendMode !== 'function') return 'ADD';
  if (r._lookWorldAdd === undefined) r._lookWorldAdd = r.addBlendMode([gl.ONE, gl.ONE, gl.ZERO, gl.ONE], gl.FUNC_ADD);
  return r._lookWorldAdd;
}
function lookWorldFrame(scene, dt) {
  const P = LOOKWORLD.parts, G = typeof globalThis === 'object' ? globalThis : null;
  for (let i = 0; i < P.length; i++) {
    const name = P[i]; if (LOOKWORLD.bad[name]) continue;
    const f = G && typeof G[name] === 'function' ? G[name] : null;   // (a file that is not loaded is not asked)
    if (!f) continue;
    try { f(scene, dt); } catch (e) { LOOKWORLD.bad[name] = String(e && e.stack ? e.stack : e).slice(0, 600); if (G && G.console && typeof G.console.error === 'function') G.console.error('lookworld: ' + name + ' is left out after an error: ' + LOOKWORLD.bad[name]); }
  }
}
