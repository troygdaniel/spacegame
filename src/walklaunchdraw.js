// ---------- The launch seen from above, in the game's own top-down view: the scene, the drawing half (card space-game-walkin-launch, then Troy's "the 2d top down view would be better.. so the transition and mental model holds"; the timeline is src/walklaunchtime.js) ----------
// WalkLaunch draws what walkLaunchFrame says with Phaser graphics in the game's own look (nothing from a file): the station's bay from above (src/walkbay.js, the same picture the landing uses), the carrier on its pad,
// the pad's corner lights, the clamps that swing clear, the lane's lights that come on one after the other, the amber lip of the mouth and the stars past it. The camera is the craft's and eases from close in on the pad out to the flight's own zoom
// (WALKBAY world px are the flight's px at zoom 1), so the last frame is the first frame of the flight.
// Words are the deck control's, from content (walkin.launch.*); sounds are the game's own (src/audio.js: thrusters, click, dock, cruiseOn, hyperArrive) and Long Haul's hum; the skip is Enter, Space, Escape or a click.
// HAND-OVER: `go` is the flight's own start data (what the ready room gives Campaign: { level, mission, techs, via }). At plan.handAt the Campaign scene is started UNDER this one (scene.launch + this scene brought to
// the top), so the flight is already there, at rest, when the picture fades off it: no cut. A level that warps in on its first mission (src/campwarp.js) is not started under a picture: its Campaign.create would send
// the player to the warp, so there the picture ends in black and Campaign starts after it, as the warp's own start does.
//   WalkLaunch.init({ form: 'long' | 'short', go })   the scene; the sequencer starts it: this.scene.start('WalkLaunch', { form, go })
const wlUnder = go => !!go && !(typeof CAMP !== 'undefined' && CAMP.levels && CAMP.levels[go.level] && CAMP.levels[go.level].warp && !(go.mission > 0) && go.via !== 'retry'); // true when the flight can start under the picture

class WalkLaunch extends Phaser.Scene {
  constructor() { super('WalkLaunch'); }
  init(d) { this.d = d || {}; this.S = walkLaunchNew(this.d.form); this.under = wlUnder(this.d.go); this.handed = false; this.went = false; this.said = {}; this.cued = {}; this.hum = null; this.humOn = false; }
  create() {
    const cam = this.cameras.main, plan = this.S.plan;
    cam.setBackgroundColor(this.under ? 'rgba(0,0,0,0)' : '#02060d'); if (!this.under) cam.fadeIn(250, 0, 0, 0);
    if (typeof fillSync === 'function') fillSync(this);
    this.g = this.add.graphics().setDepth(4);   // under the ship's own sprite (depth 5, src/walkbay.js walkBayShip) and the words
    this.stars = []; for (let i = 0; i < 150; i++) this.stars.push({ x: Math.random() * 1280, y: Math.random() * 720, w: 0.6 + Math.random() * 1.2, c: Math.random() < 0.15 ? 0xffd9a0 : 0xdfefff }); // a seeded stream is not needed: the stars are not part of the simulation
    this.band = this.add.rectangle(W / 2, H * 0.14, 760, 64, 0x02060d, 1).setDepth(59).setAlpha(0);
    this.tower = this.add.text(W / 2, H * 0.14 - 22, '', uiFont(12, '#ffb454', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.words = this.add.text(W / 2, H * 0.14 + 6, '', uiFont(22, '#e8f6ff', { align: 'center', wordWrap: { width: 720 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.hint = this.add.text(W - 24, H - 22, uiText('walkin.launch.skip'), uiFont(14, '#5b7a92')).setOrigin(1, 1).setDepth(60);
    this.input.keyboard.on('keydown', e => { if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) this.skip(); });
    this.input.on('pointerdown', () => this.skip());
    this.events.once('shutdown', () => { this.humStop(); });
    this.plan = plan;
  }
  skip() { if (walkLaunchSkip(this.S)) this.humStop(); }
  humStop() { if (this.hum && typeof hyperHumStop === 'function') hyperHumStop(this.hum); this.hum = null; }
  update(time, delta) {
    if (typeof fillSync === 'function') fillSync(this);
    if (this.went) return;
    const dt = Math.min(delta, 100) / 1000, f = walkLaunchStep(this.S, dt);
    this.frame(f, dt);
    if (f.hand && !this.handed) this.handOver();
    if (f.done) this.finish();
  }
  handOver() { // the flight starts under the picture; the picture stays on top of it
    this.handed = true;
    if (this.under && this.scene.launch) { this.scene.launch('Campaign', Object.assign({}, this.d.go, { walkin: true })); this.scene.bringToTop(); }
  }
  finish() {
    if (this.went) return; this.went = true; this.humStop();
    if (this.under) { this.scene.stop(); return; }                                   // the flight is under: the picture is gone, nothing else to do
    if (this.d.go) this.scene.start('Campaign', Object.assign({}, this.d.go, { walkin: true })); // a warp level: the flight starts after the picture (and sends the player to the warp itself)
    else this.scene.stop();
  }
  frame(f, dt) {
    const g = this.g, B = WALKBAY, K = WALKLAUNCH.px, A = this.under ? f.fade : 1, plan = this.plan, t = f.t;
    g.clear();
    const sx = (Math.random() - 0.5) * 6 * f.shake, sy = (Math.random() - 0.5) * 6 * f.shake; g.setPosition(sx, sy);
    // the sounds and the words, once each
    plan.cues.forEach((c, i) => { if (t >= c.at && !this.cued[i] && !f.skipped) { this.cued[i] = true; if (typeof sfx === 'function') sfx(c.sfx); } });
    if (!this.humOn && t >= plan.hum && !f.skipped) { this.humOn = true; this.hum = typeof hyperHum === 'function' ? hyperHum(Math.max(1, plan.total - plan.hum)) : null; }
    plan.lines.forEach((l, i) => { if (t >= l.at && !this.said[i] && !f.skipped) { this.said[i] = true; if (typeof shipcompSay === 'function') shipcompSay(uiText(l.key), null, { traffic: true }); } });
    if (f.line >= 0) { this.words.setText(uiText(plan.lines[f.line].key)).setAlpha(f.lineAlpha * A); this.tower.setText(uiText('walkin.launch.tower').toUpperCase()).setAlpha(f.lineAlpha * A); this.band.setAlpha(0.55 * f.lineAlpha * A); } else { this.words.setAlpha(0); this.tower.setAlpha(0); this.band.setAlpha(0); }
    this.hint.setAlpha(A);
    // the dark behind it all (the flight shows through as the picture fades)
    g.fillStyle(0x02060d, A); g.fillRect(-20, -20, W + 40, H + 40);
    // the camera is the craft's: it stands on the craft's x and eases out from close in (zoom Z0, the pad) to the flight's own scale (1) as the craft leaves the mouth
    const craftX = f.dist * K, Z0 = WALKLAUNCH.zoom0, zk = walkSS(plan.glide.up[0] - 0.4, plan.mouthAt + 1.2, t), ease = Z0 + (1 - Z0) * zk, zoom = ease * walkBayFit(), mouthX = walkLaunchDist(plan, plan.mouthAt) * K + B.craft.len / 2;  // the lip is at the nose when the mouth goes by
    const st = { scene: this, ease, shipAlpha: A, camX: craftX, zoom, cx: W / 2, cy: H / 2, mouthX, lit: f.wake * K, clamp: f.clamp, beat: t * 1000, alpha: A, flash: f.flash, craftX, speed: f.speed };
    walkBayStars(g, st, this.stars);
    walkBayDraw(g, st);
    walkBayCraft(g, st);
  }
}
