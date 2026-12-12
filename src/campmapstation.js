// ---------- THE TAB MAP SHOWS THE STATION'S PICTURE (night card space-game-night-looks-12dec, from the parked card "Tab map shows the 3D station picture, not a plain mark (drawing only)") ----------
// On the map a dock was a thin ring round its planet (the page HUD's card) or a green frame with a beacon (the glass map): a mark, not a place. With the switch on, every station of the level (a place with a `base`, and every outpost:
// campStationName, src/campworldstation.js) is drawn on the map as THE SAME PICTURE the flight view shows (campStationTexture: the 3D model seen from above, src/orbstbake.js, or the flat steel one with ?station3d=0), beside its planet on the
// side it really stands (campStationAt), its ring turning with the same clock. It is never smaller than CAMPMAPST.least px, so far out it is still a station; zoomed in it is its true size. The plain mark is not drawn where the picture is.
// DRAWING ONLY: nothing of the sim, the map's rows, its clicks or its names is changed. The switch: CAMP.flags.mapstation (on) and the address ?mapstation=0; off, the map is as it was and nothing is made.
//   campMapStationOn()                      the switch
//   campMapStationList(C, whole)            PURE: [{ id, x, y, px, py, pr }]: the stations of the places the map shows (x, y the station's middle; px, py, pr its place and that place's radius), world px
//   campMapStationSpot(P, S, r, half)       PURE: { x, y } on the screen: the station's own spot, pushed out along the same line so the picture (half wide) clears its place's disc and ring (r)
//   campMapStationSize(scale, world)        PURE: px across on the map: its true size at the map's scale, never under `least`
//   campMapStationHas(mp, id)               is this place's station drawn as a picture now (the map's plain dock mark asks)
//   campMapStationSync(s, mp, X, Y, F, time) once a frame from campMapPaint: makes the images once (the map's own objects: they go when it closes), places, sizes and turns them
const CAMPMAPST = { least: 44, gap: 3, ring: 5, depth: 153, alpha: 1 };
function campMapStationOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.mapstation === true;
  try { if (on && typeof location === 'object' && location && /[?&]mapstation=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function campMapStationList(C, whole) {
  if (!C || typeof campPlaces !== 'function' || typeof campStationName !== 'function' || typeof campStationAt !== 'function') return [];
  const L = C.L || (typeof CAMP === 'object' && CAMP.levels ? CAMP.levels[C.level] : null), pl = campPlaces(C.level) || {}, out = [];
  Object.keys(pl).forEach(id => {
    const p = pl[id]; if (!p || p.hidden || (p.far && !whole && !(L && typeof campMapUsed === 'function' && campMapUsed(L, id)))) return; // the places the map itself shows (src/campmap.js campMapMarks)
    if (!campStationName(p, id, C.level)) return;
    const at = campStationAt(p, id, C.level); out.push({ id, x: at.x, y: at.y, px: p.x, py: p.y, pr: p.r || 60 });
  });
  return out;
}
function campMapStationSpot(P, S, r, half) {
  let dx = S.x - P.x, dy = S.y - P.y, d = Math.hypot(dx, dy); if (!(d > 0.001)) { dx = 0.76; dy = -0.65; d = 1; } // (no offset at all: up and to the right, where a station always stood)
  const need = r + CAMPMAPST.ring + CAMPMAPST.gap + half, k = Math.max(d, need) / d;
  return { x: P.x + dx * k, y: P.y + dy * k };
}
const campMapStationSize = (scale, world) => Math.max(CAMPMAPST.least, (world > 0 ? world : 0) * (scale > 0 ? scale : 0));
const campMapStationHas = (mp, id) => !!(mp && mp.st && mp.st.on && mp.st.imgs[id]);
function campMapStationSync(s, mp, X, Y, F, time) {
  if (!s || !mp || !s.camp || !s.add || !s.textures) return;
  const on = campMapStationOn() && typeof campStationTexture === 'function';
  if (!on) { if (mp.st) { mp.st.on = false; Object.keys(mp.st.imgs).forEach(id => mp.st.imgs[id].setVisible(false)); } return; }
  const V = mp.st || (mp.st = { imgs: {}, on: true, f: -1 }), K = CAMPMAPST, f = mp.fit, pl = campPlaces(s.camp.level) || {}, seen = {}; V.on = true;
  const spin = typeof ORBSTBAKE === 'object' && typeof orbStBakeOn === 'function' && orbStBakeOn() ? Math.floor((time || 0) / ORBSTBAKE.period) % ORBSTBAKE.frames : -1, swap = spin !== V.f; V.f = spin;
  campMapStationList(s.camp, mp.whole).forEach(m => {
    const T = campStationTexture(s, pl[m.id]), tex = s.textures.get(T.key), src = tex && tex.getSourceImage ? tex.getSourceImage() : null, tw = (src && src.width) || (T.R * 2);
    const world = tw * (T.scale || (typeof CAMPSTATION === 'object' ? CAMPSTATION.world / T.R : 0.3)), size = campMapStationSize(f.s, world); // world: how wide the whole picture is in the flight view, world px
    let im = V.imgs[m.id]; if (!im) { im = V.imgs[m.id] = s.add.image(0, 0, T.key).setDepth(K.depth).setAlpha(K.alpha); im.setScrollFactor(0); mp.objs.push(im); }
    else if (swap && spin >= 0 && im.setTexture) im.setTexture(orbStBakeKey(spin));
    const r = Math.max(5, m.pr * f.s), at = campMapStationSpot({ x: X(m.px), y: Y(m.py) }, { x: X(m.x), y: Y(m.y) }, r, size / 2);
    const inside = at.x >= F.x + size / 2 && at.x <= F.x + F.w - size / 2 && at.y >= F.y + size / 2 && at.y <= F.y + F.h - size / 2; // (no mask on the map: a picture that would cross the frame is not drawn)
    im.setPosition(at.x, at.y).setScale(size / tw).setVisible(inside); seen[m.id] = 1;
  });
  Object.keys(V.imgs).forEach(id => { if (!seen[id]) V.imgs[id].setVisible(false); });
}
