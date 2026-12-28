// ---------- ROCKS YOU COULD TOUCH: the rules (Troy, 28 Dec 2026: mock 1 of the look page, "especially love #1"; the picture is src/touchrocksdraw.js) ----------
// The rocks the ambush of Mission 1.1 hides in (src/m1rocks.js) were flat grey polygons. They become painted rocks: cut into facets, each facet lit from the one sun
// (CINE_LOOK.sun3), with craters, a crack and, on some, ore that glints; a hazy layer of small far rocks behind them and a few big dark soft ones in front, each layer
// sliding at its own speed as the view moves, and fine dust drifting past in front.
// LOOKS ONLY. The rocks of src/m1rocks.js keep their places, sizes, turns and everything they do (they are scenery there too: no rule reads them); this file only says what
// is painted on them and where the two extra layers lie. Nothing of the sim is read by a rule or written, and none of its random numbers is used (the spread is cineHash's).
// Pure: no Phaser, no page (tests/feat-touchrocks.mjs calls these).
// Switch: the feature `touchrocks` (src/feat_touchrocks.js), a row under `cinebg` (the painted rocks are lit by the cinematic backdrop's sun); ?touchrocks=0 is the game as it was.
//   touchRocksOn()                    the switch (the feature, its master cinebg and that one's master cinema)
//   touchRocksGeo(seed, r)            PURE: a rock of radius r cut into facets: { out, tris: [{ p: [A, B, C], n: [x, y, z], v }], craters, crack, glints, r }
//   touchRocksSun(rot, out)           PURE: the sun's direction in the frame of a rock turned by rot: [x, y, z]
//   touchRocksLit(T, L)               PURE: how much of the sun a facet takes, 0 to 1
//   touchRocksRamp(pal, k, out)       PURE: the colour at k (0 dark to 1 light) of a palette, [r, g, b]
//   touchRocksTurn(rot)               PURE: which of the painted turns a rock's own turn is nearest (TOUCHROCKS.turns round the circle)
//   touchRocksSeed(i)                 PURE: the seed of the i-th rock of the strand
//   touchRocksLayers(F)               PURE: where the far rocks and the near rocks lie for a strand F of src/m1rocks.js: { far: [{ x, y, r, rot, spin, shape }], near: [{ x, y, r, rot, spin, seed, side }], dust: [{ x, y, s, warm }] }
//   touchRocksSlide(x, cx, par)       PURE: where a thing of a layer is drawn in the world when the view's middle is at cx: at its own place when the view is on it, and par times as far from the middle as it is
//   touchRocksNearAt(q, cx, cy, F, out)  PURE: a near rock's place for a view at (cx, cy): slid, and never nearer the middle of the view than its own radius and `lane` (it never lies over the flown ship)
//   touchRocksWrap(v, t)              PURE: v wrapped into 0 to t
//   touchRocksTile(v, c, par, tile)   PURE: where a mote of the dust is drawn in the world for a view whose middle is at c          touchRocksZoom(z)   PURE: the dust's strength at the view's zoom
const TOUCHROCKS = {
  // the three palettes, dark to light (the mock's ROCKPAL): the strand's rocks, the hazy far ones, the near ones (all but black)
  pal: {
    mid: [[9, 17, 23], [34, 40, 44], [78, 73, 66], [136, 123, 104], [204, 184, 152], [244, 224, 188]],
    far: [[10, 30, 38], [20, 50, 58], [40, 78, 86], [70, 110, 114], [108, 146, 146], [140, 172, 168]],
    near: [[2, 4, 6], [5, 8, 11], [10, 13, 16], [20, 22, 24], [42, 40, 38], [92, 82, 70]]
  },
  turns: 64,                                  // a rock's picture is painted again when it has turned this share of a circle (5.6 degrees: no jump in the light is seen)
  tex: { size: 256, r: 100 },                 // the strand's rocks: the picture's side and the rock's radius in it (src/m1rocks.js M1ROCKS.tex's own, so its scale stands)
  line: { facet: 0.8, crease: 0.9, lip: 1.4, bowl: 1.2, crack: 1.4, crackLit: 1, rim: 1.4, sun: 1.7, least: 0.8, most: 2.5 }, // line widths in px of the screen at the rock's own size (the mock's); a small rock's are scaled up in its picture by no more than `most`
  ink: { crease: 'rgba(3,7,18,0.3)', bowl: 'rgba(0,4,8,0.34)', lip: 'rgba(255,232,196,0.32)', bowlDark: 'rgba(0,3,6,0.45)', crack: 'rgba(2,5,10,0.6)', crackLit: 'rgba(255,228,196,0.16)', rim: 'rgba(3,6,14,0.72)', sun: '255,236,206', sunK: 0.7, sunLeast: 0.1 },
  glint: { every: 3, n: 5, color: [255, 196, 110], rate: 2.2, r: [2, 5], a: [0.25, 0.65], still: 0.5 }, // ore: on every third rock, five points; each twinkles at `rate` rad/s; its radius and strength from and by (px at the rock's own size); still: its twinkle with reduced motion
  // the far layer: small hazy rocks behind the strand, sliding at `par` of the view's move
  far: { n: 56, par: 0.45, a: 0.85, r: [7, 16], spin: 0.5, along: [-1500, 3400], side: 1100, shapes: 8, turns: 32, bake: 16, depth: 1.5 },
  // the near layer: a few big dark soft rocks in front of everything of the world, sliding faster than the view
  near: { n: 5, par: 1.7, r: [190, 110], spin: 0.03, from: -500, step: 950, jit: 180, side: 300, lane: 130, soft: 4, bake: 0.5, pad: 30, depth: 8.6 },
  // fine dust in front of the ships: motes on a tile of the world that goes with the view and wraps, sliding at `par`
  dust: { n: 140, par: 1.3, tile: [2600, 1500], s: [0.6, 1.2], warm: 0.3, warmInt: 0xffd6aa, coolInt: 0xaad6e2, warmA: 0.45, coolA: 0.4, depth: 7.9, zoom: [0.45, 0.65] },   // (zoom: far out the view is wider than the tile and a mote is a speck: the dust fades out between these zooms)
  depth: { glint: 1.65 }
};
const TOUCHROCKS_TAU = Math.PI * 2;
function touchRocksOn() { return typeof campFeatureOn === 'function' && campFeatureOn('touchrocks'); }
function touchRocksHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); } // the mock's own spread (the same as cineHash; here so the file stands alone)
function touchRocksWrap(v, t) { return ((v % t) + t) % t; }
function touchRocksSeed(i) { return i * 7 + 3; }
function touchRocksTurn(rot, turns) { const n = turns > 0 ? turns : TOUCHROCKS.turns; return ((Math.round(touchRocksWrap(+rot || 0, TOUCHROCKS_TAU) / TOUCHROCKS_TAU * n) % n) + n) % n; }
function touchRocksGeo(seed, r) { // the mock's rockGeo: an outer ring, a ring half way up, a peak; three facets a side; two or three craters, a crack, ore on some
  const h = touchRocksHash, TAU = TOUCHROCKS_TAU, n = 10 + (seed % 4), out = [], mid = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + (h(seed * 3 + i) - 0.5) * 0.35; let rr = r * (0.76 + 0.24 * h(seed * 7 + i * 1.3)); if (h(seed + i * 5) > 0.8) rr *= 0.86;
    out.push([Math.cos(a) * rr, Math.sin(a) * rr, r * 0.1 * h(seed + i)]);
    const m = 0.5 + 0.14 * h(seed * 11 + i), b = a + 0.12; mid.push([Math.cos(b) * rr * m, Math.sin(b) * rr * m, r * (0.42 + 0.22 * h(seed * 13 + i))]);
  }
  const pk = [r * (h(seed * 17) - 0.5) * 0.3, r * (h(seed * 19) - 0.5) * 0.3, r * 0.74], tris = [];
  const tri = (A, B, C, v) => { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; } tris.push({ p: [A, B, C], n: [nx, ny, nz], v }); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(out[i], out[j], mid[j], h(seed + i * 2.1)); tri(out[i], mid[j], mid[i], h(seed + i * 3.7)); tri(mid[i], mid[j], pk, h(seed + i * 4.9)); }
  const craters = []; for (let i = 0; i < 2 + (seed % 2); i++) { const a = h(seed * 23 + i) * TAU, d = r * (0.15 + 0.35 * h(seed * 29 + i)); craters.push([Math.cos(a) * d, Math.sin(a) * d, r * (0.09 + 0.08 * h(seed * 31 + i))]); }
  const crack = []; { let a = h(seed * 37) * TAU, x = Math.cos(a) * r * 0.7, y = Math.sin(a) * r * 0.7; for (let i = 0; i < 5; i++) { crack.push(x, y); a += Math.PI * 0.85 + (h(seed * 41 + i) - 0.5) * 0.9; x += Math.cos(a) * r * 0.2; y += Math.sin(a) * r * 0.2; if (Math.hypot(x, y) > r * 0.72) break; } }
  const G = TOUCHROCKS.glint, glints = []; if (seed % G.every === 0) for (let i = 0; i < G.n; i++) { const a = h(seed * 43 + i) * TAU, d = r * 0.6 * h(seed * 47 + i); glints.push([Math.cos(a) * d, Math.sin(a) * d, h(seed * 53 + i) * 9]); }
  return { out, tris, craters, crack, glints, r };
}
function touchRocksSun(rot, out) { // the picture is turned by rot on the screen, so the light is the sun's turned back by rot
  const L = typeof CINE_LOOK === 'object' && CINE_LOOK && CINE_LOOK.sun3 ? CINE_LOOK.sun3 : [-0.56, -0.5, 0.66], c = Math.cos(-rot), s = Math.sin(-rot); out = out || [0, 0, 0];
  out[0] = L[0] * c - L[1] * s; out[1] = L[0] * s + L[1] * c; out[2] = L[2]; return out;
}
function touchRocksLit(T, L) { const k = T.n[0] * L[0] + T.n[1] * L[1] + T.n[2] * L[2]; return k < 0 ? 0 : k > 1 ? 1 : k; }
function touchRocksRamp(pal, k, out) { const t = (k < 0 ? 0 : k > 1 ? 1 : k) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(t)), f = t - i, a = pal[i], b = pal[i + 1]; out = out || [0, 0, 0]; out[0] = a[0] + (b[0] - a[0]) * f; out[1] = a[1] + (b[1] - a[1]) * f; out[2] = a[2] + (b[2] - a[2]) * f; return out; }
function touchRocksLayers(F) { // the two extra layers and the dust, laid along the strand's road (F.ox, F.oy: where the first six are foretold; F.ux, F.uy: the road's direction)
  const K = TOUCHROCKS, h = touchRocksHash, TAU = TOUCHROCKS_TAU, far = [], near = [], dust = [];
  if (!F || !isFinite(F.ox) || !isFinite(F.oy)) return { far, near, dust };
  const at = (a, l) => [F.ox + F.ux * a - F.uy * l, F.oy + F.uy * a + F.ux * l];
  for (let i = 0; i < K.far.n; i++) { const A = K.far, p = at(A.along[0] + h(i * 4.1 + 9) * (A.along[1] - A.along[0]), (h(i * 6.7 + 2) * 2 - 1) * A.side);
    far.push({ x: p[0], y: p[1], r: A.r[0] + h(i * 2.3 + 40) * A.r[1], rot: h(i + 50) * TAU, spin: (h(i * 3.3) - 0.5) * A.spin, shape: i % A.shapes }); }
  for (let i = 0; i < K.near.n; i++) { const A = K.near, side = i % 2 ? 1 : -1, p = at(A.from + i * A.step + (h(i * 3.1 + 5) - 0.5) * A.jit, side * A.side);
    near.push({ x: p[0], y: p[1], r: A.r[0] + h(i * 8.8) * A.r[1], rot: h(i) * TAU, spin: A.spin * side, seed: i * 13 + 211, side }); }
  for (let i = 0; i < K.dust.n; i++) { const A = K.dust; dust.push({ x: h(i * 1.7 + 300) * A.tile[0], y: h(i * 2.9 + 301) * A.tile[1], s: A.s[0] + h(i * 3.3) * A.s[1], warm: h(i * 5.1) < A.warm }); }
  return { far, near, dust };
}
function touchRocksSlide(x, cx, par) { return cx + (x - cx) * par; }
function touchRocksTile(v, c, par, tile) { return c + touchRocksWrap(v - c * par, tile) - tile / 2; } // a mote of the dust for a view whose middle is at c: never more than half a tile from it, passing at par times the view's move
function touchRocksZoom(z) { const Z = TOUCHROCKS.dust.zoom, k = ((z > 0 ? z : 1) - Z[0]) / (Z[1] - Z[0]); return k < 0 ? 0 : k > 1 ? 1 : k; }
function touchRocksNearAt(q, cx, cy, F, out) {
  const K = TOUCHROCKS.near, dx = (q.x - cx) * K.par, dy = (q.y - cy) * K.par, al = dx * F.ux + dy * F.uy; let lat = -dx * F.uy + dy * F.ux; const least = q.r + K.lane;
  if (lat * q.side < least) lat = q.side * least;                       // on its own side of the view's middle, clear of the flown ship
  out = out || [0, 0]; out[0] = cx + F.ux * al - F.uy * lat; out[1] = cy + F.uy * al + F.ux * lat; return out;
}
