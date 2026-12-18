// ---------- Health on the HUD, nothing round the ships (card space-game-hud-health-bars; Troy, 4 Dec 2026: "im rethinking the circle altogether. its really getting in the way of seeing the gorgeous fighter movements. what about shield + hull info at the bottom center, so its easy to see for the current target? for the ones not selected, thinner circles perhaps?") ----------
// Shield and hull are read from the HUD, not from rings: (1) NO bars for an enemy or any target (Troy, seeing the first lane: delete the Skiff bar; the hostile card at the top right is the target's); (2) the ship he FLIES (a fighter with C, else the cruiser) gets the same two bars to its left: the block is ONE bar block in the MIDDLE of the screen's width (Troy: it was off centre), just above the key strip at H-35; thick bars with the numbers, and a bar that drops flashes white (the lost part shows and shrinks);
// (3) every other ship has no ring: a THIN ring flashes round it for about a second when it is hit or its shield breaks, then fades. The heading arrow (src/campheading.js) is not touched. While the bars are on and 'Always-on ring' is off (the default), the quiet ring and the hull arcs
// (src/campheading.js, src/shiplookmarks.js) are not drawn; turn 'Always-on ring' on and the old rings come back as they were. Drawing only: nothing here is read by the sim; the Long Haul is untouched. The bars are in SCREEN pixels (CAMP.hud is the screen, not the zoom).
//   N panel (src/camptune.js): 'Health bars' (CAMP.flags.healthbars, on), 'Hit flash ring' (CAMP.flags.hitflash, on), 'Health bar size' (CAMP.healthbars.size, 1; 0.5 to 2), 'Always-on ring' (CAMP.flags.alwaysring, off)
//   campHealthBarsOn() / campHealthRingsOff()   the switches: the bars are on; the old rings are not drawn (bars on and the always-on ring off)
//   campHealthRows(C, u)        PURE: what the bars show: { name, shield: { share, now, max } | null, hull: { share, now, max } } for a ship, or null
//   campHealthGeom(size, which)  PURE: the places in screen px: { x, y (top), w, h, barH, gap } for 'centre' (the target) and 'left' (my ship)
//   campHealthFlash(t0, now)     PURE: 0..1, the hit ring's strength, 1 at the hit, 0 after CAMPHEALTH.flashMs
//   campHealthSync(scene)        once a frame: the bars, the names and the flash rings
const CAMPHEALTH = { flashMs: 1000, flashA: 0.8, flashW: 1, ringK: 0.9, ringPad: 6, w: 200, barH: 11, gap: 4, nameH: 17, bottom: 76, dropMs: 700, back: 0.45, backA: 0.55, depth: 64.5, ringDepth: 3.5, shieldColor: 0x7fe9ff, textGap: 8, cruiserWord: true }; // (textGap: px kept between the name and the numbers over the bars; cruiserWord: the cruiser's bars are named Cruiser, below)
// THE CRUISER'S BARS SAY "Cruiser" (card space-game-bars-label-cruiser; Troy, 12 Dec 2026: not "Carrier 1", which is the ship's kind and number in the code: the game calls her the cruiser everywhere else). The word is the corner title's
// (camp.corner.cruiser, written as a word: src/camporderline.js). CAMPHEALTH.cruiserWord false: the old name. The target's bars under his own (src/camptbars.js) ask here too.
const campHealthCruiserName = u => (CAMPHEALTH.cruiserWord && u && u.kind === 'carrier' && u.team === 'earth' ? (typeof campOrderLineCruiser === 'function' ? campOrderLineCruiser() : 'Cruiser') : '');
const campCircles = () => typeof campFlag === 'function' ? campFlag('circles') : false; // 'Circles round items': every ring round a ship, pod, outpost or target is off unless this is on (card space-game-hud-health-bars)
const campHealthBarsOn = () => typeof campFlag === 'function' ? campFlag('healthbars') : false;
const campHealthRingsOff = () => campHealthBarsOn() && !(typeof campFlag === 'function' && campFlag('alwaysring'));
const campHealthSize = () => { const H = typeof CAMP === 'object' && CAMP && CAMP.healthbars, v = H ? Number(H.size) : NaN; return v > 0 ? v : 1; };
function campHealthRows(C, u) {
  if (!C || !u) return null;
  const h = typeof campTdispHull === 'function' ? campTdispHull(u) : null, s = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null;
  if (!h || !(h.max > 0)) return null;
  const one = o => ({ share: Math.max(0, Math.min(1, o.max > 0 ? o.now / o.max : 0)), now: o.now, max: o.max });
  return { name: campHealthCruiserName(u) || (typeof campTdispName === 'function' ? campTdispName(u) : String(u.kind || '')), shield: s && s.max > 0 ? one(s) : null, hull: one(h) };
}
function campHealthGeom(size, which) {
  const K = CAMPHEALTH, sz = size > 0 ? size : 1, w = Math.round(K.w * sz), barH = Math.max(3, Math.round(K.barH * sz)), gap = Math.max(2, Math.round(K.gap * sz)), nameH = Math.round(K.nameH * Math.min(sz, 1.4));
  const Wd = typeof W === 'number' ? W : 1280, h = nameH + barH * 2 + gap, x = Math.round(Wd / 2 - w / 2), y = (typeof H === 'number' ? H : 720) - K.bottom - h;
  return { x, y, w, h, barH, gap, nameH };
}
const campHealthFlash = (t0, now, ms) => { const K = CAMPHEALTH, d = now - t0, L = ms > 0 ? ms : K.flashMs; return d >= 0 && d < L ? 1 - d / L : 0; };
function campHealthBars(g, tx, G, rows, M, now, hullColor) { // (hullColor: the hull bar's colour when it is not the health colour: the target's block under his own, src/camptbars.js) // one block: the name and the numbers over the shield bar over the hull bar; a bar that drops flashes bright, the lost part shows white and shrinks away
  const K = CAMPHEALTH, col = typeof slookHullColor === 'function' ? slookHullColor : () => 0x4fe0a6;
  const bar = (y, r, color, kind) => {
    const was = M && M[kind + 'w'] != null ? M[kind + 'w'] : r.share, f = M && M[kind + 't'] != null ? campHealthFlash(M[kind + 't'], now, K.dropMs) : 0;
    g.fillStyle(0x02060d, 0.78); g.fillRect(G.x - 1, y - 1, G.w + 2, G.barH + 2);
    g.fillStyle(0x2a3a4a, 0.6); g.fillRect(G.x, y, G.w, G.barH);
    if (f > 0 && was > r.share) { g.fillStyle(0xffffff, 0.9 * f); g.fillRect(G.x + Math.round(G.w * r.share), y, Math.max(1, Math.round(G.w * (was - r.share))), G.barH); }
    if (r.share > 0) { g.fillStyle(f > 0 ? 0xffffff : color, 0.98); g.fillRect(G.x, y, Math.max(2, Math.round(G.w * r.share)), G.barH); if (f > 0) { g.fillStyle(color, 1 - f); g.fillRect(G.x, y, Math.max(2, Math.round(G.w * r.share)), G.barH); } }
    if (f > 0) { g.lineStyle(2, 0xffffff, f); g.strokeRect(G.x - 1, y - 1, G.w + 2, G.barH + 2); }
  };
  let y = G.y + G.nameH;
  if (rows.shield) { bar(y, rows.shield, K.shieldColor, 's'); y += G.barH + G.gap; }
  bar(y, rows.hull, hullColor != null ? hullColor : col(rows.hull.share), 'h');
  if (tx && tx.n) tx.n.setText(rows.name).setPosition(G.x, G.y + G.nameH - 2).setVisible(true);
  if (tx && tx.v) tx.v.setText((rows.shield ? 'S ' + Math.ceil(rows.shield.now) + '/' + Math.ceil(rows.shield.max) + '  ' : '') + 'H ' + Math.ceil(rows.hull.now) + '/' + Math.ceil(rows.hull.max)).setPosition(G.x + G.w, G.y + G.nameH - 2).setVisible(true);
  if (tx && tx.n && tx.v && tx.n.width > 0 && tx.v.width > 0 && tx.n.width + tx.v.width + CAMPHEALTH.textGap > G.w) tx.v.setText(campHealthShort(rows)); // a long name and big numbers do not fit side by side over the bars ("Carrier" under "S 150/150  H 600/600" read "CarriSr150/150" as a mission was won): the numbers lose their maximums, which the bars show (night card space-game-night-polish-12dec)
}
const campHealthShort = rows => (rows.shield ? 'S ' + Math.ceil(rows.shield.now) + '  ' : '') + 'H ' + Math.ceil(rows.hull.now); // PURE: the numbers without their maximums
function campHealthDrops(M, id, rows, now) { // the block's memory: which ship it was, the shares last frame ('s', 'h'), the share before the last drop ('sw', 'hw') and when it fell ('st', 'ht')
  const sh = rows.shield ? rows.shield.share : null, hu = rows.hull.share;
  if (M.id !== id) { M.id = id; M.s = sh; M.h = hu; M.st = null; M.ht = null; M.sw = null; M.hw = null; return M; }
  if (sh != null && M.s != null && sh < M.s - 1e-4) { M.sw = M.s; M.st = now; } if (hu < M.h - 1e-4) { M.hw = M.h; M.ht = now; }
  M.s = sh; M.h = hu; return M;
}
// THE BARS STEP BACK FROM A SHIP UNDER THEM (h35, night 13 Dec; a watch-through: at the launch the cruiser passed under Hale's bars at the foot of the screen and they were drawn over her): while any ship but the one he flies is under the
// bar block (his bars and the target's under them: src/camppagehud.js campPageHudBarsRect, the page's game px), the block fades to CAMPHEALTH_UNDER.a, and comes back when it has passed. Drawing only: nothing is read by the sim.
const CAMPHEALTH_UNDER = { a: 0.3, ms: 180 }; // the block's strength while a ship is under it; how long the fade takes
function campHealthUnder(R, pts) { // PURE: is any point { x, y, r } (a ship on the screen, its radius in px) inside the rectangle R { x, y, w, h } (its centre and size)
  if (!R || !pts) return false;
  return pts.some(p => p && Math.abs(p.x - R.x) < R.w / 2 + (p.r || 0) && Math.abs(p.y - R.y) < R.h / 2 + (p.r || 0));
}
function campHealthUnderFade(scene, V, cam, mine, now) { // the view: where the ships are on the screen now, the block's strength eased toward its aim, given to the bars, their words and the target's block
  const C = scene.camp, R = typeof campPageHudBarsRect === 'function' ? campPageHudBarsRect(scene, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0) : null, wv = cam && cam.worldView, z = cam && cam.zoom > 0 ? cam.zoom : 1;
  const pts = R && wv ? (C.ships || []).filter(u => u && u !== mine && u.hp > 0 && !u.gone && !u.docked).map(u => ({ x: (u.x - wv.x) * z, y: (u.y - wv.y) * z, r: (u.r || 14) * z })) : null;
  const K = CAMPHEALTH_UNDER, aim = campHealthUnder(R, pts) ? K.a : 1, dt = V.ut != null ? Math.max(0, now - V.ut) : 1e9; V.ut = now;
  const a = V.ua == null ? aim : V.ua + Math.sign(aim - V.ua) * Math.min(Math.abs(aim - V.ua), (1 - K.a) * dt / K.ms); if (a === 1 && V.ua === 1) return; V.ua = a; // (given every frame while faded: the target's block may be made after the fade began)
  const T = scene.hud && scene.hud.tbars, set = o => { if (o && typeof o.setAlpha === 'function') o.setAlpha(a); };
  [V.g, V.tl && V.tl.n, V.tl && V.tl.v, T && T.g, T && T.tx && T.tx.n, T && T.tx && T.tx.v, T && T.none].forEach(set);
}
// HIS OWN BARS ARE NOT DRAWN WHILE THE CREW TABS HAVE THEM (Troy, 18 Dec 2026: "think we can remove the hale shield/hull.. since its on the left"; src/campspeechlow.js, ?speechlow=0): the name, the numbers and both bars. The hit rings, the tint and the target's bars are as they were.
const campHealthMineShown = C => !(typeof campSpeechLow === 'function' && campSpeechLow(C));
function campHealthSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main; if (!C || !cam || !scene.add || !scene.hud) return;
  const K = CAMPHEALTH, V = scene.hud.health || (scene.hud.health = { g: scene.add.graphics().setScrollFactor(0).setDepth(K.depth), r: scene.add.graphics().setDepth(K.ringDepth), tc: null, tl: null, mc: {}, ml: {}, m: {} });
  V.g.clear(); V.r.clear();
  const mk = ox => typeof scene.add.text === 'function' && typeof uiFont === 'function' ? scene.add.text(0, 0, '', uiFont(13, '#ffffff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(ox, 1).setScrollFactor(0).setDepth(K.depth) : null;
  if (!V.tc) V.tc = { n: mk(0), v: mk(1) }; if (!V.tl) V.tl = { n: mk(0), v: mk(1) };
  const off = o => { if (o && o.n) o.n.setVisible(false); if (o && o.v) o.v.setVisible(false); };
  const hide = () => { off(V.tc); off(V.tl); };
  if (scene.mode !== 'play' || scene.mp || (typeof campTdispOn === 'function' && !campTdispOn(scene))) { hide(); return; }
  const now = scene.time && scene.time.now != null ? scene.time.now : Date.now(), size = campHealthSize(), mine = typeof campHeadUnit === 'function' ? campHeadUnit(C) : null;
  // the hits: any ship whose hull or shield fell since the last frame starts its flash
  const seen = {};
  (C.ships || []).concat(C.carrier ? [C.carrier] : []).forEach(u => {
    if (!u || !(u.hp > 0) || u.gone || u.docked) return; seen[u.id] = 1;
    const sh = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null, lv = u.hp + (sh ? sh.now : 0), m = V.m[u.id] || (V.m[u.id] = { lv, t0: -1e9 });
    if (lv < m.lv - 1e-4) m.t0 = now; m.lv = lv;
  });
  Object.keys(V.m).forEach(id => { if (!seen[id]) delete V.m[id]; });
  if (campHealthBarsOn()) {
    const mr = mine ? campHealthRows(C, mine) : null;
    if (mr && campHealthMineShown(C)) campHealthBars(V.g, V.tl, campHealthGeom(size, 'left'), mr, campHealthDrops(V.ml, mine.id, mr, now), now); else off(V.tl);
  } else hide();
  campHealthUnderFade(scene, V, cam, mine, now);
  const tint = typeof campFlag === 'function' ? campFlag('hitflash') : false, ringOn = typeof campFlag === 'function' ? campFlag('hitring') : false;
  if (tint) (C.ships || []).forEach(u => { const m = V.m[u.id]; if (m && m.t0 === now && typeof scene.flash === 'function' && scene.sp && scene.sp[u.id] && typeof scene.sp[u.id].setTint === 'function') scene.flash(u.id); }); // a hit shows as a quick tint on the ship itself (the scene's flash)
  if (ringOn && campHealthBarsOn()) {
    const z = cam.zoom > 0 ? cam.zoom : 1;
    (C.ships || []).forEach(u => {
      const m = V.m[u.id], f = m && u !== mine ? campHealthFlash(m.t0, now) : 0; if (!(f > 0)) return;
      const Ls = (typeof slookMarkLen === 'function' ? slookMarkLen(scene, u) : 2 * (u.r || 14)) * z, R = (K.ringK * Ls / 2 + K.ringPad) / z, sh = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null, lvl = Math.max(0, Math.min(1, (u.maxHp || u.hp) > 0 ? u.hp / (u.maxHp || u.hp) : 1));
      V.r.lineStyle(K.flashW / z, sh && sh.now > 0 ? K.shieldColor : (typeof slookHullColor === 'function' ? slookHullColor(lvl) : 0xffffff), K.flashA * f);
      if (typeof campRing === 'function') campRing(V.r, u.x, u.y, R); else V.r.strokeCircle(u.x, u.y, R);
    });
  }
}
