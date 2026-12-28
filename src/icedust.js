// ---------- ICE AND DUST THAT REACT: the rules (Troy, 28 Dec 2026: mock 12 of the look page; the picture is src/icedustdraw.js) ----------
// In the ice of Saturn's rings (Mission 3 of the story, the game's one ice field: src/m3story.js, src/m3storydraw.js) small ice crystals drift at their own speeds, turn, and
// GLINT as a face comes round to the sun; an engine near a crystal lights it in the engine's colour; and the ring's fine dust PARTS in the wake of each ship that flies through it.
// LOOKS ONLY. The ships' places and headings are read to light the ice and part the dust; nothing of the sim is read by a rule or written, and none of its random numbers is
// used. The big ice the rules hide him behind and every piece of src/m3storydraw.js are untouched. Pure: no Phaser, no page (tests/feat-icedust.mjs calls these).
// Switch: the feature `icedust` (src/feat_icedust.js), a row under `cinebg`; ?icedust=0 is the rings as they were.
//   iceDustOn()                       the switch (the feature and the masters over it)
//   iceDustBand(C, x, y)              PURE: how much of the ice field a view at (x, y) of the battle C is in, 0 (outside, or not Mission 3) to 1
//   iceDustZoom(z)                    PURE: the field's strength at the view's zoom: gone when the view is wider than the field's tile
//   iceDustField()                    PURE: { ice: [{ x, y, s, rot, spin, par }], dust: [{ x, y, s, warm }] } on their tiles
//   iceDustAt(v, c, par, tile)        PURE: where a thing of the field is drawn for a view whose middle is at c: on a tile of the world that goes with the view and wraps
//   iceDustFace(rot)                  PURE: how far a crystal's flat face is turned to the sun, -1 to 1 (twice a turn)
//   iceDustStep(face), iceDustStepFace(i)   PURE: which of the painted faces that is, and the face in the middle of a step
//   iceDustGlint(face)                PURE: the glint, 0 to 1: only when the face is nearly square to the sun
//   iceDustEngine(d)                  PURE: how strongly an engine d px away lights a crystal, 0 to ICEDUST.engine.a
//   iceDustWakePush(W, x, y, t)       PURE: a ship's place onto its short ring of wake points (one every ICEDUST.wake.every ms; cut when the ship was put somewhere)
//   iceDustPart(x, y, pts, n, out)    PURE: how far a mote at (x, y) is pushed aside by the wake points pts (x, y pairs; n of them): [dx, dy]
const ICEDUST = {
  band: { x: [-17500, 6800], y: 1900, edge: 600 },   // the ice of the rings about the station (src/m3storydraw.js M3DRAW.small's own spread), and how far past it the field fades out
  zoom: [0.55, 0.8],                                 // the field fades out between these zooms (far out the view is wider than the tile, and the crystals are specks)
  // the crystals: on a tile of the world (px), their half length from and by, their turn (rad/s, either way), the share of the view's move each takes from and by
  ice: { n: 190, tile: [2400, 1500], s: [5, 16], spin: 1.6, par: [0.8, 0.5], faces: 12, bake: 16, phase: 1.2, a: 0.9, depth: 2.45,
    ramp: [[30, 70, 90], [110, 170, 190], [210, 240, 248]], rampAt: [0.45, 0.4], edge: 'rgba(230,250,255,0.55)', edgeW: 0.8, spine: 'rgba(255,255,255,0.35)', top: [0.25, 0.3] },
  glint: { pow: 14, least: 0.05, k: 2.2, plus: 2, color: [235, 248, 255], cap: 48, depth: 2.5 },   // the glint: face to this power; its radius is the crystal's size * k * the glint + plus
  engine: { reach: 110, k: 1.6, a: 0.6, back: 0.6, cap: 40, depth: 2.47, earth: 0x6fd6ff, alien: 0xff6fa8, other: 0xffc070 }, // an engine lights the ice within `reach` px of its nozzle (`back` of the hull's length behind the ship), in its side's colour
  dust: { n: 1100, tile: [2200, 1300], s: [0.5, 1.3], warm: 0.25, warmInt: 0xffd6aa, coolInt: 0xb4dce8, warmA: 0.5, coolA: 0.45, depth: 2.3 },
  wake: { reach: 70, push: 22, pts: 8, every: 48, jump: 220, ships: 40 }                            // a mote within `reach` px of a wake point is pushed straight away from it, `push` px at most (the mock's ships only fly left to right, so there the push is mostly up and down; here a ship flies any way); a ship's wake is its last `pts` places
};
function iceDustOn() { return typeof campFeatureOn === 'function' && campFeatureOn('icedust'); }
function iceDustHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function iceDustBand(C, x, y) {
  const M = C && C.m1; if (!M || M.m3 !== true || !M.T) return 0;
  const B = ICEDUST.band, rx = x - M.T.x, ry = Math.abs(y - M.T.y), ox = rx < B.x[0] ? B.x[0] - rx : rx > B.x[1] ? rx - B.x[1] : 0, oy = ry > B.y ? ry - B.y : 0, o = Math.max(ox, oy);
  return o <= 0 ? 1 : o >= B.edge ? 0 : 1 - o / B.edge;
}
function iceDustZoom(z) { const Z = ICEDUST.zoom, k = ((z > 0 ? z : 1) - Z[0]) / (Z[1] - Z[0]); return k < 0 ? 0 : k > 1 ? 1 : k; }
function iceDustField() {
  const K = ICEDUST, h = iceDustHash, ice = [], dust = [];
  for (let i = 0; i < K.ice.n; i++) ice.push({ x: h(i * 2.1 + 5) * K.ice.tile[0], y: h(i * 3.7 + 6) * K.ice.tile[1], s: K.ice.s[0] + h(i * 4.3) * K.ice.s[1], rot: h(i) * Math.PI * 2, spin: (h(i * 6.1) - 0.5) * K.ice.spin, par: K.ice.par[0] + h(i * 8.3) * K.ice.par[1] });
  for (let i = 0; i < K.dust.n; i++) dust.push({ x: h(i * 1.3 + 11) * K.dust.tile[0], y: h(i * 1.9 + 12) * K.dust.tile[1], s: K.dust.s[0] + h(i * 2.7) * K.dust.s[1], warm: h(i * 3.9) < K.dust.warm });
  return { ice, dust };
}
function iceDustAt(v, c, par, tile) { const w = v - c * par; return c + (((w % tile) + tile) % tile) - tile / 2; }
function iceDustFace(rot) { return Math.cos(rot * 2 - ICEDUST.ice.phase); }
function iceDustStep(face) { const n = ICEDUST.ice.faces, i = Math.floor(((face < -1 ? -1 : face > 1 ? 1 : face) + 1) / 2 * n); return i >= n ? n - 1 : i; }
function iceDustStepFace(i) { return (i + 0.5) / ICEDUST.ice.faces * 2 - 1; }
function iceDustGlint(face) { const G = ICEDUST.glint, g = Math.pow(face > 0 ? face : 0, G.pow); return g > G.least ? g : 0; }
function iceDustEngine(d) { const E = ICEDUST.engine; return d >= 0 && d < E.reach ? E.a * (1 - d / E.reach) : 0; }
function iceDustWakePush(W, x, y, t) {
  const K = ICEDUST.wake; if (W.n > 0) { const j = ((W.head - 1 + K.pts) % K.pts) * 2; if (Math.hypot(x - W.p[j], y - W.p[j + 1]) > K.jump || t < W.at) W.n = 0; else if (t - W.at < K.every) return W; }
  W.p[W.head * 2] = x; W.p[W.head * 2 + 1] = y; W.head = (W.head + 1) % K.pts; if (W.n < K.pts) W.n++; W.at = t; return W;
}
function iceDustPart(x, y, pts, n, out) {
  const K = ICEDUST.wake, R = K.reach; let dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { const ex = x - pts[i * 2]; if (ex > R || ex < -R) continue; const ey = y - pts[i * 2 + 1]; if (ey > R || ey < -R) continue; const d = Math.hypot(ex, ey); if (d < R && d > 0.1) { const f = (1 - d / R) * K.push; dx += ex / d * f; dy += ey / d * f; } }
  out = out || [0, 0]; out[0] = dx; out[1] = dy; return out;
}
