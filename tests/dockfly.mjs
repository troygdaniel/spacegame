// smoke: the mid-mission dock and undock scenes: the fly-in and fly-out timelines, the switch, the instant fallback and the scene's hand-offs (plain Node, no Chrome)
// Card space-game-dock-undock-short-scenes (Troy, 2 Dec 2026). src/dockfly.js: three seconds through the slot when the carrier docks at an outpost and when it undocks; the world is held under it; skippable; one switch (CAMP.flags.dockfly);
// anything not as the scene needs it falls through to the instant dock.
// Run: node tests/dockfly.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the fly-out (the launch\'s own form, 3 s)');
const o0 = J(`(() => { const p = walkLaunchPlan('dockout'); const a = walkLaunchFrame(p, 0), z = walkLaunchFrame(p, p.total); return { total: p.total, slotAt: p.slotAt, x0: a.x, x1: z.x, z1: z.z, th: z.cam.theta, ph: z.cam.phi, e: z.cam.e, rev: [a.reveal, z.reveal], join: [a.join, z.join], v1: z.speed, done: z.done }; })()`);
check('it is three seconds, starts just inside the slot and ends at rest on the flight\'s frame (the ship at 0, level, the camera straight above and at its end distance)', o0.total === 3 && o0.x0 < -8 && o0.x0 > -10 && Math.abs(o0.x1) < 1e-6 && o0.z1 === 0 && Math.abs(o0.th - Math.PI / 2) < 1e-9 && Math.abs(o0.ph - Math.PI / 2) < 1e-9 && o0.e === 1 && o0.v1 === 0 && o0.done, JSON.stringify(o0));
check('the ship is in the slot early (under a second) and the flight shows through only at the end (reveal 0 then 1); the big station is joined by the last frame', o0.slotAt > 0.3 && o0.slotAt < 1.2 && o0.rev[0] === 0 && o0.rev[1] === 1 && o0.join[0] === 0 && o0.join[1] === 1, JSON.stringify(o0));
check('the other forms are as they were: an unknown name still gives the long one', J(`[walkLaunchPlan('long').form, walkLaunchPlan('short').form, walkLaunchPlan('x').form, walkLaunchPlan('dockout').form].join()`) === 'long,short,long,dockout');

console.log('B. the fly-in');
const i = J(`(() => { const a = dockFlyInFrame(0), z = dockFlyInFrame(DOCKFLY.total), m = dockFlyInFrame(1.5); let dec = 0; for (let t = 0; t < 3; t += 0.01) if (dockFlyInFrame(t).cam.theta < WALKLAUNCH.decalTheta) { dec = t; break; } return { a: { x: a.x, z: a.z, th: a.cam.theta, join: a.join, rev: a.reveal, turn: a.turn, dir: a.dir }, z: { x: z.x, fade: z.fade, done: z.done, speed: z.speed }, m: { x: m.x, th: m.cam.theta, join: m.join }, dec, turnEnd: DOCKFLY.turn[1], slotAt: dockFlyInPlan().slotAt, wall: WALKLAUNCH.bay.slot }; })()`);
check('it starts as the flight\'s own top-down frame (the ship at 0 on its plane, the camera straight above, the station still the flight\'s picture, the flight showing through) with the nose first dir', i.a.x === 0 && i.a.z === 0 && Math.abs(i.a.th - Math.PI / 2) < 1e-9 && i.a.join === 1 && i.a.rev === 1 && i.a.turn === 0 && i.a.dir === -1, JSON.stringify(i.a));
check('the camera is low behind it and the big station stands alone by the middle; the ship goes through the slot before the end and stops inside the tunnel (its nose short of the far wall) as the picture fades to black', i.m.th < 0.5 && i.m.join === 0 && i.z.x < i.wall && i.z.x > i.wall - 3 && i.slotAt < 3 && i.z.fade === 1 && i.z.done && i.z.speed < 0.05, JSON.stringify(i));
check('the cruiser has finished turning before the picture stops drawing the flight\'s sheets (the model, facing the station, takes over without a jump)', i.turnEnd < i.dec, JSON.stringify([i.turnEnd, i.dec]));
check('it never leaves the frame: every moment of both gives finite numbers', J(`(() => { const bad = []; const p = walkLaunchPlan('dockout'); for (let t = 0; t <= 3; t += 0.05) { for (const f of [dockFlyInFrame(t), walkLaunchFrame(p, t)]) { const v = [f.x, f.z, f.thrust, f.cam.theta, f.cam.phi, f.cam.dist0, f.cam.e, ...f.cam.T, f.join, f.reveal]; if (v.some(q => !isFinite(q))) bad.push(t); } } return bad; })()`).length === 0);

console.log('C. the switch, the start and the fall-through');
const sc = `(() => { const calls = []; const c = { sys: {}, scene: { launch: (k, d) => { calls.push([k, d.kind]); }, pause() {}, resume() {} }, stationImgs: [{}] }; return c; })()`;
check('on by default (one switch, CAMP.flags.dockfly); with it off nothing starts', J(`(() => { const c = ${sc}; const on = dockFlyStart(c, 'in', () => {}, { x: 0, y: 0 }); const was = CAMP.flags.dockfly; CAMP.flags.dockfly = false; const off = dockFlyStart(c, 'in', () => {}, { x: 0, y: 0 }); CAMP.flags.dockfly = was; return [on, off, was]; })()`).join() === 'true,false,true');
check('no 3D station in the flight, or a scene that cannot launch, starts nothing: the caller docks at once', J(`(() => { const a = dockFlyStart({ sys: {}, scene: { launch() {} }, stationImgs: [] }, 'in', () => {}), b = dockFlyStart({ sys: {}, scene: {}, stationImgs: [{}] }, 'out', () => {}), c = dockFlyStart(null, 'in', () => {}), d = dockFlyStart({ sys: {}, scene: { launch() { throw new Error('x'); } }, stationImgs: [{}] }, 'in', () => {}); return [a, b, c, d]; })()`).join() === 'false,false,false,false');
check('a scene that starts launches DockFly with the kind it was given', J(`(() => { const calls = []; const c = { sys: {}, scene: { launch: (k, d) => calls.push([k, d.kind]) }, stationImgs: [{}] }; dockFlyStart(c, 'in', () => {}); dockFlyStart(c, 'out', () => {}); return calls; })()`).map(x => x.join(':')).join() === 'DockFly:in,DockFly:out');
const d1 = J(`(() => { const s = Object.create(DockFly.prototype); const log = []; s.d = { done: () => log.push('done'), kind: 'in' }; s.scene = { get: () => null, stop: () => log.push('stop') }; s.hidden = []; s.went = false; s.abort(new Error('no flight')); s.abort(); return { log, err: !!s.error, went: s.went }; })()`);
check('a scene that cannot be made gives up: it stops and runs the caller\'s done once, so the dock happens the old way', d1.log.join() === 'stop,done' && d1.err && d1.went, JSON.stringify(d1));
const d2 = J(`(() => { const s = Object.create(DockFly.prototype); const log = []; s.d = { done: () => log.push('done'), kind: 'in' }; s.scene = { get: () => null, stop: () => log.push('stop') }; s.hidden = []; s.went = false; s.kind = 'in'; s.skipped = false; s.skip(); s.finish(); s.finish(); return log; })()`);
check('a skip ends the scene at once (once) and goes on to the next thing', d2.join() === 'stop,done', JSON.stringify(d2));
const sceneSrc = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
check('the Campaign docks through it and falls back to the room at once: the room opens on done or straight away; the undock resumes the flight on done or straight away; the supply ship has no scene', /dockFlyStart\(this, 'in', open, at\)\)\) open\(\)/.test(sceneSrc) && /dockFlyStart\(this, 'out', back\)\)\) back\(\)/.test(sceneSrc) && /o\.kind !== 'tender'/.test(sceneSrc));
check('the switch is a row of the tuning panel with its words in content, the scene is in the game\'s list and the page loads the file after the launch\'s drawing', /id: 'dockfly', kind: 'flag'/.test(readFileSync(ROOT + '/src/camptune.js', 'utf8')) && readFileSync(ROOT + '/src/main.js', 'utf8').includes('DockFly') && /walklaunchdraw\.js[^]*dockfly\.js/.test(readFileSync(ROOT + '/index.html', 'utf8')) && /camp\.ui\.tune\.row\.dockfly/.test(readFileSync(ROOT + '/content/text/camptune.md', 'utf8')));
const src = readFileSync(ROOT + '/src/dockfly.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('no word of its own: its only text is the launch\'s skip hint, a key of content', !/uiText\('(?!walkin\.launch\.skip)/.test(src) && !/toast\(/.test(src));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
