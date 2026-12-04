// smoke: A and D slide sideways, the back arrow brakes then backs up, the two N rows turn them off (cruiser and the fighter he flies; plain Node)
// Card space-game-strafe-and-reverse (src/campstrafe.js; Troy, 4 Dec 2026, via ORCH). Plain Node on the real sim; how it feels and looks is not seen here.
// Run: node tests/campstrafe.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the table and the pure step');
check('the table is CAMP.slide (not CAMP.strafe, the wing\'s strafing runs): side 0.6, back 0.6, backTop 0.6', J('[CAMP.slide.side, CAMP.slide.back, CAMP.slide.backTop]').join() === '0.6,0.6,0.6' && J("typeof CAMP.strafe === 'object' && CAMP.strafe.side === undefined"));
const step = (u, inp, acc, dt) => J(`(() => { const u = ${JSON.stringify(u)}; const r = campStrafeStep(u, ${JSON.stringify(inp)}, ${acc}, ${dt}); return { u: { vx: u.vx, vy: u.vy }, r }; })()`);
let r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('D (1) pushes to the ship\'s right at 60 percent of the thrust: nose along +x, right is +y, 204 px/s in a second; no back', near(r.u.vx, 0) && near(r.u.vy, 204) && r.r.back === false, JSON.stringify(r));
r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: -1 }, 340, 1);
check('A (-1) pushes the other way', near(r.u.vy, -204) && near(r.u.vx, 0), JSON.stringify(r));
r = step({ rot: Math.PI / 2, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('turned to face +y, D\'s right is -x', near(r.u.vx, -204) && near(r.u.vy, 0, 1e-9), JSON.stringify(r));
r = step({ rot: 0, vx: 100, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('the back arrow while the ship moves forward (100 px/s) only brakes: no push, back false (the caller uses the brake drag)', r.u.vx === 100 && r.r.back === false, JSON.stringify(r));
r = step({ rot: 0, vx: 5, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('under 12 px/s forward it is stopped: held, it backs up at 60 percent (204 px/s in a second) and says back', near(r.u.vx, 5 - 204) && r.r.back === true, JSON.stringify(r));
r = step({ rot: 0, vx: -50, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('already backing up it keeps pushing back', r.u.vx < -50 && r.r.back === true);
r = step({ rot: 0, vx: 5, vy: 0 }, { brake: true }, 340, 1);
check('a brake that is not the player\'s key (the autopilot stopping at its goal sets brake, not reverse) never backs up', r.u.vx === 5 && r.r.back === false, JSON.stringify(r));
r = step({ rot: 0, vx: 0, vy: 0 }, { brake: true, reverse: true, thrust: 1 }, 340, 1);
check('Up and Down together is the old brake: no backing up against the engine', r.u.vx === 0 && r.r.back === false);
check('the reverse top is 60 percent of the ship\'s own, only while backing up', J('[campStrafeTop(210, true), campStrafeTop(210, false)]').join() === '126,210');
check('the keys\' sign: left -1, right 1, both 0', J('[campStrafeSign(true, false), campStrafeSign(false, true), campStrafeSign(true, true), campStrafeSign(false, false)]').join() === '-1,1,0,0');

console.log('B. the N rows turn them off');
g.run('CAMP.slide.side = 0');
r = step({ rot: 0, vx: 0, vy: 0 }, { strafe: 1 }, 340, 1);
check('Strafe thrust 0: A and D do nothing', r.u.vy === 0 && r.u.vx === 0);
g.run('CAMP.slide.side = 0.6; CAMP.slide.back = 0');
r = step({ rot: 0, vx: 0, vy: 0 }, { brake: true, reverse: true }, 340, 1);
check('Reverse thrust 0: the back arrow only brakes (no backing up)', r.u.vx === 0 && r.r.back === false);
g.run('CAMP.slide.back = 0.6');
check('both rows are on the N panel, in the flown fighter\'s group, with their words', J("['strafeside', 'reversethrust'].every(id => CAMP_TUNE.rows.some(r => r.id === id && r.group === 'cockpit' && r.root === 'CAMP' && r.when === 'now'))") && J("uiText('camp.ui.tune.row.strafeside')") === 'Strafe thrust' && J("uiText('camp.ui.tune.row.reversethrust')") === 'Reverse thrust');

console.log('C. the cruiser');
const cru = (inp, secs, edit) => J(`(() => { ${edit || ''} const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 0; c.vy = 0; Object.assign(C.input, ${JSON.stringify(inp)}); const x0 = c.x, y0 = c.y; for (let i = 0; i < ${secs * 60}; i++) campCarrier(C, 1 / 60); return { vx: c.vx, vy: c.vy, dx: c.x - x0, dy: c.y - y0, rot: c.rot }; })()`);
let c1 = cru({ strafe: 1, thrust: 0 }, 1);
check('the cruiser: D for a second slides it right (+y) with no turn and no forward motion', c1.vy > 100 && Math.abs(c1.vx) < 1e-6 && c1.rot === 0 && c1.dy > 40, JSON.stringify(c1));
const fwd = cru({ thrust: 1 }, 1);
check('and the slide\'s push is under the forward one (60 percent of the thrust, the same drag): slower than the same second of Up', c1.vy < fwd.vx && c1.vy > fwd.vx * 0.4, JSON.stringify([c1.vy, fwd.vx]));
const back = cru({ brake: true, reverse: true }, 3);
check('the cruiser: the back arrow held from rest backs it up (-x), no further than 60 percent of its top speed', back.vx < -30 && Math.abs(back.vx) <= 0.6 * 210 + 1e-6, JSON.stringify(back));
const brk = J(`(() => { const C = campNew(1, [], { seed: 1 }); const c = C.carrier; c.rot = 0; c.vx = 200; c.vy = 0; C.input.brake = true; C.input.reverse = true; const out = []; for (let i = 0; i < 240; i++) { campCarrier(C, 1 / 60); if (i % 30 === 29) out.push(+c.vx.toFixed(1)); } return out; })()`);
check('moving forward at 200 with the back arrow held: it brakes down through zero and then goes backwards (the speed list crosses from + to -)', brk[0] > 0 && brk[brk.length - 1] < 0 && brk.every((v, i) => i === 0 || v <= brk[i - 1] + 1e-6), brk.join());
const off = cru({ strafe: 1 }, 1, 'CAMP.slide.side = 0;'); g.run('CAMP.slide.side = 0.6');
check('Strafe thrust 0 on the cruiser: no slide', off.vy === 0, JSON.stringify(off));

console.log('D. the fighter he flies, and the AI');
const cp = J(`(() => { const C = campNew(1, [], { seed: 1 }); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); if (!u) return null; u.rot = 0; u.vx = 0; u.vy = 0; C.cockpit = { id: u.id, input: { strafe: 1, turn: 0, thrust: 0, brake: false, boost: false, fire: false }, boost: { en: 100, th: 0, flare: 0, fx: 0, on: false, locked: false, until: 0 }, vmax: CAMP.cockpit.speed, tw: 0, nextShot: 0 }; for (let i = 0; i < 60; i++) { C.t += 1 / 60; campCockpitStep(C, 1 / 60); } return { vy: u.vy, vx: u.vx, rot: u.rot }; })()`);
check('the fighter he flies: D slides it right with no turn', !!cp && (cp.vy > 100 && Math.abs(cp.vx) < 1e-6 && cp.rot === 0), JSON.stringify(cp));
const jets = J(`(() => { const F = campFxNew(); const n = campFxEmitPuffs(F, { x: 0, y: 0, rot: 0, vx: 0, vy: 0, hp: 10, maxHp: 10 }, { strafe: 1 }, 100, 1000, 16, 1, 1, true, false); const m = campFxNew(); const none = campFxEmitPuffs(m, { x: 0, y: 0, rot: 0, vx: 0, vy: 0, hp: 10, maxHp: 10 }, { strafe: 0 }, 100, 1000, 16, 1, 1, true, false); return { n, none, p: F.puffs.map(p => [Math.sign(p.y), Math.sign(p.vy), Math.sign(p.x)]) }; })()`);
check('sliding right fires two jets on the LEFT side (nose and tail) blowing left; no slide, no jets', jets.n === 2 && jets.none === 0 && jets.p.every(p => p[0] === -1 && p[1] === -1) && jets.p[0][2] !== jets.p[1][2], JSON.stringify(jets));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
check('the AI\'s fighters never call it: only campCarrier and campCockpitStep do', ['src/campdogfight.js', 'src/campflight.js', 'src/camppirates.js', 'src/campconvoy.js'].every(f => !/campStrafeStep/.test(src(f))) && /campStrafeStep/.test(src('src/campaign.js')) && /campStrafeStep/.test(src('src/campcockpit.js')));
check('the scene reads A and D as held keys (not captured), takes them off in a list, the map or the strip\'s box, and with the autopilot flying they and the back arrow do nothing', /removeCapture\('A,D'\)/.test(src('src/campaignscene.js')) && /inp\.strafe = typing/.test(src('src/campaignscene.js')) && !/k\.A, k\.D\]\.some/.test(src('src/campaignscene.js')) && /inp\.reverse = !!inp\.brake/.test(src('src/campaignscene.js')));
check('the page loads the file, and the H page names the keys', src('index.html').includes('src/campstrafe.js') && /t: 'Thrust, brake, turn; A D slide'/.test(src('src/data_controls.js')));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
