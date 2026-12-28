// ---------- BLASTS LIGHT THE ROCKS: the rules (Troy, 28 Dec 2026: mock 13 of the look page; the picture is src/blastrocksdraw.js) ----------
// A kill among the painted rocks of Mission 1.1 (src/touchrocks.js) throws its warm light on the rock faces that are turned to it, and the light dies with the fire.
// LOOKS ONLY. The blasts are the cinematic look's own records (src/cinefxdraw.js: where and when each went up on the screen, which the rules never read); the rocks are the painted
// rocks' own list of what is drawn. Nothing of the sim is read by a rule or written. Pure: no Phaser, no page (tests/feat-blastrocks.mjs calls these).
// Switch: the feature `blastrocks` (src/feat_blastrocks.js), a row under `touchrocks` (it lights the painted rocks' facets); ?blastrocks=0 is the rocks unlit by blasts.
//   blastRocksOn()                    the switch (the feature and the masters over it)
//   blastRocksK(age)                  PURE: the light's strength `age` ms after the blast: BLASTROCKS.k at once, falling as a square to nothing at BLASTROCKS.ms
//   blastRocksReach(z)                PURE: how far the light of a blast of size z reaches, world px (the mock's blast is size BLASTROCKS.ref)
//   blastRocksFall(k, d, r, reach)    PURE: the strength on a rock of radius r whose middle is d px from the blast: whole while the blast is on the rock, nothing `reach` px beyond its edge
//   blastRocksDir(rot, dx, dy, out)   PURE: the direction to the blast in the frame of a rock turned by rot: a unit [x, y]
//   blastRocksFacet(T, l, f)          PURE: how strongly a facet T (of touchRocksGeo) is lit, 0 to BLASTROCKS.most: more the more it faces the blast; 0 when it would not be seen
const BLASTROCKS = {
  ms: 900, k: 1.6,                            // the light lasts this long, and starts at this strength (over 1: the nearest faces are fully lit for the first moments)
  reach: 300, ref: 1.1, zMin: 0.6, zMax: 3,   // world px beyond a rock's edge that a blast of size `ref` still lights; a bigger blast reaches further in proportion, between these shares
  color: [255, 150, 70],                      // the light's colour (the mock's warm orange)
  side: 0.85, up: 0.35,                       // a facet takes the light by how far it leans toward the blast, and a little for facing the viewer
  most: 0.85, least: 0.02,                    // the most a facet is lit; under `least` it is not drawn
  glow: { r: 300, a: 0.08 },                  // the faint warm wash round the blast itself while it lights a rock: its radius (at size `ref`) and its strength a unit of light
  still: 0.5,                                 // with reduced motion the light is this share as strong
  depth: { facets: 1.62, glow: 7.6 }, caps: { glows: 10 }
};
function blastRocksOn() { return typeof campFeatureOn === 'function' && campFeatureOn('blastrocks'); }
function blastRocksK(age) { const B = BLASTROCKS; if (!(age >= 0) || age >= B.ms) return 0; const q = 1 - age / B.ms; return B.k * q * q; }
function blastRocksReach(z) { const B = BLASTROCKS, s = (z > 0 ? z : B.ref) / B.ref; return B.reach * (s < B.zMin ? B.zMin : s > B.zMax ? B.zMax : s); }
function blastRocksFall(k, d, r, reach) { const out = d - r; return k * Math.max(0, 1 - (out > 0 ? out : 0) / reach); }
function blastRocksDir(rot, dx, dy, out) { const c = Math.cos(-rot), s = Math.sin(-rot), l = Math.hypot(dx, dy) || 1; out = out || [0, 0]; out[0] = (dx * c - dy * s) / l; out[1] = (dx * s + dy * c) / l; return out; }
function blastRocksFacet(T, l, f) { const B = BLASTROCKS; let v = T.n[0] * l[0] * B.side + T.n[1] * l[1] * B.side + T.n[2] * B.up; v = (v < 0 ? 0 : v > 1 ? 1 : v) * f; return v < B.least ? 0 : v > B.most ? B.most : v; }
