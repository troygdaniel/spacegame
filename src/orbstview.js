// ---------- THE ORBITAL STATION seen through a camera: projection, light, and the painter's order (card space-game-station-and-opening) ----------
// Pure, no Phaser (tests/orbst.mjs runs it in plain Node). The station's faces (src/orbstmodel.js) go through a pinhole camera, are lit by ONE light with a direction (a bright side, a dark side, a cool glow from the planet below), cut at the near plane
// so the camera can push right up to a window, and are sorted far to near: the same recipe a hand-made 3D look uses, with no engine and no image. src/orbstdraw.js plays the list on Phaser graphics.
//   orbStBasis(cam)            cam { pos: [x,y,z], target: [x,y,z], focal, roll }: the camera's right, up and forward
//   orbStProject(B, p, o)      one world point to the screen: { x, y, z } (z is the depth in front of the camera; o { cx, cy })
//   orbStShade(n, col)         a face's colour under the light: ambient + the sun's side + the planet's glow from below
//   orbStList(cam, t, o)       what to draw, far to near: [{ pts: [x0, y0, x1, y1, ...], col, a (alpha), edge (1: stroke it) }]; t is the time in ms (the ring's angle, the lights' blink); o { cx, cy, near, maxEdge }
const ORBST_VIEW = { cx: 640, cy: 360, near: 2, sun: [-0.45, 0.62, 0.64], ambient: 0.3, sunK: 0.82, glow: [0.35, 0.55, 1.0], glowK: 0.16, edgeMin: 160, tiny: 0.4 };
function orbStNorm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function orbStCross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function orbStBasis(cam) {
  const f = orbStNorm([cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]]);
  let r = orbStCross(f, [0, 1, 0]); if (Math.hypot(r[0], r[1], r[2]) < 1e-6) r = [1, 0, 0]; r = orbStNorm(r); let u = orbStCross(r, f);
  if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll), r2 = [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s]; u = [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s]; r = r2; }
  return { pos: cam.pos, f, r, u, focal: cam.focal || 820 };
}
function orbStToCam(B, p) { const d = [p[0] - B.pos[0], p[1] - B.pos[1], p[2] - B.pos[2]]; return [d[0] * B.r[0] + d[1] * B.r[1] + d[2] * B.r[2], d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2], d[0] * B.f[0] + d[1] * B.f[1] + d[2] * B.f[2]]; }
function orbStProject(B, p, o) { const c = orbStToCam(B, p), k = B.focal / c[2], O = o || ORBST_VIEW; return { x: (O.cx === undefined ? 640 : O.cx) + c[0] * k, y: (O.cy === undefined ? 360 : O.cy) - c[1] * k, z: c[2] }; }
function orbStShade(n, col, em) {
  const V = ORBST_VIEW, S = orbStNorm(V.sun), lam = Math.max(0, n[0] * S[0] + n[1] * S[1] + n[2] * S[2]), gl = Math.max(0, -n[1]) * V.glowK, k = V.ambient + V.sunK * lam;
  const r = ((col >> 16) & 255) * k + 255 * V.glow[0] * gl, g = ((col >> 8) & 255) * k + 255 * V.glow[1] * gl, b = (col & 255) * k + 255 * V.glow[2] * gl;
  return (Math.min(255, Math.round(r)) << 16) | (Math.min(255, Math.round(g)) << 8) | Math.min(255, Math.round(b));
}
function orbStClip(poly, near) { // a polygon of camera-space points [x, y, z] cut at the near plane z = near (Sutherland-Hodgman)
  const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[2] >= near, ib = b[2] >= near;
    if (ia) out.push(a); if (ia !== ib) { const t = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]); } }
  return out;
}
function orbStFacePts(B, f, ca, sa, near, cx, cy) { // a face's screen points (flat array) and its mean depth, or null: behind the camera, or edge-on
  const P = f.p, cp = [];
  for (let i = 0; i < P.length; i++) { let x = P[i][0], y = P[i][1], z = P[i][2]; if (f.ring) { const yy = y * ca - z * sa; z = y * sa + z * ca; y = yy; } cp.push(orbStToCam(B, [x, y, z])); }
  const poly = orbStClip(cp, near); if (poly.length < 3) return null;
  const pts = []; let zs = 0, area = 0; for (let i = 0; i < poly.length; i++) { const k = B.focal / poly[i][2]; pts.push(cx + poly[i][0] * k, cy - poly[i][1] * k); zs += poly[i][2]; }
  for (let i = 0; i < pts.length; i += 2) { const j = (i + 2) % pts.length; area += pts[i] * pts[j + 1] - pts[j] * pts[i + 1]; }
  return { pts, z: zs / poly.length, area: Math.abs(area) / 2 };
}
function orbStList(cam, t, o) {
  const V = ORBST_VIEW, O = o || {}, cx = O.cx === undefined ? V.cx : O.cx, cy = O.cy === undefined ? V.cy : O.cy, near = O.near || V.near, B = orbStBasis(cam), ang = (t || 0) * ORBST.ringRate, ca = Math.cos(ang), sa = Math.sin(ang), faces = orbStModel(), vis = [];
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i]; let n = f.n; if (f.ring) n = [n[0], n[1] * ca - n[2] * sa, n[1] * sa + n[2] * ca];
    const q = f.p[0]; let x = q[0], y = q[1], z = q[2]; if (f.ring) { const yy = y * ca - z * sa; z = y * sa + z * ca; y = yy; }
    if (n[0] * (B.pos[0] - x) + n[1] * (B.pos[1] - y) + n[2] * (B.pos[2] - z) <= 0) continue; // back face: the other side of a solid
    const s = orbStFacePts(B, f, ca, sa, near, cx, cy); if (!s || s.area < V.tiny) continue;
    vis.push({ f, n, s });
  }
  vis.sort((a, b) => b.s.z - a.s.z); // far to near
  const out = [];
  for (let i = 0; i < vis.length; i++) {
    const v = vis[i], f = v.f, lit = f.em > 0 ? orbStEm(f, t) : -1;
    out.push({ pts: v.s.pts, col: lit >= 0 ? orbStGlow(f.col, lit) : orbStShade(v.n, f.col), a: 1, edge: v.s.area > V.edgeMin && lit < 0 ? 1 : 0 });
    for (let k = 0; k < f.kids.length; k++) { const c = f.kids[k], e = c.em > 0 ? orbStEm(c, t) : 0, s2 = orbStFacePts(B, c, ca, sa, near, cx, cy); if (!s2 || s2.area < V.tiny) continue; out.push({ pts: s2.pts, col: c.em > 0 ? orbStGlow(c.col, e) : orbStShade(v.n, c.col), a: 1, edge: 0 }); }
  }
  return out;
}
function orbStEm(f, t) { // how lit a window or a light is now (0..1): a blinking one pulses, the others hold
  if (!f.blink) return f.em; const s = Math.sin((t || 0) * f.blink.rate * 2 + f.blink.phase); return f.em * (s > 0.1 ? 1 : 0.25);
}
function orbStGlow(col, e) { const k = 0.12 + 0.88 * Math.max(0, Math.min(1, e)), r = Math.round(((col >> 16) & 255) * k), g = Math.round(((col >> 8) & 255) * k), b = Math.round((col & 255) * k); return (r << 16) | (g << 8) | b; }
