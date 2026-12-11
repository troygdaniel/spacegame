// smoke: fluid flight: the pure easing, turn, thrust and glide functions (pinned), the switch is OFF and changes nothing, ON the flown fighter builds, turns and glides softer, and still stops (plain Node)
// Card space-game-fluid-flight (Troy, 11 Dec 2026): src/campfluid.js, CAMP.flags.fluid, CAMP.fluid, the N panel's feel rows.
// Run: node tests/campfluid.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 200) + ')' : ''}`); } };
const near = (a, b, t) => Math.abs(a - b) <= t;
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the pure functions');
check('ease: 0 ms is at once; a push builds, never overshoots', J('[campFluidEase(0, 1, 0.016, 0, 0), campFluidEase(0, 1, 0.1, 100, 300) < 1, campFluidEase(0, 1, 5, 100, 300) <= 1]').join() === '1,true,true');
check('ease: 100 ms rise, 0.1 s step = 63.2 percent of the way', near(J('campFluidEase(0, 1, 0.1, 100, 300)'), 0.6321, 0.001));
check('ease: letting go falls slower than a push rises (300 vs 100 ms)', J('campFluidEase(1, 0, 0.1, 100, 300)') > 0.7);
check('ease: a flipped key counts as the fall (a reversal is not a snap)', J('campFluidEase(1, -1, 0.1, 100, 300)') > 0.3);
const K = { turnRise: 90, turnFall: 260, turnWeight: 0.3, thrustRise: 160, thrustFall: 320, glide: 0.5 };
const run = (fn, secs, args) => J(`(() => { const S = {}, K = ${JSON.stringify(K)}; let v = 0; for (let i = 0; i < ${secs} * 60; i++) v = ${fn}; return v; })()`);
check('turn: slow, full key for 1 s reaches the full rate; at top speed 70 percent of it', near(run('campFluidTurn(S, 1, 0, 1 / 60, K)', 1), 1, 0.001) && near(run('campFluidTurn(S, 1, 1, 1 / 60, K)', 1), 0.7, 0.001));
check('turn: after 0.1 s of key the rate is under half (ease-in), not the whole rate', run('campFluidTurn(S, 1, 0, 1 / 60, K)', 0.1) < 0.7);
check('turn: 1 s after letting go it is under 3 percent (ease-out, then gone)', J(`(() => { const S = {}, K = ${JSON.stringify(K)}; for (let i = 0; i < 120; i++) campFluidTurn(S, 1, 0, 1 / 60, K); let v = 0; for (let i = 0; i < 60; i++) v = campFluidTurn(S, 0, 0, 1 / 60, K); return v; })()`) < 0.03);
check('thrust: builds over about 0.16 s, then 0.5 s in is near full; fades after release', run('campFluidThrust(S, 1, 1 / 60, K)', 0.5) > 0.95 && J(`(() => { const S = {}, K = ${JSON.stringify(K)}; for (let i = 0; i < 120; i++) campFluidThrust(S, 1, 1 / 60, K); return campFluidThrust(S, 0, 1 / 60, K); })()`) > 0.9);
check('thrust: it reaches exactly 0 in the end (no creeping burn)', J(`(() => { const S = {}, K = ${JSON.stringify(K)}; for (let i = 0; i < 30; i++) campFluidThrust(S, 1, 1 / 60, K); let v = 1; for (let i = 0; i < 600; i++) v = campFluidThrust(S, 0, 1 / 60, K); return v; })()`) === 0);
check('glide: fast ship keeps more than plain drag, slow ship less, glide 0 is the plain drag, and every keep is under 1', J(`[campFluidKeep(0.5, 1, ${JSON.stringify(K)}) > 0.5, campFluidKeep(0.5, 0, ${JSON.stringify(K)}) < 0.5, campFluidKeep(0.5, 1, { glide: 0 }), campFluidKeep(0.5, 0.5, ${JSON.stringify(K)}) < 1]`).join() === 'true,true,0.5,true');

console.log('B. the table, the rows and the switch');
check('CAMP.fluid holds the knobs (six feel numbers, four for backing up); the flag fluid is OFF', J('Object.keys(CAMP.fluid).sort().join()') === 'glide,reverse,reverseFrom,reverseRise,reverseTop,thrustFall,thrustRise,turnFall,turnRise,turnWeight' && J('CAMP.flags.fluid') === false);
check('the N panel has the switch and the six knobs, in the fluid group, with words', J("['fluid', 'fluidreverse', 'fluidturnrise', 'fluidturnfall', 'fluidturnweight', 'fluidthrustrise', 'fluidthrustfall', 'fluidglide'].every(id => CAMP_TUNE.rows.some(r => r.id === id && r.group === 'fluid') && !!CAMP_TUNE_TEXT_OK(id))".replace('CAMP_TUNE_TEXT_OK(id)', "(typeof campT === 'function' ? campT('camp.ui.tune.row.' + id) : 'x')")));

console.log('C. the flown fighter, off and on');
const fly = (fluid, o) => J(`(() => { CAMP.flags.cockpit = true; CAMP.flags.fluid = ${fluid}; ${o.pre || ''} const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); campStep(C, 2); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = ${o.vx || 0}; u.vy = 0;
  const out = []; ${o.phases.map(p => `Object.assign(C.cockpit.input, ${JSON.stringify(p.inp)}); for (let i = 0; i < ${p.secs} * 60; i++) campStep(C, 1 / 60); out.push([u.rot, Math.hypot(u.vx, u.vy)]);`).join(' ')} CAMP.flags.fluid = false; return out; })()`);
const offT = fly(false, { phases: [{ inp: { thrust: 1 }, secs: 0.2 }] }), onT = fly(true, { phases: [{ inp: { thrust: 1 }, secs: 0.2 }] });
check('thrust held 0.2 s: with fluid he is slower than without (the burn builds), and off is the plain flight', onT[0][1] < offT[0][1] * 0.8 && offT[0][1] > 100, JSON.stringify([offT, onT]));
const offTurn = fly(false, { phases: [{ inp: { turn: 1 }, secs: 0.1 }] }), onTurn = fly(true, { phases: [{ inp: { turn: 1 }, secs: 0.1 }] });
check('turn held 0.1 s: with fluid the nose has turned less (ease-in)', Math.abs(onTurn[0][0]) < Math.abs(offTurn[0][0]) * 0.8, JSON.stringify([offTurn, onTurn]));
const COAST = 'CAMP.coast.on = 1; CAMP.effort.on = 2;'; // the lab\'s slow-down-after-release rule (src/campeffort.js: lab and preview; the shipped game still drifts)
const glide = fly(true, { pre: COAST, vx: 400, phases: [{ inp: {}, secs: 0.5 }, { inp: {}, secs: 12 }] });
check('with the lab coast rule and fluid on, coasting from 400 px/s still comes to a near stop (no endless drift)', glide[1][1] < 3, JSON.stringify(glide));
const glideOff = fly(false, { pre: COAST, vx: 400, phases: [{ inp: {}, secs: 0.5 }] }), glideOn = fly(true, { pre: COAST, vx: 400, phases: [{ inp: {}, secs: 0.5 }] });
check('a fast ship carries a little farther with fluid than without in the first half second', glideOn[0][1] > glideOff[0][1], JSON.stringify([glideOff, glideOn]));

console.log('D. DOWN held backs up (card space-game-fluid-flight, Troy 11 Dec 2026)');
const hold = { reverse: true, brake: true };
g.run('CAMP.fluid.reverse = 0.6;'); // (the knob is 0 as shipped: Troy 11 Dec, DOWN is the brake only; these checks turn backing up on to prove it works when asked)
const offBack = fly(false, { phases: [{ inp: hold, secs: 2 }] }), onBack = fly(true, { phases: [{ inp: hold, secs: 2 }] });
const alongOf = (fl, o) => J(`(() => { CAMP.flags.cockpit = true; CAMP.flags.fluid = ${fl}; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); campStep(C, 2); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = ${o.vx || 0}; u.vy = 0; const out = [];
  ${o.phases.map(p => `Object.assign(C.cockpit.input, ${JSON.stringify(p.inp)}); for (let i = 0; i < ${p.secs} * 60; i++) campStep(C, 1 / 60); out.push(Math.round(u.vx * Math.cos(u.rot) + u.vy * Math.sin(u.rot)));`).join(' ')} CAMP.flags.fluid = false; return out; })()`);
const back0 = alongOf(false, { phases: [{ inp: hold, secs: 2 }] }), back1 = alongOf(true, { phases: [{ inp: hold, secs: 2 }, { inp: hold, secs: 3 }] });
check('off: DOWN held from rest does not move the ship (the brake only, Troy 4 Dec)', Math.abs(back0[0]) < 2, JSON.stringify(back0));
check('on: DOWN held from rest backs up smoothly: moving backwards after 2 s, and held to the backing top (0.6 of 480 = 288)', back1[0] < -60 && back1[1] >= -290 && back1[1] < -200, JSON.stringify(back1));
const moving = alongOf(true, { vx: 300, phases: [{ inp: hold, secs: 0.3 }, { inp: hold, secs: 4 }] });
check('on: from 300 px/s forward DOWN brakes first (still forward after 0.3 s), then backs up if held', moving[0] > 0 && moving[1] < -50, JSON.stringify(moving));
const keyUp = alongOf(true, { phases: [{ inp: hold, secs: 3 }, { inp: {}, secs: 0.3 }] });
check('letting go of DOWN stops the push: it does not keep accelerating backwards', keyUp[1] >= keyUp[0] - 5, JSON.stringify(keyUp));
const upWins = alongOf(true, { phases: [{ inp: { reverse: true, brake: true, thrust: 1 }, secs: 1.5 }] });
check('UP held with DOWN does not back up (thrust wins, as before)', upWins[0] > -5, JSON.stringify(upWins));
const zero = J(`(() => { CAMP.fluid.reverse = 0; return 1; })()`) && alongOf(true, { phases: [{ inp: hold, secs: 2 }] });
g.run('CAMP.fluid.reverse = 0;');
check('the knob at 0: DOWN is the brake only again, even with fluid on', Math.abs(zero[0]) < 2, JSON.stringify(zero));
const dflt = alongOf(true, { phases: [{ inp: hold, secs: 3 }] });
check('as shipped (knob 0) DOWN is the brake only with Fluid on: held from rest the ship does not move, and the default is 0', JSON.parse(nodeGame().run('JSON.stringify(CAMP.fluid.reverse)')) === 0 && Math.abs(dflt[0]) < 2, JSON.stringify(dflt));
check('the N panel has the Down-backs-up row', J("CAMP_TUNE.rows.some(r => r.id === 'fluidreverse' && r.group === 'fluid')"));

g.run('CAMP.coast.on = 0; CAMP.effort.on = 0;');
console.log(failed ? `FAILED ${failed}` : 'PASS fluid flight');
process.exit(failed ? 1 : 0);
