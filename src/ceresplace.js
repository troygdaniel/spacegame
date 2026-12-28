// ---------- CERES AS A PLACE: the rules (Troy, 28 Dec 2026: mock 9 of the look page; the picture is src/ceresplacedraw.js) ----------
// Ceres was a small disc with a station beside it. Near it now: Ceres FILLS THE SKY (a large lit world on the sky's camera, sliding slowly: it is far), with the small amber
// lights of the claims on it (brightest on its night side), bright salt flats that shimmer, and dust rising from three workings; the Occator Works is a painted mining outpost
// that turns, its ring turning by itself, a dock light on each arm (src/outpostart.js); four ore haulers come and go between the outpost and the ground; and a few big dark
// soft rocks slide past in front of the fight (the painted rocks' own near rocks, src/touchrocksdraw.js), never over the middle of the view.
// LOOKS ONLY. Only the camera, the mission clock and the place are read. Ceres is where it was for every rule; docking is measured from the place as before. Pure: no Phaser.
// Switch: the feature `ceresplace` (src/feat_ceresplace.js), a row under `cinebg`; ?ceresplace=0 is Ceres as it was.
//   ceresPlaceOn()                       the switch (the feature and the masters over it)
//   ceresPlaceOf(C)                      PURE: the place Ceres of the battle's level, or null
//   ceresPlaceHome(C)                    PURE: does this mission start at, go to or dock at Ceres (the big Ceres is then painted as the battle begins, not in the middle of a fight)
//   ceresPlaceSky(p, mx, my, z, u, t, out)   PURE: the big Ceres for a view whose middle is (mx, my) at zoom z: [dx, dy, r] px from the view's middle (u: px a mock px, t: s)
//   ceresPlaceLights()                   PURE: the lights on the disc: [{ x, y (shares of the radius), ph, salt, night }]
//   ceresPlaceLightA(l, t)               PURE: a light's strength at t s
//   ceresPlacePuff(i, k, t, out)         PURE: the k-th puff of the i-th working: [x, y (shares of the radius, the drift apart), q (0 new to 1 gone), r (mock px), a]
//   ceresPlaceHaul(i, t, ax, ay, bx, by, out)   PURE: the i-th hauler between the outpost (ax, ay) and its landing (bx, by): [x, y, rot, k (its size: smaller near the ground)]
//   ceresPlaceLanding(i, out)            PURE: the i-th hauler's landing on the disc: [x, y] mock px from Ceres' middle
//   ceresPlaceNear()                     PURE: the near rocks on their tile: [{ x, y, r, rot, spin, seed }]
//   ceresPlaceNearAt(v, c, tile)         PURE: where a near rock is drawn in the world for a view whose middle is at c
//   ceresPlaceNearA(d, r, z)             PURE: a near rock's strength d px (of the world) from the view's middle: gone before it could lie over the flown ship
const CERESPLACE = {
  world: { kind: 'rock', seed: 7, r: 300, R: 300, pad: 1.04 },           // the big Ceres' picture: the backdrop's own world painter (src/cinebgart.js), at this radius in its canvas
  sky: { at: [403, 67], r: 330, par: 0.22, sway: 24, swayRate: 0.05, depth: -7.9 },   // mock px from the view's middle when the view is on Ceres; its radius; the share of the view's move it takes; a slow drift
  lights: { n: 70, salt: 9, reach: 0.96, depth: -7.89,
    claim: { r: 2.4, color: [255, 190, 100], night: 0.9, day: 0.35, edge: 0.1, rate: 2 },      // a claim's lamp: amber, strong on the night side
    flat: { rx: 7, ry: 4, color: [255, 252, 240], a: 0.5, wave: 0.3, rate: 1 } },              // a salt flat: every ninth, white, wide, shimmering
  plumes: { sites: 3, from: 2.5, step: 0.35, at: 0.7, puffs: 4, rate: 0.25, lag: 0.1, drift: [-30, -26], r: [6, 22], a: 0.25, color: [190, 176, 150], depth: -7.88 },
  outpost: { s: 0.58, tint: 0xbcbcbc, spin: 0.05, depth: 2, cull: 260 },  // half the mock's size (about 250 px across at the zoom of 1.2: it dwarfed the flown ship at 1.15), dimmed a little so it reads as scenery; rad/s; the station's own depth; px past the view it is still drawn
  haul: { n: 4, kind: 'miner', L: 30, rate: 0.07, bulge: 50, to: [-0.62, -0.42], step: [26, 30], far: 0.6, thr: 0.7, color: [255, 192, 112], tail: 46, depth: -7.8, a: 0.95 },
  near: { n: 4, tile: [3200, 1600], r: [60, 60], par: 1.6, spin: 0.3, lane: 140, fade: 110, depth: 8.6, zoom: [0.45, 0.65], reach: [2600, 4200] }
};
function ceresPlaceOn() { return typeof campFeatureOn === 'function' && campFeatureOn('ceresplace'); }
function ceresPlaceOf(C) { const pl = C && typeof campPlaces === 'function' ? campPlaces(C.level) : null, p = pl ? pl.ceres : null; return p && isFinite(p.x) && isFinite(p.y) ? p : null; }
function ceresPlaceHome(C) { const L = C && C.L; return !!L && (L.place === 'ceres' || L.dock === 'ceres' || L.start === 'ceres'); }
function ceresPlaceSky(p, mx, my, z, u, t, out) {
  const K = CERESPLACE.sky; out = placeKitSkyAt(K.at, K.par, p, mx, my, z, u, out || [0, 0, 0]);
  out[0] -= K.sway * u * Math.sin((+t || 0) * K.swayRate); out[2] = K.r * u; return out;
}
function ceresPlaceLights() {
  const K = CERESPLACE.lights, h = placeKitHash, L = typeof CINE_LOOK === 'object' && CINE_LOOK ? CINE_LOOK.sun : [-0.75, -0.66], out = [];
  for (let i = 0; i < K.n; i++) { const a = h(i * 3.7) * Math.PI * 2, d = Math.sqrt(h(i * 5.9)) * K.reach, x = Math.cos(a) * d, y = Math.sin(a) * d; out.push({ x, y, ph: h(i * 7.1) * 9, salt: i % K.salt === 0, night: x * L[0] + y * L[1] < K.claim.edge }); }
  return out;
}
function ceresPlaceLightA(l, t) { const K = CERESPLACE.lights; return l.salt ? K.flat.a + K.flat.wave * Math.sin(t * K.flat.rate + l.ph) : (l.night ? K.claim.night : K.claim.day) * (0.5 + 0.5 * Math.sin(t * K.claim.rate + l.ph)); }
function ceresPlacePuff(i, k, t, out) {
  const K = CERESPLACE.plumes, a = K.from + i * K.step, q = (((t * K.rate + k / K.puffs + i * K.lag) % 1) + 1) % 1; out = out || [0, 0, 0, 0, 0];
  out[0] = Math.cos(a) * K.at; out[1] = Math.sin(a) * K.at; out[2] = q; out[3] = K.r[0] + q * K.r[1]; out[4] = K.a * (1 - q); return out;
}
function ceresPlaceLanding(i, out) { const K = CERESPLACE.haul, R = CERESPLACE.sky.r; out = out || [0, 0]; out[0] = K.to[0] * R + i * K.step[0]; out[1] = K.to[1] * R + i * K.step[1]; return out; }
function ceresPlaceHaul(i, t, ax, ay, bx, by, out) { // odd ones fly up to the outpost, even ones down to the ground; each bows out to one side on the way
  const K = CERESPLACE.haul, q = (((t * K.rate + i / K.n) % 1) + 1) % 1, up = i % 2 ? q : 1 - q; out = out || [0, 0, 0, 1];
  out[0] = bx + (ax - bx) * up + Math.sin(up * Math.PI) * K.bulge; out[1] = by + (ay - by) * up; out[2] = Math.atan2(ay - by, ax - bx) + (i % 2 ? 0 : Math.PI); out[3] = K.far + (1 - K.far) * up; return out;
}
function ceresPlaceNear() {
  const K = CERESPLACE.near, h = placeKitHash, out = [];
  for (let i = 0; i < K.n; i++) out.push({ x: (i + h(900 + i * 3.1) * 0.7) * K.tile[0] / K.n, y: h(900 + i * 7.7) * K.tile[1], r: K.r[0] + h(900 + i * 5.3) * K.r[1], rot: h(900 + i) * Math.PI * 2, spin: (h(900 + i * 9.1) - 0.5) * K.spin, seed: i * 17 + 907 });
  return out;
}
function ceresPlaceNearAt(v, c, tile) { const w = v - c * CERESPLACE.near.par; return c + (((w % tile) + tile) % tile) - tile / 2; }
function ceresPlaceNearA(d, r, z) { const K = CERESPLACE.near, clear = r + K.lane / (z > 0 ? z : 1); return placeKitStep(clear, clear + K.fade, d); }
