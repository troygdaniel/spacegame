// ---------- The station's bay seen from above: the one picture of the launch and the landing (cards space-game-walkin-launch, -landing-and-loss; Troy, 1 Dec 2026: "the 2d top down view would be better.. so the transition and mental model holds") ----------
// The walk-in's two bay scenes show the game's own view, from above: the carrier on its pad in the station's hull, the pad's corner lights, the two clamps, the lane of lights that runs to the mouth, the amber lip of the mouth and the stars past it.
// Drawn with shapes only, in the game's colours. WORLD PX AT THE FLIGHT'S OWN SCALE: the carrier is WALKBAY.craft.len px long (the size the flight draws it at the start zoom), its nose to +x, the pad's centre is 0,0, the bay is WALKBAY.half px either side
// of the line from the pad to the mouth, and the mouth is at x = st.mouthX. The scene says where the camera is and how far in it is (zoom: 1 is the flight's), so the picture ends where the flight begins.
//   walkBayDraw(g, st)    the hull, the floor, the pad, the lane, the lip (st: { camX, zoom, cx, cy, mouthX, lit, clamp, beat, alpha, flash })
//   walkBayCraft(g, st)   the carrier at st.craftX on the line, its engine glow from st.speed (0 to 1)
//   walkBayShip(scene, st)   the player's own carrier as the flight draws it (below); st also carries scene, layer, ease (the camera's ease: 1 is the flight's zoom), shipAlpha
//   walkBayStars(g, st, stars)   the stars past the mouth, a little slower than the bay (parallax)
// st.lit: how many px of the lane's lights are on, counted from the pad; st.clamp: 0 holding the craft to 1 swung clear; st.alpha: how much of the picture is on (it fades off the flight).
const WALKBAY = {
  craft: { len: 52, wid: 18 },          // a drawing unit, not a size: the bay's own px, 52 long by 18 wide (the cruiser's shape, 11 over 32 as in 9-GEN's model); walkBayFit() scales it to the carrier's real drawn length (CAMP.size.carrier.len, 32 now)
  half: 64,                             // px: the bay's half width
  hull: { back: -230, half: 140 },      // px: the station's hull behind the pad and beside the bay (the hull's block is x from back to the mouth, y within half)
  pad: { r: 30, corner: 46 },           // px: the pad's ring, and how far its four lights stand from its centre
  lane: { gap: 36, count: 14 },         // px: the lane's lights, one every gap, count of them (the first is at the pad's edge)
  clampW: 8, clampLen: 30,              // px: a clamp's arm
  col: { hull: 0x1c2631, hull2: 0x2a3644, edge: 0x4a6278, floor: 0x141c26, seam: 0x1f2d3c, amber: 0xffb454, cyan: 0x38e1ff, steel: 0x8fa3b5, ship: 0x9db0c0, ship2: 0x6c7f90, glow: 0x7ae6ff, dark: 0x02060d }
};

function walkBayRect(g, o, x0, y0, x1, y1, fill, a) { // a rectangle in world px (x0 < x1, y0 < y1)
  if (a <= 0.003) return;
  g.fillStyle(fill, a); g.fillRect(o.cx + (x0 - o.camX) * o.zoom, o.cy + (y0 - 0) * o.zoom, (x1 - x0) * o.zoom, (y1 - y0) * o.zoom);
}
function walkBayX(o, x) { return o.cx + (x - o.camX) * o.zoom; }
function walkBayY(o, y) { return o.cy + y * o.zoom; }

function walkBayDraw(g, st) {
  const C = WALKBAY.col, B = WALKBAY, A = st.alpha === undefined ? 1 : st.alpha, z = st.zoom, m = st.mouthX, beat = (st.beat || 0) / 1000;
  const o = st, X = x => walkBayX(o, x), Y = y => walkBayY(o, y);
  // the hull: a block behind and beside the bay, the bay cut out of it
  walkBayRect(g, o, B.hull.back, -B.hull.half, m, -B.half, C.hull, A); walkBayRect(g, o, B.hull.back, B.half, m, B.hull.half, C.hull, A); walkBayRect(g, o, B.hull.back, -B.half, B.hull.back + 60, B.half, C.hull, A);
  for (let x = B.hull.back + 20; x < m; x += 48) { walkBayRect(g, o, x, -B.hull.half + 12, x + 24, -B.half - 10, C.hull2, A * 0.55); walkBayRect(g, o, x, B.half + 10, x + 24, B.hull.half - 12, C.hull2, A * 0.55); } // the plates
  // the floor, in panels with seams
  walkBayRect(g, o, B.hull.back + 60, -B.half, m, B.half, C.floor, A);
  for (let x = Math.ceil((B.hull.back + 60) / 36) * 36; x < m; x += 36) walkBayRect(g, o, x - 0.5, -B.half, x + 0.5, B.half, C.seam, A);
  // the walls: a lit edge along each side of the bay, and a dark band under it
  walkBayRect(g, o, B.hull.back + 60, -B.half - 2, m, -B.half + 1, C.edge, A); walkBayRect(g, o, B.hull.back + 60, B.half - 1, m, B.half + 2, C.edge, A);
  walkBayRect(g, o, B.hull.back + 60, -B.half + 1, m, -B.half + 9, C.dark, A * 0.45); walkBayRect(g, o, B.hull.back + 60, B.half - 9, m, B.half - 1, C.dark, A * 0.45);
  // the lane: the line down the middle and the lights, which come on from the pad outward (st.lit px)
  walkBayRect(g, o, B.pad.r, -0.7, m + 400, 0.7, C.edge, A * 0.5);
  for (let i = 0; i < B.lane.count; i++) {
    const x = B.pad.r + 18 + i * B.lane.gap, on = x <= st.lit, pulse = 0.65 + 0.35 * Math.sin(beat * 7 - i * 0.7);
    [-1, 1].forEach(sd => {
      const px = X(x), py = Y(sd * (B.half - 12));
      if (on) { g.fillStyle(C.amber, A * 0.22 * pulse); g.fillCircle(px, py, 9 * z); g.fillStyle(C.amber, A * (0.6 + 0.4 * pulse)); } else g.fillStyle(C.seam, A);
      g.fillCircle(px, py, 2.6 * z);
    });
    if (on) { g.fillStyle(C.cyan, A * 0.5 * pulse); g.fillCircle(X(x), Y(0), 1.8 * z); }
  }
  // the pad: its ring, the cross marks, and the four corner lights (they blink amber while the clamps hold, then stand steady cyan)
  g.lineStyle(Math.max(1, 2 * z), C.steel, A * 0.8); g.strokeCircle(X(0), Y(0), B.pad.r * z);
  g.lineStyle(Math.max(1, 1 * z), C.edge, A * 0.7); g.strokeCircle(X(0), Y(0), (B.pad.r - 7) * z);
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => walkBayRect(g, o, d[0] * (B.pad.r - 12) - (d[1] ? 0.7 : 6), d[1] * (B.pad.r - 12) - (d[0] ? 0.7 : 6), d[0] * (B.pad.r - 12) + (d[1] ? 0.7 : 6), d[1] * (B.pad.r - 12) + (d[0] ? 0.7 : 6), C.edge, A * 0.6));
  const free = st.clamp >= 1, blink = free ? 1 : (Math.sin(beat * 9) > 0 ? 1 : 0.25);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(d => { const px = X(d[0] * B.pad.corner), py = Y(d[1] * B.pad.corner * 0.8); g.fillStyle(free ? C.cyan : C.amber, A * 0.25 * blink); g.fillCircle(px, py, 8 * z); g.fillStyle(free ? C.cyan : C.amber, A * blink); g.fillCircle(px, py, 3 * z); });
  // the clamps: an arm each side of the carrier that holds it and swings out to the wall when it lets go
  [-1, 1].forEach(sd => {
    const k = st.clamp, y0 = sd * (B.craft.wid / 2 + 2 + k * (B.half - B.craft.wid / 2 - 14)), px = X(-12), py = Y(y0);
    g.fillStyle(C.steel, A); g.fillRect(px, sd < 0 ? py - B.clampW * z : py, B.clampLen * z, B.clampW * z); g.fillStyle(C.amber, A * (1 - k)); g.fillRect(px + (B.clampLen - 6) * z, sd < 0 ? py - B.clampW * z : py, 6 * z, B.clampW * z);
  });
  // the mouth: the lip, two amber bars across the corners and a thin amber line across it, breathing
  const br = 0.6 + 0.4 * Math.sin(beat * 3);
  [-1, 1].forEach(sd => { walkBayRect(g, o, m - 14, sd < 0 ? -B.half - 3 : B.half - 7, m + 4, sd < 0 ? -B.half + 7 : B.half + 3, C.amber, A * (0.55 + 0.4 * br)); });
  walkBayRect(g, o, m - 1, -B.half + 7, m + 1, B.half - 7, C.amber, A * 0.25 * br);
  // the open dark's light as the mouth goes by
  if (st.flash > 0.01) { g.fillStyle(0xdff6ff, st.flash * A); g.fillRect(0, 0, 1280 * 2, 720 * 2); }
}

function walkBayPoly(g, pts, fill, a) { g.fillStyle(fill, a); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); g.fillPath(); }

function walkBayStars(g, st, stars) { // stars is [{ x, y, w, c }] on a 1280 by 720 sheet that wraps; they slide at half the bay's speed, and the hull covers the ones behind it (the bay and its block are drawn after)
  const A = st.alpha === undefined ? 1 : st.alpha;
  stars.forEach(s => {
    const sx = (((s.x - st.camX * st.zoom * 0.5) % 1280) + 1280) % 1280, sy = s.y;
    g.fillStyle(s.c, A * 0.8); g.fillCircle(sx, sy, s.w);
  });
}

// THE SHIP IS THE PLAYER'S OWN, as the mission draws it a second later (Troy, 2 Dec 2026: "that ship needs to look just like me"). walkBayShip runs the Campaign's own sprite pass for one carrier (the same functions in the same order as
// Campaign.sync: texOf, slookSync, the zoom's least size, look3dSync), on a stand-in scene that only lends the Campaign's camera zoom (the flight's start zoom times the picture's ease) and a sim clock. So the look setting (the 3D look, the flat
// cut or today's picture), the colours, the size at the mission's zoom, the engine glow (the 3D look's own, from the speed) and the facing (heading 0: nose to +x) are the mission's, not a copy. The sprite lives in the scene (st.scene, and st.layer
// when the scene draws into a container); its screen size is the picture the flight would show at that zoom, and the bay is drawn at walkBayFit() screen px a px so the two always match.
//   walkBayFit()    how many screen px a bay px is at ease 1 (the flight's own zoom): the carrier's drawn length at the flight's start zoom over WALKBAY.craft.len
function walkBayZc(ease) { return (typeof campZoomStart === 'function' ? campZoomStart() : 0.335) * (ease > 0 ? ease : 1); } // the Campaign camera's zoom this picture stands for
function walkBayShipLen(zc) { // the carrier's drawn length on the screen at the camera zoom zc (px): the 3D look's least size, else the flat look's (src/campzoom.js)
  const len = typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier ? CAMP.size.carrier.len : 98;
  if (typeof look3dOn === 'function' && look3dOn() && typeof look3dLeastK === 'function') return len * look3dLeastK('carrier', zc) * zc;
  if (typeof campZoomShipScale === 'function') return len * campZoomShipScale(zc, typeof campZoomHull === 'function' ? campZoomHull('carrier', len) : len) * zc;
  return len * zc;
}
function walkBayFit() { return walkBayShipLen(walkBayZc(1)) / WALKBAY.craft.len; }
function walkBayShip(scene, st) { // draws the carrier for this frame; false when the Campaign's drawing is not loaded (a test's stand-in): the caller draws the plain shape
  if (!scene || !scene.add || typeof slookSync !== 'function' || typeof campLookOf !== 'function' || typeof Campaign !== 'function' || !scene.textures) return false;
  const W = scene._wbShip || (scene._wbShip = { u: { id: 'walkbay-carrier', kind: 'carrier', team: 'earth', x: 0, y: 0, rot: 0, vx: 0, vy: 0, vmax: CAMP.carrier.speed, turn: CAMP.carrier.turn, hp: 1, docked: false }, sp: null, out: null });
  const u = W.u, zc = walkBayZc(st.ease), look = campLookOf('carrier');
  const fake = Object.create(scene); fake.cameras = { main: { zoom: zc } }; fake.camp = { t: (st.beat || 0) / 1000, carrier: u, ships: [u],  cockpit: null, bay: { fighters: 0 }, launchQ: [], repairs: [], by: { [u.id]: u } }; fake.bayAt = { launch: -1e9, land: -1e9 };
  if (W.sp && (!W.sp.scene || !W.out.scene)) W.sp = W.out = null; // a scene that is played again (Retry) was shut down: its sprites were destroyed with it, so make them again
  if (!W.sp) {
    const key = Campaign.prototype.texOf.call(fake, 'carrier');
    W.sp = scene.add.image(0, 0, key).setScale(look.scale).setVisible(false); if (look.tint) W.sp.setTint(look.tint); // the Campaign's own sprite, kept off the screen: the picture it ends on is drawn from it below
    W.out = scene.add.image(0, 0, key).setDepth(5); if (st.layer) st.layer.add(W.out);
  }
  const sp = W.sp, out = W.out, sp0 = Math.max(0, Math.min(1, st.speed || 0));
  u.vx = sp0 * u.vmax; u.vy = 0; u.rot = 0;
  const F = slookFrame(fake);
  slookSync(fake, u, sp, F);
  if (typeof campZoomShipScale === 'function' && sp.width) { const k = campZoomShipScale(zc, typeof campZoomHull === 'function' ? campZoomHull('carrier', sp.width * (sp._ls || look.scale)) : sp.width * (sp._ls || look.scale)); if (sp._k !== k) { sp._k = k; sp.setScale((sp._ls || look.scale) * k); } }
  if (typeof look3dSync === 'function') look3dSync(fake, u, sp, F);
  out.setTexture(sp.texture.key).setOrigin(sp.originX, sp.originY).setScale(sp.scaleX * zc, sp.scaleY * zc).setRotation(0).setPosition(walkBayX(st, st.craftX), walkBayY(st, 0)).setAlpha(st.shipAlpha === undefined ? (st.alpha === undefined ? 1 : st.alpha) : st.shipAlpha).setVisible(true);
  if (sp.isTinted) out.setTint(sp.tintTopLeft); else out.clearTint();
  return { quiet: typeof look3dQuiet === 'function' && look3dQuiet(u, sp) };
}

function walkBayCraft(g, st) { // the carrier from above, at world x st.craftX: the player's own ship (walkBayShip) with the engine's glow aft; the plain shape when the Campaign's drawing is not there
  const C = WALKBAY.col, L = WALKBAY.craft, A = st.alpha === undefined ? 1 : st.alpha, z = st.zoom, x = walkBayX(st, st.craftX), y = walkBayY(st, 0), sp = st.speed || 0;
  const hl = L.len / 2 * z, hw = L.wid / 2 * z, real = walkBayShip(st.scene, st);
  if ((!real || !real.quiet) && sp > 0.02) { g.fillStyle(C.glow, A * 0.18 * sp); g.fillTriangle(x - hl, y - hw * 0.55, x - hl, y + hw * 0.55, x - hl - (26 + 40 * sp) * z, y); g.fillStyle(C.cyan, A * (0.5 + 0.4 * sp)); g.fillTriangle(x - hl, y - hw * 0.3, x - hl, y + hw * 0.3, x - hl - (8 + 18 * sp) * z, y); } // (the 3D look draws its own flame)
  if (real) return;
  walkBayPoly(g, [{ x: x - hl, y: y - hw }, { x: x + hl * 0.55, y: y - hw }, { x: x + hl, y: y }, { x: x + hl * 0.55, y: y + hw }, { x: x - hl, y: y + hw }], C.ship2, A);
  walkBayPoly(g, [{ x: x - hl * 0.8, y: y - hw * 0.6 }, { x: x + hl * 0.5, y: y - hw * 0.6 }, { x: x + hl * 0.85, y: y }, { x: x + hl * 0.5, y: y + hw * 0.6 }, { x: x - hl * 0.8, y: y + hw * 0.6 }], C.ship, A);
  g.fillStyle(C.cyan, A * 0.9); g.fillRect(x + hl * 0.1, y - hw * 0.22, hl * 0.4, hw * 0.44);
}
