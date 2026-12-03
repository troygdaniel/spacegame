// ---------- The launch, out through the slot from behind the ship, then the lift to top-down: the scene, the drawing half (card space-game-launch-through-the-slot; Troy, 2 Dec 2026: "more exciting if its more like elite dangerous undocking"; the timeline is src/walklaunchtime.js, the maths and the faces src/walkslot.js, the painter src/walkslotpaint.js) ----------
// WalkLaunch is a Phaser scene that owns one canvas texture the size of the screen: the painter (walkSlotPaint) draws the bay, the slot, the station's body and the player's own ship on it every frame, and it is TRANSPARENT where nothing is drawn, so what shows
// through the slot and past the station is the game's own sky: the Campaign's three star layers (the same textures, src/campworldback.js), moved as the camera swings. The ship is never faded: it is there, solid, from the first frame to the last.
// HAND-OVER: `go` is the flight's own start data (what the ready room gives Campaign: { level, mission, techs, via }). At plan.handAt the Campaign scene is started UNDER this one and HELD (paused and not drawn: its sim does not run, its HUD is not on) while
// the picture plays; on the last frame it is let go, drawn and run, in the same frame this scene ends, and since the lift ends on the flight's own first frame (the cruiser at rest, heading 0, the flight's start zoom, the sky at the layers' own positions), nothing moves
// when the picture goes. A level that warps in on its first mission (src/campwarp.js) is not started under a picture: its Campaign.create would send the player to the warp, so there the picture ends and Campaign starts after it, as the warp's own start does.
// Words are the deck control's, from content (walkin.launch.*); sounds are the game's own (src/audio.js) and Long Haul's hum; the skip is Enter, Space, Escape or a click (a cut to the flight: the player's own choice).
//   WalkLaunch.init({ form: 'long' | 'short', go })   the scene; the sequencer starts it: this.scene.start('WalkLaunch', { form, go })
const wlUnder = go => !!go && !(typeof CAMP !== 'undefined' && CAMP.levels && CAMP.levels[go.level] && CAMP.levels[go.level].warp && !(go.mission > 0) && go.via !== 'retry'); // true when the flight can start under the picture

class WalkLaunch extends Phaser.Scene {
  constructor() { super('WalkLaunch'); }
  init(d) { this.d = d || {}; this.S = walkLaunchNew(this.d.form); this.under = wlUnder(this.d.go); this.handed = false; this.went = false; this.said = {}; this.cued = {}; this.hum = null; this.humOn = false; this.layers = null; this.phase = 'none'; this.hidden = []; this.bodies = null; this.k = 0; this.prepared = false; }
  create() {
    const plan = this.S.plan;
    this.cameras.main.setBackgroundColor('#02060d');
    if (typeof fillSync === 'function') fillSync(this);
    this.sky();
    if (this.textures.exists('walkslot')) this.textures.remove('walkslot');   // a scene played again (Retry) makes its canvas anew
    this.cv = this.textures.createCanvas('walkslot', W, H); this.ctx = this.cv.getContext('2d');
    this.pic = this.add.image(0, 0, 'walkslot').setOrigin(0).setDepth(4);
    this.endPx = typeof walkBayShipLen === 'function' && typeof walkBayZc === 'function' ? walkBayShipLen(walkBayZc(1)) : 110;      // the pixels a ship length is at the flight's start zoom: where the lift ends
    this.band = this.add.rectangle(W / 2, H * 0.14, 760, 64, 0x02060d, 1).setDepth(59).setAlpha(0);
    this.tower = this.add.text(W / 2, H * 0.14 - 22, '', uiFont(12, '#ffb454', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.words = this.add.text(W / 2, H * 0.14 + 6, '', uiFont(22, '#e8f6ff', { align: 'center', wordWrap: { width: 720 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.hint = this.add.text(W - 24, H - 22, uiText('walkin.launch.skip'), uiFont(14, '#5b7a92')).setOrigin(1, 1).setDepth(60);
    this.input.keyboard.on('keydown', e => { if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) this.skip(); });
    this.input.on('pointerdown', () => this.skip());
    this.events.once('shutdown', () => { this.humStop(); });
    this.plan = plan;
  }
  sky() { // the sky behind the picture: the Campaign's own star layers when its world look is on (so the lift ends on its backdrop), else a dark ground and a few stars
    this.layers = null;
    if (typeof campWorldOn === 'function' && campWorldOn() && typeof campWorldBackTextures === 'function' && typeof CAMPWORLDBACK === 'object') {
      const K = CAMPWORLDBACK, keys = campWorldBackTextures(this);
      this.layers = keys.map((key, i) => { const t = this.add.tileSprite(0, 0, W, H, key).setOrigin(0).setScrollFactor(0).setDepth(K.depth[i]); t.par = K.par[i]; return t; });
    } else {
      const g = this.add.graphics().setDepth(-5); for (let i = 0; i < 150; i++) { g.fillStyle(Math.random() < 0.15 ? 0xffd9a0 : 0xdfefff, 0.5 + Math.random() * 0.4); g.fillCircle(Math.random() * W, Math.random() * H, 0.6 + Math.random() * 1.2); } // (not part of the simulation: the stars need no seed)
    }
  }
  skip() { if (walkLaunchSkip(this.S)) this.humStop(); }
  humStop() { if (this.hum && typeof hyperHumStop === 'function') hyperHumStop(this.hum); this.hum = null; }
  update(time, delta) {
    if (typeof fillSync === 'function') fillSync(this);
    if (this.went) return;
    const dt = Math.min(delta, 100) / 1000, f = walkLaunchStep(this.S, dt);
    this.holdFlight();
    this.frame(f, dt);
    if (f.hand && !this.handed) this.handOver();
    if (f.done) this.finish();
  }
  handOver() { // the flight starts under the picture and is held there
    this.handed = true;
    if (this.under && this.scene.launch) { this.scene.launch('Campaign', Object.assign({}, this.d.go, { walkin: true })); this.scene.bringToTop(); this.holdFlight(true); }
  }
  holdFlight(first) { // the flight is kept still and out of sight until the picture's last seconds (asked again each frame: a held scene that was woken by anything is put back)
    if (!this.under || !this.handed || this.went || this.phase === 'run' || !this.scene.get) return;
    const c = this.scene.get('Campaign'); if (!c || !c.sys) return;
    this.phase = 'held';
    if (first || c.sys.isActive()) { try { this.scene.pause('Campaign'); } catch (e) { /* the scene was not made yet: the next frame asks again */ } }
    if (c.sys.settings && c.sys.settings.visible !== false) { try { this.scene.setVisible(false, 'Campaign'); } catch (e) { /* as above */ } }
    if (!this.prepared && c.camp && c.sp && c.cameras && c.cameras.main) this.prepare(c);
  }
  prepare(c) { // the flight is made: what the picture needs of it is read once (its zoom, its bodies and where they stand, its ship's picture), and what is the player's (the HUD, the labels, his ship's own sprite) is put out of sight until control passes
    this.prepared = true; const cam = c.cameras.main, cc = c.camp.carrier; this.k = (cam.zoom > 0 ? cam.zoom : 1) / this.endPx; // L per world px: the flight's zoom over the pixels a ship length is at it
    try { if (typeof c.syncFar === 'function') c.syncFar(1e12); } catch (e) { /* the far bodies (Earth) are made now, not on the flight's first frame: nothing pops in at the hand-over */ }
    this.bodies = (c.placeSets || []).filter(e => e.im && e.im.texture && e.im.frame).map(e => { const im = e.im, f = im.frame; return { img: im.texture.getSourceImage(), sx: f.cutX, sy: f.cutY, sw: f.cutWidth, sh: f.cutHeight, x: (e.p.x - cc.x) * this.k, y: (e.p.y - cc.y) * this.k, r: im.displayWidth / 2 * this.k }; }).filter(b => Math.abs(b.x) < 16 && Math.abs(b.y) < 16 && b.r > 0.02);
    const T = typeof Phaser === 'object' && Phaser.GameObjects;
    this.hidden = (c.children.list || []).filter(o => T && (o instanceof T.Text || (o.scrollFactorX === 0 && !(o instanceof T.TileSprite)))); const me = c.sp[cc.id]; if (me) this.hidden.push(me);
    this.was = this.hidden.map(o => o.visible);
  }
  hideMine() { this.hidden.forEach(o => { if (o && o.active !== false && o.setVisible) o.setVisible(false); }); }
  shipPic() { // the flight's own picture of the cruiser, as it is this frame (its texture is repainted every frame by the flight's own pass): what the sheet is cut from
    const c = this.scene.get && this.scene.get('Campaign'), sp = c && c.sp && c.camp ? c.sp[c.camp.carrier.id] : null; if (!sp || !sp.texture || !sp.frame || !this.k) return null;
    return { img: sp.texture.getSourceImage(), sx: sp.frame.cutX, sy: sp.frame.cutY, sw: sp.frame.cutWidth, sh: sp.frame.cutHeight, wL: sp.displayWidth * this.k, hL: sp.displayHeight * this.k, ox: sp.originX, oy: sp.originY };
  }
  startRun() { // the picture's last seconds: the flight's world comes up under the picture and its sim runs, so the wing is out in formation; its HUD and your ship's own sprite stay out of sight until control passes
    const c = this.scene.get('Campaign'); if (!c || !c.sys) return; this.phase = 'run';
    try { this.scene.setVisible(true, 'Campaign'); this.scene.resume('Campaign'); } catch (e) { /* nothing to run */ }
    if (c.cameras && c.cameras.main) c.cameras.main.setAlpha(0);
    if (c.input && c.input.keyboard) c.input.keyboard.enabled = false;           // no key reaches the flight until the picture is over
    this.hideMine();
  }
  release() { // the last frame: the flight is the player's: its HUD and its ship are shown, its keys are on, and this picture goes the same frame (the sheet and the flight's own sprite are the same picture)
    if (!this.under || !this.handed) return;
    const c = this.scene.get && this.scene.get('Campaign');
    try { this.scene.setVisible(true, 'Campaign'); this.scene.resume('Campaign'); } catch (e) { /* nothing to let go */ }
    if (c && c.cameras && c.cameras.main) c.cameras.main.setAlpha(1);
    if (c && c.input && c.input.keyboard) c.input.keyboard.enabled = true;
    this.hidden.forEach((o, i) => { if (o && o.active !== false && o.setVisible) o.setVisible(this.was && this.was[i] !== undefined ? this.was[i] : true); });
    const me = c && c.sp && c.camp ? c.sp[c.camp.carrier.id] : null; if (me && me.setVisible) me.setVisible(true);
    this.phase = 'done';
  }
  finish() {
    if (this.went) return; this.went = true; this.humStop();
    if (this.under) { if (!this.handed) { this.handed = true; this.scene.launch('Campaign', Object.assign({}, this.d.go, { walkin: true })); } else this.release(); this.scene.stop(); return; } // the flight is under: the picture is gone, nothing else to do
    if (this.d.go) this.scene.start('Campaign', Object.assign({}, this.d.go, { walkin: true })); // a warp level: the flight starts after the picture (and sends the player to the warp itself)
    else this.scene.stop();
  }
  frame(f, dt) {
    const plan = this.plan, t = f.t, cm = f.cam;
    // the sounds and the words, once each
    plan.cues.forEach((c, i) => { if (t >= c.at && !this.cued[i] && !f.skipped) { this.cued[i] = true; if (typeof sfx === 'function') sfx(c.sfx); } });
    if (!this.cued.thresh && t >= plan.slotAt && !f.skipped) { this.cued.thresh = true; if (typeof sfx === 'function') sfx('hyperArrive'); }
    if (!this.humOn && t >= plan.hum && !f.skipped) { this.humOn = true; this.hum = typeof hyperHum === 'function' ? hyperHum(Math.max(1, plan.total - plan.hum)) : null; }
    plan.lines.forEach((l, i) => { if (t >= l.at && !this.said[i] && !f.skipped) { this.said[i] = true; if (typeof shipcompSay === 'function') shipcompSay(uiText(l.key), null, { traffic: true }); } });
    if (f.line >= 0) { this.words.setText(uiText(plan.lines[f.line].key)).setAlpha(f.lineAlpha); this.tower.setText(uiText('walkin.launch.tower').toUpperCase()).setAlpha(f.lineAlpha); this.band.setAlpha(0.55 * f.lineAlpha); } else { this.words.setAlpha(0); this.tower.setAlpha(0); this.band.setAlpha(0); }
    // the sky swings with the camera: the layers are at their own start positions (0) when the lift is over, as the Campaign's are on its first frame
    if (this.layers) { const u = (cm.phi - Math.PI / 2) * 420, v = (cm.theta - Math.PI / 2) * 420, ox = -(f.x - 0) * 18; this.layers.forEach(l => { l.tilePositionX = (u + ox) * l.par; l.tilePositionY = v * l.par; }); }
    const sx = (Math.random() - 0.5) * 8 * f.shake, sy = (Math.random() - 0.5) * 8 * f.shake; this.pic.setPosition(sx, sy);
    if (f.run && this.phase === 'held' && this.prepared) this.startRun();
    if (this.phase === 'run') { const c = this.scene.get('Campaign'); if (c && c.cameras && c.cameras.main) c.cameras.main.setAlpha(f.reveal); this.hideMine(); }
    walkSlotPaint(this.ctx, f, { plan, w: W, h: H, endPx: this.endPx, bodies: this.bodies, shipImg: this.phase === 'run' ? this.shipPic() : null });
    this.cv.refresh();
  }
}
