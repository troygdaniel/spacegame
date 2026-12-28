// ---------- CERES AS A PLACE: the picture (the rules and every number are src/ceresplace.js; the shared pieces are src/placekit.js and src/outpostart.js) ----------
// Once a frame (src/lookworld.js), in a battle of a level that has Ceres, with the cinematic backdrop up. The big Ceres is the backdrop's own world painter, painted ONCE for the
// page; the lights, the dust and the haulers are pools of plain Images on the sky's camera (under the ships); the outpost stands where the Occator Works' own picture stands
// (that picture is not drawn while the outpost is, and comes back with the switch off); the near rocks are in the world, over the ships. Nothing is made in a frame after the
// first that needs it. With the switch off (?ceresplace=0, or cinebg or cinema off) nothing is made, and everything that was is put away and handed back.
//   ceresPlaceFrame(scene, dt)     once a frame
const CERESPLACED = { s: [0, 0, 0], p: [0, 0, 0, 0, 0], h: [0, 0, 0, 1], l: [0, 0] };
function ceresPlaceIdle(scene, Q) {
  if (!Q.shown) return; Q.shown = false;
  if (Q.sky && Q.sky.visible) Q.sky.setVisible(false); placeKitHide(Q.li); placeKitHide(Q.pu); placeKitHide(Q.ha); placeKitHide(Q.ne); outpostHide(Q.O);
  placeKitStand(scene, 'ceres', Q.p, 0);
  if (Q.st && Q.st.active !== false && Q.st.scene) Q.st.setAlpha(1); Q.st = null;
}
function ceresPlaceFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let Q = hud.ceresplace; const C = scene.camp, p = C ? ceresPlaceOf(C) : null;
  const on = !!p && ceresPlaceOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.add && !!scene.cameras && !!scene.textures && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1) && typeof cineBgPlanetTexture === 'function';
  if (!on) { if (Q) ceresPlaceIdle(scene, Q); return; }
  const K = CERESPLACE, D = CERESPLACED;
  if (!Q) Q = hud.ceresplace = { p, sky: null, tex: null, lights: ceresPlaceLights(), near: ceresPlaceNear(), li: [], pu: [], ha: [], ne: [], O: { tint: CERESPLACE.outpost.tint }, st: null, shown: false };
  Q.shown = true; Q.p = p;
  const V = placeKitView(scene), f = placeKitZoom(V.z), still = typeof cineBgReduced === 'function' && cineBgReduced(), t = still ? 0 : C.t / 1000, u = V.u;
  // ---- the outpost, where the Works' own picture stands (in the world) ----
  const st = placeKitStation(scene, p), at = st ? st : typeof campStationAt === 'function' ? campStationAt(p, 'ceres', C.level) : { x: p.x + 70, y: p.y - 60 }, ox = at.x, oy = at.y;
  if (Q.st && Q.st !== st && Q.st.active !== false && Q.st.scene) Q.st.setAlpha(1);
  Q.st = st;
  const cull = K.outpost.cull, far = Math.abs(ox - V.mx) > V.cw / 2 / V.z + cull || Math.abs(oy - V.my) > V.ch / 2 / V.z + cull;
  if (far) outpostHide(Q.O); else outpostDraw(scene, Q.O, 'ceres', ox, oy, K.outpost.s, t * K.outpost.spin, t, K.outpost.depth, 1);
  if (st) st.setAlpha(Q.O.arms ? 0 : 1);                                  // (its own picture is not drawn while ours can be)
  // ---- the big Ceres in the sky ----
  const S = ceresPlaceSky(p, V.mx, V.my, V.z, u, t, D.s), R = S[2], seen = f > 0.004 && Math.abs(S[0]) < V.hw + R * 1.1 && Math.abs(S[1]) < V.hh + R * 1.1;
  placeKitStand(scene, 'ceres', p, f);                                    // Ceres' own small disc is not drawn while the big one stands in for it
  if (!Q.tex && (seen || ceresPlaceHome(C))) Q.tex = cineBgPlanetTexture(scene, K.world, 'ceres', K.world);   // painted once for the page: as the battle begins when the mission is Ceres' own, else when it first comes into the sky
  if (!seen) { if (Q.sky && Q.sky.visible) Q.sky.setVisible(false); placeKitHide(Q.li); placeKitHide(Q.pu); placeKitHide(Q.ha); }
  else {
    const px = V.cx + S[0], py = V.cy + S[1];
    if (Q.tex) { if (!Q.sky) Q.sky = scene.add.image(0, 0, Q.tex.key).setScrollFactor(0).setDepth(K.sky.depth); Q.sky.setScale(R / Q.tex.R); Q.sky.x = px; Q.sky.y = py; Q.sky.alpha = f; if (!Q.sky.visible) Q.sky.setVisible(true); }
    // the claims' lamps and the salt flats
    const Lk = K.lights, kc = placeKitGlow(scene, Lk.claim.color, true), kf = placeKitGlow(scene, Lk.flat.color, true);
    for (let i = 0; i < Q.lights.length; i++) { const l = Q.lights[i], x = px + l.x * R, y = py + l.y * R;
      if (x < -20 || x > V.cx * 2 + 20 || y < -20 || y > V.cy * 2 + 20) { const im = Q.li[i]; if (im && im.visible) im.setVisible(false); continue; }
      const im = placeKitIm(Q.li, i, scene, l.salt ? kf : kc, Lk.depth, true, true); im.x = x; im.y = y; im.alpha = Math.max(0, Math.min(1, ceresPlaceLightA(l, t))) * f;
      if (im._u !== u) { im._u = u; if (l.salt) im.setDisplaySize(Lk.flat.rx * 2 * u, Lk.flat.ry * 2 * u); else im.setDisplaySize(Lk.claim.r * 2 * u, Lk.claim.r * 2 * u); } }
    // dust rising from the workings
    const P = K.plumes, kp = placeKitGlow(scene, P.color, false); let n = 0;
    for (let i = 0; i < P.sites; i++) for (let k = 0; k < P.puffs; k++) { const q = ceresPlacePuff(i, k, t, D.p), im = placeKitIm(Q.pu, n++, scene, kp, P.depth, true, false);
      im.x = px + q[0] * R + P.drift[0] * q[2] * u; im.y = py + q[1] * R + P.drift[1] * q[2] * u; im.setDisplaySize(q[3] * 2 * u, q[3] * 2 * u); im.alpha = q[4] * f; }
    // the haulers, between the outpost (where it is on the screen) and the ground
    const H = K.haul, ax = V.cx + (ox - V.mx) * V.z, ay = V.cy + (oy - V.my) * V.z; n = 0;
    for (let i = 0; i < H.n; i++) { const g = ceresPlaceLanding(i, D.l), w = ceresPlaceHaul(i, t, ax, ay, px + g[0] * u, py + g[1] * u, D.h);
      n = placeKitTraffic(Q.ha, n, scene, H.kind, w[0], w[1], w[2], H.L * u * w[3], H.thr, H.color, H.depth, true, H.a * f, H.tail * u * w[3]); }
    placeKitHide(Q.ha, n);
  }
  // ---- in front of the ships, only while the fight is flown: a few big dark soft rocks that slide past ----
  const N = K.near, nk = placeKitFront(scene) && typeof touchRocksNearKey === 'function' ? placeKitNear(Math.hypot(p.x - V.mx, p.y - V.my), N.reach[0], N.reach[1]) * placeKitStep(N.zoom[0], N.zoom[1], V.z) : 0;
  if (!(nk > 0.004)) { placeKitHide(Q.ne); return; }
  const hw = V.cw / 2 / V.z, hh = V.ch / 2 / V.z;
  for (let i = 0; i < Q.near.length; i++) {
    const q = Q.near[i], x = ceresPlaceNearAt(q.x, V.mx, N.tile[0]), y = ceresPlaceNearAt(q.y, V.my, N.tile[1]), m = q.r * 1.3 + 30, a = nk * ceresPlaceNearA(Math.hypot(x - V.mx, y - V.my), q.r, V.z); let im = Q.ne[i];
    if (!(a > 0.004) || x + m < V.mx - hw || x - m > V.mx + hw || y + m < V.my - hh || y - m > V.my + hh) { if (im && im.visible) im.setVisible(false); continue; }
    if (!im) { const key = touchRocksNearKey(scene, q); if (!key) break; im = Q.ne[i] = scene.add.image(x, y, key).setDepth(N.depth).setScale(1 / TOUCHROCKS.near.bake); }
    im.x = x; im.y = y; im.rotation = q.rot + q.spin * t; im.alpha = a; if (!im.visible) im.setVisible(true);
  }
}
placeKitJoin('ceresPlaceFrame');
