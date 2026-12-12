// ---------- The walk-in: the ready room as a PLACE, the drawing (card space-game-walkin-ready-room; the pure half is src/walkinroom.js) ----------
// Troy, 1 Dec 2026, after playing it: the room "looks flat". So it is drawn as a room you stand in, seen from the door you came through (inspired by a pilots' concourse, drawn in the game's own look): the floor and
// the ceiling run away to the far wall; on that wall a big window looks onto space (a planet's edge, the stars, now and then a ship drifting past) and the door to the briefing, with light spilling from it across the floor;
// the mission board is a lit screen turned out from the right wall; your pilots stand at three distances (the nearer the larger, each with a soft shadow and a ring of their squad's colour at the feet, the far ones
// against the window), lit from the window's side; a console edge frames the bottom, its lights blinking. One pilot says a line (the speaker's name, then the words, in a caption over the console, with a mark over their head). Space walks you through:
// the door slides open (the game's own uiOpen sound) and the briefing follows. The room's rows (Missions, Refit, Rank) are the hub's own page card, moved to the top left so the room has the middle. Nothing times out.
// It is drawn over the hall (src/camphubscene.js), between the veil (depth 79) and the canvas glass (80 to 90, hidden in the new look); the page panels are over the canvas.
// Switch: only a room the walk opened (src/walkreadyroom.js, behind the walk's own switch walkinOn(): ?walkin=0 and the N panel row); a dock's room and the room with the walk off are as they were.
//   wroomOn(sc)              is the room drawn as a place for this scene
//   wroomEnter(sc)           draw it (once, in the room's create): the room, the pilots, the line, the board, the door
//   wroomDoor(sc, then)      the walk to the briefing: the door opens, then `then()`; true when it took the walk (false: switch off, or already going)
//   wroomChose(sc)           the door is open: tell the walk which mission and that it may go on
//   wroomTick(sc, time)      once a frame: the line fades in after a beat, the speaker's ring breathes, the pilots shift, a ship drifts past, the console blinks, the door slides
const WROOMD = {
  depth: 79.4,                                          // over the veil (79), under the canvas glass (80 to 90) and the page panels; the room's layers step up from here to 79.75
  vp: { x: 780, y: 318 },                               // the vanishing point: every line running away from you meets here
  back: { x0: 560, x1: 1000, y0: 196, y1: 440 },        // the far wall (the floor meets it at y1)
  win: { x0: 588, x1: 846, y0: 218, y1: 394, ship: 15000 }, // the window in the far wall, and the ms a ship takes to drift past it (one now and then)
  door: { x: 928, y: 368, w: 92, h: 144, open: 520 },   // the briefing door in the far wall: its middle, size, and ms to slide open
  pilots: { at: [[300, 708], [532, 568], [694, 488]], tall: 0.68 }, // where each stands (the feet), nearest first; their height is this share of the feet's drop below the vanishing point (the nearer, the larger)
  board: { far: [1036, 214, 352], near: [1248, 186, 398] }, // the mission board, a screen turned out from the right wall: its far edge (x, top, bottom) and its near edge
  fg: { y: 664 },                                       // the console's top edge across the bottom of the picture
  say: { delay: 650, fade: 380, x: 690, w: 500, bottom: 650, pad: 12, up: 10 }, // ms before the line comes (you are in, then they look up), its fade; the caption over the console (its middle, width, bottom, padding), clear of the page card however tall it grows; the mark's gap over the speaker's head
  veil: 0.62                                            // the hall under the room (the room covers it)
};
function wroomOn(sc) { // the ready room was opened BY the walk (src/walkreadyroom.js passes d.walk); a dock's room, and the room the walk is off for, are as they were
  return !!(sc && sc.d && sc.d.walk && typeof sc.d.walk === 'object') && !sc.d.dock;
}
// the walk's way out of the room: the door has opened, the mission chosen is the one the walk flies (the next one, or a replay picked on the Missions grid), and the walk goes on to the briefing
function wroomChose(sc) {
  const wk = sc && sc.d && sc.d.walk; if (!wk || typeof wk !== 'object') return false;
  wk.pick = typeof campHubLaunch === 'function' ? campHubLaunch(sc.P, sc.hub) : null; wk.chose = true; return true;
}
const wroomOf = sc => (sc && sc.wroom && typeof sc.wroom === 'object' ? sc.wroom : null); // the room's drawing, or null (a stand-in scene of a test answers any name with a function: only an object counts)
const wroomHex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
const wroomMix = (a, b, k) => { const c = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255], A = c(a), B = c(b); return A.reduce((v, x, i) => (v << 8) | Math.round(x + (B[i] - x) * k), 0); };
// a point of the far wall's outline pushed out toward you: t = 1 is on the far wall, larger is nearer (the room's walls, floor and ceiling are the far wall's edges run out from the vanishing point)
const wroomOut = (x, y, t) => ({ x: WROOMD.vp.x + (x - WROOMD.vp.x) * t, y: WROOMD.vp.y + (y - WROOMD.vp.y) * t });
// the room itself, once: four planes run out from the far wall in slices (lit near the window, darker toward you), the lines that run to the vanishing point, the ceiling's light strips, the far wall and its window frame
function wroomShell(g) {
  const K = WROOMD, B = K.back, T = [1, 1.18, 1.4, 1.66, 1.98, 2.36, 2.82, 3.4, 4.2, 5.4, 9]; // out to 9: a window wider than the game's 16:9 shows more of the room round the edges (the fill look), never the hall under it
  const plane = (a, b, lit, dark) => { for (let i = 0; i < T.length - 1; i++) { const k = i / (T.length - 2); g.fillStyle(wroomMix(lit, dark, k), 1).fillPoints([wroomOut(a[0], a[1], T[i]), wroomOut(b[0], b[1], T[i]), wroomOut(b[0], b[1], T[i + 1]), wroomOut(a[0], a[1], T[i + 1])], true); } };
  plane([B.x0, B.y1], [B.x1, B.y1], 0x1a2e44, 0x070e18); // the floor: lit by the window at the far end
  plane([B.x0, B.y0], [B.x1, B.y0], 0x0f1d2e, 0x04080f); // the ceiling
  plane([B.x0, B.y0], [B.x0, B.y1], 0x142538, 0x050a12); // the left wall
  plane([B.x1, B.y0], [B.x1, B.y1], 0x18293d, 0x060b14); // the right wall (the window's light falls on it a little more)
  // the floor's plates: seams that run to the vanishing point, and seams across that come closer together as they go away
  g.lineStyle(1, 0x5fd6ff, 0.16);
  for (let x = B.x0; x <= B.x1 + 0.5; x += (B.x1 - B.x0) / 8) { const p = wroomOut(x, B.y1, 1), q = wroomOut(x, B.y1, 9); g.lineBetween(p.x, p.y, q.x, q.y); }
  [1.12, 1.3, 1.55, 1.88, 2.32, 2.9, 3.7].forEach(t => { const p = wroomOut(B.x0, B.y1, t), q = wroomOut(B.x1, B.y1, t); g.lineBetween(p.x, p.y, q.x, q.y); });
  // the walls' ribs, and a glowing strip along each wall just over the floor
  g.lineStyle(2, 0x020509, 0.7);
  [1.3, 1.75, 2.4, 3.3].forEach(t => { [B.x0, B.x1].forEach(x => { const p = wroomOut(x, B.y0, t), q = wroomOut(x, B.y1, t); g.lineBetween(p.x, p.y, q.x, q.y); }); const a = wroomOut(B.x0, B.y0, t), b = wroomOut(B.x1, B.y0, t); g.lineBetween(a.x, a.y, b.x, b.y); });
  [[B.x0, 0x38e1ff], [B.x1, 0x38e1ff]].forEach(([x, c]) => { const p = wroomOut(x, B.y1 - 14, 1), q = wroomOut(x, B.y1 - 14, 9); g.lineStyle(3, c, 0.28).lineBetween(p.x, p.y, q.x, q.y); g.lineStyle(1, 0xbff4ff, 0.6).lineBetween(p.x, p.y, q.x, q.y); });
  // a row of lockers on the left wall, each with its light (they get taller as they come toward you)
  [[1.05, 1.2], [1.22, 1.4], [1.42, 1.63], [1.65, 1.9], [1.92, 2.24], [2.26, 2.66]].forEach(([a, b], i) => {
    const q = (y0, y1, t0, t1) => [wroomOut(B.x0, y0, t0), wroomOut(B.x0, y0, t1), wroomOut(B.x0, y1, t1), wroomOut(B.x0, y1, t0)];
    g.fillStyle(i % 2 ? 0x1a2d43 : 0x1d3249, 1).fillPoints(q(286, 424, a, b), true); g.lineStyle(1, 0x050a12, 0.9).strokePoints(q(286, 424, a, b), true);
    [300, 308, 316].forEach(v => { const p = wroomOut(B.x0, v, a + (b - a) * 0.2), r = wroomOut(B.x0, v, a + (b - a) * 0.8); g.lineStyle(1, 0x050a12, 0.8).lineBetween(p.x, p.y, r.x, r.y); }); // its vents
    const l = wroomOut(B.x0, 350, a + (b - a) * 0.8); g.fillStyle(i === 3 ? 0xffb454 : 0x3ee86a, 0.8).fillCircle(l.x, l.y, 1.2 * (a + b) / 2);
  });
  // the ceiling's two light strips, running toward you (where the light comes down from, with the window)
  [[690, 712], [848, 870]].forEach(([a, b]) => { g.fillStyle(0xbfefff, 0.22).fillPoints([wroomOut(a, B.y0, 1), wroomOut(b, B.y0, 1), wroomOut(b, B.y0, 9), wroomOut(a, B.y0, 9)], true); g.fillStyle(0xeafaff, 0.35).fillPoints([wroomOut(a + 8, B.y0, 1), wroomOut(b - 8, B.y0, 1), wroomOut(b - 8, B.y0, 9), wroomOut(a + 8, B.y0, 9)], true); });
  // the far wall, its panels, and the window's frame (the window's insides are drawn under the frame, masked to it)
  g.fillStyle(0x1b3048, 1).fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  g.lineStyle(1, 0x060c15, 0.9); for (let x = B.x0 + 55; x < B.x1; x += 110) g.lineBetween(x, B.y0, x, B.y1);
  g.fillStyle(0x0b1624, 1).fillRect(B.x0, B.y1 - 10, B.x1 - B.x0, 10); // the kick plate where it meets the floor
}
function wroomSpace(sc, R, D) { // the window's insides: deep space, stars, a planet's edge, and a ship that drifts past now and then; masked to the window
  const W = WROOMD.win, mg = sc.make && typeof sc.make.graphics === 'function' ? sc.make.graphics({ add: false }) : null;
  const g = sc.add.graphics().setDepth(D); R.objs.push(g);
  g.fillStyle(0x02040b, 1).fillRect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; // the stars are the same every visit
  for (let i = 0; i < 90; i++) g.fillStyle(0xdff4ff, 0.25 + 0.7 * rnd()).fillCircle(W.x0 + rnd() * (W.x1 - W.x0), W.y0 + rnd() * (W.y1 - W.y0), rnd() < 0.12 ? 1.4 : 0.8);
  g.fillStyle(0x2a5b8a, 0.16).fillCircle(700, 560, 232); g.fillStyle(0x14355a, 1).fillCircle(700, 560, 214); g.fillStyle(0x1d4a78, 1).fillCircle(706, 566, 206); // a planet's edge low in the window, its air glowing
  g.lineStyle(2, 0x8fdcff, 0.75).strokeCircle(700, 560, 214);
  R.ship = sc.add.graphics().setDepth(D + 0.005); R.objs.push(R.ship); // a ship, drawn about its middle, nose to the right
  R.ship.fillStyle(0x9fb4c8, 1).fillPoints([{ x: -26, y: -3 }, { x: 18, y: -5 }, { x: 28, y: 0 }, { x: 18, y: 5 }, { x: -26, y: 4 }], true);
  R.ship.fillStyle(0x5a6d82, 1).fillRect(-20, -9, 14, 5).fillRect(-20, 4, 14, 5); R.ship.fillStyle(0xffd37a, 1).fillCircle(-27, 0, 2); R.ship.fillStyle(0x7ff0ff, 1).fillCircle(20, -1, 1.2);
  R.ship.setPosition(W.x0 - 40, W.y0 + 52).setScale(0.9);
  if (mg) { mg.fillStyle(0xffffff, 1).fillRect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0); const m = mg.createGeometryMask(); g.setMask(m); R.ship.setMask(m); R.mask = mg; }
  const f = sc.add.graphics().setDepth(D + 0.01); R.objs.push(f); // the frame and its two mullions, with the window's cool light on the floor in front of it
  f.lineStyle(10, 0x0a1522, 1).strokeRect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0); f.lineStyle(1, 0x7fdcff, 0.55).strokeRect(W.x0 - 5, W.y0 - 5, W.x1 - W.x0 + 10, W.y1 - W.y0 + 10);
  [1, 2].forEach(k => { const x = W.x0 + (W.x1 - W.x0) * k / 3; f.fillStyle(0x0a1522, 1).fillRect(x - 4, W.y0, 8, W.y1 - W.y0); f.fillStyle(0x7fdcff, 0.3).fillRect(x + 3, W.y0, 1, W.y1 - W.y0); });
  const B = WROOMD.back; [[2.4, 0.05], [1.8, 0.06], [1.35, 0.07]].forEach(([t, a]) => f.fillStyle(0x8fdcff, a).fillPoints([{ x: W.x0 + 10, y: B.y1 }, { x: W.x1 - 10, y: B.y1 }, wroomOut(W.x1 + 30, B.y1, t), wroomOut(W.x0 - 30, B.y1, t)], true));
}
function wroomDoorDraw(sc, R, D, M, acc, accHex) { // the door in the far wall: a frame, two leaves that slide apart, a strip of light between them, the warm light it throws across the floor, its name over it
  const Dd = WROOMD.door, B = WROOMD.back, top = Dd.y - Dd.h / 2, add = o => { R.objs.push(o); return o.setDepth(D); };
  const g = add(sc.add.graphics()); g.fillStyle(0xffe2a8, 0.08).fillRect(Dd.x - Dd.w / 2 - 20, top - 20, Dd.w + 40, Dd.h + 20); // the glow on the wall round it
  g.fillStyle(0x02060d, 1).fillRect(Dd.x - Dd.w / 2 - 7, top - 7, Dd.w + 14, Dd.h + 7); g.lineStyle(2, accHex, 0.9).strokeRect(Dd.x - Dd.w / 2 - 7, top - 7, Dd.w + 14, Dd.h + 7);
  R.light = add(sc.add.rectangle(Dd.x, Dd.y, 4, Dd.h, 0xfff1d0, 0.95));
  R.leafL = add(sc.add.rectangle(Dd.x - Dd.w / 2, Dd.y, Dd.w / 2, Dd.h, 0x22384f, 1).setOrigin(0, 0.5).setStrokeStyle(1, accHex, 0.5)); // each leaf is fixed at its own edge of the frame and narrows into it
  R.leafR = add(sc.add.rectangle(Dd.x + Dd.w / 2, Dd.y, Dd.w / 2, Dd.h, 0x1c3047, 1).setOrigin(1, 0.5).setStrokeStyle(1, accHex, 0.5));
  R.spill = add(sc.add.graphics()); // the door's light on the floor, a wedge that widens toward you; brighter as the door opens
  [[2.3, 0.05], [1.7, 0.07], [1.3, 0.09]].forEach(([t, a]) => R.spill.fillStyle(0xffdca0, a).fillPoints([{ x: Dd.x - 4, y: B.y1 }, { x: Dd.x + 4, y: B.y1 }, wroomOut(Dd.x + Dd.w / 2 + 6, B.y1, t), wroomOut(Dd.x - Dd.w / 2 - 6, B.y1, t)], true));
  R.spill.setAlpha(0.7);
  add(sc.add.text(Dd.x, top - 14, M.door.toUpperCase(), uiFont(13, acc, { letterSpacing: 2 })).setOrigin(0.5, 1));
}
function wroomBoardDraw(sc, R, D, M, acc) { // the mission board: a lit screen turned out from the right wall, its rows running along it (the level's missions: flown with the score, next, later)
  const Bd = WROOMD.board, F = Bd.far, N = Bd.near, add = o => { R.objs.push(o); return o.setDepth(D); };
  const at = (u, v) => ({ x: F[0] + (N[0] - F[0]) * u, y: (F[1] + (F[2] - F[1]) * v) * (1 - u) + (N[1] + (N[2] - N[1]) * v) * u }); // u: from the far edge (0) to the near (1); v: from the top (0) to the bottom (1)
  const quad = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  const g = add(sc.add.graphics());
  g.fillStyle(0x0a121c, 1).fillPoints([{ x: 1000 + 40, y: 290 }, at(0, 0.6), at(0, 0.66), { x: 1040, y: 300 }], true); // its arm to the wall
  g.fillStyle(0x38e1ff, 0.07).fillPoints([{ x: F[0] - 14, y: F[1] - 14 }, { x: N[0] + 20, y: N[1] - 22 }, { x: N[0] + 20, y: N[2] + 22 }, { x: F[0] - 14, y: F[2] + 14 }], true); // its glow on the wall
  g.fillStyle(0x030a12, 1).fillPoints(quad(-0.03, -0.05, 1.03, 1.05), true); g.fillStyle(0x07203a, 1).fillPoints(quad(0, 0, 1, 1), true);
  g.lineStyle(1, 0x38e1ff, 0.7).strokePoints(quad(0, 0, 1, 1), true);
  for (let v = 0.02; v < 1; v += 0.035) { const a = at(0, v), b = at(1, v); g.lineStyle(1, 0x38e1ff, 0.04).lineBetween(a.x, a.y, b.x, b.y); } // its scan lines
  const rows = M.board.rows, n = Math.max(1, rows.length), line = (v, text, style) => { const a = at(0.06, v), b = at(1, v), t = sc.add.text(a.x, a.y, text, style).setOrigin(0, 0.5).setRotation(Math.atan2(b.y - a.y, b.x - a.x)); return add(t); };
  line(0.1, uiText('scr.room.board').toUpperCase(), uiFont(13, acc, { letterSpacing: 2 }));
  R.boardLit = null;
  rows.forEach((r, i) => {
    const v = 0.26 + i * (0.68 / n), lit = r.state === 'next', done = r.state === 'done';
    if (lit) { R.boardLit = add(sc.add.graphics()); R.boardLit.fillStyle(0xffd37a, 0.12).fillPoints(quad(0.03, v - 0.06, 0.97, v + 0.15), true); R.boardLit.lineStyle(1, 0xffd37a, 0.6).strokePoints(quad(0.03, v - 0.06, 0.97, v + 0.15), true); }
    line(v, r.id + '  ' + r.title, uiFont(14, lit ? '#ffffff' : done ? '#cfefff' : '#6f8aa0'));
    const sub = done ? uiText('scr.room.flown') + '  ' + r.score : lit ? uiText('scr.room.next') : '';
    if (sub) line(v + 0.09, sub, uiFont(12, '#ffd37a'));
  });
}
// a pilot, standing, drawn about the feet (0, 0) at a height of 100 (the Graphics is scaled to their size): boots, legs, the flight suit, their squad's colour on the collar and the arm, the helmet under one arm,
// the head; the window is behind them to the right, so their right-hand edges catch a rim of its light
function wroomPilotDraw(g, i, col) {
  const suit = [0x2a3f57, 0x2c3a52, 0x30465e][i % 3], dark = 0x152233, skin = [0xc89068, 0x8a5a3c, 0xe4b48e][i % 3], hair = [0x2a1d14, 0x0e0b09, 0x6b4a2a][i % 3], rim = 0xbfeaff;
  const P = pts => pts.map(([x, y]) => ({ x, y }));
  g.fillStyle(dark, 1).fillPoints(P([[-8, -49], [-0.8, -49], [-1.6, -4], [-7.6, -4]]), true).fillPoints(P([[0.8, -49], [8, -49], [7.6, -4], [1.6, -4]]), true); // legs, a little narrower at the ankle
  g.fillStyle(0x0a1119, 1).fillRoundedRect(-9, -5, 8.4, 5, 2).fillRoundedRect(0.8, -5, 8.6, 5, 2); // boots
  g.fillStyle(suit, 1).fillPoints(P([[-13, -80], [13, -80], [10.5, -49], [-10.5, -49]]), true).fillCircle(-11, -77.5, 4.5).fillCircle(11, -77.5, 4.5); // the torso: shoulders wider than the waist, rounded
  g.fillStyle(wroomMix(suit, 0x000000, 0.18), 1).fillPoints(P([[-15.5, -77], [-11, -76], [-11.5, -54], [-15, -55]]), true).fillPoints(P([[11, -76], [15.5, -77], [15, -55], [11.5, -54]]), true); // arms, a shade darker than the chest
  g.fillStyle(skin, 1).fillCircle(-13.3, -52.5, 2.2).fillCircle(13.3, -52.5, 2.2); // hands
  g.fillStyle(col, 1).fillRect(11.4, -72, 3.8, 2.4); // the squad's colour on the arm
  g.fillStyle(0x0e1824, 1).fillRect(-10.6, -51, 21.2, 3.4); g.fillStyle(0xffd37a, 0.8).fillRect(-1.6, -51, 3.2, 3.4); // the belt and its buckle
  g.lineStyle(1.4, col, 0.9).lineBetween(-6, -80, -1, -62).lineBetween(6, -80, 1, -62); // the harness, in the squad's colour
  g.fillStyle(skin, 1).fillRect(-2.6, -86, 5.2, 6).fillCircle(0, -91.5, 6.6); // the neck and the head
  g.fillStyle(hair, 1).fillEllipse(-0.4, -95.6, 14, 6.6); // the hair
  g.fillStyle(0xd8e2ec, 1).fillCircle(-17.5, -57, 6.4); g.fillStyle(col, 0.8).fillEllipse(-16, -57.5, 6, 3.8); // the helmet held at the left hip, its visor in the squad's colour
  g.fillStyle(rim, 0.4).fillRect(14.6, -76, 1, 21).fillRect(7.6, -48, 0.8, 43); g.fillStyle(rim, 0.55).fillRect(5.6, -95, 1, 8); // a thin rim of the window's light on their right-hand edges
}
function wroomPilotsDraw(sc, R, D, M) {
  const K = WROOMD; R.who = {};
  M.pilots.forEach((p, i) => {
    const at = K.pilots.at[i % K.pilots.at.length], x = at[0], y = at[1], tall = K.pilots.tall * (y - K.vp.y), k = tall / 100, col = (CAMP.wing && CAMP.wing.squadColor && CAMP.wing.squadColor[p.squad]) || 0x9fe9ff, d = D + y / 100000;
    const shadow = sc.add.graphics().setDepth(d); [[1, 0.16], [0.75, 0.16], [0.5, 0.18]].forEach(([s, a]) => shadow.fillStyle(0x000000, a).fillEllipse(x + 6 * k, y + 1, 52 * k * s, 10 * k * s)); R.objs.push(shadow); // soft, thrown a little toward you
    const ring = sc.add.ellipse(x, y, 58 * k, 12 * k).setStrokeStyle(Math.max(1, 1.6 * k), col, 0.8).setFillStyle(col, 0.08).setDepth(d); R.objs.push(ring);
    const body = sc.add.graphics().setDepth(d + 0.00001); wroomPilotDraw(body, i, col); body.setPosition(x, y).setScale(k); R.objs.push(body);
    const top = y - tall * 1.01, name = sc.add.text(x + 11 * k, y - tall * 0.93, p.name, uiFont(Math.round(Math.max(12, Math.min(16, 6 + 4 * k))), wroomHex(col), { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5).setDepth(d + 0.00002); R.objs.push(name);
    R.who[p.who] = { x, y, top, k, ring, body, name, phase: i * 1.7 };
  });
}
function wroomConsole(sc, R, D, M) { // the near edge: a console across the bottom (its top catches the room's light, its lights blink); the walk's key is lit on it
  const y = WROOMD.fg.y, g = sc.add.graphics().setDepth(D); R.objs.push(g);
  g.fillStyle(0x0c1a2a, 1).fillPoints([{ x: -1000, y: y + 8 }, { x: 2280, y: y + 8 }, { x: 2280, y: y - 12 }, { x: -1000, y: y + 8 }], true); g.lineStyle(1, 0x8fdcff, 0.45).lineBetween(-1000, y + 8, 2280, y - 12); // its top, tilted to you
  g.fillStyle(0x050b14, 1).fillRect(-1000, y + 8, 3280, 1000); // runs on past the game's edges, for a wider window
  [[90, 150], [380, 110], [620, 180]].forEach(([x, w]) => { g.fillStyle(0x0b2a40, 1).fillRect(x, y + 18, w, 22); g.lineStyle(1, 0x38e1ff, 0.35).strokeRect(x, y + 18, w, 22); for (let k = 8; k < w - 8; k += 14) g.fillStyle(0x38e1ff, 0.25).fillRect(x + k, y + 31 - (k * 7 % 9), 8, 3 + (k * 7 % 9)); }); // its little screens
  R.blinks = [[52, 0], [70, 900], [316, 400], [338, 1500], [530, 2100], [840, 300], [862, 1200], [1236, 700]].map(([x, ph], i) => { const b = sc.add.rectangle(x, y + 30, 8, 4, i % 3 ? 0x7ff0ff : 0xffb454, 1).setDepth(D + 0.001); R.objs.push(b); return { b, ph }; });
  // the walk's key, lit on the console: the key as a chip (the words before the first double space), then what it does
  const hint = String(M.hint || ''), cut = hint.indexOf('  '), kx = 900, ky = y + 30;
  if (cut > 0) {
    const kt = sc.add.text(kx, ky, hint.slice(0, cut), uiFont(14, '#02101c', { fontStyle: 'bold' })).setOrigin(0, 0.5).setPadding(6, 2, 6, 2).setBackgroundColor('#ffd37a').setDepth(D + 0.002); R.objs.push(kt);
    R.hintT = sc.add.text(kx + kt.width + 10, ky, hint.slice(cut).trim(), uiFont(14, '#ffd37a')).setOrigin(0, 0.5).setDepth(D + 0.002); R.objs.push(R.hintT);
  } else { R.hintT = sc.add.text(kx, ky, hint, uiFont(14, '#ffd37a')).setOrigin(0, 0.5).setDepth(D + 0.002); R.objs.push(R.hintT); }
}
function wroomEnter(sc) {
  if (!sc || !sc.add || wroomOf(sc) || !wroomOn(sc)) return false;
  if (typeof rrlEnter === 'function' && rrlEnter(sc)) return true; // the opening's look (card space-game-ready-room-new-look, src/readyroomlook.js; ?readyroom=0 for the room below): the same room, drawn as the opening's ship
  const M = wroomModel(sc.P, { last: sc.d && sc.d.last ? sc.d.last : null, n: wroomVisit() }), K = WROOMD, D = K.depth, R = sc.wroom = { M, objs: [], born: null, said: false };
  const acc = sc.accent || '#38e1ff', accHex = parseInt(String(acc).slice(1), 16) || 0x38e1ff;
  const shell = sc.add.graphics().setDepth(D); R.objs.push(shell); wroomShell(shell);                 // the room
  wroomSpace(sc, R, D + 0.01);                                                                          // the window onto space
  wroomDoorDraw(sc, R, D + 0.03, M, acc, accHex);                                                       // the door and its light
  wroomBoardDraw(sc, R, D + 0.05, M, acc);                                                              // the board
  wroomPilotsDraw(sc, R, D + 0.1, M);                                                                       // the pilots, nearer over farther
  wroomConsole(sc, R, D + 0.2, M);                                                                      // the near edge
  // the line: a caption over the console and a mark over the speaker, hidden until they look up
  const L = M.line, sp = L && R.who[L.who], S = K.say;
  if (sp) {
    const Dt = D + 0.3, col = sp.ring && sp.ring.strokeColor != null ? sp.ring.strokeColor : accHex, x0 = S.x - S.w / 2;
    R.sayName = sc.add.text(x0 + S.pad, 0, L.name.toUpperCase(), uiFont(13, wroomHex(col), { fontStyle: 'bold', letterSpacing: 2 })).setOrigin(0, 0).setDepth(Dt + 0.01);
    R.sayT = sc.add.text(x0 + S.pad, 0, L.text, uiFont(16, '#e8f6ff', { wordWrap: { width: S.w - 2 * S.pad } })).setOrigin(0, 0).setDepth(Dt + 0.01);
    const h = R.sayName.height + 4 + R.sayT.height + 2 * S.pad, top = S.bottom - h;
    R.sayName.setY(top + S.pad); R.sayT.setY(top + S.pad + R.sayName.height + 4);
    R.sayBg = sc.add.rectangle(S.x, top + h / 2, S.w, h, 0x04101c, 0.9).setStrokeStyle(1, col, 0.8).setDepth(Dt);
    R.sayTail = sc.add.triangle(sp.x, sp.top - S.up, -7, 0, 7, 0, 0, 9, col, 0.95).setDepth(Dt); // a small mark over the speaker's head, in their squad's colour
    [R.sayName, R.sayT, R.sayBg, R.sayTail].forEach(o => { R.objs.push(o); o.setAlpha(0); });
  }
  if (sc.events && typeof sc.events.once === 'function') sc.events.once('shutdown', () => { if (R.mask && typeof R.mask.destroy === 'function') R.mask.destroy(); sc.wroom = null; });
  return true;
}
function wroomTick(sc, time) {
  const R = wroomOf(sc); if (!R) return;
  if (R.rrl) { rrlTick(sc, R, time); return; } // the opening's look draws and moves its own (src/readyroomlook.js)
  if (R.born == null) R.born = time;
  const t = time - R.born, K = WROOMD.say;
  if (R.sayT) { const a = Math.max(0, Math.min(1, (t - K.delay) / K.fade)); if (a !== R.sayA) { R.sayA = a; [R.sayName, R.sayT, R.sayBg].forEach(o => o && o.setAlpha(a)); } if (R.sayTail) R.sayTail.setAlpha(a * (0.7 + 0.3 * Math.sin(t / 260))); } // the line comes up; the mark over the speaker pulses with their ring
  if (R.going) { // the door slides open, and its light floods the floor
    if (R.openAt == null) R.openAt = time;
    const Dd = WROOMD.door, k = Math.max(0, Math.min(1, (time - R.openAt) / Dd.open)), e = k * k; // eases in, like a heavy door
    R.leafL.setScale(1 - 0.96 * e, 1); R.leafR.setScale(1 - 0.96 * e, 1); R.light.setScale(1 + (Dd.w / 4 - 1) * e, 1); if (R.spill) R.spill.setAlpha(0.7 + 0.3 * e);
    if (k >= 1 && R.then) { const f = R.then; R.then = null; f(); }
  } else if (R.spill) R.spill.setAlpha(0.62 + 0.08 * Math.sin(t / 900)); // the light from the door breathes a little
  const sp = R.M.line && R.who[R.M.line.who];
  if (sp && sp.ring) sp.ring.setScale(1 + 0.06 * Math.sin(t / 260)); // the one speaking: their ring breathes
  Object.keys(R.who || {}).forEach(w => { const p = R.who[w]; if (!p.body || typeof p.body.setScale !== 'function') return; p.body.setScale(p.k, p.k * (1 + 0.007 * Math.sin(t / 700 + p.phase))); p.body.setX(p.x + 1.6 * p.k * Math.sin(t / 3100 + p.phase)); }); // each breathes, and shifts their weight now and then
  if (R.ship) { const W = WROOMD.win, u = ((t + 4000) % W.ship) / W.ship; R.ship.setPosition(W.x0 - 40 + (W.x1 - W.x0 + 80) * u, W.y0 + 52 + 6 * Math.sin(u * 3.1)); } // a ship drifts past the window
  if (R.blinks) R.blinks.forEach(({ b, ph }) => b.setAlpha(((t + ph) % 2400) < 1700 ? 1 : 0.15)); // the console's lights
  if (R.boardLit) R.boardLit.setAlpha(0.75 + 0.25 * Math.sin(t / 420)); // the next mission glows on the board
}
function wroomDoor(sc, then) {
  const R = wroomOf(sc); if (!R || R.going) return false;
  R.going = true; R.then = typeof then === 'function' ? then : null; R.openAt = null; if (typeof sfx === 'function') sfx('uiOpen'); // wroomTick slides it by the scene's own clock, and calls then() when it is open
  return true;
}
