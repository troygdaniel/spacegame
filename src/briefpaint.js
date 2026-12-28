// ---------- The briefing map, painted (look build, mock 8; Troy, 28 Dec 2026) ----------
// The briefing's map (src/walkinbriefdraw.js) was a flat dark panel: places as dots, a cyan road, dashed rings. With this switch on it sits in the same sky as the flight:
//   the nebula, wisps and stars behind the map (drifting slowly), under a dark wash so every line still reads;
//   each place a small lit world (the flight's own painted world for it) with a soft light round it, over its dot;
//   the road in warm amber with a glow under the part that is drawn, and the cruiser (with her transport, where the mission has one) moving along it, an engine light behind her;
//   a pink halo where the briefing has marked a threat, and three pirate skiffs circling in it.
// NOTHING OF THE MAP IS TAKEN AWAY. The map's own painter still draws everything it drew (the grid, the dots, the road and its arrows, every ring, every label, the scan line, the words, the beats' dots and
// the keys): this file puts a sky under that drawing and a few pictures over it. Its three hooks in the painter are one line each; with the switch off, or in plain Node, each does nothing and the map is the
// map as it was. The page's heading, bands and keys are not touched (they are drawn over all of this).
// Every picture is painted once (src/cinestill.js) and kept as a texture; a frame only moves and fades them. Source-over and additive lights only.
//   briefPaintOn()                          is the switch on
//   briefPaintPlan(plan, n, v, clock, F, convoy)   PURE: what is over the map now: { skyX, worlds, halos, skiffs, ship, tow, glow } in the frame's px
//   briefPaintOpen(s, w, own)               the painter's hook as a briefing opens: makes the pictures (own(o, depth) is the painter's way of keeping an object)
//   briefPaintUnder(w, g)                   its hook before the grid: with the look on, the flat panel just queued on g is dropped (the sky shows) and the road is amber
//   briefPaintFrame(s, w, n, v)             its hook at the end of a frame: places the pictures
const BRIEFPAINT = {
  under: -0.5, over: 0.5,                              // depths, from the map's own drawing (WALKINBRIEFLOOK.depth)
  sky: { neb: 0.62, wisp: 0.35, stars: 0.9, wash: 'rgba(2,6,10,0.35)', drift: 120, rate: 0.05 },   // the mock's strengths; px the cloud drifts and how fast (radians a second of a slow swing)
  world: { R: 60, grow: 5, min: 9, light: 2.4, a: 0.12, earth: [96, 170, 255], other: [255, 214, 170], pool: 18 },   // a world's picture (px radius in its canvas), how far it reaches past its dot (over the dot's thin ring), its soft light
  route: { col: 0xffc882, glow: 0xffbe6e, a: 0.18, w: 9 },                                           // the road: warm amber, a wide soft line under the drawn part
  ship: { L: 44, tow: 26, speed: 0.05, off: 17, back: 4, light: [111, 214, 255], lightA: 0.6, lw: 16, lh: 4 },   // the cruiser on the road: px long, her transport, a lap of the drawn road every 20 s
  halo: { col: [255, 111, 168], a: 0.28, k: 1.15, pulse: 0.1, rate: 2.4, pool: 4, show: 0.02 },      // the threat's halo: pink, a little wider than the dashed ring, breathing
  skiff: { n: 3, L: 18, rate: 0.8, step: 2.1, rx: 0.45, ry: 0.33, min: 16, max: 64, show: 0.3 },     // the pirates in it: how many, px long, their orbit as a share of the ring
  names: 'rgba(255,170,90,0.6)',                                                                     // the soft light behind a place's name
  was: null                                                                                          // the road's own colour, kept while the look has it amber
};
function briefPaintOn() { return typeof campFeatureOn === 'function' && campFeatureOn('briefpaint'); }

// ---- what is over the map (pure) ----
function briefPaintPlan(plan, n, v, clock, F, convoy) {
  const K = BRIEFPAINT, t = +clock || 0, pt = (x, y) => ({ x: F.x + F.w / 2 + (x - v.cx) * v.s, y: F.y + F.h / 2 + (y - v.cy) * v.s });
  const inF = (q, m) => q.x >= F.x + m && q.x <= F.x + F.w - m && q.y >= F.y + m && q.y <= F.y + F.h - m;
  const worlds = []; Object.keys(plan.places || {}).forEach(id => {
    const p = plan.places[id]; if (!p || p.hidden) return; const q = pt(p.x, p.y); if (!inF(q, 8)) return;   // (the painter's own rule for a dot: a world is only where a dot is)
    const star = p.kind === 'star', r0 = Math.max(star ? 6 : 4, (p.r || 60) * v.s);
    worlds.push({ id, x: q.x, y: q.y, r: Math.max(K.world.min, r0 + K.world.grow), star });
  });
  const marks = typeof tidyBriefMarks === 'function' ? tidyBriefMarks(n.marks || []) : (n.marks || []), halos = [], skiffs = [], pulse = 0.5 + 0.5 * Math.sin(t * K.halo.rate);
  marks.forEach(m => {
    if (m.kind !== 'threat' || !(m.a > K.halo.show) || halos.length >= K.halo.pool) return;
    const q = pt(m.x, m.y), r = Math.max(12, m.r * v.s); halos.push({ x: q.x, y: q.y, r: r * K.halo.k * (1 + K.halo.pulse * pulse), a: K.halo.a * Math.min(1, m.a) });
    if (m.a > K.skiff.show) for (let i = 0; i < K.skiff.n; i++) { const a = t * K.skiff.rate + i * K.skiff.step + halos.length, rx = Math.max(K.skiff.min, Math.min(K.skiff.max, r * K.skiff.rx)), ry = rx * K.skiff.ry / K.skiff.rx; skiffs.push({ x: q.x + Math.cos(a) * rx, y: q.y + Math.sin(a) * ry, rot: a + Math.PI / 2, a: Math.min(1, m.a) }); }
  });
  const road = plan.road, A = road ? pt(road.a.x, road.a.y) : null, B = road ? pt(road.b.x, road.b.y) : null, route = Math.max(0, Math.min(1, +n.route || 0));
  let ship = null, tow = null, glow = null;
  if (A && B) {
    const f = ((t * K.ship.speed) % 1) * route, rot = Math.atan2(B.y - A.y, B.x - A.x), c = Math.cos(rot), s = Math.sin(rot), x = A.x + (B.x - A.x) * f, y = A.y + (B.y - A.y) * f;
    if (inF({ x, y }, 4)) { ship = { x, y, rot, lx: x - c * K.ship.L * 0.55, ly: y - s * K.ship.L * 0.55 }; if (convoy) tow = { x: x - c * K.ship.back + s * K.ship.off, y: y - s * K.ship.back - c * K.ship.off, rot }; }
    if (route > 0) glow = { ax: A.x, ay: A.y, bx: A.x + (B.x - A.x) * route, by: A.y + (B.y - A.y) * route, a: K.route.a };
  }
  return { skyX: K.sky.drift * (0.5 - 0.5 * Math.cos(t * K.sky.rate)), worlds, halos, skiffs, ship, tow, glow };
}

// ---- the pictures ----
function briefPaintTex(s, key, make) { // a canvas the look paints once, as a texture of the game; '' when it cannot be made
  try { if (s.textures.exists(key)) return key; const c = make(); if (!c) return ''; s.textures.addCanvas(key, c); return key; } catch (e) { return ''; }
}
function briefPaintSky(s) {
  const K = BRIEFPAINT, F = WALKINBRIEF.frame, w = F.w + K.sky.drift, h = F.h;
  return briefPaintTex(s, 'briefpaint-sky', () => { const c = cineBgCanvas(w, h), x = c.getContext('2d'); if (!cineStillSkyDraw(x, 0, 0, w, h, { neb: K.sky.neb, wisp: K.sky.wisp, stars: K.sky.stars })) return null; x.fillStyle = K.sky.wash; x.fillRect(0, 0, w, h); return c; });
}
function briefPaintWorldKey(s, p, id) { const K = BRIEFPAINT; return briefPaintTex(s, 'briefpaint-world-' + id + '-' + ((p && p.kind) || 'rock'), () => { const wd = cineStillWorld(p, id, K.world.R); return wd ? wd.c : null; }); }
function briefPaintGlowKey(s, col, hard) { return briefPaintTex(s, 'briefpaint-glow-' + col.join('-') + (hard ? 'h' : 's'), () => cineStillGlow(col, hard)); }
function briefPaintShipKey(s, kind, side, L) { return briefPaintTex(s, 'briefpaint-ship-' + kind + '-' + L, () => cineStillShip(kind, { side, rot: 0, L })); }

function briefPaintOpen(s, w, own) {
  const K = BRIEFPAINT; if (!w || !briefPaintOn() || typeof cineStillOk !== 'function' || !cineStillOk()) return false;
  if (!s || !s.textures || typeof s.textures.addCanvas !== 'function' || !s.add || typeof s.add.image !== 'function' || typeof own !== 'function' || typeof Phaser !== 'object' || !Phaser.BlendModes) return false;
  try {
    const sky = briefPaintSky(s); if (!sky) return false;
    const D = WALKINBRIEFLOOK.depth, F = WALKINBRIEF.frame, ADD = Phaser.BlendModes.ADD, plan = w.plan || {}, B = { on: true, worlds: [], lights: [], halos: [], skiffs: [], kinds: {} };
    B.sky = own(s.add.image(F.x, F.y, sky).setOrigin(0, 0), D + K.under); B.sky.setCrop(0, 0, F.w, F.h);
    B.glow = own(s.add.graphics(), D + K.over).setBlendMode(ADD);
    const soft = briefPaintGlowKey(s, K.world.other, false), blue = briefPaintGlowKey(s, K.world.earth, false), pink = briefPaintGlowKey(s, K.halo.col, false), eng = briefPaintGlowKey(s, K.ship.light, true);
    const img = (key, d, add) => { const o = own(s.add.image(0, 0, key).setVisible(false), d); if (add) o.setBlendMode(ADD); return o; };
    if (pink) for (let i = 0; i < K.halo.pool; i++) B.halos.push(img(pink, D + K.over, true));
    const ids = Object.keys(plan.places || {}).filter(id => plan.places[id] && !plan.places[id].hidden).slice(0, K.world.pool);
    ids.forEach(id => { const p = plan.places[id], key = briefPaintWorldKey(s, p, id); if (!key) return; B.kinds[id] = { key, R: K.world.R, half: s.textures.get(key).getSourceImage().width / 2 }; });
    for (let i = 0; i < ids.length; i++) { B.lights.push(soft ? img(soft, D + K.over, true) : null); B.worlds.push(img(sky, D + K.over + 0.01, false)); }
    B.softKey = soft; B.blueKey = blue;
    const skiff = briefPaintShipKey(s, 'skiff', 'foe', K.skiff.L); if (skiff) for (let i = 0; i < K.halo.pool * K.skiff.n; i++) B.skiffs.push(img(skiff, D + K.over + 0.02, false));
    const row = typeof campMissionRow === 'function' ? campMissionRow(plan.level, plan.i) : null; B.convoy = !!(row && Array.isArray(row.convoys) && row.convoys.length);
    const tow = B.convoy ? briefPaintShipKey(s, 'freighter', 'protect', K.ship.tow) : '', car = briefPaintShipKey(s, 'carrier', 'friend', K.ship.L);
    B.eng = eng ? img(eng, D + K.over + 0.03, true) : null; B.tow = tow ? img(tow, D + K.over + 0.04, false) : null; B.ship = car ? img(car, D + K.over + 0.05, false) : null;
    (w.names || []).forEach(t => { if (t && typeof t.setShadow === 'function') t.setShadow(0, 0, K.names, 8, false, true); });
    w.bp = B; return true;
  } catch (e) { w.bp = null; return false; }
}
function briefPaintLive(w) { const B = w && w.bp; return !!B && B.on === true && briefPaintOn() ? B : null; }
function briefPaintRoad(on) { // the road's colour in the map's own table: amber while the look is up, its own again when it is not
  const K = BRIEFPAINT, L = typeof WALKINBRIEFLOOK === 'object' ? WALKINBRIEFLOOK : null; if (!L) return;
  if (on) { if (K.was === null) K.was = L.route; L.route = K.route.col; } else if (K.was !== null) { L.route = K.was; K.was = null; }
}
function briefPaintUnder(w, g) {
  const B = briefPaintLive(w); briefPaintRoad(!!B); if (!B) return false;
  if (g && typeof g.clear === 'function') g.clear();   // the flat ground and panel the painter has just queued: the sky is the ground now (the bands above and under the map are drawn over it as ever)
  return true;
}
function briefPaintHide(B) { [B.sky, B.glow, B.eng, B.tow, B.ship].concat(B.worlds, B.lights, B.halos, B.skiffs).forEach(o => { if (o && typeof o.setVisible === 'function') o.setVisible(false); }); }
function briefPaintFrame(s, w, n, v) {
  const B0 = w && w.bp; if (!B0 || B0.on !== true) return false;
  const B = briefPaintLive(w); if (!B) { briefPaintHide(B0); return false; }
  const K = BRIEFPAINT, F = WALKINBRIEF.frame, P = briefPaintPlan(w.plan, n, v, w.clock, F, B.convoy), put = (o, x, y, sz, a, rot) => { if (!o) return; o.setVisible(true).setPosition(x, y).setDisplaySize(sz, sz).setAlpha(a); if (rot !== undefined) o.setRotation(rot); };
  B.sky.setVisible(true).setPosition(F.x - P.skyX, F.y).setCrop(P.skyX, 0, F.w, F.h);
  B.glow.setVisible(true).clear(); if (P.glow) B.glow.lineStyle(K.route.w, K.route.glow, P.glow.a).lineBetween(P.glow.ax, P.glow.ay, P.glow.bx, P.glow.by);
  for (let i = 0; i < B.worlds.length; i++) {
    const q = P.worlds[i], k = q ? B.kinds[q.id] : null, im = B.worlds[i], li = B.lights[i];
    if (!q || !k) { im.setVisible(false); if (li) li.setVisible(false); continue; }
    if (im.texture.key !== k.key) im.setTexture(k.key);
    const sz = 2 * k.half * q.r / k.R; put(im, q.x, q.y, sz, 1);
    if (li) { const key = q.id === 'earth' && B.blueKey ? B.blueKey : B.softKey; if (li.texture.key !== key) li.setTexture(key); put(li, q.x, q.y, q.r * K.world.light * 2, K.world.a); }
  }
  B.halos.forEach((o, i) => { const h = P.halos[i]; if (h) put(o, h.x, h.y, h.r * 2, h.a); else o.setVisible(false); });
  B.skiffs.forEach((o, i) => { const q = P.skiffs[i]; if (q) { o.setVisible(true).setPosition(q.x, q.y).setRotation(q.rot).setAlpha(q.a); } else o.setVisible(false); });
  if (P.ship) {
    if (B.eng) { B.eng.setVisible(true).setPosition(P.ship.lx, P.ship.ly).setDisplaySize(K.ship.lw * 2, K.ship.lh * 2).setRotation(P.ship.rot).setAlpha(K.ship.lightA); }
    if (B.tow) { if (P.tow) B.tow.setVisible(true).setPosition(P.tow.x, P.tow.y).setRotation(P.tow.rot); else B.tow.setVisible(false); }
    if (B.ship) B.ship.setVisible(true).setPosition(P.ship.x, P.ship.y).setRotation(P.ship.rot);
  } else [B.eng, B.tow, B.ship].forEach(o => { if (o) o.setVisible(false); });
  return true;
}
