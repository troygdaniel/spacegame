// ---------- A LANDMARK, AN OLD WRECK IN THE BELT: the rules (Troy, 28 Dec 2026: mock 14 of the look page; the picture is src/oldwreckdraw.js) ----------
// A broken warship drifts in the belt between Ceres and Vesta, in two halves that open and close a little, with torn cables between them, sparks in the break and loose
// plates turning in the sun round it: a place you remember, and can steer by. It is the cruiser's own painted hull (src/paintships_fleet.js), badly hurt, cut in two along a
// ragged line and turned to an old burnt grey.
// TROY'S NOTE ON THIS MOCK: no blend mode or overlay that tints the space round the thing (an earlier version showed a grey box from a saturation blend). So the grey is worked
// out ONCE, pixel by pixel, and only where the hull's picture has paint (oldWreckBurn leaves every clear pixel exactly as it was); nothing is laid over the wreck afterwards.
// LOOKS ONLY: scenery under the ships. Nothing can hit it or hide behind it, no rule reads it, it is on no map. Pure: no Phaser, no page.
// Switch: the feature `oldwreck` (src/feat_oldwreck.js), a row under `cinebg`; ?oldwreck=0 is the belt without it.
//   oldWreckOn()                    the switch (the feature and the masters over it)
//   oldWreckAt(C, out)              PURE: where it lies in the battle's world, [x, y], or null (a level with no Ceres and Vesta has none)
//   oldWreckCut(w)                  PURE: the ragged line the hull is broken along, top to foot of a picture w px high: [[x, y] ...] from the picture's middle
//   oldWreckBurn(d)                 PURE: turns the pixels of a picture (r, g, b, a bytes) to the old burnt grey, in place; a pixel with no paint is left alone; gives back how many it changed
//   oldWreckSep(t)                  PURE: how far apart the halves are at t s
//   oldWreckHalf(i, t, out)         PURE: the i-th half: [dx, dy, rot] from the wreck's middle
//   oldWreckCable(j, t, n, out)     PURE: the j-th cable as n + 1 points, [x, y, x, y ...] from the wreck's middle
//   oldWreckSparks(t, out)          PURE: the sparks lit now: out[i] = { x, y, r, a }; gives back how many
//   oldWreckBits()                  PURE: the loose plates: [{ a, d, s, w, sp }]
//   oldWreckBit(b, t, out)          PURE: a plate at t s: [dx, dy, rot, lit (0 dark to 1 full in the sun)]
//   oldWreckShade(k)                PURE: a plate's colour at that light, 0xRRGGBB
const OLDWRECK = {
  at: [1500, -600],                           // px from Ceres: in the belt toward Vesta, clear of the four rock fields of 1.2 and off the road of 1.1
  hull: { kind: 'carrier', L: 520, head: 0.35, dmg: 3 },   // the cruiser's painted hull at this length, lit for this heading, at its worst damage
  cut: { x: 30, jag: 40, n: 10 },             // the break: a line down the picture, this far aft of its middle, each of its points this far either way
  burn: { keep: 0.2, k: [0.62, 0.58, 0.55], plus: [6, 3, 0] },   // the grey: a fifth of the paint's own colour kept, then each channel taken down, a little warm
  sep: { base: 26, wave: 6, rate: 0.3, along: 0.9, across: 0.3 },
  rot: { base: 0.35, half: [0.06, -0.08], sway: 0.02, rate: 0.2 },
  cable: { n: 4, ink: 0x1e1a18, a: 0.9, w: 1.5, from: [-30, -30], to: [26, -26], step: 18, sag: [10, 14], sway: 6, pts: 8 },
  sparks: { n: 6, rate: 2.3, lag: 0.37, odds: 0.5, box: [40, 160], r: [2, 10], color: [255, 200, 120] },
  bits: { n: 18, d: [40, 160], flat: [1.4, 0.7], s: [4, 9], drift: 0.3, spin: 3, thin: 0.35, ramp: [[40, 44, 50], [110, 116, 124], [190, 194, 200]], ink: 'rgba(3,6,14,0.72)' },
  depth: { hull: 1.4, cable: 1.41, bits: 1.42, sparks: 1.43 },
  cull: 620                                   // px past the view's edge it is still drawn (its halves reach 360 px from its middle)
};
function oldWreckOn() { return typeof campFeatureOn === 'function' && campFeatureOn('oldwreck'); }
function oldWreckAt(C, out) {
  const pl = C && typeof campPlaces === 'function' ? campPlaces(C.level) : null, c = pl ? pl.ceres : null; if (!c || !pl.vesta || !isFinite(c.x) || !isFinite(c.y)) return null;
  out = out || [0, 0]; out[0] = c.x + OLDWRECK.at[0]; out[1] = c.y + OLDWRECK.at[1]; return out;
}
function oldWreckCut(w) { const K = OLDWRECK.cut, out = []; for (let j = 0; j <= K.n; j++) out.push([K.x + (placeKitHash(j * 3.1) - 0.5) * K.jag, -w / 2 + j * w / K.n]); return out; }
function oldWreckBurn(d) {
  const B = OLDWRECK.burn, own = B.keep, gr = 1 - B.keep; let n = 0;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    d[i] = (l * gr + d[i] * own) * B.k[0] + B.plus[0]; d[i + 1] = (l * gr + d[i + 1] * own) * B.k[1] + B.plus[1]; d[i + 2] = (l * gr + d[i + 2] * own) * B.k[2] + B.plus[2]; n++; }
  return n;
}
function oldWreckSep(t) { const S = OLDWRECK.sep; return S.base + S.wave * Math.sin(t * S.rate); }
function oldWreckHalf(i, t, out) { // the bow half (0) goes forward and up, the stern half (1) back and down; each sways a little
  const K = OLDWRECK, sep = oldWreckSep(t), sg = i ? -1 : 1; out = out || [0, 0, 0];
  out[0] = sg * sep * K.sep.along; out[1] = -sg * sep * K.sep.across; out[2] = K.rot.base + K.rot.half[i ? 1 : 0] + Math.sin(t * K.rot.rate + i) * K.rot.sway; return out;
}
function oldWreckCable(j, t, n, out) { // from the bow half's torn edge, sagging through the break, to the stern half's
  const K = OLDWRECK, Cb = K.cable, sep = oldWreckSep(t), x0 = sep * K.sep.along + Cb.from[0], y0 = -sep * K.sep.across + Cb.from[1] + j * Cb.step, x2 = -sep * K.sep.along + Cb.to[0], y2 = sep * K.sep.across + Cb.to[1] + j * Cb.step, x1 = 0, y1 = Cb.sag[0] + j * Cb.sag[1] + Math.sin(t + j) * Cb.sway;
  out = out || []; for (let i = 0; i <= n; i++) { const q = i / n, a = (1 - q) * (1 - q), b = 2 * q * (1 - q), c = q * q; out[i * 2] = a * x0 + b * x1 + c * x2; out[i * 2 + 1] = a * y0 + b * y1 + c * y2; }
  return out;
}
function oldWreckSparks(t, out) {
  const S = OLDWRECK.sparks, h = placeKitHash, beat = Math.floor(t * S.rate); let n = 0;
  for (let k = 0; k < S.n; k++) { const v = t * S.rate + k * S.lag, ph = v - Math.floor(v); if (!(h(Math.floor(v) * 7 + k) > S.odds)) continue;
    const o = out[n] || (out[n] = { x: 0, y: 0, r: 0, a: 0 }); o.x = (h(k * 9 + beat) - 0.5) * S.box[0]; o.y = (h(k * 13 + beat) - 0.5) * S.box[1]; o.r = S.r[1] * (1 - ph) + S.r[0]; o.a = 1 - ph; n++; }
  return n;
}
function oldWreckBits() { const B = OLDWRECK.bits, h = placeKitHash, out = []; for (let i = 0; i < B.n; i++) out.push({ a: h(i * 2.2) * Math.PI * 2, d: B.d[0] + h(i * 3.3) * B.d[1], s: B.s[0] + h(i * 4.4) * B.s[1], w: (h(i * 5.5) - 0.5) * B.drift, sp: (h(i * 6.6) - 0.5) * B.spin }); return out; }
function oldWreckBit(b, t, out) { const B = OLDWRECK.bits, a = b.a + b.w * t; out = out || [0, 0, 0, 0]; out[0] = Math.cos(a) * b.d * B.flat[0]; out[1] = Math.sin(a) * b.d * B.flat[1]; out[2] = b.sp * t; out[3] = 0.5 + 0.5 * Math.cos(b.sp * t * 2); return out; }
function oldWreckShade(k) { const R = OLDWRECK.bits.ramp, t = (k < 0 ? 0 : k > 1 ? 1 : k) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(t)), f = t - i, a = R[i], b = R[i + 1]; return (((a[0] + (b[0] - a[0]) * f) & 255) << 16) | (((a[1] + (b[1] - a[1]) * f) & 255) << 8) | ((a[2] + (b[2] - a[2]) * f) & 255); }
