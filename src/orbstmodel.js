// ---------- THE ORBITAL STATION, the model (card space-game-station-and-opening; Troy, 2 Dec 2026: "the intro screen sucks.. way too 2d flat.. doesnt look like a space station") ----------
// ONE reusable station: the opening (title and glide), the launch and the landing all draw THIS, so the bay the player leaves is the bay the opening flew past. It is a MODEL: faces with a normal, a colour and lit windows, in world units
// where the player's carrier is ORBST.shipLen (98) long. Pure, no Phaser, no image: tests/orbst.mjs runs it in plain Node. The projection and the lighting are src/orbstview.js, the camera's path src/orbstcam.js, the drawing src/orbstdraw.js.
// THE STATION (x along the spine; +z is the side the bay and the windows face; +y is up; the light comes from the upper left and the front): a rotating HABITAT RING at the far end (x -330, radius 330, 24 segments, four spokes, lit window rows),
// the spine, the HABITAT BLOCK (x -60 to 200: four rows of lit windows, and THE READY ROOM'S WINDOW, the big one), the BAY BLOCK (x 200 to 460: ONE docking bay, a lit rectangular slot 100 wide and 40 high, guide lights round it that blink,
// a warm lit floor and back wall), a mast with a beacon, two solar wings and a dish. The ring turns (ORBST.ringRate); everything else is still, so the named anchors below hold still too.
//   ORBST                     the numbers: shipLen 98, shipWid 34, shipHigh 14 (the carrier, in the station's units), the ring's rate, the colours
//   orbStModel()              the faces, built once: [{ p: [[x,y,z]..], n: [x,y,z], col, em (0 none; 0..1 a lit window), ring (1: turns with the ring), blink: { rate, phase } | null, kids: [faces drawn with it] }]
//   orbStAnchors()            the named places: slotMouth, bayCentre, bayBack, readyWindow, hullPath, ringCentre, each { p: [x,y,z], n: [x,y,z] (the way it faces) }, plus slot { w, h }, exit (the way a ship leaves: +z), size (the whole station's box)
//   orbStShipFits()           true when the carrier (ORBST.shipLen long, shipWid wide) goes through the slot (for the test, and for 3-GEN and 5-GEN to read)
const ORBST = {
  shipLen: 32, shipWid: 11, shipHigh: 5,                  // the player's carrier, in the station's units (the sim's own: CAMP.size.carrier.len is 98)
  ringRate: 0.00011,                                       // rad per ms: one turn in about 57 s (the ring is the only part that turns)
  maxTile: 70,                                             // the longest side of a flat tile (a big facet is cut into tiles so the painter's order holds)
  col: { plate: 0xa7b6c6, plate2: 0x8d9fb2, dark: 0x5b6d82, trim: 0x2b3a4c, bayWall: 0xd9a35c, bayFloor: 0x8a6a42, solar: 0x2a67b0, solar2: 0x1d4f8c, ring: 0x9aabbd, glass: 0xffd98a, ready: 0xffe6a8, cyan: 0x38e1ff, amber: 0xffb454, red: 0xff5a4a }
};
const ORBST_RING = { x: -330, r: 330, half: 45, thick: 25, n: 24 };       // the ring: where, how big, half its width along the spine, half its thickness, how many segments
const ORBST_HAB = { x0: -60, x1: 200, a: 105, b: 80, c: 22 };             // the habitat block (a: half depth in z, b: half height in y, c: the chamfer)
const ORBST_BAY = { x0: 200, x1: 460, a: 105, b: 75, c: 24, sx: 330, sw: 100, sh: 40, depth: 70 }; // the bay block: the slot is centred on x = sx, sw wide and sh high, depth deep
const ORBST_WIN = { x: 70, y: 10, w: 44, h: 26 };                         // the ready room's window on the habitat block's +z face (the frame is 4 bigger on every side)
let orbStMemo = null;
function orbStHash(i, j, k) { return (((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) >>> 0) % 1000 / 1000; }
function orbStTint(col, k) { const r = Math.min(255, Math.round(((col >> 16) & 255) * k)), g = Math.min(255, Math.round(((col >> 8) & 255) * k)), b = Math.min(255, Math.round((col & 255) * k)); return (r << 16) | (g << 8) | b; }
function orbStFace(p, n, col, o) { return Object.assign({ p, n, col, em: 0, ring: 0, blink: null, kids: [] }, o || {}); }
function orbStLerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function orbStPoint(f, u, v) { const a = f.p[0], b = f.p[1], d = f.p[3]; return [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v]; } // a point on a quad: u along a to b, v along a to d
function orbStKid(f, u0, v0, u1, v1, col, em, o) { // a lit window (or a seam, or a light) on a quad, a hair off its surface; it is drawn with the quad
  const n = f.n, lift = 0.5, P = (u, v) => { const q = orbStPoint(f, u, v); return [q[0] + n[0] * lift, q[1] + n[1] * lift, q[2] + n[2] * lift]; };
  const k = orbStFace([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], n, col, Object.assign({ em: em || 0, ring: f.ring }, o || {})); f.kids.push(k); return k;
}
function orbStTiles(out, a, b, c, d, n, col, seed, maxS, o) { // a quad a-b-c-d (a to b is u, a to d is v) cut into tiles no longer than maxS, each a shade apart: panels
  const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), nu = Math.max(1, Math.ceil(L(a, b) / maxS)), nv = Math.max(1, Math.ceil(L(a, d) / maxS)), Q = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv; out.push(orbStFace([Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)], n, orbStTint(col, 0.92 + 0.08 * orbStHash(i, j, seed)), o)); }
}
function orbStBox(out, x0, x1, y0, y1, z0, z1, col, seed, o) { // a box: six faces, tiled
  const T = (a, b, c, d, n) => orbStTiles(out, a, b, c, d, n, col, seed, ORBST.maxTile, o);
  T([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); T([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
  T([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); T([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
  T([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); T([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
}
function orbStPrism(out, x0, x1, a, b, c, col, seed, o) { // a block along x with a chamfered section (half depth a in z, half height b in y, chamfer c): eight sides and two caps; returns the +z facet for its windows
  const P = [[b - c, a], [b, a - c], [b, -(a - c)], [b - c, -a], [-(b - c), -a], [-b, -(a - c)], [-b, a - c], [-(b - c), a]], facets = [];
  for (let i = 0; i < 8; i++) {
    const p = P[i], q = P[(i + 1) % 8], dy = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dy, dz); let ny = dz / len, nz = -dy / len; if (ny * (p[0] + q[0]) + nz * (p[1] + q[1]) < 0) { ny = -ny; nz = -nz; }
    if (i === 0 && ny === 0 && nz === 1) { /* the +z facet is edge 7 to 0 below */ }
    const n = [0, ny, nz], flat = Math.abs(nz) === 1 || Math.abs(ny) === 1, start = out.length;
    if (flat && Math.abs(nz) === 1 && nz > 0) { const f = orbStFace([[x0, p[0], p[1]], [x1, p[0], p[1]], [x1, q[0], q[1]], [x0, q[0], q[1]]], n, col, o); out.push(f); facets.push(f); } // the +z facet is one quad (it carries windows)
    else orbStTiles(out, [x0, p[0], p[1]], [x1, p[0], p[1]], [x1, q[0], q[1]], [x0, q[0], q[1]], n, col, seed + i, ORBST.maxTile, o);
    void start;
  }
  const cap = x => P.map(s => [x, s[0], s[1]]); out.push(orbStFace(cap(x1), [1, 0, 0], orbStTint(col, 0.85), o)); out.push(orbStFace(cap(x0).reverse(), [-1, 0, 0], orbStTint(col, 0.85), o));
  return facets[0];
}
function orbStBuild() {
  const F = [], C = ORBST.col, R = ORBST_RING, H = ORBST_HAB, B = ORBST_BAY, W = ORBST_WIN;
  // the spine, and the dish at its far end
  orbStPrism(F, R.x - 120, H.x0 + 6, 40, 40, 14, C.dark, 3); orbStPrism(F, R.x - 150, R.x - 118, 22, 22, 8, C.plate2, 4);
  orbStBox(F, R.x - 168, R.x - 150, -2, 2, -46, 46, C.plate, 5); orbStBox(F, R.x - 168, R.x - 150, -46, 46, -2, 2, C.plate, 6); // the dish's cross
  // THE HABITAT BLOCK: one big +z facet with four rows of lit windows, seams, and the ready room's window
  const hab = orbStPrism(F, H.x0, H.x1, H.a, H.b, H.c, C.plate, 10), hh = H.b - H.c, hw = H.x1 - H.x0, U = x => (x - H.x0) / hw, V = y => (y + hh) / (2 * hh), pad = 26;
  for (let sx = H.x0 + 52; sx < H.x1; sx += 52) orbStKid(hab, U(sx) - 0.002, 0, U(sx) + 0.002, 1, C.trim, 0); // seams
  [[-38, 0], [-16, 1], [30, 2], [46, 3]].forEach(([y, r]) => { for (let x = H.x0 + 14; x < H.x1 - 8; x += 20) { if (y > -20 && y < 24) continue; if (Math.abs(x - W.x) < W.w / 2 + 18 && Math.abs(y - W.y) < 40) continue; const a = orbStHash(Math.round(x), r, 7) > 0.28 ? 0.55 + 0.4 * orbStHash(r, Math.round(x), 9) : 0.12; orbStKid(hab, U(x), V(y), U(x + 11), V(y + 7), C.glass, a); } });
  orbStKid(hab, U(W.x - W.w / 2 - 4), V(W.y - W.h / 2 - 4), U(W.x + W.w / 2 + 4), V(W.y + W.h / 2 + 4), 0x0b1520, 0); orbStKid(hab, U(W.x - W.w / 2), V(W.y - W.h / 2), U(W.x + W.w / 2), V(W.y + W.h / 2), C.ready, 1, { ready: 1 }); // the frame, the ready room's window
  void pad;
  // THE BAY BLOCK: the +z face is a frame round the slot; the slot is a box cut in, lit warm; guide lights round the mouth
  const bay = [], z = B.a, fy = B.b - B.c, sx0 = B.sx - B.sw / 2, sx1 = B.sx + B.sw / 2, sy = B.sh / 2, zb = z - B.depth;
  orbStPrism(bay, B.x0, B.x1, B.a, B.b, B.c, C.plate2, 20); const faceZ = bay.filter(f => f.n[2] === 1 && f.n[1] === 0 && f.p.length === 4 && f.p[0][2] === z);
  bay.forEach(f => { if (!faceZ.includes(f)) F.push(f); else if (f.p.length === 4 && f.p[0][1] === f.p[1][1]) { /* the big facet, rebuilt below */ } });
  orbStTiles(F, [B.x0, -fy, z], [sx0, -fy, z], [sx0, fy, z], [B.x0, fy, z], [0, 0, 1], C.plate2, 21, 60); orbStTiles(F, [sx1, -fy, z], [B.x1, -fy, z], [B.x1, fy, z], [sx1, fy, z], [0, 0, 1], C.plate2, 22, 60);
  orbStTiles(F, [sx0, sy, z], [sx1, sy, z], [sx1, fy, z], [sx0, fy, z], [0, 0, 1], C.plate, 23, 60); orbStTiles(F, [sx0, -fy, z], [sx1, -fy, z], [sx1, -sy, z], [sx0, -sy, z], [0, 0, 1], C.plate, 24, 60);
  const wall = orbStFace([[sx0, -sy, zb], [sx1, -sy, zb], [sx1, sy, zb], [sx0, sy, zb]], [0, 0, 1], C.bayWall, { em: 0.55 }); F.push(wall);
  for (let i = 1; i < 5; i++) orbStKid(wall, i / 5 - 0.006, 0, i / 5 + 0.006, 1, 0x7a5a30, 0.35); // ribs on the back wall
  F.push(orbStFace([[sx0, -sy, z], [sx1, -sy, z], [sx1, -sy, zb], [sx0, -sy, zb]], [0, 1, 0], C.bayFloor, { em: 0.35 })); F.push(orbStFace([[sx0, sy, zb], [sx1, sy, zb], [sx1, sy, z], [sx0, sy, z]], [0, -1, 0], C.dark));
  F.push(orbStFace([[sx0, -sy, zb], [sx0, -sy, z], [sx0, sy, z], [sx0, sy, zb]], [1, 0, 0], orbStTint(C.bayWall, 0.7), { em: 0.3 })); F.push(orbStFace([[sx1, -sy, z], [sx1, -sy, zb], [sx1, sy, zb], [sx1, sy, z]], [-1, 0, 0], orbStTint(C.bayWall, 0.7), { em: 0.3 }));
  const fl = F[F.length - 3]; for (let i = 0; i < 4; i++) orbStKid(fl, 0.08 + i * 0.25, 0.46, 0.08 + i * 0.25 + 0.12, 0.54, C.amber, 0.9); // the lane's lights on the floor
  const light = (x, y, col, k) => { const f = orbStFace([[x - 3, y - 3, z + 0.8], [x + 3, y - 3, z + 0.8], [x + 3, y + 3, z + 0.8], [x - 3, y + 3, z + 0.8]], [0, 0, 1], col, { em: 1, blink: { rate: 0.004, phase: k * 0.9 } }); F.push(f); };
  for (let i = 0, x = sx0 - 8; x <= sx1 + 8; x += 18, i++) { light(x, sy + 8, i % 2 ? C.cyan : C.amber, i); light(x, -sy - 8, i % 2 ? C.amber : C.cyan, i + 1); }
  for (let i = 0, y = -sy; y <= sy; y += 20, i++) { light(sx0 - 8, y, C.cyan, i + 3); light(sx1 + 8, y, C.cyan, i + 4); }
  // the mast and its beacon on the bay block, the radiators, the solar wings, the arms that hold them
  orbStBox(F, 412, 420, B.b, B.b + 100, -4, 4, C.plate, 30); orbStBox(F, 392, 440, B.b + 84, B.b + 90, -3, 3, C.plate, 31); F.push(...orbStBoxLit(412, 420, B.b + 100, B.b + 110, -4, 4, C.red, 1, { rate: 0.0035, phase: 0 }));
  orbStBox(F, 232, 244, B.b, B.b + 46, -3, 3, C.plate2, 32); orbStBox(F, 224, 252, B.b + 40, B.b + 46, -3, 3, C.plate2, 33);
  [[1, 0], [-1, 1]].forEach(([s, k]) => { const y0 = s > 0 ? H.b : -H.b - 36, y1 = s > 0 ? H.b + 36 : -H.b; orbStBox(F, H.x0 + 112, H.x0 + 124, y0, y1, -6, 6, C.dark, 40 + k);
    const w0 = s > 0 ? H.b + 36 : -H.b - 36 - 170, w1 = s > 0 ? H.b + 36 + 170 : -H.b - 36;
    for (let i = 0; i < 3; i++) orbStBox(F, H.x0 + 8 + i * 78, H.x0 + 8 + i * 78 + 74, w0, w1, -3, 3, i % 2 ? C.solar2 : C.solar, 50 + k * 3 + i, { }); });
  // THE RING: 24 segments, four spokes, window rows on the outer rim; it is the part that turns
  const ang = k => 2 * Math.PI * k / R.n, rp = (x, r, a) => [x, r * Math.sin(a), r * Math.cos(a)], x0 = R.x - R.half, x1 = R.x + R.half, ro = R.r + R.thick, ri = R.r - R.thick;
  for (let k = 0; k < R.n; k++) {
    const a0 = ang(k), a1 = ang(k + 1), m = (a0 + a1) / 2, ny = Math.sin(m), nz = Math.cos(m), shade = 0.94 + 0.06 * orbStHash(k, 1, 60), col = orbStTint(C.ring, shade);
    const outer = orbStFace([rp(x0, ro, a0), rp(x1, ro, a0), rp(x1, ro, a1), rp(x0, ro, a1)], [0, ny, nz], col, { ring: 1 }); F.push(outer);
    F.push(orbStFace([rp(x1, ri, a0), rp(x0, ri, a0), rp(x0, ri, a1), rp(x1, ri, a1)], [0, -ny, -nz], orbStTint(C.dark, shade), { ring: 1 }));
    F.push(orbStFace([rp(x1, ri, a0), rp(x1, ro, a0), rp(x1, ro, a1), rp(x1, ri, a1)], [1, 0, 0], orbStTint(C.plate2, shade), { ring: 1 })); F.push(orbStFace([rp(x0, ro, a0), rp(x0, ri, a0), rp(x0, ri, a1), rp(x0, ro, a1)], [-1, 0, 0], orbStTint(C.plate2, shade), { ring: 1 }));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const on = orbStHash(k, r * 4 + i, 61) > 0.34, v0 = 0.22 + r * 0.38, u0 = 0.1 + i * 0.22; orbStKid(outer, u0, v0, u0 + 0.14, v0 + 0.2, C.glass, on ? 0.55 + 0.4 * orbStHash(i, k, 62) : 0.1); } // outer is a-b along x, a-d along the arc: u is across, v is round
  }
  for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), bx = (x, r, w) => { // a spoke: a thin box from the hub to the ring, turned with the ring
      const q = (r0, r1, w0, w1, xa, xb) => [[xa, r0 * sa + w0 * ca, r0 * ca - w0 * sa], [xb, r0 * sa + w0 * ca, r0 * ca - w0 * sa], [xb, r1 * sa + w1 * ca, r1 * ca - w1 * sa], [xa, r1 * sa + w1 * ca, r1 * ca - w1 * sa]]; void x; void r; void w; return q; };
    const hx0 = R.x - 8, hx1 = R.x + 8, r0 = 36, r1 = ri, sp = (p0, p1, p2, p3, n, col) => F.push(orbStFace([p0, p1, p2, p3], n, col, { ring: 1 }));
    const P = (xx, rr, ww) => [xx, rr * sa + ww * ca, rr * ca - ww * sa], nrm = (ny, nz) => [0, ny * ca + nz * sa, nz * ca - ny * sa]; // (rr, ww) are along the spoke and across it
    sp(P(hx0, r0, -7), P(hx1, r0, -7), P(hx1, r1, -7), P(hx0, r1, -7), nrm(0, -1), C.plate2); sp(P(hx1, r0, 7), P(hx0, r0, 7), P(hx0, r1, 7), P(hx1, r1, 7), nrm(0, 1), C.plate2);
    sp(P(hx1, r0, -7), P(hx1, r0, 7), P(hx1, r1, 7), P(hx1, r1, -7), [1, 0, 0], C.plate); sp(P(hx0, r0, 7), P(hx0, r0, -7), P(hx0, r1, -7), P(hx0, r1, 7), [-1, 0, 0], C.plate2); void bx; }
  const hub = []; orbStPrism(hub, R.x - 30, R.x + 30, 38, 38, 12, C.plate, 70); hub.forEach(f => { f.ring = 1; F.push(f); }); // the hub the spokes meet in turns with the ring
  return F;
}
function orbStBoxLit(x0, x1, y0, y1, z0, z1, col, em, blink) { const out = []; orbStBox(out, x0, x1, y0, y1, z0, z1, col, 99); out.forEach(f => { f.em = em; f.blink = blink; }); return out; } // a lit box (the beacon)
function orbStModel() { if (!orbStMemo) orbStMemo = orbStBuild(); return orbStMemo; }
function orbStAnchors() {
  const B = ORBST_BAY, H = ORBST_HAB, W = ORBST_WIN, R = ORBST_RING;
  return {
    slotMouth: { p: [B.sx, 0, B.a], n: [0, 0, 1] },                     // the middle of the opening, in the bay block's +z face
    bayCentre: { p: [B.sx, 0, B.a - B.depth / 2], n: [0, 0, 1] },       // the middle of the slot's floor: where a ship sits in the bay
    bayBack: { p: [B.sx, 0, B.a - B.depth], n: [0, 0, 1] },             // the back wall
    readyWindow: { p: [W.x, W.y, H.a], n: [0, 0, 1], w: W.w, h: W.h },  // the ready room's window: the one the opening pushes into, the one the ready room looks out of
    ringCentre: { p: [R.x, 0, 0], n: [1, 0, 0] },
    slot: { w: B.sw, h: B.sh, depth: B.depth },
    exit: [0, 0, 1],                                                     // the way a ship leaves the bay: out of the +z face (the launch flies from behind the ship along this)
    hullPath: [[760, 90, 520], [560, 40, 330], [400, 20, 300], [250, 15, 260], [90, 10, 150]], // the way along the hull the opening takes, 150 to 400 units off the +z face: from past the bay's end to the window
    size: { x0: R.x - 168, x1: B.x1, y: R.r + R.thick, z: R.r + R.thick }
  };
}
function orbStShipFits() { const B = ORBST_BAY, r = typeof CAMP === 'object' && CAMP && CAMP.size && CAMP.size.carrier && CAMP.size.carrier.len > 0 ? CAMP.size.carrier.len / ORBST.shipLen : 1; return ORBST.shipWid * r < B.sw && ORBST.shipHigh * r < B.sh && ORBST.shipLen * r < B.depth * 2; } // (the cruiser's CURRENT length: the N panel steps it while he plays, card space-game-dock-live-ship-length; the width and height go with it)
