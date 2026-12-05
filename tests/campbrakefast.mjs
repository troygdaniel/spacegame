// smoke: the brake is twice as fast (0.75 s from full speed) and a fighter taken soon after it launched settles to a stop in about a second (plain Node, no Chrome)
// Card space-game-brake-faster-launch-stop (Troy, 5 Dec 2026: "make the braking work faster ... dont drift but come to a stop after launching from the cruiser").
//   A  the numbers: brakeTime 0.75, the settle window and keep
//   B  a launched fighter he takes at once settles to zero in about a second; thrust, DOWN or A/D end the settle; a fighter long out keeps its glide; the AI's fighters are untouched
//   C  after the settle his own thrust drifts on as before (the endless drift)
// Run: node tests/campbrakefast.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the numbers');
check('CAMP.slide.brakeTime is 0.75 (it was 1.5) and the Brake strength row still scales it', J('CAMP.slide.brakeTime') === 0.75 && J("CAMP_TUNE.rows.some(r => r.id === 'brakestrength')") === true);
check('the settle: within 10 s of the launch, keeps 0.02 of the speed a second', J('[CAMP.cockpit.settleWithin, CAMP.cockpit.settleKeep]').join() === '10000,0.02');

console.log('B. the launched fighter he takes');
// a launched fighter: campLaunch from the cruiser (moving), taken at once; `age` ms later the take; inp: his keys; secs: seconds flown
const fly = (secs, inp, age, setup) => J(`(() => { CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); C.carrier.vx = 150; C.carrier.vy = 0; C.carrier.rot = 0; const u = campLaunch(C, 'fighter'); ${setup || ''} C.t += ${age} * 1000; campCockpitTake(C, u.id); u.rot = 0; const v0 = Math.hypot(u.vx, u.vy); Object.assign(C.cockpit.input, ${JSON.stringify(inp)}); const out = []; for (let i = 0; i < ${secs} * 60; i++) { campCockpitStep(C, 1 / 60); if (i % 30 === 29) out.push(+Math.hypot(u.vx, u.vy).toFixed(1)); } return { v0, out, v: Math.hypot(u.vx, u.vy), settle: C.cockpit.settle }; })()`);
const a = fly(2, {}, 0);
check('launched off the moving cruiser it has her speed plus the push (about 290 px/s) when he takes it', a.v0 > 250, a.v0);
check('with no thrust it is at a stop within about a second (under 5 px/s after 1.5 s, zero after 2 s)', a.out[2] < 5 && a.v === 0 && a.settle === false, JSON.stringify(a));
const t = fly(2, { thrust: 1 }, 0);
check('his thrust ends the settle at once: he flies away (the speed climbs, it does not fall to zero)', t.v > 290 && t.settle === false, JSON.stringify(t));
const old = fly(2, {}, 12);
check('a fighter that has been out 12 s (past the window) keeps its glide: no settle', old.v > 250 && old.settle === false, JSON.stringify(old));
const dn = fly(1, { brake: true, reverse: true }, 0);
check('DOWN ends the settle and brakes with the jets (stopped in under a second)', dn.v === 0, JSON.stringify(dn));
const off = J(`(() => { CAMP.cockpit.settleWithin = 0; CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); C.carrier.vx = 150; C.carrier.rot = 0; const u = campLaunch(C, 'fighter'); campCockpitTake(C, u.id); u.rot = 0; for (let i = 0; i < 120; i++) campCockpitStep(C, 1 / 60); const v = Math.hypot(u.vx, u.vy); CAMP.cockpit.settleWithin = 10000; return v; })()`);
check('the window 0 is off: the old glide (still over 200 px/s after 2 s)', off > 200, off);
const ai = J(`(() => { const C = campNew(1, [], { seed: 1 }); C.carrier.vx = 150; C.carrier.rot = 0; const u = campLaunch(C, 'fighter'); const v0 = Math.hypot(u.vx, u.vy); return { v0, settle: C.cockpit && C.cockpit.settle }; })()`);
check('a launched fighter nobody takes carries no settle (autopilot fighters unchanged)', ai.v0 > 250 && !ai.settle, JSON.stringify(ai));

console.log('C. after the settle his own thrust drifts on');
const dr = J(`(() => { CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); C.carrier.vx = 150; C.carrier.rot = 0; const u = campLaunch(C, 'fighter'); campCockpitTake(C, u.id); u.rot = 0; for (let i = 0; i < 120; i++) campCockpitStep(C, 1 / 60); C.cockpit.input.thrust = 1; for (let i = 0; i < 60; i++) campCockpitStep(C, 1 / 60); C.cockpit.input.thrust = 0; const v1 = Math.hypot(u.vx, u.vy); for (let i = 0; i < 300; i++) campCockpitStep(C, 1 / 60); return { v1, v2: Math.hypot(u.vx, u.vy) }; })()`);
check('thrust for a second builds speed, and five seconds without thrust loses only about 5 percent (0.99 a second)', dr.v1 > 300 && dr.v2 > dr.v1 * 0.9, JSON.stringify(dr));

console.log(failed ? `\nCAMPBRAKEFAST FAIL (${failed})` : '\nCAMPBRAKEFAST PASS');
process.exit(failed ? 1 : 0);
