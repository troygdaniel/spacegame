// ---------- The launch through the slot: the maths and the things in it (card space-game-launch-through-the-slot; the timeline is src/walklaunchtime.js, the painter src/walkslotpaint.js) ----------
// Pure, no Phaser, no page: tests/walklaunch.mjs runs it in Node. The picture is a small 3D scene painted by hand on a 2D canvas, in the ship's own look (src/look3dpaint.js: faces lit from up and to the left, a thin lighter edge, a soft shadow, an engine glow),
// so the bay and the slot are made of the same stuff as the ship, not flat shapes. The unit is the ship's length (1 L). The axes are the game's own: x is the ship's nose (the right of the top-down view), y is its right hand (the DOWN of the top-down view), z is up
// out of the screen. The camera is an orbit camera: it looks at a point T from a height angle theta and a way round phi at a distance dist; at theta = 90 degrees and phi = 90 degrees it is the game's own top-down view (screen right is +x, screen down is +y), and a point
// T + (1, 0, 0) is F / dist pixels to the right of the middle: the painter picks dist so that is the number of pixels a ship length is at the flight's start zoom (wslEndDist), so the last frame is the first frame of the flight.
//   wslCam(T, theta, phi, dist)       { C, f, r, u }: the eye, the way it looks, its right and its up
//   wslProject(cam, p, cx, cy)        [sx, sy, depth] for a point, or null when it is behind the eye
//   wslClip(cam, pts)                 a polygon cut at the near plane: the points that are in front of the eye (so a floor under the camera does not blow up)
//   wslEndDist(pxPerL)                the camera's distance that puts a ship length at pxPerL pixels at the middle
//   wslBayFaces(), wslHullFaces(), wslShipFaces(kind), wslCruiserFaces(e, G)   the faces (kind 'fighter': Hale's; the cruiser's hull from outside: src/walkcruiser.js): { p: [[x, y, z]...], n: [nx, ny, nz], c: '#rrggbb', e: edge colour or null, em: 0..1 how much it lights itself, ln: [[a, b]...] panel lines }
//   wslPadFaces(clamp), wslLights(), wslSlotRing()   the pad and its clamps (a clamp swings 0 to 1), the lane's lights, the lights round the slot
const WSL = {
  F: 640, near: 0.04,                                      // the lens: pixels at distance 1 (a 58 degree view from top to bottom on a 720 high picture), the nearest thing drawn (L)
  light: [-0.45, -0.35, 0.82],                             // where the light comes from: up and to the left of the top-down view, as the ship's (L3D.light)
  tunnel: 0.71,                                            // L: how thick the wall round the slot is (the frame that sweeps past: 9-GEN's 70 deep)
  slot: { half: 0.51, top: 0.41 },                         // the slot, 9-GEN's numbers over the carrier's 98 (100 wide, 40 high, 70 deep): half its width and its height above the deck
  hull: { len: 16, half: 5.5, lo: -1.3, hi: 1.5 },         // the station's body round the bay, seen from outside after the slot (9-GEN's model replaces it)
  col: { floor: '#243448', floor2: '#1d2c3e', wall: '#2c4058', wall2: '#243649', ceil: '#1a2638', rib: '#3a526e', frame: '#5d7a99', hullTop: '#31465f', hullSide: '#25374c', hullFront: '#1f2f42', pad: '#2f4560', cyan: '#2fb4ff', amber: '#ffb454', white: '#dff6ff' }
};
const wslV = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
};
function wslCam(T, theta, phi, dist) {
  const ct = Math.cos(theta), st = Math.sin(theta), ax = Math.cos(phi), ay = Math.sin(phi);
  return { C: [T[0] + dist * ct * ax, T[1] + dist * ct * ay, T[2] + dist * st], f: [-ct * ax, -ct * ay, -st], r: [ay, -ax, 0], u: [-st * ax, -st * ay, ct] }; // r is the way round's right, never degenerate: at theta 90 it is still (ay, -ax, 0)
}
function wslProject(cam, p, cx, cy) {
  const v = wslV.sub(p, cam.C), d = wslV.dot(v, cam.f); if (d < WSL.near - 1e-6) return null; // (a point cut at the near plane is exactly on it: not lost to rounding)
  return [(cx === undefined ? 640 : cx) + WSL.F * wslV.dot(v, cam.r) / d, (cy === undefined ? 360 : cy) - WSL.F * wslV.dot(v, cam.u) / d, d];
}
function wslClip(cam, pts) { // Sutherland-Hodgman against the plane d = near; returns the polygon's points in 3D
  const out = [], n = pts.length, dd = p => wslV.dot(wslV.sub(p, cam.C), cam.f) - WSL.near;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], da = dd(a), db = dd(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]); }
  }
  return out;
}
const wslEndDist = pxPerL => WSL.F / (pxPerL > 0 ? pxPerL : 110);

const wslFace = (p, n, c, o) => Object.assign({ p, n, c, e: null, em: 0, ln: null }, o || {});
const wslQuad = (a, b, c, d, n, col, o) => wslFace([a, b, c, d], n, col, o);
function wslMix(a, b, t) { const A = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), B = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; }

let WSL_BAY = null;
const wslBox = (f, x0, x1, y0, y1, z0, z1, col, o) => { // a box with five faces (no bottom), the way a thing standing on the deck or hung from the ceiling is made
  f.push(wslQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, o));
  f.push(wslQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col, o)); f.push(wslQuad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, 1, 0], col, o));
  f.push(wslQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], col, o)); f.push(wslQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0], col, o));
};
// the cruiser's length NOW, in the station's units (the station's picture is one world px a unit, ORBST.shipLen was the carrier's length when it was made): CAMP.size.carrier.len, read at every use because the N panel's row steps it while he plays (card space-game-dock-live-ship-length; 5-GEN's bigger ships, 7104248a); the model's own number only when there is no table (a test's stand-in)
function wslShipLen() { const l = typeof CAMP === 'object' && CAMP && CAMP.size && CAMP.size.carrier ? CAMP.size.carrier.len : 0; return l > 0 ? l : (typeof ORBST === 'object' && ORBST.shipLen > 0 ? ORBST.shipLen : 98); }
function wslSlot() { // the slot and the tunnel in L (the ship's length), read from 9-GEN's station model over ORBST.shipLen, so a shorter ship (the 32-long cruiser) sees the slot as wide as it is; the carrier's 98 gives the old half .51, top .41, tunnel .71. Without the model (a test's stand-in) the WSL numbers stand. bayHalf and bayH: the bay's own room, never narrower than the slot's frame needs
  let half = WSL.slot.half, top = WSL.slot.top, tun = WSL.tunnel;
  if (typeof orbStAnchors === 'function' && typeof ORBST === 'object' && ORBST.shipLen > 0) { const A = orbStAnchors(), L = wslShipLen(); half = A.slot.w / 2 / L; top = A.slot.h / L; tun = A.slot.depth / L; }
  const B = WALKLAUNCH.bay; return { half, top, tunnel: tun, bayHalf: Math.max(B.half, half + 0.2), bayH: Math.max(B.h, top + 0.25) };
}
function wslBayFaces(B) { // the bay's inside, from the plan's numbers (B: WALKLAUNCH.bay); made once. B.slot is the station's OUTER face (9-GEN's slot is in it); the bay's far wall is the slot's depth inside it, and the tunnel joins them
  B = B || WALKLAUNCH.bay; const S = wslSlot(), key = B.back + ':' + B.slot + ':' + S.half + ':' + S.top + ':' + S.tunnel; if (WSL_BAY && WSL_BAY.k === key) return WSL_BAY.f;
  const K = WSL.col, f = [], y0 = -S.bayHalf, y1 = S.bayHalf, H = S.bayH, x0 = B.back, T = S.tunnel, x1 = B.slot - T, step = 1.5, pad = WALKLAUNCH.forms.long.pad;
  for (let x = x0, i = 0; x < x1 - 0.01; x += step, i++) {
    const xe = Math.min(x + step, x1), a = i % 2 ? K.floor : K.floor2, wl = i % 2 ? K.wall : K.wall2;
    f.push(wslQuad([x, y0, 0], [xe, y0, 0], [xe, y1, 0], [x, y1, 0], [0, 0, 1], a, { e: '#3b5470', ln: [[[x, -0.3, 0], [xe, -0.3, 0]], [[x, 0.3, 0], [xe, 0.3, 0]], [[x + step / 2, y0, 0], [x + step / 2, y1, 0]]] }));            // the deck: panels, with the lane's two rails
    f.push(wslQuad([x, y0, H], [x, y1, H], [xe, y1, H], [xe, y0, H], [0, 0, -1], K.ceil, { e: '#2c3f58', ln: [[[x, 0, H], [xe, 0, H]], [[x + step / 2, y0, H], [x + step / 2, y1, H]]] }));        // the ceiling
    f.push(wslQuad([x, y0, 0], [x, y0, H], [xe, y0, H], [xe, y0, 0], [0, 1, 0], wl, { e: '#35506c', ln: [[[x, y0, 0.52], [xe, y0, 0.52]], [[x + step / 2, y0, 0], [x + step / 2, y0, H]]] }));   // the left wall
    f.push(wslQuad([x, y1, 0], [xe, y1, 0], [xe, y1, H], [x, y1, H], [0, -1, 0], wl, { e: '#35506c', ln: [[[x, y1, 0.52], [xe, y1, 0.52]], [[x + step / 2, y1, 0], [x + step / 2, y1, H]]] }));   // the right wall
    // lights: the ceiling's two strips, a strip along each wall, and a lit window band up the wall
    f.push(wslQuad([x + 0.12, -0.42, H - 0.003], [x + 0.12, -0.34, H - 0.003], [xe - 0.12, -0.34, H - 0.003], [xe - 0.12, -0.42, H - 0.003], [0, 0, -1], '#bfe6ff', { em: 1 }));
    f.push(wslQuad([x + 0.12, 0.34, H - 0.003], [x + 0.12, 0.42, H - 0.003], [xe - 0.12, 0.42, H - 0.003], [xe - 0.12, 0.34, H - 0.003], [0, 0, -1], '#bfe6ff', { em: 1 }));
    f.push(wslQuad([x + 0.2, y0 + 0.003, 0.44], [x + 0.2, y0 + 0.003, 0.5], [xe - 0.2, y0 + 0.003, 0.5], [xe - 0.2, y0 + 0.003, 0.44], [0, 1, 0], i % 3 === 0 ? K.amber : K.cyan, { em: 0.9 }));
    f.push(wslQuad([x + 0.2, y1 - 0.003, 0.44], [xe - 0.2, y1 - 0.003, 0.44], [xe - 0.2, y1 - 0.003, 0.5], [x + 0.2, y1 - 0.003, 0.5], [0, -1, 0], i % 3 === 0 ? K.amber : K.cyan, { em: 0.9 }));
    // panels: a recessed, darker inset in each wall bay, with a door's lit slit in every third
    f.push(wslQuad([x + 0.34, y0 + 0.004, 0.56], [x + 0.34, y0 + 0.004, H - 0.12], [xe - 0.2, y0 + 0.004, H - 0.12], [xe - 0.2, y0 + 0.004, 0.56], [0, 1, 0], '#1b2a3d', { e: '#4a6a8c' }));
    f.push(wslQuad([x + 0.2, y1 - 0.004, 0.56], [xe - 0.34, y1 - 0.004, 0.56], [xe - 0.34, y1 - 0.004, H - 0.12], [x + 0.2, y1 - 0.004, H - 0.12], [0, -1, 0], '#1b2a3d', { e: '#4a6a8c' }));
    if (i % 3 === 1) { f.push(wslQuad([x + 0.5, y0 + 0.006, 0.08], [x + 0.5, y0 + 0.006, 0.4], [x + 1.0, y0 + 0.006, 0.4], [x + 1.0, y0 + 0.006, 0.08], [0, 1, 0], '#14202f', { e: '#7a9cc0' })); f.push(wslQuad([x + 0.74, y0 + 0.008, 0.08], [x + 0.74, y0 + 0.008, 0.4], [x + 0.76, y0 + 0.008, 0.4], [x + 0.76, y0 + 0.008, 0.08], [0, 1, 0], K.amber, { em: 0.9 }));
      f.push(wslQuad([x + 0.5, y1 - 0.006, 0.08], [x + 1.0, y1 - 0.006, 0.08], [x + 1.0, y1 - 0.006, 0.4], [x + 0.5, y1 - 0.006, 0.4], [0, -1, 0], '#14202f', { e: '#7a9cc0' })); }
    // a rib: a beam up each wall and across the ceiling, standing out of it, with a lit edge
    const rx = x + 0.04, rw = 0.13, rd = 0.14;
    f.push(wslQuad([rx, y0 + rd, 0], [rx, y0 + rd, H], [rx + rw, y0 + rd, H], [rx + rw, y0 + rd, 0], [0, 1, 0], K.rib, { e: '#6585a6' }));
    f.push(wslQuad([rx, y1 - rd, 0], [rx + rw, y1 - rd, 0], [rx + rw, y1 - rd, H], [rx, y1 - rd, H], [0, -1, 0], K.rib, { e: '#6585a6' }));
    f.push(wslQuad([rx, y0, H - rd], [rx, y1, H - rd], [rx + rw, y1, H - rd], [rx + rw, y0, H - rd], [0, 0, -1], K.rib, { e: '#6585a6' }));
    f.push(wslQuad([rx, y0 + rd, 0], [rx, y0, 0], [rx, y0, H], [rx, y0 + rd, H], [1, 0, 0], K.rib)); f.push(wslQuad([rx + rw, y0, 0], [rx + rw, y0 + rd, 0], [rx + rw, y0 + rd, H], [rx + rw, y0, H], [-1, 0, 0], K.rib));
    f.push(wslQuad([rx, y1, 0], [rx, y1 - rd, 0], [rx, y1 - rd, H], [rx, y1, H], [1, 0, 0], K.rib)); f.push(wslQuad([rx + rw, y1 - rd, 0], [rx + rw, y1, 0], [rx + rw, y1, H], [rx + rw, y1 - rd, H], [-1, 0, 0], K.rib));
    // a pipe run and a cable tray along the ceiling's edges
    wslBox(f, x + 0.02, xe - 0.02, y0 + 0.02, y0 + 0.14, H - 0.2, H - 0.1, '#4b6a8a', { e: '#7ea0c4' }); wslBox(f, x + 0.02, xe - 0.02, y1 - 0.14, y1 - 0.02, H - 0.2, H - 0.1, '#4b6a8a', { e: '#7ea0c4' });
    wslBox(f, x + 0.02, xe - 0.02, y0 + 0.02, y0 + 0.07, 0.62, 0.7, '#5d7a99', { e: '#9cc0e4' });
  }
  // the deck's markings: amber and dark hazard bars across the pad's end, and chevrons down the lane that point at the slot
  for (let i = 0; i < 12; i++) { const xb = pad - 1.8 + i * 0.16; f.push(wslQuad([xb, -0.78, 0.003], [xb + 0.08, -0.78, 0.003], [xb + 0.08, -0.5, 0.003], [xb, -0.5, 0.003], [0, 0, 1], i % 2 ? '#d99a2b' : '#161d28')); f.push(wslQuad([xb, 0.5, 0.003], [xb + 0.08, 0.5, 0.003], [xb + 0.08, 0.78, 0.003], [xb, 0.78, 0.003], [0, 0, 1], i % 2 ? '#d99a2b' : '#161d28')); }
  for (let x = pad + 1.6; x < x1 - 0.8; x += 1.6) { f.push(wslFace([[x + 0.3, 0, 0.004], [x, -0.2, 0.004], [x + 0.08, -0.2, 0.004], [x + 0.38, 0, 0.004]], [0, 0, 1], '#caa24a', { em: 0.35 })); f.push(wslFace([[x + 0.38, 0, 0.004], [x + 0.08, 0.2, 0.004], [x, 0.2, 0.004], [x + 0.3, 0, 0.004]], [0, 0, 1], '#caa24a', { em: 0.35 })); }
  for (let x = x1 - 2.6; x < x1 - 0.3; x += 0.4) f.push(wslQuad([x, -S.half, 0.003], [x + 0.2, -S.half, 0.003], [x + 0.2, S.half, 0.003], [x, S.half, 0.003], [0, 0, 1], ((x * 2.5) | 0) % 2 ? '#d99a2b' : '#161d28')); // the threshold's bars, under the slot
  // things of size: crates and a fuel cart by the walls aft of the pad, a gantry arch over the pad and a second one at the middle of the bay
  wslBox(f, pad - 3.2, pad - 2.4, -0.82, -0.5, 0, 0.34, '#4d6580', { e: '#8fb0d4' }); wslBox(f, pad - 3.2, pad - 2.6, 0.5, 0.82, 0, 0.26, '#5a4b3a', { e: '#c49a5c' }); wslBox(f, pad - 2.2, pad - 1.8, 0.58, 0.82, 0, 0.46, '#3e556f', { e: '#7ea0c4' });
  wslBox(f, pad + 2.4, pad + 2.7, -0.8, -0.62, 0, 0.9, '#4a6482', { e: '#8fb0d4' });
  [pad - 0.9, pad + 5.2].forEach((gx, gi) => { wslBox(f, gx, gx + 0.14, -0.82, -0.7, 0, H - 0.05, '#41607f', { e: '#86a8cc' }); wslBox(f, gx, gx + 0.14, 0.7, 0.82, 0, H - 0.05, '#41607f', { e: '#86a8cc' }); wslBox(f, gx, gx + 0.14, -0.82, 0.82, H - 0.2, H - 0.05, '#41607f', { e: '#86a8cc' }); f.push(wslQuad([gx + 0.14, -0.6, H - 0.205], [gx + 0.14, 0.6, H - 0.205], [gx + 0.14, 0.6, H - 0.21], [gx + 0.14, -0.6, H - 0.21], [1, 0, 0], gi ? K.cyan : K.amber, { em: 1 })); });
  // the back wall, so the bay is closed behind the camera
  f.push(wslQuad([x0, y1, 0], [x0, y0, 0], [x0, y0, H], [x0, y1, H], [1, 0, 0], K.wall2, { e: '#35506c' }));
  // the far wall, a frame round the slot: three plates, the amber lip, then the tunnel through the thickness to the station's outer face (the frame that sweeps past close on all sides)
  const sy = S.half, sz = S.top;
  f.push(wslQuad([x1, y0, H], [x1, y1, H], [x1, y1, sz], [x1, y0, sz], [-1, 0, 0], K.wall, { e: K.frame, ln: [[[x1, y0, sz + 0.2], [x1, y1, sz + 0.2]]] }));
  f.push(wslQuad([x1, y0, sz], [x1, -sy, sz], [x1, -sy, 0], [x1, y0, 0], [-1, 0, 0], K.wall, { e: K.frame }));
  f.push(wslQuad([x1, sy, sz], [x1, y1, sz], [x1, y1, 0], [x1, sy, 0], [-1, 0, 0], K.wall, { e: K.frame }));
  f.push(wslQuad([x1, -sy - 0.08, sz + 0.1], [x1, sy + 0.08, sz + 0.1], [x1, sy + 0.08, sz + 0.04], [x1, -sy - 0.08, sz + 0.04], [-1, 0, 0], K.amber, { em: 1 }));
  const warm = { floor: '#8a6a42', wall: '#d9a35c', roof: '#a87d45' };                                              // the tunnel is the station's own bay slot (9-GEN: warm lit walls), so the frame that sweeps past is the one seen from outside
  f.push(wslQuad([x1, -sy, 0.004], [x1 + T, -sy, 0.004], [x1 + T, sy, 0.004], [x1, sy, 0.004], [0, 0, 1], warm.floor, { e: K.frame, em: 0.2 }));
  f.push(wslQuad([x1, -sy, sz], [x1 + T, -sy, sz], [x1 + T, sy, sz], [x1, sy, sz], [0, 0, -1], warm.roof, { e: K.frame, em: 0.2 }));
  f.push(wslQuad([x1, -sy, 0], [x1 + T, -sy, 0], [x1 + T, -sy, sz], [x1, -sy, sz], [0, 1, 0], warm.wall, { e: K.frame, em: 0.3, ln: [[[x1 + 0.24, -sy, 0], [x1 + 0.24, -sy, sz]], [[x1 + 0.48, -sy, 0], [x1 + 0.48, -sy, sz]]] }));
  f.push(wslQuad([x1, sy, 0], [x1, sy, sz], [x1 + T, sy, sz], [x1 + T, sy, 0], [0, -1, 0], warm.wall, { e: K.frame, em: 0.3, ln: [[[x1 + 0.24, sy, 0], [x1 + 0.24, sy, sz]], [[x1 + 0.48, sy, 0], [x1 + 0.48, sy, sz]]] }));
  WSL_BAY = { k: key, f };
  return f;
}

let WSL_ST = null;
function wslStationFaces(t, J) { // 9-GEN's station (src/orbstmodel.js, card space-game-station-and-opening) as faces in this picture's frame and units (a ship length is its carrier's 98): its +z (where the bay opens) is our +x, its +y (up) our +z, its +x our +y;
  // its slot's outer face is at x = WALKLAUNCH.bay.slot and the slot's floor is our z 0. The ring turns (orbStModel's `ring` faces), once a frame; every other face is made once. t is in ms. A frame without the model (a test's stand-in) gets a plain block.
  if (typeof orbStModel !== 'function') return wslHullFaces();
  const A = orbStAnchors(), s = 1 / wslShipLen(), X0 = A.slotMouth.p[0], Z0 = A.slotMouth.p[2], Y0 = -A.slot.h / 2, xs = WALKLAUNCH.bay.slot;
  const hex = c => '#' + ('000000' + c.toString(16)).slice(-6), M = (p, rot) => { let y = p[1], z = p[2]; if (rot) { const c = Math.cos(rot), sn = Math.sin(rot); y = p[1] * c - p[2] * sn; z = p[1] * sn + p[2] * c; } return [xs + (z - Z0) * s, (p[0] - X0) * s, (y - Y0) * s]; };
  if (!WSL_ST) { WSL_ST = []; const R = ORBST_RING, ring = []; orbStModel().forEach(m => { const fc = { src: m, n: [m.n[2], m.n[0], m.n[1]], c: hex(m.col), em: m.em, ring: m.ring, e: null, ln: null, p: null, kids: m.kids.map(k => ({ src: k, n: [k.n[2], k.n[0], k.n[1]], c: hex(k.col), em: k.em, blink: k.blink, ring: k.ring, e: null, ln: null, p: null })) }; WSL_ST.push(fc); }); WSL_ST.R = ORBST_RING; }
  const rot = (typeof ORBST === 'object' ? ORBST.ringRate : 0) * (t || 0), turn = (f, ang) => { // a face of the turning ring: its points about the ring's axis (its x through y 0, z 0 in the station's own frame) and its normal with them
    const c = Math.cos(ang), sn = Math.sin(ang), n = f.src.n; f.n = [(n[2] * c + n[1] * sn), n[0], (n[1] * c - n[2] * sn)]; };
  WSL_ST.forEach(f => { const ang = f.ring ? rot : 0; f.p = f.src.p.map(p => M(p, ang)); if (f.ring) { const n = f.src.n, c = Math.cos(ang), sn = Math.sin(ang); f.n = [n[2] * c + n[1] * sn, n[0], n[1] * c - n[2] * sn]; } f.kids.forEach(k => { k.p = k.src.p.map(p => M(p, ang)); if (k.ring) { const n = k.src.n, c = Math.cos(ang), sn = Math.sin(ang); k.n = [n[2] * c + n[1] * sn, n[0], n[1] * c - n[2] * sn]; } k.bl = k.blink ? 0.55 + 0.45 * Math.sin(((t || 0) * k.blink.rate * 6.28) + k.blink.phase) : 1; }); });
  void turn;
  if (J && J.e > 0) { // THE STATIONS JOIN: this station and the flight's own (a small baked picture of the same model beside the cruiser's start, src/orbstbake.js) are one object: as the camera lifts, the big one is scaled down about its slot's mouth to the flight's size (J.s: the flight's share of the true size), the mouth goes to where the flight's slot is (J.mx, J.my: L from where the cruiser rests) and the station turns so its slot faces the way the flight's does (J.psi, about the up axis)
    const e = J.e, sc = 1 + (J.s - 1) * e, ang = J.psi * e, ca = Math.cos(ang), sa = Math.sin(ang), mx = xs + (J.mx - xs) * e, my = J.my * e;
    const TP = p => { const rx = p[0] - xs, ry = p[1], rz = p[2]; return [mx + sc * (rx * ca - ry * sa), my + sc * (rx * sa + ry * ca), sc * rz]; }, TN = n => [n[0] * ca - n[1] * sa, n[0] * sa + n[1] * ca, n[2]];
    WSL_ST.forEach(f => { f.p = f.p.map(TP); f.n = TN(f.n); f.kids.forEach(k => { k.p = k.p.map(TP); k.n = TN(k.n); }); });
  }
  return WSL_ST;
}

function wslHullFaces(B) { // the station's body as a plain block: only when 9-GEN's model is not there (a test's stand-in)
  B = B || WALKLAUNCH.bay; const H = WSL.hull, K = WSL.col, x1 = B.slot, x0 = x1 - H.len, hy = H.half, lo = H.lo, hi = H.hi, f = [], S = wslSlot();
  f.push(wslQuad([x0, -hy, hi], [x1, -hy, hi], [x1, hy, hi], [x0, hy, hi], [0, 0, 1], K.hullTop, { e: '#456482' }));
  f.push(wslQuad([x0, -hy, lo], [x0, hy, lo], [x0, hy, hi], [x0, -hy, hi], [-1, 0, 0], K.hullSide));
  f.push(wslQuad([x0, -hy, lo], [x1, -hy, lo], [x1, -hy, hi], [x0, -hy, hi], [0, -1, 0], K.hullSide, { e: '#3c566f' }));
  f.push(wslQuad([x1, hy, lo], [x0, hy, lo], [x0, hy, hi], [x1, hy, hi], [0, 1, 0], K.hullSide, { e: '#3c566f' }));
  f.push(wslQuad([x1, -hy, hi], [x1, hy, hi], [x1, hy, S.top], [x1, -hy, S.top], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  f.push(wslQuad([x1, -hy, lo], [x1, -hy, S.top], [x1, -S.half, S.top], [x1, -S.half, lo], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  f.push(wslQuad([x1, S.half, lo], [x1, S.half, S.top], [x1, hy, S.top], [x1, hy, lo], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  return f;
}

let WSL_SHIP = null, WSL_FSHIP = null;
function wslShipFaces(kind) { // the player's own ship as solid parts: the carrier (the Sloop, src/look3d.js) by default, or kind 'fighter' (Hale's, the cruiser launch: src/walkcruiser.js); each part of its top-down design stood up to a height, so it is the SAME ship seen from behind; the nose is +x, the hull stands on z 0
  const fk = kind === 'fighter';
  if (fk ? WSL_FSHIP : WSL_SHIP) return fk ? WSL_FSHIP : WSL_SHIP;
  const D = typeof L3D === 'object' && L3D.designs && L3D.designs[fk ? 'fighter' : 'carrier'], Cc = typeof L3D === 'object' ? L3D.C : { metal: '#9fbfe6', metalDk: '#6a8cb8', deck: '#4a6a94', glass: '#132235', glow: '#2fb4ff', mine: '#c4e0ff', stripe: '#2fb4ff', dark: '#0b1220' };
  const parts = D ? D.parts : [{ p: [[.5, 0], [.3, .036], [-.25, .07], [-.5, .036], [-.5, 0]], c: Cc.metal, h: .4 }];
  const faces = [];
  parts.forEach((q, qi) => {
    const zTop = 0.05 + 0.15 * q.h, zBase = q.flat ? zTop - 0.012 : (q.h < 0.2 ? 0.02 : 0.0);        // the heights: wings low, the hull middling, the deck on the hull, the bridge up
    const sides = q.raw ? [1] : q.one ? [q.one] : [1, -1];
    sides.forEach(sd => {
      let P = q.p.map(a => [a[0], a[1] * sd]); if (sd < 0) P = P.slice().reverse();                    // keep the winding the same on both sides
      const top = P.map(a => [a[0], a[1], zTop]);
      faces.push(wslFace(top, [0, 0, 1], q.c, { e: Cc.dark, part: qi }));
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length]; if (Math.abs(a[1]) < 1e-6 && Math.abs(b[1]) < 1e-6) continue;  // the centre line is not a wall
        let nx = (b[1] - a[1]), ny = -(b[0] - a[0]); const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;       // the wall's outward normal (the winding is anticlockwise seen from above after the flip below)
        faces.push(wslFace([[a[0], a[1], zBase], [b[0], b[1], zBase], [b[0], b[1], zTop], [a[0], a[1], zTop]], [nx, ny, 0], q.c, { e: null, part: qi, side: true }));
      }
    });
  });
  if (D && D.bridge) { const b = D.bridge; faces.push(wslFace([[b[0] + b[2] * 0.6, -b[3] * 2.2, 0.2], [b[0] + b[2] * 0.6, b[3] * 2.2, 0.2], [b[0] - b[2] * 0.6, b[3] * 2.2, 0.2], [b[0] - b[2] * 0.6, -b[3] * 2.2, 0.2]], [0, 0, 1], Cc.glass, { e: '#4a6a94', part: 9 })); }
  if (fk && D && D.canopy) { const b = D.canopy, zc = 0.05 + 0.15 * (parts[3] ? parts[3].h : 0.55) + 0.004; faces.push(wslFace([[b[0] + b[2], -b[3] * 1.6, zc], [b[0] + b[2], b[3] * 1.6, zc], [b[0] - b[2], b[3] * 1.6, zc], [b[0] - b[2], -b[3] * 1.6, zc]], [0, 0, 1], Cc.glass, { e: '#4a6a94', part: 9 })); } // (Hale's canopy: a glass pane on the hull's spine)
  if (fk) return (WSL_FSHIP = faces);
  return (WSL_SHIP = faces);
}
// THE CRUISER'S HULL FROM OUTSIDE (card space-game-cruiser-from-intro; Troy, 7 Dec 2026: "fighters launch from INSIDE the cruiser (like the cruiser leaves the station), not off its top. Side bay for now"; src/walkcruiser.js): her own Sloop (the carrier's solid parts above),
// stood up taller than the top-down game needs (WALKCRUISER.zs) so she has a flank, with rows of lit windows on her starboard side walls and her SIDE BAY in the middle of that flank: a lit door the slot of the bay (and the launch's) is. G: { S (her true length in the picture's L),
// mx, my (L, where her side bay is at the join, from where Hale's fighter rests), big, psi (the turn, rad, she has at the start: her nose to -y, her starboard flank facing the way the ship goes out) }; e 0 to 1: 0 the big one with her side bay in the slot's outer face (x = WALKLAUNCH.bay.slot, y 0,
// the bay's floor on z 0), 1 her true size, her nose along +x as the flight has her, her side bay where the flight has it: the camera lifting over the ship brings her down to size, round and to her place (the join the station made). The faces are made once; one map moves them each frame.
let WSL_CR = null;
const WSL_CRZ = () => (typeof WALKCRUISER === 'object' && WALKCRUISER.zs > 0 ? WALKCRUISER.zs : 2.2);
function wslCruiserBay() { // her side bay on the flank in her own frame (a length is 1, her nose +x, starboard +y): { x, y (the wall at x), z0 (the bay's floor), w, h (the door's width along the wall and its height, before the stand-up) }
  const D = typeof L3D === 'object' && L3D.designs && L3D.designs.carrier, hull = D && D.parts && D.parts[1] ? D.parts[1].p : [[0.5, 0], [0.05, 0.149], [-0.25, 0.168], [-0.5, 0]], B = typeof WALKCRUISER === 'object' ? WALKCRUISER.bay : { x: -0.1, w: 0.1, z0: 0.012, h: 0.0186 };
  let y = 0.15; for (let i = 0; i < hull.length; i++) { const a = hull[i], c = hull[(i + 1) % hull.length]; if (a[1] > 0 && c[1] > 0 && ((a[0] >= B.x && c[0] <= B.x) || (a[0] <= B.x && c[0] >= B.x)) && a[0] !== c[0]) { y = a[1] + (c[1] - a[1]) * (B.x - a[0]) / (c[0] - a[0]); break; } }
  return { x: B.x, y, z0: B.z0, w: B.w, h: B.h };
}
function wslCruiserEnv(x) { const e = typeof WALKCRUISER === 'object' ? WALKCRUISER.bow : { from: 0.16, to: 0.5, k: 0.35 }, u = Math.max(0, Math.min(1, (x - e.from) / ((e.to - e.from) || 1))); return 1 - (1 - e.k) * u * u * (3 - 2 * u); } // her profile: the hull is as tall as it is stood up to until the bow, where it slopes down to a share of it (the game sees her only from above, so the bow's slope is the picture's)
function wslCruiserFaces(e, G) {
  const base = wslShipFaces('carrier'), ZS = WSL_CRZ(), bay = wslCruiserBay();
  if (!WSL_CR || WSL_CR.n !== base.length || WSL_CR.zs !== ZS) {
    const f = [], wins = [], D = typeof L3D === 'object' && L3D.designs && L3D.designs.carrier, hull = D && D.parts && D.parts[1] ? D.parts[1] : null;
    base.forEach(q => f.push({ src: q, n: q.n, c: q.c, e: q.e, em: q.em, ln: q.ln, part: q.part, p: null, m: q.p.map(a => [a[0], a[1], a[2] * ZS]) }));
    if (hull) { // the windows: two rows along each long wall of the hull on her starboard side, lit warm, a few dark; the bay's door in the wall at her side bay
      const zT = 0.05 + 0.15 * hull.h, rows = [0.42, 0.7], wh = 0.1, ww = 0.026, gap = 0.05, P = hull.p;
      for (let i = 0; i < P.length; i++) {
        const a = P[i], c = P[(i + 1) % P.length]; if (!(a[1] > 0 && c[1] > 0) || Math.abs(c[0] - a[0]) < 0.1) continue;
        let nx = (c[1] - a[1]), ny = -(c[0] - a[0]); const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl; if (ny < 0) { nx = -nx; ny = -ny; }          // the wall's outward normal (starboard)
        const lo = Math.min(a[0], c[0]) + 0.03, hi = Math.max(a[0], c[0]) - 0.03, at = x => { const t = (x - a[0]) / (c[0] - a[0]); return [x, a[1] + (c[1] - a[1]) * t]; };
        let k = 0; for (let x = lo; x + ww <= hi; x += gap, k++) rows.forEach((r, ri) => {
          if (Math.abs((x + ww / 2) - bay.x) < bay.w * 0.75 && ri === 0) return;                                                                    // (the bay's door is where the lower row would be)
          const A = at(x), B = at(x + ww), z0 = zT * r, z1 = z0 + zT * wh, off = 0.0016, dark = (k * 7 + ri * 3 + i) % 5 === 0;
          wins.push({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 + ny * off, z: (z0 + z1) / 2 * ZS, row: ri, dark, nx, ny });
          f.push({ src: null, n: [nx, ny, 0], c: dark ? '#26384f' : '#ffd890', e: null, em: dark ? 0 : 0.9, ln: null, part: undefined, dec: true, m: [[A[0] + nx * off, A[1] + ny * off, z0 * ZS], [B[0] + nx * off, B[1] + ny * off, z0 * ZS], [B[0] + nx * off, B[1] + ny * off, z1 * ZS], [A[0] + nx * off, A[1] + ny * off, z1 * ZS]] });
        });
      }
      const hx = bay.w / 2, z0 = bay.z0 * ZS, z1 = (bay.z0 + bay.h) * ZS, off = 0.002, slope = (() => { const j = P.findIndex((a, i) => a[1] > 0 && P[(i + 1) % P.length][1] > 0 && ((a[0] >= bay.x && P[(i + 1) % P.length][0] <= bay.x) || (a[0] <= bay.x && P[(i + 1) % P.length][0] >= bay.x))); if (j < 0) return 0; const a = P[j], c = P[(j + 1) % P.length]; return (c[1] - a[1]) / (c[0] - a[0]); })();
      const yAt = x => bay.y + slope * (x - bay.x), wn = Math.hypot(slope, 1), nx = -slope / wn, ny = 1 / wn;
      const quad = (hw, a0, a1, col, em) => [[bay.x - hw, yAt(bay.x - hw) + off, a0], [bay.x + hw, yAt(bay.x + hw) + off, a0], [bay.x + hw, yAt(bay.x + hw) + off, a1], [bay.x - hw, yAt(bay.x - hw) + off, a1]];
      f.push({ src: null, n: [nx, ny, 0], c: '#ffb454', e: null, em: 1, ln: null, part: undefined, dec: true, m: quad(hx * 1.12, z0 - 0.01 * ZS, z1 + 0.01 * ZS) });                       // the frame's amber lip
      f.push({ src: null, n: [nx, ny, 0], c: '#2a1d10', e: null, em: 0, ln: null, part: undefined, dec: true, bias: -0.002, m: quad(hx, z0, z1).map(a => [a[0], a[1] + off * 1.5, a[2]]) });     // the door's opening, a warm dark
    }
    WSL_CR = { n: base.length, zs: ZS, f, wins };
  }
  const k = Math.max(0, Math.min(1, e || 0)), S = G.big + (G.S - G.big) * k, xs = WALKLAUNCH.bay.slot, mx = xs + (G.mx - xs) * k, my = (G.my || 0) * k, psi = (G.psi || 0) * (1 - k), cs = Math.cos(psi), sn = Math.sin(psi), zf = bay.z0 * ZS;
  const T = (a) => { const dx = (a[0] - bay.x) * S, dy = (a[1] - bay.y) * S; return [mx + dx * cs - dy * sn, my + dx * sn + dy * cs, (a[2] * wslCruiserEnv(a[0]) - zf) * S]; };
  WSL_CR.f.forEach(q => { if (q.dec) q.bias = -0.3 * S; /* (a window or the door is drawn over its wall) */ q.p = q.m ? q.m.map(T) : q.src.p.map(a => T([a[0], a[1], a[2] * ZS])); q.n = q.src ? [q.src.n[0] * cs - q.src.n[1] * sn, q.src.n[0] * sn + q.src.n[1] * cs, q.src.n[2]] : (q.n0 = q.n0 || q.n, [q.n0[0] * cs - q.n0[1] * sn, q.n0[0] * sn + q.n0[1] * cs, q.n0[2]]); });
  return WSL_CR.f;
}

function wslPadFaces(clamp) { // the pad under the ship: a pedestal the ship stands on, a ring of lights, four clamp arms that swing out as clamp goes from 0 to 1 (x is the pad's middle, the ship's middle at rest)
  const K = WSL.col, f = [], px = WALKLAUNCH.forms.long.pad, k = Math.max(0, Math.min(1, clamp));
  const ped = [[px - 0.34, -0.17, 0.1], [px + 0.34, -0.17, 0.1], [px + 0.34, 0.17, 0.1], [px - 0.34, 0.17, 0.1]];
  f.push(wslFace(ped.map(a => [a[0], a[1], 0.004]), [0, 0, 1], '#2d4560', { e: '#6fa3d6', em: 0.12 })); // (a pad on the deck: lit lines)
  f.push(wslFace([[px - 0.34, -0.17, 0.1], [px + 0.34, -0.17, 0.1], [px + 0.34, 0.17, 0.1], [px - 0.34, 0.17, 0.1]], [0, 0, 1], '#3a5878', { e: '#79b4ea' }));
  f.push(wslFace([[px - 0.34, -0.17, 0], [px + 0.34, -0.17, 0], [px + 0.34, -0.17, 0.1], [px - 0.34, -0.17, 0.1]], [0, -1, 0], '#263a52'));
  f.push(wslFace([[px + 0.34, 0.17, 0], [px - 0.34, 0.17, 0], [px - 0.34, 0.17, 0.1], [px + 0.34, 0.17, 0.1]], [0, 1, 0], '#263a52'));
  f.push(wslFace([[px - 0.34, 0.17, 0], [px - 0.34, -0.17, 0], [px - 0.34, -0.17, 0.1], [px - 0.34, 0.17, 0.1]], [-1, 0, 0], '#1f3248'));
  [[-0.28, -1], [0.28, -1], [-0.28, 1], [0.28, 1]].forEach(a => { // a clamp: a post on the deck and an arm over the hull that swings out to the wall
    const ax = px + a[0], sd = a[1], out = k * 0.22, yb = sd * (0.125 + out), z = 0.2 - 0.07 * k;
    f.push(wslFace([[ax - 0.04, sd * 0.3, 0], [ax + 0.04, sd * 0.3, 0], [ax + 0.04, sd * 0.3, 0.17], [ax - 0.04, sd * 0.3, 0.17]], [0, -sd, 0], '#51709a'));
    f.push(wslFace([[ax - 0.04, sd * 0.3, 0.17], [ax + 0.04, sd * 0.3, 0.17], [ax + 0.04, yb, z], [ax - 0.04, yb, z]], [0, 0, 1], '#7da3cf', { e: '#b6d6ff' }));
    f.push(wslFace([[ax - 0.04, yb, z], [ax + 0.04, yb, z], [ax + 0.04, yb, z - 0.04], [ax - 0.04, yb, z - 0.04]], [0, -sd, 0], '#3d5878'));
  });
  return f;
}
function wslLights() { // the lane's lights, two rows along the deck, one every 0.8 L from the pad to the slot: [x, y, ring] (the painter lights those the plan's wake has reached)
  const out = [], B = WALKLAUNCH.bay; for (let x = WALKLAUNCH.forms.long.pad + 1.2; x < B.slot - wslSlot().tunnel + 0.3; x += 0.8) { out.push([x, -0.3, 0]); out.push([x, 0.3, 0]); } return out;
}
function wslSlotRing() { const S = wslSlot(), T = S.tunnel, x = WALKLAUNCH.bay.slot - T, o = []; for (let i = 0; i <= 8; i++) { const a = -S.half + (2 * S.half) * i / 8; o.push([x, a, S.top - 0.02]); } for (let z = 0.1; z < S.top; z += 0.2) { o.push([x, -S.half + 0.02, z]); o.push([x, S.half - 0.02, z]); } return o; }

// the cruiser's windows and her bay's door in her own frame (a length is 1, z stood up), for a camera that flies at one (the title's approach): { wins: [{ x, y, z, row, dark }], bay: { x, y, z } } after the faces are made once
function wslCruiserWindows() { wslCruiserFaces(1, { S: 1, big: 1, mx: 0, my: 0, psi: 0 }); const b = wslCruiserBay(), ZS = WSL_CRZ(); return { wins: WSL_CR ? WSL_CR.wins : [], bay: { x: b.x, y: b.y, z: (b.z0 + b.h / 2) * ZS }, zf: b.z0 * ZS }; }
