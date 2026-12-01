// ---------- The walk-in: the landing scene (card space-game-walkin-landing-and-loss; the rules and every number are src/walkland.js) ----------
// About ten seconds after a win: the cruiser's stern ahead, a flight-control line, the guided glide in through the lit mouth of the bay with rings of light sliding past, the pad, the clamps catching, the engines
// winding down, the canopy lifting and the ready room's door opening on its light. Drawn here with shapes only (no pictures), in the game's own colours, and skippable with one press (Enter or Space).
// It is started with { camp: <the battle>, P: <its progress>, onDone: fn({ reaction, skipped }) } and tells whoever started it, through onDone, what the ready room needs for the pilot's reaction line
// (walkLandReaction: mood clean, losses or close). With no onDone it goes on to the ready room by itself ('CampHub', with { reaction }).
//   walkLandDraw(g, st, vars, t)   draws one frame of the landing into a Phaser Graphics: st is walkLandAt(ms), t the clock in ms (the lights' beat)
const WALK_LAND_COL = { hull: 0x1c2631, hull2: 0x2a3644, edge: 0x4a6278, bay: 0xffcf7a, bayDeep: 0x2b1a08, cyan: 0x38e1ff, amber: 0xffb454, floor: 0x141c26, wall: 0x1f2a36, door: 0x39485a, steel: 0x8fa3b5, ship: 0x9db0c0, ship2: 0x6c7f90, glow: 0x7ae6ff };
const WALK_VX = 640, WALK_VY = 320;
function walkLandRect(g, cx, cy, w, h, fill, a) { g.fillStyle(fill, a === undefined ? 1 : a); g.fillRect(cx - w / 2, cy - h / 2, w, h); }
function walkLandFrame(g, cx, cy, w, h, col, a, lw) { g.lineStyle(lw || 2, col, a); g.strokeRect(cx - w / 2, cy - h / 2, w, h); }
// the fighter, seen from behind, over (x, y) at scale s: wings, the body, the cockpit (open: lit and lifted), two engines (glow 0 to 1)
function walkLandShip(g, x, y, s, glow, canopy, t) {
  const P = (pts, f, a) => { g.fillStyle(f, a === undefined ? 1 : a); g.fillPoints(pts.map(([px, py]) => ({ x: x + px * s, y: y + py * s })), true); };
  P([[-118, 22], [-26, -12], [26, -12], [118, 22], [72, 38], [-72, 38]], WALK_LAND_COL.ship2);
  P([[-30, 30], [-22, -34], [22, -34], [30, 30]], WALK_LAND_COL.ship);
  P([[-118, 22], [-104, 14], [-92, 30], [-100, 34]], WALK_LAND_COL.cyan, 0.5); P([[118, 22], [104, 14], [92, 30], [100, 34]], WALK_LAND_COL.cyan, 0.5); // the wing tips' running lights
  if (canopy > 0) { g.fillStyle(0xbfeeff, 0.35 + 0.4 * canopy); g.fillEllipse(x, y - 28 * s, 40 * s, 18 * s); } // the lit cockpit under the lifted canopy
  g.fillStyle(0x8fd8f0, 0.9); g.fillEllipse(x, y - (30 + 30 * canopy) * s, 42 * s, (20 - 12 * canopy) * s); // the canopy: it rises and tips back as it opens
  [-1, 1].forEach(d => {
    g.fillStyle(0x10151b, 1); g.fillCircle(x + d * 34 * s, y + 20 * s, 14 * s);
    if (glow > 0.01) { const f = glow * (0.85 + 0.15 * Math.sin(t * 0.02 + d)); g.fillStyle(WALK_LAND_COL.glow, 0.25 * f); g.fillCircle(x + d * 34 * s, y + 20 * s, 26 * s * f); g.fillStyle(0xffffff, 0.9 * f); g.fillCircle(x + d * 34 * s, y + 20 * s, 8 * s * f); }
  });
}
// the stern of the cruiser, k times its size when the mouth of the bay fills the screen (k = 1): the hull, its pods, the lit mouth and the rings of the guide that slide past
function walkLandStern(g, st, t) {
  const k = st.k, X = WALK_VX, Y = WALK_VY, C = WALK_LAND_COL;
  walkLandRect(g, X, Y, 1700 * k, 900 * k, C.hull); walkLandFrame(g, X, Y, 1700 * k, 900 * k, C.edge, 0.8, Math.max(1, 3 * k));
  [-1, 1].forEach(d => { walkLandRect(g, X + d * 940 * k, Y + 60 * k, 300 * k, 640 * k, C.hull2); walkLandFrame(g, X + d * 940 * k, Y + 60 * k, 300 * k, 640 * k, C.edge, 0.6, Math.max(1, 2 * k)); });
  walkLandRect(g, X, Y - 560 * k, 360 * k, 220 * k, C.hull2); // the bridge tower
  [-1, 1].forEach(d => { for (let n = -1; n <= 1; n += 2) { const nx = X + d * 940 * k, ny = Y + 60 * k + n * 150 * k; g.fillStyle(0x0c1015, 1); g.fillCircle(nx, ny, 62 * k); g.fillStyle(0xff9a4a, 0.55 + 0.2 * Math.sin(t * 0.01 + n)); g.fillCircle(nx, ny, 44 * k); g.fillStyle(0xffe0b0, 0.8); g.fillCircle(nx, ny, 20 * k); } walkLandRect(g, X + d * 940 * k, Y - 215 * k, 120 * k, 44 * k, C.bay, 0.85); }); // the engines' nozzles on the pods (a dull glow) and the pods' lit landing bays
  for (let i = -3; i <= 3; i++) walkLandRect(g, X + i * 220 * k, Y - 330 * k, 120 * k, 8 * k, C.edge, 0.55); // panel seams
  [[-1, 1], [1, -1]].forEach(([d, c], n) => { const on = Math.floor(t / 420 + n) % 2 === 0; walkLandRect(g, X + d * 820 * k, Y - 410 * k, 26 * k, 26 * k, c < 0 ? 0xff5a5a : 0x6dff9c, on ? 1 : 0.25); }); // running lights: red to port, green to starboard
  walkLandRect(g, X, Y + 40 * k, 560 * k, 250 * k, C.bayDeep); walkLandRect(g, X, Y + 40 * k, 520 * k, 220 * k, C.bay, 0.9); walkLandRect(g, X, Y + 40 * k, 360 * k, 140 * k, 0xfff1cf, 0.95); // the mouth: the lit bay
  walkLandFrame(g, X, Y + 40 * k, 560 * k, 250 * k, C.amber, 1, Math.max(1.5, 4 * k));
  const N = 6, beat = (t * (0.00018 + 0.00045 * st.speed)) % 1; // the guide: rings of light in front of the mouth, each rushing at us, growing, and gone
  for (let j = 0; j < N; j++) { const f = (j / N + beat) % 1, s = k * (1 + f * 3.4); walkLandFrame(g, X, Y + 40 * k, 560 * s, 250 * s, C.cyan, (1 - f) * 0.85, Math.max(1.5, 3 * s)); [-1, 1].forEach(a => [-1, 1].forEach(b => { g.fillStyle(0xe8fbff, (1 - f) * 0.95); g.fillCircle(X + a * 280 * s, Y + 40 * k + b * 125 * s, Math.max(2, 7 * s)); })); }
}
// the inside of the bay: the floor, the walls with their strips of light, the back wall with the ready room's door, the pad and the clamps
function walkLandBay(g, st, t) {
  const C = WALK_LAND_COL, X = WALK_VX, Y = WALK_VY, sp = st.speed, off = (t * 0.0006 * (0.2 + sp * 2.2)) % 1;
  g.fillStyle(0x070a10, 1); g.fillRect(0, 0, W, H);
  const back = { l: 470, r: 810, t: 215, b: 400 }; // the back wall
  g.fillStyle(C.floor, 1); g.fillPoints([{ x: 0, y: H }, { x: back.l, y: back.b }, { x: back.r, y: back.b }, { x: W, y: H }], true); // the floor
  g.fillStyle(C.wall, 1); g.fillPoints([{ x: 0, y: 0 }, { x: back.l, y: back.t }, { x: back.l, y: back.b }, { x: 0, y: H }], true); g.fillPoints([{ x: W, y: 0 }, { x: back.r, y: back.t }, { x: back.r, y: back.b }, { x: W, y: H }], true); // the walls
  g.fillStyle(0x10161e, 1); g.fillPoints([{ x: 0, y: 0 }, { x: W, y: 0 }, { x: back.r, y: back.t }, { x: back.l, y: back.t }], true); // the ceiling
  g.fillStyle(0x182230, 1); g.fillRect(back.l, back.t, back.r - back.l, back.b - back.t);
  for (let i = 0; i < 7; i++) { // the strips of light along both walls: they slide past while we move
    const f = (i / 7 + off) % 1, z = f * f, lx = back.l * (1 - z), ty = back.t * (1 - z) + 0, by = back.b + (H - back.b) * z; // z: 0 at the back wall, 1 at us
    g.lineStyle(3 + 6 * z, C.cyan, 0.25 + 0.55 * z); g.lineBetween(lx, ty + (by - ty) * 0.12, lx, ty + (by - ty) * 0.2); g.lineBetween(W - lx, ty + (by - ty) * 0.12, W - lx, ty + (by - ty) * 0.2);
  }
  for (let i = 0; i < 6; i++) { const f = (i / 6 + off) % 1, z = f * f, y = back.b + (H - back.b) * z; g.lineStyle(1 + 2 * z, C.edge, 0.2 + 0.2 * z); g.lineBetween(back.l * (1 - z), y, W - back.l * (1 - z) - 0, y); } // the floor's seams
  const dw = 150, dh = 150, dx = X, dy = back.b - dh / 2, open = st.door * 62; // the ready room's door: two halves that slide apart on a warm light
  if (st.door > 0) { const dd = st.door; g.fillStyle(0xfff0c8, 0.55 + 0.45 * dd); g.fillRect(dx - dw / 2 + 4, dy - dh / 2, dw - 8, dh); g.fillStyle(0xffffff, 0.5 * dd); g.fillRect(dx - 20 * dd, dy - dh / 2, 40 * dd, dh); g.fillStyle(0xffcf7a, 0.10 + 0.24 * dd); g.fillPoints([{ x: dx - dw / 2, y: back.b }, { x: dx + dw / 2, y: back.b }, { x: X + 360, y: H }, { x: X - 360, y: H }], true); g.fillStyle(0xffe6b0, 0.08 * dd); g.fillRect(back.l, back.t, back.r - back.l, back.b - back.t); } // the warm light of the room beyond, on the door, the floor and the wall
  walkLandRect(g, dx - dw / 4 - open, dy, dw / 2, dh, C.door); walkLandRect(g, dx + dw / 4 + open, dy, dw / 2, dh, C.door);
  walkLandFrame(g, dx, dy, dw, dh, C.steel, 0.9, 3); g.lineStyle(2, C.amber, 0.9); g.lineBetween(dx - dw / 2, dy - dh / 2 - 8, dx + dw / 2, dy - dh / 2 - 8); // the lintel's amber line
  const cy = 590, pulse = 0.55 + 0.45 * Math.sin(t * 0.008); // the pad: a ring of lights on the floor, beating while the ship comes down, steady once it is clamped
  const lit = st.clamp > 0.9 ? 1 : pulse; g.lineStyle(4, C.amber, 0.9); g.strokeEllipse(X, cy, 470, 98); g.lineStyle(2, C.cyan, 0.7); g.strokeEllipse(X, cy, 330, 66);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; g.fillStyle(C.amber, 0.35 + 0.65 * lit * ((i % 2) ? 1 : 0.6)); g.fillCircle(X + Math.cos(a) * 235, cy + Math.sin(a) * 49, 5); }
}
function walkLandClamps(g, st) { // the clamps: two arms slide in from the sides and meet the hull
  if (st.clamp <= 0) return; const C = WALK_LAND_COL, y = st.ship.y + 14 * st.ship.s, reach = 300 - 232 * st.clamp;
  [-1, 1].forEach(d => { walkLandRect(g, WALK_VX + d * (reach + 60), y, 120, 20, C.steel); walkLandRect(g, WALK_VX + d * (reach + 120), y, 30, 46, C.edge); });
  if (st.clamp > 0.97) { g.fillStyle(0x6dff9c, 1); g.fillCircle(WALK_VX - 66, y - 18, 4); g.fillCircle(WALK_VX + 66, y - 18, 4); } // the latch lights go green
}
function walkLandDraw(g, st, vars, t) {
  g.clear();
  if (!st.inside) { walkLandStern(g, st, t); walkLandShip(g, st.ship.x, st.ship.y, st.ship.s, st.engine, 0, t); }
  else { walkLandBay(g, st, t); walkLandClamps(g, st); walkLandShip(g, st.ship.x, st.ship.y, st.ship.s, st.engine, st.canopy, t); }
  if (st.fade > 0) { g.fillStyle(0x000000, st.fade); g.fillRect(0, 0, W, H); }
}

class WalkLand extends Phaser.Scene {
  constructor() { super('WalkLand'); }
  init(d) { this.d = d || {}; }
  create() {
    this.leaving = false; this.t = 0; this.said = []; this.seen = {}; this.g = this.ui = this.cap = this.radio = null; this.reaction = walkLandReaction(this.d.camp); // (a scene instance is reused: nothing of the last landing stays on it)
    this.vars = walkLandVars(this.d.camp, this.d.P); this.calls = walkLandCalls(this.vars);
    if (!walkLandOn()) { this.time.delayedCall(0, () => this.finish(true)); return; } // the walk-in is switched off: nothing is shown
    this.cameras.main.fadeIn(260, 0, 0, 0);
    this.s1 = this.add.tileSprite(0, 0, W, H, 'stars1').setOrigin(0); this.s2 = this.add.tileSprite(0, 0, W, H, 'stars2').setOrigin(0);
    this.g = this.add.graphics().setDepth(5); this.ui = this.add.graphics().setDepth(20);
    this.cap = this.add.text(W / 2, H - 50, '', { fontFamily: 'monospace', fontSize: '22px', color: '#ffb454' }).setOrigin(0.5).setDepth(21).setShadow(0, 0, '#ffb454', 8, false, true).setPadding(10, 8, 10, 8);
    this.radio = this.add.text(48, 40, '', { fontFamily: 'monospace', fontSize: '18px', color: '#9fe9ff', wordWrap: { width: 720 } }).setDepth(21).setPadding(10, 8, 10, 8);
    const cap = typeof keyCap === 'function' ? keyCap(this, 'ENTER', CYAN) : null, word = this.add.text(0, 0, uiText('walk.land.skip'), { fontFamily: 'monospace', fontSize: '15px', color: '#9fbdd1' }).setOrigin(0, 0.5).setDepth(21);
    if (cap) { cap.setPosition(W - 150 + cap.kw / 2, H - 22).setDepth(21); word.setPosition(W - 150 + cap.kw + 10, H - 22); } else word.setPosition(W - 110, H - 22);
    this.input.keyboard.on('keydown', e => { if (walkLandKey(e, this.t) === 'skip') this.finish(true); });
    this.input.on('pointerdown', () => { if (this.t >= WALK_LAND.grace) this.finish(true); });
    this.at = walkLandAt(0);
  }
  once(key, fn) { if (!this.seen[key]) { this.seen[key] = true; fn(); } }
  update(time, dt) {
    if (this.leaving || !this.g) return;
    this.t += Math.min(dt, 100); const st = this.at = walkLandAt(this.t);
    this.s1.setVisible(!st.inside).tilePositionX -= dt * 0.35 * st.speed; this.s2.setVisible(!st.inside).tilePositionX -= dt * 0.9 * st.speed;
    walkLandDraw(this.g, st, this.vars, this.t);
    this.calls.forEach((c, i) => { if (this.t >= c.at && !this.said[i]) { this.said[i] = true; this.radio.setText(c.text); if (typeof shipcompSay === 'function') shipcompSay(c.text); } });
    const capKey = 'walk.land.cap.' + st.id; this.cap.setText(uiText(capKey, this.vars)); this.sounds(st);
    if (this.t >= st.total) this.finish(false);
  }
  sounds(st) { // the landing's sounds (the game's own): the thrusters, a chime on guidance, the pad's ticks, the clamps' heavy latch, the engines winding down, the canopy's hiss, the door
    if (st.id === 'approach') this.once('a', () => sfx('thrusters'));
    if (st.id === 'glide') this.once('g', () => { beep(880, 0.08, 'sine', 0.04, 240); beep(1320, 0.1, 'sine', 0.03, 0); });
    if (st.id === 'pad') this.once('p', () => { sfx('thrusters'); sfx('tick'); });
    if (st.id === 'clamps') { this.once('c0', () => beep(220, 0.9, 'sawtooth', 0.03, -150)); if (st.p > 0.4) this.once('c1', () => { sfx('dock'); this.cameras.main.shake(180, 0.004); }); } // the thud, and the hull shakes once
    if (st.id === 'canopy') this.once('k', () => beep(300, 0.4, 'triangle', 0.03, 260));
    if (st.id === 'door') this.once('d', () => { sfx('dash'); beep(600, 0.1, 'sine', 0.03, 0); });
  }
  finish(skipped) {
    if (this.leaving) return; this.leaving = true;
    const out = { reaction: this.reaction, skipped: !!skipped }, done = typeof this.d.onDone === 'function' ? () => this.d.onDone(out) : () => this.scene.start('CampHub', out);
    if (!this.g) { done(); return; } // switched off: no fade, no picture
    this.cameras.main.fadeOut(skipped ? 180 : 60, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', done);
  }
}
