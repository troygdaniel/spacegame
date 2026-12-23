// ---------- ACE FLIGHT, THE BODY: the fighters are solid (card run-ace-flight-2; Troy, 16 Dec 2026: "the fighter for example.. is really thin when it turns and flips") ----------
// A roll used to be the flat picture squashed by the cosine of the roll, so at a quarter turn a ship was a line. Now each fighter is a small solid shape, made from the same parts as its picture (the same outline, the same colours): a hull with a
// height, wings with a thickness, tail fins, a canopy, engines. It is turned the true way round and seen from straight above, so edge-on you see her SIDE, upside down her belly, and standing on her tail her nose or her engines over the full span of the
// wings. Level she is the picture she was.
//   ATTITUDES are nine numbers M: where her nose, her right wing and her top point: [fx, fy, fz, wx, wy, wz, ux, uy, uz], x and y on the screen (y down), z toward the camera.
//   campBodyOn()                     the solid shapes are drawn (ace flight's own switch, src/aceflight.js; off: the flat pictures as they were)
//   campBodyFrom(h, p, r)            PURE: the attitude of a heading, a nose-up angle and a roll (right wing down is +)          campBodyAngles(M)   PURE: those three back again, { h, p, r }
//   campBodyMul, campBodyDiff, campBodyLog, campBodyExp   PURE: one turn after another, the turn between two attitudes, a turn as an axis times an angle and back
//   campBodyMesh(S)                  a painted fighter's shape from its design (src/look3d.js, src/camppilotlooks.js, src/m1story.js); null for a design this file has no shape for
//   campBodyFlatMesh(kind, side)     a flat-cut ship's shape from its row in the ship table (src/shiplook.js)
//   campBodyExtent(mesh, M)          PURE: what she covers on the screen, in hull lengths: { x0, x1, y0, y1 }
//   campBodyPaint(ctx, mesh, M, o)   draws her: o { x, y, L (px), rot (how far the canvas itself is turned on the screen: the light stays where it is) }
//   campBodyFrame(ctx, S, z, st, o)  a painted fighter's whole canvas (from look3dFrame, src/look3dpaint.js): shadow, flames, body; false when it is not for this file
//   campBodySprite(scene, u, sp, M, b)   a flat-cut ship's sprite: the picture of her from this side, painted ONCE into a texture and kept (the sphere of sides is cut in steps; the outline is stretched the last few percent so it never steps)
// PICTURE ONLY: nothing here reads or writes the sim, no random number, no clock.
const CAMPBODY = {
  light: [-0.36, -0.48, 0.8],            // where the light comes from: up and to the left on the screen, and from the camera
  edge: 'rgba(5,8,14,.85)',              // the dark line round a part
  roll: 9, pitch: 12,                    // degrees between two of the kept pictures of a flat-cut ship
  bake: 0.5, room: 1.34,                 // those pictures' size: the hull's length as a share of the level picture's, and the canvas as a share of the hull
  belly: 0.2,                           // how far a flat-cut belly is toward the dark
  flat: {                                // the flat-cut kinds' heights, in hull lengths. t: how thick the wings are; up, dn: the cabin's top and the keel's bottom; k: the cabin's foot, times its roof; fins: [x front, x back, y, height, how far it leans out]
    fighter: { t: 0.08, up: 0.15, dn: 0.1, k: [1.6, 1.7], fins: [[-0.2, -0.42, 0.14, 0.2, 0.05]] },
    skiff: { t: 0.14, up: 0.23, dn: 0.15, k: [1.5, 1.4], fins: [[-0.14, -0.37, 0.24, 0.27, 0.02]] },
    cutter: { t: 0.14, up: 0.23, dn: 0.16, k: [1.5, 1.35], fins: [[-0.18, -0.42, 0.32, 0.28, 0.02]] },
    raider: { t: 0.14, up: 0.25, dn: 0.17, k: [1.5, 1.6], fins: [[-0.1, -0.33, 0.25, 0.28, 0.02]] },
    drone: { t: 0.16, up: 0.25, dn: 0.19, k: [1.7, 1.7], fins: [] }
  },
  memo: new Map(), size: {}
};
const campBodyOn = () => typeof campAceOn === 'function' && campAceOn();

// ---- attitudes ----
function campBodyFrom(h, p, r) {
  const ch = Math.cos(h), sh = Math.sin(h), cp = Math.cos(p), sp = Math.sin(p), c = Math.cos(r), s = Math.sin(r), ux = -ch * sp, uy = -sh * sp;
  return [ch * cp, sh * cp, sp, -sh * c - ux * s, ch * c - uy * s, -cp * s, ux * c - sh * s, uy * c + ch * s, cp * c];
}
const campBodyAngles = M => ({ h: Math.atan2(M[1], M[0]), p: Math.asin(Math.max(-1, Math.min(1, M[2]))), r: Math.atan2(-M[5], M[8]) });
function campBodyTurn(M, a) { const c = Math.cos(a), s = Math.sin(a); return [M[0] * c - M[1] * s, M[0] * s + M[1] * c, M[2], M[3] * c - M[4] * s, M[3] * s + M[4] * c, M[5], M[6] * c - M[7] * s, M[6] * s + M[7] * c, M[8]]; } // turned by a on the screen
function campBodyMul(A, B) { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.push(A[i] * B[j * 3] + A[3 + i] * B[j * 3 + 1] + A[6 + i] * B[j * 3 + 2]); return o; } // B, flown in A's own frame
function campBodyDiff(A, B) { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.push(A[i * 3] * B[j * 3] + A[i * 3 + 1] * B[j * 3 + 1] + A[i * 3 + 2] * B[j * 3 + 2]); return o; } // the turn that takes A to B, in A's own frame: campBodyMul(A, it) is B
function campBodyLog(E) { // a turn as its axis times its angle (by its quaternion: sound right up to half a turn)
  const a = E[0], b = E[4], c = E[8], t = a + b + c; let w, x, y, z, s;
  if (t > 0) { s = Math.sqrt(t + 1) * 2; w = s / 4; x = (E[5] - E[7]) / s; y = (E[6] - E[2]) / s; z = (E[1] - E[3]) / s; }
  else if (a > b && a > c) { s = Math.sqrt(1 + a - b - c) * 2; w = (E[5] - E[7]) / s; x = s / 4; y = (E[3] + E[1]) / s; z = (E[6] + E[2]) / s; }
  else if (b > c) { s = Math.sqrt(1 + b - a - c) * 2; w = (E[6] - E[2]) / s; x = (E[3] + E[1]) / s; y = s / 4; z = (E[7] + E[5]) / s; }
  else { s = Math.sqrt(1 + c - a - b) * 2; w = (E[1] - E[3]) / s; x = (E[6] + E[2]) / s; y = (E[7] + E[5]) / s; z = s / 4; }
  if (w < 0) { w = -w; x = -x; y = -y; z = -z; } const n = Math.hypot(x, y, z); if (n < 1e-9) return [0, 0, 0]; const k = 2 * Math.atan2(n, w) / n; return [x * k, y * k, z * k];
}
function campBodyExp(v) {
  const a = Math.hypot(v[0], v[1], v[2]); if (a < 1e-9) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const x = v[0] / a, y = v[1] / a, z = v[2] / a, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k];
}

// ---- shapes ----
// a shape is points and faces: { P: [[x, y, z]], F: [{ v: [points], n: [normal], c: '#colour', k: -1 below the wings' plane, 0 the wings, 1 above, m: its sheen, e: [[a, b, the face across that edge]] }], D: decals }
const campBodyCol = h => parseInt(String(h).slice(1), 16);
function campBodyLoft(B, rings, o) { // a solid from rings of as many points each (a hull from its ribs, a wing from its top and its bottom, a fin from its two sides): o { c: colour or (ring, point) => colour, c0, c1: the two ends', k: layer, m: sheen, no: [ends left open] }
  const n = rings[0].length, mid = R => R.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n, a[2] + q[2] / n], [0, 0, 0]), nrm = V => { let x = 0, y = 0, z = 0; V.forEach((p, i) => { const q = V[(i + 1) % V.length]; x += (p[1] - q[1]) * (p[2] + q[2]); y += (p[2] - q[2]) * (p[0] + q[0]); z += (p[0] - q[0]) * (p[1] + q[1]); }); const l = Math.hypot(x, y, z); return l > 1e-7 ? [x / l, y / l, z / l, l] : null; };
  const a = mid(rings[0]), b = mid(rings[rings.length - 1]); let ref = null, R = rings; for (const q of rings) { ref = nrm(q); if (ref) break; }
  if (ref && ref[0] * (b[0] - a[0]) + ref[1] * (b[1] - a[1]) + ref[2] * (b[2] - a[2]) > 0) R = rings.map(q => q.slice().reverse());
  const at = B.P.length, id = (i, j) => at + i * n + (j % n), E = {}, F = [], flip = R !== rings; R.forEach(q => q.forEach(p => B.P.push(p)));
  const face = (v, c) => { const V = v.map(i => B.P[i]), N = nrm(V); if (!N) return; const z = V.reduce((s, q) => s + q[2], 0) / V.length, f = { v, n: N, c, k: o.k === 0 ? 0 : o.k || (z >= (B.z0 || 0) ? 1 : -1), m: o.m || 0, e: [], i: 0 }; F.push(f); v.forEach((p, i) => { const q = v[(i + 1) % v.length], P = B.P[p], Q = B.P[q]; if (Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]) < 1e-6) return; const key = [P, Q].map(w => w.map(u => u.toFixed(4)).join()).sort().join('|'); (E[key] || (E[key] = [])).push([f, p, q]); }); };
  const col = (c, i, j) => (typeof c === 'function' ? c(i, flip ? (2 * n - 2 - j) % n : j) : c), L = R.length - 1;
  face(R[0].map((_, j) => id(0, j)), o.c0 || col(o.c, 0, 0)); face(R[0].map((_, j) => id(L, n - 1 - j)), o.c1 || col(o.c, L, 0));
  for (let i = 0; i < L; i++) for (let j = 0; j < n; j++) face([id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)], col(o.c, i, j));
  Object.keys(E).forEach(k => { const l = E[k]; l.forEach(([f, p, q]) => { const g = l.find(w => w[0] !== f); f.e.push([p, q, g ? g[0] : null]); }); });
  F.forEach(f => B.F.push(f)); return B;
}
const campBodyRib = (x, y, w, zt, zb, z) => [[x, y + w, z], [x, y + w * 0.8, z + zt * 0.62], [x, y + w * 0.5, z + zt], [x, y - w * 0.5, z + zt], [x, y - w * 0.8, z + zt * 0.62], [x, y - w, z], [x, y - w * 0.55, z - zb], [x, y + w * 0.55, z - zb]]; // one rib of a hull: eight points, flat on top; faces j: 0 and 1 starboard upper, 2 the crest, 3 and 4 port upper, 5 to 7 below
const campBodyBoth = (P, f) => [1, -1].forEach(s => f(P.map(q => [q[0], q[1] * s]), s));
function campBodyPlate(B, P, z, t, o) { const th = typeof t === 'function' ? t : () => t; campBodyLoft(B, [P.map(q => [q[0], q[1], z + th(q[0], q[1]) / 2]), P.map(q => [q[0], q[1], z - th(q[0], q[1]) / 2])], Object.assign({ k: 0 }, o)); }
function campBodyFin(B, x0, x1, y, z0, z1, out, o) { const s = y < 0 ? -1 : 1, w = 0.008, pts = [[x0, 0], [x0 - (x0 - x1) * 0.55, 1], [x1 - 0.015, 1], [x1, 0]], side = d => pts.map(q => [q[0], y + s * out * q[1] + d * (1 - 0.4 * q[1]), z0 + (z1 - z0) * q[1]]); campBodyLoft(B, [side(w), side(-w)], Object.assign({ k: z1 > z0 ? 1 : -1 }, o)); }
const campBodyMark = (B, P, c, z, up) => B.D.push({ p: P.map(q => [q[0], q[1], z]), c, up }); // a painted patch on a flat face: up 1 on top of the wing, -1 under it
function campBodyMesh(S) { // the painted fighters: the Lance (Noor's, Pim's and Hale's first) and the Escort (Hale's from 1.2 on)
  if (!S || !S.parts) return null; if (S.f4 && typeof fighters4Mesh === 'function') return fighters4Mesh(S); /* round 4: each pilot's own ship (src/fighters4.js) */ let B = CAMPBODY.memo.get(S); if (B !== undefined) return B;
  const c = S.parts.map(q => q.c), name = S.name, own = S.parts[S.parts.length - 1]; B = null;
  if (name === 'Lance') {
    B = { P: [], F: [], D: [], S, z0: 0, nozzles: [] }; const spine = own.flat && own.h > 0.5 ? own.c : null, dk = l3dHexMix(c[3], '#000000', 0.12);
    campBodyBoth(S.parts[0].p, P => campBodyPlate(B, P, -0.006, (x, y) => (Math.abs(y) > 0.2 ? 0.018 : 0.034), { c: c[0], m: -0.2 }));
    campBodyBoth(S.parts[1].p, P => campBodyPlate(B, P, 0.004, 0.014, { c: c[1], m: -0.16 }));
    campBodyLoft(B, [[0.5, 0.004, 0.004, 0.004], [0.34, 0.032, 0.034, 0.03], [0.1, 0.058, 0.066, 0.05], [-0.1, 0.074, 0.084, 0.064], [-0.3, 0.068, 0.07, 0.058], [-0.37, 0.042, 0.042, 0.034]].map(q => campBodyRib(q[0], 0, q[1], q[2], q[3], 0)), { c: (i, j) => (j === 2 && spine ? spine : j > 4 ? dk : c[3]), c1: '#3a4c66' });
    [1, -1].forEach(s => {
      campBodyLoft(B, [[-0.06, 0.006, 0.008], [-0.1, 0.03, 0.044], [-0.2, 0.034, 0.055], [-0.42, 0.034, 0.055], [-0.47, 0.026, 0.038]].map(q => campBodyRib(q[0], 0.118 * s, q[1], q[2], q[2], 0)), { c: (i, j) => (j > 4 ? l3dHexMix(c[2], '#000000', 0.12) : c[2]), c1: '#0b1220' });
      campBodyFin(B, -0.2, -0.455, 0.122 * s, 0.04, 0.19, 0.012, { c: c[0] === own.c ? c[0] : own.flat && !own.one && !spine ? own.c : c[2], m: 0.1 });
      B.nozzles.push([-0.472, 0.118 * s, 0, 0.026]);
    });
    S.parts.forEach(q => { if (!q.flat || q.h > 0.5) return; (q.one ? [q.one] : [1, -1]).forEach(s => { const P = q.p.map(w => [w[0], w[1] * s]); campBodyMark(B, P, q.c, 0.012, 1); campBodyMark(B, P, q.c, -0.024, -1); }); }); // Hale's blue patch, Pim's orange wings: above and below
    B.can = [0.13, 0.075, 0.029, 0.06];
  } else if (name === 'Escort') {
    B = { P: [], F: [], D: [], S, z0: 0, nozzles: [] };
    campBodyBoth(S.parts[0].p, P => campBodyPlate(B, P, -0.004, (x, y) => (Math.abs(y) > 0.25 ? 0.026 : 0.05), { c: c[0], m: -0.14 }));
    campBodyLoft(B, [[0.5, 0.005, 0.005, 0.005], [0.34, 0.06, 0.045, 0.036], [0.18, 0.09, 0.07, 0.05], [-0.1, 0.1, 0.086, 0.062], [-0.3, 0.1, 0.082, 0.062], [-0.4, 0.05, 0.05, 0.04]].map(q => campBodyRib(q[0], 0, q[1], q[2], q[3], 0)), { c: (i, j) => (j === 2 ? c[3] : j > 4 ? l3dHexMix(c[2], '#000000', 0.14) : c[2]), c1: '#33414f' });
    [1, -1].forEach(s => {
      campBodyLoft(B, [[-0.24, 0.02, 0.02], [-0.3, 0.044, 0.056], [-0.46, 0.046, 0.06], [-0.5, 0.04, 0.05]].map(q => campBodyRib(q[0], 0.108 * s, q[1], q[2], q[2], 0)), { c: (i, j) => (j > 4 ? l3dHexMix(c[1], '#000000', 0.12) : c[1]), c1: '#0b1220' });
      campBodyFin(B, -0.2, -0.47, 0.122 * s, 0.05, 0.21, 0.015, { c: c[4] || c[1], m: 0.04 }); B.nozzles.push([-0.502, 0.108 * s, 0, 0.032]);
    });
    [4, 5].forEach(i => { const q = S.parts[i]; if (q) { const s = q.one, P = q.p.map(w => [w[0], w[1] * s]); campBodyMark(B, P, q.c, 0.024, 1); campBodyMark(B, P, q.c, -0.03, -1); } });
    B.can = [0.2, 0.06, 0.026, 0.058];
  }
  if (B) { const [x, l, w, z] = B.can; campBodyLoft(B, [[l, 0.002, 0.002], [l * 0.55, w * 0.8, 0.02], [0, w, 0.032], [-l * 0.6, w * 0.9, 0.024], [-l, 0.004, 0.002]].map(q => { const b = z - 0.02 * (x + q[0] > x ? q[0] / l : 0); return [[x + q[0], q[1], b - 0.012], [x + q[0], q[1] * 0.62, b + q[2]], [x + q[0], -q[1] * 0.62, b + q[2]], [x + q[0], -q[1], b - 0.012]]; }), { c: (i, j) => (j === 1 && i === 1 ? '#b9e2ff' : j === 1 ? '#3c6288' : j === 3 ? '#132235' : '#1c3350'), k: 1, m: 0.1, glass: true }); }
  CAMPBODY.memo.set(S, B); return B;
}
const l3dHexMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(String(a).substr(i, 2), 16) * (1 - t) + parseInt(String(b).substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join(''); // PURE
function campBodyFlatMesh(kind, side) { // a flat-cut ship: her outline is the wings, with a thickness; the facet inside it is the roof of a cabin; a keel below; tail fins
  const T = CAMPBODY.flat[kind], K = typeof SLOOK === 'object' && SLOOK.K[kind]; if (!T || !K) return null;
  const key = kind + '|' + side; let B = CAMPBODY.memo.get(key); if (B) return B;
  const pts = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; }, out = pts(slookPolygon(kind, 1, 3)), roof = pts(slookFacetPolygon(kind, 1, 2)), col = slookColor(side), fac = slookFacet(side, false), bel = l3dHexMix(col, SLOOK.C.dark, CAMPBODY.belly), h = T.t / 2;
  const xs = roof.map(q => q[0]), cx = (Math.max(...xs) + Math.min(...xs)) / 2, foot = (k, l) => roof.map(q => [cx + (q[0] - cx) * k, q[1] * l]), th = x => h * (x > 0 ? 1 - 1.1 * x : 1);
  B = { P: [], F: [], D: [], flat: true, z0: 0, nozzles: [], rim: SLOOK.rim.k };
  campBodyLoft(B, [out.map(q => [q[0], q[1], th(q[0])]), out.map(q => [q[0], q[1], -th(q[0])])], { k: 0, c: l3dHexMix(col, SLOOK.C.dark, 0.1), c0: col, c1: bel });
  campBodyLoft(B, [foot(T.k[0], T.k[1]).map(q => [q[0], q[1], th(q[0])]), roof.map(q => [q[0], q[1], T.up])], { k: 1, c: col, c1: fac, inner: 1 });
  campBodyLoft(B, [foot(T.k[0], T.k[1]).map(q => [q[0], q[1], -th(q[0])]), foot(0.9, 0.8).map(q => [q[0], q[1], -T.dn])], { k: -1, c: bel, c1: fac, inner: 1 });
  T.fins.forEach(f => [1, -1].forEach(s => campBodyFin(B, f[0], f[1], f[2] * s, 0, f[3], f[4], { c: l3dHexMix(col, SLOOK.C.dark, 0.12) })));
  CAMPBODY.memo.set(key, B); return B;
}
function campBodyExtent(B, M) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of B.P) { const x = p[0] * M[0] + p[1] * M[3] + p[2] * M[6], y = p[0] * M[1] + p[1] * M[4] + p[2] * M[7]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1 }; }

// ---- the painter ----
const campBodyShade = (c, d) => (d >= 0 ? l3dMix(c, '#ffffff', Math.min(0.6, d)) : l3dMix(c, '#000000', Math.min(0.7, -d)));
function campBodyPaint(ctx, B, M, o) {
  const E = (B.S && B.S.rgb) || L3DP.blue, L = o.L, N = B.P.length, X = new Array(N), Y = new Array(N), Z = new Array(N), up = M[8] >= 0 ? 1 : -1, li = CAMPBODY.light, a = -(o.rot || 0), lx = li[0] * Math.cos(a) - li[1] * Math.sin(a), ly = li[0] * Math.sin(a) + li[1] * Math.cos(a), tilt = Math.min(1, (1 - Math.abs(M[8])) * 5);
  for (let i = 0; i < N; i++) { const p = B.P[i]; X[i] = p[0] * M[0] + p[1] * M[3] + p[2] * M[6]; Y[i] = p[0] * M[1] + p[1] * M[4] + p[2] * M[7]; Z[i] = p[0] * M[2] + p[1] * M[5] + p[2] * M[8]; }
  const seen = []; for (const f of B.F) { f.s = f.n[0] * M[2] + f.n[1] * M[5] + f.n[2] * M[8] > 1e-4; if (f.s) { let z = 0; for (const i of f.v) z += Z[i]; f.z = f.k * up * 10 + z / f.v.length; seen.push(f); } }
  seen.sort((p, q) => p.z - q.z);
  const path = f => { const v = f.v; ctx.moveTo(X[v[0]], Y[v[0]]); for (let i = 1; i < v.length; i++) ctx.lineTo(X[v[i]], Y[v[i]]); ctx.closePath(); };
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.sh) { const s = o.sh; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,' + s.alpha + ')'; ctx.shadowBlur = s.blur; ctx.shadowOffsetX = 20000 + s.x; ctx.shadowOffsetY = s.y; ctx.translate(-20000, 0); ctx.scale(L, L); ctx.fillStyle = '#000'; ctx.beginPath(); seen.forEach(path); ctx.fill(); ctx.restore(); if (o.shadowOnly) { ctx.restore(); return; } }
  ctx.scale(L, L); ctx.lineJoin = 'round'; const thin = 0.5 / L, rim = B.flat ? Math.max(B.rim, 1 / L) : Math.max(0.006, 0.9 / L); let marks = B.D.length > 0;
  const paintMarks = () => { marks = false; B.D.forEach(d => { if (d.up * up < 0) return; const n = d.up * (lx * M[6] + ly * M[7] + li[2] * M[8]); ctx.beginPath(); d.p.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] * M[0] + p[1] * M[3] + p[2] * M[6], p[0] * M[1] + p[1] * M[4] + p[2] * M[7])); ctx.closePath(); ctx.fillStyle = campBodyShade(d.c, (n - 0.8) * 0.6); ctx.fill(); }); };
  for (const f of seen) {
    if (marks && f.k * up > 0) paintMarks(); // (the patches lie on the wings: over them, and under what stands on them)
    let d; if (B.flat) { const nz = f.n[0] * M[2] + f.n[1] * M[5] + f.n[2] * M[8]; d = -(1 - nz) * 0.3 * tilt; } // flat-cut: no light of its own when level, so she is the picture she was; turned, each side is darker the farther it faces away
    else { const n = (f.n[0] * M[0] + f.n[1] * M[3] + f.n[2] * M[6]) * lx + (f.n[0] * M[1] + f.n[1] * M[4] + f.n[2] * M[7]) * ly + (f.n[0] * M[2] + f.n[1] * M[5] + f.n[2] * M[8]) * li[2]; d = (n > 0.55 ? (n - 0.55) * 1.0 : (n - 0.55) * 0.62) + f.m; }
    const col = campBodyShade(f.c, d); ctx.beginPath(); path(f); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = thin; ctx.stroke(); // (the hair line closes the seam to the next face)
    ctx.beginPath(); let any = false; for (const e of f.e) if (!e[2] || !e[2].s) { ctx.moveTo(X[e[0]], Y[e[0]]); ctx.lineTo(X[e[1]], Y[e[1]]); any = true; }
    if (any) { ctx.globalAlpha = B.flat && f.k ? 0.3 * tilt : 1; ctx.strokeStyle = CAMPBODY.edge; ctx.lineWidth = rim; ctx.stroke(); ctx.globalAlpha = 1; }
  }
  if (marks) paintMarks();
  if (B.top && typeof fighters4Top === 'function') fighters4Top(ctx, B, M, o); // round 4: the stripes, panel lines and soot painted on top of her (src/fighters4.js)
  if (M[2] < -0.02) B.nozzles.forEach(q => { // her engines, when her tail is toward the camera
    const r = q[3], th = o.thrust || 0; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI, y = q[1] + Math.cos(a) * r, z = q[2] + Math.sin(a) * r * 1.3; ctx[i ? 'lineTo' : 'moveTo'](q[0] * M[0] + y * M[3] + z * M[6], q[0] * M[1] + y * M[4] + z * M[7]); } ctx.closePath(); ctx.fillStyle = 'rgba(' + E.n + ',' + (0.45 + 0.5 * th) + ')'; ctx.fill();
  });
  ctx.restore();
}
function campBodyFlames(ctx, B, M, o) { // the exhaust, out of each nozzle and away from her nose: as long as it is seen from here (short when she stands on her tail)
  // (o.fl: the flame that answers the stick, src/campflame.js, for the fighter he flies, as in src/look3dpaint.js: its own length, width and flicker, a halo and a white core on the boost, a puff where it went out; null: the flame of before, to the number)
  const E = (B.S && B.S.rgb) || L3DP.blue, L = o.L, th = o.thrust || 0, t = o.t || 0, n = Math.hypot(M[0], M[1]), fx = n > 1e-3 ? -M[0] / n : -1, fy = n > 1e-3 ? -M[1] / n : 0, k = Math.max(0.2, n);
  const F = o.fl || null, tv = F ? (F.on ? Math.min(1, F.l3) : 0) : th, gk = F ? Math.min(1, F.l3 / 0.2) : 1;
  B.nozzles.forEach((q, i) => {
    const ex = o.x + (q[0] * M[0] + q[1] * M[3] + q[2] * M[6]) * L, ey = o.y + (q[0] * M[1] + q[1] * M[4] + q[2] * M[7]) * L, r = q[3] * 1.3 * L, rw = F ? r * F.wid : r, fl = F ? campFlameFlick(t, i, F.flick) / (1 + F.flick) : 0.85 + 0.15 * Math.sin(t / 37 + i * 4 - 2 + q[0] * 9), len = (F ? 0.85 * F.l3 : 0.1 + 0.75 * th) * L * fl * k, at = (d, s) => [ex + fx * d - fy * s, ey + fy * d + fx * s];
    if (tv > 0.05) for (let j = 0; j < 9; j++) { const a = j / 9, b = (j + 1) / 9; ctx.beginPath(); ctx.moveTo(...at(len * 1.6 * a, 0)); ctx.lineTo(...at(len * 1.6 * b, 0)); ctx.strokeStyle = 'rgba(' + E.a + ',' + (0.3 * tv * (1 - a)) + ')'; ctx.lineWidth = rw * 1.5 * (1 - a * 0.7); ctx.lineCap = 'round'; ctx.stroke(); }
    if (!F || F.on) {
      if (F && F.glow > 0) { const hw = rw * F.haloW; ctx.fillStyle = 'rgba(' + E.b + ',' + (F.haloA * F.glow) + ')'; ctx.beginPath(); ctx.moveTo(...at(0, -hw)); ctx.quadraticCurveTo(...at(len * 0.55, -hw * 0.8), ...at(len * F.haloL, 0)); ctx.quadraticCurveTo(...at(len * 0.55, hw * 0.8), ...at(0, hw)); ctx.fill(); }
      const g = ctx.createLinearGradient(ex, ey, ...at(len, 0)); g.addColorStop(0, 'rgba(255,255,255,' + (0.5 + 0.5 * tv) + ')'); g.addColorStop(0.25, 'rgba(' + E.a + ',' + (0.45 + 0.4 * tv) + ')'); g.addColorStop(1, 'rgba(' + E.a + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...at(0, -rw * 0.9)); ctx.quadraticCurveTo(...at(len * 0.5, -rw * 0.7), ...at(len, 0)); ctx.quadraticCurveTo(...at(len * 0.5, rw * 0.7), ...at(0, rw * 0.9)); ctx.fill();
      if (F && F.hot > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * F.hot) + ')'; ctx.beginPath(); ctx.moveTo(...at(0, -rw * 0.4)); ctx.quadraticCurveTo(...at(len * 0.3, -rw * 0.3), ...at(len * 0.6, 0)); ctx.quadraticCurveTo(...at(len * 0.3, rw * 0.3), ...at(0, rw * 0.4)); ctx.fill(); }
    }
    const R = r * (2.2 + 2 * tv), gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, R); gg.addColorStop(0, 'rgba(' + E.b + ',' + ((0.25 + 0.4 * tv) * gk) + ')'); gg.addColorStop(1, 'rgba(' + E.a + ',0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ex, ey, R, 0, 7); ctx.fill();
    if (F && F.puffA > 0) { const pp = at(F.puffBack * L * k, 0); ctx.fillStyle = 'rgba(' + E.n + ',' + F.puffA + ')'; ctx.beginPath(); ctx.arc(pp[0], pp[1], Math.max(0.5, F.puffR * L), 0, 7); ctx.fill(); }
  });
}
function campBodyFrame(ctx, S, z, st, o) { // st.m: her attitude on the screen (src/aceflightlook.js); none (the ship he flies by hand, one landing): her own bank, as before
  if (!campBodyOn()) return false; const B = campBodyMesh(S); if (!B) return false;
  const M = st.m ? campBodyTurn(st.m, -(o.head || 0)) : campBodyFrom(0, 0, st.roll || 0), q = { x: z.px, y: z.py, L: z.L, rot: o.head || 0, thrust: st.thrust === undefined ? L3D.idle : st.thrust, t: o.t || 0, fl: o.fl || null };
  ctx.clearRect(0, 0, z.w, z.h); campBodyPaint(ctx, B, M, Object.assign({ sh: o.sh || L3DP.zero, shadowOnly: true }, q));
  if (M[2] >= 0) campBodyFlames(ctx, B, M, q); campBodyPaint(ctx, B, M, q); if (M[2] < 0) campBodyFlames(ctx, B, M, q); return true; // (nose down, her flames are nearer than she is)
}

// ---- the flat-cut ships: one picture a side, kept ----
function campBodySprite(scene, u, sp, M, b) { // b: the scale of her level picture now; true when the sprite wears a picture of her from this side
  if (!campBodyOn() || !sp._sl || !scene.textures || typeof scene.textures.createCanvas !== 'function') return false;
  const side = String(sp._sl).split('-')[2], m = campBodyFlatMesh(u.kind, side); if (!m) return false;
  const Q = campBodyAngles(M), D = Math.PI / 180, K = CAMPBODY, fl = Q.r < 0, ri = Math.round(Math.abs(Q.r) / D / K.roll), pi = Math.round(Q.p / D / K.pitch), key = 'acebody-' + u.kind + '-' + side + '-' + ri + '-' + pi; // (port and starboard are one picture, turned over)
  const L = Math.round(slookBakeL(u.kind) * K.bake), w = Math.ceil(L * K.room); let x = K.size[key];
  if (!x || !scene.textures.exists(key)) { const c = scene.textures.createCanvas(key, w, w); if (!c) return false; const A = campBodyFrom(0, pi * K.pitch * D, ri * K.roll * D); campBodyPaint(c.getContext(), m, A, { x: w / 2, y: w / 2, L }); c.refresh(); const e = campBodyExtent(m, A); x = K.size[key] = { w: e.x1 - e.x0, h: e.y1 - e.y0 }; }
  const e = campBodyExtent(m, campBodyFrom(0, Q.p, Math.abs(Q.r))), s = b * slookBakeL(u.kind) / L;
  if (sp.texture.key === sp._sl) sp._aceW = sp.width; if (sp.texture.key !== key) sp.setTexture(key); sp._aceV = key; /* (_aceW: her level picture's width: campAceLeast, src/aceflightlook.js) */ sp.setRotation(Q.h); sp.setScale(s * (e.x1 - e.x0) / x.w, (fl ? -1 : 1) * s * (e.y1 - e.y0) / x.h); return true;
}
function campBodyBack(sp) { if (sp._aceV) { if (sp.texture && sp.texture.key === sp._aceV && sp._sl) sp.setTexture(sp._sl); sp._aceV = ''; } } // the level picture again
