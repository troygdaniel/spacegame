// ---------- Reticle boxes: zoomed out in a fight, the things that matter wear a box you can find (card space-game-reticle-boxes; Troy, 3 Dec 2026, playing the true-scale build: zoomed out "its hard to see things") ----------
// The ships are at their true size, so a fight seen from far out is specks among the stars. The quiet chevron of campshipmark.js (6 px) says where a ship is; this says WHAT and how many: four corner brackets round it, in the colour of its side,
// a floor size on the screen so it is never a speck (CAMPRETICLE.floor) and a ship has its box only while it is SMALL on the screen: full under CAMP.reticle.under - fade px, fading out to nothing at CAMP.reticle.under (14; card space-game-reticles-only-when-tiny: at readable sizes a box is clutter; the N row 'Reticle shows under (px)'). The size is the ship's live length x the zoom. Ships of one side that stand close
// on the screen (CAMPRETICLE.merge px) share ONE box that holds them all, with their count in the corner. The goal (amber), a station or a world (grey-blue) that is small on the screen, and the fight ring (the quiet zone's edge) have theirs.
// Drawing only: nothing here is read by the sim; it is one Graphics and a few texts on the HUD's layer, once a frame. One switch, the N panel's row (CAMP.flags.reticles, on).
//   campReticleAlpha(px)                       PURE: 0..1 for a ship px long on the screen: 1 at (under - fade) or less, 0 at under (CAMP.reticle) or more
//   campReticleSize(px)                        PURE: the side of a ship's box on the screen: its length and a pad, never under the floor
//   campReticleGroups(items, merge)            PURE: items { x, y, side, a, px } (screen px) -> boxes { x, y, w, h, n, side, a } where same-side items within `merge` of a box's middle are one box
//   campReticleCorners(x, y, w, h, k)          PURE: the eight short lines (x0, y0, x1, y1) of the four corner brackets of a w by h box about x, y, each k of the side long
//   campReticleSync(scene)                     once a frame, after the far marks: draws them (kept in scene.hud.ret: a scene that starts again has its own)
const CAMPRETICLE = { floor: 18, pad: 6, merge: 30, width: 1.6, corner: 0.32, alpha: 0.9, ring: 0.6, font: 11, count: 14, edge: 12, keep: 40, bodyGone: 64, under: 14, fade: 4, depth: 59, foeDim: 0.4, foeWidth: 1,
  color: { goal: 0xffd37a, place: 0x9fbdd1, ring: 0x9fd8d0, friend: 0x6fd6ff}, text: { goal: '#ffd37a', place: '#b9c8de', friend: '#9fe9ff', foe: '#ff9ec0' } }; // px, but corner (a share of the side), alpha; floor: the box's least side; pad: past the ship; merge: how near ships on the screen are one box; bodyGone: a world's size on the screen past which it needs no box; count: the count's distance from the corner
const campReticleOn = () => typeof campFlag === 'function' ? campFlag('reticles') : false;
function campReticleUnder() { const T = typeof CAMP === 'object' && CAMP && CAMP.reticle ? CAMP.reticle : CAMPRETICLE, u = Number(T.under), f = Number(T.fade); return { under: u >= 0 ? u : CAMPRETICLE.under, fade: f > 0 ? f : CAMPRETICLE.fade }; } // the table's numbers (the N row sets under), with this file's own as the fallback
function campReticleAlpha(px) { const T = campReticleUnder(); if (!(T.under > 0)) return 0; const full = Math.max(0, T.under - T.fade); if (!(px > full)) return 1; return Math.max(0, Math.min(1, (T.under - px) / (T.under - full))); } // under 0: no ship box at all
function campReticleSize(px) { const K = CAMPRETICLE; return Math.max(K.floor, (px > 0 ? px : 0) + 2 * K.pad); }
function campReticleGroups(items, merge) {
  const out = [], m = merge > 0 ? merge : 0;
  (items || []).forEach(it => {
    const half = campReticleSize(it.px) / 2;
    const g = out.find(b => b.side === it.side && Math.hypot(b.x - it.x, b.y - it.y) <= m);
    if (!g) { out.push({ x: it.x, y: it.y, w: half * 2, h: half * 2, n: 1, side: it.side, a: it.a, x0: it.x - half, x1: it.x + half, y0: it.y - half, y1: it.y + half }); return; }
    g.n++; g.a = Math.max(g.a, it.a); g.x0 = Math.min(g.x0, it.x - half); g.x1 = Math.max(g.x1, it.x + half); g.y0 = Math.min(g.y0, it.y - half); g.y1 = Math.max(g.y1, it.y + half);
    g.x = (g.x0 + g.x1) / 2; g.y = (g.y0 + g.y1) / 2; g.w = g.x1 - g.x0; g.h = g.y1 - g.y0; // the box grows to hold every ship in it
  });
  return out.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h, n: b.n, side: b.side, a: b.a }));
}
function campReticleCorners(x, y, w, h, k) {
  const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2, lx = w * (k > 0 ? k : CAMPRETICLE.corner), ly = h * (k > 0 ? k : CAMPRETICLE.corner);
  return [[a, b, a + lx, b], [a, b, a, b + ly], [c, b, c - lx, b], [c, b, c, b + ly], [a, d, a + lx, d], [a, d, a, d - ly], [c, d, c - lx, d], [c, d, c, d - ly]];
}
function campReticleSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, K = CAMPRETICLE; if (!C || !scene.hud || !cam || !scene.add || typeof camzoomSX !== 'function') return;
  if (!scene.hud.ret) scene.hud.ret = { g: scene.add.graphics().setScrollFactor(0).setDepth(K.depth), t: [] }; // kept in scene.hud: its objects are destroyed with a scene that ends
  const V = scene.hud.ret, g = V.g, z = cam.zoom > 0 ? cam.zoom : 1; g.clear(); let n = 0;
  const hide = () => { for (let i = n; i < V.t.length; i++) V.t[i].setVisible(false); };
  if (!campReticleOn() || scene.mode !== 'play' || scene.mp || scene.mode === 'intro') return hide();
  if (typeof tidyScanMarks === 'function' && !tidyScanMarks(C.m1fx)) return hide(); // (the wreck's scan is the picture: the box of the President's ship, behind it, stood on its first line; src/tidy12.js)
  const sx = x => (x - camzoomSX(cam) - W / 2) * z + W / 2, sy = y => (y - camzoomSY(cam) - H / 2) * z + H / 2;
  const x0 = typeof fillX0 === 'function' ? fillX0() : 0, x1 = typeof fillX1 === 'function' ? fillX1() : W, y0 = typeof fillY0 === 'function' ? fillY0() : 0, y1 = typeof fillY1 === 'function' ? fillY1() : H;
  const inside = (x, y) => x >= x0 + K.edge && x <= x1 - K.edge && y >= y0 + K.edge && y <= y1 - K.keep;
  const box = (b, col, a, wd) => { g.lineStyle(wd || K.width, col, a); campReticleCorners(b.x, b.y, b.w, b.h, K.corner).forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.strokePath(); }); };
  const label = (txt, color, x, y, ox, oy, a) => {
    let t = V.t[n]; if (!t) t = V.t[n] = scene.add.text(0, 0, '', { fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', fontSize: K.font + 'px', fontStyle: '600', color: '#ffffff', stroke: '#02060d', strokeThickness: 3 }).setScrollFactor(0).setDepth(K.depth + 1);
    t.setColor(color); if (t.text !== txt) t.setText(txt); t.setOrigin(ox, oy).setPosition(x, y).setAlpha(a).setVisible(true); n++;
  };
  // the ships: one box for the ones of a side that stand together
  const side = typeof slookSideOf === 'function' ? u => slookSideOf(C, u) : u => (u.team === 'earth' ? 'friend' : 'foe'), col = typeof slookColor === 'function' && typeof slookInt === 'function' ? sd => slookInt(slookColor(sd)) : () => 0xffffff;
  const own = typeof SLOOK === 'object' && SLOOK.C ? parseInt(String(SLOOK.C.friendHi).replace('#', ''), 16) : K.color.friend, items = [];
  const sel0 = typeof campSelUnits === 'function' ? campSelUnits(C) : null, pick = (sel0 && sel0.hostile) || (typeof campCockpitAutoUnit === 'function' ? campCockpitAutoUnit(C) : null);
  const calm = typeof campFightMarksOn === 'function' && campFightMarksOn(); let fight = 0; // a dogfight far out (src/campfightmarks.js): a ship with a stream behind it has no box and no count; the one picked has two thin arcs, and nothing else round it
  (C.ships || []).forEach(u => {
    if (!(u.hp > 0) || u.docked || u.kind === 'torpedo' || u.kind === 'tower') return;
    const len = typeof campShipMarkHull === 'function' ? campShipMarkHull(u) : 0; if (!(len > 0)) return;
    const px = len * z, trail = calm && campFightTrail(scene, u); if (trail) { const k = campFightFar(px), X = sx(u.x), Y = sy(u.y); if (inside(X, Y)) { fight++; if (u === pick && k > 0.01 && !(typeof m1rocksHid === 'function' && m1rocksHid(C, u))) campFightPickDraw(g, X, Y, px, k); } return; }
    const a = campReticleAlpha(px); if (a <= 0.01) return;
    const X = sx(u.x), Y = sy(u.y); if (!inside(X, Y)) return;
    if (typeof m1rocksHid === 'function' && m1rocksHid(C, u)) return; // (src/m1rocks.js: no box on a ship of 1.1's ambush until its picture is out of its rock)
    const sd = u === C.carrier ? 'own' : side(u), hostile = u.team === 'alien', sel = hostile && u === pick; // card space-game-fighter-auto-target-2: ONE red box, on the selected hostile (his pick, else the auto target); every other hostile's box is thin and dim
    items.push({ x: X, y: Y, side: sel ? 'foesel' : sd, a, px, c: u === C.carrier ? own : col(sd) });
  });
  const colOf = {}; items.forEach(it => { colOf[it.side] = it.c; });
  const rest = fight > 1 ? CAMPFIGHTMARKS.rest : 1; // (the cruiser's box and a world's are fainter while a fight is on the screen; the goal's is not)
  campReticleGroups(items, K.merge).forEach(b => {
    if (b.side === 'own') b.a *= rest;
    if (b.side === 'foe' || b.side === 'alien') box(b, colOf[b.side] || K.color.friend, K.alpha * b.a * K.foeDim, K.foeWidth); else box(b, colOf[b.side] || K.color.friend, K.alpha * b.a);
    if (b.n > 1) label(String(b.n), b.side === 'foe' || b.side === 'alien' ? K.text.foe : K.text.friend, b.x + b.w / 2 + 2, b.y - b.h / 2 - 2, 0, 1, b.a);
  });
  // the goal, and the stations and worlds that are small on the screen
  const goal = typeof campNavGoal === 'function' ? campNavGoal(C) : null, pl = typeof campPlaces === 'function' ? campPlaces(C.level) : {}, gid = goal && goal.kind === 'place' ? goal.id : null, drawn = [];
  const body = (id, p, isGoal) => {
    const r = (p.r > 0 ? p.r : 60) * z, X = sx(p.x), Y = sy(p.y); if (!inside(X, Y) || r * 2 > K.bodyGone * (isGoal ? 2 : 1) * 1.5) return;
    if (!isGoal && typeof m1lookHides === 'function' && m1lookHides(scene, p)) return; // (src/m1look.js: in the first part of 1.1 the Moon's limb stands in for Luna's small disc, which is not drawn: no box round the empty place)
    if (!isGoal && typeof placeKitHides === 'function' && placeKitHides(scene, p)) return; /* (src/placekit.js: a big painted world stands in the sky for this place's small disc, which is not drawn) */
    const s = Math.max(K.floor + 4, r * 2 + 2 * K.pad), c = isGoal ? K.color.goal : K.color.place; box({ x: X, y: Y, w: s, h: s }, c, K.alpha * (isGoal ? 1 : 0.7 * rest));
    drawn.push(id);
  };
  Object.keys(pl).forEach(id => { const p = pl[id]; if (!p || p.hidden) return; const isGoal = gid === 'place:' + id; if (isGoal || p.outpost || p.kind === 'station') body(id, p, isGoal); });
  if (goal && goal.kind !== 'place' && goal.x != null) { const X = sx(goal.x), Y = sy(goal.y); if (inside(X, Y)) box({ x: X, y: Y, w: K.floor + 8, h: K.floor + 8 }, K.color.goal, K.alpha); } // a goal that is a ship or a rock field
  // the fight ring: the quiet zone's edge, the corners of the square about it
  (C.gates || []).forEach(gt => { const X = sx(gt.x), Y = sy(gt.y), s = gt.r * z * 2; if (!(s > K.floor) || X < x0 - s || X > x1 + s || Y < y0 - s || Y > y1 + s) return; box({ x: X, y: Y, w: s, h: s }, K.color.ring, K.ring); });
  hide();
}
