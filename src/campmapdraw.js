// ---------- Campaign map: the drawing (card space-game-campaign-map; Troy, 20 Nov 2026) ----------
// The Phaser half of src/campmap.js, which says WHAT is on the map and where it fits. Three functions, called by the Campaign scene (src/campaignscene.js):
//   campMapInstall(s)  once, in create: M opens the map (CAMPMAP.key) over the battle, or closes it       campMapPaint(s, time)   every frame while it is open       campMapClose(s)   Esc, or a card coming up
// It reuses the sector map's (src/map.js) own pieces rather than a drawing system of its own: mapPlace puts the names of the places where they touch nothing, mapGridStep
// chooses the grid, hudPanel and hudGlowPath are the glass panel and the glowing frame, and the colours are the radar's (campDotColor). The battle is NOT paused: the scene keeps
// stepping the sim and every key but Esc and M still does what it does, so the fleet's keys, the strip (/) and the voice (.) work from the map.
// Nothing here uses a Phaser feature the Campaign scene does not already use (no mask: a ship outside the frame is drawn on its edge, as the radar draws it on the rim).
const CAMPMAP_PANEL = { x: 70, y: 35, w: 1140, h: 650 }; // the glass panel: the sector map's own size and place (src/map.js)
const CAMPMAP_SIDE = { x: 925, y: 424, step: 24, rows: 8, destY: 166, listY: 192, listStep: 22, hintY: 398 }; // the column on the right: the objective, where you are flying, the list to pick from (card space-game-campaign-navigate), then the legend

// one line for the "Flying: <name>  <km> km" header: a long name ("Flying: Transport convoy  13 km") wrapped to a second line over the first row of the list (card space-game-night-hunt-l1-rim).
// The type steps down (14, 12, 11 px) and then the name is cut; a text object with no wrapping to ask (a test's stand-in) is just set.
function campMapFitOne(t, str) {
  if (typeof t.getWrappedText !== 'function' || typeof t.setFontSize !== 'function') { t.setText(str); return; }
  t.setFontSize(14); t.setText(str);
  const one = () => t.getWrappedText(str).length <= 1;
  for (const z of [12, 11]) { if (one()) return; t.setFontSize(z); }
  if (one()) return; let cut = str; while (cut.length > 8 && t.getWrappedText(cut).length > 1) cut = cut.slice(0, -2); t.setText(cut.slice(0, -1) + '\u2026');
}
const CAMPMAP_PINNED = ['carrier', 'mother', 'convoy']; // the marks that are drawn on the edge of the frame when they are past it and the map is zoomed in

function campMapToggle(s) { if (s.mp) campMapClose(s); else campMapOpen(s); }

// The key is read on the window (it was Tab until 20 Dec 2026, and Tab never reaches Phaser), not through the scene's keyboard: Long Haul's own Tab handler (installMap, src/map.js) calls preventDefault on every Tab, and Phaser's keyboard
// drops a key event that has been default-prevented. The listener is the scene's: made in create, taken off when the scene shuts down. target: the window (a test passes its own)
function campMapInstall(s, target) {
  const w = target || (typeof window !== 'undefined' ? window : null); if (!w || !w.addEventListener) return;
  const typing = t => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); // the command strip's box: Tab there is not the map
  const on = e => {
    if (!e || e.code !== CAMPMAP.key || e.repeat || typing(e.target)) return;
    if (s.mp) { campMapClose(s); return; }
    if (s.mode === 'play' && !s.leaving && !s.panel && !s.docked) campMapOpen(s); // only in the battle: not over the story, the pick, the pause, the end, or the dock's ready room (the scene is paused under it)
  };
  w.addEventListener('keydown', on);
  const off = () => { try { w.removeEventListener('keydown', on); } catch (e) { /* gone */ } };
  sceneGone(s, off);
  return off;
}

function campMapClose(s) {
  if (!s || !s.mp) return;
  if (s.mp.onWheel && s.input && s.input.off) { try { s.input.off('wheel', s.mp.onWheel); } catch (e) { /* gone */ } }
  s.mp.objs.forEach(o => { try { o.destroy(); } catch (e) { /* already gone with the scene */ } });
  if (s.mp.dom && typeof campMapPanelClose === 'function') campMapPanelClose(s); // the page elements of the card go with it
  s.mp = null;
}

function campMapOpen(s) {
  if (s.mp || !s.camp) return;
  (s.camp.keysUsed || (s.camp.keysUsed = {})).map = true; // the map has been opened (Tab): the key row's teaching chip for it goes quiet (src/campteach.js, card space-game-b10-c10-teach-tab)
  if (typeof campPanelsClose === 'function') campPanelsClose(s); // the map has the arrows and Enter now: an open list closes
  const C = s.camp, dom = typeof campMapPanelsOn === 'function' && campMapPanelsOn(s), F = dom ? CAMPMAPPANEL.frame : CAMPMAP.frame, P = CAMPMAP_PANEL, L = (C.L || CAMP.levels[C.level]); // dom: the page HUD is up, so the map is drawn in its card and its lists are page panels (src/campmappanel.js, card space-game-b3-f-tab-map-build); else the glass panel as it was
  const base = campMapFit(campMapBounds(C.level, false, C.L), F), wholeBase = campMapFit(campMapBounds(C.level, true, C.L), F); // wholeBase: the whole system fitted: where zooming out ends (zMin), and where the view's centre goes as it does
  const mp = s.mp = { objs: [], dom, F, whole: false, wholeBase, zMin: campMapZMin(base, wholeBase, CAMPZOOM.map.min), nameObjs: [], base, fit: Object.assign({}, base), box: campMapBounds(C.level, true, C.L), panned: false, dragging: false, z: 1, zWant: 1, namesZ: 1, tAt: null, userSel: false, leg: [] }; // F: the frame this map is drawn in; base: the level fitted to the frame; fit: what is drawn and clicked through, the base at zoom z (src/campzoom.js, campMapView)
  mp.fire = campFireNew(); // the fight on the map (src/campmapfire.js): a pool of marks made once, per open map; the scene feeds it while the map is open
  const own = o => { o.setScrollFactor(0); mp.objs.push(o); return o; }, font = (size, color, o) => uiFont(size, color, dom ? Object.assign({ fontFamily: CAMPMAPPANEL.face }, o || {}) : o); // the page's own typeface on the card
  own(s.add.rectangle(W / 2, H / 2, W, H, 0x02050c, 0.84)).setDepth(150);
  if (!dom) hudPanel(own(s.add.graphics()).setDepth(151), P.x, P.y, P.w, P.h, 20, 0.97, CYAN);
  if (typeof tabterrOpen === 'function') tabterrOpen(s, mp, own); // the territories and their names, on a layer of their own under the map's (src/tabterritories.js; switch: tabterritories)
  mp.g = own(s.add.graphics()).setDepth(152);
  if (dom) { mp.list = []; campMapPanelOpen(s); campMapPanelTakeToasts(s); } // the header, the footer and the column are page elements; the card is drawn by campMapPaint under the marks; a box that was up when the map opened moves into the radio panel
  else {
    own(s.add.text(F.x, 46, uiText('camp.map.title', { n: C.level, name: L.name }), uiFont(24, '#38e1ff', { letterSpacing: 2 }))).setDepth(154);
    own(s.add.text(F.x, 640, uiText('camp.map.footer'), uiFont(14, '#5b7a92'))).setDepth(154);
    mp.zoomText = own(s.add.text(F.x + F.w, 46, '', uiFont(14, '#7fe9ff'))).setOrigin(1, 0).setDepth(154); // the zoom level and its keys, in the corner (card space-game-campaign-zoom)
    mp.across = own(s.add.text(F.x + F.w, 640, '', uiFont(14, '#5b7a92'))).setOrigin(1, 0).setDepth(154); // the area or the whole system, how wide, and Z (the footer is on the left: 410 px, this 260)
    mp.obj = own(s.add.text(CAMPMAP_SIDE.x, F.y, '', uiFont(15, '#ffffff', { wordWrap: { width: 246 }, lineSpacing: 4 }))).setDepth(154);
    // pick and fly (card space-game-campaign-navigate): the list is the Long Haul nav panel's idea (src/navpanel.js: W S choose, Enter flies there, X clears) on the one list the map and the keys share
    mp.dest = own(s.add.text(CAMPMAP_SIDE.x, CAMPMAP_SIDE.destY, '', uiFont(14, '#7fe9ff', { wordWrap: { width: 250 } }))).setDepth(154);
    mp.list = []; for (let i = 0; i < CAMP.nav.list; i++) mp.list.push(own(s.add.text(CAMPMAP_SIDE.x, CAMPMAP_SIDE.listY + i * CAMPMAP_SIDE.listStep, '', uiFont(14, '#9fe9ff'))).setOrigin(0, 0.5).setDepth(154));
    own(s.add.text(CAMPMAP_SIDE.x, CAMPMAP_SIDE.hintY, uiText('camp.map.keys'), uiFont(13, '#5b7a92'))).setDepth(154);
  }
  mp.recentre = own(s.add.text(F.x + 10, F.y + F.h - 30, uiText('camp.hud.recentre'), font(13, CAMPDRAG.mark.ink, { backgroundColor: CAMPDRAG.mark.back, padding: { x: 7, y: 3 } }))).setDepth(156).setVisible(false); // the mark of a dragged map: a click on it, or Backspace, puts the map back (src/campdrag.js)
  mp.goalText = own(s.add.text(0, 0, uiText('camp.map.goalmark'), font(12, dom ? '#e9b872' : '#ffd37a', dom ? { fontStyle: 'bold' } : undefined))).setOrigin(0.5).setDepth(154);
  mp.routeText = own(s.add.text(0, 0, '', font(12, '#ffd37a'))).setOrigin(0.5).setDepth(154);
  mp.rows = []; mp.rowsAt = -1e9; mp.selId = ''; mp.setId = ''; mp.flewId = '';
  if (C.nav && C.nav.on) { mp.setId = mp.flewId = C.nav.of || C.nav.id; mp.selId = mp.setId; } // a trip is on when the map is opened: its place is set again, with the buttons (Fly or Fast marked ON), and chosen in the list
  if (!dom) { // the two small buttons by a place you have set (card space-game-map-click-fly), as boxes of text; the page HUD's card has them as pills (src/campmappanel.js)
    mp.btnFly = own(s.add.text(0, 0, '', uiFont(13, '#ffffff', { backgroundColor: '#0a3a4a', padding: { x: 7, y: 3 } }))).setDepth(156).setVisible(false);
    mp.btnFast = own(s.add.text(0, 0, '', uiFont(13, '#ffffff', { backgroundColor: '#0a3a4a', padding: { x: 7, y: 3 } }))).setDepth(156).setVisible(false);
    mp.btnTake = own(s.add.text(0, 0, '', uiFont(13, '#ffffff', { backgroundColor: '#0a3a4a', padding: { x: 7, y: 3 } }))).setDepth(156).setVisible(false); // the fourth button, on a lane of a fork in the road only (card space-game-scout-route): Take, key T
  }
  // the pointer is src/campdrag.js's (card space-game-drag-view): a press on the frame waits for the release, so a drag pans the map and a click is campMapClick as it always was
  mp.onWheel = (p, over, dx, dy) => campZoomMapWheel(mp, dy); // the wheel zooms the map while it is open (the scene holds the wheel back from the camera then: camzoomHold)
  if (s.input && s.input.on) s.input.on('wheel', mp.onWheel);
  if (!dom) for (let i = 0; i < CAMPMAP_SIDE.rows; i++) mp.leg.push(own(s.add.text(CAMPMAP_SIDE.x + 22, CAMPMAP_SIDE.y + i * CAMPMAP_SIDE.step, '', uiFont(14, '#9fe9ff', { wordWrap: { width: 235 } }))).setOrigin(0, 0.5).setDepth(154)); // a row is one line (27 letters at most, tests/campmap.mjs); the wrap is only a net
  campMapNames(s);
  campMapPaint(s, 0);
}

// the names of the places (and of the belts), put once for a view: they do not move, each on a free side of its mark. The area has the level's own places; Z adds the far ones (the whole system)
function campMapNames(s) {
  const mp = s.mp, C = s.camp, F = campMapFrameOf(mp);
  mp.nameObjs.forEach(o => { try { o.destroy(); } catch (e) { /* gone */ } }); mp.nameObjs = [];
  const own = o => { o.setScrollFactor(0); mp.objs.push(o); mp.nameObjs.push(o); return o; };
  const inF = p => p.x >= F.x - 8 && p.x <= F.x + F.w + 8 && p.y >= F.y - 8 && p.y <= F.y + F.h + 8;
  const places = campMapMarks(C, mp.whole).filter(m => m.type === 'place' && (mp.z <= 1.01 || inF(campMapPoint(mp.fit, F, m.x, m.y)))), names = [], pts = [];
  const items = places.map(m => {
    const t = own(s.add.text(0, 0, m.name.toUpperCase(), mp.dom ? uiFont(12, m.color === CAMPMAP.color.star ? '#ffe29a' : CAMPMAPPANEL.names, { fontFamily: CAMPMAPPANEL.face, fontStyle: '600', letterSpacing: 1 }) : uiFont(13, m.color === CAMPMAP.color.star ? '#ffe29a' : '#ffb454'))).setOrigin(0.5).setDepth(154), p = mp.dom ? campMapPin(mp, campMapPoint(mp.fit, F, m.x, m.y)) : campMapPoint(mp.fit, F, m.x, m.y); // on the page HUD's card the names are pale (amber is for a ship you protect) and in the page's typeface
    names.push(t); pts.push(p); t.world = { x: m.x, y: m.y }; return { x: p.x, y: p.y, r: Math.max(5, m.r * mp.fit.s) + 4 + (mp.dom && m.outpost ? 5 : 0), w: t.width, h: t.height, side: 'below' }; // (a dock's thin ring is 8 px out: its name stands outside it)
  });
  const crowd = mp.z < CAMPMAP.crowdZ, L = C.L || CAMP.levels[C.level], keep = places.map(m => !!m.outpost || m.id === L.place); // far out, the inner system is a few pixels across: a name that cannot be put clear of the others is left out (the mission's place and the outposts keep theirs, and are placed first; zoom in and the rest are there)
  const ord = items.map((_, i) => i).sort((a, b) => (crowd ? (keep[b] ? 1 : 0) - (keep[a] ? 1 : 0) : 0) || a - b);
  const obst = mp.dom && typeof campMapObstacles === 'function' ? campMapObstacles(mp, campMapMarks(C, mp.whole, [])) : []; // on the page HUD's card a name also keeps clear of the ships on the map (the cruiser's mark sat over LUNA): they are marks with no name of their own
  const put = mapPlace(ord.map(i => items[i]).concat(obst.map(o => ({ x: o.x, y: o.y, r: o.r, w: 0, h: 0, side: 'below' }))), F), at = []; ord.forEach((i, k) => { at[i] = put[k]; });
  if (mp.dom) mp.namePlan = { names, ord, items, worlds: places.map(m => ({ x: m.x, y: m.y })), bad: ord.reduce((a, _, k) => a + put[k].bad, 0) }; // what was done, for campMapNamesRecheck
  names.forEach((t, i) => { t.setPosition(at[i].x, at[i].y); t.off = { x: at[i].x - pts[i].x, y: at[i].y - pts[i].y }; t.drop = crowd && at[i].bad > 0.5 && !keep[i]; if (t.drop) t.setVisible(false); }); // off: where the name sits from its mark, kept while the zoom eases
  const wd = typeof campWorldOf === 'function' ? campWorldOf(C.level) : null; // a belt is named where its ring is nearest the middle of the frame
  if (wd) wd.bands.forEach(b => {
    const mid = (b.r0 + b.r1) / 2, c = { x: F.x + F.w / 2, y: F.y + F.h / 2 }, st = campMapPoint(mp.fit, F, wd.star.x, wd.star.y), a = Math.atan2(c.y - st.y, c.x - st.x);
    const x = st.x + Math.cos(a) * mid * mp.fit.s, y = st.y + Math.sin(a) * mid * mp.fit.s;
    if (x > F.x + 30 && x < F.x + F.w - 30 && y > F.y + 10 && y < F.y + F.h - 10) own(s.add.text(x, y - 12, String(b.name.split(/,| \+/)[0]).toUpperCase(), mp.dom ? uiFont(11, CAMPMAPPANEL.belt, { fontFamily: CAMPMAPPANEL.face, fontStyle: '600', letterSpacing: 1 }) : uiFont(11, '#b9a37a'))).setOrigin(0.5).setDepth(154).band = true;
  });
}
// the card's names against the ships as they are NOW (card space-game-tab-map-labels-rings): a ship that has come to stand over a name (the cruiser parks at a place) moves the names again, but only when that is clearly better than where they stand, so a name does not jump about while the ships move
function campMapNamesRecheck(s, time) {
  const mp = s.mp, P = mp && mp.namePlan; if (!mp || !mp.dom || !P || !P.names.length || mp.dragging || mp.z !== mp.zWant) return;
  if (time - (mp.nameChk == null ? -1e9 : mp.nameChk) < 1200) return; mp.nameChk = time;
  const F = campMapFrameOf(mp), obst = campMapObstacles(mp, campMapMarks(s.camp, mp.whole, []));
  const marks = P.ord.map(i => { const p = campMapPin(mp, campMapPoint(mp.fit, F, P.worlds[i].x, P.worlds[i].y)); return { x: p.x, y: p.y, r: P.items[i].r }; }).concat(obst);
  const boxes = P.ord.map(i => ({ x: P.names[i].x, y: P.names[i].y, w: P.names[i].width, h: P.names[i].height })).filter((b, k) => P.names[P.ord[k]].visible !== false || true);
  if (campMapNamesBad(boxes, marks) > P.bad + 30) { campMapNames(s); mp.namesZ = mp.z; }
}
// the names of the places follow their marks while the zoom eases (each keeps its place from its mark); the belts' names wait for it to arrive, and a place that has gone out of the frame is hidden
function campMapNamesMove(s) {
  const mp = s.mp, F = campMapFrameOf(mp); if (!mp) return;
  mp.nameObjs.forEach(t => {
    if (!t.world) { t.setVisible(!t.band); return; }
    const p = mp.dom ? campMapPin(mp, campMapPoint(mp.fit, F, t.world.x, t.world.y)) : campMapPoint(mp.fit, F, t.world.x, t.world.y), x = p.x + t.off.x, y = p.y + t.off.y;
    t.setPosition(x, y).setVisible(!t.drop && x >= F.x && x <= F.x + F.w && y >= F.y && y <= F.y + F.h);
  });
}
// zooming out past the level's own area shows the far bodies too (card space-game-zoom-out-more; Z used to switch to the whole system): mp.whole is true while the zoom is under 1, and the names are placed afresh when it changes
function campMapFar(s) {
  const mp = s.mp; if (!mp) return false;
  const far = mp.z < 0.995; if (far === mp.whole) return false;
  mp.whole = far; campMapNames(s); mp.namesZ = mp.z; return true;
}

function campMapPaint(s, time) {
  const mp = s.mp; if (!mp) return;
  const F = campMapFrameOf(mp), dt = mp.tAt == null ? 0 : Math.max(0, Math.min(100, time - mp.tAt)); mp.tAt = time;
  const moving = campMapZoomStep(mp, F, dt); // the zoom eases to where + - 0 or the wheel put it, and mp.fit is the view at that zoom: everything below and every click reads it
  campMapFar(s); // the far bodies and their names come in when the zoom goes under 1 and go when it is back
  if (moving || mp.dragging) campMapNamesMove(s); else if (mp.z === mp.zWant && mp.namesZ !== mp.z) { campMapNames(s); mp.namesZ = mp.z; } else if (mp.dom) campMapNamesRecheck(s, time); // the names move with the marks while it eases, and are placed afresh (clear of one another) when it has arrived
  if (!mp.dom) mp.zoomText.setText(uiText('camp.map.zoom', { pct: Math.round(mp.zWant * 100) }));
  mp.recentre.setVisible(!!mp.panned); // a dragged map shows its way back
  const C = s.camp, f = mp.fit, g = mp.g, col = CAMPMAP.color;
  const X = x => F.x + F.w / 2 + (x - f.cx) * f.s, Y = y => F.y + F.h / 2 + (y - f.cy) * f.s;
  const pin = (x, y) => ({ x: Math.max(F.x + 5, Math.min(F.x + F.w - 5, x)), y: Math.max(F.y + 5, Math.min(F.y + F.h - 5, y)) }); // a ship past the edge sits on the edge
  g.clear();
  const gb = (typeof tabterrBack === 'function' && tabterrBack(mp)) || g; if (gb !== g) gb.clear(); // the map's dark box: on the territories' layer when that is up (their names stand between it and everything else), else on the map's own as ever
  if (mp.dom) { // the card of the page HUD's look: a rounded panel, and the map in a darker rounded box in it (the header, the footer and the column are page elements over it: src/campmappanel.js)
    const Cd = CAMPMAPPANEL.card;
    gb.fillStyle(0x0e1624, 0.94).fillRoundedRect(Cd.x, Cd.y, Cd.w, Cd.h, Cd.r); gb.lineStyle(1, 0x8caad2, 0.22).strokeRoundedRect(Cd.x, Cd.y, Cd.w, Cd.h, Cd.r);
    gb.fillStyle(0x03070f, 1).fillRoundedRect(F.x, F.y, F.w, F.h, CAMPMAPPANEL.box.r);
    if (gb !== g) tabterrPaint(s, mp, gb, F, f); // the territories, under everything else of the map
    g.lineStyle(1, 0x8caad2, 0.22).strokeRoundedRect(F.x, F.y, F.w, F.h, CAMPMAPPANEL.box.r);
  } else { gb.fillStyle(0x03070f, 1); gb.fillRect(F.x, F.y, F.w, F.h); if (gb !== g) tabterrPaint(s, mp, gb, F, f); }
  // the grid, from the sector map's own step; the glass frame glows and has the amber brackets of the sector map (the card has neither)
  const w0 = f.cx - F.w / 2 / f.s, w1 = f.cx + F.w / 2 / f.s, h0 = f.cy - F.h / 2 / f.s, h1 = f.cy + F.h / 2 / f.s, gs = mapGridStep(F.w / f.s, 1e12);
  g.lineStyle(1, mp.dom ? 0x8caad2 : CYAN, mp.dom ? 0.1 : 0.12);
  for (let w = Math.ceil(w0 / gs) * gs; w < w1; w += gs) g.lineBetween(X(w), F.y, X(w), F.y + F.h);
  for (let w = Math.ceil(h0 / gs) * gs; w < h1; w += gs) g.lineBetween(F.x, Y(w), F.x + F.w, Y(w));
  if (!mp.dom) {
    hudGlowPath(g, [[F.x, F.y], [F.x + F.w, F.y], [F.x + F.w, F.y + F.h], [F.x, F.y + F.h]], CYAN, 0.85, true, 1.25);
    g.lineStyle(3, AMBER, 1);
    [[0, 0, 1, 1], [F.w, 0, -1, 1], [0, F.h, 1, -1], [F.w, F.h, -1, -1]].forEach(([ox, oy, sx, sy]) => {
      const x = F.x + ox - sx * 6, y = F.y + oy - sy * 6;
      g.beginPath(); g.moveTo(x, y + sy * 20); g.lineTo(x, y); g.lineTo(x + sx * 20, y); g.strokePath();
    });
    mp.across.setText(uiText(mp.whole ? 'camp.map.whole' : 'camp.map.local', { km: hudFmt(Math.round(F.w / f.s / CAMPMAP.km / 10) * 10) }));
    mp.obj.setText(typeof campObjective === 'function' ? campObjective(C) : '');
  }
  // the rings round the star and the belts as rings of rocks (src/campsol.js; card space-game-campaign-sol), under everything else, clipped to the frame
  const wd = typeof campWorldOf === 'function' ? campWorldOf(C.level) : null;
  if (wd) {
    const sp = { x: X(wd.star.x), y: Y(wd.star.y) }, proj = (x, y) => ({ x: X(x), y: Y(y) });
    g.lineStyle(1, 0x7fa8c8, 0.24);
    wd.rings.forEach(r => campMapArcs(sp.x, sp.y, r * f.s, F).forEach(pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.strokePath(); }));
    g.fillStyle(0xb9a37a, 0.8);
    wd.bands.forEach(b => campMapDotsIn(b.dots, proj, F).forEach(p => g.fillRect(p.x - 0.5, p.y - 0.5, 1.7, 1.7)));
    wd.clusters.forEach(c => campMapDotsIn(c.dots, proj, F).forEach(p => g.fillRect(p.x - 0.5, p.y - 0.5, 1.7, 1.7)));
  }
  if (typeof campMapStationSync === 'function') campMapStationSync(s, mp, X, Y, F, time); // the stations as their own picture beside their planet, not a plain mark (src/campmapstation.js; switch: mapstation)
  // the marks, the places first and the carrier last (campMapMarks sorts them)
  const marks = campMapMarks(C, mp.whole, typeof campSquadsShown === 'function' ? campSquadsShown(s.pn, C, (s.time && s.time.now) || time) : []); // a squad in focus (or one just given an order) has coloured dots; the map closes the lists, so this is the kept ring
  const flat = typeof slookOn === 'function' && slookOn(); // the new ship look (src/shiplook.js): a ship is its signal shape on the map, in its side's colour (hostile pink, aliens violet); asked once a frame
  if (typeof m1rocksMapPaint === 'function') m1rocksMapPaint(s, g, X, Y, F, f.s); // the rocks the ambush of 1.1 hides in: small grey marks under everything else (src/m1rocks.js; scenery, no name, not to be clicked)
  marks.forEach(m => {
    if (mp.z > 1.01 && !CAMPMAP_PINNED.includes(m.type) && !m.you && (X(m.x) < F.x || X(m.x) > F.x + F.w || Y(m.y) < F.y || Y(m.y) > F.y + F.h)) return; // zoomed in, what is out of the frame is not drawn on its edge (that was for the whole level); the carrier, the mothership and the convoys still are
    const p = pin(X(m.x), Y(m.y));
    if (flat && m.type === 'torpedo') m.color = slookInt(slookColor(slookMapType('torpedo'))); // a torpedo coming at you is hostile: pink
    if (flat && m.type === 'convoy' && m.to) { const q = pin(X(m.to.x), Y(m.to.y)); g.lineStyle(1, m.color, 0.55).lineBetween(p.x, p.y, q.x, q.y); } // a convoy's course to where it is heading, as before (the sign replaces only its dot)
    if (flat && m.kind && slookGlyphMark(g, m, p.x, p.y)) { if (m.arming) g.lineStyle(1.5, slookInt(SLOOK.C.foe), 0.5 + 0.5 * Math.sin(time / 120)).strokeCircle(p.x, p.y, 8 + 2 * Math.sin(time / 120)); } // a ship: its signal shape (a torpedo boat keeps its ring while it arms, pink)
    else if (m.type === 'place') { const r = Math.max(m.color === col.star ? 7 : 5, m.r * f.s); g.fillStyle(m.color, 0.85).fillCircle(p.x, p.y, r); g.lineStyle(1, m.color, 0.5).strokeCircle(p.x, p.y, r + 4); if (m.outpost && !(typeof campMapStationHas === 'function' && campMapStationHas(mp, m.id))) { if (mp.dom) g.lineStyle(1.5, CAMPMAPPANEL.dock, 0.85).strokeCircle(p.x, p.y, r + 8); else { const q = r + 9; g.lineStyle(2, 0x6dff9c, 0.95).strokeRect(p.x - q, p.y - q, q * 2, q * 2); g.fillStyle(0x6dff9c, 0.95).fillRect(p.x - 2, p.y - q - 5, 4, 4); } } } // a friendly outpost (the level's `outposts`) wears a green frame and a beacon: the dock // a dock (the level's `outposts`): a thin pale ring on the page HUD's card (yours: pale blue; gold is for the goal), a green frame and a beacon on the glass map
    else if (m.type === 'wp') { g.lineStyle(1.5, m.color, 0.95).lineBetween(p.x, p.y, p.x, p.y - 13); g.fillStyle(m.color, 0.95).fillTriangle(p.x, p.y - 13, p.x + 9, p.y - 9, p.x, p.y - 5); g.lineStyle(1, m.color, 0.6).strokeCircle(p.x, p.y, 4); } // the waypoint flag (src/campwaypoint.js)
    else if (m.type === 'gate') { const r = Math.max(10, m.r * f.s), br = 0.5 + 0.5 * Math.sin(time / 1300); g.fillStyle(m.color, 0.05).fillCircle(p.x, p.y, r); g.lineStyle(1.5, m.color, 0.45 + 0.15 * br).strokeCircle(p.x, p.y, r); g.lineStyle(1.5, m.color, 0.9).strokeCircle(p.x, p.y, 4.5); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.lineBetween(p.x + Math.cos(a) * 6.5, p.y + Math.sin(a) * 6.5, p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10); } } // an ancient gate: a calm ring the size of its quiet zone (never smaller than a dock's mark) and a small core with four ticks (card space-game-gates-map-and-return)
    else if (m.type === 'lane') { // a lane of a fork in the road (src/camproute.js): the chosen one is a firm green line, the others are dashed; one that a scout has read is brighter
      const pts = m.pts.map(q => pin(X(q.x), Y(q.y))), col = m.chosen ? 0x6dff9c : 0x7fe9ff;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dist = Math.hypot(b.x - a.x, b.y - a.y), n = m.chosen ? 1 : Math.max(1, Math.round(dist / 12)); g.lineStyle(m.chosen ? 2 : 1.2, col, m.chosen ? 0.9 : m.known ? 0.7 : 0.4); for (let k = 0; k < n; k += (m.chosen ? 1 : 2)) { const t0 = k / n, t1 = Math.min(1, (k + (m.chosen ? 1 : 0.55)) / n); g.lineBetween(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0, a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1); } }
    }
    else if (m.type === 'objective') { const r = Math.max(12, m.r * f.s); g.lineStyle(2, 0xffd24a, 0.95).strokeCircle(p.x, p.y, r); g.lineStyle(1, 0xffd24a, 0.5).strokeCircle(p.x, p.y, r + 5); } // the mission's place
    else if (m.type === 'relic') {
      const r = Math.max(7, m.r * f.s); g.lineStyle(2, col.relic, 0.55).strokeCircle(p.x, p.y, r);
      if (m.hold > 0) { g.lineStyle(4, col.relic, 1); g.beginPath(); g.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, m.hold)); g.strokePath(); }
    } else if (m.type === 'anomaly') { // unlabelled and warped: broken rings that wobble, and a question mark; decloaked, the cache's ring and a gold diamond
      const w = Date.now() / 500;
      if (m.shown) { g.lineStyle(1.5, m.color, 0.7).strokeCircle(p.x, p.y, Math.max(7, m.r * f.s)); g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 5 }, { x: p.x + 5, y: p.y }, { x: p.x, y: p.y + 5 }, { x: p.x - 5, y: p.y }], true); }
      else { for (let i = 0; i < 3; i++) { const a0 = w * (i % 2 ? -1 : 1) + i * 2.1; g.lineStyle(1.5, m.color, 0.35 + 0.25 * Math.sin(w + i)); g.beginPath(); g.arc(p.x, p.y, 8 + i * 3.5 + Math.sin(w * 1.3 + i) * 1.2, a0, a0 + 1.7); g.strokePath(); }
        g.lineStyle(1.8, m.color, 0.95); g.beginPath(); g.arc(p.x, p.y - 2.5, 2.6, Math.PI, 2.35 * Math.PI); g.lineTo(p.x, p.y + 1.2); g.strokePath(); g.fillStyle(m.color, 1).fillCircle(p.x, p.y + 4.2, 0.9); }
    } else if (m.type === 'cache' || m.type === 'scan') g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 4 }, { x: p.x + 4, y: p.y }, { x: p.x, y: p.y + 4 }, { x: p.x - 4, y: p.y }], true);
    else if (m.type === 'rock') g.fillStyle(m.color, 0.9).fillRect(p.x - 1.5, p.y - 1.5, 3, 3); // a rock: a small grey square
    else if (m.type === 'pickup') g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 2.5 }, { x: p.x + 2.5, y: p.y }, { x: p.x, y: p.y + 2.5 }, { x: p.x - 2.5, y: p.y }], true); // ore lying about: a small gold diamond
    else if (m.type === 'tower') g.fillStyle(m.color, 1).fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
    else if (m.type === 'convoy') {
      if (m.to) { const q = pin(X(m.to.x), Y(m.to.y)); g.lineStyle(1, m.color, 0.55).lineBetween(p.x, p.y, q.x, q.y); } // a line to where it is heading
      g.fillStyle(m.color, 1).fillCircle(p.x, p.y, 3.5);
    } else if (m.type === 'scout') { const pk = flat ? slookInt(SLOOK.C.foe) : m.color; g.lineStyle(1.5, pk, 0.4).strokeCircle(p.x, p.y, 7); for (let i = 0; i < Math.min(m.n, 8); i++) { const a = i * 2.4; g.fillStyle(pk, 0.45).fillCircle(p.x + Math.cos(a) * 3.2, p.y + Math.sin(a) * 3.2, 1.3); } } // a wave a fighter has revealed (card space-game-fighter-job-31): a dim ring and a dot for each ship, where it will come from, until it is real
    else if (m.type === 'alien' || m.type === 'pirate') g.fillStyle(m.color, 1).fillCircle(p.x, p.y, 2.5);
    else if (m.type === 'tboat') { // a torpedo boat: a dart pointing the way it flies, with a bar across its tail (the tube); a ring pulses while it arms
      const a = m.rot || 0, c = Math.cos(a), sn = Math.sin(a), q = (x, y) => ({ x: p.x + c * x - sn * y, y: p.y + sn * x + c * y });
      g.fillStyle(m.color, 1).fillPoints([q(5, 0), q(-3.5, -3), q(-3.5, 3)], true); g.lineStyle(1.5, m.color, 1).lineBetween(q(-5, -3.6).x, q(-5, -3.6).y, q(-5, 3.6).x, q(-5, 3.6).y);
      if (m.arming) g.lineStyle(1.5, 0xffe08a, 0.5 + 0.5 * Math.sin(time / 120)).strokeCircle(p.x, p.y, 8 + 2 * Math.sin(time / 120));
    } else if (m.type === 'torpedo') { // a torpedo in flight: a bright diamond with a pulsing ring, bigger than any other mark but the mothership's
      const r = 4 + 1.5 * Math.sin(time / 110); g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 4 }, { x: p.x + 4, y: p.y }, { x: p.x, y: p.y + 4 }, { x: p.x - 4, y: p.y }], true); g.lineStyle(1.5, m.color, 0.8).strokeCircle(p.x, p.y, r + 4);
    }
    else if (m.type === 'patrol') { g.fillStyle(m.color, 1).fillCircle(p.x, p.y, 2.5); g.lineStyle(1, m.color, 0.8).strokeCircle(p.x, p.y, 5); } // a neutral patrol: a dot in a ring
    else if (m.type === 'miner') g.fillStyle(m.color, 1).fillRect(p.x - 2.5, p.y - 2.5, 5, 5); // a neutral miner: a small pale square
    else if (m.type === 'wing' && m.you) { const a = m.rot || 0, tri = [{ x: p.x + Math.cos(a) * 6, y: p.y + Math.sin(a) * 6 }, { x: p.x + Math.cos(a + 2.5) * 4, y: p.y + Math.sin(a + 2.5) * 4 }, { x: p.x + Math.cos(a - 2.5) * 4, y: p.y + Math.sin(a - 2.5) * 4 }]; g.fillStyle(m.color, 1).fillPoints(tri, true); g.lineStyle(1, CYAN, 1).strokePoints(tri, true); } // the fighter he flies (card space-game-fly-fighter-l4): a small triangle pointing where it flies, with the cruiser's cyan outline
    else if (m.type === 'wing') { const sc = m.squad && CAMP.wing.squadColor[m.squad]; g.fillStyle(sc || m.color, 1).fillCircle(p.x, p.y, sc ? 3 : 2); if (sc) g.fillStyle(0xffffff, 0.9).fillCircle(p.x, p.y, 1); } // a fighter of a squad in focus has a dot in its squad's colour, a little larger, with a white spark in the middle, so it is never taken for an alien's or a pirate's flat dot (the red and the yellow are near theirs); any other fighter and an escort are plain mint dots (card space-game-squad-rings)
    else if (m.type === 'rival') { g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 6 }, { x: p.x + 6, y: p.y }, { x: p.x, y: p.y + 6 }, { x: p.x - 6, y: p.y }], true); g.lineStyle(1.5, m.color, 0.9).strokeCircle(p.x, p.y, 9); } // the rival ship: a diamond in a ring, the pirates' yellow
    else if (m.type === 'mother') g.fillStyle(m.color, 1).fillPoints([{ x: p.x, y: p.y - 7 }, { x: p.x + 7, y: p.y }, { x: p.x, y: p.y + 7 }, { x: p.x - 7, y: p.y }], true);
    else if (m.type === 'carrier') {
      const a = m.rot || 0, tri = [{ x: p.x + Math.cos(a) * 9, y: p.y + Math.sin(a) * 9 }, { x: p.x + Math.cos(a + 2.5) * 6, y: p.y + Math.sin(a + 2.5) * 6 }, { x: p.x + Math.cos(a - 2.5) * 6, y: p.y + Math.sin(a - 2.5) * 6 }];
      g.fillStyle(m.color, 1).fillPoints(tri, true); g.lineStyle(1, CYAN, 1).strokePoints(tri, true);
    }
    if (m.hull != null) { const K = CAMP.charge, Q = K.mark, k = m.loud || 0, h = campChargeLook(k, Q.line, Q.h), by = p.y - Q.gap - h; if (k > 0) g.fillStyle(0x02060d, K.bar.back * k).fillRect(p.x - Q.w / 2 - 1, by - 1, Q.w + 2, h + 2); g.fillStyle(0x16293d, campChargeLook(k, K.line.back, 1)).fillRect(p.x - Q.w / 2, by, Q.w, h); g.fillStyle(K.color[m.band], 1).fillRect(p.x - Q.w / 2, by, Math.max(1, Math.round(Q.w * m.hull)), h); if (m.hit > 0 && k > 0) g.lineStyle(1, 0xffffff, 0.4 + 0.6 * m.hit).strokeRect(p.x - Q.w / 2 - 1, by - 1, Q.w + 2, h + 2); } // a ship you protect: its hull over its mark, a thin line, the full bar while it is under attack, no number (cards space-game-protected-health and space-game-health-bar-quiet)
  });
  if (typeof campJuiceMapWreckPaint === 'function') campJuiceMapWreckPaint(s, g, X, Y, F); // a fading cross where each ship died, OVER the ships' marks (src/campjuicemapwreck.js; switch: mapwrecks): under them a fight's cluster of dots hid every one
  campFirePaint(mp.fire, C, g, F, f, performance.now()); // the fight over the marks: volleys, bullets, missiles, mining beams, rings and flashes (src/campmapfire.js), thin and cut to the frame
  // ---- navigate (card space-game-campaign-navigate): the goal pulses with a line from the carrier and its distance and flight time; the chosen row has a frame; the place you are flying to has a line ----
  if (time - mp.rowsAt >= 250 || mp.dirty) { mp.rows = campNavRows(C); mp.rowsAt = time; mp.dirty = false; } // the list is rebuilt four times a second: ships move
  let sel = mp.rows.findIndex(r => r.id === mp.selId); if (sel < 0) { sel = 0; mp.selId = mp.rows[0] ? mp.rows[0].id : ''; }
  const me = marks.find(m => m.type === 'carrier'), cp = me ? pin(X(me.x), Y(me.y)) : null, goal = mp.rows.find(r => r.goal), N = C.nav, pulse = 0.5 + 0.5 * Math.sin(time / 220), gc = CAMPNAV.color;
  const route = (r, color, alpha) => { const q = pin(X(r.x), Y(r.y)); if (cp) g.lineStyle(1.5, color, alpha).lineBetween(cp.x, cp.y, q.x, q.y); return q; };
  if (goal) {
    const q = route(goal, gc.goal, 0.55), d = cp ? Math.hypot(goal.x - C.carrier.x, goal.y - C.carrier.y) : 0;
    g.lineStyle(2, gc.goal, 0.5 + 0.5 * pulse).strokeCircle(q.x, q.y, 11 + 4 * pulse);
    mp.goalText.setVisible(true).setPosition(q.x, q.y - 22);
    if (mp.dom) { // the word is a gold pill on the card, kept inside the frame (over the ring when the goal is at the top edge it is under it)
      const gw = mp.goalText.width + 14, gh = mp.goalText.height + 3, ring = 17, inF = c => c.x - gw / 2 >= F.x + 3 && c.x + gw / 2 <= F.x + F.w - 3 && c.y - gh / 2 >= F.y + 3 && c.y + gh / 2 <= F.y + F.h - 3;
      const cands = [{ x: q.x, y: q.y - 22 }, { x: q.x, y: q.y + 22 }, { x: q.x + ring + gw / 2 + 6, y: q.y }, { x: q.x - ring - gw / 2 - 6, y: q.y }, { x: q.x, y: q.y - 22 - gh - 4 }, { x: q.x, y: q.y + 22 + gh + 4 }].filter(inF);
      const clear = (mp.nameObjs || []).filter(t => t && t.world && t.visible !== false && !t.gone).map(t => ({ x: t.x - t.width / 2, y: t.y - t.height / 2, w: t.width, h: t.height })).concat(campMapObstacles(mp, marks, true).map(o => ({ x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2 })));
      const at = campMapFreeSpot(cands, gw, gh, clear) || cands[0] || { x: Math.max(F.x + gw / 2 + 3, Math.min(F.x + F.w - gw / 2 - 3, q.x)), y: Math.max(F.y + gh / 2 + 3, Math.min(F.y + F.h - gh / 2 - 3, q.y - 22)) }, gx = at.x, gy = at.y; // the word: above the ring, else under it, else beside it, inside the frame and clear of the names and the ships
      mp.goalText.setPosition(gx, gy); g.fillStyle(0xe9b872, 0.16).fillRoundedRect(gx - gw / 2, gy - gh / 2, gw, gh, gh / 2); g.lineStyle(1, 0xe9b872, 0.5).strokeRoundedRect(gx - gw / 2, gy - gh / 2, gw, gh, gh / 2);
    }
    mp.routeText.setVisible(!!cp).setText(uiText('camp.map.route', { km: campNavKm(d), s: campNavEta(C, campNavFlight(C, goal, d)) }));
    mp.routeAt = cp ? { cp, q } : null; // where the label goes is decided below, once the Fly and Fast buttons are placed (card space-game-l1-mine-goal: it sat under them when the goal was near)
    if (!cp) mp.routeText.setPosition(0, 0);
  } else { mp.goalText.setVisible(false); mp.routeText.setVisible(false); mp.routeAt = null; }
  if (N) { route({ x: N.x, y: N.y }, gc.select, 0.85); if (!mp.dom) campMapFitOne(mp.dest, uiText('camp.map.dest', { name: N.name }) + '  ' + campNavKm(Math.hypot(N.x - C.carrier.x, N.y - C.carrier.y)) + ' km'); } else if (!mp.dom) mp.dest.setText('');
  const chosen = mp.rows[sel]; if (chosen) { const q = pin(X(chosen.x), Y(chosen.y)); if (!mp.dom) g.lineStyle(2, gc.select, 1).strokeRect(q.x - 9, q.y - 9, 18, 18); else if (chosen.id !== mp.setId) g.lineStyle(1.5, 0xe6edf7, 0.9).strokeCircle(q.x, q.y, 11); } // the row the list has lit: a bright square on the glass map, a thin ring in the page's ink on the card (a place you have set has its own white ring)
  // ---- set by a click (card space-game-map-click-fly): the place has a ring and a line from the carrier, its distance, and two small buttons beside it: Fly (regular speed) and Fast (a burn) ----
  if (mp.flewId && mp.setId === mp.flewId && !(N && N.on)) { mp.setId = ''; mp.flewId = ''; } // the trip is over (arrived, cleared, a steering key): the place is no longer set
  const setRow = mp.setId ? mp.rows.find(r => r.id === mp.setId) : null; if (mp.setId && !setRow) mp.setId = '';
  if (setRow) { // the buttons stay live for the whole flight: the active one is marked, the target is kept and a press only changes the speed (Troy, 20 Nov 2026; card space-game-campaign-fast-board)
    const q = route(setRow, gc.select, 0.7), d = Math.hypot(setRow.x - C.carrier.x, setRow.y - C.carrier.y), eta = n => typeof cruiseEtaText === 'function' ? cruiseEtaText(n) : n + ' s';
    g.lineStyle(2, 0xffffff, 0.9).strokeCircle(q.x, q.y, 13 + 2 * pulse);
    const here = N && N.on && N.id === (setRow.of || setRow.id), on = uiText('camp.map.on'), flyOn = here && !N.fast, fastOn = here && N.fast; // which one is going
    const take = setRow.kind === 'lane' && !!C.route && !C.route.passed; // a lane of a fork: the fourth button, Take (the pick); the lane's own line says it when it is the chosen one
    let w, h;
    if (mp.dom) { // the pills of the page HUD's card (src/campmappanel.js): Fly and Fast with their key chips, and Take on a lane
      const B = campMapPanelButtons(s, { fly: { t: eta(campNavEta(C, campNavFlight(C, setRow, d))), on: flyOn }, fast: { t: eta(campNavEta(C, campNavFlight(C, setRow, d), true)), on: fastOn }, take: take ? { text: uiText('camp.map.take') + (setRow.chosen ? '  ' + on : ''), on: !!setRow.chosen } : null }); w = B.w; h = B.h;
    } else {
      mp.btnFly.setText(uiText('camp.map.fly', { t: eta(campNavEta(C, campNavFlight(C, setRow, d))) }) + (flyOn ? '  ' + on : '')).setBackgroundColor(flyOn ? '#1f7f95' : '#0a3a4a').setVisible(true);
      mp.btnFast.setText(uiText('camp.map.fast', { t: eta(campNavEta(C, campNavFlight(C, setRow, d), true)) }) + (fastOn ? '  ' + on : '')).setBackgroundColor(fastOn ? '#1f7f95' : '#0a3a4a').setAlpha(1).setVisible(true);
      mp.btnTake.setText(uiText('camp.map.take') + (setRow.chosen ? '  ' + on : '')).setBackgroundColor(setRow.chosen ? '#1f7f95' : '#0a3a4a').setVisible(take);
      w = Math.max(mp.btnFly.width, mp.btnFast.width, take ? mp.btnTake.width : 0); h = mp.btnFly.height;
    }
    const right = q.x + 22 + w <= F.x + F.w - 4, bx = right ? q.x + 22 : Math.max(F.x + 4, q.x - 22 - w), by = Math.max(F.y + 4, Math.min(F.y + F.h - (take ? 3 : 2) * h - 12, q.y - h - 2)); // beside the mark, on the side with room, inside the frame
    if (mp.dom) campMapPanelPlace(s, bx, by, h); else { mp.btnFly.setPosition(bx, by); mp.btnFast.setPosition(bx, by + h + 4); mp.btnTake.setPosition(bx, by + 2 * (h + 4)); }
    if (!N && !mp.dom) campMapFitOne(mp.dest, uiText('camp.map.set', { name: setRow.name }) + '  ' + campNavKm(d) + ' km');
  } else if (mp.dom) campMapPanelButtons(s, null); else { mp.btnFly.setVisible(false); mp.btnFast.setVisible(false); mp.btnTake.setVisible(false); }
  if (mp.routeAt) { // the route label, beside the line, where it is on no name and under no button: the whole-system map has the belts' names on the route; the buttons are boxes like the names
    const names = (mp.nameObjs || []).filter(t => t && t.visible !== false && !t.gone).map(t => ({ x: t.x - t.width / 2, y: t.y - t.height / 2, w: t.width, h: t.height })), btns = mp.dom ? campMapPanelBoxes(s) : [mp.btnFly, mp.btnFast, mp.btnTake].filter(b => b && b.visible && b.width).map(b => ({ x: b.x, y: b.y, w: b.width, h: b.height }));
    const { cp, q } = mp.routeAt, rw = mp.routeText.width || 120, rh = mp.routeText.height || 16, gt = mp.goalText, goalBox = gt && gt.visible && gt.width ? [{ x: gt.x - gt.width / 2, y: gt.y - gt.height / 2, w: gt.width, h: gt.height }] : [];
    // a line too short to hold the label (the cruiser at the goal's own place) puts it beside the two marks, not on them (card space-game-map-title-and-labels); the word GOAL is a box it keeps out of too
    const short = Math.hypot(q.x - cp.x, q.y - cp.y) < rw + 2 * CAMPMAP.routeR, spots = (short ? campMapRouteBeside(cp, q, rw, rh, F) : []).concat(campMapRouteSpots(cp, q));
    const spot = campMapFreeSpot(spots, rw, rh, names.concat(btns, goalBox)) || { x: (cp.x + q.x) / 2, y: (cp.y + q.y) / 2 - 10 };
    mp.routeText.setPosition(spot.x, spot.y); mp.routeAt = null;
  }
  const win = navpanelLines(mp.rows, sel, CAMP.nav.list, CAMPNAV.groups); // the Long Haul nav panel's own windowing: headings, and the chosen row kept in view
  if (mp.dom) { // the column of the card (src/campmappanel.js): page panels written from a pure model, ten a second (the radio panel fades every frame)
    const M = campMapPanelDue(s, time) ? campMapPanelModel(C, mp, { rows: mp.rows, sel, win, setRow, setDist: setRow ? Math.hypot(setRow.x - C.carrier.x, setRow.y - C.carrier.y) : 0, legend: campMapLegend(C, marks), docks: marks.filter(m => m.type === 'place' && m.outpost).length, km: hudFmt(Math.round(F.w / f.s / CAMPMAP.km / 10) * 10), flat }) : null;
    if (typeof campPageHudHideLines === 'function') campPageHudHideLines(s, true); // the canvas lines the page HUD replaces (the goal line at the top centre, the key line at the bottom) stay hidden while the card is up: it does not cover the screen's edge as the glass did
    campMapPanelPaint(s, M, time);
    return;
  }
  mp.list.forEach((t, k) => {
    const ln = win.lines[k]; t.rowId = '';
    if (!ln) { t.setVisible(false); return; }
    t.setVisible(true);
    if (ln.head) { t.setText('  ' + ln.head).setColor('#5b7a92'); return; }
    const r = ln.row; t.rowId = r.id;
    t.setText((ln.i === sel ? '> ' : '  ') + (String(r.name).length > 16 ? String(r.name).slice(0, 15) + '\u2026' : String(r.name)).padEnd(16) + (campNavKm(r.dist) + ' km').padStart(9)).setColor(ln.i === sel ? '#ffffff' : r.goal ? '#ffd37a' : '#9fe9ff');
  });
  // the legend: what is on the map now
  const rows = campMapLegend(C, marks);
  mp.leg.forEach((t, i) => {
    const r = rows[i]; if (!r) { t.setVisible(false); return; }
    t.setVisible(true).setText(r.text); g.fillStyle(flat && SLGLYPH.types[r.type] ? slookInt(slookColor(slookMapType(r.type))) : r.color, 1).fillCircle(CAMPMAP_SIDE.x + 6, t.y, 4);
  });
}

// ---- picking (card space-game-campaign-navigate): the keys and the clicks of the open map ----
// fly there: the same for a key, a click and the words (src/campnav.js campNavGo). fast: the Fast button, Shift+Enter (a burn at CAMP.nav.fast times the speed); the words and Enter fly at regular speed.
// A place you are already at says so and does nothing.
function campMapFly(s, row, fast) {
  const C = s.camp; if (!C || !row || C.result) return false;
  const t = campNavTarget(C, row) || row, d = Math.hypot(t.x - C.carrier.x, t.y - C.carrier.y);
  if (!row.moving && d - campNavStop(row.kind, t) <= CAMP.nav.arrive) { toast(s, uiText('camp.nav.there', { name: row.name }), '#ffd37a'); return false; }
  const r = campNavFly(C, row, fast, 'click'); // regular speed, or Fast (a burn tows the wing: src/campnav.js)
  if (s.mp) { s.mp.dirty = true; if (r.ok) { s.mp.setId = s.mp.flewId = row.id; } } return !!r.ok; // the place stays set, with its buttons, while the trip lasts
}
// the pick at a fork in the road (card space-game-scout-route): the Take button and the key T; the answer is a toast, the same words as the strip's
function campMapTake(s, row) {
  const C = s.camp; if (!C || !row || row.kind !== 'lane' || C.result) return false;
  const r = campOrder(C, 'lane', row, 'click'); toast(s, r.say, r.ok ? '#b8f0ff' : '#ffb454'); if (s.mp) s.mp.dirty = true; return !!r.ok;
}
// a key while the map is open (card one-list-keys): Up and Down step the marks, Left and Right go to the last or the next group, Enter flies there (Shift+Enter fast),
// X clears the trip (T took a lane at a fork until card space-game-cut-lane-fork: the Take button below is dormant with the route system). The digits and A D are not the map's any more (no key is reused: A and D are the target's). true when the key was the map's.
function campMapKey(s, code, shift) {
  const mp = s.mp; if (!mp) return false;
  const rows = mp.rows, at = Math.max(0, rows.findIndex(r => r.id === mp.selId));
  const set = i => { if (rows.length) { mp.selId = rows[((i % rows.length) + rows.length) % rows.length].id; mp.userSel = true; } return true; }; // a choice in the list is what the zoom is about (campMapFocus)
  if (code === 'ArrowUp') return set(at - 1);
  if (code === 'ArrowDown') return set(at + 1);
  if (code === 'ArrowLeft' || code === 'ArrowRight') {
    const groups = rows.map(r => r.group).filter((g, i, a) => a.indexOf(g) === i); if (!groups.length) return true;
    const gi = groups.indexOf(rows[at] ? rows[at].group : ''), next = groups[(gi + (code === 'ArrowRight' ? 1 : -1) + groups.length) % groups.length];
    return set(rows.findIndex(r => r.group === next));
  }
  if (code === 'Enter' || code === 'NumpadEnter') { if (rows[at]) campMapFly(s, rows[at], !!shift); return true; } // Enter: regular speed; Shift+Enter: fast
  if (code === 'KeyX') { if (s.camp && s.camp.nav) { campNavClear(s.camp, 'clear'); mp.dirty = true; } if (mp.flewId && mp.setId === mp.flewId) { mp.setId = ''; mp.flewId = ''; } return true; }
  return false;
}
function campMapWpAt(s, px, py) { // the flag at the point of the map under the click (the map's scale and centre, mp.fit): set, selected, and the list and marks redrawn; true when set
  const mp = s.mp, F = campMapFrameOf(mp), f = mp.fit, set = campWpSet(s.camp, f.cx + (px - (F.x + F.w / 2)) / f.s, f.cy + (py - (F.y + F.h / 2)) / f.s);
  if (!set) return false; mp.selId = mp.setId = CAMPWP.id; mp.userSel = true; mp.dirty = true; return true;
}
// a click: on one of the two buttons by a place you have set (Fly, Fast), on a line of the list, or on a mark of the map. A place is SET by the first click (ring, line, distance, the two buttons)
// and flown to at regular speed by a second click on it (card space-game-map-click-fly: a click used to fly at once). true when it picked something.
function campMapClick(s, px, py, shift) {
  const mp = s.mp; if (!mp) return false;
  const onBtn = t => !!t && t.visible && px >= t.x && px <= t.x + t.width && py >= t.y && py <= t.y + t.height;
  if (onBtn(mp.btnTake)) { const set = mp.rows.find(r => r.id === mp.setId); if (set) campMapTake(s, set); return true; }
  if (onBtn(mp.btnFly) || onBtn(mp.btnFast)) { const set = mp.rows.find(r => r.id === mp.setId); if (set) campMapFly(s, set, onBtn(mp.btnFast)); return true; }
  const F = campMapFrameOf(mp), hit = mp.list.find(t => t.rowId && px >= t.x && px <= t.x + 260 && Math.abs(py - t.y) <= 11);
  if (shift && !hit && px >= F.x && px <= F.x + F.w && py >= F.y && py <= F.y + F.h && typeof campWpSet === 'function' && s.camp && campMapWpAt(s, px, py)) return true; // SHIFT + click always drops the flag, over a mark too (src/campwaypoint.js)
  let row = hit ? mp.rows.find(r => r.id === hit.rowId) : null;
  const inF = r => { const q = campMapPoint(mp.fit, F, r.x, r.y); return q.x >= F.x && q.x <= F.x + F.w && q.y >= F.y && q.y <= F.y + F.h; };
  let cycled = false;
  if (!row && px >= F.x && px <= F.x + F.w && py >= F.y && py <= F.y + F.h) { // a mark of the map: every row has one (ships, enemies, ore, rocks, places); the first click sets the nearest, the next on the same spot takes the next of the stack
    const stack = campNavPickStack(mp.rows.filter(inF), (x, y) => campMapPoint(mp.fit, F, x, y), px, py), at = stack.findIndex(r => r.id === mp.setId), same = !!mp.lastClick && Math.hypot(px - mp.lastClick.x, py - mp.lastClick.y) <= CAMP.nav.stackSame;
    if (stack.length > 1 && at >= 0 && same) { row = stack[(at + 1) % stack.length]; cycled = true; } else row = stack[0] || null;
  }
  mp.lastClick = row && !hit ? { x: px, y: py } : null;
  if (!row && !hit && px >= F.x && px <= F.x + F.w && py >= F.y && py <= F.y + F.h && typeof campWpSet === 'function' && s.camp) { // a click on NOTHING on the map: the waypoint flag there, set and held (src/campwaypoint.js); Fly, Fast and Enter fly to it
    if (campMapWpAt(s, px, py)) return true;
  }
  return campMapPickRow(s, row, cycled);
}
// a row picked, by a click on the map, on a line of the list, or (the page HUD's card) on a row of its list panel (campMapRowClick): the first pick sets the place, a second on it flies
function campMapPickRow(s, row, cycled) {
  const mp = s.mp; if (!mp || !row) return false;
  mp.selId = row.id; mp.userSel = true;
  if (row.kind === 'place' && s.camp && typeof campFriHold === 'function') campFriHold(s.camp, row.id); // an outpost or a planet clicked on the map is the held target (card space-game-keys3-select): Fly to the target goes there, E guards it, the target box shows it
  if (mp.setId === row.id && !cycled) campMapFly(s, row, false); else { mp.setId = row.id; mp.dirty = true; } // a second click on the same lone mark: regular speed; on a stack it takes the next one
  return true;
}
function campMapRowClick(s, id) { const mp = s && s.mp; if (!mp) return false; mp.lastClick = null; return campMapPickRow(s, mp.rows.find(r => r.id === id), false); }
