// ---------- Docking and undocking in a mission: a three second fly through the slot (card space-game-dock-undock-short-scenes; Troy, 2 Dec 2026: yes to a short fly-in at a station mid-mission and a short fly-out on undock) ----------
// When the carrier docks at an outpost in a mission (selling ore at Ceres in 1.2), the picture of the launch's bay plays the other way for three seconds: from the flight's own top-down frame the camera drops behind the cruiser, the cruiser turns toward the
// station and flies in through the slot nose first (the station is the in-game one: its model, src/orbstmodel.js, joined to the flight's own baked picture of it, src/walklaunchdraw.js prepare), and the ready room opens. On UNDOCK the launch's short form
// plays (src/walklaunchtime.js 'dockout': out through the slot, the camera rises to top-down) and ends on the flight's own frame, so nothing moves when it goes. The WORLD IS HELD for both (the Campaign scene stays paused, nothing in it moves), and the
// player's skip (Enter, Space, Escape or a click) cuts to the next thing. If anything is not as the scene needs it (the switch is off, no 3D station beside the cruiser, the dock is the supply ship, an error), the dock and the undock are the instant ones of old.
// THE SWITCH: CAMP.flags.dockfly (the tuning panel's row; off: no scene). THE SEAMS: the picture is made in the cruiser's own frame (its heading is x) and turned about the screen's middle by its heading as the camera comes over, so the last frame of the
// fly-out and the first of the fly-in are the flight's frame whatever way the cruiser points; the ships, the planets and the station are the flight's own pictures laid flat (WalkLaunch.sheets), sized from the flight's LIVE zoom, not the start's.
//   dockFlyOn()                the switch
//   dockFlyInFrame(t)          the fly-in at t seconds, in the shape walkSlotPaint takes (the launch's frame: x, z, thrust, cam, join, reveal; dir -1: nose first into the slot; turn: how far the cruiser has swung round, 0 to 1; fade: the cut to the room)
//   dockFlyStart(scene, kind, done)   starts the scene ('in' or 'out') over the paused Campaign; false when it cannot (the caller does the instant thing); done runs when the picture is over, skipped, or had to be given up
const DOCKFLY = {
  total: 3.0,
  glide: { up: [0.3, 1.1], down: [2.5, 3.0] },   // s: the fly-in gathers speed, then slows as it goes into the tunnel
  stop: 8.6,                                     // L: how far from where it starts (the flight's frame, x 0) the cruiser has gone when the picture ends: its nose is inside the tunnel
  drop: [0, 1.6],                                // s: the camera drops from straight above to behind the cruiser
  turn: [0.0, 0.6],                              // s: the cruiser swings half way round (its nose to the station); done before the camera is low enough to draw the model instead of the flight's picture
  join: [0, 1.5],                                // s: the big station is taken off the flight's own picture of it (1 at the start)
  reveal: 0.45,                                  // s: the flight shows through the picture at the start (it is the same picture), then the sky of the picture is opaque
  fade: [2.65, 3.0],                             // s: the cut to the ready room goes through black
  near: 5                                        // px: how close the flight's station picture must be to the outpost's own place for the scene to play
};
const dockFlyOn = () => typeof campFlag === 'function' && campFlag('dockfly');

function dockFlyInPlan() { // the speed that has gone DOCKFLY.stop at the end (the launch's own gathering and slowing: walkLaunchDist)
  const D = DOCKFLY, [a, b] = D.glide.up, [c, d] = D.glide.down, plan = { glide: D.glide, clamp: null };
  plan.V = D.stop / ((b - a) / 2 + (c - b) + (d - c) / 2);
  const slot = WALKLAUNCH.bay.slot; let lo = 0, hi = D.total; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (walkLaunchDist(plan, m) < -slot) lo = m; else hi = m; } plan.slotAt = hi; // the moment the cruiser's middle is in the slot's wall
  plan.total = D.total; plan.form = 'dockin';
  return plan;
}
function dockFlyInFrame(t) {
  const D = DOCKFLY, C = WALKLAUNCH.cam, B = WALKLAUNCH.bay, plan = dockFlyInPlan(), [a, b] = D.glide.up, [c, d] = D.glide.down;
  const dist = walkLaunchDist(plan, t), x = -dist, speed = Math.min(walkSS(a, b, t), 1 - walkSS(c, d, t));
  const liftU = 1 - walkSS(D.drop[0], D.drop[1], t), e = liftU * liftU * (3 - 2 * liftU), eP = walkSS(0, 0.7, liftU), eT = walkSS(0.3, 1, liftU), eD = walkSS(0.05, 1, liftU);
  const xm = 2 * B.slot - x, dip = walkSS(B.slot - 3.5, B.slot - 1.0, xm) * (1 - walkSS(B.slot + 1.8, B.slot + 2.6, xm)), thBase = C.theta - (C.theta - C.slotTheta) * dip; // (the launch's, mirrored: the eye comes down a little as the cruiser goes in)
  const z = 0.1 * (1 - e), thrust = Math.min(1, speed * 0.88 + 0.12);
  const cam = {
    T: [x - C.ahead * (1 - eD) + 0.9 * Math.sin(Math.PI * eD), 0, C.up * (1 - eD) * (1 - dip)],
    theta: thBase + (Math.PI / 2 - thBase) * eT,
    phi: (Math.PI / 2) * eP,                       // behind the cruiser (the camera on its +x side, it flies away to -x) from the south side of the top-down view
    dist0: C.dist, e: eD
  };
  const flash = Math.max(0, 1 - Math.abs(t - (plan.slotAt + 0.35)) / 0.3) * 0.5;
  return { t, form: 'dockin', x, z, thrust, speed, dir: -1, clamp: 1, wake: 1e3, cam, lift: e, flash, shake: 0, join: 1 - walkSS(D.join[0], D.join[1], t),
    reveal: 1 - walkSS(0, D.reveal, t), turn: walkSS(D.turn[0], D.turn[1], t), fade: walkSS(D.fade[0], D.fade[1], t), slotAt: plan.slotAt, done: t >= D.total };
}

class DockFly extends WalkLaunch {
  constructor() { super('DockFly'); }
  init(d) {
    this.d = d || {}; this.kind = this.d.kind === 'out' ? 'out' : 'in'; this.t = 0; this.skipped = false; this.went = false; this.cued = {}; this.layers = null; this.hidden = []; this.bodies = null; this.join = null; this.stSprite = null; this.k = 0; this.prepared = false; this.rot = 0; this.error = null;
    this.S = this.kind === 'out' ? walkLaunchNew('dockout') : null; this.plan = this.kind === 'out' ? this.S.plan : dockFlyInPlan();
  }
  create() {
    try {
      if (typeof fillSync === 'function') fillSync(this);
      const c = this.scene.get('Campaign'); if (!c || !c.sys || !c.camp || !c.sp || !c.cameras || !c.cameras.main) throw new Error('no flight under the picture');
      this.sky();
      if (this.textures.exists('dockfly')) this.textures.remove('dockfly');
      this.cv = this.textures.createCanvas('dockfly', W, H); this.ctx = this.cv.getContext('2d');
      this.pic = this.add.image(W / 2, H / 2, 'dockfly').setOrigin(0.5).setDepth(4);
      this.endPx = walkBayShipLen(c.cameras.main.zoom);                                   // the pixels a ship length is at the flight's LIVE zoom
      this.black = this.add.rectangle(W / 2, H / 2, W + 40, H + 40, 0x000000, 1).setDepth(70).setAlpha(0);
      this.hint = this.add.text(W - 24, H - 22, uiText('walkin.launch.skip'), uiFont(14, '#5b7a92')).setOrigin(1, 1).setDepth(60);
      this.input.keyboard.on('keydown', e => { if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) this.skip(); });
      this.input.on('pointerdown', () => this.skip());
      this.prepare(c);
      const at = this.d.at, st = this.stSprite;
      if (!this.join || !st || (at && Math.hypot(st.x - at.x, st.y - at.y) > DOCKFLY.near)) throw new Error('the flight has no station of this dock beside the cruiser'); // (the supply ship, or a station far off: no picture)
      this.rot = c.sp[c.camp.carrier.id] && isFinite(c.sp[c.camp.carrier.id].rotation) ? c.sp[c.camp.carrier.id].rotation : 0;
      this.turnPivot();
      this.hideMine();
    } catch (e) { this.abort(e); }
  }
  turnPivot() { // the flight's positions are turned into the cruiser's own frame (its heading is x): the bodies, the station's mouth and way out
    const cs = Math.cos(this.rot), sn = Math.sin(this.rot), R = (x, y) => [x * cs + y * sn, -x * sn + y * cs];
    (this.bodies || []).forEach(b => { const p = R(b.x, b.y); b.x = p[0]; b.y = p[1]; });
    if (this.join) { const p = R(this.join.mx, this.join.my); this.join.mx = p[0]; this.join.my = p[1]; this.join.psi -= this.rot; }
  }
  sheets() {
    const out = WalkLaunch.prototype.sheets.call(this), cs = Math.cos(this.rot), sn = Math.sin(this.rot);
    out.forEach(S => { const dx = S.dx * cs + S.dy * sn, dy = -S.dx * sn + S.dy * cs; S.dx = dx; S.dy = dy; S.rot = (S.rot || 0) - this.rot; });
    return out;
  }
  zStart(c) { return c.cameras.main.zoom > 0 ? c.cameras.main.zoom : 1; }
  skip() { this.skipped = true; }
  update(time, delta) {
    if (this.went) return;
    try {
      if (typeof fillSync === 'function') fillSync(this);
      this.t += Math.min(delta, 100) / 1000;
      if (this.skipped) { this.finish(); return; }
      const f = this.kind === 'out' ? walkLaunchFrame(this.plan, this.t) : dockFlyInFrame(this.t);
      this.draw(f);
      if (f.done) this.finish();
    } catch (e) { this.abort(e); }
  }
  draw(f) {
    const cm = f.cam, t = f.t, plan = this.plan;
    if (this.kind === 'out') { plan.cues.forEach((c, i) => { if (t >= c.at && !this.cued[i]) { this.cued[i] = true; if (typeof sfx === 'function') sfx(c.sfx); } }); if (!this.cued.thresh && t >= plan.slotAt) { this.cued.thresh = true; if (typeof sfx === 'function') sfx('hyperArrive'); } }
    else { if (!this.cued.a && t >= 0.2) { this.cued.a = true; if (typeof sfx === 'function') sfx('thrusters'); } if (!this.cued.b && t >= plan.slotAt) { this.cued.b = true; if (typeof sfx === 'function') sfx('dock'); } }
    const topW = walkSS(0.8, WALKLAUNCH.decalTheta, cm.theta);                           // 0 low behind the ship, 1 from nearly overhead
    if (this.layers) { const w = 1 - topW, u = (cm.phi - Math.PI / 2) * 420 * w, v = (cm.theta - Math.PI / 2) * 420 * w, ox = -f.x * 18 * w; this.layers.forEach(l => { l.tilePositionX = (u + ox) * l.par; l.tilePositionY = v * l.par; l.setAlpha(1 - f.reveal); }); if (this.veil) this.veil.setAlpha(1 - f.reveal); }
    this.pic.setRotation(this.rot * walkSS(0.8, Math.PI / 2, cm.theta));                 // the picture is turned to the flight's own frame as the camera comes over
    let sh = this.sheets();
    if (this.kind === 'in') sh.forEach(S => { if (S.me) S.rot += Math.PI * f.turn; });    // the cruiser's picture swings round to face the station
    this.hideMine();
    walkSlotPaint(this.ctx, f, { plan: this.kind === 'out' ? plan : { clamp: null }, w: W, h: H, endPx: this.endPx, bodies: this.bodies, join: this.join, sheets: sh });
    this.cv.refresh();
    this.black.setAlpha(f.fade || 0);
  }
  restoreNow() { // everything of the flight put back at once (the dock that goes to the room, a skip, a give-up): its ships, its labels, its HUD
    const c = this.scene.get && this.scene.get('Campaign'); if (!c) return;
    (this.hidden || []).forEach((o, i) => { if (o && o.active !== false && o.setVisible) { o.setVisible(this.was && this.was[i] !== undefined ? this.was[i] : true); if (this.alpha0 && this.alpha0[i] > 0 && o.setAlpha) o.setAlpha(this.alpha0[i]); } });
    if (c.sp) Object.keys(c.sp).forEach(id => { const o = c.sp[id]; if (o && o.active !== false && o.setVisible) o.setVisible(true); });
    const R = c.pageHud && c.pageHud.root; if (R && R.style) { R.style.transition = ''; R.style.opacity = ''; }
  }
  finish() {
    if (this.went) return; this.went = true;
    try { if (this.kind === 'out' && !this.skipped && this.prepared) { this.under = true; this.handed = true; this.release(); } else this.restoreNow(); } catch (e) { this.error = e; }
    this.over();
  }
  abort(e) { // given up: the old, instant way
    if (this.went) return; this.went = true; this.error = e || true;
    try { this.restoreNow(); } catch (e2) { /* nothing more to put back */ }
    this.over();
  }
  over() { const cb = this.d.done; try { if (this.scene && this.scene.stop) this.scene.stop(); } catch (e) { /* already gone */ } if (typeof cb === 'function') cb(); }
}

function dockFlyStart(c, kind, done, at) { // false: nothing was started (the caller does the instant thing)
  if (!dockFlyOn() || !c || !c.sys || !c.scene || !c.scene.launch || !Array.isArray(c.stationImgs) || !c.stationImgs.length || typeof WalkLaunch !== 'function') return false;
  try { c.scene.launch('DockFly', { kind, done, at }); return true; } catch (e) { return false; }
}
