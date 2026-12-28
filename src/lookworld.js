// ---------- THE PAINTED WORLD's frame: one line in the scene for the five looks of the world (Troy's look mocks 1, 10, 11, 12, 13; 28 Dec 2026) ----------
// src/campaignscene.js update() calls lookWorldFrame once a frame, after the ships' pictures and the story's scenery are in place. Each look is a file pair of its own with a switch of
// its own, and each is asked only when its file is loaded; the order matters only among the three that share the painted rocks (the rocks are painted, then shadows are laid in
// their pictures, then a blast's light is added over them).
// PICTURES ONLY, AND A PICTURE MUST NEVER STOP THE GAME: a look that throws is told once on the console, written down in LOOKWORLD.bad, and left out for the rest of the page; the
// flight goes on without it.
//   lookWorldFrame(scene, dt)     once a frame
const LOOKWORLD = { bad: {}, parts: ['nebDepthFrame', 'touchRocksFrame', 'rockShadowFrame', 'blastRocksFrame', 'iceDustFrame'] };
function lookWorldFrame(scene, dt) {
  const P = LOOKWORLD.parts, G = typeof globalThis === 'object' ? globalThis : null;
  for (let i = 0; i < P.length; i++) {
    const name = P[i]; if (LOOKWORLD.bad[name]) continue;
    const f = G && typeof G[name] === 'function' ? G[name] : null;   // (a file that is not loaded is not asked)
    if (!f) continue;
    try { f(scene, dt); } catch (e) { LOOKWORLD.bad[name] = String(e && e.stack ? e.stack : e).slice(0, 600); if (G && G.console && typeof G.console.error === 'function') G.console.error('lookworld: ' + name + ' is left out after an error: ' + LOOKWORLD.bad[name]); }
  }
}
