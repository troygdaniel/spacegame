// ---------- BIG SHIPS THROW SHADOWS ON ROCKS: the rules (Troy, 28 Dec 2026: mock 10 of the look page; the picture is src/rockshadowdraw.js) ----------
// From the one sun (CINE_LOOK.sun, the upper left) the cruiser and the fighters cast soft shadows on the painted rocks of Mission 1.1 (src/touchrocks.js) they pass over: a ship
// flies a little above the rocks, so its shadow falls down and to the right of it, further for a big ship, and only where there is rock to fall on.
// LOOKS ONLY. The ships' pictures and places as they are drawn, and the painted rocks' own list, are read; nothing of the sim is read by a rule or written.
// Pure: no Phaser, no page (tests/feat-rockshadow.mjs calls these).
// Switch: the feature `rockshadow` (src/feat_rockshadow.js), a row under `touchrocks` (the shadow is painted into the painted rocks' pictures); ?rockshadow=0 is the rocks with no shadows.
//   rockShadowOn()                       the switch (the feature and the masters over it)
//   rockShadowHeight(len)                PURE: how far above the rocks a ship of this length flies, world px (the mock's: 34 for a fighter, 90 for the cruiser)
//   rockShadowAt(x, y, len, out)         PURE: where the shadow of a ship at (x, y) falls: [x, y], away from the sun by its height
//   rockShadowFalls(sx, sy, half, q)     PURE: does a shadow at (sx, sy), of a picture `half` px in half size, reach the rock q ({ x, y, r })
//   rockShadowLocal(q, sx, sy, rot, out) PURE: that shadow in the rock's own picture (q: { x, y, rot, s } of touchRocksLive; the picture's middle is 0, 0): { x, y, rot, k } (its place, its turn, and picture px a world px)
const ROCKSHADOW = {
  color: [0, 5, 12], a: 0.62,                 // the shadow: all but black, this strong (the mock's rgba(0,5,12,0.62))
  height: { k: 0.24, least: 34, most: 90 },   // a ship's height above the rocks: this share of its length, between these (px)
  soft: 4,                                    // the shadow's soft edge: the ship's picture is taken down to a `soft`-th of its size and drawn back up, smoothed (no filter)
  minA: 0.05, caps: { ships: 16 }             // a ship fainter than this casts none (one still hidden in its rock); the most shadows painted on one rock in a frame
};
function rockShadowOn() { return typeof campFeatureOn === 'function' && campFeatureOn('rockshadow'); }
function rockShadowHeight(len) { const H = ROCKSHADOW.height, h = (len > 0 ? len : 0) * H.k; return h < H.least ? H.least : h > H.most ? H.most : h; }
function rockShadowAt(x, y, len, out) { const sun = typeof CINE_LOOK === 'object' && CINE_LOOK && CINE_LOOK.sun ? CINE_LOOK.sun : [-0.75, -0.66], h = rockShadowHeight(len); out = out || [0, 0]; out[0] = x - sun[0] * h; out[1] = y - sun[1] * h; return out; }
function rockShadowFalls(sx, sy, half, q) { return Math.hypot(sx - q.x, sy - q.y) < q.r + half; }
function rockShadowLocal(q, sx, sy, rot, out) { const c = Math.cos(-q.rot), s = Math.sin(-q.rot), dx = (sx - q.x) / q.s, dy = (sy - q.y) / q.s; out = out || { x: 0, y: 0, rot: 0, k: 1 }; out.x = dx * c - dy * s; out.y = dx * s + dy * c; out.rot = (rot || 0) - q.rot; out.k = 1 / q.s; return out; }
