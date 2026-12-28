// ---------- BIG SHIPS THROW SHADOWS ON ROCKS: the picture (the rules and every number are src/rockshadow.js) ----------
// Once a frame, after the painted rocks and the ships' pictures are in place (src/lookworld.js). A painted rock has one canvas picture of its own (src/touchrocksdraw.js). While the
// shadow of a ship reaches a rock, that rock's picture is made again each frame from a clean copy kept beside it: the ships' pictures are drawn, a `soft`-th of their size and back
// up (the soft edge), onto one layer the size of the rock's picture, the layer is filled with the shadow's colour on its own alpha, and it is laid on the rock ON THE ROCK'S OWN ALPHA
// (the mock's masking, done with canvas compositing: source-in and source-atop; no filter, no blend of colours). So a shadow lies only where there is rock, follows any ship's
// outline, and two shadows that cross are not darker where they cross. A rock no shadow reaches gets its clean picture back once and costs nothing after.
// THE PICTURE ONLY: nothing is written but the rocks' own canvases. Works with either renderer (the canvas is the same; the texture is refreshed).
//   rockShadowFrame(scene, dt)     once a frame
const ROCKSHADOWD = { p: [0, 0], o: { x: 0, y: 0, rot: 0, k: 1 }, sil: null, silX: null, lay: null, layX: null, css: '' };
function rockShadowScratch(w, h) { // the two scratch canvases: the small one a ship's picture is taken down to, and the layer of a rock's shadows
  const D = ROCKSHADOWD, X = TOUCHROCKS.tex;
  if (!D.lay) { D.lay = cineBgCanvas(X.size, X.size); D.layX = D.lay ? D.lay.getContext('2d') : null; D.sil = cineBgCanvas(64, 64); D.silX = D.sil ? D.sil.getContext('2d') : null; D.css = 'rgb(' + ROCKSHADOW.color.join(',') + ')'; }
  if (D.sil && (D.sil.width < w || D.sil.height < h)) { D.sil.width = Math.max(D.sil.width, w); D.sil.height = Math.max(D.sil.height, h); }
  return !!D.layX && !!D.silX;
}
function rockShadowLen(u, sp) { const t = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size[u.kind] : null; return t && t.len > 0 ? t.len : Math.max(sp.displayWidth || 0, sp.displayHeight || 0) * 0.75 || (u.r || 14) * 2; }
function rockShadowClean(S, R, i) { // the rock's clean picture, kept beside it: taken again whenever the rock was painted again
  let b = S.base[i]; const X = TOUCHROCKS.tex;
  if (!b) { const c = cineBgCanvas(X.size, X.size); if (!c) return null; b = S.base[i] = { c, x: c.getContext('2d'), R: null, ver: -1 }; }
  if (b.R !== R || b.ver !== R.ver) { if (R.dirty) return null; b.x.clearRect(0, 0, X.size, X.size); b.x.drawImage(R.ct.getSourceImage(), 0, 0); b.R = R; b.ver = R.ver; } // (a picture painted this frame is clean; one that still wears last frame's shadows is not copied)
  return b;
}
function rockShadowBack(S, R, i) { const b = S.base[i], X = TOUCHROCKS.tex; if (b && b.R === R && b.ver === R.ver && R.ctx) { R.ctx.clearRect(0, 0, X.size, X.size); R.ctx.drawImage(b.c, 0, 0); if (typeof R.ct.refresh === 'function') R.ct.refresh(); } else R.turn = -1; R.dirty = false; } // the clean picture again (or, with no copy of it, it is painted again next frame)
function rockShadowIdle(S, T) { S.cast = 0; if (!T || !S.any) return; S.any = false; for (let i = 0; i < T.rocks.length; i++) { const R = T.rocks[i]; if (R && R.dirty) rockShadowBack(S, R, i); } }
function rockShadowFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let S = hud.rockshadow; const T = hud.touchrocks, L = typeof touchRocksLive === 'function' ? touchRocksLive(scene) : null, C = scene.camp;
  const on = !!L && L.n > 0 && !!T && !!C && !!scene.sp && rockShadowOn() && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1);
  if (!on) { if (S) rockShadowIdle(S, T); return; }
  if (!S) S = hud.rockshadow = { base: [], cast: 0, any: false, bad: 0 };
  const K = ROCKSHADOW, D = ROCKSHADOWD, X = TOUCHROCKS.tex, P = D.p, O = D.o, ships = C.ships || [], mid = X.size / 2; let cast = 0;
  for (let n = 0; n < L.n; n++) {
    const q = L.list[n], R = T.rocks[q.i]; if (!R || !R.ctx) continue; let m = 0, b = null;
    for (let j = 0; j < ships.length && m < K.caps.ships; j++) {
      const u = ships[j], sp = u && u.hp > 0 ? scene.sp[u.id] : null; if (!sp || !sp.visible || !(sp.alpha > K.minA) || !sp.frame) continue;
      const half = Math.max(sp.displayWidth || 0, sp.displayHeight || 0) / 2; rockShadowAt(sp.x, sp.y, rockShadowLen(u, sp), P);
      if (!(half > 0) || !rockShadowFalls(P[0], P[1], half, q)) continue;
      const fr = sp.frame, src = fr.source ? fr.source.image : null, w = fr.cutWidth, h = fr.cutHeight; if (!src || !(w > 0) || !(h > 0) || !(src.width > 0)) continue; // (a picture that is not a canvas or an image has no outline to take)
      const sw = Math.max(2, Math.ceil(w / K.soft)), sh = Math.max(2, Math.ceil(h / K.soft)); if (!rockShadowScratch(sw, sh)) return;
      if (m === 0) { b = rockShadowClean(S, R, q.i); if (!b) break; D.layX.clearRect(0, 0, X.size, X.size); }
      try { const sx = D.silX; sx.clearRect(0, 0, D.sil.width, D.sil.height); sx.imageSmoothingEnabled = true; sx.drawImage(src, fr.cutX || 0, fr.cutY || 0, w, h, 0, 0, sw, sh); } catch (e) { S.bad++; continue; }
      rockShadowLocal(q, P[0], P[1], sp.rotation, O); const lx = D.layX, ox = sp.originX === undefined ? 0.5 : sp.originX, oy = sp.originY === undefined ? 0.5 : sp.originY;
      lx.save(); lx.globalAlpha = Math.min(1, sp.alpha); lx.imageSmoothingEnabled = true; lx.translate(mid + O.x, mid + O.y); lx.rotate(O.rot); lx.scale((sp.scaleX || 1) * O.k, (sp.scaleY || sp.scaleX || 1) * O.k); lx.drawImage(D.sil, 0, 0, sw, sh, -w * ox, -h * oy, w, h); lx.restore();
      m++;
    }
    if (m > 0 && b) { // the layer in the shadow's colour, on its own alpha; then onto the clean rock, on the rock's alpha
      const lx = D.layX, x = R.ctx; lx.save(); lx.globalCompositeOperation = 'source-in'; lx.fillStyle = D.css; lx.fillRect(0, 0, X.size, X.size); lx.restore();
      x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, X.size, X.size); x.drawImage(b.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = K.a; x.drawImage(D.lay, 0, 0); x.restore();
      if (typeof R.ct.refresh === 'function') R.ct.refresh(); R.dirty = true; S.any = true; cast += m;
    } else if (R.dirty) rockShadowBack(S, R, q.i);
  }
  S.cast = cast;
}
