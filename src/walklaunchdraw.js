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
  constructor(key) { super(key || 'WalkLaunch'); }
  init(d) { this.d = d || {}; this.S = walkLaunchNew(this.d.form); this.crOn = typeof walkCruiserOn === 'function' && walkCruiserOn(this.d.form); this.hf = 1; this.geo = null; this.cr = null; this.under = wlUnder(this.d.go); this.handed = false; this.went = false; this.said = {}; this.cued = {}; this.hum = null; this.humOn = false; this.layers = null; this.phase = 'none'; this.hidden = []; this.bodies = null; this.join = null; this.stSprite = null; this.k = 0; this.prepared = false; }
  create() {
    const plan = this.S.plan;
    if (typeof fillSync === 'function') fillSync(this);
    this.sky();
    if (this.textures.exists('walkslot')) this.textures.remove('walkslot');   // a scene played again (Retry) makes its canvas anew
    this.cv = this.textures.createCanvas('walkslot', W, H); this.ctx = this.cv.getContext('2d');
    this.pic = this.add.image(0, 0, 'walkslot').setOrigin(0).setDepth(4);
    this.endPx = typeof walkBayShipLen === 'function' && typeof walkBayZc === 'function' ? walkBayShipLen(walkBayZc(1)) : 110;      // the pixels a ship length is at the flight's start zoom: where the lift ends
    if (this.crOn && typeof walkCruiserGeo === 'function') { this.geo = walkCruiserGeo(typeof campZoomStart === 'function' ? campZoomStart() : 0.8); this.hf = this.geo.hf > 0 ? this.geo.hf : 0.54; this.endPx *= this.hf; this.cr = walkCruiserBody(this.geo); } // the cruiser's launch: the ship is Hale's fighter, so a ship length is HIS drawn length
    this.band = this.add.rectangle(W / 2, H * 0.14, 760, 64, 0x02060d, 1).setDepth(59).setAlpha(0);
    this.tower = this.add.text(W / 2, H * 0.14 - 22, '', uiFont(12, '#ffb454', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.words = this.add.text(W / 2, H * 0.14 + 6, '', uiFont(22, '#e8f6ff', { align: 'center', wordWrap: { width: 720 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.hint = this.add.text(W - 24, H - 22, uiText('walkin.launch.skip'), uiFont(14, '#5b7a92')).setOrigin(1, 1).setDepth(60);
    this.input.keyboard.on('keydown', e => { if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) this.skip(); });
    this.input.on('pointerdown', () => this.skip());
    this.events.once('shutdown', () => { this.humStop(); });
    this.plan = plan;
  }
  sky() { // the sky behind the picture is the FLIGHT'S OWN backdrop, the same function with the same layers (the world look's near-black with white stars and slate clouds, or the painted nebula and sparkle stars), so that from the moment the ship clears the slot the outside is what the mission has; at the end the layers are at the positions the flight starts them at (0), and they fade off the flight's own, identical ones as the flight's world comes up
    this.layers = null;
    if (typeof campWorldOn === 'function' && campWorldOn() && typeof campWorldBackdrop === 'function') campWorldBackdrop(this); else if (typeof spaceBackdrop === 'function') spaceBackdrop(this, true);
    this.layers = this.bgLayers || null;
    if (this.layers) this.tweens.killTweensOf(this.layers[2]);                       // (the layer's breathing is the flight's own once it is up)
    const bc = this.cameras.main.backgroundColor, col = bc && typeof bc.color === 'number' ? bc.color : 0x02050e;
    this.veil = this.add.rectangle(0, 0, W, H, col, 1).setOrigin(0).setScrollFactor(0).setDepth(-20); // an OPAQUE ground under the layers (the star textures are see-through where there is no star): the launch is never transparent onto what is beneath it (the title, the walk's black); it goes off with the layers, when the flight's own world is under
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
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
  zStart(c) { return typeof campZoomStart === 'function' ? campZoomStart() : (c.cameras.main.zoom > 0 ? c.cameras.main.zoom : 1); } // the zoom the picture is sized from: the flight's START zoom (a dock's picture takes the live one, src/dockfly.js)
  prepare(c) { // the flight is made: what the picture needs of it is read once (its zoom, its bodies and where they stand, its ship's picture), and what is the player's (the HUD, the labels, his ship's own sprite) is put out of sight until control passes
    this.prepared = true; const cam = c.cameras.main, cc = c.camp.carrier; const z0 = this.zStart(c); this.k = z0 / this.endPx; // L per world px: the flight's START zoom (not the zoom of the scene this moment: it is set on its first frame) over the pixels a ship length is at it
    try { if (typeof c.syncFar === 'function') c.syncFar(1e12); } catch (e) { /* the far bodies (Earth) are made now, not on the flight's first frame: nothing pops in at the hand-over */ }
    const xc = this.geo ? this.geo.centre : 0, reach = this.geo ? 16 / this.hf : 16;           // (the cruiser's launch lays everything out from the cruiser's middle, which is xc L from where Hale's fighter rests)
    this.bodies = (c.placeSets || []).filter(e => e.im && e.im.texture && e.im.frame).map(e => { const im = e.im, f = im.frame; return { img: im.texture.getSourceImage(), sx: f.cutX, sy: f.cutY, sw: f.cutWidth, sh: f.cutHeight, x: xc + (e.p.x - cc.x) * this.k, y: (e.p.y - cc.y) * this.k, r: im.width * (e.base > 0 ? e.base : im.scaleX) * (typeof campZoomWorldScale === 'function' ? campZoomWorldScale(z0, e.r) : 1) / 2 * this.k }; }).filter(b => Math.abs(b.x - xc) < reach && Math.abs(b.y) < reach && b.r > 0.02);
    this.join = null; this.stSprite = null;
    try { // the flight's own station (a baked picture of the same model, beside the cruiser's start): where its slot is and which way it faces, in L from where the cruiser rests, and how big it is against the model's true size: what the big station joins
      const imgs = (c.stationImgs || []).filter(im => im && im.texture && im.frame).sort((a, b) => Math.hypot(a.x - cc.x, a.y - cc.y) - Math.hypot(b.x - cc.x, b.y - cc.y)), im = imgs[0];
      if (this.crOn) { if (im && Math.hypot(im.x - cc.x, im.y - cc.y) * this.k < reach) this.stSprite = im; } // (a real station of the mission, beside her: a place in the sky, a flat picture, no join)
      else if (im && typeof ORBSTBAKE === 'object' && typeof orbStBasis === 'function' && typeof orbStAnchors === 'function' && Math.hypot(im.x - cc.x, im.y - cc.y) * this.k < 16) {
        const K = ORBSTBAKE, Sz = K.size, cen = K.centre, cy = Math.cos(K.yaw), sy = Math.sin(K.yaw), ce = Math.cos(K.elev), se = Math.sin(K.elev), A = orbStAnchors();
        const B = orbStBasis({ pos: [cen[0] + K.dist * sy * ce, cen[1] + K.dist * se, cen[2] + K.dist * cy * ce], target: cen.slice(), focal: K.dist * K.ppu }), o = { cx: Sz / 2, cy: Sz / 2 };
        const m = A.slotMouth.p, pm = orbStProject(B, m, o), pn = orbStProject(B, [m[0] + A.exit[0] * 100, m[1] + A.exit[1] * 100, m[2] + A.exit[2] * 100], o);
        this.join = { mx: (im.x + (pm.x - Sz / 2) * im.scaleX - cc.x) * this.k, my: (im.y + (pm.y - Sz / 2) * im.scaleY - cc.y) * this.k, psi: Math.atan2(pn.y - pm.y, pn.x - pm.x), s: K.ppu * im.scaleX * this.k * (typeof wslShipLen === 'function' ? wslShipLen() : typeof ORBST === 'object' ? ORBST.shipLen : 98) };
        this.stSprite = im;
      }
    } catch (e) { this.join = null; this.stSprite = null; /* no station beside this start: the big one just falls away */ }
    const T = typeof Phaser === 'object' && Phaser.GameObjects;
    this.hidden = (c.children.list || []).filter(o => T && (o instanceof T.Text || (o.scrollFactorX === 0 && !(o instanceof T.TileSprite)))); ['squadG', 'hudG'].forEach(k => { if (c[k]) this.hidden.push(c[k]); });
    this.was = this.hidden.map(o => o.visible); this.alpha0 = this.hidden.map(o => o.alpha);
  }
  hideMine() { const c = this.scene.get && this.scene.get('Campaign'), R = c && c.pageHud && c.pageHud.root; if (R && R.style) R.style.opacity = '0'; /* the page HUD is DOM: it is made when the flight runs, and stays clear until control passes (its panels set their own opacity, never the root's) */ this.hidden.forEach(o => { if (o && o.active !== false && o.setVisible) o.setVisible(false); }); if (c && c.sp) Object.keys(c.sp).forEach(id => { const o = c.sp[id]; if (o && o.active !== false && o.setVisible) o.setVisible(false); }); } // (every ship of the flight is out of sight under the picture: the picture draws them as sheets until control passes)
  sheets() { // every ship the flight shows, as its own picture this frame (each texture is repainted every frame by the flight's own pass): what the picture lays flat; none until the flight has settled on its own zoom (its first frame is at the zoom of the scene, not the mission's)
    const c = this.scene.get && this.scene.get('Campaign'); if (!c || !c.sp || !c.camp || !this.k || !c.cameras || !c.cameras.main) return [];
    const z0 = this.zStart(c), settled = Math.abs(c.cameras.main.zoom - z0) <= 0.02; // (the flight's camera takes about a second to settle on its zoom after it runs: a picture of the 3D look is sized from the start zoom, not from the camera, so it does not wait; a flat sprite's size is the camera's, so it does)
    const cc = c.camp.carrier, out = [], has3d = typeof look3dLeastK === 'function' && typeof look3dBakeL === 'function', geo = this.geo, hid = geo && c.camp.cockpit ? c.camp.cockpit.id : null, xc = geo ? geo.centre : 0; // the cruiser's launch: the picture's ship is the flown fighter (laid at the picture's own place), and the cruiser and the rest are laid out from her middle
    Object.keys(c.sp).forEach(id => {
      const sp = c.sp[id]; if (!sp || sp.active === false || !sp.texture || !sp.frame || sp.alpha <= 0.01) return;  // (a ship the flight shows: its own visible flag is ours to keep false under the picture, so it is not asked)
      const me = geo ? id === hid : id === cc.id, u = c.camp.by && c.camp.by[id], kind = id === cc.id ? 'carrier' : (u && u.kind) || 'fighter', look = sp._l3 === true && has3d;
      let wL, hL;
      if (look) { // the 3D look's picture is painted with the hull this many px long: the hull is a ship length for the cruiser, and the wing's hull is its share of it at the least sizes the flight draws them at
        const hull = (kind === 'carrier' ? 1 : (typeof CAMP === 'object' && CAMP.size && CAMP.size[kind] && CAMP.size.carrier ? CAMP.size[kind].len / CAMP.size.carrier.len : 0.22) * look3dLeastK(kind, z0) / look3dLeastK('carrier', z0)), bake = look3dBakeL(kind);
        wL = sp.frame.cutWidth / bake * hull / this.hf; hL = sp.frame.cutHeight / bake * hull / this.hf;
      } else { if (!settled) return; wL = sp.displayWidth * this.k; hL = sp.displayHeight * this.k; }
      const e1 = { img: sp.texture.getSourceImage(), sx: sp.frame.cutX, sy: sp.frame.cutY, sw: sp.frame.cutWidth, sh: sp.frame.cutHeight, wL, hL, ox: sp.originX, oy: sp.originY, dx: (sp.x - cc.x) * this.k, dy: (sp.y - cc.y) * this.k, rot: sp.rotation || 0, alpha: sp.alpha, me };
      if (geo && !me) { e1.abs = true; e1.ax = xc + e1.dx; e1.ay = e1.dy; }
      out.push(e1);
    });
    const st = this.stSprite; if (st && st.active !== false && st.texture && st.frame && (this.join || geo)) out.push(Object.assign({ station: true, img: st.texture.getSourceImage(), sx: st.frame.cutX, sy: st.frame.cutY, sw: st.frame.cutWidth, sh: st.frame.cutHeight, wL: st.displayWidth * this.k, hL: st.displayHeight * this.k, ox: st.originX, oy: st.originY, dx: (st.x - cc.x) * this.k, dy: (st.y - cc.y) * this.k, rot: 0, alpha: 1, me: false }, geo ? { abs: true, ax: xc + (st.x - cc.x) * this.k, ay: (st.y - cc.y) * this.k } : {})); // the flight's station: drawn flat from the moment the big one has joined it (the cruiser's launch: a place of the mission, always)
    out.sort((a, b) => (a.me ? 1 : 0) - (b.me ? 1 : 0) || (b.station ? 1 : 0) - (a.station ? 1 : 0));                         // the cruiser last: it lies over the wing it carries
    return out;
  }
  startRun() { // the picture's last seconds: the flight's world comes up under the picture and its sim runs, so the wing is out in formation; its HUD and your ship's own sprite stay out of sight until control passes
    const c = this.scene.get('Campaign'); if (!c || !c.sys) return; this.phase = 'run';
    try { this.scene.setVisible(true, 'Campaign'); this.scene.resume('Campaign'); } catch (e) { /* nothing to run */ }
    if (c.input && c.input.keyboard) c.input.keyboard.enabled = false;           // no key reaches the flight until the picture is over
    c.launchUnder = true;                                                         // the flight's camera stays at the mission's zoom while the picture is over it (the closer view of a flown fighter waits for control: src/campfeel.js), so the picture's sky and the flight's are the same size when it fades
    this.hideMine();
  }
  release() { // the last frame: the flight is the player's: its HUD and its ship are shown, its keys are on, and this picture goes the same frame (the sheet and the flight's own sprite are the same picture)
    if (!this.under || !this.handed) return;
    const c = this.scene.get && this.scene.get('Campaign');
    try { this.scene.setVisible(true, 'Campaign'); this.scene.resume('Campaign'); } catch (e) { /* nothing to let go */ }
    if (c && c.input && c.input.keyboard) c.input.keyboard.enabled = true;
    if (c) c.launchUnder = false;                                                 // (the closer view of a flown fighter eases in now)
    this.hidden.forEach((o, i) => { if (o && o.active !== false && o.setVisible) { o.setVisible(this.was && this.was[i] !== undefined ? this.was[i] : true); const a = this.alpha0 && this.alpha0[i] > 0 ? this.alpha0[i] : 0; if (a > 0 && c.tweens) { o.setAlpha(0); c.tweens.add({ targets: o, alpha: a, duration: 900, ease: 'Sine.out' }); } } }); // the HUD and the labels come up over about a second after control passes, they do not snap
    if (c && c.sp) Object.keys(c.sp).forEach(id => { const o = c.sp[id]; if (o && o.active !== false && o.setVisible) o.setVisible(true); }); // (the ships are the flight's own again: the Campaign's own pass sets who is shown from the next frame)
    const R = c && c.pageHud && c.pageHud.root; if (R && R.style) { R.style.transition = 'opacity 0.9s ease-out'; R.style.opacity = '1'; if (typeof setTimeout === 'function') setTimeout(() => { if (R.style) { R.style.transition = ''; R.style.opacity = ''; } }, 1300); } // the page HUD comes up over about a second after control passes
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
    const cc = this.scene.get && this.scene.get('Campaign'), zs = cc && cc.cameras && cc.cameras.main && typeof campZoomStart === 'function' ? Math.abs(cc.cameras.main.zoom - campZoomStart()) : 0, reveal = f.reveal * (1 - Math.max(0, Math.min(1, (zs - 0.005) / 0.05))); // the flight's world is not shown while its camera is still settling on the mission's zoom (about a second after it runs): it is the same pictures at the wrong size
    if (this.layers) { const w = 1 - walkSS(0.8, WALKLAUNCH.decalTheta, cm.theta), u = (cm.phi - Math.PI / 2) * 420 * w, v = (cm.theta - Math.PI / 2) * 420 * w, ox = -f.x * 18 * w; this.layers.forEach(l => { l.tilePositionX = (u + ox) * l.par; l.tilePositionY = v * l.par; l.setAlpha(1 - reveal); }); if (this.veil) this.veil.setAlpha(1 - reveal); } // the sky swings with the camera and is still at the flight's own start positions once the camera is overhead; then it fades off the flight's own identical layers
    const sx = (Math.random() - 0.5) * 8 * f.shake, sy = (Math.random() - 0.5) * 8 * f.shake; this.pic.setPosition(sx, sy);
    if (typeof noShakeOn === 'function' && noShakeOn()) this.pic.setPosition(0, 0); /* no screen shake (src/noshake.js): the clamps' thud is heard, the launch's picture stands still */
    if (f.run && this.phase === 'held' && this.prepared) this.startRun();
    const sheets = this.phase === 'run' ? this.sheets() : null;                       // (read before the ships are put out of sight)
    if (this.phase === 'run') this.hideMine();
    walkSlotPaint(this.ctx, f, { plan, w: W, h: H, endPx: this.endPx, bodies: this.bodies, join: this.crOn ? null : this.join, cr: this.cr, sheets: this.phase === 'run' ? sheets : null });
    this.cv.refresh();
  }
}
