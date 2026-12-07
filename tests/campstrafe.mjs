// smoke: A and D slide sideways, the back arrow BRAKES the drift to zero and holds (never reverses), the N rows turn them off (cruiser and the fighter he flies; plain Node)
// Card space-game-strafe-and-reverse (src/campstrafe.js; Troy, 4 Dec 2026, via ORCH); the reverse was taken out by card space-game-down-arrow-brake ("DOWN is the brake only"), which added the brake. Plain Node on the real sim; how it feels and looks is not seen here.
// Run: node tests/campstrafe.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the table and the pure step');
check('the table is CAMP.slide (not CAMP.strafe, the wing\'s strafing runs): side 0.6, brake 1, brakeTime 0.75 (Troy 5 Dec: twice as fast), no reverse numbers', J('[CAMP.slide.side, CAMP.slide.brake, CAMP.slide.brakeTime]').join() === '0.6,1,0.75' && J('CAMP.slide.back === undefined && CAMP.slide.backTop === undefined && CAMP.slide.fwdMin === undefined') && J("typeof CAMP.strafe === 'object' && CAMP.strafe.side === undefined"));
const step = (u, inp, acc, dt, top = 210) => J(`(() => { const u = ${JSON.stringify(u)}; const r = campStrafeStep(u, ${JSON.stringify(inp)}, ${acc}, ${dt}, ${top}); return { u: { vx: u.vx, vy: u.vy }, r }; })()`);
let r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('D (1) pushes to the ship\'s right at 60 percent of the thrust: nose along +x, right is +y, 204 px/s in a second; no back', near(r.u.vx, 0) && near(r.u.vy, 204) && r.r.stop === false, JSON.stringify(r));
r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: -1 }, 340, 1);
check('A (-1) pushes the other way', near(r.u.vy, -204) && near(r.u.vx, 0), JSON.stringify(r));
r = step({ rot: Math.PI / 2, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('turned to face +y, D\'s right is -x', near(r.u.vx, -204) && near(r.u.vy, 0, 1e-9), JSON.stringify(r));
r = step({ rot: 0, vx: 100, vy: 0 }, { brake: true, reverse: true }, 340, 0.1);
check('DOWN (the key\'s brake) while drifting forward at 100: the jets take 280 px/s (210 over 0.75 s) a second off it: 0.1 s is 28, so 72', near(r.u.vx, 72, 1e-6) && r.u.vy === 0 && r.r.stop === true, JSON.stringify(r));
r = step({ rot: 0, vx: 0, vy: 80 }, { brake: true, reverse: true }, 340, 0.1);
check('a drift SIDEWAYS (the ship\'s right, +y) is braked the same: 80 down to 52', near(r.u.vy, 52, 1e-6) && r.u.vx === 0 && r.r.stop === true, JSON.stringify(r));
r = step({ rot: 0, vx: -30, vy: 40 }, { brake: true, reverse: true }, 340, 0.1);
check('a drift on a slant (-30, 40: 50 px/s) is braked along itself: the direction stays the same, 28 px/s less', near(Math.hypot(r.u.vx, r.u.vy), 22, 1e-6) && near(r.u.vx / r.u.vy, -0.75, 1e-9), JSON.stringify(r));
r = step({ rot: 0, vx: 5, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('it stops AT ZERO and holds: 5 px/s with a second of brake is 0, never a push into reverse', r.u.vx === 0 && r.u.vy === 0 && r.r.stop === true, JSON.stringify(r));
r = step({ rot: 0, vx: 0, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('held from rest it stays at rest: no backing up (Troy: he spins around instead)', r.u.vx === 0 && r.u.vy === 0, JSON.stringify(r));
r = step({ rot: 0, vx: 5, vy: 0 }, { brake: true }, 340, 1);
check('a brake that is not the player\'s key (the autopilot stopping at its goal sets brake, not reverse) is the drag brake as before: no jets (stop false)', r.u.vx === 5 && r.r.stop === false, JSON.stringify(r));
r = step({ rot: 0, vx: 100, vy: 0 }, { brake: true, reverse: true, thrust: 1 }, 340, 0.1);
check('Up and Down together is the old drag brake: no jets against the engine', r.u.vx === 100 && r.r.stop === false);
check('a full-speed stop takes 0.75 s: 210 px/s, 45 steps of 1/60 s, is zero (and not before 0.7 s)', J(`(() => { const u = { rot: 0, vx: 210, vy: 0 }; let n = 0; while (u.vx > 0 && n < 1000) { campStrafeStep(u, { brake: true, reverse: true }, 340, 1 / 60, 210); n++; } return n; })()`) >= 44 && J(`(() => { const u = { rot: 0, vx: 210, vy: 0 }; let n = 0; while (u.vx > 0 && n < 1000) { campStrafeStep(u, { brake: true, reverse: true }, 340, 1 / 60, 210); n++; } return n; })()`) <= 46);
check('Brake strength 2 stops in half the time; 0 is no jets (the drag brake)', (() => { g.run('CAMP.slide.brake = 2'); const n = J(`(() => { const u = { rot: 0, vx: 210, vy: 0 }; let n = 0; while (u.vx > 0 && n < 1000) { campStrafeStep(u, { brake: true, reverse: true }, 340, 1 / 60, 210); n++; } return n; })()`); g.run('CAMP.slide.brake = 0'); const z = step({ rot: 0, vx: 100, vy: 0 }, { brake: true, reverse: true }, 340, 0.1); g.run('CAMP.slide.brake = 1'); return n >= 22 && n <= 24 && z.u.vx === 100 && z.r.stop === false; })());
check('the keys\' sign: left -1, right 1, both 0', J('[campStrafeSign(true, false), campStrafeSign(false, true), campStrafeSign(true, true), campStrafeSign(false, false)]').join() === '-1,1,0,0');

console.log('B. the N rows turn them off');
g.run('CAMP.slide.side = 0');
r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('Strafe thrust 0: A and D do nothing', r.u.vy === 0 && r.u.vx === 0);
g.run('CAMP.slide.side = 0.6');
check('the rows are on the N panel, in the flown fighter\'s group, with their words: Strafe thrust and Brake strength; the Reverse thrust row is gone', J("['strafeside', 'brakestrength'].every(id => CAMP_TUNE.rows.some(r => r.id === id && r.group === 'cockpit' && r.root === 'CAMP' && r.when === 'now'))") && J("uiText('camp.ui.tune.row.strafeside')") === 'Strafe thrust' && J("uiText('camp.ui.tune.row.brakestrength')") === 'Brake strength' && J("!CAMP_TUNE.rows.some(r => r.id === 'reversethrust')"));

console.log('C. the cruiser');
const cru = (inp, secs, edit) => J(`(() => { ${edit || ''} const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 0; c.vy = 0; Object.assign(C.input, ${JSON.stringify(inp)}); const x0 = c.x, y0 = c.y; for (let i = 0; i < ${secs * 60}; i++) campCarrier(C, 1 / 60); return { vx: c.vx, vy: c.vy, dx: c.x - x0, dy: c.y - y0, rot: c.rot }; })()`);
let c1 = cru({ strafe: 1, thrust: 0 }, 1);
check('the cruiser: D for a second slides it right (+y) with no turn and no forward motion', c1.vy > 100 && Math.abs(c1.vx) < 1e-6 && c1.rot === 0 && c1.dy > 40, JSON.stringify(c1));
const fwd = cru({ thrust: 1 }, 1);
check('and the slide\'s push is under the forward one (60 percent of the thrust, the same drag): slower than the same second of Up', c1.vy < fwd.vx && c1.vy > fwd.vx * 0.4, JSON.stringify([c1.vy, fwd.vx]));
const bk = J(`(() => { const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 120; c.vy = 90; C.input.brake = true; C.input.reverse = true; const out = []; for (let i = 0; i < 150; i++) { campCarrier(C, 1 / 60); if (i % 30 === 29) out.push(+Math.hypot(c.vx, c.vy).toFixed(1)); } return { out, vx: c.vx, vy: c.vy }; })()`);
check('the cruiser drifting at 150 px/s on a slant with DOWN held: the speed falls steadily to zero in about 0.75 s and HOLDS there (no push into reverse, vx and vy exactly 0)', bk.out[0] > 0 && bk.out.every((v, i) => i === 0 || v <= bk.out[i - 1] + 1e-6) && bk.vx === 0 && bk.vy === 0 && bk.out[bk.out.length - 1] === 0, JSON.stringify(bk));
const off = cru({ strafe: 1 }, 1, 'CAMP.slide.side = 0;'); g.run('CAMP.slide.side = 0.6');
check('Strafe thrust 0 on the cruiser: no slide', off.vy === 0, JSON.stringify(off));

console.log('D. the fighter he flies, and the AI');
const cp = J(`(() => { const C = campNew(1, [], { seed: 1 }); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); if (!u) return null; u.rot = 0; u.vx = 0; u.vy = 0; C.cockpit = { id: u.id, input: { strafe: 1, turn: 0, thrust: 0, brake: false, boost: false, fire: false }, boost: { en: 100, th: 0, flare: 0, fx: 0, on: false, locked: false, until: 0 }, vmax: CAMP.cockpit.speed, tw: 0, nextShot: 0 }; for (let i = 0; i < 60; i++) { C.t += 1 / 60; campCockpitStep(C, 1 / 60); } return { vy: u.vy, vx: u.vx, rot: u.rot }; })()`);
const fb = J(`(() => { const C = campNew(1, [], { seed: 1 }); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); if (!u) return null; u.rot = 0; u.vx = 0; u.vy = 300; C.cockpit = { id: u.id, input: { strafe: 0, turn: 0, thrust: 0, brake: true, reverse: true, boost: false, fire: false }, boost: { en: 100, th: 0, fx: 0, on: false, until: 0, flare: 0, locked: false }, vmax: CAMP.cockpit.speed, aim: null }; const out = []; for (let i = 0; i < 120; i++) { campCockpitStep(C, 1 / 60); if (i % 15 === 14) out.push(+Math.hypot(u.vx, u.vy).toFixed(1)); } return { out, vx: u.vx, vy: u.vy }; })()`);
check('the fighter he flies, drifting SIDEWAYS at 300 px/s with DOWN held: it falls to zero in about half a second (480 px/s over 0.75 s) and holds, no reverse', !!fb && fb.vx === 0 && fb.vy === 0 && fb.out[0] < 300 && fb.out[0] > 0 && fb.out[2] === 0, JSON.stringify(fb));
const bj = J(`(() => { const F = campFxNew(); campFxEmitPuffs(F, { x: 0, y: 0, rot: 0, vx: 0, vy: 200, hp: 10, maxHp: 10 }, { brake: true }, 100, 1000, 16, 1, 1, true, false); return F.puffs.map(p => [Math.sign(p.vx), Math.sign(p.vy), Math.round(p.y)]); })()`);
check('braking a SIDEWAYS drift (+y at 200): the jets are on the side the drift comes toward, at +y, and blow with the drift\'s own direction (against it relative to the ship): two puffs, both at y > 0', bj.length === 2 && bj.every(p => p[2] > 0 && p[1] > 0), JSON.stringify(bj));
check('the fighter he flies: D slides it right with no turn', !!cp && (cp.vy > 100 && Math.abs(cp.vx) < 1e-6 && cp.rot === 0), JSON.stringify(cp));
const jets = J(`(() => { const F = campFxNew(); const n = campFxEmitPuffs(F, { x: 0, y: 0, rot: 0, vx: 0, vy: 0, hp: 10, maxHp: 10 }, { strafe: 1 }, 100, 1000, 16, 1, 1, true, false); const m = campFxNew(); const none = campFxEmitPuffs(m, { x: 0, y: 0, rot: 0, vx: 0, vy: 0, hp: 10, maxHp: 10 }, { strafe: 0 }, 100, 1000, 16, 1, 1, true, false); return { n, none, p: F.puffs.map(p => [Math.sign(p.y), Math.sign(p.vy), Math.sign(p.x)]) }; })()`);
check('sliding right fires two jets on the LEFT side (nose and tail) blowing left; no slide, no jets', jets.n === 2 && jets.none === 0 && jets.p.every(p => p[0] === -1 && p[1] === -1) && jets.p[0][2] !== jets.p[1][2], JSON.stringify(jets));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
check('the AI\'s fighters never call it: only campCarrier and campCockpitStep do', ['src/campdogfight.js', 'src/campflight.js', 'src/camppirates.js', 'src/campconvoy.js'].every(f => !/campStrafeStep/.test(src(f))) && /campStrafeStep/.test(src('src/campaign.js')) && /campStrafeStep/.test(src('src/campcockpit.js')));
check('the scene reads A and D as held keys (not captured), takes them off in a list, the map or the strip\'s box, and with the autopilot flying they and the back arrow do nothing', /removeCapture\('A,D(,Z)?'\)/.test(src('src/campaignscene.js')) && /inp\.strafe = typing/.test(src('src/campaignscene.js')) && !/k\.A, k\.D\]\.some/.test(src('src/campaignscene.js')) && /inp\.reverse = !!inp\.brake/.test(src('src/campaignscene.js')));
check('the page loads the file, and the H page names the keys', src('index.html').includes('src/campstrafe.js') && /t: 'Thrust, Down stops, turn; A D slide'/.test(src('src/data_controls.js')));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
