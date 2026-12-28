// ---------- THE PLACES' KIT: what the four painted places share (Troy's look mocks 9, 14, 18, 24; 28 Dec 2026) ----------
// Ceres as a place (src/ceresplace*.js), the old wreck (src/oldwreck*.js), Saturn close and huge (src/saturnsky*.js) and Earth and the Moon at the start (src/homesky*.js) are
// each a feature of its own with a switch of its own. This file is the few things they all need, so that none of them carries a second copy:
//   - THE SKY'S MEASURE. A world that "fills the sky" is a large picture on the sky's camera (src/camzoom.js: scroll factor 0, depth under 0; the same camera the Moon's limb of
//     src/m1look.js is on), under the ships, the shots and the HUD. Its sizes are the mock's px, of a view 560 px high: a mock px is the view's half height / 280 here. It slides
//     by a small share of the view's move (it is far away), and it goes as the view zooms out (a far view shows the true places, as src/m1look.js's limb does).
//   - STANDING IN. While a big world stands in the sky, the place's own small disc is not drawn (and src/campreticle.js draws no box round the empty place).
//   - small pictures made once and used again: a round light in a colour, a painted ship for the traffic (the painters of src/paintships.js), pools of plain Images.
// The frame of each look is asked once a frame by the painted world's own hook (src/lookworld.js lookWorldFrame, guarded there: a look that throws is left out).
// PICTURES ONLY: nothing of the sim is read by a rule or written, and none of its random numbers is used.
//   placeKitHash(n)                         PURE: the mocks' own spread, 0 to 1
//   placeKitStep(a, b, x)                   PURE: a smooth step, 0 at a to 1 at b
//   placeKitZoom(z)                         PURE: how much of a sky piece is there at the view's zoom, 0 to 1
//   placeKitUnit(hh)                        PURE: px of the screen a mock px is, for a view whose half height is hh
//   placeKitSkyAt(at, par, p, mx, my, z, u, out)   PURE: where a sky piece of the place p is, px from the view's middle: its own offset `at` (mock px) and `par` of how far the view's middle (mx, my) is from the place
//   placeKitNear(d, a, b)                   PURE: 1 while a view is within a px of a place, 0 from b px
//   placeKitView(scene)                     the frame's measures in ONE shared object: { cx, cy, hw, hh, u (sky); z, mx, my (the view's zoom and middle in the world); left, top, cw, ch (the world camera) }
//   placeKitGlow(scene, col, hard)          the key of a round light in that colour (hard: a white core), made once
//   placeKitShip(scene, kind, L, rot)       the key of a painted ship L px long, lit for that heading (neutral paint), or ''
//   placeKitIm(list, i, scene, key, depth, sky, add)   the i-th Image of a pool, made as it is first needed and shown
//   placeKitHide(list, from)                hides a pool from its from-th Image on
//   placeKitFront(scene)                    is the fight flown now (what lies over the ships is never drawn over the map or a card)
//   placeKitStand(scene, name, p, hide)     the place p's own small disc is drawn at 1 - hide (0: as it was)
//   placeKitHides(scene, p)                 is that disc not drawn now? (src/campreticle.js asks)
//   placeKitNote(scene, p, id, made)        from src/campaignscene.js drawPlace: what was made for a place (its picture, its name, and its station's picture when it has one)
//   placeKitStation(scene, p)               the station's picture beside the place p, or null
//   placeKitJoin(name)                      adds a look's frame to the painted world's list (src/lookworld.js)
const PLACEKIT = {
  mock: 280,                                  // half the height of the mocks' view, px: every sky size below this file's users is in the mock's px
  zoom: [0.4, 0.55],                          // a sky piece is gone at this zoom and under, whole at that and over (src/m1look.js M1LOOK.zoom's own)
  hides: 0.5,                                 // a disc drawn fainter than this is "not drawn" for the reticle
  glow: 'placekit-glow-', ship: 'placekit-ship-',
  V: { cx: 640, cy: 360, hw: 640, hh: 360, u: 1, z: 1, mx: 0, my: 0, left: 0, top: 0, cw: 1280, ch: 720 }
};
function placeKitHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function placeKitStep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function placeKitZoom(z) { return placeKitStep(PLACEKIT.zoom[0], PLACEKIT.zoom[1], z > 0 ? z : 1); }
function placeKitUnit(hh) { return (hh > 0 ? hh : 360) / PLACEKIT.mock; }
function placeKitSkyAt(at, par, p, mx, my, z, u, out) { out = out || [0, 0]; out[0] = at[0] * u + (p.x - mx) * par * z; out[1] = at[1] * u + (p.y - my) * par * z; return out; }
function placeKitNear(d, a, b) { return 1 - placeKitStep(a, b, d); }
function placeKitView(scene) {
  const V = PLACEKIT.V, main = scene.cameras.main, cam = scene._cz && scene._cz.bg ? scene._cz.bg : main, R = typeof fillR === 'function' ? fillR() : 1;
  V.cx = (cam.width || 1280) / 2; V.cy = (cam.height || 720) / 2; V.hw = V.cx / R; V.hh = V.cy / R; V.u = placeKitUnit(V.hh);     // the sky's camera: its middle, and half of what it shows (src/m1look.js m1lookSkyDraw's own arithmetic)
  V.z = main.zoom > 0 ? main.zoom : 1; V.cw = main.width || 1280; V.ch = main.height || 720;
  V.mx = main.scrollX + V.cw / 2; V.my = main.scrollY + V.ch / 2; V.left = V.mx - V.cw / 2 / V.z; V.top = V.my - V.ch / 2 / V.z;       // the world camera: its middle in the world, and the world point at its top left
  return V;
}
function placeKitGlow(scene, col, hard) {
  const key = PLACEKIT.glow + (col[0] | 0) + '-' + (col[1] | 0) + '-' + (col[2] | 0) + (hard ? '-h' : '-s');
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, cineBgGlowCanvas(col, !hard));
  return key;
}
function placeKitShip(scene, kind, L, rot) {
  if (typeof paintShipsDraw !== 'function' || typeof paintShipsHeadStep !== 'function') return '';
  const len = Math.round(L / 2) * 2, head = paintShipsHeadStep(rot || 0), key = PLACEKIT.ship + kind + '-' + len + '-' + head;
  if (scene.textures.exists(key)) return key;
  const w = Math.ceil(len * 1.3 / 2) * 2, c = cineBgCanvas(w, w); if (!c) return '';
  if (!paintShipsDraw(c.getContext('2d'), w, kind, { pilot: null, side: 'neutral', leader: false, ace: false, head, bank: 0, dmg: 0, tstep: 0, L: len })) return '';
  scene.textures.addCanvas(key, c); return key;
}
function placeKitIm(list, i, scene, key, depth, sky, add) {
  let im = list[i];
  if (!im) { im = list[i] = scene.add.image(0, 0, key); if (sky) im.setScrollFactor(0); im.setDepth(depth); if (add && sky) im.setBlendMode('ADD'); /* (an added light only on the sky's camera, whose layer is opaque; in the world a light is a soft round picture in the plain blend: an added one darkened the square round itself on the world camera's own layer, 28 Dec 2026) */ im._k = key; }
  else if (im._k !== key) { im.setTexture(key); im._k = key; }
  if (!im.visible) im.setVisible(true);
  return im;
}
function placeKitHide(list, from) { if (list) for (let i = from || 0; i < list.length; i++) { const im = list[i]; if (im && im.visible) im.setVisible(false); } }
function placeKitFront(scene) { return (scene.mode === 'play' || scene.mode === 'pause') && !scene.mp; }
// ---- standing in for a place's own small disc ----
function placeKitStand(scene, name, p, hide) {
  const hud = scene && scene.hud; if (!hud || !p) return;
  const S = hud.placekit || (hud.placekit = {}), h = hide > 0 ? Math.min(1, hide) : 0, was = S[name];
  if (!was && !(h > 0)) return;
  S[name] = h > 0 ? { p, hide: h } : null;
  (scene.placeSets || []).forEach(e => { if (e && e.p === p && e.im && e.im.active !== false && typeof e.im.setAlpha === 'function') e.im.setAlpha(1 - h); });
}
function placeKitHides(scene, p) {
  const S = scene && scene.hud ? scene.hud.placekit : null; if (!S || !p) return false;
  for (const k in S) { const o = S[k]; if (o && o.p === p && o.hide > PLACEKIT.hides) return true; }
  return false;
}
// ---- the station beside a place: the scene tells what it made for each place ----
function placeKitNote(scene, p, id, made) {
  if (!scene || !p || !made) return;
  const L = (scene._placekit || (scene._placekit = [])).filter(e => e.made[0] && e.made[0].active !== false && !!e.made[0].scene);   // (what a past flight made, or a far place that was taken down, is forgotten)
  L.push({ p, id, made }); scene._placekit = L;
}
function placeKitStation(scene, p) {
  const L = scene && scene._placekit; if (!L || !p) return null;
  for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.p !== p || e.made.length < 3) continue; const im = e.made[2]; if (im && im.active !== false && !!im.scene && typeof im.setAlpha === 'function') return im; }
  return null;
}
function placeKitJoin(name) { if (typeof LOOKWORLD === 'object' && LOOKWORLD && Array.isArray(LOOKWORLD.parts) && LOOKWORLD.parts.indexOf(name) < 0) LOOKWORLD.parts.push(name); }
// ---- a ship of the traffic: its painted picture, its flame and its short tail (scenery: no name, no ring, no side's colour) ----
//   placeKitTraffic(list, n, scene, kind, x, y, rot, L, thr, col, depth, sky, a, tail)   draws one from the pool `list` at its n-th Image on, and gives back the next free n
const PLACEKIT_FX = { flame: 0.95, wide: 0.34, bloom: 0.21, a: 0.8, tailA: 0.3, tailW: 0.1, tailLeast: 2.4 };   // the cinematic flame's own shares of the hull's length (src/cineships.js CINESHIPS.flame, as the mocks draw it)
function placeKitTraffic(list, n, scene, kind, x, y, rot, L, thr, col, depth, sky, a, tail) {
  const F = PLACEKIT_FX, c = Math.cos(rot), s = Math.sin(rot), sx = x - c * L * 0.5, sy = y - s * L * 0.5, fl = L * F.flame * thr, hard = placeKitGlow(scene, col, true), soft = placeKitGlow(scene, col, false), key = placeKitShip(scene, kind, L, rot);
  if (tail > 0) { const g = placeKitIm(list, n++, scene, hard, depth - 0.003, sky, true), w = Math.max(F.tailLeast, L * F.tailW); g.x = sx - c * tail / 2; g.y = sy - s * tail / 2; g.rotation = rot; g.setDisplaySize(tail, w * 2); g.alpha = F.tailA * a; }
  { const g = placeKitIm(list, n++, scene, hard, depth - 0.002, sky, true); g.x = sx - c * fl * 0.45; g.y = sy - s * fl * 0.45; g.rotation = rot; g.setDisplaySize((fl * 0.6 + 2) * 2, L * F.wide); g.alpha = F.a * a; }
  { const g = placeKitIm(list, n++, scene, soft, depth - 0.001, sky, true), r = L * F.bloom; g.x = sx; g.y = sy; g.setDisplaySize(r * 2, r * 2); g.alpha = F.a * thr * a; }
  if (key) { const im = placeKitIm(list, n++, scene, key, depth, sky, false); im.x = x; im.y = y; im.rotation = rot; im.alpha = a; }
  return n;
}
