// ---------- Campaign: a click on empty space drops a waypoint (card space-game-click-waypoint; Troy, 3 Dec 2026: how to send the cruiser to a spot on the map "easily" with Q 2) ----------
// A click on EMPTY space (the flight view, or the open Tab map) puts a flag there, and the flag is THE target held (the enemy is let go), so the cruiser list's "Fly to the target" (Q 2), Enter on the map and
// the map's Fly button fly the cruiser to it, by the one autopilot every trip goes through (src/campnav.js): it stops at the flag and the trip is over. A new click on empty space moves the flag (a trip to it follows it).
// A click on a ship, a planet, an outpost or a mark of the map still picks THAT (src/campclick.js, src/campmapdraw.js): the waypoint is only what a click on nothing means. The Long Haul's click-to-move (src/clickmove.js) is untouched.
// Behind CAMP.flags.waypoint (the N panel's `systems` row "Click on empty space sets a waypoint"): off, a click on nothing does nothing, as before. Drawing and the held target only: no simulation number.
//   campWpOn()                  is the switch on
//   campWpSet(C, x, y)          the flag is here and is the target held; { x, y } or null (no battle, or it is over, or the switch is off)
//   campWpPlace(C)              the held target's entry (the friendly kind 'post', as a place is): { id: 'wp:1', kind: 'post', unit: null, name, x, y, r: 0 }, or null
//   campWpRow(C)                the nav row the list, the map and the autopilot know it by: { id: 'wp:1', kind: 'wp', group: 'places', name, x, y, r: 0 }, or null
//   campWpAt(C, x, y, zoom)     what a click at a world point is on: the place whose disc it is in ({ id: 'place:..', name }), else null (empty space)
//   campWpClick(C, x, y, zoom)  the flight view's click on empty space: 'place' (that place is held instead), 'wp' (the flag is set), or '' (nothing)
//   campWpFlagPx(z)             the flag's height on the screen at zoom z (never under CAMPWP.minPx);  campWpSay(C)  the toast of a flag just set (its km; the first says Shift+click);  campWpDone(C)  the flag at arrival
//   campWpDraw(s)               once a frame, from the scene: the flag in the flight view (a mast and a pennant, at least CAMPWP.minPx tall on the screen, so it reads zoomed out)
const CAMPWP = { id: 'wp:1', color: 0xffd37a, mast: 34, pennant: [20, 13], minPx: 22, ring: 14, depth: 4 }; // the flag: world px tall at zoom 1 (grows as the view zooms out so it stays at least minPx on the screen), the pennant's w and h, the ring round its foot
const campWpOn = () => typeof campFlag === 'function' ? campFlag('waypoint') : true;
function campWpSet(C, x, y) {
  if (!C || !C.carrier || C.result || !campWpOn() || !isFinite(x) || !isFinite(y)) return null;
  C.wp = { x: Math.round(x), y: Math.round(y) }; C.fsel = CAMPWP.id; C.tgt = ''; if (typeof campMarkTouch === 'function') campMarkTouch(C, false, true);
  return { x: C.wp.x, y: C.wp.y };
}
function campWpPlace(C) { return C && C.wp && campWpOn() ? { id: CAMPWP.id, kind: 'post', unit: null, name: uiText('camp.nav.wp.name'), x: C.wp.x, y: C.wp.y, r: 0 } : null; }
function campWpRow(C) { return C && C.wp && C.carrier && campWpOn() ? { id: CAMPWP.id, kind: 'wp', group: 'places', name: uiText('camp.nav.wp.name'), x: C.wp.x, y: C.wp.y, r: 0 } : null; }
function campWpAt(C, x, y, zoom) {
  if (!C || typeof campPlaces !== 'function') return null;
  const pl = campPlaces(C.level), ring = (CAMP.click && CAMP.click.hit ? CAMP.click.hit : 24) / (zoom > 0 ? zoom : 1); let best = null;
  Object.keys(pl).forEach(id => { const p = pl[id]; if (p.hidden) return; const d = Math.hypot(p.x - x, p.y - y); if (d <= Math.max(p.r || 60, ring) && (!best || d < best.d)) best = { id: 'place:' + id, name: String(p.name), d }; });
  return best;
}
function campWpClick(C, x, y, zoom) {
  if (!C || !C.carrier || C.result || !campWpOn()) return '';
  const at = campWpAt(C, x, y, zoom); if (at) return typeof campFriHold === 'function' && campFriHold(C, at.id) ? 'place' : '';
  return campWpSet(C, x, y) ? 'wp' : '';
}
const campWpFlagPx = z => Math.max(CAMPWP.minPx, CAMPWP.mast * (z > 0 ? z : 1)); // the flag's height ON THE SCREEN at zoom z: its own size when zoomed in, never under minPx when zoomed out (the furthest zoom, 0.1, still shows a flag)
function campWpSay(C) { // the toast of a flag just set: its distance, the key to fly there, and (the first of the battle only) that Shift+click sets one anywhere, even over a ship or a mark
  const first = !C.wpTold; C.wpTold = true; const d = Math.hypot(C.wp.x - C.carrier.x, C.wp.y - C.carrier.y);
  return { key: first ? 'camp.nav.wp.first' : 'camp.nav.wp.set', vars: { km: typeof campNavKm === 'function' ? campNavKm(d) : Math.round(d / 10) } };
}
function campWpInfo(C) { const p = campHeldNow(C), w = campWpPlace(C); return p && w && p.id === w.id ? { id: w.id, name: w.name, km: campNavKm(Math.hypot(w.x - C.carrier.x, w.y - C.carrier.y)), hp: 1 } : null; } // the Target row's line: "Waypoint 142 km"
function campWpDone(C) { if (C && C.wp) { C.wp = null; if (C.fsel === CAMPWP.id) C.fsel = ''; } } // arrived: the flag is gone (campNavClear)
function campWpDraw(s) {
  const C = s && s.camp, cam = s && s.cameras && s.cameras.main; if (!cam || typeof s.add !== 'object') return;
  if (!s.wpG) { if (!s.add || typeof s.add.graphics !== 'function') return; s.wpG = s.add.graphics().setDepth(CAMPWP.depth); }
  const g = s.wpG; g.clear(); g.setVisible(!s.mp);
  const w = C && C.wp && campWpOn() && !C.result ? C.wp : null; if (!w || s.mp) return;
  const z = cam.zoom > 0 ? cam.zoom : 1, k = campWpFlagPx(z) / (CAMPWP.mast * z), m = CAMPWP.mast * k, pw = CAMPWP.pennant[0] * k, ph = CAMPWP.pennant[1] * k, held = C.fsel === CAMPWP.id, a = held ? 0.95 : 0.6;
  if ((typeof campCircles !== 'function' || campCircles())) g.lineStyle(Math.max(1, 1.6 / z), CAMPWP.color, a * 0.7).strokeCircle(w.x, w.y, CAMPWP.ring * k); // the ring at the foot
  g.lineStyle(Math.max(1, 2 / z), CAMPWP.color, a).lineBetween(w.x, w.y, w.x, w.y - m); // the mast
  g.fillStyle(CAMPWP.color, a).fillTriangle(w.x, w.y - m, w.x + pw, w.y - m + ph / 2, w.x, w.y - m + ph); // the pennant
}
