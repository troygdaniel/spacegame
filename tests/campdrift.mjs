// smoke: the endless drift: a ship that is not thrusting keeps gliding (CAMP.drift), thrust cannot build past the top speed, the brake and the AI still stop (plain Node, no Chrome)
// Card space-game-endless-drift (Troy, 4 Dec 2026: "i want the drift to be nearly infinite like space"; the brake is DOWN, card space-game-down-arrow-brake). Plain Node on the real sim.
//   A  the table and its two N rows (Drift drag, Top speed)
//   B  the cruiser and the fighter he flies glide with no thrust; the drag-brake and DOWN stop them; the top speed caps thrust and the Top speed row moves it
//   C  the AI: campMove keeps its speed with no push, campSeek and campStation still arrive and stop, a dogfighter drifts, the guards' own brakes hold
//   D  the autopilot lets go AT its place and the ship settles to a stop (the park), a pilot's thrust takes it back
// Run: node tests/campdrift.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the table and the rows');
check('CAMP.drift: loss 0.01 a second (almost nothing), top 1 (today\'s top speeds)', J('[CAMP.drift.loss, CAMP.drift.top]').join() === '0.01,1', J('CAMP.drift'));
check('campDriftKeep(1) keeps 99 percent of the speed a second, campDriftTop() is 1', Math.abs(J('campDriftKeep(1)') - 0.99) < 1e-9 && J('campDriftTop()') === 1);
check('a loss of 0.45 is the old drag (0.55 kept a second): the rows can give it back', (g.run('CAMP.drift.loss = 0.45'), Math.abs(J('campDriftKeep(1)') - 0.55) < 1e-9));
g.run('CAMP.drift.loss = 0.01');
check('the rows are on the N panel (the fighter\'s group), with words', J("['driftdrag', 'topspeed'].every(id => CAMP_TUNE.rows.some(r => r.id === id && r.group === 'cockpit' && r.root === 'CAMP' && uiText('camp.ui.tune.row.' + id).indexOf('camp.ui.tune.row.') !== 0))") === true);
check('Drift drag runs 0 to 0.6, Top speed 0.5 to 2x', J("CAMP_TUNE.rows.find(r => r.id === 'driftdrag').max") === 0.6 && J("CAMP_TUNE.rows.find(r => r.id === 'topspeed').min") === 0.5 && J("CAMP_TUNE.rows.find(r => r.id === 'topspeed').max") === 2);

console.log('B. the cruiser and the fighter he flies');
const cru = (secs, inp, edit) => J(`(() => { ${edit || ''} const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 180; c.vy = 0; Object.assign(C.input, ${JSON.stringify(inp)}); for (let i = 0; i < ${secs * 60}; i++) campCarrier(C, 1 / 60); return Math.hypot(c.vx, c.vy); })()`);
const glide = cru(10, {});
check('the cruiser at 180 px/s with no thrust: after ten seconds it still has 160 or more (0.99 a second is 163; it was 2 px/s after ten with the old drag)', glide > 160 && glide < 170, glide);
check('and a minute later still more than half (the half-life is about a minute)', cru(60, {}) > 90);
check('the old drag set back (loss 0.45) takes it to nothing in ten seconds', cru(10, {}, 'CAMP.drift.loss = 0.45;') < 2);
g.run('CAMP.drift.loss = 0.01');
check('the autopilot\'s brake (inp.brake) is the drag brake as before: 180 to under 10 in three seconds', cru(3, { brake: true }) < 10);
check('DOWN (brake + reverse) stops it dead in a second and a half and holds', cru(2, { brake: true, reverse: true }) === 0);
const topPlain = cru(20, { thrust: 1 }, 'const C0 = null;');
check('thrust for twenty seconds builds up to the top speed and not past it: 210 (today\'s)', topPlain > 209 && topPlain < 211, topPlain);
const top15 = cru(20, { thrust: 1 }, 'CAMP.drift.top = 1.5;'); g.run('CAMP.drift.top = 1');
check('the Top speed row 1.5 lets it reach 315', top15 > 313 && top15 < 317, top15);
const fly = (secs, inp, edit) => J(`(() => { ${edit || ''} CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); campStep(C, 2); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.rot = 0; u.vx = 300; u.vy = 0; Object.assign(C.cockpit.input, ${JSON.stringify(inp)}); for (let i = 0; i < ${secs * 60}; i++) campStep(C, 1 / 60); return Math.hypot(u.vx, u.vy); })()`);
const fg = fly(5, {});
check('the fighter he flies, 300 px/s, no thrust: still 280 or more after five seconds', fg > 280 && fg < 300, fg);
check('with the brake held (the autopilot-style brake) it sheds the speed as before', fly(3, { brake: true }) < 10);
const ft = fly(20, { thrust: 1 });
check('thrust for twenty seconds holds the fighter to its 480', ft > 478 && ft < 482, ft);

console.log('C. the AI');
check('campMove with no push keeps the speed: a skiff at 300 px/s has 291 or more after three seconds', J(`(() => { const u = { x: 0, y: 0, vx: 300, vy: 0, rot: 0, accel: 500, vmax: 430, turn: 3 }; for (let i = 0; i < 90; i++) campMove(u, 0, 0, 1 / 30, 0); return Math.hypot(u.vx, u.vy); })()`) > 291);
check('campMove holds a ship to its vmax times the Top speed row', J(`(() => { const u = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, accel: 500, vmax: 430, turn: 3 }; for (let i = 0; i < 300; i++) campMove(u, 0, 0, 1 / 30, 1); return Math.hypot(u.vx, u.vy); })()`) < 431);
const seek = J(`(() => { const u = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, accel: 500, vmax: 430, turn: 3 }; let top = 0; for (let i = 0; i < 30 * 30; i++) { campSeek(u, 1500, 400, 1 / 30); top = Math.max(top, Math.hypot(u.vx, u.vy)); } return { d: Math.hypot(u.x - 1500, u.y - 400), v: Math.hypot(u.vx, u.vy), top }; })()`);
check('campSeek still flies to a point and STOPS there (the ship pushes against its own speed): under 40 px and 20 px/s after thirty seconds', seek.d < 40 && seek.v < 20 && seek.top <= 431, JSON.stringify(seek));
const stn = J(`(() => { const u = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, accel: 500, vmax: 430, turn: 3 }, p = { x: 800, y: 0, vx: 60, vy: 0 }; for (let i = 0; i < 30 * 40; i++) { p.x += p.vx / 30; campStation(u, p, 1 / 30); } return { d: Math.hypot(u.x - p.x, u.y - p.y), dv: Math.hypot(u.vx - p.vx, u.vy - p.vy) }; })()`);
check('campStation still takes the place\'s velocity and holds beside it: under 40 px and 20 px/s off after forty seconds', stn.d < 40 && stn.dv < 20, JSON.stringify(stn));
check('a dogfighter keeps its speed with no push (campDogMove, thrust 0): 100 px/s is still 97 after three seconds', J(`(() => { const u = { x: 0, y: 0, vx: 100, vy: 0, rot: 0, accel: 400, vmax: 480, turn: 3 }; for (let i = 0; i < 90; i++) campDogMove(C0 = null, u, { ang: 0, face: 0, thrust: 0, snap: false }, 1 / 30); return Math.hypot(u.vx, u.vy); })()`.replace('C0 = null', 'null')) > 97);

console.log('D. the autopilot lets go at its place and the ship settles');
const park = J(`(() => { const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.vx = 60; c.vy = 0; C.nav = { on: true, kind: 'place', id: 'place:test', name: 'x' }; campNavClear(C, 'arrived'); const p0 = c.park; for (let i = 0; i < 30 * 5; i++) campCarrier(C, 1 / 30); return { p0, v: Math.hypot(c.vx, c.vy), park: c.park }; })()`);
check('"arrived" sets the park: with no thrust the jets settle the cruiser to nothing in a few seconds', park.p0 === true && park.v === 0 && park.park === false, JSON.stringify(park));
const keyOff = J(`(() => { const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.vx = 60; c.vy = 0; C.nav = { on: true, kind: 'place', id: 'place:test', name: 'x' }; campNavClear(C, 'key'); const p0 = !!c.park; for (let i = 0; i < 30 * 5; i++) campCarrier(C, 1 / 30); return { p0, v: Math.hypot(c.vx, c.vy) }; })()`);
check('a trip ended by a key (or X) is not parked: the ship keeps drifting', keyOff.p0 === false && keyOff.v > 55, JSON.stringify(keyOff));
const thr = J(`(() => { const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 60; c.vy = 0; c.park = true; C.input.thrust = 1; campCarrier(C, 1 / 30); return { park: c.park, vx: c.vx }; })()`);
check('a pilot\'s thrust takes the park off: the ship is his again', thr.park === false && thr.vx > 60, JSON.stringify(thr));

console.log(failed ? `\nCAMPDRIFT FAIL (${failed})` : '\nCAMPDRIFT PASS');
process.exit(failed ? 1 : 0);
