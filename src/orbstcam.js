// ---------- THE OPENING'S CAMERA (card space-game-station-and-opening; Troy, 2 Dec 2026: "it needs to pan", "the zooming in is on the wrong window") ----------
// One path, about 8 seconds, no words: a WIDE SHOT of the whole station above the planet (the title is this picture, drifting a little), then the camera moves in and DRIFTS ALONG THE HULL, PAST THE DOCKING BAY the player will launch from (the lit
// slot, its guide lights), and PUSHES IN to the ready room's own window (the anchor readyWindow) until it fills the view: that window is the one the ready room looks out of. Pure, no Phaser: tests/orbst.mjs checks the path's ends against the anchors.
//   ORBCAM.dur            ms the path takes (the walk scene's glide)
//   orbStCamAt(p, t)      the camera at progress p (0..1), t ms of the wall clock for the idle drift: { pos, target, focal, roll }
//   orbStCamIdle(t)       the title's camera: the wide shot with its slow drift (the same as orbStCamAt(0, t))
const ORBCAM = {
  dur: 8000, focal: 820, drift: 16,
  keys: [ // [progress, camera position, look-at point]: station units (the carrier is 98 long), the anchors are in src/orbstmodel.js
    [0.00, [70, 190, 1400], [-60, -110, 0]],        // the wide shot: the whole station, the ring turning, the planet under it
    [0.20, [330, 150, 1020], [220, 5, 40]],      // coming round toward the bay end
    [0.42, [700, 70, 470], [330, 0, 105]],       // the bay in view, the lit slot, still far enough to see the block whole
    [0.58, [460, 30, 290], [260, 4, 105]],       // along the hull past the slot, its lights going by
    [0.78, [250, 18, 250], [70, 10, 105]],       // off the habitat block, the window ahead
    [1.00, [70, 10, 128], [70, 10, 105]]         // the window fills the view
  ]
};
function orbStSmooth(x) { return x * x * (3 - 2 * x); }
function orbStHermite(a, b, ma, mb, u, dt) { const u2 = u * u, u3 = u2 * u; return a * (2 * u3 - 3 * u2 + 1) + ma * dt * (u3 - 2 * u2 + u) + b * (-2 * u3 + 3 * u2) + mb * dt * (u3 - u2); }
function orbStSplineAt(keys, idx, p) { // a smooth curve through the keys' points (idx 1 is the position, 2 the look-at point); the speed is carried through each key
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)], dt = k2[0] - k1[0], u = dt > 0 ? Math.max(0, Math.min(1, (p - k1[0]) / dt)) : 0, out = [];
  for (let c = 0; c < 3; c++) { const m1 = (k2[idx][c] - k0[idx][c]) / Math.max(1e-6, k2[0] - k0[0]), m2 = (k3[idx][c] - k1[idx][c]) / Math.max(1e-6, k3[0] - k1[0]); out.push(orbStHermite(k1[idx][c], k2[idx][c], m1, m2, u, dt)); }
  return out;
}
function orbStCamAt(p, t) {
  p = Math.max(0, Math.min(1, p)); const e = 0.45 * p + 0.55 * orbStSmooth(p), pos = orbStSplineAt(ORBCAM.keys, 1, e), tg = orbStSplineAt(ORBCAM.keys, 2, e), d = (t || 0) / 1000, fade = 1 - Math.min(1, p * 5); // the idle drift fades out as the glide starts
  pos[0] += Math.sin(d / 5.1) * ORBCAM.drift * fade; pos[1] += Math.cos(d / 6.7) * ORBCAM.drift * 0.5 * fade; pos[2] += Math.sin(d / 8.3) * ORBCAM.drift * fade;
  return { pos, target: tg, focal: ORBCAM.focal, roll: Math.sin(d / 11) * 0.012 * fade };
}
function orbStCamIdle(t) { return orbStCamAt(0, t); }
