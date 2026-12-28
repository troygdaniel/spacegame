// ---------- A NEBULA YOU FLY THROUGH: the rules (Troy, 28 Dec 2026: mock 11 of the look page; the picture is src/nebdepthdraw.js) ----------
// The cinematic backdrop's cloud (src/cinebg.js) is one far layer. This adds depth to it: two nearer banks of DARK gas behind the ships that slide past at their own speeds, and in
// front of the ships thin veils of fog and one more faint bank, so the cloud is something the fleet flies through. Troy's note on this mock: it must stay DARK and subtle (he
// turned a lighter version down) and there are NO sun rays. So every layer is the wisps' picture darkened once to under half, laid in the plain blend at a low strength: it can only
// deepen what is behind it, never wash a ship out.
// LOOKS ONLY. Only the camera is read. Pure: no Phaser, no page (tests/feat-nebdepth.mjs calls these).
// Switch: the feature `nebdepth` (src/feat_nebdepth.js), a row under `cinebg`; ?nebdepth=0 is the backdrop as it was.
//   nebDepthOn()                      the switch (the feature and the masters over it)
//   nebDepthCloudPixels(N)            PURE: the near gas as N * N * 4 bytes: the backdrop's wisps of its own seed, each colour taken down to NEBDEPTH.cloud.dim of itself (it repeats, as the wisps do)
//   nebDepthTile(w, h)                PURE: a bank's tile on the screen, px, for a view w by h
//   nebDepthFog()                     PURE: the veils: [{ x, y, r, c (which colour) }] on their tile
//   nebDepthFogA(f, t)                PURE: a veil's strength at t s: it breathes a little, slowly
//   nebDepthSlide(o, d, par, k)       PURE: a layer's offset after the view moved d world px: par of the move, k screen px a world px, wrapped
const NEBDEPTH = {
  cloud: { key: 'nebdepth-cloud', n: 256, seed: 77, dim: [0.42, 0.5, 0.52] },   // the near gas: the wisps' painter at this size and seed, darkened once (no blend modes)
  span: 1.16,                                 // a bank's tile as a share of the longer side of the view (the mock's 1300 px on its 1120 px view)
  // the banks, back to front. par: the share of the view's move a bank takes; a: its strength; off: where its tile starts (px); front: drawn over the ships (else behind the world, over the stars)
  banks: [
    { par: 0.25, a: 0.32, off: [0, 300], depth: -7.6, front: false },
    { par: 0.5, a: 0.26, off: [600, 180], depth: -7.3, front: false },
    { par: 1.6, a: 0.14, off: [300, 760], depth: 8.3, front: true }
  ],
  // the veils of fog over the ships: soft flat patches in two dark colours (two teal to one brown), sliding at `par`
  fog: { n: 43, par: 1.5, tile: [3400, 1500], r: [120, 200], flat: 0.6, a: 0.07, wave: 0.03, rate: 0.5, colors: [[26, 62, 70], [70, 46, 36]], every: 3, depth: 8.2, key: 'nebdepth-fog-' }
};
function nebDepthOn() { return typeof campFeatureOn === 'function' && campFeatureOn('nebdepth'); }
function nebDepthCloudPixels(N) {
  const K = NEBDEPTH.cloud, n = N > 0 ? N : K.n, px = cineBgNebulaPixels(n, K.seed, true);
  for (let i = 0; i < px.length; i += 4) { px[i] *= K.dim[0]; px[i + 1] *= K.dim[1]; px[i + 2] *= K.dim[2]; }
  return px;
}
function nebDepthTile(w, h) { return Math.ceil(Math.max(w, h) * NEBDEPTH.span); }
function nebDepthHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function nebDepthFog() { const F = NEBDEPTH.fog, h = nebDepthHash, out = []; for (let i = 0; i < F.n; i++) out.push({ x: h(i * 3.3 + 70) * F.tile[0], y: h(i * 5.1 + 71) * F.tile[1], r: F.r[0] + h(i * 7.7) * F.r[1], c: i % F.every ? 0 : 1 }); return out; }
function nebDepthFogA(f, t) { const F = NEBDEPTH.fog; return F.a + F.wave * Math.sin(t * F.rate + f.r); }
function nebDepthSlide(o, d, par, k) { const v = o + d * par * k; return ((v % 65536) + 65536) % 65536; }
