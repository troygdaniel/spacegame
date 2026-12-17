// ---------- Launch and docking through the rendered bay (card space-game-bay-launch-dock; Troy, 8 Dec 2026: "use the rendered bay for launch and docking") ----------
// The picture is the cruiser's bay seen from astern (art/bay-rear.png: a ribbed back wall with lit panels, crates, a console, deck lights, tiny crew), rendered in Blender; the three fighters are two sprites rendered from the SAME camera
// (art/bay-fighter-out.png nose out for the launch, art/bay-fighter-in.png tail out for the docking), moved by code along the path the render measured (src/artpics.js ART_BAYPATH: where the fighter's middle and its wingspan are on the picture at a few
// places along the bay). So it plays itself like an autodock: calm, eased, one after another; Enter, Space, Escape or a click skips (a short fade, then the next scene). Without the pictures (a Node test, a failed file) nothing here runs and the old
// launch and docking play as before. The pure part (bayViewPath, bayViewPlan) has a Node test (tests/bayview.mjs); BayView is the Phaser scene.
//   bayViewOn()                   the switch: ?bayview=1 asks for it and the pictures are loaded (off since 16 Dec 2026)
//   bayViewPath(q)                where the fighter is at q (0 the back of the bay, 1 well past the stern): { y, u, v, w } on the picture (u, v, w as shares of it)
//   bayViewPlan(form)             'launch' | 'short' | 'dock': { total, fade, lanes: [{ at, dur }] } in ms; q of a lane at t: bayViewQ(plan, i, t)
//   bayViewStart(scene, form, ctx)  from a Campaign scene: the docking after a win (ctx: the walk's own); true when it took the screen
//   class BayView                 init({ form, go | ctx })   'launch': ends by starting the Campaign with go (the flight), 'dock': ends by starting the walk ('won')
const BAYVIEW = {
  plans: {
    launch: { total: 10600, fade: [600, 700], lanes: [{ at: 1500, dur: 3600 }, { at: 3900, dur: 3600 }, { at: 6300, dur: 3600 }] },     // ms: the fade in and the fade out; each fighter's start and how long it takes
    short: { total: 5200, fade: [300, 400], lanes: [{ at: 600, dur: 2200 }, { at: 1500, dur: 2200 }, { at: 2400, dur: 2200 }] },       // the launch after a loss
    dock: { total: 10200, fade: [600, 700], lanes: [{ at: 900, dur: 3600 }, { at: 3300, dur: 3600 }, { at: 5700, dur: 3600 }] }
  },
  yEnd: [78.2, 95.0],                                  // the bay's back wall and the place past the stern where the fighter has left the picture (the render's units)
  side: [0, -0.045, 0.045],                            // how far each of the three leaves the middle line at the stern (a share of the picture's width): the first goes straight, the others a little apart
  depth: 6, skip: ['Enter', 'NumpadEnter', 'Space', 'Escape']
};
const bayViewAddrOff = () => typeof location !== 'undefined' && /[?&]bayview=(0|off|false|no)(?:&|$)/.test(location.search || '');
const bayViewAsked = () => typeof location !== 'undefined' && /[?&]bayview=(1|on|true|yes)(?:&|$)/.test(location.search || ''); // OFF unless the address asks (Troy, 16 Dec 2026, playing: "the side view.. think we need to take that out.. just top down"): the launch and the docking are the top-down ones (src/rearbay.js)
const bayViewOn = () => bayViewAsked() && !bayViewAddrOff() && typeof ART_BAYREADY !== 'undefined' && ART_BAYREADY === true; // (src/artpics.js: artMark sets it when the bay's three pictures came)
const bayViewEase = x => { x = Math.max(0, Math.min(1, +x || 0)); return x * x * x * (x * (x * 6 - 15) + 10); };
function bayViewPath(q) { // the fighter's middle along the path of the render (a straight line through the measured places, y along the bay)
  const P = ART_BAYPATH, y = BAYVIEW.yEnd[0] + Math.max(0, Math.min(1, +q || 0)) * (BAYVIEW.yEnd[1] - BAYVIEW.yEnd[0]);
  let i = 1; while (i < P.length - 1 && y > P[i][0]) i++;
  const a = P[i - 1], b = P[i], t = (y - a[0]) / (b[0] - a[0]);
  return { y, u: a[1] + (b[1] - a[1]) * t, v: a[2] + (b[2] - a[2]) * t, w: a[3] + (b[3] - a[3]) * t };
}
const bayViewPlan = form => BAYVIEW.plans[form] || BAYVIEW.plans.launch;
function bayViewQ(plan, i, t, dock) { // lane i at t ms: 0 to 1, eased (the launch gathers speed and goes; the docking is the same played back)
  const L = plan.lanes[i]; if (!L) return dock ? 1 : 0;
  const x = Math.max(0, Math.min(1, (t - L.at) / L.dur)), e = bayViewEase(x);
  return dock ? 1 - e : e;
}
function bayViewStart(scene, form, ctx) {
  if (!bayViewOn() || !scene || !scene.scene || typeof scene.scene.start !== 'function') return false;
  try { if (typeof scene.hideCard === 'function') scene.hideCard(); scene.scene.start('BayView', { form, ctx: ctx || {} }); return true; } catch (e) { return false; }
}

class BayView extends (typeof Phaser !== 'undefined' && Phaser.Scene ? Phaser.Scene : Object) {
    constructor() { super('BayView'); }
    init(d) { this.d = d || {}; this.form = this.d.form || 'launch'; this.dock = this.form === 'dock'; this.plan = bayViewPlan(this.form); this.t = 0; this.over = false; this.skipAt = -1; this.sounded = {}; }
    create() {
      if (typeof fillSync === 'function') fillSync(this);
      this.back = this.add.rectangle(0, 0, 10, 10, 0x02060d, 1).setDepth(0);
      this.bg = this.add.image(0, 0, ART.bay.key).setOrigin(0).setDepth(1);
      const mk = (a, key) => { const s = this.add.image(0, 0, key).setDepth(3).setVisible(false); s.setOrigin(a.pivot[0] === undefined ? 0.5 : (a.pivot[0] - a.crop[0]) / (a.crop[2] - a.crop[0]), (a.pivot[1] - a.crop[1]) / (a.crop[3] - a.crop[1])); return s; };
      this.fs = [0, 1, 2].map(() => mk(this.dock ? ART.bayin : ART.bayout, this.dock ? ART.bayin.key : ART.bayout.key));
      this.dim = this.add.rectangle(0, 0, 10, 10, 0x02060d, 1).setDepth(20);
      this.hint = this.add.text(0, 0, typeof uiText === 'function' ? uiText('walkin.launch.skip') : 'Enter: skip', typeof uiFont === 'function' ? uiFont(14, '#5b7a92') : { fontSize: '14px', color: '#5b7a92' }).setOrigin(1, 1).setDepth(21);
      this.input.keyboard.on('keydown', e => { if (!e.repeat && BAYVIEW.skip.indexOf(e.code) >= 0) this.skip(); });
      this.input.on('pointerdown', () => this.skip());
      if (typeof sfx === 'function') { try { sfx('dock'); } catch (e) { /* the sound is optional */ } }
      this.layout(); this.paint();
    }
    layout() { // the picture covers the whole window (its bottom stays when the window is wider than it: the roof is cut), the frame's corner is 0, 0; again whenever the window's shape changed (Fill the window takes a frame or two)
      const B = typeof titleCruiserBox === 'function' ? titleCruiserBox() : { w: 1280, h: 720, ox: 0, oy: 0 }, A = ART.bay;
      if (this.box && this.box.w === B.w && this.box.h === B.h && this.box.ox === B.ox && this.box.oy === B.oy) return;
      const f = Math.max(B.w / A.w, B.h / A.h); this.f = f; this.box = B; this.x0 = -B.ox + (B.w - A.w * f) / 2; this.y0 = -B.oy + B.h - A.h * f;
      this.bg.setPosition(this.x0, this.y0).setScale(f);
      [this.back, this.dim].forEach(r => r.setPosition(-B.ox + B.w / 2, -B.oy + B.h / 2).setSize(B.w + 4, B.h + 4));
      this.hint.setPosition(-B.ox + B.w - 24, -B.oy + B.h - 22);
    }
    skip() { if (!this.over && this.skipAt < 0) this.skipAt = this.t; }
    paint() {
      const P = this.plan, t = this.t, f = this.f, A = ART.bay, ref = ART_BAYPATH[1][3];
      this.fs.forEach((s, i) => {
        const L = P.lanes[i], q = bayViewQ(P, i, t, this.dock), p = bayViewPath(q);
        const off = BAYVIEW.side[i] * Math.max(0, (p.y - ART_BAYPATH[2][0]) / (BAYVIEW.yEnd[1] - ART_BAYPATH[2][0]));   // past the bay's mouth the second and third bear off a little
        let a = 1;
        if (this.dock) a = t < L.at ? 0 : Math.min(1, (L.at + L.dur - t) / 500);                                          // each arrives from astern and is gone into the dark at the back
        else a = i === 0 ? 1 : Math.min(1, Math.max(0, (t - (L.at - 300)) / 500));                                      // the first waits on the deck; the others come up out of the dark as theirs begins
        s.setPosition(this.x0 + (p.u + off) * A.w * f, this.y0 + p.v * A.h * f).setScale(f * p.w / ref).setAlpha(Math.max(0, a)).setVisible(a > 0.001 && p.v < 1.4);
      });
    }
    update(time, dt) {
      if (this.over) return;
      if (typeof fillSync === 'function') fillSync(this); this.layout();
      this.t += Math.min(80, dt || 16);
      const P = this.plan, t = this.t, fin = P.fade[0], fout = P.fade[1];
      let a = 0; // the dark: in at the start, out at the end (a skip goes dark at once)
      if (t < fin) a = 1 - t / fin; else if (this.skipAt >= 0) a = Math.min(1, (t - this.skipAt) / 300); else if (t > P.total - fout) a = Math.min(1, (t - (P.total - fout)) / fout);
      this.dim.setAlpha(a); this.paint();
      if ((this.skipAt >= 0 && t - this.skipAt >= 300) || t >= P.total) this.finish();
    }
    finish() {
      if (this.over) return; this.over = true;
      if (this.dock) { const c = this.d.ctx || {}; go(this, 'WalkIn', { event: 'won', ctx: Object.assign({}, c, { noLanding: true }) }); }
      else this.scene.start('Campaign', Object.assign({}, this.d.go || {}, { walkin: true }));
    }
  }
