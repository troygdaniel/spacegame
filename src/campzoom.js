// ---------- Campaign zoom: + and - zoom the view and the map (card space-game-campaign-zoom; Troy, 20 Nov 2026) ----------
// Troy: "zooming in and out, with the + and - keys, for the game and for the map". The Long Haul's camera zoom (src/camzoom.js) is the game view's: the Campaign scene calls camzoomSetup, so the world is on one camera and the HUD,
// the panels and the strip on another that never scales, and the zoom eases to where it was put (0.3 s) within camzoom's own limits (0.4 to 1.6). This file is what the Campaign adds, with no Phaser in it:
//   keys      + (the = key too, and numpad +) zooms in, - (numpad - too) zooms out, 0 (numpad 0) goes back to the default; a held key repeats. The mouse wheel keeps working: in the battle it is camzoom's, with the map open it is the map's
//   start     every flight starts at the zoom that six presses of - reach (card space-game-zoom-start-six; Troy, 22 Nov 2026): 1 / 1.2^6, 0.335 (campZoomDefault), on a new mission, a retry and a replay alike, and Backspace goes back to
//             it; no zoom is kept from one flight to the next. The Long Haul's own remembered zoom is put back when the Campaign scene is left
//   the map   (Tab) zooms in the same way, from the whole system (the zoom at which every body and ring just fits, campMapZMin: 0.02 of the level fitted on the rim, 0.3 on level 3) to 8 times the level fitted to the frame, eased,
//             in bigger steps than the flight's (the system is up to 40 times the level): about the place you picked (a list choice or a click) or, with none, about the middle of the frame. The view is campMapView
//             (src/campmap.js), which keeps what you zoom about where it was on the screen and the level inside the frame (and moves to the system's centre as it goes out); every click is read through mp.fit, which the view writes, so it is right at any zoom
//   the view  (the flight) zooms out twice as far as it did (CAMPZOOM.view.min, 0.2 against the Long Haul's 0.4: a whole fight with the convoy on one screen), and every ship keeps a size you can see (campZoomShipScale: card space-game-ships-bigger gave each ship its own least size, a fighter 16 px long and the cruiser 44).
//             Past 0.2 it goes on, mission by mission (card space-game-zoom-fit-mission; Troy, 22 Nov 2026: "zoom out until the mission's start and goal both fit on screen": 1.1 is about 16,500 px long, and 0.2 shows 6,400):
//             the farthest zoom is the one at which the whole ROUTE (the start, the mission's place and its objective points: campBriefBounds of the briefing, zoom 0) is on the screen from anywhere on it, the camera being on
//             the cruiser (campZoomFit), never past CAMPZOOM.view.floor; a mission whose route already fits at 0.2 keeps 0.2. At that zoom a ship is no smaller than its least size (campZoomLeast), a shot no thicker than shotMax times and a world label (a place's name)
//             no smaller than 1/labelMax of its size
// campZoomPress(s, zk, repeat) is the one door for a key; the scene calls it before anything else reads the key (a held key repeats, and the scene ignores repeats). tests/campzoom.mjs.
const CAMPZOOM = {
  map: { min: 0.5, max: 8, key: 1.4, hold: 1.06, wheel: 0.002 }, // the map's zoom range; 1 is the level fitted to the frame. min is how far out it goes AT LEAST: the zoom at which the whole system fits is lower where the system is much larger than the level (mp.zMin, campMapZMin). key, hold and wheel: the step of a press, of a held key's repeat and of a wheel unit (the flight's are 1.2, 1.03 and 0.0012: the map has farther to go)
  view: { min: 0.2, leastSmall: 0, leastClass: 1.4, floor: 0.02, fitPad: 0.25, shotMax: 6, labelMax: 6, farKey: 1.5, markZ: 0.08, worldLeast: 7, cockpit: 3, startOver: 0, startPresses: 6, startShipPx: 73.6, nearK: 1.44 }, // the flight view's farthest zoom out for a short mission (the camera's own is 0.4 in the Long Haul), and the smallest a ship is drawn on the screen, px long, when the view is out so far that it would be smaller (card space-game-ships-bigger; Troy, 24 Nov 2026, "draw them bigger": ships were specks at the default zoom): leastSmall is the least of a fighter (CAMP.size.fighter.len long) and leastClass the capital ships' as a RATIO of it (card space-game-ships-bigger-proportions; the cloud session saw the pilots drawn nearly as large as the cruiser at 16 against 44: now 3.25, so the cruiser is 52 against 16, at least 3 times a fighter at every zoom, and the proportion holds when the fighter's least is changed): the cruiser's own least is leastSmall times leastClass (CAMP.size.carrier.len long), a ship in between by its length (the miner, the transport) and any longer ship the cruiser's (campZoomLeast); the N panel's two rows. floor: the farthest of all (a mission's own fit is never past it: the screen is 64,000 px across there); fitPad: the share of room left past the farthest point of the route; markZ: under this zoom a place's name and an escorted ship's are drawn on the screen as marks (src/campfarscene.js), the world labels being a few pixels high; startShipPx: how long the cruiser is on the screen at the start, px (110 since card space-game-ship-sizes-second-cut, Troy, 4 Dec 2026, a fifth row of the N panel's Ship sizes; it was 80; Troy, 3 Dec 2026, true scale: "the zoom to start needs to be zoomed in"; the zoom is WORKED OUT from the cruiser's length, so a ship resized tonight still starts at this size; 0 = the presses below); nearK: the camera goes in to this many times the start zoom; startPresses: how many presses of - from 1 the start was before startShipPx (the fallback; every flight starts there, Backspace goes back to it); farKey: the step of a press of - or + past 0.2 (1.2 times, camzoom's own, from the default out to 0.2); shotMax and labelMax: how far a shot is thickened and a world label (a place's name) is scaled up at far zoom (src/camzoom.js camzoomLabelScale reads CAMZOOM.labelMax); cockpit: how many times closer the view is while he flies a pilot's fighter (card space-game-fly-fighter-l2: a 22 px fighter is a speck at the start zoom 0.335; 3 times is 1.0, the Long Haul's own view, where the Wren is flown), eased in and out by src/campfeel.js campFeelCockpitK; a live slider (src/camptune.js), 1 is no change
  keys: Object.assign({}, ...campKeyCodes('zoomin').map(c => ({ [c]: 1 })), ...campKeyCodes('zoomout').map(c => ({ [c]: -1 }))), // KeyboardEvent.code of the keys that zoom in (1) and out (-1): the table's (CAMP_KEYS in src/data_controls.js: = and the keypad's +, - and the keypad's -)
  reset: campKeyCodes('zoomreset'),                              // the keys that go back to the default: Backspace
  mem: {}                                                        // the Long Haul's own camera range, kept while the Campaign has its own (campZoomRange)
};

// a key: { dir, reset } when it is a zoom key, else null
function campZoomKey(code) {
  if (CAMPZOOM.keys[code]) return { dir: CAMPZOOM.keys[code], reset: false };
  if (CAMPZOOM.reset.includes(code)) return { dir: 0, reset: true };
  return null;
}
// the flight view out to 0.2 (the Long Haul's is 0.4): the camera's range is CAMZOOM.min, which the Campaign scene sets while it is on (campZoomRange) and gives back. A ship is drawn no smaller on the screen than its LEAST size, whatever the zoom
// (card space-game-ships-bigger): campZoomLeast(len) is that size in px along the ship, from its drawn length in the world, and the sprite is scaled up by campZoomShipScale(zoom, len) when the view is so far out that it would be less. Only the picture:
// the hit circles (CAMP.size), the ranges and the speeds are the sim's and never read these; at a zoom where the ship is already that big (a fighter at 0.73, the cruiser at 0.53) the scale is 1 and nothing changes
const campZoomLeast = len => { const V = CAMPZOOM.view, a = CAMP.size.fighter.len, b = CAMP.size.carrier.len, t = (len > 0 ? len - a : 0) / (b - a); return V.leastSmall * (1 + (V.leastClass - 1) * Math.min(1, Math.max(0, t))); }; // a fighter's least at its length, the cruiser's (the fighter's times leastClass) at its and at any longer (the capital ships), a line between; never under the fighter's
const campZoomHull = (kind, drawn) => { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null; return t && t.len > 0 ? t.len : drawn; }; // the length the rule goes by: the hull's own (CAMP.size: the picture is a little wider than the hull, with the pods and the glow), else the picture's drawn width (the aliens, the freighter, the mothership: no table row)
// a world's draw-up at a zoom: a moon is a few pixels across when the view is out and was a dot under the cruiser and its label (card space-game-far-zoom-ugly, Troy, 25 Nov 2026: Luna had no disc, Earth was hidden under its name): a world is never drawn with a radius under CAMPZOOM.view.worldLeast px on the screen; the factor is 1 where it is big enough
const campZoomWorldScale = (z, r) => Math.max(1, CAMPZOOM.view.worldLeast / Math.max(0.01, (r > 0 ? r : 60) * (z > 0 ? z : 1)));
const campZoomShipScale = (z, len) => Math.max(1, campZoomLeast(len) / Math.max(0.01, (len || 1) * (z > 0 ? z : 1))); // (the divisor was held at 1: a ship on screen under 1 px was scaled up only 10 times; now to its least, up to a hundred times)
const campZoomShotScale = z => Math.min(CAMPZOOM.view.shotMax, Math.max(1, 0.5 / (z > 0 ? z : 1))); // a shot too is drawn thicker when the view is far out (at 0.2, two and a half times; never past shotMax)
// the marks of a far view (src/campfarscene.js draws them under CAMPZOOM.view.markZ): the places with their names (the one the HUD's goal is at, and the ones the escorted ships are going to, marked as goals) and the escorted ships with theirs, which a few pixels cannot say
function campZoomMarks(C) {
  const out = [], g = typeof campNavGoal === 'function' ? campNavGoal(C) : null, pl = typeof campPlaces === 'function' ? campPlaces(C.level) : {};
  const goals = {}; if (g && g.kind === 'place') goals[g.id] = 1; ((C.L && C.L.convoys) || []).forEach(cv => { if (cv && cv.to) goals['place:' + cv.to] = 1; }); // the HUD's goal, and where the escorted ships are going
  Object.keys(pl).forEach(id => { const p = pl[id]; if (p && !p.hidden) out.push({ kind: 'place', id: 'place:' + id, x: p.x, y: p.y, name: String(p.name), goal: !!goals['place:' + id] }); });
  (C.ships || []).forEach(u => { if (u.hp > 0 && u.kind === 'freighter') out.push({ kind: 'convoy', id: u.id, x: u.x, y: u.y, name: typeof campConvoyName === 'function' ? campConvoyName(u) : 'convoy', goal: false }); });
  return out;
}
// the zoom at which a mission's route is all on the screen. The camera is on the cruiser, which starts at one end and flies to the other, so the route is on the screen from wherever it is when half a screen reaches the
// route's whole width and height: zoom = half the screen over the route's size (with the pad); 0 when the mission has no route to measure
function campZoomFit(level, mi) {
  if (typeof campBriefLayers !== 'function' || typeof campBriefBounds !== 'function') return 0;
  const Y = campBriefLayers(level, mi); if (!Y) return 0;
  const b = campBriefBounds(Y, 0), pad = 1 + CAMPZOOM.view.fitPad;
  return Math.min(W / (2 * Math.max(1, b.x1 - b.x0) * pad), H / (2 * Math.max(1, b.y1 - b.y0) * pad));
}
// the farthest zoom of this mission's view: 0.2 for a short one, the route's fit for a long one, never past the floor
const campZoomFloor = (level, mi) => { const K = CAMPZOOM.view, fit = campZoomFit(level, mi); return fit > 0 ? Math.max(K.floor, Math.min(K.min, fit)) : K.min; };
// a press of + or -: a step is 1.2 times (CAMZOOM.key) from the default out to 0.2 and 1.5 times (CAMPZOOM.view.farKey) past it, so the way out to a long mission's route is a few more presses (15 to the farthest of 1.1, not 21), and + after - is
// where it began; a held key's repeat is camzoom's smooth step
function campViewStep(want, dir) { // one press, with no limit (the camera's own limits are camzoomClamp's, and the Long Haul's are not the Campaign's)
  const K = CAMPZOOM.view, near = Math.log(CAMZOOM.key), far = Math.log(K.farKey), lo = Math.log(K.min), x = Math.log(want);
  const p = x >= lo ? (x - lo) / near : (x - lo) / far, q = p + (dir < 0 ? -1 : 1);
  return Math.exp(q >= 0 ? lo + q * near : lo + q * far);
}
function campViewKey(want, dir, repeat) { return repeat ? camzoomKey(want, dir, true) : camzoomClamp(campViewStep(want, dir)); }
// on: the Campaign's range (floor: this mission's farthest zoom, else 0.2) and its far labels; off: the Long Haul's put back
function campZoomRange(on, floor) {
  const m = CAMPZOOM.mem, K = CAMPZOOM.view;
  if (on) { if (m.lhMin == null) { m.lhMin = CAMZOOM.min; m.lhLabel = CAMZOOM.labelMax; m.lhMax = CAMZOOM.max; } CAMZOOM.min = floor > 0 ? floor : K.min; CAMZOOM.labelMax = K.labelMax; CAMZOOM.max = Math.max(m.lhMax, campZoomDefault() * K.nearK); } // (in: as far as the start zoom and a little past it; the Long Haul's 1.6 stays where it is the nearer)
  else if (m.lhMin != null) { CAMZOOM.min = m.lhMin; CAMZOOM.labelMax = m.lhLabel; CAMZOOM.max = m.lhMax; m.lhMin = null; m.lhLabel = null; m.lhMax = null; }
}
// the default zoom of the flight view: where six presses of - from 1 end (CAMPZOOM.view.startPresses; 0.335 at the steps of 1.2). Every flight starts there and Backspace goes back to it
// THE RANGE HOLDS FOR THE WHOLE FLIGHT (Troy, 16 Dec 2026, in Mission 3: "im not able to zoom out enough", "its limited to how far i can zoom out"): his view stopped at the Long Haul's 0.4, not the mission's 0.11: something had given the range back
// while the flight was on. The flight asks for it again on every frame; true when it had to (said once in the console, so that what took it can be found)
// AND IT IS THE SAME RANGE IN HALE'S SHIP (16 Dec 2026, what he met): the closer view of a flown fighter (src/campfeel.js campFeelCockpitK) multiplies the whole zoom, its far end too, so with the stick in his hand the mission's 0.111 was 0.273 in Mission 3: a
// third of the width the mission gives, and half of what Mission 2 had let him see a minute before. `k` is that multiplier now: the far end is divided by it, so the farthest view is the mission's whoever flies; the stick handed back, the zoom he set is lifted with it
function campZoomRangeHold(floor, k) {
  const far = floor > 0 ? floor : CAMPZOOM.view.min, want = far / Math.max(1, k > 0 ? k : 1), lost = CAMZOOM.min > far + 1e-9;
  if (lost) { campZoomRange(true, far); if (!CAMPZOOM.kept && typeof console !== 'undefined' && console.warn) console.warn('[zoom] the range of the flight had been given back; taken again at ' + far); CAMPZOOM.kept = (CAMPZOOM.kept || 0) + 1; }
  CAMZOOM.min = want; if (CAMZOOM.want < want) CAMZOOM.want = want; return lost;
}
function campZoomPresses() { let z = 1; for (let i = 0; i < CAMPZOOM.view.startPresses; i++) z = campViewStep(z, -1); return z; } // where six presses of - from 1 end (0.335 at the steps of 1.2): the start zoom until startShipPx
// the zoom at which the cruiser is px long on the screen, from its own length (CAMP.size.carrier.len; walkBayShipLen counts the least size a far view draws it at): the smallest zoom that gives px, found by halving, else px over the length
function campZoomShipPx(px) {
  const len = typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier && CAMP.size.carrier.len > 0 ? CAMP.size.carrier.len : 0; if (!(len > 0 && px > 0)) return 0;
  const grown = typeof campOneFightCarK === 'function' ? campOneFightCarK() : 1; if (grown !== 1) return px / (len / grown); // (the cruiser is drawn bigger in a mission, src/camponefight.js with CAMP.flags.fightfeel: the view is worked out from her own length, so it stays where it was and she is bigger in it)
  const z0 = px / len; if (typeof walkBayShipLen !== 'function') return z0;
  let lo = z0 / 64, hi = z0 * 2; if (!(walkBayShipLen(hi) >= px)) return z0; // (a picture that never gets that long: the plain figure)
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (walkBayShipLen(m) >= px) hi = m; else lo = m; }
  return hi;
}
function campZoomDefault() { const V = CAMPZOOM.view, o = V.startOver; if (o > 0) return o; const z = V.startShipPx > 0 ? campZoomShipPx(V.startShipPx) : 0; let d = z > 0 ? z : campZoomPresses(); for (let i = typeof campSharpWide === 'function' ? campSharpWide() : 0; i > 0; i--) d = campViewStep(d, -1); return d; } // (startOver: a zoom to start at instead, 0 for none: the tuning panel's start zoom row, card space-game-cruiser-feel-sliders)
const campZoomStart = campZoomDefault; // where the game camera starts: the same on every mission, a retry and a replay

// what the map zooms about: the place you set by a click or chose in the list, else nothing (the middle of the frame): { x, y } in the world, or null
function campMapFocus(mp) {
  if (!mp || !mp.rows) return null;
  const r = mp.setId ? mp.rows.find(x => x.id === mp.setId) : mp.userSel ? mp.rows.find(x => x.id === mp.selId) : null;
  return r ? { x: r.x, y: r.y } : null;
}
// a zoom key. With the map open it is the map's (the target is mp.zWant; campMapZoomStep eases to it), else the game camera's (CAMZOOM.want; camzoomFrame eases to it). true when the key was a zoom key
function campZoomPress(s, zk, repeat) {
  if (!zk) return false;
  const mp = s.mp, R = CAMPZOOM.map;
  if (mp) { mp.zWant = zk.reset ? 1 : campMapZoomKey(mp.zWant, zk.dir, repeat, campMapZLo(mp), R.max); if (zk.reset && mp.panned && typeof campMapRecentre === 'function') { campMapRecentre(mp, CAMPMAP.frame); mp.namesZ = -1; } } // Backspace: the zoom back to the level fitted, and the map back on it (card space-game-drag-view)
  else if (zk.reset) { if (typeof campPeekZoomBack === 'function') campPeekZoomBack(s); s.viewBack = typeof campViewRecentre === 'function' && campViewRecentre(s) === true; } /* (viewBack: the press brought the view home; where Q also flies him, src/campmekeys.js, it then does only this) */ // ... and the flight view back on the cruiser. THE ZOOM IS LEFT AS HE HAS IT (Troy, 17 Dec 2026: Q for the orders snapped it back to the start zoom); one that a peek or F took is given back first
  else { CAMZOOM.want = campViewKey(CAMZOOM.want, zk.dir, repeat); if (typeof rvbViewHand === 'function') rvbViewHand(); /* (review B7, src/rvbview.js: his own zoom keys are not slowed, and lift the fighter's floor) */ }
  return true;
}
// the wheel over the open map
function campZoomMapWheel(mp, deltaY) { if (mp) mp.zWant = campMapZoomWheel(mp.zWant, deltaY, campMapZLo(mp), CAMPZOOM.map.max); }
// the map's own steps (bigger than the flight's, which are camzoom's): a press, and a wheel unit, in the same multiplicative way so + then - is where you began and every notch is the same share
function campMapZoomKey(want, dir, repeat, lo, hi) { const K = CAMPZOOM.map; return camzoomClamp(want * Math.pow(repeat ? K.hold : K.key, dir < 0 ? -1 : 1), lo, hi); }
function campMapZoomWheel(want, deltaY, lo, hi) { const d = Math.max(-CAMZOOM.notch, Math.min(CAMZOOM.notch, +deltaY || 0)); return camzoomClamp(want * Math.exp(-d * CAMPZOOM.map.wheel), lo, hi); }
// the smallest zoom this map goes to: mp.zMin (set when it opened: the zoom at which the whole system fits), else the old 0.5
const campMapZLo = mp => mp && mp.zMin > 0 ? Math.min(mp.zMin, CAMPZOOM.map.min) : CAMPZOOM.map.min;
// one frame of the map's zoom: dt ms. Eases mp.z to mp.zWant and rewrites mp.fit (what every drawing and every click reads). true when the view moved
function campMapZoomStep(mp, F, dt) {
  if (!mp || !mp.base) return false;
  const z0 = mp.z;
  mp.z = camzoomEase(mp.z, mp.zWant, dt);
  if (mp.z === z0) return false;
  mp.fit = campMapView(mp.base, F, mp.z, mp.fit, z0, campMapFocus(mp), mp.wholeBase, mp.panned ? mp.box : null); // a dragged map keeps where it was put (campMapPan)
  return true;
}
