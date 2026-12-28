// ---------- EARTH AND THE MOON AT THE START: the picture (the rules and every number are src/homesky.js; the shared pieces are src/placekit.js and src/outpostart.js) ----------
// Once a frame (src/lookworld.js, after src/m1look.js's own frame), in the first part of Mission 1.1, with the cinematic backdrop up. Painted ONCE for the page as the battle
// begins: the big Earth (the backdrop's own world painter, with the thin ring of air drawn round its limb into the same picture) and the Moon. They, the Earth's soft blue
// glow, the city lights and the traffic are plain Images on the sky's camera, under the ships; the shipyard stands in the world where the Lunar Base's own picture stands
// (that picture is not drawn while the yard is). The limb and the small Earth of src/m1look.js are hidden each frame this look is up, after that file has placed them.
// With the switch off (?homesky=0, or cinebg or cinema off) nothing is made and what was made is put away: the start is src/m1look.js's again.
//   homeSkyFrame(scene, dt)     once a frame
const HOMESKYD = { e: [0, 0, 0], m: [0, 0, 0], s: [0, 0, 0, 0], earth: 'homesky-earth' };
function homeSkyEarth(scene) { // the Earth with its air: { key, R } or null
  const E = HOMESKY.earth, key = HOMESKYD.earth, S = cineBgPlanetSpec(E.world, E.id, E.world);
  if (!scene.textures.exists(key)) {
    const c = cineBgPut(S.N, cineBgPlanetPixels(S)); if (!c) return null;
    const x = c.getContext('2d'), k = S.R / E.r, m = S.N / 2; x.beginPath(); x.arc(m, m, S.R + E.air.out * k, 0, Math.PI * 2); x.arc(m, m, S.R + E.air.in * k, 0, Math.PI * 2, true); x.fillStyle = E.air.ink; x.fill();
    scene.textures.addCanvas(key, c);
  }
  return { key, R: S.R };
}
function homeSkyIdle(scene, Q) {
  if (!Q.shown) return; Q.shown = false; Q.k = 0;
  placeKitHide(Q.sky); placeKitHide(Q.ci); placeKitHide(Q.tr); outpostHide(Q.O);
  if (Q.st && Q.st.active !== false && Q.st.scene) Q.st.setAlpha(1); Q.st = null;
}
function homeSkyFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let Q = hud.homesky; const C = scene.camp, p = C ? homeSkyOf(C) : null;
  const can = !!p && homeSkyOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.add && !!scene.cameras && !!scene.textures && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1) && typeof cineBgPlanetTexture === 'function';
  const gone = can && typeof slipSkyGone === 'function' && slipSkyGone(C);   // the opening jump has gone: the home sky goes with it and does not come back (src/slipsky.js)
  const part = can && !gone && homeSkyPart(C);
  if (!can || (!Q && !part)) { if (Q) homeSkyIdle(scene, Q); return; }       // (nothing is made in any other battle, or with the switch off)
  const K = HOMESKY, D = HOMESKYD;
  if (!Q) Q = hud.homesky = { k: 0, sky: [], ci: [], tr: [], cities: homeSkyCities(), O: {}, st: null, earth: null, moon: null, shown: false, art: false };
  const k0 = Q.k;
  Q.k = homeSkyFade(Q.k, part, Math.max(0, Math.min(100, +dt || 0)));
  if (gone) Q.k = slipSkyFade(k0, Math.max(0, Math.min(100, +dt || 0)));
  if (!(Q.k > 0)) { homeSkyIdle(scene, Q); return; }
  if (!Q.art) { Q.art = true; Q.earth = homeSkyEarth(scene); Q.moon = cineBgPlanetTexture(scene, K.moon.world, K.moon.id, CINEBG.limb); }
  Q.shown = true;
  const V = placeKitView(scene), f = placeKitZoom(V.z) * Q.k, still = typeof cineBgReduced === 'function' && cineBgReduced(), t = still ? 0 : C.t / 1000, u = V.u;
  const M = hud.m1look; if (M && gone) { const sh = slipSkyShare(Q.k); if (M.moon && M.moon.visible) M.moon.setAlpha(M.moon.alpha * sh); if (M.earth && M.earth.visible) M.earth.setAlpha(M.earth.alpha * sh); } /* (the jump has gone: the road's own small Earth comes up as the home sky goes, src/slipsky.js) */ else if (M) { if (M.moon && M.moon.visible) M.moon.setVisible(false); if (M.earth && M.earth.visible) M.earth.setVisible(false); }   // the limb and the small Earth are not drawn while this look is
  // ---- the shipyard, where the Lunar Base's own picture stands (in the world) ----
  const st = placeKitStation(scene, p), at = st ? st : typeof campStationAt === 'function' ? campStationAt(p, 'luna', C.level) : { x: p.x + 70, y: p.y - 60 };
  if (Q.st && Q.st !== st && Q.st.active !== false && Q.st.scene) Q.st.setAlpha(1);
  Q.st = st;
  const Y = K.yard, far = Math.abs(at.x - V.mx) > V.cw / 2 / V.z + Y.cull || Math.abs(at.y - V.my) > V.ch / 2 / V.z + Y.cull;
  if (far) outpostHide(Q.O); else outpostDraw(scene, Q.O, 'luna', at.x, at.y, Y.s, t * Y.spin, t, Y.depth, Q.k);
  if (st) st.setAlpha(Q.O.arms ? 1 - Q.k : 1);
  if (!(f > 0.004)) { placeKitHide(Q.sky); placeKitHide(Q.ci); placeKitHide(Q.tr); return; }
  // ---- the sky: the Moon beyond, the Earth's glow, the Earth and its air, the city lights on its night side ----
  let im; const E = K.earth, Mo = K.moon, m = homeSkyAt(Mo, p, V.mx, V.my, V.z, u, t, D.m), e = homeSkyAt(E, p, V.mx, V.my, V.z, u, t, D.e), ex = V.cx + e[0], ey = V.cy + e[1], ER = e[2];
  if (Q.moon) { im = placeKitIm(Q.sky, 0, scene, Q.moon.key, Mo.depth, true, false); im.x = V.cx + m[0]; im.y = V.cy + m[1]; im.setScale(m[2] / Q.moon.R); im.alpha = f; }
  im = placeKitIm(Q.sky, 1, scene, placeKitGlow(scene, E.halo.color, false), E.halo.depth, true, true); im.x = ex; im.y = ey; im.setDisplaySize(ER * E.halo.k * 2, ER * E.halo.k * 2); im.alpha = E.halo.a * f;
  if (Q.earth) { im = placeKitIm(Q.sky, 2, scene, Q.earth.key, E.depth, true, false); im.x = ex; im.y = ey; im.setScale(ER / Q.earth.R); im.alpha = f; }
  const Ci = K.city, kc = placeKitGlow(scene, Ci.color, true), W2 = V.cx * 2, H2 = V.cy * 2;
  for (let i = 0; i < Q.cities.length; i++) { const c = Q.cities[i], x = ex + c.x * ER, y = ey + c.y * ER;
    if (x < -10 || x > W2 + 10 || y < -10 || y > H2 + 10) { const o = Q.ci[i]; if (o && o.visible) o.setVisible(false); continue; }
    im = placeKitIm(Q.ci, i, scene, kc, Ci.depth, true, true); im.x = x; im.y = y; im.alpha = Math.max(0, Math.min(1, homeSkyCityA(c, t))) * f; if (im._u !== u) { im._u = u; im.setDisplaySize(Ci.rx * 2 * u, Ci.ry * 2 * u); } }
  // ---- the yard's traffic, crossing the sky in its lanes (near the Moon only) ----
  const Tr = K.traffic, ta = f * Tr.a * placeKitNear(Math.hypot(p.x - V.mx, p.y - V.my), Tr.near[0], Tr.near[1]); let n = 0;
  if (ta > 0.004) for (let i = 0; i < Tr.n; i++) { const s = homeSkyShip(i, t, D.s), x = V.cx + s[0] * u, y = V.cy + s[1] * u, L = (Tr.L[0] + Tr.L[1] * i) * u;
    n = placeKitTraffic(Q.tr, n, scene, Tr.kinds[i % 2], x, y, s[2], L, Tr.thr, Tr.color, Tr.depth, true, ta, Tr.tail * u);
    im = placeKitIm(Q.tr, n++, scene, placeKitGlow(scene, Tr.lamp.colors[i % 2], true), Tr.depth + 0.001, true, true); im.x = x; im.y = y - Tr.lamp.up * u; im.setDisplaySize(Tr.lamp.r * 2 * u, Tr.lamp.r * 2 * u); im.alpha = s[3] * ta; }
  placeKitHide(Q.tr, n);
}
placeKitJoin('homeSkyFrame');
