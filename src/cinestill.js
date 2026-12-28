// ---------- Painted stills for the screens: the flight's own painters, kept as plain canvases (look build, 28 Dec 2026) ----------
// The screens that are not the flight (the mission won page: src/woncomic.js; the briefing map: src/briefpaint.js) show the same sky, worlds and ships as the flight. This file makes each picture ONCE with the
// flight's own painters (src/cinebgart.js: the nebula, the stars, a world; src/paintships.js: a ship) and keeps the canvas; nothing is painted in a frame. It reads no switch and changes nothing by itself: with
// nobody calling it, it does nothing. In plain Node (no page) every maker answers null and every draw answers false.
//   cineStillOk()                              is there a page to paint on, and the painters
//   cineStillSky()                             { neb, wisp, st1 }: the cloud, the wisps, a tile of stars (canvases), or null
//   cineStillSkyDraw(ctx, x, y, w, h, o)       the sky in a rectangle; o { ox, oy (px the cloud has drifted), neb, wisp, stars (strengths; the table's when left out) }
//   cineStillWorld(p, id, R)                   { c, R }: a world's picture, R px its radius in the canvas (p: the place: kind, seed, r), or null
//   cineStillWorldDraw(ctx, w, x, y, r)        that picture, r px its radius on the page
//   cineStillShip(kind, o)                     a ship's canvas: o { side, pilot, rot, L (px, the hull's length) }, or null (a kind with no painter)
//   cineStillShipDraw(ctx, kind, o)            the ship at o.x, o.y heading o.rot
//   cineStillGlow(col, hard)                   a round light's canvas ([r, g, b]; hard: a white core)
//   cineStillGlowDraw(ctx, x, y, rx, ry, col, a, hard, rot)   the light, added to what is there
const CINESTILL = {
  bg: '#02050b',                              // the sky's own dark (CINEBG.bg)
  neb: 0.84, wisp: 0.6, stars: 0.95,          // the layers' strengths in the flight (CINEBG.layers)
  nebSpan: 1.5, wispSpan: 1.9,                // a tile's width as a share of the rectangle's longer side (the flight's)
  maxShips: 400,                              // ship pictures kept (a ship that turns asks for one a heading)
  ok: null, sky: null, worlds: {}, ships: {}, nShips: 0, glows: {}
};
function cineStillOk() {
  const S = CINESTILL; if (S.ok !== null) return S.ok;
  let ok = false; try { ok = typeof cineBgCanvas === 'function' && typeof cineBgPut === 'function' && !!cineBgCanvas(1, 1); } catch (e) { ok = false; }
  return (S.ok = ok);
}
function cineStillSky() {
  const S = CINESTILL; if (S.sky) return S.sky;
  if (!cineStillOk() || typeof cineBgNebulaPixels !== 'function' || typeof cineBgStarCanvas !== 'function' || typeof CINEBG !== 'object') return null;
  try { const K = CINEBG; S.sky = { neb: cineBgPut(K.neb.n, cineBgNebulaPixels(K.neb.n, K.neb.seed, false)), wisp: cineBgPut(K.wisp.n, cineBgNebulaPixels(K.wisp.n, K.wisp.seed, true)), st1: cineBgStarCanvas(K.stars[0]) }; } catch (e) { S.sky = null; }
  return S.sky;
}
function cineStillSkyDraw(ctx, x, y, w, h, o) {
  const S = CINESTILL, A = cineStillSky(); o = o || {};
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = S.bg; ctx.fillRect(x, y, w, h);
  if (A) {
    const m = Math.max(w, h), ox = +o.ox || 0, oy = +o.oy || 0, n = m * S.nebSpan, v = m * S.wispSpan;
    ctx.globalAlpha = o.neb === undefined ? S.neb : o.neb; ctx.drawImage(A.neb, x - (n - w) / 2 - ox, y - (n - h) / 2 - oy, n, n);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = o.wisp === undefined ? S.wisp : o.wisp; ctx.drawImage(A.wisp, x - (v - w) / 2 - ox * 1.6, y - (v - h) / 2 - oy * 1.6, v, v);
    ctx.globalAlpha = o.stars === undefined ? S.stars : o.stars; for (let sx = x; sx < x + w; sx += A.st1.width) for (let sy = y; sy < y + h; sy += A.st1.height) ctx.drawImage(A.st1, sx, sy);
  }
  ctx.restore(); return !!A;
}
function cineStillWorld(p, id, R) {
  const S = CINESTILL, nm = String(id || (p && p.id) || 'x'), k = nm + '|' + ((p && p.kind) || '') + '|' + ((p && p.seed) | 0) + '|' + R; if (k in S.worlds) return S.worlds[k];
  let w = null;
  try {
    if (cineStillOk() && typeof cineBgPlanetSpec === 'function' && typeof cineBgPlanetPixels === 'function') {
      const ring = !!p && p.kind === 'ringed', Q = cineBgPlanetSpec(p || { kind: 'rock', seed: 1, r: 60 }, nm, { R, pad: ring ? CINEBG.planet.ringPad : CINEBG.planet.pad });
      w = { c: cineBgPut(Q.N, cineBgPlanetPixels(Q)), R: Q.R };
    }
  } catch (e) { w = null; }
  return (S.worlds[k] = w);
}
function cineStillWorldDraw(ctx, w, x, y, r) { if (!w || !w.c) return false; const s = w.c.width * r / w.R; ctx.drawImage(w.c, x - s / 2, y - s / 2, s, s); return true; }
function cineStillShip(kind, o) {
  const S = CINESTILL; o = o || {};
  if (!cineStillOk() || typeof paintShipsDraw !== 'function' || typeof paintShipsHas !== 'function' || !paintShipsHas(kind)) return null;
  const f = { pilot: o.pilot || null, side: o.side || 'friend', leader: false, ace: false, head: paintShipsHeadStep(o.rot || 0), bank: 0, dmg: 0, tstep: 0, L: Math.max(2, Math.round((+o.L || 40) / 2) * 2) }, key = paintShipsKey(kind, f);
  if (key in S.ships) return S.ships[key];
  let c = null;
  try { const w = Math.ceil(f.L * 1.3 / 2) * 2; c = cineBgCanvas(w, w); if (!paintShipsDraw(c.getContext('2d'), w, kind, f)) c = null; } catch (e) { c = null; }
  if (S.nShips >= S.maxShips) { S.ships = {}; S.nShips = 0; }
  S.nShips++; return (S.ships[key] = c);
}
function cineStillShipDraw(ctx, kind, o) {
  const c = cineStillShip(kind, o); if (!c) return false;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); if (o.a !== undefined) ctx.globalAlpha = o.a; ctx.drawImage(c, -c.width / 2, -c.height / 2); ctx.restore(); return true;
}
function cineStillGlow(col, hard) {
  const S = CINESTILL, k = (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + (hard ? 'h' : 's'); if (k in S.glows) return S.glows[k];
  let g = null; try { if (cineStillOk() && typeof cineBgGlowCanvas === 'function') g = cineBgGlowCanvas(col, !hard); } catch (e) { g = null; }
  return (S.glows[k] = g);
}
function cineStillGlowDraw(ctx, x, y, rx, ry, col, a, hard, rot) {
  if (!(a > 0.004) || !(rx > 0.2) || !(ry > 0.2)) return false; const g = cineStillGlow(col, hard); if (!g) return false;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(g, -rx, -ry, rx * 2, ry * 2); ctx.restore(); return true;
}
