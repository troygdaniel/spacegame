// smoke: the launch scene seen from above (top-down): its timeline, the skip, that it ends at rest (the flight starts at rest), the words and sounds, and the scene drawn on a stand-in (plain Node, no Chrome, nothing waits)
// Card space-game-walkin-launch (src/walklaunch.js the timeline, src/walklaunchdraw.js the scene; Troy, 1 Dec 2026: "i love how elite dangerous docks ships and undocks.. doesnt need to be as long, but love the effects").
//   A  the table: the long form is about 12 s, the short about 5 s; every time inside it, in order; the words and the sounds exist
//   B  the timeline: the canopy comes down, the lights run down the lane, the clamps let go, the craft gathers speed and slows to REST by the end (the flight starts at rest), the mouth goes by, the lines come and go
//   C  the distance is exact (a long frame cannot move the mouth): a closed form equal to summing the speed in small steps
//   D  the clock and the skip: it ends by itself, a skip fades it off in the skip time, once, never in the grace, never when over
//   E  the hand-over: no cut: the flight is started UNDER the picture before the picture fades, once, with the walk-in flag; a warp level starts it after; the picture is gone at the end
//   E2 the walk-in's registration: the spine's launch scene is this one (src/walklaunch.js): it hands the screen to WalkLaunch with the long or short form and the walk's target
//   G  the top-down bay (src/walkbay.js): the craft is 52 px at the flight's zoom, on the middle line; the glide ends beyond the mouth
//   F  the files: the pure half has no Phaser; no new words outside content; the sounds are the game's own
// Run: node tests/walklaunch.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const K = J('WALKLAUNCH');

console.log('A. the table');
for (const form of ['long', 'short']) {
  const F = K.forms[form], inside = x => x >= 0 && x <= F.total;
  check(`${form}: the form is ${form === 'long' ? 'about 12' : 'about 5'} seconds`, form === 'long' ? F.total >= 10 && F.total <= 14 : F.total >= 4 && F.total <= 6, F.total);
  const order = [F.canopy ? F.canopy[0] : 0, F.canopy ? F.canopy[1] : 0, F.wake[0], F.wake[1], F.clamp, F.glide.up[0], F.glide.up[1], F.glide.down[0], F.glide.down[1]];
  check(`${form}: the canopy, the lights, the clamps, the gathering and the slowing come in this order and end inside the scene`, order.every((x, i) => i === 0 || x >= order[i - 1]) && order.every(inside) && F.glide.down[1] === F.total, JSON.stringify(order));
  check(`${form}: the mouth goes by while the craft is at speed, the flight starts under the picture BEFORE the fade, and the fade ends with the scene`, F.mouthAt > F.glide.up[1] - 1 && F.mouthAt < F.glide.down[0] && F.handAt > F.mouthAt && F.handAt < F.fade[0] && F.fade[1] === F.total, JSON.stringify([F.mouthAt, F.handAt, F.fade]));
  check(`${form}: the lines come up in order, each fades out before the next and the last before the end`, F.lines.length >= 1 && F.lines.every((l, i) => l.key.startsWith('walkin.launch.') && l.at >= 0 && l.at + l.hold + K.fadeWords <= (F.lines[i + 1] ? F.lines[i + 1].at : F.total) + 0.001), JSON.stringify(F.lines));
  check(`${form}: the sounds are the game's own (audio.js) and inside the scene, in order`, F.cues.every((c, i) => J(`typeof SFX === 'object' && !!SFX['${c.sfx}']`) && inside(c.at) && (i === 0 || c.at >= F.cues[i - 1].at)), JSON.stringify(F.cues.map(c => c.sfx)));
}
check('the short form has the canopy already down; the long form closes it', K.forms.short.canopy === null && K.forms.long.canopy.length === 2);
check('the words exist: the one line, the short line, the control\'s name and the hint', ['l1', 'short', 'tower', 'skip'].every(k => J(`uiText('walkin.launch.${k}')`).length > 6 && !J(`uiText('walkin.launch.${k}')`).startsWith('walkin.')));

console.log('B. the timeline');
{
  const f = (form, t, s) => J(`walkLaunchFrame(walkLaunchPlan('${form}'), ${t}, ${s == null ? 'null' : s})`);
  const L = K.forms.long;
  check('the canopy is open at the start, closed after its window, and between in between', f('long', 0).canopy === 0 && f('long', L.canopy[1] + 0.1).canopy === 1 && f('long', (L.canopy[0] + L.canopy[1]) / 2).canopy > 0.3 && f('long', (L.canopy[0] + L.canopy[1]) / 2).canopy < 0.7);
  check('the lights: none on at the start, the run is further down the lane later, all on before the clamps let go', f('long', 1).wake === 0 && f('long', 4).wake > 0 && f('long', 4.6).wake > f('long', 4).wake && f('long', L.clamp).wake >= K.lane.count * K.lane.gap);
  check('the clamps hold until their time, then swing clear in half a second; the thud shakes the picture and it settles', f('long', L.clamp - 0.1).clamp === 0 && f('long', L.clamp + 0.6).clamp === 1 && f('long', L.clamp + 0.1).shake > 0.5 && f('long', L.clamp + 0.9).shake === 0);
  check('the craft is still while the clamps hold, gathers speed after, holds the top speed, and is at REST in the last frame (mission 1.1 starts at rest)', f('long', L.clamp).speed === 0 && f('long', L.glide.up[0] + 1.6).speed > 0.3 && f('long', (L.glide.up[1] + L.glide.down[0]) / 2).speed === 1 && f('long', L.total).speed === 0 && f('long', L.total).v === 0);
  check('the distance only grows and the mouth is at the nose when it goes by (the eye is through it after)', J(`(() => { const p = walkLaunchPlan('long'); let last = -1, ok = true; for (let t = 0; t <= p.total; t += 0.05) { const d = walkLaunchDist(p, t); if (d < last - 1e-9) ok = false; last = d; } return ok; })()`) && Math.abs(f('long', L.mouthAt).mouth - (K.bay.near + 0.55)) < 0.01 && f('long', L.mouthAt + 0.5).mouth < K.bay.near && f('long', L.mouthAt - 1).mouth > 2);
  check('the flash of the open dark is at the mouth and nowhere else', f('long', L.mouthAt).flash > 0.4 && f('long', 2).flash === 0 && f('long', 11).flash === 0);
  check('a line is up between its times and none outside', f('long', 3.5).line === 0 && f('long', 3.5).lineAlpha > 0.9 && f('long', 0.5).line === -1 && f('long', 6.8).line === -1 && f('long', 10.2).line === -1);
  check('the bay picture is all there until the fade and gone at the end (the flight shows through)', f('long', 5).fade === 1 && f('long', L.fade[0] - 0.01).fade === 1 && f('long', L.total).fade === 0 && f('long', (L.fade[0] + L.fade[1]) / 2).fade > 0.2 && f('long', (L.fade[0] + L.fade[1]) / 2).fade < 0.8);
  check('the flight is called for from its time (hand) and not before', f('long', L.handAt - 0.1).hand === false && f('long', L.handAt).hand === true);
  const S = K.forms.short;
  check('the short form: the canopy is shut from the first frame, it is over in 5 s, at rest at the end, the clamps go in the first second', f('short', 0).canopy === 1 && f('short', S.total).done === true && f('short', S.total).speed === 0 && f('short', S.clamp + 0.6).clamp === 1);
}

console.log('C. the distance is exact');
{
  const r = J(`(() => { const out = []; for (const form of ['long', 'short']) { const p = walkLaunchPlan(form); let s = 0; const dt = 0.0005; let worst = 0; for (let t = 0; t < p.total; t += dt) { const v = walkLaunchFrame(p, t + dt / 2).v; s += v * dt; if (Math.abs(s - walkLaunchDist(p, t + dt)) > worst) worst = Math.abs(s - walkLaunchDist(p, t + dt)); } out.push(worst); } return out; })()`);
  check('the closed form equals summing the speed in half-millisecond steps (to a hundredth of a unit)', r.every(x => x < 0.01), JSON.stringify(r));
}

console.log('D. the clock and the skip');
{
  const r = J(`(() => { const S = walkLaunchNew('long'); let n = 0, f; while (!S.done && n < 5000) { f = walkLaunchStep(S, 1 / 60); n++; } return { secs: S.t, n, done: S.done }; })()`);
  check('it ends by itself in 12 s', r.done && Math.abs(r.secs - 12) < 0.05, JSON.stringify(r));
  const l = J(`(() => { const S = walkLaunchNew('long'); walkLaunchStep(S, 100); return S.t; })()`);
  check('a long frame is a tenth of a second', Math.abs(l - 0.1) < 1e-9, l);
  const k = J(`(() => { const S = walkLaunchNew('long'); const early = walkLaunchSkip(S); for (let i = 0; i < 60; i++) walkLaunchStep(S, 1 / 60); const a = walkLaunchSkip(S), b = walkLaunchSkip(S); const t0 = S.t; let f; for (let i = 0; i < 120 && !S.done; i++) f = walkLaunchStep(S, 1 / 60); return { early, a, b, took: S.t - t0, done: S.done, hand: f.hand, fade: f.fade }; })()`);
  check('a key in the grace does nothing; after it, once; the picture is off the flight within the skip time and it ends', k.early === false && k.a === true && k.b === false && k.done && k.took <= K.skipFade + 0.1 && k.fade === 0 && k.hand === true, JSON.stringify(k));
  check('a skip with a line up takes the words down at once', J(`(() => { const S = walkLaunchNew('long'); while (S.t < 3.6) walkLaunchStep(S, 1 / 60); walkLaunchSkip(S); return walkLaunchStep(S, 1 / 60).line; })()`) === -1);
  check('nothing happens to the skip once it is over', J(`(() => { const S = walkLaunchNew('short'); while (!S.done) walkLaunchStep(S, 1 / 60); return walkLaunchSkip(S); })()`) === false);
}

console.log('E. the scene on a stand-in');
{
  // a stand-in scene: the methods a Phaser scene gives, recording what the scene starts and launches
  const r = J(`(() => {
    const log = { launched: [], started: [], stopped: 0, top: 0, sounds: [], said: [] };
    globalThis.sfx = n => log.sounds.push(n); globalThis.shipcompSay = t => log.said.push(t); globalThis.hyperHum = () => null; globalThis.hyperHumStop = () => {};
    const mk = (form, go) => { const s = Object.create(WalkLaunch.prototype); s.d = { form, go }; s.S = walkLaunchNew(form); s.under = wlUnder(go); s.handed = false; s.went = false; s.said = {}; s.cued = {}; s.hum = null; s.humOn = false; s.plan = s.S.plan;
      const noop = () => ({ setAlpha() { return this; }, setText() { return this; } }); s.words = noop(); s.tower = noop(); s.band = noop(); s.hint = noop();
      const gfx = { clear() {}, setPosition() {}, fillStyle() {}, fillRect() {}, fillCircle() {}, fillTriangle() {}, lineStyle() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fillPath() {}, strokePath() {}, strokeCircle() {} };
      s.g = gfx; s.stars = [{ x: 1, y: 1, z: 5, w: 1, c: 0xffffff }];
      s.scene = { launch: (k, d) => log.launched.push([k, d]), bringToTop: () => { log.top++; }, start: (k, d) => log.started.push([k, d]), stop: () => { log.stopped++; } };
      return s; };
    const run = (s, secs) => { for (let i = 0; i < secs * 60 && !s.went; i++) s.update(i * 16, 16.67); };
    const go = { level: 1, mission: 0, via: 'hub' };
    const a = mk('long', go); run(a, 13);
    const w = mk('long', { level: 2, mission: 0, via: 'hub' }); run(w, 13);
    const sk = mk('long', go); for (let i = 0; i < 30; i++) sk.update(i * 16, 16.67); sk.skip(); run(sk, 3);
    const sh = mk('short', go); run(sh, 6);
    return { a: { launched: log.launched.slice(0), top: log.top }, under: [wlUnder(go), wlUnder({ level: 2, mission: 0, via: 'hub' }), wlUnder({ level: 2, mission: 0, via: 'retry' }), wlUnder(null)], warpLog: null, rest: null,
      aw: { went: a.went, stopped: log.stopped }, ww: { went: w.went, started: log.started.slice(0) }, skipped: { went: sk.went, handed: sk.handed }, short: { went: sh.went, handed: sh.handed }, sounds: log.sounds.slice(0, 12), said: log.said.slice(0, 5) };
  })()`);
  check('mission 1.1 starts the flight UNDER the picture, once, with the walk-in flag and the start\'s own data, and brings the picture to the top', r.a.launched.length >= 1 && r.a.launched[0][0] === 'Campaign' && r.a.launched[0][1].walkin === true && r.a.launched[0][1].level === 1 && r.a.launched[0][1].via === 'hub' && r.a.top >= 1, JSON.stringify(r.a));
  check('the picture is gone at the end and starts nothing more when the flight is under', r.aw.went === true && r.aw.stopped >= 1, JSON.stringify(r.aw));
  check('a level that warps in on its first mission is not started under a picture (Campaign.create would send the player to the warp): the picture ends and Campaign starts after it, with the walk-in flag', r.under[0] === true && r.under[1] === false && r.under[2] === true && r.under[3] === false && r.ww.started.length === 1 && r.ww.started[0][0] === 'Campaign' && r.ww.started[0][1].walkin === true, JSON.stringify([r.under, r.ww]));
  check('a skip hands the flight over at once and ends the scene', r.skipped.went === true && r.skipped.handed === true);
  check('the short form hands over and ends too', r.short.went === true && r.short.handed === true);
  check('the sounds are made once each, in the order of the table, and the deck control\'s lines are said (text, in the ship\'s voice once recorded)', r.sounds.slice(0, 5).join() === K.forms.long.cues.map(c => c.sfx).join() && r.said.length >= 3 && r.said[0] === 'Red Leader, you are clear to launch.', JSON.stringify([r.sounds, r.said]));
}

console.log('E2. the registration in the walk-in');
{
  const r = J(`(() => { const sc = WALKIN.scenes.launch, calls = [], h = { handOff: (k, d) => calls.push([k, d]) };
    const w1 = walkNew('start', { level: 1, mission: 0, techs: [] }), w2 = walkNew('retry', { level: 1, mission: 0, techs: ['shield'], replay: true });
    sc.enter(w1, h); sc.enter(w2, h);
    return { stub: !!sc.stub, id: sc.id, calls, done: sc.done(w1, h) }; })()`);
  check('the walk\'s launch scene is the real one (not the stub) and hands the screen to WalkLaunch: the long form after a start or a win, the short form after a loss, with the walk\'s target (walkin: true) as the flight\'s data', r.id === 'launch' && !r.stub && r.calls.length === 2 && r.calls[0][0] === 'WalkLaunch' && r.calls[0][1].form === 'long' && r.calls[1][1].form === 'short' && r.calls[0][1].go.walkin === true && r.calls[1][1].go.replay === true && r.calls[1][1].go.techs.join() === 'shield', JSON.stringify(r));
}

console.log('G. the top-down bay: the flight\'s own scale at the end, the craft on the middle, the clamps swing clear, the lights come on from the pad');
{
  const r = J(`(() => {
    const rec = []; const gf = { fillStyle() {}, lineStyle() {}, fillRect(x, y, w, h) { rec.push(['rect', x, y, w, h]); }, fillCircle() {}, fillTriangle() {}, strokeCircle() {}, beginPath() { this.pts = []; }, moveTo(x, y) { this.pts.push([x, y]); }, lineTo(x, y) { this.pts.push([x, y]); }, closePath() {}, fillPath() { rec.push(['poly', this.pts]); } };
    const base = { camX: 400, zoom: 1, cx: 640, cy: 360, mouthX: 200, lit: 0, clamp: 0, beat: 0, alpha: 1, flash: 0, craftX: 400, speed: 0 };
    walkBayCraft(gf, base); const poly = rec.filter(q => q[0] === 'poly')[0][1], xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    const plan = walkLaunchPlan('long'), end = walkLaunchFrame(plan, plan.total), z = (plan.glide.up[0] - 0.4);
    const lane = lit => { rec.length = 0; walkBayDraw(gf, Object.assign({}, base, { camX: 0, craftX: 0, mouthX: 300, lit })); return rec.length; };
    return { len: Math.max(...xs) - Math.min(...xs), mid: (Math.min(...ys) + Math.max(...ys)) / 2, nose: Math.max(...xs), endDist: end.dist * WALKLAUNCH.px, mouthX: walkLaunchDist(plan, plan.mouthAt) * WALKLAUNCH.px, dark: lane(0), lit: lane(500), clampOpen: (() => { rec.length = 0; walkBayDraw(gf, Object.assign({}, base, { camX: 0, craftX: 0, mouthX: 300, clamp: 1 })); return rec.length; })() };
  })()`);
  check('the craft is the flight\'s size (52 px) and on the screen\'s middle line at the flight\'s zoom', Math.abs(r.len - 52) < 1 && r.mid === 360 && r.nose === 640 + 26, JSON.stringify(r));
  const ship = J(`(() => {
    const made = []; const img = () => { const o = { sc: [1, 1], pos: [0, 0], alpha: 1, vis: true, width: 100, originX: 0.5, originY: 0.5, texture: { key: 'camp-carrier' }, setScale(a, b) { this.sc = [a, b === undefined ? a : b]; this.scaleX = this.sc[0]; this.scaleY = this.sc[1]; return this; }, setVisible(v) { this.vis = v; return this; }, setTint() { return this; }, clearTint() { return this; }, setTexture(k) { this.texture = { key: k }; return this; }, setOrigin(a, b) { this.originX = a; this.originY = b; return this; }, setRotation() { return this; }, setPosition(x, y) { this.pos = [x, y]; return this; }, setAlpha(a) { this.alpha = a; return this; }, setDepth() { return this; } }; o.scaleX = 1; o.scaleY = 1; made.push(o); return o; };
    const scene = { add: { image: img }, textures: { exists: () => true, createCanvas: () => null, remove() {} }, time: { now: 0 }, cameras: { main: { zoom: 1 } } };
    const st = { scene, ease: 1, craftX: 100, camX: 100, zoom: walkBayFit(), cx: 640, cy: 360, speed: 0.5, beat: 1000, alpha: 1 };
    const was = CAMP.flags.shiplook; CAMP.flags.shiplook = true; let r; try { r = walkBayShip(scene, st); } finally { CAMP.flags.shiplook = was; } let out = made[1]; made.forEach(o => { o.scene = scene; }); // (a destroyed sprite has no scene: a scene played again makes new ones) // (the new ship look ON asks the sim who is protected: the stand-in must carry a ship list)
    return { ran: !!r, two: made.length === 2, hidden: made[0].vis === false, at: out && out.pos, fit: walkBayFit(), zc: walkBayZc(1), len: walkBayShipLen(walkBayZc(1)) };
  })()`);
  check('the ship is the Campaign\'s own sprite pass (a second, hidden sprite goes through the Campaign\'s functions; the one shown stands on the craft\'s place)', ship.ran && ship.two && ship.hidden && ship.at[0] === 640 && ship.at[1] === 360, JSON.stringify(ship));
  check('the bay is drawn at the carrier\'s own size at the flight\'s start zoom (the fit is its drawn length over 52 px)', Math.abs(ship.fit * 52 - ship.len) < 0.01 && ship.len > 20, JSON.stringify(ship));
  check('the glide ends beyond the mouth by more than the craft is long (the flight starts in open space, the bay behind)', r.endDist - r.mouthX > 100, JSON.stringify(r));
  check('the lane draws the same shapes lit or dark (the lights are circles: no new rectangle)', r.dark === r.lit && r.clampOpen > 0, JSON.stringify(r));
}

console.log('F. the files');
{
  const pure = readFileSync(ROOT + '/src/walklaunchtime.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n'), draw = readFileSync(ROOT + '/src/walklaunchdraw.js', 'utf8');
  check('the pure half has no Phaser, no page, no sound', !/Phaser|document\.|window\.|this\.add\.|sfx\(/.test(pure));
  check('the drawing has no word of its own: every text is a key of content (walkin.launch.*), the sounds are sfx() names of audio.js', !/'[A-Z][a-z]+ [a-z]+[^']*'/.test(draw.replace(/\/\/.*$/gm, '').replace(/`[^`]*`/g, '')) && /uiText\('walkin\.launch\.skip'\)/.test(draw));
  const idx = readFileSync(ROOT + '/index.html', 'utf8'), main = readFileSync(ROOT + '/src/main.js', 'utf8');
  check('the scene is in the game\'s list and loads after the warp (its pure half first)', /WalkLaunch\]/.test(main) && idx.indexOf('src/walklaunchtime.js') > idx.indexOf('src/campwarp.js') && idx.indexOf('src/walklaunchtime.js') < idx.indexOf('src/walklaunchdraw.js') && idx.indexOf('src/walklaunchdraw.js') < idx.indexOf('src/walklaunch.js') && idx.indexOf('src/walkin.js') < idx.indexOf('src/walklaunch.js'));
  check('the Campaign takes the walk-in flag: straight to the flight, no story card, no briefing', /this\.walkin = d\.walkin === true/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')) && /if \(this\.walkin === true\) \{ this\.afterIntro\(\)/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')));
}

check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nWALK LAUNCH FAIL: ${failed} of ${n} checks failed` : `\nWALK LAUNCH PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
