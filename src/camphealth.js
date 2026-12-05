// ---------- Health on the HUD, nothing round the ships (card space-game-hud-health-bars; Troy, 4 Dec 2026: "im rethinking the circle altogether. its really getting in the way of seeing the gorgeous fighter movements. what about shield + hull info at the bottom center, so its easy to see for the current target? for the ones not selected, thinner circles perhaps?") ----------
// Shield and hull are read from the HUD, not from rings: (1) the SELECTED TARGET (the one the target box shows: src/camptdisp.js campTdispSubject) gets two thin bars, shield above hull, with its name, at the BOTTOM CENTRE; (2) the ship he FLIES (a fighter with C, else the cruiser) gets the same two bars at the BOTTOM LEFT;
// (3) every other ship has no ring: a THIN ring flashes round it for about a second when it is hit or its shield breaks, then fades. The heading arrow (src/campheading.js) is not touched. While the bars are on and 'Always-on ring' is off (the default), the quiet ring and the hull arcs
// (src/campheading.js, src/shiplookmarks.js) are not drawn; turn 'Always-on ring' on and the old rings come back as they were. Drawing only: nothing here is read by the sim; the Long Haul is untouched. The bars are in SCREEN pixels (CAMP.hud is the screen, not the zoom).
//   N panel (src/camptune.js): 'Health bars' (CAMP.flags.healthbars, on), 'Hit flash ring' (CAMP.flags.hitflash, on), 'Health bar size' (CAMP.healthbars.size, 1; 0.5 to 2), 'Always-on ring' (CAMP.flags.alwaysring, off)
//   campHealthBarsOn() / campHealthRingsOff()   the switches: the bars are on; the old rings are not drawn (bars on and the always-on ring off)
//   campHealthRows(C, u)        PURE: what the bars show: { name, shield: { share, now, max } | null, hull: { share, now, max } } for a ship, or null
//   campHealthGeom(size, which)  PURE: the places in screen px: { x, y (top), w, h, barH, gap } for 'centre' (the target) and 'left' (my ship)
//   campHealthFlash(t0, now)     PURE: 0..1, the hit ring's strength, 1 at the hit, 0 after CAMPHEALTH.flashMs
//   campHealthSync(scene)        once a frame: the bars, the names and the flash rings
const CAMPHEALTH = { flashMs: 1000, flashA: 0.8, flashW: 1, ringK: 0.9, ringPad: 6, w: 210, barH: 6, gap: 3, nameH: 15, bottom: 60, edge: 18, back: 0.45, backA: 0.55, depth: 64.5, ringDepth: 3.5, shieldColor: 0x7fe9ff };
const campHealthBarsOn = () => typeof campFlag === 'function' ? campFlag('healthbars') : false;
const campHealthRingsOff = () => campHealthBarsOn() && !(typeof campFlag === 'function' && campFlag('alwaysring'));
const campHealthSize = () => { const H = typeof CAMP === 'object' && CAMP && CAMP.healthbars, v = H ? Number(H.size) : NaN; return v > 0 ? v : 1; };
function campHealthRows(C, u) {
  if (!C || !u) return null;
  const h = typeof campTdispHull === 'function' ? campTdispHull(u) : null, s = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null;
  if (!h || !(h.max > 0)) return null;
  const one = o => ({ share: Math.max(0, Math.min(1, o.max > 0 ? o.now / o.max : 0)), now: o.now, max: o.max });
  return { name: typeof campTdispName === 'function' ? campTdispName(u) : String(u.kind || ''), shield: s && s.max > 0 ? one(s) : null, hull: one(h) };
}
function campHealthGeom(size, which) {
  const K = CAMPHEALTH, sz = size > 0 ? size : 1, w = Math.round(K.w * sz), barH = Math.max(3, Math.round(K.barH * sz)), gap = Math.max(2, Math.round(K.gap * sz)), nameH = Math.round(K.nameH * Math.min(sz, 1.4));
  const h = nameH + barH * 2 + gap, x = which === 'left' ? K.edge : Math.round((typeof W === 'number' ? W : 1280) / 2 - w / 2), y = (typeof H === 'number' ? H : 720) - K.bottom - h;
  return { x, y, w, h, barH, gap, nameH };
}
const campHealthFlash = (t0, now) => { const K = CAMPHEALTH, d = now - t0; return d >= 0 && d < K.flashMs ? 1 - d / K.flashMs : 0; };
function campHealthBars(g, texts, G, rows, key) { // one block: the name over the shield bar over the hull bar
  const K = CAMPHEALTH, col = typeof slookHullColor === 'function' ? slookHullColor : () => 0x4fe0a6;
  const bar = (y, r, color) => { g.fillStyle(0x02060d, K.backA); g.fillRect(G.x, y, G.w, G.barH); if (r && r.share > 0) { g.fillStyle(color, 0.95); g.fillRect(G.x, y, Math.max(1, Math.round(G.w * r.share)), G.barH); } };
  let y = G.y + G.nameH;
  if (rows.shield) { bar(y, rows.shield, K.shieldColor); y += G.barH + G.gap; } else y += 0;
  bar(y, rows.hull, col(rows.hull.share));
  if (texts) texts.setText(rows.name).setPosition(G.x, G.y + G.nameH - 2).setVisible(true);
}
function campHealthSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main; if (!C || !cam || !scene.add || !scene.hud) return;
  const K = CAMPHEALTH, V = scene.hud.health || (scene.hud.health = { g: scene.add.graphics().setScrollFactor(0).setDepth(K.depth), r: scene.add.graphics().setDepth(K.ringDepth), tc: null, tl: null, m: {} });
  V.g.clear(); V.r.clear();
  const mk = () => typeof scene.add.text === 'function' && typeof uiFont === 'function' ? scene.add.text(0, 0, '', uiFont(12, '#cfefff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 1).setScrollFactor(0).setDepth(K.depth) : null;
  if (!V.tc) V.tc = mk(); if (!V.tl) V.tl = mk();
  const hide = () => { if (V.tc) V.tc.setVisible(false); if (V.tl) V.tl.setVisible(false); };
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
    const sub = typeof campTdispSubject === 'function' ? campTdispSubject(C, scene.pn, now) : null, tu = sub && sub.u && sub.u !== mine ? sub.u : null, tr = tu ? campHealthRows(C, tu) : null;
    if (tr) campHealthBars(V.g, V.tc, campHealthGeom(size, 'centre'), tr); else if (V.tc) V.tc.setVisible(false);
    const mr = mine ? campHealthRows(C, mine) : null;
    if (mr) campHealthBars(V.g, V.tl, campHealthGeom(size, 'left'), mr); else if (V.tl) V.tl.setVisible(false);
  } else hide();
  const on = typeof campFlag === 'function' ? campFlag('hitflash') : false;
  if (on && campHealthBarsOn()) {
    const z = cam.zoom > 0 ? cam.zoom : 1;
    (C.ships || []).forEach(u => {
      const m = V.m[u.id], f = m && u !== mine ? campHealthFlash(m.t0, now) : 0; if (!(f > 0)) return;
      const Ls = (typeof slookMarkLen === 'function' ? slookMarkLen(scene, u) : 2 * (u.r || 14)) * z, R = (K.ringK * Ls / 2 + K.ringPad) / z, sh = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null, lvl = Math.max(0, Math.min(1, (u.maxHp || u.hp) > 0 ? u.hp / (u.maxHp || u.hp) : 1));
      V.r.lineStyle(K.flashW / z, sh && sh.now > 0 ? K.shieldColor : (typeof slookHullColor === 'function' ? slookHullColor(lvl) : 0xffffff), K.flashA * f);
      if (typeof campRing === 'function') campRing(V.r, u.x, u.y, R); else V.r.strokeCircle(u.x, u.y, R);
    });
  }
}
