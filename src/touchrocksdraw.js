// ---------- ROCKS YOU COULD TOUCH: the picture (the rules, the palettes and every number are src/touchrocks.js) ----------
// THE PICTURE ONLY. src/m1rocks.js makes the strand's rock pictures, places them, turns them and fades them, exactly as before; the cinematic backdrop (src/cinebg.js cineBgStory)
// dresses them. This file then puts its own painted picture on each one, once a frame after both (src/lookworld.js, the one hook line of the painted world in src/campaignscene.js update):
//   - each rock of the strand has ONE canvas picture of its own, painted again only when the rock has turned a 64th of a circle (the light stays the sun's as it tumbles);
//   - the far rocks share TOUCHROCKS.far.shapes shapes, each painted once a turn step as it is first seen; the near rocks are painted once each, softened by a half-size copy (no filter);
//   - the ore's glints, the far rocks, the near rocks and the dust are plain Images made as they are first needed and used again every frame. Nothing is made in a frame after that.
// With the switch off (?touchrocks=0, or cinebg or cinema off) nothing here is made, and a rock that wore a painted picture is handed back to the backdrop's own dressing.
// The rocks drawn now are kept for the two looks that lie on them (src/blastrocks*.js, src/rockshadow*.js): touchRocksLive(scene).
//   touchRocksPaint(ctx, g, x, y, rot, pal, lw)   one rock of touchRocksGeo at (x, y), lit as if turned by rot (it is drawn unturned: the Image is turned), lines lw times as wide
//   touchRocksFrame(scene, dt)                    once a frame
//   touchRocksLive(scene)                         { n, list: [{ i, x, y, rot, s, g, a, r }] }: the strand's painted rocks this frame (which rock, place, turn, scale of the geometry, alpha, radius), or null
const TOUCHROCKSD = { L: [0, 0, 0], c: [0, 0, 0], p: [0, 0], glint: 'touchrocks-glint', mote: 'touchrocks-mote', live: { n: 0, list: [] } };
const touchRocksCss = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
function touchRocksPath(ctx, pts) { ctx.beginPath(); for (let i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } ctx.closePath(); }
function touchRocksPaint(ctx, g, x, y, rot, pal, lw) { // the mock's paintRock
  const K = TOUCHROCKS, I = K.ink, W = K.line, L = touchRocksSun(rot, TOUCHROCKSD.L), col = TOUCHROCKSD.c, k = lw > 0 ? lw : 1, lx = L[0], ly = L[1];
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  for (let i = 0; i < g.tris.length; i++) { const T = g.tris[i], css = touchRocksCss(touchRocksRamp(pal, touchRocksLit(T, L) * 0.9 + T.v * 0.1, col), 1); touchRocksPath(ctx, T.p); ctx.fillStyle = css; ctx.fill(); ctx.strokeStyle = css; ctx.lineWidth = W.facet * k; ctx.stroke(); } // each facet in the sun's light (its own stroke closes the hairline between two)
  ctx.strokeStyle = I.crease; ctx.lineWidth = W.crease * k; for (let i = 0; i < g.tris.length; i++) { touchRocksPath(ctx, g.tris[i].p); ctx.stroke(); }
  ctx.save(); touchRocksPath(ctx, g.out); ctx.clip();
  const la = Math.atan2(ly, lx);
  for (let i = 0; i < g.craters.length; i++) { const q = g.craters[i]; // a dark bowl, a lit lip on the side away from the sun, a dark one toward it
    ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TOUCHROCKS_TAU); ctx.fillStyle = I.bowl; ctx.fill();
    ctx.beginPath(); ctx.arc(q[0], q[1], q[2], la + Math.PI - 1.1, la + Math.PI + 1.1); ctx.strokeStyle = I.lip; ctx.lineWidth = W.lip * k; ctx.stroke();
    ctx.beginPath(); ctx.arc(q[0], q[1], q[2], la - 1, la + 1); ctx.strokeStyle = I.bowlDark; ctx.lineWidth = W.bowl * k; ctx.stroke(); }
  if (g.crack.length > 3) { ctx.beginPath(); for (let i = 0; i < g.crack.length; i += 2) { if (i) ctx.lineTo(g.crack[i], g.crack[i + 1]); else ctx.moveTo(g.crack[i], g.crack[i + 1]); }
    ctx.strokeStyle = I.crack; ctx.lineWidth = W.crack * k; ctx.stroke(); ctx.translate(lx * 1.2 * k, ly * 1.2 * k); ctx.strokeStyle = I.crackLit; ctx.lineWidth = W.crackLit * k; ctx.stroke(); }
  ctx.restore();
  touchRocksPath(ctx, g.out); ctx.strokeStyle = I.rim; ctx.lineWidth = W.rim * k; ctx.stroke();
  let area = 0; for (let i = 0; i < g.out.length; i++) { const a = g.out[i], b = g.out[(i + 1) % g.out.length]; area += a[0] * b[1] - b[0] * a[1]; } const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < g.out.length; i++) { const q = g.out[i], r2 = g.out[(i + 1) % g.out.length], ex = r2[0] - q[0], ey = r2[1] - q[1], l = Math.hypot(ex, ey) || 1, f = (sg * ey / l) * lx + (-sg * ex / l) * ly; if (f < I.sunLeast) continue; // the edges that face the sun
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r2[0], r2[1]); ctx.strokeStyle = 'rgba(' + I.sun + ',' + (f * I.sunK) + ')'; ctx.lineWidth = W.sun * k; ctx.stroke(); }
  ctx.restore();
}
function touchRocksCanvas(w, h) { return typeof cineBgCanvas === 'function' ? cineBgCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))) : null; }
function touchRocksSoft(src, k) { // the mock's softCopy: down to 1/k and back up, smoothed (a blur with no filter)
  const w = Math.max(1, Math.round(src.width / k)), h = Math.max(1, Math.round(src.height / k)), a = touchRocksCanvas(w, h), b = touchRocksCanvas(src.width, src.height); if (!a || !b) return src;
  const x = a.getContext('2d'), y = b.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(src, 0, 0, w, h); y.imageSmoothingEnabled = true; y.drawImage(a, 0, 0, src.width, src.height); return b;
}
function touchRocksArt(scene) { // the two small pictures every battle shares: the ore's glint (a hard light in its colour) and a dust mote
  const T = scene.textures, D = TOUCHROCKSD;
  if (!T.exists(D.glint)) T.addCanvas(D.glint, cineBgGlowCanvas(TOUCHROCKS.glint.color, false));
  if (!T.exists(D.mote)) { const c = touchRocksCanvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(8, 8, 7, 0, TOUCHROCKS_TAU); x.fill(); T.addCanvas(D.mote, c); }
}
function touchRocksOwn(scene, T, i, q, turn) { // the i-th rock's own picture, painted for this turn; its key
  let R = T.rocks[i]; const K = TOUCHROCKS, X = K.tex, W = K.line;
  if (!R) { const key = 'touchrocks-' + i, ct = scene.textures.exists(key) ? scene.textures.get(key) : scene.textures.createCanvas(key, X.size, X.size), ctx = ct && typeof ct.getContext === 'function' ? ct.getContext() : null;
    R = T.rocks[i] = { key, ct, ctx, g: touchRocksGeo(touchRocksSeed(i), X.r), turn: -1, ver: 0, dirty: false, lw: Math.max(W.least, Math.min(W.most, X.r / Math.max(1, q.r))) }; }
  if (!R.ctx) return '';
  if (R.turn !== turn) { R.turn = turn; R.ctx.clearRect(0, 0, X.size, X.size); touchRocksPaint(R.ctx, R.g, X.size / 2, X.size / 2, turn / K.turns * TOUCHROCKS_TAU, K.pal.mid, R.lw); if (typeof R.ct.refresh === 'function') R.ct.refresh(); T.painted++; R.ver++; R.dirty = false; } // (ver, dirty: for a look that paints INTO the picture, src/rockshadowdraw.js: the picture is clean, and which painting it is)
  return R.key;
}
function touchRocksFarKey(scene, shape, turn) { // a far rock's picture: one of a few shapes, painted once for a turn step
  const A = TOUCHROCKS.far, key = 'touchrocks-far-' + shape + '-' + turn; if (scene.textures.exists(key)) return key;
  const N = 2 * A.bake + 10, c = touchRocksCanvas(N, N); if (!c) return '';
  touchRocksPaint(c.getContext('2d'), touchRocksGeo(shape * 5 + 101, A.bake), N / 2, N / 2, turn / A.turns * TOUCHROCKS_TAU, TOUCHROCKS.pal.far, 1);
  scene.textures.addCanvas(key, c); return key;
}
function touchRocksNearKey(scene, q) { // a near rock's picture: painted once at half size, softened
  const A = TOUCHROCKS.near, r = q.r * A.bake, key = 'touchrocks-near-' + q.seed + '-' + Math.round(r); if (scene.textures.exists(key)) return key;
  const N = 2 * r + A.pad * 2 * A.bake, c = touchRocksCanvas(N, N); if (!c) return '';
  touchRocksPaint(c.getContext('2d'), touchRocksGeo(q.seed, r), c.width / 2, c.height / 2, 0, TOUCHROCKS.pal.near, A.bake);
  scene.textures.addCanvas(key, touchRocksSoft(c, Math.max(1.5, A.soft * A.bake))); return key;
}
function touchRocksHide(a) { if (a) for (let i = 0; i < a.length; i++) { const im = a[i]; if (im && im.visible) im.setVisible(false); } }
function touchRocksIdle(scene, T, V) { // the look is off or the rocks are gone: nothing of ours is seen, and a rock that wore our picture is the backdrop's to dress again
  touchRocksHide(T.gl); touchRocksHide(T.farIm); touchRocksHide(T.nearIm); touchRocksHide(T.dustIm); TOUCHROCKSD.live.n = 0; T.live = 0;
  if (!T.worn) return; T.worn = false;
  const ims = V && V.ims ? V.ims : []; for (let i = 0; i < ims.length; i++) { const im = ims[i]; if (im && im._touch) { im._touch = 0; im._cineTurn = undefined; } }
}
function touchRocksLive(scene) { const T = scene && scene.hud ? scene.hud.touchrocks : null; return T && T.live > 0 ? TOUCHROCKSD.live : null; }
function touchRocksFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  const V = hud.m1rocks; let T = hud.touchrocks;
  const on = !!V && !!V.F && V.k > 0 && touchRocksOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.textures && typeof scene.textures.createCanvas === 'function' && !!scene.add && !!scene.cameras && !!touchRocksCanvas(1, 1);
  if (!on) { if (T) touchRocksIdle(scene, T, V); return; }
  if (!T) T = hud.touchrocks = { F: null, rocks: [], lay: null, gl: [], farIm: [], nearIm: [], dustIm: [], worn: false, live: 0, painted: 0 };
  if (T.F !== V.F) { T.F = V.F; T.lay = touchRocksLayers(V.F); T.rocks.length = 0; touchRocksHide(T.farIm); touchRocksHide(T.nearIm); } // (the rocks were foretold again: the layers lie along the new strand)
  touchRocksArt(scene);
  const K = TOUCHROCKS, D = TOUCHROCKSD, F = V.F, C = scene.camp, t = C ? C.t / 1000 : 0, cam = scene.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, cw = cam ? cam.width : 1280, ch = cam ? cam.height : 720;
  const cx = cam ? cam.scrollX + cw / 2 : 0, cy = cam ? cam.scrollY + ch / 2 : 0, hw = cw / 2 / z, hh = ch / 2 / z, still = typeof cineBgReduced === 'function' && cineBgReduced();
  // ---- the strand's rocks: each wears its own painted picture, and its ore glints ----
  const L = D.live; let n = 0, gi = 0; const G = K.glint;
  for (let i = 0; i < V.ims.length && i < F.rocks.length; i++) {
    const im = V.ims[i], q = F.rocks[i]; if (!im || !im.visible || !im._cinebg) continue;      // (the backdrop dresses a new rock first, so what it keeps of it is the rock's own old picture)
    const key = touchRocksOwn(scene, T, i, q, touchRocksTurn(im.rotation)); if (!key) continue;
    if (im.texture.key !== key) im.setTexture(key);
    im._touch = 1; T.worn = true; if (typeof cineBgRockTurn === 'function') im._cineTurn = cineBgRockTurn(im.rotation); // (the backdrop finds its own turn already worn and leaves the picture alone)
    const R = T.rocks[i], s = im.scaleX; let o = L.list[n]; if (!o) o = L.list[n] = { i: 0, x: 0, y: 0, rot: 0, s: 1, g: null, a: 1, r: 0 };
    o.i = i; o.x = im.x; o.y = im.y; o.rot = im.rotation; o.s = s; o.g = R.g; o.a = im.alpha; o.r = K.tex.r * s; n++;
    if (!R.g.glints.length) continue;
    const c = Math.cos(im.rotation), sn = Math.sin(im.rotation), gk = Math.max(0.5, Math.min(1.2, q.r / 80));
    for (let j = 0; j < R.g.glints.length; j++) { const p = R.g.glints[j], tw = still ? G.still : Math.max(0, Math.sin(t * G.rate + p[2])), rad = (G.r[0] + G.r[1] * tw) * gk;
      let gm = T.gl[gi]; if (!gm) gm = T.gl[gi] = scene.add.image(0, 0, D.glint).setDepth(K.depth.glint).setBlendMode((typeof lookWorldAdd === 'function' ? lookWorldAdd(scene) : 'ADD')); gi++;
      gm.x = im.x + (p[0] * c - p[1] * sn) * s; gm.y = im.y + (p[0] * sn + p[1] * c) * s; gm.setDisplaySize(rad * 2, rad * 2); gm.alpha = Math.min(1, (G.a[0] + G.a[1] * tw) * im.alpha); if (!gm.visible) gm.setVisible(true); }
  }
  L.n = n; T.live = n; for (let i = gi; i < T.gl.length; i++) if (T.gl[i].visible) T.gl[i].setVisible(false);
  // ---- the far layer: small hazy rocks behind, sliding slower than the view ----
  const A = K.far, far = T.lay.far;
  for (let i = 0; i < far.length; i++) {
    const f = far[i], x = touchRocksSlide(f.x, cx, A.par), y = touchRocksSlide(f.y, cy, A.par), m = f.r * 1.5; let im = T.farIm[i];
    if (x + m < cx - hw || x - m > cx + hw || y + m < cy - hh || y - m > cy + hh) { if (im && im.visible) im.setVisible(false); continue; }
    const rot = f.rot + (still ? 0 : f.spin * t), key = touchRocksFarKey(scene, f.shape, touchRocksTurn(rot, A.turns)); if (!key) break;
    if (!im) { im = T.farIm[i] = scene.add.image(x, y, key).setDepth(A.depth); im._k = key; im.setScale(f.r / A.bake); }
    if (im._k !== key) { im.setTexture(key); im._k = key; }
    im.x = x; im.y = y; im.rotation = rot; im.alpha = A.a * V.k; if (!im.visible) im.setVisible(true);
  }
  // ---- in front of the ships, only while the fight is flown (never over the map or a card): the dust, then the near rocks ----
  const front = (scene.mode === 'play' || scene.mode === 'pause') && !scene.mp;
  if (!front) { touchRocksHide(T.nearIm); touchRocksHide(T.dustIm); return; }
  const U = K.dust, dust = T.lay.dust, dk = V.k * touchRocksZoom(z);
  for (let i = 0; i < dust.length; i++) {
    const d = dust[i], x = touchRocksTile(d.x, cx, U.par, U.tile[0]), y = touchRocksTile(d.y, cy, U.par, U.tile[1]); let im = T.dustIm[i];
    if (!(dk > 0) || x < cx - hw - 4 || x > cx + hw + 4 || y < cy - hh - 4 || y > cy + hh + 4) { if (im && im.visible) im.setVisible(false); continue; }
    if (!im) { im = T.dustIm[i] = scene.add.image(0, 0, D.mote).setDepth(U.depth).setTint(d.warm ? U.warmInt : U.coolInt); im.setDisplaySize(d.s * 2, d.s * 2); }
    im.x = x; im.y = y; im.alpha = (d.warm ? U.warmA : U.coolA) * dk; if (!im.visible) im.setVisible(true);
  }
  const B = K.near, near = T.lay.near, P = D.p;
  for (let i = 0; i < near.length; i++) {
    const q = near[i]; touchRocksNearAt(q, cx, cy, F, P); const x = P[0], y = P[1], m = q.r * 1.2 + B.pad; let im = T.nearIm[i];
    if (x + m < cx - hw || x - m > cx + hw || y + m < cy - hh || y - m > cy + hh) { if (im && im.visible) im.setVisible(false); continue; }
    if (!im) { const key = touchRocksNearKey(scene, q); if (!key) break; im = T.nearIm[i] = scene.add.image(x, y, key).setDepth(B.depth).setScale(1 / B.bake); }
    im.x = x; im.y = y; im.rotation = q.rot + (still ? 0 : q.spin * t); im.alpha = V.k; if (!im.visible) im.setVisible(true);
  }
}
