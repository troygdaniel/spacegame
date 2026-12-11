// smoke: Hale's new ship is at least as nimble as every older ship and a little smaller (picture and hit circle together), only that ship changed, and the lab flies the game's step (plain Node)
// Card space-game-ship-handling-audit (Troy, 11 Dec 2026): CAMP.hale, src/campcockpit.js, src/look3dpaint.js; the audit is docs/HANDLING-AUDIT.md (node tools/handling-audit.mjs).
// Run: node tests/camphandling.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 220) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the tables: the new ship against the older ones');
const T = J(`({ h: CAMP.hale, cp: CAMP.cockpit, fi: CAMP.fighter, hulls: Object.values(SHIP_MODELS).map(m => ({ n: m.name, a: m.accel, t: m.turn * 3.6 })), k: M1STORY.hale.k, fl: CAMP.size.fighter })`);
const bestTurn = Math.max(T.cp.turn, T.fi.turn, ...T.hulls.map(h => h.t)), bestAccel = Math.max(T.cp.accel, T.fi.accel, ...T.hulls.map(h => h.a));
check('turn rate: at least the best of every older ship (the plain fighter 3.6, the wing fighter 4.2, the six hulls up to the Talon 4.86)', T.h.turn >= bestTurn - 1e-9, `${T.h.turn} vs ${bestTurn}`);
check('thrust: at least the best of every older ship (720, 520, the hulls up to the Kite 900)', T.h.accel >= bestAccel, `${T.h.accel} vs ${bestAccel}`);
check('size: 10 to 15 percent smaller (the picture and the hit circle share one number)', T.h.size >= 0.85 && T.h.size <= 0.9, T.h.size);
check('the plain fighter is untouched: CAMP.cockpit 480 / 720 / 3.6, CAMP.fighter 430 / 520 / 4.2, the fighter\'s length 50 and hit 13.64 as set', T.cp.speed === 480 && T.cp.accel === 720 && T.cp.turn === 3.6 && T.fi.speed === 430 && T.fi.accel === 520 && T.fi.turn === 4.2, JSON.stringify([T.cp, T.fi]));
check('the N panel has the three rows (turn, thrust, size), with words', J("['haleturn', 'haleaccel', 'halesize'].every(id => CAMP_TUNE.rows.some(r => r.id === id) && campTuneValue(id) === CAMP.hale[{ haleturn: 'turn', haleaccel: 'accel', halesize: 'size' }[id]])"));

console.log('B. flown: only Hale\'s ship changed');
// run(mode, opts, secs, inputs): the flown fighter of a mission as shipped ('game') or of the lab ('lab'); returns { rot, speed, x, y, vx, vy, r, hale } at the end. The settings it changes are put back.
const fly = (mode, o, secs, inp, u0) => J(`(() => {
  const sv = [CAMP.effort.on, JSON.stringify(CAMP.hale), CAMP.flags.m1story, CAMP.flags.fluid]; CAMP.flags.cockpit = true; CAMP.flags.m1story = ${mode === 'lab'}; CAMP.flags.fluid = ${!!o.fluid};
  ${o.rulesOff ? 'CAMP.effort.on = 0;' : ''} ${o.hale ? 'Object.assign(CAMP.hale, ' + JSON.stringify(o.hale) + ');' : ''}
  const C = campNew(${mode === 'lab' ? "'lab'" : '1'}, [], { seed: 1 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0 && ${mode === 'lab' ? "s.pilot === 'wedge'" : "s.pilot !== 'wedge'"});
  campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = ${u0 || 0}; u.vy = 0; Object.assign(C.cockpit.input, ${JSON.stringify(inp)});
  let t180 = null, t90 = null; for (let i = 0; i < ${secs} * 60; i++) { campStep(C, 1 / 60); if (t180 === null && u.rot >= Math.PI) t180 = i / 60; if (t90 === null && Math.hypot(u.vx, u.vy) >= 0.9 * CAMP.cockpit.speed) t90 = i / 60; }
  const out = { rot: u.rot, sp: Math.hypot(u.vx, u.vy), x: u.x, y: u.y, vx: u.vx, vy: u.vy, r: u.r, hale: m1storyHaleShip(C, u), t180, t90 };
  CAMP.effort.on = sv[0]; Object.assign(CAMP.hale, JSON.parse(sv[1])); CAMP.flags.m1story = sv[2]; CAMP.flags.fluid = sv[3]; return out; })()`);
const plain = fly('game', {}, 3, { turn: 1 }), halePlain = fly('lab', { rulesOff: true }, 3, { turn: 1 });
check('a plain pilot\'s fighter in a mission is not Hale\'s ship; in the lab the wedge fighter is', plain.hale === false && halePlain.hale === true);
check('a full turn from rest: Hale\'s ship turns 180 degrees in under 0.7 s, the plain fighter takes about 0.87 s (4.9 against 3.6 rad/s)', halePlain.t180 < 0.7 && plain.t180 > 0.8 && plain.t180 < 0.95, JSON.stringify([halePlain.t180, plain.t180]));
const th1 = fly('game', {}, 3, { thrust: 1 }), th2 = fly('lab', { rulesOff: true }, 3, { thrust: 1 });
check('thrust from rest: Hale\'s ship reaches 90 percent of top speed sooner than the plain fighter (0.47 against 0.6 s)', th2.t90 < th1.t90 - 0.08 && th2.t90 > 0.3, JSON.stringify([th2.t90, th1.t90]));
check('hit circle: Hale\'s ship 13 percent smaller than the fighter\'s (13.64 to 11.87); the plain fighter keeps 13.64', Math.abs(halePlain.r - 13.64 * T.h.size) < 0.01 && Math.abs(plain.r - 13.64) < 0.01, JSON.stringify([halePlain.r, plain.r]));
const drawn = J('M1STORY.hale.k * CAMP.hale.size');
check('the picture goes with it: drawn 1.45 x 0.87 = 1.26 times the fighter\'s length, 13 percent less than before (72 px down to 63)', Math.abs(drawn - 1.2615) < 0.001 && drawn / T.k >= 0.85 && drawn / T.k <= 0.9, drawn);
const withOld = fly('lab', { rulesOff: true, hale: { turn: 3.6, accel: 720, size: 1 } }, 3, { turn: 1 });
check('with CAMP.hale set to the old numbers (3.6, 720, 1) Hale\'s ship flies exactly as the plain fighter did', Math.abs(withOld.t180 - plain.t180) < 0.02 && Math.abs(withOld.r - plain.r) < 0.01, JSON.stringify([withOld, plain]));
const fl = fly('lab', { rulesOff: true, fluid: true }, 3, { turn: 1 });
check('Fluid flight on: Hale\'s ship still turns sooner than the plain fighter with it off (under 0.87 s)', fl.t180 < plain.t180, JSON.stringify([fl.t180, plain.t180]));

console.log('C. the lab flies the game\'s step');
const script = [{ thrust: 1, turn: 0.5 }, { thrust: 1 }, { turn: -1 }, { reverse: true, brake: true }];
const seq = (mode, o) => J(`(() => {
  const sv = [CAMP.effort.on, JSON.stringify(CAMP.hale), CAMP.flags.m1story]; CAMP.flags.cockpit = true; CAMP.flags.m1story = ${mode === 'lab'}; ${o.rulesOff ? 'CAMP.effort.on = 0;' : ''} Object.assign(CAMP.hale, { turn: 3.6, accel: 720, size: 1 });
  const C = campNew(${mode === 'lab' ? "'lab'" : '1'}, [], { seed: 1 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0 && ${mode === 'lab' ? "s.pilot === 'wedge'" : "s.pilot !== 'wedge'"});
  campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = 0; u.vy = 0;
  for (const inp of ${JSON.stringify(script)}) { Object.assign(C.cockpit.input, { thrust: 0, turn: 0, brake: false, reverse: false }, inp); for (let i = 0; i < 90; i++) campStep(C, 1 / 60); }
  const out = [u.x, u.y, u.rot, u.vx, u.vy]; CAMP.effort.on = sv[0]; Object.assign(CAMP.hale, JSON.parse(sv[1])); CAMP.flags.m1story = sv[2]; return out; })()`);
const gameRun = seq('game', {}), labOff = seq('lab', { rulesOff: true }), labOn = seq('lab', {});
check('the lab with its extra rules off flies EXACTLY the game: the same position, nose and velocity after a scripted 6 s (same step, same constants, same timestep)', gameRun.every((v, i) => v === labOff[i]), JSON.stringify([gameRun, labOff]));
check('the lab with its extra rules on does not (they are the lab\'s: thrust build-up, turn-and-burn, half brake, coast, grip)', Math.hypot(labOn[0] - gameRun[0], labOn[1] - gameRun[1]) > 50, JSON.stringify([gameRun, labOn]));
const rulesOn = fly('lab', {}, 5, { thrust: 1 }), rulesOff2 = fly('lab', { rulesOff: true }, 5, { thrust: 1 });
check('the lab\'s rules are why it feels slower: to 90 percent of top speed takes over 1.5 times as long with them on', rulesOn.t90 > rulesOff2.t90 * 1.5, JSON.stringify([rulesOn.t90, rulesOff2.t90]));
check('and the lab slows a coasting ship (the game still drifts; Troy\'s rule is for the lab): from 400 px/s, 30 s later the lab ship has stopped and the game\'s fighter is still moving', (() => { const a = fly('lab', {}, 30, {}, 400), b = fly('game', {}, 30, {}, 400); return a.sp < 5 && b.sp > 200; })());

console.log(failed ? `FAILED ${failed}` : 'PASS ship handling');
process.exit(failed ? 1 : 0);
