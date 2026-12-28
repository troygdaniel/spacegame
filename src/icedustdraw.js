// ---------- ICE AND DUST THAT REACT: the picture (the rules and every number are src/icedust.js) ----------
// Once a frame (src/lookworld.js), only in the ice of Mission 3's rings and only close enough in to see it. A crystal is one plain Image: its picture is painted ONCE for each of
// ICEDUST.ice.faces steps of how its face is turned to the sun (a small six-sided shard: body, pale edge, spine, a lit upper facet), and the Image wears the step it is at as it
// turns. A glint and an engine's light are soft round lights in the plain blend, from two small pools; a mote of dust is one plain Image of a white dot, tinted. All are made as they are first
// needed and used again; nothing is made in a frame after that. Each ship's wake is a ring of its last few places, kept here (the sim is not asked for a history).
//   iceDustFrame(scene, dt)     once a frame
const ICEDUSTD = { c: [0, 0, 0], p: [0, 0], pts: null, ice: 'icedust-ice-', glint: 'icedust-glint', soft: 'icedust-soft', mote: 'icedust-mote' };
function iceDustShard(ctx, s, face) { // the mock's crystal, at the middle of the canvas' own frame
  const I = ICEDUST.ice, pts = [[s, 0], [s * 0.45, s * 0.32], [-s * 0.6, s * 0.3], [-s, 0], [-s * 0.6, -s * 0.3], [s * 0.45, -s * 0.32]], t = Math.max(0, Math.min(1, I.rampAt[0] + I.rampAt[1] * face)) * (I.ramp.length - 1), i = Math.min(I.ramp.length - 2, Math.floor(t)), f = t - i, a = I.ramp[i], b = I.ramp[i + 1];
  ctx.beginPath(); pts.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = 'rgba(' + ((a[0] + (b[0] - a[0]) * f) | 0) + ',' + ((a[1] + (b[1] - a[1]) * f) | 0) + ',' + ((a[2] + (b[2] - a[2]) * f) | 0) + ',' + I.a + ')'; ctx.fill(); ctx.strokeStyle = I.edge; ctx.lineWidth = I.edgeW; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s, 0); ctx.strokeStyle = I.spine; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,' + (I.top[0] + I.top[1] * Math.max(0, face)) + ')'; ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(s * 0.45, -s * 0.32); ctx.lineTo(-s * 0.6, -s * 0.3); ctx.lineTo(-s, 0); ctx.closePath(); ctx.fill();
}
function iceDustArt(scene) { // every picture of the look, once for the page
  const K = ICEDUST, D = ICEDUSTD, T = scene.textures, N = 2 * K.ice.bake + 6;
  for (let i = 0; i < K.ice.faces; i++) { if (T.exists(D.ice + i)) continue; const c = cineBgCanvas(N, N), x = c.getContext('2d'); x.translate(N / 2, N / 2); iceDustShard(x, K.ice.bake, iceDustStepFace(i)); T.addCanvas(D.ice + i, c); }
  if (!T.exists(D.glint)) T.addCanvas(D.glint, cineBgGlowCanvas(K.glint.color, false));
  if (!T.exists(D.soft)) T.addCanvas(D.soft, cineBgGlowCanvas([255, 255, 255], true));
  if (!T.exists(D.mote)) { const c = cineBgCanvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(8, 8, 7, 0, Math.PI * 2); x.fill(); T.addCanvas(D.mote, c); }
}
function iceDustHide(a, from) { for (let i = from || 0; i < a.length; i++) { const im = a[i]; if (im && im.visible) im.setVisible(false); } }
function iceDustIdle(Q) { if (!Q.shown) return; Q.shown = false; iceDustHide(Q.iceIm); iceDustHide(Q.dustIm); iceDustHide(Q.gl); iceDustHide(Q.en); Q.glN = 0; Q.enN = 0; Q.parted = 0; }
function iceDustFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let Q = hud.icedust; const C = scene.camp, cam = scene.cameras ? scene.cameras.main : null;
  const ok = !!C && !!cam && iceDustOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.add && !!scene.textures && !scene.mp && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1);
  const z = cam && cam.zoom > 0 ? cam.zoom : 1, cw = cam ? cam.width : 1280, ch = cam ? cam.height : 720, cx = cam ? cam.scrollX + cw / 2 : 0, cy = cam ? cam.scrollY + ch / 2 : 0, k = ok ? iceDustBand(C, cx, cy) * iceDustZoom(z) : 0;
  if (!(k > 0)) { if (Q) iceDustIdle(Q); return; }
  const K = ICEDUST, D = ICEDUSTD;
  if (!Q) { iceDustArt(scene); const F = iceDustField(); Q = hud.icedust = { ice: F.ice, dust: F.dust, iceIm: [], dustIm: [], gl: [], en: [], glN: 0, enN: 0, wakes: new Map(), parted: 0, shown: true }; D.pts = D.pts || new Float32Array(K.wake.ships * K.wake.pts * 2); }
  Q.shown = true;
  const t = C.t / 1000, hw = cw / 2 / z, hh = ch / 2 / z, ships = C.ships || [], E = K.engine, Wk = K.wake, pts = D.pts; let np = 0, nf = 0; const fl = Q.fl || (Q.fl = []);
  // the ships: each one's wake (its last few places) and its nozzle
  for (let i = 0; i < ships.length && nf < Wk.ships; i++) {
    const u = ships[i]; if (!u || !(u.hp > 0)) continue;
    let W = Q.wakes.get(u.id); if (!W) { W = { p: new Float32Array(Wk.pts * 2), n: 0, head: 0, at: -1e9 }; Q.wakes.set(u.id, W); }
    iceDustWakePush(W, u.x, u.y, C.t);
    if (Math.abs(u.x - cx) > hw + 200 || Math.abs(u.y - cy) > hh + 200) continue;
    for (let j = 0; j < W.n; j++) { pts[np * 2] = W.p[j * 2]; pts[np * 2 + 1] = W.p[j * 2 + 1]; np++; }
    const len = typeof CAMP === 'object' && CAMP && CAMP.size && CAMP.size[u.kind] && CAMP.size[u.kind].len > 0 ? CAMP.size[u.kind].len : (u.r || 14) * 2, rot = u.rot || 0;
    let f = fl[nf]; if (!f) f = fl[nf] = { x: 0, y: 0, c: 0 }; f.x = u.x - Math.cos(rot) * len * E.back; f.y = u.y - Math.sin(rot) * len * E.back; f.c = u.team === 'earth' ? E.earth : u.team === 'alien' ? E.alien : E.other; nf++;
  }
  // the dust: each mote where the wakes have pushed it
  const U = K.dust, P = D.p; let parted = 0;
  for (let i = 0; i < Q.dust.length; i++) {
    const d = Q.dust[i], x = iceDustAt(d.x, cx, 1, U.tile[0]), y = iceDustAt(d.y, cy, 1, U.tile[1]); let im = Q.dustIm[i];
    if (x < cx - hw - 4 || x > cx + hw + 4 || y < cy - hh - 4 || y > cy + hh + 4) { if (im && im.visible) im.setVisible(false); continue; }
    if (!im) { im = Q.dustIm[i] = scene.add.image(0, 0, D.mote).setDepth(U.depth).setTint(d.warm ? U.warmInt : U.coolInt); im.setDisplaySize(d.s * 2, d.s * 2); }
    iceDustPart(x, y, pts, np, P); if (P[0] || P[1]) parted++;
    im.x = x + P[0]; im.y = y + P[1]; im.alpha = (d.warm ? U.warmA : U.coolA) * k; if (!im.visible) im.setVisible(true);
  }
  Q.parted = parted;
  // (THE GLINT AND THE ENGINE'S LIGHT ARE IN THE PLAIN BLEND, 28 Dec 2026: an added light on the world camera's own layer darkened the whole square of its picture, a dark box
  // round the crystal. A soft round picture in the plain blend changes nothing where it is clear, so the light is only inside its own round shape.)
  // the ice: each crystal at the step of its face; a glint when the face is square to the sun; the engines' light on the ones near a nozzle
  const I = K.ice, G = K.glint; let gi = 0, ei = 0;
  for (let i = 0; i < Q.ice.length; i++) {
    const c = Q.ice[i], x = iceDustAt(c.x, cx, c.par, I.tile[0]), y = iceDustAt(c.y, cy, c.par, I.tile[1]), m = c.s * 3; let im = Q.iceIm[i];
    if (x < cx - hw - m || x > cx + hw + m || y < cy - hh - m || y > cy + hh + m) { if (im && im.visible) im.setVisible(false); continue; }
    const rot = c.rot + c.spin * t, face = iceDustFace(rot), key = D.ice + iceDustStep(face);
    if (!im) { im = Q.iceIm[i] = scene.add.image(x, y, key).setDepth(I.depth).setScale(c.s / I.bake); im._k = key; }
    if (im._k !== key) { im.setTexture(key); im._k = key; }
    im.x = x; im.y = y; im.rotation = rot; im.alpha = k; if (!im.visible) im.setVisible(true);
    const gl = iceDustGlint(face);
    if (gl > 0 && gi < G.cap) { let g = Q.gl[gi]; if (!g) g = Q.gl[gi] = scene.add.image(0, 0, D.glint).setDepth(G.depth); gi++; const r = c.s * G.k * gl + G.plus; g.x = x; g.y = y; g.setDisplaySize(r * 2, r * 2); g.alpha = Math.min(1, gl * k); if (!g.visible) g.setVisible(true); }
    for (let j = 0; j < nf && ei < E.cap; j++) { const f = fl[j], a = iceDustEngine(Math.hypot(f.x - x, f.y - y)); if (!(a > 0)) continue;
      let e = Q.en[ei]; if (!e) { e = Q.en[ei] = scene.add.image(0, 0, D.soft).setDepth(E.depth); e._c = -1; } ei++; if (e._c !== f.c) { e._c = f.c; e.setTint(f.c); }
      e.x = x; e.y = y; e.setDisplaySize(c.s * E.k * 2, c.s * E.k * 2); e.alpha = a * k; if (!e.visible) e.setVisible(true); }
  }
  iceDustHide(Q.gl, gi); iceDustHide(Q.en, ei); Q.glN = gi; Q.enN = ei;
}
