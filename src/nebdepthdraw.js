// ---------- A NEBULA YOU FLY THROUGH: the picture (the rules and every number are src/nebdepth.js) ----------
// Once a frame (src/lookworld.js), in any flying scene that has the cinematic backdrop up. The near gas is painted ONCE for the page (the wisps' painter, darkened; a tile that
// repeats, kept with a gutter like the backdrop's own tiles); the two veil colours are the backdrop's soft round light, once each. The banks are grids of plain Images of that tile:
// the two behind are screen-fixed under the world, with the backdrop's own layers (same camera, same arithmetic as src/cinebg.js); the bank and the veils in front are in the world,
// placed and sized from the camera each frame so they hold their size on the screen at any zoom and stay under the HUD. Everything is in the plain blend at a low alpha.
// With the switch off, or the backdrop off, nothing is made and what was made is hidden.
//   nebDepthFrame(scene, dt)     once a frame
const NEBDEPTHD = { wrap: (v, t) => ((v % t) + t) % t };
function nebDepthArt(scene) {
  const K = NEBDEPTH, T = scene.textures;
  if (!T.exists(K.cloud.key)) cineBgAdd(scene, K.cloud.key, cineBgPut(K.cloud.n, nebDepthCloudPixels(K.cloud.n)), true);
  for (let i = 0; i < K.fog.colors.length; i++) if (!T.exists(K.fog.key + i)) T.addCanvas(K.fog.key + i, cineBgGlowCanvas(K.fog.colors[i], true));
}
function nebDepthHide(N) { for (let b = 0; b < N.banks.length; b++) { const a = N.banks[b].im; for (let i = 0; i < a.length; i++) if (a[i].visible) a[i].setVisible(false); } for (let i = 0; i < N.fogIm.length; i++) if (N.fogIm[i] && N.fogIm[i].visible) N.fogIm[i].setVisible(false); N.shown = false; }
function nebDepthFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let N = hud.nebdepth;
  const on = typeof cineBgSt === 'function' && !!cineBgSt(scene) && nebDepthOn() && !!scene.add && !!scene.cameras && !!scene.textures && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1);
  if (!on) { if (N && N.shown) nebDepthHide(N); return; }
  const K = NEBDEPTH, W = NEBDEPTHD.wrap;
  if (!N) { nebDepthArt(scene); N = hud.nebdepth = { banks: K.banks.map(B => ({ B, im: [], ox: 0, oy: 0, t: 0, n: 0, z: 0 })), fog: nebDepthFog(), fogIm: [], fx: 0, fy: 0, last: null, shown: true }; }
  N.shown = true;
  const cam = scene.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, cw = cam.width, ch = cam.height, cx = cam.scrollX + cw / 2, cy = cam.scrollY + ch / 2, V = cineBgView(), kb = typeof spaceBackdropK === 'function' ? spaceBackdropK(scene._cz ? scene._cz.cur : 1) : 1;
  const dx = N.last ? cam.scrollX - N.last.x : 0, dy = N.last ? cam.scrollY - N.last.y : 0; if (N.last) { N.last.x = cam.scrollX; N.last.y = cam.scrollY; } else N.last = { x: cam.scrollX, y: cam.scrollY };
  const t = scene.camp ? scene.camp.t / 1000 : 0, front = (scene.mode === 'play' || scene.mode === 'pause') && !scene.mp, left = cx - cw / 2 / z, top = cy - ch / 2 / z;
  for (let b = 0; b < N.banks.length; b++) {
    const L = N.banks[b], B = L.B, vw = B.front ? cw : V.w, vh = B.front ? ch : V.h, ts = nebDepthTile(vw, vh), G = cineBgGrid(vw, vh, ts), need = G.nx * G.ny, k = B.front ? z : kb;
    L.ox = nebDepthSlide(L.ox, dx, B.par, k); L.oy = nebDepthSlide(L.oy, dy, B.par, k);
    if (B.front && !front) { for (let i = 0; i < L.im.length; i++) if (L.im[i].visible) L.im[i].setVisible(false); L.n = 0; continue; }
    while (L.im.length < need) { const im = scene.add.image(0, 0, K.cloud.key, 'in').setOrigin(0).setDepth(B.depth); if (!B.front) im.setScrollFactor(0); im.alpha = B.a; L.im.push(im); }
    const size = B.front ? (ts + 0.5) / z : ts + 0.5;
    if (L.t !== ts || L.n !== need || L.z !== (B.front ? z : 1)) { L.t = ts; L.n = need; L.z = B.front ? z : 1; for (let i = 0; i < L.im.length; i++) { const im = L.im[i]; im.setVisible(i < need); if (i < need) im.setDisplaySize(size, size); } }
    const x0 = -W(L.ox + B.off[0], ts), y0 = -W(L.oy + B.off[1], ts); let n = 0;
    for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) { const im = L.im[n++];
      if (B.front) { im.x = left + (x0 + i * ts) / z; im.y = top + (y0 + j * ts) / z; } else { im.x = x0 + i * ts + V.hx; im.y = y0 + j * ts + V.hy; } }
  }
  // the veils over the ships
  const F = K.fog, tw = F.tile[0], th = F.tile[1]; N.fx = nebDepthSlide(N.fx, dx, F.par, z); N.fy = nebDepthSlide(N.fy, dy, F.par, z);
  for (let i = 0; i < N.fog.length; i++) {
    const f = N.fog[i]; let im = N.fogIm[i]; const sx = W(f.x - N.fx, tw) - (tw - cw) / 2, sy = W(f.y - N.fy, th) - (th - ch) / 2;
    if (!front || sx < -f.r || sx > cw + f.r || sy < -f.r * F.flat || sy > ch + f.r * F.flat) { if (im && im.visible) im.setVisible(false); continue; }
    if (!im) { im = N.fogIm[i] = scene.add.image(0, 0, F.key + f.c).setDepth(F.depth); im._z = 0; }
    if (im._z !== z) { im._z = z; im.setDisplaySize(f.r * 2 / z, f.r * 2 * F.flat / z); }
    im.x = left + sx / z; im.y = top + sy / z; im.alpha = nebDepthFogA(f, t); if (!im.visible) im.setVisible(true);
  }
}
