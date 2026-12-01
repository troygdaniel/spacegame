// ---------- The launch seen from the seat: the scene, the drawing half (card space-game-walkin-launch; the timeline is src/walklaunch.js) ----------
// WalkLaunch draws what walkLaunchFrame says with Phaser graphics in the game's own look (dark steel, cyan and amber, nothing from a file): the bay's lane in perspective (floor, walls, ceiling, the seams that stream past, the pad
// lights that come on one after the other down the lane), the stars outside the mouth, and over it the cockpit (the canopy's header and pillars that come down, the dash, the two clamps that swing clear, a small reticle).
// Words are the deck control's, from content (walkin.launch.*); sounds are the game's own (src/audio.js: thrusters, click, dock, cruiseOn, hyperArrive) and Long Haul's hum; the skip is Enter, Space, Escape or a click.
// HAND-OVER: `go` is the flight's own start data (what the ready room gives Campaign: { level, mission, techs, via }). At plan.handAt the Campaign scene is started UNDER this one (scene.launch + this scene brought to
// the top), so the flight is already there, at rest, when the cockpit picture fades off it: no cut. A level that warps in on its first mission (src/campwarp.js) is not started under a picture: its Campaign.create would send
// the player to the warp, so there the picture ends in black and Campaign starts after it, as the warp's own start does.
//   WalkLaunch.init({ form: 'long' | 'short', go })   the scene; the sequencer starts it: this.scene.start('WalkLaunch', { form, go })
const WL_VP = { x: W / 2, y: H * 0.44, foc: 520 };   // the eye's vanishing point and the focal length in px (the picture is 1280 by 720)
const wlMix = (a, b, k) => { const ar = a >> 16, ag = (a >> 8) & 255, ab = a & 255, br = b >> 16, bg = (b >> 8) & 255, bb = b & 255; return ((ar + (br - ar) * k) << 16) | ((ag + (bg - ag) * k) << 8) | (ab + (bb - ab) * k); };
const wlUnder = go => !!go && !(typeof CAMP !== 'undefined' && CAMP.levels && CAMP.levels[go.level] && CAMP.levels[go.level].warp && !(go.mission > 0) && go.via !== 'retry'); // true when the flight can start under the picture

class WalkLaunch extends Phaser.Scene {
  constructor() { super('WalkLaunch'); }
  init(d) { this.d = d || {}; this.S = walkLaunchNew(this.d.form); this.under = wlUnder(this.d.go); this.handed = false; this.went = false; this.said = {}; this.cued = {}; this.hum = null; this.humOn = false; }
  create() {
    const cam = this.cameras.main, plan = this.S.plan;
    cam.setBackgroundColor(this.under ? 'rgba(0,0,0,0)' : '#02060d'); if (!this.under) cam.fadeIn(250, 0, 0, 0);
    if (typeof fillSync === 'function') fillSync(this);
    this.g = this.add.graphics().setDepth(10);
    this.stars = []; for (let i = 0; i < 150; i++) this.stars.push({ x: (Math.random() - 0.5) * 120, y: (Math.random() - 0.5) * 80, z: Math.random() * 100, w: 0.6 + Math.random() * 1.2, c: Math.random() < 0.15 ? 0xffd9a0 : 0xdfefff }); // a seeded stream is not needed: the stars are not part of the simulation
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
  P(x, y, z) { z = Math.max(z, WALKLAUNCH.bay.near); return [WL_VP.x + x * WL_VP.foc / z, WL_VP.y + y * WL_VP.foc / z]; }
  poly(g, pts, color, alpha) { g.fillStyle(color, alpha); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillPath(); }
  frame(f, dt) {
    const g = this.g, B = WALKLAUNCH.bay, L = WALKLAUNCH.lane, A = this.under ? f.fade : 1, plan = this.plan, t = f.t;
    g.clear();
    const sx = (Math.random() - 0.5) * 14 * f.shake, sy = (Math.random() - 0.5) * 14 * f.shake; g.setPosition(sx, sy);
    // the sounds and the words, once each
    plan.cues.forEach((c, i) => { if (t >= c.at && !this.cued[i] && !f.skipped) { this.cued[i] = true; if (typeof sfx === 'function') sfx(c.sfx); } });
    if (!this.humOn && t >= plan.hum && !f.skipped) { this.humOn = true; this.hum = typeof hyperHum === 'function' ? hyperHum(Math.max(1, plan.total - plan.hum)) : null; }
    plan.lines.forEach((l, i) => { if (t >= l.at && !this.said[i] && !f.skipped) { this.said[i] = true; if (typeof shipcompSay === 'function') shipcompSay(uiText(l.key)); } });
    if (f.line >= 0) { this.words.setText(uiText(plan.lines[f.line].key)).setAlpha(f.lineAlpha * A); this.tower.setText(uiText('walkin.launch.tower').toUpperCase()).setAlpha(f.lineAlpha * A); this.band.setAlpha(0.55 * f.lineAlpha * A); } else { this.words.setAlpha(0); this.tower.setAlpha(0); this.band.setAlpha(0); }
    this.hint.setAlpha(A);
    // the dark behind it all (the flight shows through as the picture fades)
    g.fillStyle(0x02060d, A); g.fillRect(-20, -20, W + 40, H + 40);
    // the stars outside: they fly at the eye and streak with the speed; the bay hides all of them but the ones in its mouth
    const len = f.v * 0.06 + 0.02;
    this.stars.forEach(s => {
      const z = (((s.z - f.dist * 0.9) % 100) + 100) % 100 + 0.8, a = this.P(s.x, s.y, z), b = this.P(s.x, s.y, z + len);
      const al = Math.min(1, 1.4 - z / 90) * A; if (al <= 0.02) return;
      g.lineStyle(s.w, s.c, al); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(a[0], a[1]); g.strokePath();
    });
    // the bay: floor, walls and ceiling in strips between the seams, which stream past
    const gap = L.gap, back = f.mouth;
    if (back > B.near + 0.01) {
      const first = Math.floor(f.dist / gap);
      for (let k = first; ; k++) {
        const z0 = Math.max(B.near, k * gap - f.dist), z1 = Math.min(back, (k + 1) * gap - f.dist);
        if (k * gap - f.dist >= back) break;
        if (z1 <= z0) continue;
        const shade = 1 / (1 + z0 / 26), alt = k & 1, W7 = B.w, up = -B.up, dn = B.down;
        const wallC = wlMix(0x04080f, alt ? 0x1a3350 : 0x142a44, shade), ceilC = wlMix(0x03070c, 0x0f1d31, shade), floorC = wlMix(0x04080f, alt ? 0x14283d : 0x102134, shade);
        this.poly(g, [this.P(-W7, up, z0), this.P(-W7, dn, z0), this.P(-W7, dn, z1), this.P(-W7, up, z1)], wallC, A);
        this.poly(g, [this.P(W7, up, z0), this.P(W7, dn, z0), this.P(W7, dn, z1), this.P(W7, up, z1)], wallC, A);
        this.poly(g, [this.P(-W7, up, z0), this.P(W7, up, z0), this.P(W7, up, z1), this.P(-W7, up, z1)], ceilC, A);
        this.poly(g, [this.P(-W7, dn, z0), this.P(W7, dn, z0), this.P(W7, dn, z1), this.P(-W7, dn, z1)], floorC, A);
        // the seam's own detail: a rib, a light on each wall, a strip in the ceiling and a dash on the lane's middle (a seam is at k * gap, so it is only drawn once)
        const zs = k * gap - f.dist; if (zs > B.near && zs < back) {
          const sh = 1 / (1 + zs / 26), rib = wlMix(0x0a1422, 0x3b6a96, sh);
          const r = [this.P(-W7, up, zs), this.P(W7, up, zs), this.P(W7, dn, zs), this.P(-W7, dn, zs)];
          g.lineStyle(Math.max(1, 90 / zs / 4), rib, A * 0.9); g.beginPath(); g.moveTo(r[0][0], r[0][1]); g.lineTo(r[1][0], r[1][1]); g.lineTo(r[2][0], r[2][1]); g.lineTo(r[3][0], r[3][1]); g.closePath(); g.strokePath();
          [-1, 1].forEach(sd => { const q = [this.P(sd * W7, -2.6, zs + 0.5), this.P(sd * W7, -1.6, zs + 0.5), this.P(sd * W7, -1.6, zs + 1.4), this.P(sd * W7, -2.6, zs + 1.4)]; this.poly(g, q, 0xffb454, 0.85 * sh * A); });
          [-1, 1].forEach(sd => { const q = [this.P(sd * 1.6, up, zs + 0.4), this.P(sd * 0.9, up, zs + 0.4), this.P(sd * 0.9, up, zs + 2.4), this.P(sd * 1.6, up, zs + 2.4)]; this.poly(g, q, 0xbfe6ff, 0.9 * Math.min(1, sh * 1.6) * A); });
          const d = [this.P(-0.12, dn, zs + 0.3), this.P(0.12, dn, zs + 0.3), this.P(0.12, dn, zs + 1.9), this.P(-0.12, dn, zs + 1.9)]; this.poly(g, d, 0xffb454, 0.7 * sh * A);
        }
      }
      // the mouth's lip: an amber frame with hazard stripes, the last thing the eye passes
      const zm = back, c = [this.P(-B.w, -B.up, zm), this.P(B.w, -B.up, zm), this.P(B.w, B.down, zm), this.P(-B.w, B.down, zm)];
      g.lineStyle(Math.max(2, 200 / zm / 3), 0xffb454, A); g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.lineTo(c[1][0], c[1][1]); g.lineTo(c[2][0], c[2][1]); g.lineTo(c[3][0], c[3][1]); g.closePath(); g.strokePath();
      for (let i = 0; i < 14; i++) { const x0 = -B.w + i * (2 * B.w / 14), x1 = x0 + B.w / 14; if (i & 1) this.poly(g, [this.P(x0, B.down, zm), this.P(x1, B.down, zm), this.P(x1, B.down - 0.25, zm), this.P(x0, B.down - 0.25, zm)], 0x02060d, 0.9 * A); }
      // the pad lights down the lane (they come on in a run from the near end to the far)
      for (let k = 0; k < L.count; k++) {
        const za = (k + 1) * gap, z = za - f.dist; if (z <= B.near || z >= back - 0.2) continue;
        [-1, 1].forEach(sd => {
          const p = this.P(sd * L.half, B.down, z), on = za <= f.wake, front = on && f.wake - za < 3.2, pulse = 0.78 + 0.22 * Math.sin(t * 7 - za * 0.8), r = Math.max(1.5, 52 / z);
          if (!on) { g.fillStyle(0x1b4b43, 0.7 * A); g.fillCircle(p[0], p[1], r * 0.7); return; }
          const col = front ? 0xeafff6 : 0x4dffb0;
          g.fillStyle(col, 0.16 * pulse * A); g.fillCircle(p[0], p[1], r * 3.2);
          g.fillStyle(col, (front ? 1 : 0.9 * pulse) * A); g.fillCircle(p[0], p[1], r * (front ? 1.5 : 1));
        });
      }
    }
    // the light of the open dark as the mouth goes by
    if (f.flash > 0.01) { g.fillStyle(0xbfe6ff, f.flash * A); g.fillRect(-20, -20, W + 40, H + 40); }
    this.cockpit(g, f, A);
  }
  cockpit(g, f, A) { // the seat: the canopy's header and pillars, the dash with its lights, the clamps, the glass and the reticle
    const c = f.canopy, rim = 0x070d16, edge = 0x2b4a66, dash = 0x080f1a;
    // the clamps hold the craft at the lower corners and swing outward and down as they let go
    const hold = 1 - f.clamp;
    if (hold > 0.01) [-1, 1].forEach(sd => {
      const bx = W / 2 + sd * (250 + 190 * f.clamp), by = H * 0.8 + 60 * f.clamp;
      this.poly(g, [[bx - sd * 70, by - 30], [bx + sd * 40, by - 52], [bx + sd * 60, by + 8], [bx - sd * 70, by + 36]], 0x1c2a3b, hold * A);
      this.poly(g, [[bx + sd * 40, by - 52], [bx + sd * 60, by + 8], [bx + sd * 74, by + 8], [bx + sd * 54, by - 56]], 0xffb454, hold * A * 0.9);
    });
    // the canopy: a header that comes down from the top and two pillars that swing in
    if (c > 0.001) {
      const ty = -40 + 120 * c, pts = [[-10, -10]]; for (let i = 0; i <= 24; i++) { const x = i / 24, u = (x - 0.5) * 2; pts.push([x * (W + 20) - 10, ty + 30 * u * u]); } pts.push([W + 10, -10]);
      this.poly(g, pts, rim, A); g.lineStyle(2, edge, 0.8 * c * A); g.beginPath(); g.moveTo(pts[1][0], pts[1][1]); for (let i = 2; i < pts.length - 1; i++) g.lineTo(pts[i][0], pts[i][1]); g.strokePath();
      [-1, 1].forEach(sd => { const x0 = sd < 0 ? 0 : W, top = 90 * c, bot = 34 * c; this.poly(g, [[x0, -10], [x0 - sd * top, -10], [x0 - sd * bot, H + 10], [x0, H + 10]], rim, A); g.lineStyle(2, edge, 0.7 * c * A); g.beginPath(); g.moveTo(x0 - sd * top, 0); g.lineTo(x0 - sd * bot, H); g.strokePath(); });
      g.fillStyle(0x7fe9ff, 0.05 * c * A); g.fillRect(0, 0, W, H);
    } else { // open: only the dash and a thin rail at each side, the hangar's roof beyond
      [-1, 1].forEach(sd => { const x0 = sd < 0 ? 0 : W; this.poly(g, [[x0, -10], [x0 + (sd < 0 ? 12 : -12), -10], [x0 + (sd < 0 ? 6 : -6), H + 10], [x0, H + 10]], rim, A); });
    }
    // the dash: a low hump with a row of lights; they blink amber while the clamps hold and run green after
    const dp = [[-10, H + 10], [-10, H - 100], [W * 0.2, H - 112], [W * 0.38, H - 138], [W * 0.62, H - 138], [W * 0.8, H - 112], [W + 10, H - 100], [W + 10, H + 10]];
    this.poly(g, dp, dash, A); g.lineStyle(2, edge, 0.9 * A); g.beginPath(); g.moveTo(dp[1][0], dp[1][1]); for (let i = 2; i < dp.length - 1; i++) g.lineTo(dp[i][0], dp[i][1]); g.strokePath();
    for (let i = 0; i < 9; i++) { const x = W * 0.4 + i * (W * 0.2 / 8), amber = hold > 0.5, on = amber ? ((Math.floor(f.t * 3) + i) & 1) : Math.sin(f.t * 5 - i * 0.7) > -0.2; g.fillStyle(amber ? 0xffb454 : 0x4dffb0, (on ? 0.95 : 0.25) * A); g.fillRect(x - 5, H - 126, 10, 5); }
    // the speed bar on the dash and the reticle on the glass (the HUD comes up with the canopy)
    g.fillStyle(0x16324a, A * c); g.fillRect(W / 2 - 110, H - 108, 220, 7); g.fillStyle(0x7fe9ff, A * c); g.fillRect(W / 2 - 110, H - 108, 220 * f.speed, 7);
    if (c > 0.3) { const k = (c - 0.3) / 0.7, x = WL_VP.x, y = WL_VP.y; g.lineStyle(2, 0x7fe9ff, 0.55 * k * A); g.strokeCircle(x, y, 34); [[-54, -20], [20, 54]].forEach(q => { g.beginPath(); g.moveTo(x + q[0], y); g.lineTo(x + q[1], y); g.strokePath(); g.beginPath(); g.moveTo(x, y + q[0]); g.lineTo(x, y + q[1]); g.strokePath(); }); }
  }
}
