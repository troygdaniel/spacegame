// ---------- SATURN, CLOSE AND HUGE: the rules (Troy, 28 Dec 2026: mock 18 of the look page; the picture is src/saturnskydraw.js) ----------
// Mission 3 of the story flies through Saturn's rings (src/m3story.js), and Saturn was a small disc off to one side. Now SATURN FILLS THE SKY: a huge banded world low in the
// view, its rings behind it and in front of it, the rings' shadow lying across its face, a moon going by above; and real chunks of ring ice tumble past, some behind the ships
// and some, darker, in front of them, low in the view where the ring plane is, never over the flown ship.
// LOOKS ONLY. Only the camera, the mission clock and the station's place are read. The ice the rules hide him behind, and every piece of src/m3storydraw.js and
// src/icedust*.js, are untouched; a chunk here cannot be hit and hides nobody. Pure: no Phaser, no page (tests/feat-saturnsky.mjs calls these).
// Switch: the feature `saturnsky` (src/feat_saturnsky.js), a row under `cinebg`; ?saturnsky=0 is Saturn as it was.
//   saturnSkyOn()                     the switch (the feature and the masters over it)
//   saturnSkyOf(C, out)               PURE: the point of the battle's world the sky is hung from, [x, y] (the middle of the road through the rings), or null (not Mission 3)
//   saturnSkyAt(ax, ay, mx, my, z, u, t, out)   PURE: the big Saturn for a view whose middle is (mx, my) at zoom z: [dx, dy, r] px from the view's middle
//   saturnSkyMoon(t, out)             PURE: the moon at t s: [x, y] mock px from the view's middle (it crosses from the right to the left, then comes round again)
//   saturnSkyIce()                    PURE: the chunks: [{ u, v, s, rot, spin, par, front, shape }]
//   saturnSkyIceAt(b, fx, out)        PURE: where a chunk is, mock px from the view's middle, when the view has slid fx mock px along the ring
//   saturnSkyLane(b, y)               PURE: a chunk's height under the view's middle (mock px), kept clear of the flown ship when it is one of those in front
//   saturnSkyTurn(rot)                PURE: which of a chunk's painted turns that is
const SATURNSKY = {
  world: { kind: 'gas', seed: 4, r: 150, R: 300, pad: 1.1 },             // the big Saturn's picture: the backdrop's own world painter (bands), at this radius in its canvas; the rings are this file's
  sky: { at: [246, 308], r: 520, par: 0.03, anchor: [-6000, 0], sway: 20, swayRate: 0.04, tilt: -0.2, depth: -7.9 },   // mock px from the view's middle when the view is at the anchor (px from the station); its radius; its share of the view's move
  ring: { flat: 0.2, reach: 2.3, px: 0.5, far: -7.92, near: -7.88,       // the rings: an ellipse this flat, out to this many radii; painted at px px a mock px; the far half under the planet, the near half over it
    bands: [[1.25, 1.55, [200, 180, 140], 0.55], [1.6, 2.05, [226, 204, 166], 0.7], [2.1, 2.3, [170, 160, 140], 0.4]],   // from, to (radii), colour, strength
    gaps: { n: 14, from: 1.27, step: 0.075, w: 3, ink: 'rgba(20,16,12,0.25)' } },
  shadow: { ink: 'rgba(4,6,10,0.45)', y: -0.33, h: 0.12, half: 1.2, px: 0.25, depth: -7.89 },   // the rings' shadow on the planet: a dark band, inside the disc only
  moon: { world: { kind: 'ice', seed: 9, r: 60 }, id: 'titan', r: 34, y: -168, from: 680, span: 1420, speed: 22, halo: { r: 44, color: [230, 190, 120], a: 0.12 }, depth: -7.86 },
  ice: { n: 160, loop: 2600, lead: 760, s: [2, 26], pow: 3, spin: 0.8, par: [1.2, 1.4], split: 1.9, shapes: 8, turns: 16, bake: 26,
    pal: [[8, 14, 22], [30, 46, 60], [80, 104, 120], [150, 176, 190], [210, 228, 236], [246, 250, 252]],
    back: { y: 179, spread: 120, slope: 0.12, k: 0.6, a: 1, tint: 0xffffff, depth: 1.3 },      // behind the ships: slower, in the ice's own tones
    front: { y: 202, spread: 160, slope: 0.14, k: 1, a: 0.9, tint: 0x8c8c8c, depth: 8.4, lane: 70 } }    // in front of them: faster, lower, at 0.55 of the tones; lane: never nearer under the view's middle than this (and its own size), mock px
};
function saturnSkyOn() { return typeof campFeatureOn === 'function' && campFeatureOn('saturnsky'); }
function saturnSkyOf(C, out) { const M = C && C.m1, T = M && M.m3 === true ? M.T : null; if (!T || !isFinite(T.x) || !isFinite(T.y)) return null; const A = SATURNSKY.sky.anchor; out = out || [0, 0]; out[0] = T.x + A[0]; out[1] = T.y + A[1]; return out; }
const SATURNSKY_P = { x: 0, y: 0 };
function saturnSkyAt(ax, ay, mx, my, z, u, t, out) {
  const K = SATURNSKY.sky, p = SATURNSKY_P; p.x = ax; p.y = ay; out = placeKitSkyAt(K.at, K.par, p, mx, my, z, u, out || [0, 0, 0]);
  out[0] -= K.sway * u * Math.sin((+t || 0) * K.swayRate); out[2] = K.r * u; return out;
}
function saturnSkyMoon(t, out) { const M = SATURNSKY.moon, w = (+t || 0) * M.speed; out = out || [0, 0]; out[0] = M.from - (((w % M.span) + M.span) % M.span); out[1] = M.y; return out; }
function saturnSkyIce() {
  const I = SATURNSKY.ice, h = placeKitHash, out = [];
  for (let i = 0; i < I.n; i++) { const par = I.par[0] + h(i * 6.6) * I.par[1]; out.push({ u: h(i * 1.9 + 300), v: h(i * 2.7 + 301) - 0.5, s: I.s[0] + Math.pow(h(i * 3.1 + 302), I.pow) * I.s[1], rot: h(i * 4.4) * Math.PI * 2, spin: (h(i * 5.5) - 0.5) * I.spin, par, front: par > I.split, shape: i % I.shapes }); }
  return out;
}
function saturnSkyIceAt(b, fx, out) {
  const I = SATURNSKY.ice, B = b.front ? I.front : I.back, w = b.u * I.loop - fx * b.par * B.k, x = (((w % I.loop) + I.loop) % I.loop) - I.lead;
  out = out || [0, 0]; out[0] = x; out[1] = B.y + b.v * B.spread + x * B.slope; return out;
}
function saturnSkyTurn(rot) { const n = SATURNSKY.ice.turns, T = Math.PI * 2; return ((Math.round((((+rot || 0) % T) + T) % T / T * n) % n) + n) % n; }
function saturnSkyLane(b, y) { if (!b.front) return y; const least = SATURNSKY.ice.front.lane + b.s; return y < least ? least : y; }
