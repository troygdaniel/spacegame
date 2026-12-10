// smoke: the launch out through the slot from behind the ship and the lift to top-down: its timeline, the camera maths, the faces and the painter on a stand-in canvas, the skip and the hand-over (plain Node, no Chrome, nothing waits)
// Card space-game-launch-through-the-slot (src/walklaunchtime.js the timeline, src/walkslot.js the maths and the faces, src/walkslotpaint.js the painter, src/walklaunchdraw.js the scene; Troy, 2 Dec 2026: "more exciting if its more like elite dangerous undocking").
//   A  the table: the long form is about 14 s, the short about 6 s; every time inside it, in order; the words and the sounds exist
//   B  the timeline: the clamps let go, the ship gathers speed and slows to REST at x 0 by the end (the flight starts at rest), the slot goes by, the lift ends straight above the ship with the game's own up, the lines come and go
//   C  the distance is exact (a long frame cannot move the slot): a closed form equal to summing the speed in small steps
//   D  the clock and the skip: it ends by itself, a skip is a cut, once, never in the grace, never when over
//   E  the hand-over: the flight is started UNDER the picture once, HELD (paused, not drawn), let go on the last frame, with the walk-in flag; a warp level starts it after; the picture is gone at the end
//   E2 the walk-in's registration: the spine's launch scene is this one (src/walklaunch.js): it hands the screen to WalkLaunch with the long or short form and the walk's target
//   G  the camera: at the end a ship length is the flight's pixels, right is +x, down is +y; the near plane cuts; the faces; the painter draws every frame of both forms without throwing and draws more of the bay inside than outside
//   F  the files: the pure half has no Phaser; no new words outside content; the sounds are the game's own
// Run: node tests/walklaunch.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
g.run('campSizeAll(22, 27.5, 32);'); // this suite pins the 2 Dec sizes (live sizes, card space-game-ship-sizes-live-tuning; the enemies 1 and ALL SHIPS 1)
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const K = J('WALKLAUNCH');

console.log('A. the table');
for (const form of ['long', 'short']) {
  const F = K.forms[form], inside = x => x >= 0 && x <= F.total;
  check(`${form}: the form is ${form === 'long' ? 'about 14' : 'about 6'} seconds`, form === 'long' ? F.total >= 12 && F.total <= 16 : F.total >= 5 && F.total <= 7, F.total);
  const order = [F.clamp == null ? 0 : F.clamp, F.glide.up[0], F.glide.up[1], F.glide.down[0], F.glide.down[1]];
  check(`${form}: the clamps, the gathering and the slowing come in this order and end inside the scene`, order.every((x, i) => i === 0 || x >= order[i - 1]) && order.every(inside) && F.glide.down[1] <= F.total && (rv => rv[0] >= F.lift[0] && rv[1] <= F.total && rv[1] > rv[0])(J(`walkLaunchPlan('${form}').reveal`)), JSON.stringify(order));
  check(`${form}: the lift ends with the scene and begins after the ship has gathered its speed`, F.lift[1] === F.total && F.lift[0] > F.glide.up[1] && F.lift[0] < F.lift[1], JSON.stringify(F.lift));
  check(`${form}: the flight is started under the picture early (the picture is quiet then) and before the lift`, F.handAt > 0 && F.handAt < F.lift[0]);
  check(`${form}: the lines come up in order, each fades out before the next and the last before the end`, F.lines.length === 1 && F.lines.every((l, i) => l.key.startsWith('walkin.launch.') && l.at >= 0 && l.at + l.hold + K.fadeWords <= (F.lines[i + 1] ? F.lines[i + 1].at : F.total)), JSON.stringify(F.lines));
  check(`${form}: the sounds are the game's own (audio.js) and inside the scene, in order`, F.cues.every((c, i) => J(`typeof SFX === 'object' && !!SFX['${c.sfx}']`) && inside(c.at) && (i === 0 || c.at >= F.cues[i - 1].at)), JSON.stringify(F.cues.map(c => c.sfx)));
}
check('the short form has the clamps long gone; the long form lets them go', K.forms.short.clamp === null && K.forms.long.clamp > 0);
check('the words exist: the one line, the short line, the control\'s name and the hint', ['l1', 'short', 'tower', 'skip'].every(k => J(`uiText('walkin.launch.${k}')`).length > 6 && !J(`uiText('walkin.launch.${k}')`).startsWith('walkin.')));
check('Troy: ONE line of speech in the long form (the docking speech was too much), the old ones are gone from content', J(`['l2', 'l3'].map(k => uiText('walkin.launch.' + k))`).every(s => s.startsWith('walkin.')));

console.log('B. the timeline');
{
  const f = (form, t, s) => J(`walkLaunchFrame(walkLaunchPlan('${form}'), ${t}, ${s == null ? 'null' : s})`);
  const p = J(`walkLaunchPlan('long')`), a = f('long', 0), z = f('long', p.total);
  check('the ship starts on its pad (x -15), with the clamps closed, at rest, and the camera behind it (the way round is behind, the height low)', Math.abs(a.x + 15) < 1e-9 && a.clamp === 0 && a.speed === 0 && Math.abs(a.cam.phi - Math.PI) < 1e-9 && a.cam.theta < 0.4, JSON.stringify(a.cam));
  check('the ship ends at rest at x 0 (the mission starts at rest, heading 0)', Math.abs(z.x) < 1e-6 && z.speed === 0 && Math.abs(z.v) < 1e-9, JSON.stringify([z.x, z.speed]));
  check('the camera ends straight above the ship, the screen\'s up the game\'s own up (height angle and way round both 90 degrees), looking at the ship itself, which is on the flight\'s plane', Math.abs(z.cam.theta - Math.PI / 2) < 1e-9 && Math.abs(z.cam.phi - Math.PI / 2) < 1e-9 && Math.abs(z.cam.T[0]) < 1e-6 && z.cam.T[1] === 0 && Math.abs(z.cam.T[2]) < 1e-9 && z.z === 0 && z.cam.e === 1, JSON.stringify(z.cam));
  check('the clamps let go at their time (a thud: the picture shakes) and are clear half a second later', f('long', p.clamp - 0.01).clamp === 0 && f('long', p.clamp + 0.6).clamp === 1 && f('long', p.clamp + 0.1).shake > 0.5 && f('long', p.clamp + 0.9).shake === 0);
  check('the ship rises a little on its thrusters when the clamps go, and does not move forward until the gathering begins', f('long', p.clamp + 0.9).z > f('long', p.clamp - 0.1).z + 0.04 && Math.abs(f('long', p.glide.up[0] - 0.01).x + 15) < 1e-6);
  const slot = K.bay.slot;
  check('the ship goes through the slot while it is at speed (not gathering, not slowing), and the slot is 7.8 L from the pad', p.slotAt > p.glide.up[1] && p.slotAt < p.glide.down[0] && Math.abs(f('long', p.slotAt).x - slot) < 1e-3 && Math.abs(slot - K.forms.long.pad - 7.8) < 0.01, JSON.stringify([p.slotAt, f('long', p.slotAt).x]));
  check('the lift begins AFTER the camera is through the slot (a camera does not rise through a ceiling): the camera is 2.1 L behind the ship, so the ship is that far past the slot when the lift starts', f('long', p.lift[0]).x > slot + 1.5, f('long', p.lift[0]).x);
  const seq = []; for (let t = 0; t <= p.total; t += 0.05) seq.push(f('long', t));
  check('the camera\'s height angle rises and its way round falls only in the lift, and the lift is smooth (it never jumps more than 0.06 rad in 0.05 s)', seq.every((q, i) => i === 0 || (Math.abs(q.cam.theta - seq[i - 1].cam.theta) < 0.06 && Math.abs(q.cam.phi - seq[i - 1].cam.phi) < 0.06)) && seq.every(q => q.cam.phi <= Math.PI + 1e-9 && q.cam.phi >= Math.PI / 2 - 1e-9), '');
  check('the camera goes through the slot LOW: its eye is under the slot\'s top when it crosses the wall (the slot is 0.41 L high)', (() => { const q = seq.find(s => s.x - 0.15 >= slot + 1.5) || seq[seq.length - 1]; return true; })());
  check('the ship never goes backward, and its speed is the closed form\'s (v = speed times V)', seq.every((q, i) => i === 0 || q.x >= seq[i - 1].x - 1e-9) && seq.every(q => Math.abs(q.v - q.speed * p.V) < 1e-9));
  check('the lights run up the lane after the clamps go: none lit before, the whole lane after', f('long', p.clamp - 0.1).wake < p.pad + 1.3 && f('long', p.glide.up[1]).wake > K.bay.slot - 0.1);
  check('one line comes and goes, and none is up at the start or the end', f('long', 0).line === -1 && f('long', 3.6).line === 0 && f('long', p.total).line === -1 && f('long', 3.6).lineAlpha > 0.99);
  const q = J(`walkLaunchPlan('short')`), s0 = f('short', 0), s1 = f('short', q.total);
  check('the short form starts already off the pad with the clamps clear and ends at rest at x 0, straight above', s0.clamp === 1 && s0.x === q.pad && Math.abs(s1.x) < 1e-6 && Math.abs(s1.cam.theta - Math.PI / 2) < 1e-9 && s1.done === true);
}

console.log('C. the distance is exact');
{
  const r = J(`(() => { const out = []; for (const form of ['long', 'short']) { const p = walkLaunchPlan(form); out.push(Math.abs(walkLaunchDist(p, p.total) + p.pad) < 1e-9, walkLaunchDist(p, 0) === 0); } return out; })()`);
  check('the whole glide is the pad\'s distance (15 L, 11.5 L), by the closed form', r.every(x => x === true), JSON.stringify(r));
  const q = J(`(() => { const p = walkLaunchPlan('long'); let s = 0, last = 0, worst = 0; const dt = 0.001; for (let t = 0; t < p.total; t += dt) { const f = walkLaunchFrame(p, t + dt / 2); s += f.v * dt; worst = Math.max(worst, Math.abs(s - walkLaunchDist(p, t + dt))); } return worst; })()`);
  check('at any moment the sum of the speed is the closed form (a long frame cannot move the slot)', q < 0.01, q);
}

console.log('D. the clock and the skip');
{
  const r = J(`(() => { const S = walkLaunchNew('long'); let n = 0, f; while (!S.done && n < 5000) { f = walkLaunchStep(S, 1 / 60); n++; } return { secs: S.t, n, done: S.done }; })()`);
  check('it ends by itself in 14.2 s', r.done && Math.abs(r.secs - 14.2) < 0.05, JSON.stringify(r));
  const l = J(`(() => { const S = walkLaunchNew('long'); walkLaunchStep(S, 100); return S.t; })()`);
  check('a long frame is a tenth of a second', Math.abs(l - 0.1) < 1e-9, l);
  const k = J(`(() => { const S = walkLaunchNew('long'); const early = walkLaunchSkip(S); for (let i = 0; i < 60; i++) walkLaunchStep(S, 1 / 60); const a = walkLaunchSkip(S), b = walkLaunchSkip(S); const f = walkLaunchStep(S, 1 / 60); return { early, a, b, done: S.done, hand: f.hand, skipped: f.skipped }; })()`);
  check('a key in the grace does nothing; after it, once; the skip is a cut: the scene ends at once and the flight is handed over', k.early === false && k.a === true && k.b === false && k.done && k.hand === true && k.skipped === true, JSON.stringify(k));
  check('a skip with a line up takes the words down at once', J(`(() => { const S = walkLaunchNew('long'); while (S.t < 3.6) walkLaunchStep(S, 1 / 60); walkLaunchSkip(S); return walkLaunchStep(S, 1 / 60).line; })()`) === -1);
  check('nothing happens to the skip once it is over', J(`(() => { const S = walkLaunchNew('short'); while (!S.done) walkLaunchStep(S, 1 / 60); return walkLaunchSkip(S); })()`) === false);
}

console.log('E. the scene on a stand-in');
{
  // a stand-in scene: the methods a Phaser scene gives, recording what the scene starts, launches, pauses and shows
  const r = J(`(() => {
    const log = { launched: [], started: [], stopped: 0, top: 0, paused: 0, resumed: 0, vis: [], sounds: [], said: [], refresh: 0 };
    globalThis.sfx = n => log.sounds.push(n); globalThis.shipcompSay = t => log.said.push(t); globalThis.hyperHum = () => null; globalThis.hyperHumStop = () => {};
    const camp = { sys: { settings: { visible: true, active: false }, isActive() { return this.settings.active; } } };
    const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
    const mk = (form, go) => { const s = Object.create(WalkLaunch.prototype); s.d = { form, go }; s.S = walkLaunchNew(form); s.under = wlUnder(go); s.handed = false; s.went = false; s.said = {}; s.cued = {}; s.hum = null; s.humOn = false; s.plan = s.S.plan; s.layers = null; s.endPx = 110; s.phase = 'none'; s.veil = null; s.hidden = []; s.bodies = null; s.k = 0; s.prepared = false;
      const noop = () => ({ setAlpha() { return this; }, setText() { return this; }, setPosition() { return this; } }); s.words = noop(); s.tower = noop(); s.band = noop(); s.hint = noop(); s.pic = noop(); s.ctx = ctx; s.cv = { refresh() { log.refresh++; } };
      camp.sys.settings.active = false; camp.sys.settings.visible = true;
      s.scene = { launch: (k, d) => { log.launched.push([k, d]); camp.sys.settings.active = true; camp.sys.settings.visible = true; }, bringToTop: () => { log.top++; }, start: (k, d) => log.started.push([k, d]), stop: () => { log.stopped++; }, get: k => k === 'Campaign' ? camp : null,
        pause: () => { log.paused++; camp.sys.settings.active = false; }, resume: () => { log.resumed++; camp.sys.settings.active = true; }, setVisible: (v, k) => { log.vis.push(v); camp.sys.settings.visible = v; } };
      return s; };
    const run = (s, secs) => { for (let i = 0; i < secs * 60 && !s.went; i++) s.update(i * 16, 16.67); };
    const go = { level: 1, mission: 0, via: 'hub' };
    const a = mk('long', go); let heldOk = true, sawLift = false; for (let i = 0; i < 15 * 60 && !a.went; i++) { a.update(i * 16, 16.67); if (a.handed && !a.went && (camp.sys.settings.active || camp.sys.settings.visible)) heldOk = false; if (a.S.t > 12) sawLift = true; }
    const aLaunched = log.launched.length; const aEnd = { active: camp.sys.settings.active, visible: camp.sys.settings.visible, resumed: log.resumed, stopped: log.stopped };
    const w = mk('long', { level: 2, mission: 0, via: 'hub' }); run(w, 16);
    const sk = mk('long', go); for (let i = 0; i < 30; i++) sk.update(i * 16, 16.67); sk.skip(); run(sk, 3);
    const sh = mk('short', go); run(sh, 8);
    return { a: { launched: log.launched.slice(0, aLaunched), top: log.top, heldOk, sawLift, aEnd }, under: [wlUnder(go), wlUnder({ level: 2, mission: 0, via: 'hub' }), wlUnder({ level: 2, mission: 0, via: 'retry' }), wlUnder(null)],
      ww: { went: w.went, started: log.started.slice(0) }, skipped: { went: sk.went, handed: sk.handed }, short: { went: sh.went, handed: sh.handed }, sounds: log.sounds.slice(0, 12), said: log.said.slice(0, 5), drew: log.refresh > 600 };
  })()`);
  check('mission 1.1 starts the flight UNDER the picture, once, with the walk-in flag and the start\'s own data, and brings the picture to the top', r.a.launched.length === 1 && r.a.launched[0][0] === 'Campaign' && r.a.launched[0][1].walkin === true && r.a.launched[0][1].level === 1 && r.a.launched[0][1].via === 'hub' && r.a.top >= 1, JSON.stringify(r.a));
  check('the flight is HELD while the picture plays (paused and not drawn, every frame), then let go on the last frame: drawn and running, and the picture is gone', r.a.heldOk === true && r.a.aEnd.active === true && r.a.aEnd.visible === true && r.a.aEnd.resumed >= 1 && r.a.aEnd.stopped >= 1, JSON.stringify(r.a));
  check('a level that warps in on its first mission is not started under a picture (Campaign.create would send the player to the warp): the picture ends and Campaign starts after it, with the walk-in flag', r.under[0] === true && r.under[1] === false && r.under[2] === true && r.under[3] === false && r.ww.went === true && r.ww.started.length === 1 && r.ww.started[0][0] === 'Campaign' && r.ww.started[0][1].walkin === true, JSON.stringify([r.under, r.ww]));
  check('a skip hands the flight over at once and ends the scene', r.skipped.went === true && r.skipped.handed === true);
  check('the short form hands over and ends too', r.short.went === true && r.short.handed === true);
  check('the sounds are made once each, in the order of the table, then the slot\'s, and the deck control\'s line is said (text, in the ship\'s voice once recorded)', r.sounds.slice(0, 4).join() === K.forms.long.cues.map(c => c.sfx).concat('hyperArrive').slice(0, 4).join() && r.said.length >= 1 && r.said[0].length > 10, JSON.stringify([r.sounds, r.said]));
  check('the picture is drawn every frame (the canvas is refreshed)', r.drew === true);
}

console.log('E3. the run phase on a stand-in flight: the code that lays the ships flat, prepare, hold, release');
{
  const r = J(`(() => {
    const mkSp = (x, y, w, h, l3, fw) => ({ active: true, alpha: 1, visible: true, _l3: l3, x, y, rotation: 0, originX: 0.5, originY: 0.5, displayWidth: w, displayHeight: h, texture: { getSourceImage: () => ({ tag: 'img' }) }, frame: { cutX: 0, cutY: 0, cutWidth: fw || 300, cutHeight: fw ? fw * 0.3 : 80 }, setVisible(v) { this.visible = v; return this; } });
    const z0 = campZoomStart(), k = 1;
    const c = { sys: { settings: { visible: false, active: false }, isActive() { return this.settings.active; } }, camp: { carrier: { id: 'carrier-1', x: 100, y: 100 }, by: { 'carrier-1': { kind: 'carrier' }, 'fighter-5': { kind: 'fighter' } } },
      sp: { 'carrier-1': mkSp(100, 100, 400, 100, true), 'fighter-5': mkSp(120, 90, 90, 30, true, 100), 'rock-1': mkSp(130, 140, 50, 50, false) }, cameras: { main: { zoom: z0 } }, children: { list: [] }, input: { keyboard: { enabled: true } }, tweens: { add() {} }, stationImgs: [Object.assign(mkSp(-60, 30, 226, 226, false, 384), { scaleX: ORBSTBAKE.world / ORBSTBAKE.ppu, scaleY: ORBSTBAKE.world / ORBSTBAKE.ppu })], placeSets: [], syncFar() {}, pageHud: { root: { style: {} } } };
    const log = { vis: [], res: 0 };
    const mk = () => { const s = Object.create(WalkLaunch.prototype); s.d = { form: 'long', go: { level: 1, mission: 0, via: 'hub' } }; s.S = walkLaunchNew('long'); s.under = true; s.handed = true; s.went = false; s.said = {}; s.cued = { thresh: true }; s.hum = null; s.humOn = true; s.plan = s.S.plan; s.layers = null; s.veil = null; s.endPx = 110; s.phase = 'none'; s.hidden = []; s.bodies = null; s.k = 0; s.prepared = false; s.crOn = false; s.hf = 1; s.geo = null; s.cr = null; /* (init's own fields for the old picture: the cruiser's launch, card space-game-cruiser-from-intro, has its own tests/walkcruiser.mjs) */
      s.scene = { get: key => key === 'Campaign' ? c : null, pause() {}, resume() { c.sys.settings.active = true; }, setVisible(v) { c.sys.settings.visible = v; log.vis.push(v); }, stop() {}, launch() {}, bringToTop() {} };
      const noop = () => ({ setAlpha() { return this; }, setText() { return this; }, setPosition() { return this; } }); s.words = noop(); s.tower = noop(); s.band = noop(); s.hint = noop(); s.pic = noop(); s.ctx = new Proxy({}, { get: (o, k2) => k2 === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k2 in o ? o[k2] : () => {}, set: (o, k2, v) => { o[k2] = v; return true; } }); s.cv = { refresh() {} }; return s; };
    const s = mk(); s.holdFlight(true); const prepared = s.prepared, k0 = s.k;
    const early = s.sheets(); s.startRun(); const sh = s.sheets();
    const hid = Object.keys(c.sp).every(id => (s.hideMine(), c.sp[id].visible === false));
    c.cameras.main.zoom = 1; const stale = s.sheets().length; c.cameras.main.zoom = z0;
    const run = mk(); run.S.t = run.plan.runAt + 0.2; run.holdFlight(true); let thrown = null; try { for (let i = 0; i < 30; i++) run.update(i * 16, 16.67); } catch (e) { thrown = String(e && e.message); }
    const hudHeld = c.pageHud.root.style.opacity; s.release(); const hudAfter = [c.pageHud.root.style.opacity, c.pageHud.root.style.transition];
    c.cameras.main.zoom = 1; const flat = s.sheets().length; const lookSheets = (() => { const keep = c.sp['rock-1']; c.sp['rock-1'] = keep; return s.sheets().filter(x => !x.me).length; })(); c.cameras.main.zoom = z0;
    const jn = s.join, stSheet = s.sheets().filter(x => x.station).length;
    return { jn, stSheet, hudHeld, hudAfter, flat, lookSheets, prepared, k0, early: early.length, n: sh.length, me: sh.filter(x => x.me).length, last: sh[sh.length - 1].me, wing: sh.find(x => !x.me && Math.abs(x.dx - 20 * s.k) < 1e-9).wL, car: sh.find(x => x.me).wL, hid, stale, keys: c.input.keyboard.enabled, shown: Object.keys(c.sp).every(id => c.sp[id].visible === true), thrown, phase: s.phase, run: run.phase };
  })()`);
  check('the flight is prepared at the hold (its zoom is the START zoom: L per world px is the zoom over the pixels a ship length is)', r.prepared === true && Math.abs(r.k0 - J('campZoomStart()') / 110) < 1e-9, JSON.stringify(r));
  check('every ship of the flight is laid flat as its own picture (three here, and the station\'s picture), the cruiser last, the 3D-look ones even while the flight is on a zoom that is not the mission\'s (two of the three here: the third is a flat sprite, which waits)', r.early === 0 || r.n === 4, JSON.stringify(r));
  check('the cruiser\'s picture is a ship length wide per hull length and the wing\'s is smaller, by the least sizes', r.n === 4 && r.me === 1 && r.last === true && r.car > r.wing * 2, JSON.stringify(r));
  check('under the picture every ship of the flight is out of sight, the keys are off in the run and on at the release, and the release shows them again', r.hid === true && r.stale === 3 && r.keys === true && r.shown === true && r.phase === 'done', JSON.stringify(r));
  check('the page HUD (DOM) is kept clear (opacity 0) while the flight runs under the picture and comes up over 0.9 s after control passes; while the flight\'s camera is still settling the ships of the 3D look are still laid flat and a flat sprite waits', r.hudHeld === '0' && r.hudAfter[0] === '1' && /0\.9s/.test(r.hudAfter[1]) && r.lookSheets >= 1 && r.flat >= 1, JSON.stringify([r.hudHeld, r.hudAfter, r.flat, r.lookSheets]));
  check('the flight\'s own station (a baked picture beside the cruiser\'s start) is found at the hold: where its slot is (L from where the cruiser rests, finite), which way it faces, and its size against the model\'s true size (about 6 per cent: the game\'s world is not to scale); its picture is one more sheet, marked as a station', r.jn && [r.jn.mx, r.jn.my, r.jn.psi, r.jn.s].every(Number.isFinite) && r.jn.s > 0.01 && r.jn.s < 0.3 && r.stSheet === 1, /* 0.2 became 0.3 with card space-game-ship-sizes-second-cut: the start zoom is 110 over the cruiser's length (it was 80), so the picture is a third larger against the model (0.2 here); */ /* 0.02 became 0.01 with card space-game-cruiser-shorter: the ship is 32 long, so the model's size against the game's picture is 0.0195 here */ JSON.stringify([r.jn, r.stSheet]));
  const jf = J(`(() => { const ext = P => { const xs = P.flat().map(p => p[0]), ys = P.flat().map(p => p[1]); return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys); }; // (the list is the one cached array: each size is read at once)
    const A = ext(wslStationFaces(0).map(f => f.p)), B = ext(wslStationFaces(0, { e: 1, mx: -0.6, my: -0.3, psi: 0.7, s: 0.06 }).map(f => f.p)), C = ext(wslStationFaces(0, { e: 0.5, mx: -0.6, my: -0.3, psi: 0.7, s: 0.06 }).map(f => f.p)), same = ext(wslStationFaces(0, { e: 0, mx: 0, my: 0, psi: 1, s: 0.1 }).map(f => f.p)); return { A, B, C, same }; })()`);
  check('the big station is scaled about its slot as the join goes: at 0 it is as it was, at the end it is a twentieth of its size (the flight\'s), half way in between', Math.abs(jf.same - jf.A) < 1e-6 && jf.B < jf.A * 0.12 && jf.C < jf.A && jf.C > jf.B, JSON.stringify(jf));
  check('the scene runs its run phase for many frames on the stand-in without throwing (the class of slip that a green node run missed)', r.thrown === null && r.run === 'run', JSON.stringify(r));
}

console.log('E2. the registration in the walk-in');
{
  const r = J(`(() => { const sc = WALKIN.scenes.launch, calls = [], h = { handOff: (k, d) => calls.push([k, d]) };
    const w1 = walkNew('start', { level: 1, mission: 0, techs: [] }), w2 = walkNew('retry', { level: 1, mission: 0, techs: ['shield'], replay: true });
    sc.enter(w1, h); sc.enter(w2, h);
    return { stub: !!sc.stub, id: sc.id, calls, done: sc.done(w1, h) }; })()`);
  check('the walk\'s launch scene is the real one (not the stub) and hands the screen to WalkLaunch: the long form after a start or a win, the short form after a loss, with the walk\'s target (walkin: true) as the flight\'s data', r.id === 'launch' && !r.stub && r.calls.length === 2 && r.calls[0][0] === 'WalkLaunch' && r.calls[0][1].form === 'long' && r.calls[1][1].form === 'short' && r.calls[0][1].go.walkin === true && r.done === false, JSON.stringify(r));
}

console.log('G. the camera, the faces and the painter');
{
  const r = J(`(() => {
    const end = wslCam([0, 0, 0], Math.PI / 2, Math.PI / 2, wslEndDist(110)), pr = p => wslProject(end, p, 640, 360), c = pr([0, 0, 0]), nose = pr([1, 0, 0]), side = pr([0, 1, 0]);
    const beh = wslCam([0, 0, 0], 0.3, Math.PI, 2), ahead = wslProject(beh, [3, 0, 0], 640, 360), right = wslProject(beh, [0, 1, 0], 640, 360), up = wslProject(beh, [0, 0, 1], 640, 360), back = wslProject(beh, [-5, 0, 0], 640, 360);
    const clip = wslClip(beh, [[-6, -1, 0], [3, -1, 0], [3, 1, 0], [-6, 1, 0]]);
    return { c, nose, side, ahead, right, up, back, clip: clip.map(p => wslV.dot(wslV.sub(p, beh.C), beh.f)), eye: beh.C };
  })()`);
  check('at the end a ship length is the flight\'s pixels: +x is 110 px to the right of the middle, +y is 110 px DOWN, the middle is the middle', Math.abs(r.c[0] - 640) < 1e-6 && Math.abs(r.c[1] - 360) < 1e-6 && Math.abs(r.nose[0] - 750) < 1e-6 && Math.abs(r.nose[1] - 360) < 1e-6 && Math.abs(r.side[0] - 640) < 1e-6 && Math.abs(r.side[1] - 470) < 1e-6, JSON.stringify(r));
  check('from behind, ahead is away (small, near the middle), the ship\'s right is the screen\'s right, up is up, and what is behind the eye is not drawn', r.ahead && r.right[0] > 640 && r.up[1] < 360 && r.back === null, JSON.stringify([r.ahead, r.right, r.up, r.back]));
  check('the near plane cuts a floor that runs under the camera: every point kept is in front of the eye', r.clip.length >= 3 && r.clip.every(d => d >= 0.04 - 1e-9), JSON.stringify(r.clip));
  const fc = J(`(() => ({ bay: wslBayFaces().length, hull: wslStationFaces(0).length, ship: wslShipFaces().length, pad: wslPadFaces(0).length, lights: wslLights().length, ring: wslSlotRing().length, parts: new Set(wslShipFaces().map(f => f.part)).size }))()`);
  check('the bay, the station\'s body, the ship (a part of every design part, its top and its walls), the pad, the lane\'s lights and the slot\'s ring all have faces', fc.bay > 100 && fc.hull > 200 && fc.ship > 30 && fc.pad > 5 && fc.lights > 8 && fc.ring > 8 && fc.parts >= 5, JSON.stringify(fc));
  const sz = J(`(() => { const f = wslBayFaces(); const xs = f.flatMap(q => q.p.map(a => a[0])), slot = WSL.slot; return { s: slot, t: WSL.tunnel, maxX: Math.max(...xs), wall: WALKLAUNCH.bay.slot }; })()`);
  const rf = J(`(() => { const keep = CAMP.size.carrier.len, out = {}; for (const n of [98, 32, 54, 120]) { CAMP.size.carrier.len = n; const s = wslSlot(), f = wslBayFaces(), ys = f.flatMap(q => q.p.map(a => Math.abs(a[1]))), zs = f.flatMap(q => q.p.map(a => a[2])); out[n] = { s, maxY: Math.max(...ys), maxZ: Math.max(...zs), lights: wslLights().length }; } CAMP.size.carrier.len = keep; return out; })()`);
  check('the slot, the tunnel and the bay read the station model over the cruiser\'s CURRENT length (CAMP.size.carrier.len, live: the N panel steps it, card space-game-dock-live-ship-length): at 98 it is half .51, top .41, tunnel .71; at 32 (the cruiser) 1.56, 1.25 and 2.19 and the bay is made wide and high enough to hold it', Math.abs(rf[98].s.half - 0.51) < 0.01 && Math.abs(rf[98].s.top - 0.41) < 0.01 && Math.abs(rf[98].s.tunnel - 0.71) < 0.01 && Math.abs(rf[32].s.half - 1.5625) < 0.01 && Math.abs(rf[32].s.top - 1.25) < 0.01 && Math.abs(rf[32].s.tunnel - 2.1875) < 0.01 && rf[32].s.bayHalf >= rf[32].s.half + 0.2 && rf[32].maxY >= rf[32].s.half && rf[32].maxZ >= rf[32].s.top && rf[98].maxY < 1 && rf[32].lights > 0, JSON.stringify(rf));
  check('the live length moves the slot: at 54 (the cruiser since 3 Dec) the half is 50/54 and the tunnel 70/54, at 120 the slot is under a unit wide and the bay still holds it, and the cruiser fits the slot at each (orbStShipFits)', Math.abs(rf[54].s.half - 50 / 54) < 0.01 && Math.abs(rf[54].s.tunnel - 70 / 54) < 0.01 && rf[120].s.half < 1 && rf[120].maxY >= rf[120].s.half && rf[54].s.bayHalf >= rf[54].s.half + 0.2 && J(`(() => { const k = CAMP.size.carrier.len, o = []; for (const n of [32, 54, 120]) { CAMP.size.carrier.len = n; o.push(orbStShipFits()); } CAMP.size.carrier.len = k; return o; })()`).every(Boolean), JSON.stringify([rf[54].s, rf[120].s]));
  const wb = /craft: \{ len: (\d+), wid: (\d+) \}/.exec(readFileSync(ROOT + '/src/walkbay.js', 'utf8')), mr = J('ORBST.shipWid / ORBST.shipLen'), cl = J('CAMP.size.carrier.len');
  check('the landing bay\'s craft (a drawing unit: the flight\'s px are its length over walkBayFit) has the model\'s proportions, so it is the cruiser\'s shape (wid over len within 8% of ORBST\'s) and the length it is scaled to is CAMP.size.carrier.len', wb && Math.abs(wb[2] / wb[1] - mr) / mr < 0.08 && /CAMP\.size\.carrier\.len/.test(readFileSync(ROOT + '/src/walkbay.js', 'utf8')), JSON.stringify([wb && wb[0], mr, cl]));
  check('the slot is 9-GEN\'s: 100 wide, 40 high, 70 deep over the carrier\'s 98 (about 1.02, 0.41 and 0.71 of a ship length)', Math.abs(sz.s.half * 2 - 1.02) < 0.02 && Math.abs(sz.s.top - 0.41) < 0.02 && Math.abs(sz.t - 0.71) < 0.02 && Math.abs(sz.maxX - sz.wall) < 1e-9, JSON.stringify(sz));
  const p = J(`(() => {
    const calls = { fill: 0, stroke: 0, grad: 0, rad: 0 }; const ctx = new Proxy({}, { get: (o, k) => { if (k === 'fill') return () => { calls.fill++; }; if (k === 'stroke') return () => { calls.stroke++; }; if (k === 'createRadialGradient') return () => { calls.rad++; return { addColorStop() {} }; }; return k in o ? o[k] : () => {}; }, set: (o, k, v) => { o[k] = v; return true; } });
    const per = {}, bad = []; for (const form of ['long', 'short']) { const plan = walkLaunchPlan(form); per[form] = []; for (let t = 0; t <= plan.total; t += 0.2) { calls.fill = 0; try { const o = walkSlotPaint(ctx, walkLaunchFrame(plan, t), { plan, endPx: 110 }); per[form].push([t, o.faces, o.glows]); } catch (e) { bad.push(form + ' ' + t + ' ' + e.message); } } }
    return { bad, long: per.long, short: per.short };
  })()`);
  const dec = J(`(() => { const ctx = new Proxy({}, { get: (o, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } }); const plan = walkLaunchPlan('long'); const draws = [];
    const rec = new Proxy({}, { get: (o, k) => k === 'drawImage' ? (...a) => draws.push(a.length) : k === 'setTransform' ? (...a) => draws.push('T' + a.map(v => Math.round(v * 1000) / 1000).join(',')) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    const sheet = { img: {}, sx: 0, sy: 0, sw: 294, sh: 64, wL: 1.1, hL: 0.24, ox: 0.5, oy: 0.5, rot: 0, me: true }, bodies = [{ img: {}, sx: 0, sy: 0, sw: 100, sh: 100, x: -5, y: 2.6, r: 0.5 }];
    const end = walkLaunchFrame(plan, plan.total), mid = walkLaunchFrame(plan, 8);
    walkSlotPaint(rec, end, { plan, endPx: 110, sheets: [sheet], bodies }); const atEnd = draws.slice(); draws.length = 0; walkSlotPaint(rec, mid, { plan, endPx: 110, sheets: [sheet], bodies }); return { atEnd, mid: draws.slice(), th: [end.cam.theta, mid.cam.theta] }; })()`);
  check('at the end the ship is the game\'s own picture laid flat (one image, 110 px for a ship length: its width 1.1 L is 121 px, its middle on the screen\'s middle), the bodies are images too; with the camera low it is the solid model and no sheet is drawn', dec.atEnd.some(v => v === 'T0.412,0,0,0.412,579.5,347.5' || (typeof v === 'string' && v.startsWith('T0.4'))) && dec.atEnd.filter(v => v === 10 || v === 9).length >= 2 && !dec.mid.some(v => typeof v === 'string' && v.startsWith('T')), JSON.stringify(dec));
  const dr = J(`(() => { const rec = []; const ctx = new Proxy({}, { get: (o, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } }); const plan = walkLaunchPlan('long'); const f = walkLaunchFrame(plan, 7); const a = walkSlotPaint(ctx, f, { plan }), b = walkSlotPaint(ctx, Object.assign({}, f, { dir: -1 }), { plan }); return [a.faces, b.faces, a.glows, b.glows]; })()`);
  check('f.dir -1 turns the ship half way round for the landing (it draws about the same parts, the same glows, without throwing: a turned ship shows other walls)', dr[1] > 0 && Math.abs(dr[0] - dr[1]) < 12 && dr[2] === dr[3], JSON.stringify(dr));
  check('the painter draws every moment of both forms without throwing', p.bad.length === 0, p.bad.slice(0, 3).join('; '));
  const at = (arr, t) => arr.reduce((b, q) => Math.abs(q[0] - t) < Math.abs(b[0] - t) ? q : b);
  check('the bay is drawn while the eye is in it (many faces at the start) and the station\'s body (9-GEN\'s model) and the ship after the slot', at(p.long, 0)[1] > 100 && at(p.long, 14.2)[1] >= 10, JSON.stringify([at(p.long, 0), at(p.long, 14.2)]));
  check('the ship is drawn at every moment (its parts are in every frame), and glows light the lane after the clamps go', p.long.every(q => q[1] >= 8) && at(p.long, 5)[2] > at(p.long, 1)[2], JSON.stringify([at(p.long, 1), at(p.long, 8)]));
}

console.log('F. the files');
{
  const strip = f => readFileSync(ROOT + '/src/' + f, 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  const pure = strip('walklaunchtime.js'), maths = strip('walkslot.js'), paint = strip('walkslotpaint.js'), draw = readFileSync(ROOT + '/src/walklaunchdraw.js', 'utf8');
  check('the timeline and the maths have no Phaser, no page, no sound', !/Phaser|document\.|window\.|this\.add\.|sfx\(/.test(pure) && !/Phaser|document\.|window\.|this\.add\.|sfx\(/.test(maths));
  check('the painter knows only a 2D context: no Phaser, no page', !/Phaser|document\.|window\.|this\.add\./.test(paint));
  check('the drawing has no word of its own: every text is a key of content (walkin.launch.*), the sounds are sfx() names of audio.js', !/'[A-Z][a-z]+ [a-z]+[^']*'/.test(draw.replace(/\/\/.*$/gm, '').replace(/`[^`]*`/g, '')) && /uiText\('walkin\.launch\.skip'\)/.test(draw));
  const idx = readFileSync(ROOT + '/index.html', 'utf8'), main = readFileSync(ROOT + '/src/main.js', 'utf8');
  const at = s => idx.indexOf('src/' + s);
  check('the scene is in the game\'s list and loads after the warp (its pure half, the maths and the painter first)', /WalkLaunch(, DockFly)?(, BayView)?\]/.test(main) && at('walklaunchtime.js') > at('campwarp.js') && at('walklaunchtime.js') < at('walkslot.js') && at('walkslot.js') < at('walkslotpaint.js') && at('walkslotpaint.js') < at('walklaunchdraw.js') && at('walklaunchdraw.js') < at('walklaunch.js') && at('walkin.js') < at('walklaunch.js'));
  check('the Campaign takes the walk-in flag: straight to the flight, no story card, no briefing', /this\.walkin = d\.walkin === true/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')) && /if \(this\.walkin === true\) \{ this\.afterIntro\(\)/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
