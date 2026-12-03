// ---------- The launch through the slot: the maths and the things in it (card space-game-launch-through-the-slot; the timeline is src/walklaunchtime.js, the painter src/walkslotpaint.js) ----------
// Pure, no Phaser, no page: tests/walklaunch.mjs runs it in Node. The picture is a small 3D scene painted by hand on a 2D canvas, in the ship's own look (src/look3dpaint.js: faces lit from up and to the left, a thin lighter edge, a soft shadow, an engine glow),
// so the bay and the slot are made of the same stuff as the ship, not flat shapes. The unit is the ship's length (1 L). The axes are the game's own: x is the ship's nose (the right of the top-down view), y is its right hand (the DOWN of the top-down view), z is up
// out of the screen. The camera is an orbit camera: it looks at a point T from a height angle theta and a way round phi at a distance dist; at theta = 90 degrees and phi = 90 degrees it is the game's own top-down view (screen right is +x, screen down is +y), and a point
// T + (1, 0, 0) is F / dist pixels to the right of the middle: the painter picks dist so that is the number of pixels a ship length is at the flight's start zoom (wslEndDist), so the last frame is the first frame of the flight.
//   wslCam(T, theta, phi, dist)       { C, f, r, u }: the eye, the way it looks, its right and its up
//   wslProject(cam, p, cx, cy)        [sx, sy, depth] for a point, or null when it is behind the eye
//   wslClip(cam, pts)                 a polygon cut at the near plane: the points that are in front of the eye (so a floor under the camera does not blow up)
//   wslEndDist(pxPerL)                the camera's distance that puts a ship length at pxPerL pixels at the middle
//   wslBayFaces(), wslHullFaces(), wslShipFaces()   the faces: { p: [[x, y, z]...], n: [nx, ny, nz], c: '#rrggbb', e: edge colour or null, em: 0..1 how much it lights itself, ln: [[a, b]...] panel lines }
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
  const v = wslV.sub(p, cam.C), d = wslV.dot(v, cam.f); if (d < WSL.near) return null;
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
function wslBayFaces(B) { // the bay's inside, from the plan's numbers (B: WALKLAUNCH.bay); made once
  B = B || WALKLAUNCH.bay; if (WSL_BAY && WSL_BAY.k === B.back + ':' + B.slot) return WSL_BAY.f;
  const K = WSL.col, f = [], y0 = -B.half, y1 = B.half, H = B.h, x0 = B.back, x1 = B.slot, S = WSL.slot, T = WSL.tunnel, step = 1.5;
  for (let x = x0, i = 0; x < x1 - 0.01; x += step, i++) {
    const xe = Math.min(x + step, x1), a = i % 2 ? K.floor : K.floor2;
    f.push(wslQuad([x, y0, 0], [xe, y0, 0], [xe, y1, 0], [x, y1, 0], [0, 0, 1], a, { e: '#3b5470', ln: [[[x, -0.3, 0], [xe, -0.3, 0]], [[x, 0.3, 0], [xe, 0.3, 0]]] }));            // the deck: panels, with the lane's two rails
    f.push(wslQuad([x, y0, H], [x, y1, H], [xe, y1, H], [xe, y0, H], [0, 0, -1], K.ceil, { e: '#2c3f58', ln: [[[x, 0, H], [xe, 0, H]]] }));                                       // the ceiling
    f.push(wslQuad([x, y0, 0], [x, y0, H], [xe, y0, H], [xe, y0, 0], [0, 1, 0], i % 2 ? K.wall : K.wall2, { e: '#35506c', ln: [[[x, y0, 0.52], [xe, y0, 0.52]]] }));              // the left wall
    f.push(wslQuad([x, y1, 0], [xe, y1, 0], [xe, y1, H], [x, y1, H], [0, -1, 0], i % 2 ? K.wall : K.wall2, { e: '#35506c', ln: [[[x, y1, 0.52], [xe, y1, 0.52]]] }));            // the right wall
    f.push(wslQuad([x + 0.12, -0.42, H - 0.003], [x + 0.12, -0.34, H - 0.003], [xe - 0.12, -0.34, H - 0.003], [xe - 0.12, -0.42, H - 0.003], [0, 0, -1], '#bfe6ff', { em: 1 }));   // the ceiling's two light strips
    f.push(wslQuad([x + 0.12, 0.34, H - 0.003], [x + 0.12, 0.42, H - 0.003], [xe - 0.12, 0.42, H - 0.003], [xe - 0.12, 0.34, H - 0.003], [0, 0, -1], '#bfe6ff', { em: 1 }));
    f.push(wslQuad([x + 0.2, y0 + 0.003, 0.44], [x + 0.2, y0 + 0.003, 0.5], [xe - 0.2, y0 + 0.003, 0.5], [xe - 0.2, y0 + 0.003, 0.44], [0, 1, 0], i % 3 === 0 ? K.amber : K.cyan, { em: 0.9 })); // a light strip along each wall
    f.push(wslQuad([x + 0.2, y1 - 0.003, 0.44], [xe - 0.2, y1 - 0.003, 0.44], [xe - 0.2, y1 - 0.003, 0.5], [x + 0.2, y1 - 0.003, 0.5], [0, -1, 0], i % 3 === 0 ? K.amber : K.cyan, { em: 0.9 }));
    if (i % 1 === 0) { const rx = x + 0.04, rw = 0.13, rd = 0.14; // a rib: a beam up each wall and across the ceiling, standing out of it
      f.push(wslQuad([rx, y0 + rd, 0], [rx, y0 + rd, H], [rx + rw, y0 + rd, H], [rx + rw, y0 + rd, 0], [0, 1, 0], K.rib, { e: '#6585a6' }));
      f.push(wslQuad([rx, y1 - rd, 0], [rx + rw, y1 - rd, 0], [rx + rw, y1 - rd, H], [rx, y1 - rd, H], [0, -1, 0], K.rib, { e: '#6585a6' }));
      f.push(wslQuad([rx, y0, H - rd], [rx, y1, H - rd], [rx + rw, y1, H - rd], [rx + rw, y0, H - rd], [0, 0, -1], K.rib, { e: '#6585a6' }));
      f.push(wslQuad([rx, y0 + rd, 0], [rx, y0, 0], [rx, y0, H], [rx, y0 + rd, H], [1, 0, 0], K.rib));                  // the rib's near side (lit from behind the ship, so it is the dark one)
      f.push(wslQuad([rx + rw, y0, 0], [rx + rw, y0 + rd, 0], [rx + rw, y0 + rd, H], [rx + rw, y0, H], [-1, 0, 0], K.rib));
      f.push(wslQuad([rx, y1, 0], [rx, y1 - rd, 0], [rx, y1 - rd, H], [rx, y1, H], [1, 0, 0], K.rib));
      f.push(wslQuad([rx + rw, y1 - rd, 0], [rx + rw, y1, 0], [rx + rw, y1, H], [rx + rw, y1 - rd, H], [-1, 0, 0], K.rib)); }
  }
  // the far wall, a frame round the slot: four plates, then the tunnel through its thickness (the frame that sweeps past close on all sides)
  const sy = S.half, sz = S.top, W = [[y0, y1, sz, H], [y0, -sy, 0, sz], [sy, y1, 0, sz]];
  f.push(wslQuad([x1, y0, H], [x1, y1, H], [x1, y1, sz], [x1, y0, sz], [-1, 0, 0], K.wall, { e: K.frame }));
  f.push(wslQuad([x1, y0, sz], [x1, -sy, sz], [x1, -sy, 0], [x1, y0, 0], [-1, 0, 0], K.wall, { e: K.frame }));
  f.push(wslQuad([x1, sy, sz], [x1, y1, sz], [x1, y1, 0], [x1, sy, 0], [-1, 0, 0], K.wall, { e: K.frame }));
  f.push(wslQuad([x1, -sy, sz], [x1, sy, sz], [x1, sy, sz + 0.06], [x1, -sy, sz + 0.06], [-1, 0, 0], K.amber, { em: 1 }));    // the lip's amber bar over the slot
  f.push(wslQuad([x1, -sy - 0.05, 0.004], [x1, sy + 0.05, 0.004], [x1 + T, sy + 0.05, 0.004], [x1 + T, -sy - 0.05, 0.004], [0, 0, 1], '#2a3d54', { e: K.frame }));       // the tunnel: floor, roof, two sides
  f.push(wslQuad([x1, -sy, sz], [x1 + T, -sy, sz], [x1 + T, sy, sz], [x1, sy, sz], [0, 0, -1], '#1e2c40', { e: K.frame }));
  f.push(wslQuad([x1, -sy, 0], [x1 + T, -sy, 0], [x1 + T, -sy, sz], [x1, -sy, sz], [0, 1, 0], '#2a3d54', { e: K.frame, ln: [[[x1 + 0.18, -sy, 0], [x1 + 0.18, -sy, sz]], [[x1 + 0.36, -sy, 0], [x1 + 0.36, -sy, sz]]] }));
  f.push(wslQuad([x1, sy, 0], [x1, sy, sz], [x1 + T, sy, sz], [x1 + T, sy, 0], [0, -1, 0], '#2a3d54', { e: K.frame, ln: [[[x1 + 0.18, sy, 0], [x1 + 0.18, sy, sz]], [[x1 + 0.36, sy, 0], [x1 + 0.36, sy, sz]]] }));
  WSL_BAY = { k: B.back + ':' + B.slot, f };
  return f;
}

function wslHullFaces(B) { // the station's body as seen from outside, after the slot: a block round the bay, its slot at the front (9-GEN's model replaces it)
  B = B || WALKLAUNCH.bay; const H = WSL.hull, K = WSL.col, x1 = B.slot, x0 = x1 - H.len, hy = H.half, lo = H.lo, hi = H.hi, f = [], S = WSL.slot;
  const top = [], rows = 8; for (let i = 0; i < rows; i++) { const xa = x0 + H.len * i / rows, xb = x0 + H.len * (i + 1) / rows; top.push(wslQuad([xa, -hy, hi], [xb, -hy, hi], [xb, hy, hi], [xa, hy, hi], [0, 0, 1], i % 2 ? K.hullTop : '#2a3e56', { e: '#456482', ln: [[[xa, -hy * 0.5, hi], [xb, -hy * 0.5, hi]], [[xa, hy * 0.5, hi], [xb, hy * 0.5, hi]], [[xa, 0, hi], [xb, 0, hi]]] })); }
  f.push(...top);
  f.push(wslQuad([x0, -hy, lo], [x0, hy, lo], [x0, hy, hi], [x0, -hy, hi], [-1, 0, 0], K.hullSide));
  f.push(wslQuad([x0, -hy, lo], [x1, -hy, lo], [x1, -hy, hi], [x0, -hy, hi], [0, -1, 0], K.hullSide, { e: '#3c566f' }));
  f.push(wslQuad([x1, hy, lo], [x0, hy, lo], [x0, hy, hi], [x1, hy, hi], [0, 1, 0], K.hullSide, { e: '#3c566f' }));
  // the front face, with the slot cut in it (four plates), rows of lit windows, the amber lip
  const y0 = -hy, y1 = hy, zl = lo, zh = hi;
  f.push(wslQuad([x1, y0, zh], [x1, y1, zh], [x1, y1, S.top], [x1, y0, S.top], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  f.push(wslQuad([x1, y0, zl], [x1, y0, S.top], [x1, -S.half, S.top], [x1, -S.half, zl], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  f.push(wslQuad([x1, S.half, zl], [x1, S.half, S.top], [x1, y1, S.top], [x1, y1, zl], [1, 0, 0], K.hullFront, { e: '#46627e' }));
  f.push(wslQuad([x1, -S.half, S.top + 0.04], [x1, S.half, S.top + 0.04], [x1, S.half, S.top], [x1, -S.half, S.top], [1, 0, 0], K.amber, { em: 1 }));
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const yc = -4.6 + i * 1.15; if (Math.abs(yc) < 0.8) continue; const z = j ? 1.12 : -0.9; f.push(wslQuad([x1 + 0.004, yc, z], [x1 + 0.004, yc + 0.5, z], [x1 + 0.004, yc + 0.5, z + 0.12], [x1 + 0.004, yc, z + 0.12], [1, 0, 0], (i + j) % 3 ? '#ffe3a8' : '#9fdcff', { em: 0.85 })); }
  return f;
}

let WSL_SHIP = null;
function wslShipFaces() { // the player's own carrier (the Sloop, src/look3d.js) as solid parts: each part of its top-down design stood up to a height, so it is the SAME ship seen from behind; the nose is +x, the hull stands on z 0
  if (WSL_SHIP) return WSL_SHIP;
  const D = typeof L3D === 'object' && L3D.designs && L3D.designs.carrier, Cc = typeof L3D === 'object' ? L3D.C : { metal: '#9fbfe6', metalDk: '#6a8cb8', deck: '#4a6a94', glass: '#132235', glow: '#2fb4ff', mine: '#c4e0ff', stripe: '#2fb4ff', dark: '#0b1220' };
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
  return (WSL_SHIP = faces);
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
  const out = [], B = WALKLAUNCH.bay; for (let x = WALKLAUNCH.forms.long.pad + 1.2; x < B.slot + 0.3; x += 0.8) { out.push([x, -0.3, 0]); out.push([x, 0.3, 0]); } return out;
}
function wslSlotRing() { const S = WSL.slot, x = WALKLAUNCH.bay.slot, T = WSL.tunnel, o = []; for (let i = 0; i <= 8; i++) { const a = -S.half + (2 * S.half) * i / 8; o.push([x, a, S.top - 0.02]); } for (let z = 0.1; z < S.top; z += 0.2) { o.push([x, -S.half + 0.02, z]); o.push([x, S.half - 0.02, z]); } return o; }
