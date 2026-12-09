// ---------- The cruiser as a real 3D model, rendered ONCE (card space-game-title-briefing-one-shot; Troy, 8 Dec 2026: a long, dense, detailed warship, three-quarter view, soft key light, deep shadows) ----------
// An ORIGINAL design (nothing copied from the reference pictures, which stay outside the repository): a long tapering blue-steel hull of stepped armour plates, a spear nose with two prongs, a bridge tower aft with masts,
// batteries along the flanks and on the spine, hundreds of small blocks, warm lit windows, a hatch on the aft deck (the ready room under it), the bay's door in the middle of the stern between a cluster of blue engines.
// Pure code, no Phaser, no image file: crModel() builds the blocks, cr3Render() draws them with a small software rasteriser (a z-buffer, per-pixel light, a shadow map, panel seams from the world position, a glow for lit things)
// into an RGBA pixel buffer. The game renders it once when the title opens (the buffer goes into a canvas texture) and a node tool (tools/cruiser-render.mjs) writes the same picture to a PNG to look at.
// Her units: length 100 along +x (nose +x, stern -50), +y up, +z to port. No random number: every block is a function of its place (cr3Hash).
//   CR3.pal                  the palette, ONE place (hull, plates, trim, windows, engines, bay light)
//   cr3Model(opt)            the blocks: { quads: [{ p: [[x,y,z] x4], c: [r,g,b], e: 0|1, pn: panel size, id }], hatch: {...} }
//   cr3Render(model, opt)    { w, h, data: Uint8ClampedArray RGBA (transparent where there is no ship), proj: a function (x,y,z) -> [px, py] on the picture } ; opt { w, h, ss (supersampling), eye, target, fov }
const CR3 = {
  pal: {                                                     // colours as 0 to 1 (this is the only place a colour of the hull is written)
    hull: [0.20, 0.33, 0.44], plate: [0.25, 0.39, 0.50], plate2: [0.17, 0.28, 0.38], trim: [0.09, 0.14, 0.19], dark: [0.06, 0.09, 0.12],
    deck: [0.30, 0.45, 0.55], tower: [0.23, 0.36, 0.47], gun: [0.12, 0.17, 0.22], barrel: [0.07, 0.10, 0.13],
    accent: [0.80, 0.64, 0.16], window: [1.0, 0.80, 0.34], bridge: [1.0, 0.86, 0.5], engine: [0.45, 0.78, 1.0], bay: [1.0, 0.68, 0.25], strip: [1.0, 0.82, 0.3]
  },
  len: 100, density: 3.2,                                   // how many small blocks (the greebles) a design gets: 1 is the quick preview's own, more is for the Blender pictures
  hatch: { x0: -47, x1: -32, z: 7, y: 2.2 },                  // the aft deck's hatch (the ready room under it: 0.15 of her long, 0.14 wide)
  view: { eye: [-92, 66, -80], target: [-2, 1, 0], fov: 26, light: [0.45, 0.8, -0.35] }
};
const cr3Hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const cr3Mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cr3Tint = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

// ---- blocks ----
// a hexahedron from a corner at each end (a section: x from a to b, the half width and the y range at each end); quads face outward
function cr3Block(out, x0, x1, w0, w1, ya0, yb0, ya1, yb1, c, o) {
  o = o || {}; const id = out.n++, z = o.z || 0, tk = o.tk || 1, P = (x, y, s, w) => [x, y, z + s * w];   // tk: the top is that fraction as wide as the bottom (a sloped side)
  const c000 = P(x0, ya0, -1, w0), c010 = P(x0, yb0, -1, w0 * tk), c001 = P(x0, ya0, 1, w0), c011 = P(x0, yb0, 1, w0 * tk), c100 = P(x1, ya1, -1, w1), c110 = P(x1, yb1, -1, w1 * tk), c101 = P(x1, ya1, 1, w1), c111 = P(x1, yb1, 1, w1 * tk);
  const f = [[c000, c010, c011, c001], [c100, c101, c111, c110], [c000, c001, c101, c100], [c010, c110, c111, c011], [c000, c100, c110, c010], [c001, c011, c111, c101]]; // -x, +x, -y, +y, -z, +z
  const mid = [(x0 + x1) / 2, (ya0 + yb0 + ya1 + yb1) / 4, z];
  f.forEach((q, i) => { if (o.skip && o.skip.indexOf(i) >= 0) return; const n = cr3Normal(q), cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4 - mid[0], cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4 - mid[1], cz = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4 - mid[2];
    const qq = n[0] * cx + n[1] * cy + n[2] * cz < 0 ? [q[0], q[3], q[2], q[1]] : q; out.quads.push({ p: qq, c, e: o.e || 0, pn: o.pn || 3.2, id, top: i === 3, np: o.np ? 1 : 0 }); });
}
const cr3Box = (out, cx, cy, cz, sx, sy, sz, c, o) => cr3Block(out, cx - sx / 2, cx + sx / 2, sz / 2, sz / 2, cy - sy / 2, cy + sy / 2, cy - sy / 2, cy + sy / 2, c, Object.assign({}, o, { z: cz }));
function cr3Normal(q) { const a = q[0], b = q[1], c = q[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; }
// an eight-sided prism along x (a nozzle or a barrel): radius r at the stern end, centre (cy, cz), from x0 to x1; the end cap at x0 is lit when e is set
function cr3Prism(out, x0, x1, cy, cz, r0, r1, c, capc, n) {
  n = n || 8; const id = out.n++, ring = (x, r) => { const a = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI * 2; a.push([x, cy + Math.sin(t) * r, cz + Math.cos(t) * r]); } return a; }, A = ring(x0, r0), B = ring(x1, r1);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; out.quads.push({ p: [A[i], A[j], B[j], B[i]], c, e: 0, pn: 2, id, top: false }); }
  if (capc) { const pl = ring(x0 - 9, r0 * 1.5), core = ring(x0, r0 * 0.9); for (let i = 0; i < n; i++) { const j = (i + 1) % n; out.quads.push({ p: [core[i], core[j], pl[j], pl[i]], c: capc, e: 1, pn: 9, id, top: false, pl: 1 }); } }
  if (capc) for (let i = 1; i + 2 < n; i += 2) out.quads.push({ p: [A[0], A[i], A[i + 1], A[i + 2]], c: capc, e: 1, pn: 9, id, top: false, cap: A }); // (the end cap: fan of quads over the whole eight-sided face)
}

// the half width of the hull at x (stern -50 to spear tip +52): a long taper, a wide waist aft of the middle
const cr3W = x => { const K = [[-50, 11], [-42, 13.2], [-24, 13.8], [-4, 11.2], [14, 7.6], [30, 4.6], [40, 3.0], [46, 1.7], [52, 0.5]]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const t = (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * t; } return 0.5; };

// a lofted hull: sections [x, profile] where profile is a ring of [z, y] points (the same count in each), joined into one continuous skin; smooth shaded (sm) with the raised armour plates cut from it (plate)
function cr3Loft(out, secs, c, o) { o = o || {}; const id = out.n++;
  for (let i = 0; i + 1 < secs.length; i++) { const A = secs[i], B = secs[i + 1], n = A[1].length;
    for (let k = 0; k < n; k++) { const j = (k + 1) % n, p = [[A[0], A[1][k][1], A[1][k][0]], [A[0], A[1][j][1], A[1][j][0]], [B[0], B[1][j][1], B[1][j][0]], [B[0], B[1][k][1], B[1][k][0]]];
      const q = { p, c: o.tone ? o.tone(i, k) : c, e: 0, pn: 6, id, top: false, sm: 1 }; if (o.plates && o.plates(i, k)) q.plate = 1; out.quads.push(q); } }
  const cap = (S, rev) => { const n = S[1].length; for (let k = 1; k + 1 < n; k++) { const p = [[S[0], S[1][0][1], S[1][0][0]], [S[0], S[1][k][1], S[1][k][0]], [S[0], S[1][k + 1][1], S[1][k + 1][0]], [S[0], S[1][k + 1][1], S[1][k + 1][0]]]; out.quads.push({ p: rev ? [p[0], p[2], p[1], p[3]] : p, c, e: 0, pn: 6, id, top: false }); } };
  void cap; }
// the spear's hull: a wide waist aft of the middle, a long taper to the spear; the profile is a chamfered ring (keel, belly, flank, shoulder, crown)
const cr3SpW = x => { const K = [[-50, 11.5], [-42, 14.5], [-24, 17.5], [-4, 16], [14, 11.5], [30, 6.8], [40, 3.8], [47, 2.0], [53, 0.7]]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const t = (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * t; } return 0.7; };
const cr3SpH = x => 3.3 - Math.max(0, x - 6) * 0.045 - Math.max(0, -x - 36) * 0.06;     // the crown's height above y 0
const cr3SpDeck = (x, z) => { const w = cr3SpW(x), h = cr3SpH(x) * 1.07, az = Math.abs(z); return x >= -34 && x < 30 && az < w * 0.34 * 0.97 ? h + 1.5 : x >= -46 && x < 40 && az < w * 0.58 * 0.93 ? h + 0.4 : cr3SpTop(x, z) + 0.05; };   // the height of the deck where the armour terraces are
const cr3SpTop = (x, z) => cr3SpH(x) * (1.06 - 0.5 * Math.pow(Math.min(1, Math.abs(z) / cr3SpW(x)), 2.2));
function cr3SpProfile(x) { const w = cr3SpW(x), h = cr3SpH(x), d = 4.2 + w * 0.05, R = [[0, -d], [0.45, -d * 0.93], [0.82, -d * 0.55], [0.99, -0.4], [1, 0.5], [0.94, h * 0.5], [0.8, h * 0.85], [0.55, h * 0.98], [0.28, h * 1.05], [0, h * 1.07]], r = [];
  R.forEach(q => r.push([q[0] * w, q[1]])); for (let i = R.length - 2; i >= 1; i--) r.push([-R[i][0] * w, R[i][1]]); return r; }
// rows of fitted parts on a deck, evenly spaced and all alike (not rubble): vent slats, boxes, lit cells, parallel pipes; surf(x, z) is the deck's height; skip(x, z) says where there is something else
function cr3Row(out, P, H, kind, x0, x1, z, surf, skip, seed) {
  const put = (x, zz, fn) => { if (skip(x, zz)) return; fn(x, zz, surf(x, zz)); };
  if (kind === 'pipe') { for (const dz of [-0.28, 0.28]) { for (let x = x0; x < x1; x += 4) { if (skip(x + 2, z)) continue; cr3Box(out, x + 2, surf(x + 2, z + dz) + 0.32, z + dz, 4.02, 0.26, 0.26, P.barrel, { np: 1 }); } } for (let x = x0; x < x1; x += 4) put(x + 4, z, (xx, zz, y) => cr3Box(out, xx, y + 0.22, zz, 0.3, 0.36, 1.0, P.plate2, { np: 1 })); return; }
  const step = { vent: 0.95, box: 2.5, cell: 2.1, gun: 6.5 }[kind] || 2;
  for (let x = x0, i = 0; x < x1; x += step, i++) put(x, z, (xx, zz, y) => {
    if (kind === 'vent') cr3Box(out, xx, y + 0.14, zz, 0.42, 0.24, 1.7, P.dark, { np: 1 });
    else if (kind === 'box') { cr3Box(out, xx, y + 0.3, zz, 1.5, 0.6 + H(seed, 2) * 0.5, 1.5, cr3Mix(P.trim, P.plate, 0.5 + H(i, seed) * 0.3), { np: 1 }); }
    else if (kind === 'cell') { cr3Box(out, xx, y + 0.1, zz, 1.5, 0.2, 1.5, P.dark, { np: 1 }); cr3Box(out, xx, y + 0.22, zz, 1.1, 0.06, 1.1, P.plate2, { np: 1 }); if (i % 5 === 2) cr3Box(out, xx + 0.55, y + 0.26, zz + 0.55, 0.2, 0.08, 0.2, P.strip, { e: 1 }); }
    else if (kind === 'gun') cr3Gun(out, P, xx, y + 0.1, zz, 0.7, 2); });
}
// DESIGN 1, 'spear': the long blue-steel dreadnought: one sculpted hull, raised armour plates, side sponsons with batteries, a tapered bridge tower, a spear nose
function cr3Spear(out, P, H) {
  const xs = []; for (let x = -50; x < 40; x += 4.5) xs.push(x); [40, 44, 48, 51, 54].forEach(v => xs.push(v));
  const secs = xs.map(x => [x, cr3SpProfile(x)]);
  cr3Loft(out, secs, P.hull, { tone: (i, k) => cr3Mix(P.hull, P.plate, Math.floor(H(i, k) * 4) / 4 * 0.6), plates: (i, k) => k >= 1 && k <= 18 });
  // the first plates over the shoulders: a second skin of large raised armour on the upper hull, stepped along the length
  for (let i = 0; i + 1 < xs.length - 4; i++) { const a = xs[i], b = xs[i + 1], w0 = cr3SpW(a), w1 = cr3SpW(b), h0 = cr3SpH(a), h1 = cr3SpH(b); if (a < -46) continue;
    cr3Block(out, a + 0.25, b - 0.25, w0 * 0.58, w1 * 0.58, h0 * 0.99, h0 * 1.07 + 0.35, h1 * 0.99, h1 * 1.07 + 0.35, cr3Mix(P.plate, P.deck, H(i, 5)), { pn: 3.4, tk: 0.86 });
    if (a >= -34 && a < 30) cr3Block(out, a + 0.6, b - 0.6, w0 * 0.34, w1 * 0.34, h0 * 1.07 + 0.35, h0 * 1.07 + 1.35 + H(i, 6) * 0.6, h1 * 1.07 + 0.35, h1 * 1.07 + 1.35 + H(i, 6) * 0.6, cr3Mix(P.hull, P.plate, H(i, 7)), { pn: 2.6, tk: 0.8 }); }
  // the spear: two prongs on a long narrow nose, and a dark sensor needle between them
  cr3Block(out, 51, 66, 0.9, 0.2, 0.0, 1.2, 0.1, 0.9, P.trim, { pn: 1.5, tk: 0.8 });
  [-1, 1].forEach(s => cr3Block(out, 48, 64, 0.5, 0.12, -0.5, 0.7, -0.2, 0.4, P.plate2, { z: s * 2.3, pn: 1.2 }));
  // the aft deck: clear (the ready room's hatch is on it)
  cr3Hatch(out, P);
  // the side sponsons: a long armoured pod along each flank, a battery of turrets on it, a row of windows down its outer face
  [-1, 1].forEach((sg, si) => { for (let i = 0; i < 6; i++) { const a = -22 + i * 6.2, b = a + 6.2, zc = sg * (cr3SpW(a + 3) + 1.6), w0 = 3.6 - Math.abs(a + 3) * 0.02, tk = 0.82;
      cr3Block(out, a + 0.15, b - 0.15, w0, w0, -1.8, 1.4 + H(i + si * 9, 3) * 0.5, -1.8, 1.4 + H(i + si * 9, 3) * 0.5, cr3Mix(P.plate2, P.plate, H(i, 9 + si)), { z: zc, pn: 3, tk });
      cr3Gun(out, P, a + 3.1, 1.4 + H(i + si * 9, 3) * 0.5 - 0.05, zc, 1.15, 2); }
    cr3Block(out, 17.7, 22, 3.4, 2.4, -1.8, 1.4, -1.8, 1.4, P.hull, { z: sg * (cr3SpW(20) + 1.6), pn: 2.4, tk: 0.8 });
    for (let x = -22; x < 17; x += 1.3) { const zc = sg * (cr3SpW(x) + 1.6 + 3.6 * 0.99); if (H(x, 61 + si) < 0.25) continue; cr3Box(out, x, 0.2, zc, 0.55, 0.28, 0.1, P.window, { e: 1 }); if (H(x, 63 + si) < 0.5) cr3Box(out, x, 0.8, zc - sg * 0.12, 0.55, 0.28, 0.1, P.window, { e: 1 }); } });
  // the tower: a sculpted stack (smooth faces, no tiles): a wide sloped base, a waisted neck, a bridge that flares out under a band of glass, a roof, a dish and two masts; ribs and slits on it
  { const T = cr3SpTop(-20, 0) + 1.0, N = { np: 1 };
    cr3Block(out, -31, -11, 7.8, 6.6, T, T + 4.2, T, T + 4.2, P.tower, Object.assign({ tk: 0.74 }, N)); cr3Block(out, -29, -13, 5.2, 4.5, T + 4.2, T + 8.0, T + 4.2, T + 8.0, P.hull, Object.assign({ tk: 0.66 }, N)); cr3Block(out, -26, -16, 2.6, 2.2, T + 8.0, T + 11.6, T + 8.0, T + 11.6, P.tower, Object.assign({ tk: 0.8 }, N));
    cr3Block(out, -30.5, -11.5, 3.2, 2.9, T + 11.6, T + 12.8, T + 11.6, T + 12.8, P.plate2, Object.assign({ tk: 1.5 }, N)); cr3Block(out, -31, -11, 5.4, 4.4, T + 12.8, T + 15.2, T + 12.8, T + 15.2, P.plate, Object.assign({ tk: 1.0 }, N)); cr3Block(out, -31.6, -10.4, 6.0, 5.0, T + 15.2, T + 15.9, T + 15.2, T + 15.9, P.deck, Object.assign({ tk: 0.86 }, N));
    cr3Box(out, -10.7, T + 14.0, 0, 0.16, 0.9, 9.6, P.bridge, { e: 1 }); [-1, 1].forEach(s => cr3Box(out, -21, T + 14.0, s * 5.35, 17.5, 0.9, 0.16, P.bridge, { e: 1 }));
    for (let x = -29; x < -12; x += 3.4) [-1, 1].forEach(sg => { cr3Box(out, x, T + 2.2, sg * (7.0 - 0.5), 0.34, 3.4, 0.5, P.plate2, N); cr3Box(out, x, T + 6.0, sg * 4.4, 0.3, 3.0, 0.45, P.plate2, N); });   // vertical ribs
    cr3Prism(out, -24, -23, T + 16.7, 0, 2.6, 2.2, P.plate, null, 12); cr3Prism(out, -23.2, -22.8, T + 17.9, 0, 1.6, 0.4, P.trim, null, 12);
    [-2.8, 2.8].forEach((z, i) => { cr3Box(out, -17 - i * 3, T + 20.3, z, 0.28, 6.4, 0.28, P.trim, N); cr3Box(out, -17 - i * 3, T + 21.9, z, 0.28, 0.28, 2.4, P.trim, N); cr3Box(out, -17 - i * 3, T + 23.6, z, 0.4, 0.4, 0.4, P.strip, { e: 1 }); });
    [-1, 1].forEach((s, si) => { for (let x = -29.5; x < -12.5; x += 0.95) { if (H(x, 71 + si) < 0.12) continue; cr3Box(out, x, T + 2.0, s * (7.4 * 0.86 + 0.04), 0.5, 0.26, 0.1, P.window, { e: 1 }); if (H(x, 73 + si) < 0.7) cr3Box(out, x, T + 2.7, s * (7.4 * 0.86 - 0.05), 0.5, 0.26, 0.1, P.window, { e: 1 }); if (H(x, 75 + si) < 0.55) cr3Box(out, x, T + 6.0, s * 4.7, 0.5, 0.26, 0.1, P.window, { e: 1 }); } }); }
  // the dorsal batteries: three twin-barrel turrets along the crown fore of the tower, and four smaller further forward
  [-6, 3, 12].forEach((x, i) => cr3Gun(out, P, x, cr3SpTop(x, 0) + 1.0, 0, 1.7 - i * 0.12, 3)); [19, 24, 29, 33].forEach((x, i) => { [-1, 1].forEach(s => cr3Gun(out, P, x, cr3SpTop(x, s * 1.4), s * 1.6, 0.9 - i * 0.05, 2)); });
  // hundreds of small windows down the hull's flanks, in rows and trios (the lit ones are the warm light of the ship)
  [-1, 1].forEach((sg, si) => { for (let x = -46; x < 46; x += 1.15) { const w = cr3SpW(x); if (x > -24 && x < 18) continue; if (H(x, 20 + si) < 0.3) continue;
    for (let r = 0; r < 3; r++) { if (H(x * 1.7, 30 + si * 5 + r) < 0.42) continue; cr3Box(out, x, 0.15 + r * 0.55, sg * (w * (0.995 - r * 0.012) + 0.05), 0.55, 0.26, 0.1, P.window, { e: 1 }); } } });
  cr3Flank(out, P, H, cr3SpW, -46, 46, 0);
  // the yellow trim lines, the greebles and the fine detail on the plates
  for (let x = -46; x < 40; x += 4.6) if (H(x, 77) < 0.6) [-1, 1].forEach(sg => cr3Box(out, x + 2, cr3SpTop(x, cr3SpW(x) * 0.6) + 0.1, sg * cr3SpW(x) * 0.6, 2.4 + H(x, 78) * 4, 0.1, 0.4, P.accent, { pn: 4 }));
  { const surf = (x, z) => cr3SpDeck(x, z) + 0.05, skip = (x, z) => cr3OnHatch(x, z) || (x > -33 && x < -9 && Math.abs(z) < 9) || Math.abs(z) > cr3SpW(x) * 0.84 || x > 44;
    const R = [[1.9, 'cell', -9, 40], [3.7, 'box', -9, 36], [5.5, 'pipe', -9, 32], [7.3, 'vent', -9, 30], [9.1, 'cell', -9, 26], [10.9, 'box', -9, 22], [12.7, 'vent', -9, 16], [14.4, 'cell', -9, 12], [8.6, 'vent', -46, -33], [10.4, 'cell', -46, -33], [12.2, 'box', -46, -33], [14.0, 'vent', -46, -33]];
    [-1, 1].forEach((sg, si) => R.forEach((r, i) => cr3Row(out, P, H, r[1], r[2], r[3], sg * r[0], surf, skip, 5 + i + si * 20)));
    cr3Row(out, P, H, 'cell', 20, 44, 0, surf, skip, 12); cr3Row(out, P, H, 'gun', -4, 36, 0, surf, () => false, 13); }
  cr3Greebles(out, P, H, 70, 31, [-47, 44], x => cr3SpW(x) * 0.7, (x, z) => { if (cr3OnHatch(x, z) || (x > -33 && x < -9 && Math.abs(z) < 9)) return null; return cr3SpTop(x, z) + 0.2; });   // (a few odd parts among the rows)
  cr3Stern(out, P, 11.2, [[-6.2, 2.4, 2.1], [6.2, 2.4, 2.1], [-6.6, -1.8, 1.8], [6.6, -1.8, 1.8], [-9.6, 0.4, 1.4], [9.6, 0.4, 1.4], [0, 3.0, 1.3]]);
}

// ---- the shared kit of the designs (windows, batteries, the hatch, the tower, the engines, the greebles) ----
const cr3Wins = (out, P, H, x0, x1, y, z, k, seed) => { for (let x = x0; x <= x1; x += k) { if (H(x, seed) < 0.22) continue; const grp = H(x * 0.3, seed + 3) < 0.35; cr3Box(out, x, y, z, grp ? 0.5 : 1.0, 0.34, 0.1, P.window, { e: 1 }); if (grp) { cr3Box(out, x + 0.8, y, z, 0.5, 0.34, 0.1, P.window, { e: 1 }); cr3Box(out, x + 1.6, y, z, 0.5, 0.34, 0.1, P.window, { e: 1 }); } } };
const cr3Gun = (out, P, x, y, z, r, n) => { cr3Block(out, x - r, x + r, r, r, y, y + r * 0.7, y, y + r * 0.7, P.gun, { z, pn: 1.4 }); for (let i = 0; i < n; i++) cr3Prism(out, x + r, x + r + r * 2.4, y + r * 0.35, z + (i - (n - 1) / 2) * r * 0.62, r * 0.14, r * 0.12, P.barrel, null, 6); };
function cr3Hatch(out, P) { const Hh = CR3.hatch; cr3Block(out, Hh.x0, Hh.x1, Hh.z, Hh.z, Hh.y, Hh.y + 0.18, Hh.y, Hh.y + 0.18, P.deck, { pn: 5, hatch: 1 });
  [[Hh.x0, -Hh.z], [Hh.x0, Hh.z], [Hh.x1, -Hh.z], [Hh.x1, Hh.z]].forEach(q => cr3Box(out, q[0], Hh.y + 0.3, q[1], 0.7, 0.3, 0.7, P.strip, { e: 1 }));
  for (let k = 1; k < 4; k++) cr3Box(out, Hh.x0 + (Hh.x1 - Hh.x0) * k / 4, Hh.y + 0.22, 0, 0.18, 0.06, Hh.z * 1.7, P.trim); }
// a bridge tower: base from x0 (it is 16 long), up to height top, a glass band round the bridge, two masts; k scales it
function cr3Tower(out, P, H, x0, y0, k) { k = k || 1; const x1 = x0 + 16 * k, xm = (x0 + x1) / 2, w = 6.6 * k;
  cr3Block(out, x0, x1, w, w * 0.9, y0, y0 + 5 * k, y0, y0 + 5 * k, P.tower, { pn: 2.4 }); cr3Block(out, x0 + 2 * k, x1 - 2 * k, w * 0.7, w * 0.64, y0 + 5 * k, y0 + 7.2 * k, y0 + 5 * k, y0 + 7.2 * k, P.hull, { pn: 2.2 });
  cr3Block(out, xm - 4 * k, xm + 4 * k, 1.8 * k, 1.6 * k, y0 + 7.2 * k, y0 + 13.4 * k, y0 + 7.2 * k, y0 + 13.4 * k, P.tower, { pn: 2.0 });
  cr3Block(out, x0 - 1 * k, x1 + 1 * k, w * 0.97, w * 0.9, y0 + 13.4 * k, y0 + 16.4 * k, y0 + 13.4 * k, y0 + 16.4 * k, P.plate, { pn: 2.2 }); cr3Block(out, x0 - 1.6 * k, x1 + 1.6 * k, w * 1.06, w * 1.0, y0 + 16.4 * k, y0 + 17 * k, y0 + 16.4 * k, y0 + 17 * k, P.deck, { pn: 3 });
  cr3Box(out, x1 + 0.15 * k, y0 + 14.9 * k, 0, 0.2, 1.4 * k, w * 1.7, P.bridge, { e: 1 }); [-1, 1].forEach(s => cr3Box(out, xm, y0 + 14.9 * k, s * (w * 0.98 + 0.1), 12.5 * k, 1.4 * k, 0.2, P.bridge, { e: 1 }));
  [-2.6, 2.6].forEach((z, i) => { cr3Box(out, xm - i * 2, y0 + 20.2 * k, z * k, 0.3, 6.4 * k, 0.3, P.trim); cr3Box(out, xm - i * 2, y0 + 21.8 * k, z * k, 0.3, 0.3, 2.6, P.trim); cr3Box(out, xm - i * 2, y0 + 23.1 * k, z * k, 0.4, 0.4, 0.4, P.strip, { e: 1 }); });
  cr3Wins(out, P, H, x0 + 1.5, x1 - 1.5, y0 + 2.8, -(w * 0.9 + 0.05), 1, 1.5, 11); cr3Wins(out, P, H, x0 + 1.5, x1 - 1.5, y0 + 2.8, w * 0.9 + 0.05, 1, 1.5, 12); }
// the stern: the engine block, the bay's door in the middle and the cluster of blue engines; list [z, y, r]
function cr3Stern(out, P, hw, eng) { cr3Block(out, -56, -49.5, hw, hw * 0.96, -3.6, 4.2, -3.6, 4.2, P.plate2, { np: 1 });
  for (let j = 0; j < 7; j++) { const y = -3.1 + j * 1.05, sh = 0.2 + (j % 2) * 0.05; [-1, 1].forEach(sg => cr3Box(out, -56.35 - sh / 2 + 0.1, y + 0.5, sg * (3.6 + (hw - 0.9 - 3.6) / 2), sh, 0.9, hw - 0.9 - 3.6 - 0.1, j % 3 ? P.plate : P.hull, { np: 1 })); if (y > 0.9) cr3Box(out, -56.35, y + 0.5, 0, 0.3, 0.9, 2 * hw - 1.8, P.plate, { np: 1 }); }
  [-1, 1].forEach(sg => cr3Box(out, -56.5, 1.5, sg * (hw - 0.5), 0.3, 6.4, 0.18, P.accent, { np: 1 }));
  cr3Box(out, -56.05, -1.1, 0, 0.3, 3.6, 5.8, P.bay, { e: 1 }); cr3Block(out, -56.4, -56.0, 3.4, 3.0, -3.2, 0.9, -3.2, 0.9, P.dark, { pn: 1 });
  eng.forEach(q => { cr3Prism(out, -60, -56, q[1], q[0], q[2] * 0.82, q[2], P.trim, null, 8); cr3Prism(out, -60.2, -60, q[1], q[0], q[2] * 0.7, q[2] * 0.7, P.trim, P.engine, 8); }); }
// n little blocks scattered where the region says (a function (x, z) -> the height of the surface there or null), none on the hatch or under the tower
function cr3Greebles(out, P, H, n, seed, xr, zr, surf) { n = Math.round(n * CR3.density); for (let i = 0; i < n; i++) { const x = xr[0] + H(i, seed + 1) * (xr[1] - xr[0]), z = (H(i, seed + 2) - 0.5) * 2 * zr(x), base = surf(x, z); if (base == null) continue;
  const kind = H(i, seed + 9), pipe = kind < 0.14, tiny = kind > 0.55, sx = pipe ? 3 + H(i, seed + 3) * 6 : tiny ? 0.25 + H(i, seed + 3) * 0.6 : 0.5 + H(i, seed + 3) * 2.2, sy = pipe ? 0.22 + H(i, seed + 4) * 0.2 : tiny ? 0.15 + H(i, seed + 4) * 0.3 : 0.2 + H(i, seed + 4) * 0.9, sz = pipe ? 0.22 + H(i, seed + 5) * 0.2 : tiny ? 0.25 + H(i, seed + 5) * 0.6 : 0.5 + H(i, seed + 5) * 2.0; cr3Box(out, x, base + sy / 2 - 0.05, z, sx, sy, sz, cr3Mix(P.trim, P.plate, H(i, seed + 6) * 0.9), { pn: 1.0 + H(i, seed + 7) }); if (H(i, seed + 8) < 0.1) cr3Box(out, x, base + sy + 0.05, z, sx * 0.4, 0.12, sz * 0.4, P.strip, { e: 1 }); } }
const cr3OnHatch = (x, z) => x > CR3.hatch.x0 - 1.2 && x < CR3.hatch.x1 + 1.2 && Math.abs(z) < CR3.hatch.z + 1.2;
// a stepped band of armour layers over a hull section: for each segment a lower plate and layers up, each narrower; the segments run along x with the half width function w
function cr3Layers(out, P, H, xs, W, y0, layers, seed) { for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], w0 = W(a), w1 = W(b);
  layers.forEach((L, j) => { if (a < L.x0 || b > L.x1) return; const lo = y0 + L.y, hi = lo + L.h + (H(i, seed + j) - 0.5) * 0.5; cr3Block(out, a + 0.15 + j * 0.2, b - 0.15 - j * 0.2, w0 * L.w, w1 * L.w, lo, hi, lo, hi, cr3Mix(P.hull, j % 2 ? P.deck : P.plate, H(i, seed + 20 + j)), { pn: 3.2 - j * 0.35, tk: 0.88 }); }); } }
// the designs' own colours, over the palette (the hull colours stay in one place per design: change them here)
CR3.designs = { spear: { pal: { hull: [0.14, 0.215, 0.29], plate: [0.18, 0.275, 0.36], plate2: [0.10, 0.155, 0.21], deck: [0.21, 0.31, 0.40], tower: [0.16, 0.245, 0.33], trim: [0.07, 0.10, 0.14], window: [1.0, 0.70, 0.28], accent: [0.78, 0.58, 0.12] } },
  hammer: { pal: { hull: [0.15, 0.17, 0.20], plate: [0.20, 0.225, 0.26], plate2: [0.09, 0.105, 0.125], deck: [0.24, 0.27, 0.31], tower: [0.17, 0.19, 0.23], trim: [0.06, 0.07, 0.09], window: [1.0, 0.68, 0.26], accent: [0.78, 0.5, 0.1] } },
  wedge: { pal: { hull: [0.22, 0.20, 0.17], plate: [0.29, 0.265, 0.22], plate2: [0.13, 0.12, 0.10], deck: [0.34, 0.31, 0.26], tower: [0.25, 0.23, 0.19], trim: [0.08, 0.07, 0.06], window: [1.0, 0.72, 0.30], accent: [0.70, 0.18, 0.12] } },
  twin: { pal: { hull: [0.13, 0.22, 0.21], plate: [0.17, 0.285, 0.27], plate2: [0.09, 0.15, 0.145], deck: [0.20, 0.33, 0.31], tower: [0.15, 0.25, 0.24], trim: [0.06, 0.10, 0.10], window: [1.0, 0.72, 0.30], accent: [0.80, 0.6, 0.14] } } };
// ---- the generic ship: the same parts as the spear (a lofted hull with raised plates, armour terraces, rows of fitted parts, a sculpted tower, windows, a plated stern) from a spec ----
// spec: { K: [[x, half width]], h: crown height (x), x0, x1: the hull's ends, terr: [{ x0, x1, wf, up }], tower: { xc, k, T }, rows: [[z, kind, xa, xb]], guns: [[x, z, r, n]], flank: [[xa, xb]], stern: { hw, eng } }
function cr3Ring(w, h) { const d = 4.2 + w * 0.05, R = [[0, -d], [0.45, -d * 0.93], [0.82, -d * 0.55], [0.99, -0.4], [1, 0.5], [0.94, h * 0.5], [0.8, h * 0.85], [0.55, h * 0.98], [0.28, h * 1.05], [0, h * 1.07]], r = [];
  R.forEach(q => r.push([q[0] * w, q[1]])); for (let i = R.length - 2; i >= 1; i--) r.push([-R[i][0] * w, R[i][1]]); return r; }
const cr3Lerp = (K, x) => { for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const t = (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * t; } return K[K.length - 1][1]; };
// the sculpted tower at xc (its middle), scaled k, its base at height T; everything in its own units times k
function cr3Tower2(out, P, H, xc, T, k, zc) { zc = zc || 0; const N = { np: 1, z: zc }, X = x => xc + x * k, B = (x0, x1, w0, w1, y0, y1, c, tk) => cr3Block(out, X(x0), X(x1), w0 * k, w1 * k, T + y0 * k, T + y1 * k, T + y0 * k, T + y1 * k, c, Object.assign({ tk }, N));
  B(-10, 10, 7.8, 6.6, 0, 4.2, P.tower, 0.74); B(-8, 8, 5.2, 4.5, 4.2, 8.0, P.hull, 0.66); B(-5, 5, 2.6, 2.2, 8.0, 11.6, P.tower, 0.8); B(-9.5, 9.5, 3.2, 2.9, 11.6, 12.8, P.plate2, 1.5); B(-10, 10, 5.4, 4.4, 12.8, 15.2, P.plate, 1.0); B(-10.6, 10.6, 6.0, 5.0, 15.2, 15.9, P.deck, 0.86);
  cr3Box(out, X(10.3), T + 14.0 * k, zc, 0.16, 0.9 * k, 9.6 * k, P.bridge, { e: 1 }); [-1, 1].forEach(sg => cr3Box(out, xc, T + 14.0 * k, zc + sg * 5.35 * k, 17.5 * k, 0.9 * k, 0.16, P.bridge, { e: 1 }));
  for (let x = -8; x < 9; x += 3.4) [-1, 1].forEach(sg => { cr3Box(out, X(x), T + 2.2 * k, zc + sg * 6.5 * k, 0.34, 3.4 * k, 0.5, P.plate2, { np: 1 }); cr3Box(out, X(x), T + 6.0 * k, zc + sg * 4.4 * k, 0.3, 3.0 * k, 0.45, P.plate2, { np: 1 }); });
  cr3Prism(out, X(-3), X(-2), T + 16.7 * k, zc, 2.6 * k, 2.2 * k, P.plate, null, 12); cr3Prism(out, X(-2.2), X(-1.8), T + 17.9 * k, zc, 1.6 * k, 0.4, P.trim, null, 12);
  [-2.8, 2.8].forEach((z, i) => { cr3Box(out, X(4 - i * 3), T + 20.3 * k, zc + z * k, 0.28, 6.4 * k, 0.28, P.trim, { np: 1 }); cr3Box(out, X(4 - i * 3), T + 21.9 * k, zc + z * k, 0.28, 0.28, 2.4, P.trim, { np: 1 }); cr3Box(out, X(4 - i * 3), T + 23.6 * k, zc + z * k, 0.4, 0.4, 0.4, P.strip, { e: 1 }); });
  [-1, 1].forEach((sg, si) => { for (let x = -8.5; x < 8.5; x += 0.95) { if (H(x + xc, 71 + si) < 0.12) continue; cr3Box(out, X(x), T + 2.0 * k, zc + sg * (7.4 * 0.86 * k + 0.04), 0.5, 0.26, 0.1, P.window, { e: 1 }); if (H(x, 73 + si) < 0.7) cr3Box(out, X(x), T + 2.7 * k, zc + sg * (7.4 * 0.86 * k - 0.05), 0.5, 0.26, 0.1, P.window, { e: 1 }); if (H(x, 75 + si) < 0.55) cr3Box(out, X(x), T + 6.0 * k, zc + sg * 4.7 * k, 0.5, 0.26, 0.1, P.window, { e: 1 }); } }); }
// flank detail on the lofted skin: a course of dark slabs with lit slits and a thin trim line, so the side is not blank
function cr3Flank(out, P, H, W, xa, xb, zc, sgs) { (sgs || [-1, 1]).forEach((sg, si) => { for (let x = xa; x < xb; x += 3.4) { const w = W(x + 1.7); cr3Box(out, x + 1.7, -1.0, (zc || 0) + sg * (w * 0.99 + 0.04), 3.0, 0.55, 0.1, P.plate2, { np: 1 }); cr3Box(out, x + 1.7, -2.1, (zc || 0) + sg * (w * 0.93 + 0.05), 3.0, 0.4, 0.1, P.plate2, { np: 1 });
    if (H(x, 91 + si) < 0.7) cr3Box(out, x + 0.6 + H(x, 92) * 1.6, -1.0, (zc || 0) + sg * (w * 0.99 + 0.1), 0.5, 0.18, 0.08, P.window, { e: 1 }); cr3Box(out, x + 1.7, -2.85, (zc || 0) + sg * (w * 0.88 + 0.05), 3.0, 0.1, 0.1, P.accent, { np: 1 }); } }); }
function cr3Hull(out, P, H, S) {
  const W = x => cr3Lerp(S.K, x), Ht = S.h, xs = []; for (let x = S.x0; x < S.x1 - 8; x += 4.5) xs.push(x); [S.x1 - 8, S.x1 - 4, S.x1 - 1.5, S.x1].forEach(v => xs.push(v));
  cr3Loft(out, xs.map(x => [x, cr3Ring(W(x), Ht(x)).map(q => [q[0] + (S.zc || 0), q[1]])]), P.hull, { tone: (i, k) => cr3Mix(P.hull, P.plate, Math.floor(H(i, k) * 4) / 4 * 0.6), plates: (i, k) => k >= 1 && k <= 18 });
  const deck = (x, z) => { let y = Ht(x) * 1.07; (S.terr || []).forEach(t => { if (x >= t.x0 && x < t.x1 && Math.abs(z - (S.zc || 0)) < t.wf * W(x) * 0.93) y = Math.max(y, Ht(x) * 1.07 + t.up + 0.05); }); return y; };
  for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], w0 = W(a), w1 = W(b), h0 = Ht(a), h1 = Ht(b); (S.terr || []).forEach((t, j) => { if (a < t.x0 || b > t.x1 + 4.5) return; cr3Block(out, a + 0.25 + j * 0.15, b - 0.25 - j * 0.15, w0 * t.wf, w1 * t.wf, h0 * 0.99, h0 * 1.07 + t.up, h1 * 0.99, h1 * 1.07 + t.up, cr3Mix(P.plate, j % 2 ? P.hull : P.deck, H(i, 5 + j)), { pn: 3.4 - j * 0.4, tk: 0.86 - j * 0.03, z: S.zc || 0 }); }); }
  if (S.tip) { const t = S.tip; cr3Block(out, t.x0, t.x0 + 15, 0.9, 0.2, 0.0, 1.2, 0.1, 0.9, P.trim, { pn: 1.5, tk: 0.8, z: S.zc || 0 }); [-1, 1].forEach(sg => cr3Block(out, t.x0 - 3, t.x0 + 13, 0.5, 0.12, -0.5, 0.7, -0.2, 0.4, P.plate2, { z: (S.zc || 0) + sg * 2.3, pn: 1.2 })); }
  if (S.tower) { const T = S.tower; cr3Tower2(out, P, H, T.xc, deck(T.xc, S.zc || 0) + 0.8, T.k, S.zc || 0); }
  (S.spons || []).forEach(sp => [-1, 1].forEach((sg, si) => { for (let x = sp[0]; x + 6 <= sp[1] + 0.1; x += 6.2) { const zc = (S.zc || 0) + sg * (W(x + 3) + sp[2]), top = 1.4 + H(x, 3 + si) * 0.5; cr3Block(out, x + 0.15, x + 6.05, sp[3], sp[3], -1.8, top, -1.8, top, cr3Mix(P.plate2, P.plate, H(x, 9 + si)), { z: zc, pn: 3, tk: 0.82 }); cr3Gun(out, P, x + 3.1, top - 0.05, zc, 1.15, 2); } }));
  (S.guns || []).forEach(g => cr3Gun(out, P, g[0], deck(g[0], g[1]) + 0.05, g[1], g[2], g[3]));
  const surf = (x, z) => deck(x, z) + 0.05, skip = (x, z) => cr3OnHatch(x, z) || (S.tower && Math.abs(x - S.tower.xc) < 12 * S.tower.k && Math.abs(z - (S.zc || 0)) < 9 * S.tower.k) || Math.abs(z - (S.zc || 0)) > W(x) * 0.84 || x > S.x1 - 6;
  (S.rows || []).forEach((r, i) => [-1, 1].forEach((sg, si) => cr3Row(out, P, H, r[1], r[2], r[3], (S.zc || 0) + sg * r[0], surf, skip, 5 + i + si * 20)));
  (S.flank || []).forEach(f => cr3Flank(out, P, H, W, f[0], f[1], S.zc || 0, f[2]));
  [-1, 1].forEach((sg, si) => { for (let x = S.x0 + 4; x < S.x1 - 6; x += 1.15) { const w = W(x); if ((S.nowin || []).some(r => x > r[0] && x < r[1])) continue; if (H(x, 20 + si) < 0.3) continue; for (let r = 0; r < 3; r++) { if (H(x * 1.7, 30 + si * 5 + r) < 0.42) continue; cr3Box(out, x, 0.15 + r * 0.55, (S.zc || 0) + sg * (w * (0.995 - r * 0.012) + 0.05), 0.55, 0.26, 0.1, P.window, { e: 1 }); } } });
  cr3Greebles(out, P, H, S.odd || 50, 31, [S.x0 + 2, S.x1 - 8], x => W(x) * 0.7, (x, z) => (cr3OnHatch(x, z) || (S.tower && Math.abs(x - S.tower.xc) < 12 * S.tower.k && Math.abs(z) < 9 * S.tower.k)) ? null : deck(x, z) + 0.15);
  return { W, deck };
}
// DESIGN 2, 'hammer': a long narrow keel and a wide armoured hammerhead at the bow, a tall bridge amidships, batteries on the head
function cr3Hammer(out, P, H) {
  const S = { K: [[-50, 11.5], [-42, 12.6], [-34, 11], [-30, 6.6], [22, 6.4], [26, 12], [30, 17.5], [40, 16.5], [47, 11], [53, 4.5], [58, 1.2]], h: x => 3.3 - Math.max(0, -x - 38) * 0.05, x0: -50, x1: 58,
    terr: [{ x0: -32, x1: 22, wf: 0.62, up: 0.5 }, { x0: -26, x1: 18, wf: 0.3, up: 1.5 }, { x0: 27, x1: 52, wf: 0.66, up: 0.7 }, { x0: 30, x1: 46, wf: 0.36, up: 1.8 }], tower: { xc: -9, k: 1.15 },
    rows: [[2.4, 'cell', 8, 22], [4.6, 'box', 8, 22], [3.2, 'vent', 30, 52], [6.2, 'box', 30, 50], [9.4, 'cell', 29, 50], [12.2, 'vent', 30, 48], [3.4, 'pipe', -30, -14], [4.2, 'cell', -30, -22], [8.6, 'vent', -46, -33], [10.4, 'cell', -46, -33]],
    guns: [[40, -5.2, 1.4, 3], [40, 5.2, 1.4, 3], [34, -8.4, 1.3, 2], [34, 8.4, 1.3, 2], [44, -9, 1.2, 2], [44, 9, 1.2, 2], [10, 0, 1.7, 3], [17, 0, 1.5, 3]],
    flank: [[-48, -32], [-28, 22], [28, 54]], nowin: [[-30, 26]], odd: 40, spons: [[-8, 16, 1.2, 2.0]] };
  cr3Hull(out, P, H, S); cr3Hatch(out, P); cr3Box(out, 58.1, 1.8, 0, 0.3, 0.9, 6, P.bridge, { e: 1 });
  cr3Stern(out, P, 10.8, [[-6.2, 2.4, 2.1], [6.2, 2.4, 2.1], [-6.6, -1.8, 1.8], [6.6, -1.8, 1.8], [-9.4, 0.5, 1.4], [9.4, 0.5, 1.4], [0, 3.0, 1.3]]);
}
// DESIGN 3, 'wedge': a heavy dart of stepped layered plates, each layer shorter and narrower, a low broad bridge on the top step, rows of batteries along each step
function cr3Wedge(out, P, H) {
  const S = { K: [[-50, 21], [-20, 15.5], [10, 9.5], [40, 3.6], [52, 1.2]], h: x => 3.0, x0: -50, x1: 52,
    terr: [{ x0: -36, x1: 46, wf: 0.86, up: 1.3 }, { x0: -30, x1: 40, wf: 0.68, up: 2.7 }, { x0: -24, x1: 34, wf: 0.5, up: 4.1 }, { x0: -18, x1: 28, wf: 0.34, up: 5.5 }], tower: { xc: -22, k: 0.9 },
    rows: [[3.0, 'cell', -14, 28], [5.4, 'vent', -18, 26], [7.4, 'box', -22, 30], [9.6, 'cell', -26, 34], [11.4, 'vent', -30, 38], [13.2, 'box', -34, 40], [15.4, 'cell', -34, 30], [8.8, 'vent', -46, -36], [12.6, 'cell', -46, -36], [16.4, 'box', -46, -36]],
    guns: [[-6, -9, 1.4, 2], [-6, 9, 1.4, 2], [6, -7, 1.3, 2], [6, 7, 1.3, 2], [18, -5, 1.2, 2], [18, 5, 1.2, 2], [-14, -12, 1.5, 3], [-14, 12, 1.5, 3], [0, 0, 1.7, 3], [12, 0, 1.5, 3]],
    flank: [[-48, 48]], odd: 40, spons: [] };
  cr3Hull(out, P, H, S); cr3Hatch(out, P);
  cr3Stern(out, P, 15, [[-9, 2.4, 2.4], [9, 2.4, 2.4], [-9.8, -1.8, 2.0], [9.8, -1.8, 2.0], [-14, 0.4, 1.6], [14, 0.4, 1.6], [0, 3.2, 1.6]]);
}
// DESIGN 4, 'twin': two long hulls side by side joined by a central hangar block and a bridge that spans them; the bay mouth is the gap at the stern between the hulls
function cr3Twin(out, P, H) {
  const mk = zc => ({ K: [[-50, 5.8], [-34, 6.2], [8, 5.2], [30, 3.6], [44, 1.8], [54, 0.7]], h: x => 3.0, x0: -50, x1: 54, zc, terr: [{ x0: -34, x1: 30, wf: 0.6, up: 0.6 }, { x0: -28, x1: 24, wf: 0.32, up: 1.5 }],
    rows: [[1.8, 'cell', -30, 28], [3.0, 'box', -30, 26], [2.4, 'vent', -30, 20]], guns: [[-18, zc, 1.5, 3], [-4, zc, 1.5, 3], [10, zc, 1.3, 3], [22, zc, 1.1, 2]], flank: [[-48, 50]], odd: 30, tip: { x0: 50 }, spons: [] });
  const Sa = mk(-12.6), Sb = mk(12.6); Sb.rows = Sb.rows.map(r => r); cr3Hull(out, P, H, Sa); cr3Hull(out, P, H, Sb);
  // the central hangar block between the hulls, the hatch on its aft deck, the bay's door at its stern, and the bridge on it with a span across both hulls
  cr3Block(out, -52, 12, 8.0, 8.0, -3, 1.8, -3, 1.8, P.plate2, { np: 1 }); cr3Block(out, -50, 10, 7.6, 7.6, 1.8, 2.3, 1.8, 2.3, P.hull, { np: 1 }); cr3Block(out, -56, -52, 3.8, 3.8, -3.2, 0.9, -3.2, 0.9, P.dark, { np: 1 }); cr3Box(out, -56.05, -1.1, 0, 0.3, 3.6, 5.8, P.bay, { e: 1 });
  cr3Hatch(out, P); cr3Tower2(out, P, H, -16, 2.3, 1.0, 0);
  cr3Block(out, -4, 12, 9.4, 9.4, 3.2, 4.6, 3.2, 4.6, P.deck, { np: 1 });
  [-1, 1].forEach((sg, si) => { for (let x = -4; x < 12; x += 3.6) cr3Box(out, x + 1.8, 4.8, sg * 4.6, 2.4, 0.4, 3.6, P.plate2, { np: 1 }); cr3Row(out, P, H, 'cell', -44, -33, sg * 5.6, () => 2.4, (x, z) => cr3OnHatch(x, z), 3 + si); });
  [-1, 1].forEach(sg => [-1.1, 1.1].forEach(k => { cr3Prism(out, -60, -56, 1.2, sg * 12.6 + k * 2.4, 1.7, 2.0, P.trim, null, 8); cr3Prism(out, -60.2, -60, 1.2, sg * 12.6 + k * 2.4, 1.4, 1.4, P.trim, P.engine, 8); cr3Block(out, -56, -49.5, 5.6, 5.4, -3.6, 4.2, -3.6, 4.2, P.plate2, { z: sg * 12.6, np: 1 }); }));
}

// DESIGN 5, 'scout' (Troy's small-ship pictures): a compact low shuttle-class ship, one smooth lofted hull (flat belly, broad shoulders, a raised ridge), a cockpit glass at the nose, panel lines, edge lights, twin engines
const cr3ScW = x => cr3Lerp([[-40, 19], [-28, 22], [-10, 21.5], [6, 18], [20, 11], [30, 5.6], [37, 2.4], [41, 0.7]], x);
const cr3ScH = x => cr3Lerp([[-40, 2.6], [-24, 3.6], [-6, 4.0], [10, 3.4], [28, 2.2], [41, 1.0]], x);
const cr3ScTop = (x, z) => cr3ScH(x) * (1.05 - 0.6 * Math.pow(Math.min(1, Math.abs(z) / cr3ScW(x)), 2.0));
function cr3ScRing(w, h) { const D = 2.3 * Math.min(1, 0.3 + w / 9), R = [[0, -D], [0.5, -D * 0.98], [0.86, -D * 0.78], [0.99, -D * 0.35], [1, 0.0], [0.93, h * 0.38], [0.72, h * 0.7], [0.4, h * 0.93], [0, h * 1.05]], r = [];
  R.forEach(q => r.push([q[0] * w, q[1]])); for (let i = R.length - 2; i >= 1; i--) r.push([-R[i][0] * w, R[i][1]]); return r; }
function cr3Scout(out, P, H) {
  const xs = []; for (let x = -42; x < 40; x += 3) xs.push(x); [38, 39.5, 40.5, 41].forEach(v => xs.push(v));
  cr3Loft(out, xs.map(x => [x, cr3ScRing(cr3ScW(x), cr3ScH(x))]), P.hull, { tone: (i, k) => { const r = H(i, k + 40), c = r < 0.62 ? cr3Mix(P.hull, P.plate, H(i, k) * 0.6) : P.patch[Math.floor(H(k, i + 9) * P.patch.length) % P.patch.length]; return i < 5 ? cr3Tint(c, 0.55 + i * 0.08) : c; }, plates: (i, k) => k >= 3 && k <= 12 });
  const sp = (x, w, h) => [x, [[-w, 0], [-w * 0.7, h * 0.8], [0, h], [w * 0.7, h * 0.8], [w, 0], [0, -0.6]]];
  cr3Loft(out, [-34, -24, -10, 4, 14, 20].map((x, i) => { const t = cr3ScTop(x, 0); const q = sp(x, [3.2, 5.2, 5.4, 4.2, 2.6, 1.2][i], [0.9, 1.8, 2.2, 1.7, 1.0, 0.3][i]); return [q[0], q[1].map(v => [v[0], v[1] + t - 0.35])]; }), P.deck, { plates: () => true });
  // cockpit glass: a smooth bubble on the nose deck, lit warm
  const q0 = out.quads.length, cx = 24, top = cr3ScTop(cx, 0), n = 8, sec = (x, r, hh) => [x, Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [Math.cos(t) * r, top - 0.3 + Math.max(0, Math.sin(t)) * hh - Math.max(0, -Math.sin(t)) * 0.2]; })];
  cr3Loft(out, [sec(cx - 9, 1.6, 0.8), sec(cx - 6, 3.0, 2.8), sec(cx - 1, 3.5, 3.8), sec(cx + 4, 2.8, 3.0), sec(cx + 8, 1.6, 1.5), sec(cx + 10, 0.5, 0.5)], P.glass, { });
  for (let i = q0; i < out.quads.length; i++) { out.quads[i].e = 1; out.quads[i].pn = 9; }
  cr3Block(out, cx - 10, cx + 11, 3.6, 0.9, top - 0.5, top + 0.15, top - 0.8, top - 0.2, P.trim, { np: 1, tk: 0.9 });   // the frame under the glass
  // armour panels: large flat plates over the shoulders and the ridge, fine rows behind the glass
  [-1, 1].forEach((sg, si) => { for (let x = -34; x < 14; x += 9) { const w = cr3ScW(x + 4.5) * 0.62, z = sg * w; cr3Block(out, x + 0.3, x + 8.6, w * 0.22, w * 0.22, cr3ScTop(x, z) - 0.4, cr3ScTop(x, z) + 0.14, cr3ScTop(x + 9, z) - 0.4, cr3ScTop(x + 9, z) + 0.14, P.patch[Math.floor(H(x, si + 3) * P.patch.length) % P.patch.length], { z, pn: 6, tk: 0.9 }); }
    cr3Row(out, P, H, 'vent', -30, -4, sg * 6.2, cr3ScTop, () => false, 3 + si); cr3Row(out, P, H, 'cell', -14, 12, sg * 9.5, cr3ScTop, () => false, 7 + si);
    
    // a battery on each shoulder, a lamp row and a blue edge light along the rim
    cr3Gun(out, P, -6, cr3ScTop(-6, sg * 10) + 0.05, sg * 10, 1.6, 2); cr3Gun(out, P, 6, cr3ScTop(6, sg * 7) + 0.05, sg * 7, 1.3, 2);
    for (let x = -36; x < 40; x += 3.2) { const w = cr3ScW(x); cr3Box(out, x, -0.55, sg * (w * 1.0 + 0.04), 1.5, 0.16, 0.1, P.engine, { e: 1 }); if (H(x, 4 + si) > 0.55) cr3Box(out, x + 1.2, 0.5, sg * (w * 0.99 + 0.04), 0.5, 0.26, 0.1, P.window, { e: 1 }); } });
  // worn working-ship fittings: exposed pipe runs, bolted-on boxes, a mast, a patch of mismatched plate or two
  [-1, 1].forEach((sg, si) => { [[-30, -8, 11.5], [-2, 14, 13.5]].forEach((r, j) => { const z = sg * r[2], y = cr3ScTop(0, z) + 0.7; cr3Prism(out, r[0], r[1], cr3ScTop((r[0] + r[1]) / 2, z) + 0.55, z, 0.45, 0.45, P.pipe, null, 6); cr3Box(out, r[0], cr3ScTop(r[0], z) + 0.3, z, 0.9, 0.6, 1.2, P.plate2, { np: 1 }); cr3Box(out, r[1], cr3ScTop(r[1], z) + 0.3, z, 0.9, 0.6, 1.2, P.plate2, { np: 1 }); void y; });
    for (let i = 0; i < 5; i++) { const x = -30 + H(i, 50 + si) * 50, z = sg * (3 + H(i, 60 + si) * 13); cr3Box(out, x, cr3ScTop(x, z) + 0.35, z, 1.2 + H(i, 70) * 1.8, 0.7, 1.2 + H(i, 71) * 1.6, P.patch[i % P.patch.length], { np: 1 }); }
    cr3Prism(out, -20, -14, cr3ScTop(-17, sg * 4) + 3, sg * 4, 0.12, 0.12, P.pipe, null, 6); });
  cr3Prism(out, -26, -25, cr3ScTop(-25, 0) + 6, 3, 0.1, 0.1, P.pipe, null, 6);
  // engines: two big nozzles at the stern in boxed housings
  [-1, 1].forEach(sg => { cr3Block(out, -46, -39, 4.4, 4.7, -2.0, 2.5, -2.0, 2.5, P.plate2, { z: sg * 8.5, np: 1, tk: 0.9 }); cr3Prism(out, -52, -46, 0.4, sg * 8.5, 2.6, 3.1, P.trim, null, 8); cr3Prism(out, -52.2, -52, 0.4, sg * 8.5, 2.0, 2.0, P.trim, P.engine, 8); });
  cr3Block(out, -45, -39, 5.5, 5.8, -2.3, 2.0, -2.3, 2.0, P.dark, { z: 0, np: 1 });
}
CR3.designs.scout = { pal: { hull: [0.36, 0.33, 0.28], plate: [0.30, 0.285, 0.25], plate2: [0.13, 0.12, 0.11], deck: [0.31, 0.29, 0.25], tower: [0.15, 0.16, 0.19], trim: [0.07, 0.075, 0.09], glass: [0.10, 0.06, 0.02], pipe: [0.26, 0.20, 0.15], patch: [[0.34, 0.31, 0.26], [0.40, 0.25, 0.14], [0.26, 0.29, 0.24], [0.30, 0.35, 0.40], [0.42, 0.36, 0.22], [0.22, 0.22, 0.22]], window: [1.0, 0.74, 0.36], accent: [0.8, 0.5, 0.12] } };
CR3.build = { spear: cr3Spear, hammer: cr3Hammer, wedge: cr3Wedge, twin: cr3Twin, scout: cr3Scout };
function cr3Model(opt) { const d = opt && opt.design && CR3.build[opt.design] ? opt.design : 'spear', out = { quads: [], n: 0, hatch: CR3.hatch, design: d }, P = Object.assign({}, CR3.pal, CR3.designs[d] ? CR3.designs[d].pal : {}); CR3.build[d](out, P, cr3Hash); return out; }
// ---- the rasteriser ----
function cr3Cam(opt) {
  const V = Object.assign({}, CR3.view, opt || {}); let e = V.eye, t = V.target; if (opt && opt.fit) { const b = opt.fit; t = [b.c[0], b.c[1], b.c[2]]; const d = [CR3.view.eye[0] - CR3.view.target[0], CR3.view.eye[1] - CR3.view.target[1], CR3.view.eye[2] - CR3.view.target[2]], dl = Math.hypot(d[0], d[1], d[2]), dist = b.r / Math.sin(V.fov * Math.PI / 360) * 0.74; e = [t[0] + d[0] / dl * dist, t[1] + d[1] / dl * dist, t[2] + d[2] / dl * dist]; } let f = [t[0] - e[0], t[1] - e[1], t[2] - e[2]]; const fl = Math.hypot(f[0], f[1], f[2]); f = f.map(v => v / fl);
  let r = [-f[2], 0, f[0]]; const rl = Math.hypot(r[0], r[2]); r = r.map(v => v / rl); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return { e, f, r, u, fov: V.fov, light: V.light };
}
function cr3Render(model, opt) {
  opt = opt || {}; const W = opt.w || 1600, H = opt.h || 900, SS = opt.ss || 2, w = W * SS, h = H * SS, P = CR3.pal;
  const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; model.quads.forEach(q => q.p.forEach(p => { for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], p[i]); bb[i + 3] = Math.max(bb[i + 3], p[i]); } })); const fitB = { c: [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, (bb[2] + bb[5]) / 2], r: Math.hypot(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2]) / 2 }, cam = cr3Cam(Object.assign({}, opt, { fit: opt.noFit ? null : fitB }));
  const foc = h / 2 / Math.tan(cam.fov * Math.PI / 360), cxp = w / 2, cyp = h / 2;
  const toCam = p => { const dx = p[0] - cam.e[0], dy = p[1] - cam.e[1], dz = p[2] - cam.e[2], d = dx * cam.f[0] + dy * cam.f[1] + dz * cam.f[2]; return [cxp + foc * (dx * cam.r[0] + dy * cam.r[1] + dz * cam.r[2]) / d, cyp - foc * (dx * cam.u[0] + dy * cam.u[1] + dz * cam.u[2]) / d, d]; };
  const L = (() => { const l = cam.light, n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
  // the light's frame (orthographic): the shadow map
  const lr = (() => { let r = [L[2], 0, -L[0]]; const n = Math.hypot(r[0], r[2]) || 1; return [r[0] / n, 0, r[2] / n]; })(), lu = [L[1] * lr[2] - L[2] * lr[1], L[2] * lr[0] - L[0] * lr[2], L[0] * lr[1] - L[1] * lr[0]];
  const SM = opt.shadow || 2048, SR = 80, sd = new Float32Array(SM * SM).fill(1e9), toL = p => [(p[0] * lr[0] + p[1] * lr[1] + p[2] * lr[2]) / SR * 0.5 * SM + SM / 2, (p[0] * lu[0] + p[1] * lu[1] + p[2] * lu[2]) / SR * 0.5 * SM + SM / 2, -(p[0] * L[0] + p[1] * L[1] + p[2] * L[2])];
  const tris = []; model.quads.forEach((q, qi) => { if (q.pl) return; const n = cr3Normal(q.p); [[0, 1, 2], [0, 2, 3]].forEach(t => tris.push({ q, qi, n, a: q.p[t[0]], b: q.p[t[1]], c: q.p[t[2]] })); });
  // shadow pass (every triangle: both sides, the depth along the light)
  tris.forEach(t => { const A = toL(t.a), B = toL(t.b), C = toL(t.c); const minx = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), maxx = Math.min(SM - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), miny = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), maxy = Math.min(SM - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-9) return;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) { const px = x + 0.5, py = y + 0.5, l0 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, l1 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, l2 = 1 - l0 - l1; if (l0 < 0 || l1 < 0 || l2 < 0) continue; const z = l0 * A[2] + l1 * B[2] + l2 * C[2]; if (z < sd[y * SM + x]) sd[y * SM + x] = z; } });
  // camera pass: the nearest triangle at each pixel, with its perspective-correct weights
  const zb = new Float32Array(w * h).fill(1e9), ti = new Int32Array(w * h).fill(-1), w0 = new Float32Array(w * h), w1 = new Float32Array(w * h);
  tris.forEach((t, k) => { const eyeV = [cam.e[0] - t.a[0], cam.e[1] - t.a[1], cam.e[2] - t.a[2]]; if (t.n[0] * eyeV[0] + t.n[1] * eyeV[1] + t.n[2] * eyeV[2] <= 0) return;
    const A = toCam(t.a), B = toCam(t.b), C = toCam(t.c); if (A[2] <= 0.1 || B[2] <= 0.1 || C[2] <= 0.1) return;
    const minx = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), maxx = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), miny = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), maxy = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-9) return; const ia = 1 / A[2], ib = 1 / B[2], ic = 1 / C[2];
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) { const px = x + 0.5, py = y + 0.5, s0 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, s1 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, s2 = 1 - s0 - s1; if (s0 < -1e-6 || s1 < -1e-6 || s2 < -1e-6) continue;
      const iz = s0 * ia + s1 * ib + s2 * ic, z = 1 / iz, o = y * w + x; if (z >= zb[o]) continue; zb[o] = z; ti[o] = k; w0[o] = s0 * ia * z; w1[o] = s1 * ib * z; } });
  // shade
  const col = new Float32Array(w * h * 3), glow = new Float32Array(w * h * 3), alpha = new Uint8Array(w * h);
  for (let o = 0; o < w * h; o++) { const k = ti[o]; if (k < 0) continue; const t = tris[k], q = t.q, a = w0[o], b = w1[o], c = 1 - a - b;
    const X = a * t.a[0] + b * t.b[0] + c * t.c[0], Y = a * t.a[1] + b * t.b[1] + c * t.c[1], Z = a * t.a[2] + b * t.b[2] + c * t.c[2]; alpha[o] = 1;
    if (q.e) { const g = q.cap ? 1.25 : 1.0; col[o * 3] = q.c[0] * g; col[o * 3 + 1] = q.c[1] * g; col[o * 3 + 2] = q.c[2] * g; glow[o * 3] = q.c[0]; glow[o * 3 + 1] = q.c[1]; glow[o * 3 + 2] = q.c[2]; continue; }
    const n = t.n; let base = q.c, u, v; const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]); if (ay >= ax && ay >= az) { u = X; v = Z; } else if (ax >= az) { u = Z; v = Y; } else { u = X; v = Y; }
    const pn = q.pn, fu = u / pn, fv = v / pn, iu = Math.floor(fu), iv = Math.floor(fv), du = fu - iu, dv = fv - iv, seam = Math.min(du, 1 - du, dv, 1 - dv) * pn;
    let tone = 0.9 + 0.2 * cr3Hash(iu * 7.1 + q.id, iv * 3.7 + q.id * 0.3); if (seam < 0.07) tone *= 0.55; else if (seam < 0.15) tone *= 1.08;
    if (q.top && cr3Hash(iu + q.id, iv) < 0.12 && seam > 0.3) tone *= 1.18;                      // a lighter plate here and there
    // a fine rivet grid on the big faces
    const rv = Math.min((u * 2 % 1 + 1) % 1, (v * 2 % 1 + 1) % 1); if (pn >= 2.2 && rv < 0.06 && seam > 0.25) tone *= 0.8;
    // shadow
    const Ls = toL([X, Y, Z]), sx = Math.floor(Ls[0]), sy = Math.floor(Ls[1]); let lit = 1; if (sx >= 1 && sy >= 1 && sx < SM - 1 && sy < SM - 1) { let hit = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (Ls[2] > sd[(sy + dy) * SM + sx + dx] + 0.55) hit++; lit = 1 - hit / 9; }
    const nl = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), hemi = 0.5 + 0.5 * n[1];
    const dif = nl * lit * 1.05, amb = 0.17 + 0.22 * hemi, fill = Math.max(0, -n[0] * 0.3 + n[2] * 0.15) * 0.12;
    const kk = (dif + amb + fill) * tone; col[o * 3] = base[0] * kk * 1.02 + 0.012; col[o * 3 + 1] = base[1] * kk * 1.02 + 0.015; col[o * 3 + 2] = base[2] * kk * 1.06 + 0.022;
    if (dif > 0.6 && ay > 0.7) { const s = (dif - 0.6) * 0.18; col[o * 3] += s * 0.9; col[o * 3 + 1] += s; col[o * 3 + 2] += s; } }
  // the glow: a blur of the lit things, added back (a wide soft one and a tight one)
  const blur = (src, r, passes) => { let a = src, bf = new Float32Array(src.length); for (let p = 0; p < passes; p++) { for (let y = 0; y < h; y++) { let s0 = 0, s1 = 0, s2 = 0; for (let x = -r; x <= r; x++) { const xx = Math.min(w - 1, Math.max(0, x)), i = (y * w + xx) * 3; s0 += a[i]; s1 += a[i + 1]; s2 += a[i + 2]; } for (let x = 0; x < w; x++) { const o = (y * w + x) * 3; bf[o] = s0 / (2 * r + 1); bf[o + 1] = s1 / (2 * r + 1); bf[o + 2] = s2 / (2 * r + 1); const xa = Math.min(w - 1, x + r + 1), xb = Math.max(0, x - r), ia = (y * w + xa) * 3, ib = (y * w + xb) * 3; s0 += a[ia] - a[ib]; s1 += a[ia + 1] - a[ib + 1]; s2 += a[ia + 2] - a[ib + 2]; } }
    const c2 = new Float32Array(src.length); for (let x = 0; x < w; x++) { let s0 = 0, s1 = 0, s2 = 0; for (let y = -r; y <= r; y++) { const yy = Math.min(h - 1, Math.max(0, y)), i = (yy * w + x) * 3; s0 += bf[i]; s1 += bf[i + 1]; s2 += bf[i + 2]; } for (let y = 0; y < h; y++) { const o = (y * w + x) * 3; c2[o] = s0 / (2 * r + 1); c2[o + 1] = s1 / (2 * r + 1); c2[o + 2] = s2 / (2 * r + 1); const ya = Math.min(h - 1, y + r + 1), yb = Math.max(0, y - r), ia = (ya * w + x) * 3, ib = (yb * w + x) * 3; s0 += bf[ia] - bf[ib]; s1 += bf[ia + 1] - bf[ib + 1]; s2 += bf[ia + 2] - bf[ib + 2]; } } a = c2; } return a; };
  const g1 = blur(glow, Math.max(2, Math.round(3 * SS)), 2), g2 = blur(glow, Math.max(6, Math.round(14 * SS)), 2);
  // down to the picture: the average of each block of SS by SS, the coverage as the alpha, the glow over and beyond the ship (so the engines' light has its own alpha)
  const out = new Uint8ClampedArray(W * H * 4), tone = v => { v = Math.max(0, v); return 255 * (v / (1 + 0.55 * v)) * 1.18; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, ca = 0, gr = 0, gg = 0, gb = 0, wr = 0, wg = 0, wb = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const o = ((y * SS + sy) * w + x * SS + sx); if (alpha[o]) { r += col[o * 3]; g += col[o * 3 + 1]; b += col[o * 3 + 2]; ca++; } gr += g1[o * 3]; gg += g1[o * 3 + 1]; gb += g1[o * 3 + 2]; wr += g2[o * 3]; wg += g2[o * 3 + 1]; wb += g2[o * 3 + 2]; }
    const n = SS * SS, cov = ca / n; if (ca) { r /= ca; g /= ca; b /= ca; }
    const Rr = r * cov + gr / n * 0.9 + wr / n * 1.6, Gg = g * cov + gg / n * 0.9 + wg / n * 1.6, Bb = b * cov + gb / n * 0.9 + wb / n * 1.6, glowA = Math.min(1, (wr + wg + wb) / n * 1.1 + (gr + gg + gb) / n * 0.5), A = Math.max(cov, glowA * 0.85);
    const i = (y * W + x) * 4; out[i] = tone(Rr); out[i + 1] = tone(Gg); out[i + 2] = tone(Bb); out[i + 3] = A * 255; }
  return { w: W, h: H, data: out, proj: (x, y, z) => { const p = toCam([x, y, z]); return [p[0] / SS, p[1] / SS]; } };
}
