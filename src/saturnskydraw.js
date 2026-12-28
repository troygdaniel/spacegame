// ---------- SATURN, CLOSE AND HUGE: the picture (the rules and every number are src/saturnsky.js; the shared pieces are src/placekit.js) ----------
// Once a frame (src/lookworld.js), in Mission 3 of the story, with the cinematic backdrop up. Painted ONCE for the page as the battle begins: the banded planet (the backdrop's
// own world painter), the two halves of the rings (flat ellipses in three bands with dark gaps), the rings' shadow (a dark band clipped to the disc: plain masking) and the
// moon. They are plain Images on the sky's camera, under the ships. The chunks of ring ice are the painted rocks' own facets (src/touchrocks.js touchRocksGeo, src/
// touchrocksdraw.js touchRocksPaint) in the ice's tones: eight shapes, each painted once a turn step as it is first seen; a chunk in front wears the same picture, tinted dark.
// With the switch off (?saturnsky=0, or cinebg or cinema off) nothing is made, what was made is put away, and Saturn's own disc is drawn again.
//   saturnSkyFrame(scene, dt)     once a frame
const SATURNSKYD = { a: [0, 0], s: [0, 0, 0], m: [0, 0], i: [0, 0], ring: 'saturnsky-ring-', shadow: 'saturnsky-shadow', ice: 'saturnsky-ice-', keys: null };
function saturnSkyRingCanvas(front) { // one half of the rings: the near half (front) below the planet's middle, the far half above it
  const K = SATURNSKY, R = K.ring, PR = K.sky.r * R.px, pad = 2, W = Math.ceil(PR * R.reach) * 2 + pad * 2, H = Math.ceil(PR * R.reach * R.flat) + pad * 2, c = cineBgCanvas(W, H); if (!c) return null;
  const x = c.getContext('2d'), a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2, css = (col, a) => 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')';
  x.save(); x.translate(W / 2, front ? pad : H - pad); x.scale(1, R.flat);
  for (let i = 0; i < R.bands.length; i++) { const b = R.bands[i], g = x.createRadialGradient(0, 0, PR * b[0], 0, 0, PR * b[1]); g.addColorStop(0, css(b[2], b[3] * 0.6)); g.addColorStop(0.5, css(b[2], b[3])); g.addColorStop(1, css(b[2], b[3] * 0.4));
    x.beginPath(); x.arc(0, 0, PR * b[1], a0, a1); x.arc(0, 0, PR * b[0], a1, a0, true); x.closePath(); x.fillStyle = g; x.fill(); }
  x.strokeStyle = R.gaps.ink; x.lineWidth = R.gaps.w * R.px; for (let i = 0; i < R.gaps.n; i++) { x.beginPath(); x.arc(0, 0, PR * (R.gaps.from + i * R.gaps.step), a0, a1); x.stroke(); }
  x.restore(); c._oy = front ? pad / H : 1 - pad / H; return c;
}
function saturnSkyShadowCanvas() { // the rings' shadow: a dark band across the disc, tilted with the rings, and nothing outside the disc
  const K = SATURNSKY, S = K.shadow, R = K.sky.r * S.px, N = Math.ceil(R) * 2, c = cineBgCanvas(N, N); if (!c) return null;
  const x = c.getContext('2d'); x.save(); x.beginPath(); x.arc(N / 2, N / 2, R, 0, Math.PI * 2); x.clip(); x.translate(N / 2, N / 2); x.rotate(K.sky.tilt); x.fillStyle = S.ink; x.fillRect(-R * S.half, R * S.y, R * S.half * 2, R * S.h); x.restore(); return c;
}
function saturnSkyArt(scene, Q) { // every big picture, once for the page
  const K = SATURNSKY, D = SATURNSKYD, T = scene.textures;
  Q.tex = cineBgPlanetTexture(scene, K.world, 'saturn', K.world); Q.moonTex = cineBgPlanetTexture(scene, K.moon.world, K.moon.id);
  Q.oy = [0, 1];
  for (let h = 0; h < 2; h++) { const key = D.ring + h; if (!T.exists(key)) { const c = saturnSkyRingCanvas(h === 1); if (c) { T.addCanvas(key, c); D['oy' + h] = c._oy; } } Q.oy[h] = D['oy' + h] === undefined ? (h ? 0 : 1) : D['oy' + h]; }
  if (!T.exists(D.shadow)) { const c = saturnSkyShadowCanvas(); if (c) T.addCanvas(D.shadow, c); }
  if (!D.keys) { D.keys = []; for (let s = 0; s < K.ice.shapes; s++) { D.keys.push([]); for (let t = 0; t < K.ice.turns; t++) D.keys[s].push(D.ice + s + '-' + t); } }
  return !!Q.tex;
}
function saturnSkyIceKey(scene, shape, turn) { // a chunk's picture: one of a few shapes, painted once for a turn step
  const I = SATURNSKY.ice, key = SATURNSKYD.keys[shape][turn]; if (scene.textures.exists(key)) return key;
  if (typeof touchRocksGeo !== 'function' || typeof touchRocksPaint !== 'function') return '';
  const N = 2 * I.bake + 10, c = cineBgCanvas(N, N); if (!c) return '';
  touchRocksPaint(c.getContext('2d'), touchRocksGeo(shape * 7 + 900, I.bake), N / 2, N / 2, turn / I.turns * Math.PI * 2, I.pal, 1);
  scene.textures.addCanvas(key, c); return key;
}
function saturnSkyIdle(scene, Q) {
  if (!Q.shown) return; Q.shown = false;
  placeKitHide(Q.sky); placeKitHide(Q.iceIm); if (Q.p) placeKitStand(scene, 'saturn', Q.p, 0);
}
function saturnSkyFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let Q = hud.saturnsky; const C = scene.camp, D = SATURNSKYD, A = C ? saturnSkyOf(C, D.a) : null;
  const on = !!A && saturnSkyOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.add && !!scene.cameras && !!scene.textures && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1) && typeof cineBgPlanetTexture === 'function';
  if (!on) { if (Q) saturnSkyIdle(scene, Q); return; }
  const K = SATURNSKY;
  if (!Q) { const pl = typeof campPlaces === 'function' ? campPlaces(C.level) : null; Q = hud.saturnsky = { p: pl && pl.saturn ? pl.saturn : null, sky: [], ice: saturnSkyIce(), iceIm: [], fx: 0, last: null, tex: null, moonTex: null, oy: null, shown: false, art: false }; }
  if (!Q.art) { Q.art = saturnSkyArt(scene, Q); if (!Q.art) return; }
  Q.shown = true;
  const V = placeKitView(scene), f = placeKitZoom(V.z), still = typeof cineBgReduced === 'function' && cineBgReduced(), t = still ? 0 : C.t / 1000, u = V.u, T = scene.textures;
  const cam = scene.cameras.main; if (Q.last !== null) Q.fx += (cam.scrollX - Q.last) * V.z / u; Q.last = cam.scrollX;                 // how far the view has slid along the ring, mock px
  if (Q.p) placeKitStand(scene, 'saturn', Q.p, f);                         // Saturn's own disc is not drawn while the big one stands in for it
  if (!(f > 0.004)) { placeKitHide(Q.sky); placeKitHide(Q.iceIm); return; }
  // ---- the sky: the far half of the rings, the planet, the rings' shadow on it, the near half, the moon and its haze ----
  const S = saturnSkyAt(A[0], A[1], V.mx, V.my, V.z, u, t, D.s), px = V.cx + S[0], py = V.cy + S[1], R = S[2], Rg = K.ring, k = K.sky;
  let im;
  if (T.exists(D.ring + 0)) { im = placeKitIm(Q.sky, 0, scene, D.ring + 0, Rg.far, true, false); if (!im._o) { im._o = 1; im.setOrigin(0.5, Q.oy[0]); } im.x = px; im.y = py; im.rotation = k.tilt; im.setScale(u / Rg.px); im.alpha = f; }
  im = placeKitIm(Q.sky, 1, scene, Q.tex.key, k.depth, true, false); im.x = px; im.y = py; im.setScale(R / Q.tex.R); im.alpha = f;
  if (T.exists(D.shadow)) { im = placeKitIm(Q.sky, 2, scene, D.shadow, K.shadow.depth, true, false); im.x = px; im.y = py; im.setScale(u / K.shadow.px); im.alpha = f; }
  if (T.exists(D.ring + 1)) { im = placeKitIm(Q.sky, 3, scene, D.ring + 1, Rg.near, true, false); if (!im._o) { im._o = 1; im.setOrigin(0.5, Q.oy[1]); } im.x = px; im.y = py; im.rotation = k.tilt; im.setScale(u / Rg.px); im.alpha = f; }
  const Mn = K.moon, m = saturnSkyMoon(t, D.m), mx = V.cx + m[0] * u, my = V.cy + m[1] * u;
  if (Q.moonTex && Math.abs(m[0] * u) < V.hw + Mn.halo.r * u) {
    im = placeKitIm(Q.sky, 4, scene, Q.moonTex.key, Mn.depth, true, false); im.x = mx; im.y = my; im.setScale(Mn.r * u / Q.moonTex.R); im.alpha = f;
    im = placeKitIm(Q.sky, 5, scene, placeKitGlow(scene, Mn.halo.color, false), Mn.depth + 0.001, true, true); im.x = mx; im.y = my; im.setDisplaySize(Mn.halo.r * 2 * u, Mn.halo.r * 2 * u); im.alpha = Mn.halo.a * f;
  } else placeKitHide(Q.sky, 4);
  // ---- the chunks of ring ice: behind the ships, and (while the fight is flown) in front of them ----
  const I = K.ice, front = placeKitFront(scene), hw = V.cw / 2, hh = V.ch / 2, P = D.i;
  for (let i = 0; i < Q.ice.length; i++) {
    const b = Q.ice[i], q = saturnSkyIceAt(b, Q.fx, P), sx = q[0] * u, sy = saturnSkyLane(b, q[1] + (S[1] / u - k.at[1])) * u, B = b.front ? I.front : I.back, m2 = b.s * u + 4; let ci = Q.iceIm[i];
    if ((b.front && !front) || sx < -hw - m2 || sx > hw + m2 || sy < -hh - m2 || sy > hh + m2) { if (ci && ci.visible) ci.setVisible(false); continue; }
    const rot = b.rot + b.spin * t, key = saturnSkyIceKey(scene, b.shape, saturnSkyTurn(rot)); if (!key) break;
    ci = placeKitIm(Q.iceIm, i, scene, key, B.depth, false, false); if (!ci._t) { ci._t = 1; if (B.tint !== 0xffffff) ci.setTint(B.tint); }
    ci.x = V.mx + sx / V.z; ci.y = V.my + sy / V.z; ci.rotation = rot; ci.setScale(b.s * u / I.bake / V.z); ci.alpha = B.a * f;
  }
}
placeKitJoin('saturnSkyFrame');
