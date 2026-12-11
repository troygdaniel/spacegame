#!/usr/bin/env node
// tools/handling-audit.mjs: the ship handling audit (card space-game-ship-handling-audit): every flyable ship's numbers, measured by flying them in plain Node, as Markdown.
//   node tools/handling-audit.mjs            prints the tables (docs/HANDLING-AUDIT.md is this output)
// Nothing here changes the game; it reads the tables (CAMP, SHIP_MODELS) and flies the flown fighter through campStep, in the real game's rules and in the lab's.
import { nodeGame } from '../tests/nodegame.mjs';
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const f = (v, d = 2) => (v === null || v === undefined ? 'n/a' : Number(v).toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''));

// One flown fighter's numbers by flying it. mode 'game': a mission as shipped (the fighter is a plain pilot's); 'lab': the Flight Lab (Hale's new ship, with the lab's extra rules unless rulesOff).
const measure = (mode, o = {}) => J(`(() => {
  CAMP.flags.cockpit = true; CAMP.flags.fluid = ${!!o.fluid};
  const saved = [CAMP.effort.on, JSON.stringify(CAMP.hale), CAMP.flags.m1story]; CAMP.flags.m1story = ${mode === 'lab'};
  ${o.rulesOff ? 'CAMP.effort.on = 0;' : ''} ${o.hale ? 'Object.assign(CAMP.hale, ' + JSON.stringify(o.hale) + ');' : ''}
  const mk = () => { const C = campNew(${mode === 'lab' ? "'lab'" : '1'}, [], { seed: 1 }); C.god = true; campStep(C, 2);
    const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0 && ${mode === 'lab' ? "s.pilot === 'wedge'" : "s.pilot !== 'wedge'"}) || C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0);
    campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = 0; u.vy = 0; return [C, u]; };
  const out = {}, run = (inp, secs, u0, stop) => { const [C, u] = mk(); if (u0) u.vx = u0; Object.assign(C.cockpit.input, inp); for (let i = 0; i < secs * 60; i++) { campStep(C, 1 / 60); if (stop && stop(u, i / 60)) return [i / 60, u, C]; } return [null, u, C]; };
  { const r = run({ thrust: 1 }, 10, 0, (u) => Math.hypot(u.vx, u.vy) >= 0.9 * CAMP.cockpit.speed); out.t90 = r[0]; }
  { const r = run({ turn: 1 }, 10, 0, (u) => u.rot >= Math.PI); out.t180 = r[0]; }
  { const r = run({ reverse: true, brake: true }, 15, 400, (u) => Math.hypot(u.vx, u.vy) < 8); out.tstop = r[0]; }
  { const r = run({}, 30, 400); out.coast30 = Math.hypot(r[1].vx, r[1].vy); }
  { const r = run({}, 0.1, 0); out.hale = !!(typeof m1storyHaleShip === 'function' && m1storyHaleShip(r[2], r[1])); out.r = r[1].r; }
  CAMP.effort.on = saved[0]; Object.assign(CAMP.hale, JSON.parse(saved[1])); CAMP.flags.m1story = saved[2]; CAMP.flags.fluid = false;
  return out; })()`);

const lines = [];
const P = s => lines.push(s);
P('# Ship handling audit');
P('');
P('Card `space-game-ship-handling-audit` (Troy, 11 Dec 2026). Made by `node tools/handling-audit.mjs`: the numbers are read from the game tables and measured by flying each ship in plain Node, so they cannot drift from the game. Speeds are px/s, turn is rad/s, lengths are px.');
P('');
P('## 1. Every ship you can fly: the tables');
P('');
P('| Ship | Where | Top speed | Boost | Thrust | Turn | Hull length / hit circle |');
P('|---|---|---|---|---|---|---|');
const hulls = J('Object.values(SHIP_MODELS).map(m => ({ id: m.id, name: m.name, speed: m.speed, boost: m.boost, accel: m.accel, turn: m.turn }))');
hulls.forEach(h => P(`| ${h.name} | Long Haul (6 hulls) | ${h.speed} | ${h.boost} | ${h.accel} | ${f(h.turn * 3.6)} (x${h.turn} of the base 3.6) | picture only |`));
const C = J('({ car: CAMP.carrier, cp: CAMP.cockpit, fi: CAMP.fighter, hale: CAMP.hale, sz: CAMP.size, k: M1STORY.hale.k })');
P(`| Campaign cruiser | Campaign | ${C.car.speed} | ${f(C.car.speed * CAMP_BOOST())} | ${C.car.accel} | ${C.car.turn} | ${C.sz.carrier.len} / ${C.sz.carrier.hit} |`);
function CAMP_BOOST() { return J('CAMP.boost.speed'); }
P(`| Campaign fighter he flies (a plain pilot's) | Campaign | ${C.cp.speed} | ${C.cp.boost} | ${C.cp.accel} | ${C.cp.turn} | ${C.sz.fighter.len} / ${C.sz.fighter.hit} |`);
P(`| Campaign wing fighter (the AI flies it) | Campaign | ${C.fi.speed} | n/a | ${C.fi.accel} | ${C.fi.turn} | ${C.sz.fighter.len} / ${C.sz.fighter.hit} |`);
P(`| **Hale's new ship** (the escort picture, from mission 1.2 on and in the lab) | Campaign | ${C.cp.speed} | ${C.cp.boost} | **${C.hale.accel}** | **${C.hale.turn}** | picture ${f(C.sz.fighter.len * C.k * C.hale.size, 1)} (x${f(C.k * C.hale.size, 3)} of the fighter's ${C.sz.fighter.len}) / hit ${f(C.sz.fighter.hit * C.hale.size, 2)} |`);
P('');
P('"The new ship" is Hale\'s: the fighter that wears the escort\'s picture (card m1-bodyguards, 8 Dec). Before this card it had the plain fighter\'s numbers (thrust 720, turn 3.6) and its picture was drawn 1.45 times the fighter\'s length (about 72 px) over a hit circle that stayed 6: it looked bigger and flew no better than any pilot\'s fighter. The best of the older ships: turn 4.86 (Talon), thrust 900 (Kite).');
P('');
P('## 2. Measured by flying (the shipped game\'s rules)');
P('');
P('From rest, full thrust to 90 percent of top speed; a full turn through 180 degrees from rest; DOWN held from 400 px/s to a stop. Fluid flight is the N panel switch of card space-game-fluid-flight.');
P('');
P('| Ship | Fluid | to 90% speed (s) | 180 turn (s) | brake stop from 400 (s) |');
P('|---|---|---|---|---|');
const old = { turn: 3.6, accel: 720, size: 1 }, nw = J('CAMP.hale');
const rows = [
  ['Plain pilot fighter (the older ships)', measure('game', { fluid: false }), measure('game', { fluid: true })],
  ['Hale\'s ship, BEFORE the fix (turn 3.6, thrust 720, size 1)', measure('lab', { rulesOff: true, hale: old }), measure('lab', { rulesOff: true, hale: old, fluid: true })],
  ['Hale\'s ship, AFTER the fix', measure('lab', { rulesOff: true, hale: nw }), measure('lab', { rulesOff: true, hale: nw, fluid: true })],
];
rows.forEach(([n, a, b]) => { P(`| ${n} | off | ${f(a.t90)} | ${f(a.t180)} | ${f(a.tstop)} |`); P(`| | on | ${f(b.t90)} | ${f(b.t180)} | ${f(b.tstop)} |`); });
P('');
P('Fluid flight costs every fighter about a tenth of a second at the start of a thrust and of a turn (the push builds over about 0.16 s and the turn over about 0.09 s); the brake is not touched by it.');
P('');
P('## 3. Does the Flight Lab fly like the game?');
P('');
P('Same code, same step, same timestep: the lab (`?lab=1`) and a mission both fly the stick through `campCockpitStep` from `campStep`, and the scene calls `campStep` with the real frame time for both. The turn is the same number. **What differs is a set of extra rules that only the lab and preview pages switch on** (Troy asked for each of them on 6 and 7 Dec; `src/campeffort.js`, `src/campbuild.js`):');
P('');
const lab = measure('lab', {}), game = measure('game', {}), labOff = measure('lab', { rulesOff: true });
P('| Rule (lab and preview only) | Effect | N panel row |');
P('|---|---|---|');
P('| Thrust builds while UP is held (`CAMP.thrustBuild`) | slower to speed | Thrust build-up |');
P('| Turn-and-burn penalty and spool (`CAMP.effort.penalty`, `spool`) | less push while turning hard | Turn thrust penalty |');
P('| Brake halved, and weaker on big hulls (`CAMP.effort.brake`, `size`) | longer stop | Brake strength |');
P('| Coast: the ship slows by itself after UP is let go (`CAMP.coast`) | no endless drift (the shipped game still drifts) | Coast |');
P('| Turning grips the drift (`CAMP.grip`) | turns bleed a little speed | Turn pull, Turn bleed |');
P('');
P('| | to 90% speed (s) | 180 turn (s) | brake stop from 400 (s) | speed 30 s after letting go, from 400 |');
P('|---|---|---|---|---|');
P(`| The game (a mission as shipped, plain fighter) | ${f(game.t90)} | ${f(game.t180)} | ${f(game.tstop)} | ${f(game.coast30, 0)} |`);
P(`| The lab, its extra rules ON (Hale's ship after the fix) | ${f(lab.t90)} | ${f(lab.t180)} | ${f(lab.tstop)} | ${f(lab.coast30, 0)} |`);
P(`| The lab, its extra rules OFF (effort 0) | ${f(labOff.t90)} | ${f(labOff.t180)} | ${f(labOff.tstop)} | ${f(labOff.coast30, 0)} |`);
P('');
P('So the lab is NOT the game by design: with its rules on, even the quicker Hale ship takes about twice as long to reach speed as the plain fighter of the game and about twice as long to stop, and it slows by itself (speed 0 after 30 s). With the rules off (`CAMP.effort.on = 0`) it flies the same step as the game (tests/camphandling.mjs proves the two paths give the same numbers on a plain fighter). The lab rules are what Troy asked for; nothing was changed in them. They are the reason the lab ship feels less nimble than the older ones did.');
P('');
P('## 4. Which lab rules belong in the shipped game (a recommendation; nothing in the shipped rules was changed)');
P('');
P('| Rule | In the lab now | Shipped game now | Recommendation | Why |');
P('|---|---|---|---|---|');
P('| Coast (slow down after UP is let go) | keep 0.55 a second | endless drift (loses 1 percent a second) | **Ship it** | It is Troy\'s own rule for every ship ("ships slow down after thrust is released"); the shipped game is the one that breaks it. |');
P('| Turning grips the drift | pull 1.2, bleed 0.25 | none | **Ship it** | The nose and the path stay together, so a turn feels like a turn and not a slide; it costs no top speed, and it does not slow the push. Easy to switch off in the N panel. |');
P('| Thrust build-up | 1.6 s from a 20 percent start | none | **Ship it shorter (0.6 to 0.8 s)** | Troy asked for it (7 Dec: UP should build speed), but at 1.6 s it doubles the time to speed and is the main reason the lab ship feels less nimble. Tune before shipping. |');
P('| Turn-and-burn penalty | up to 40 percent less push while turning | none | **Keep in the lab** (or ship at 0.2) | It makes every turn a loss of push, which fights the "at least as nimble" ask; Hale\'s ship already turns faster. |');
P('| Half brake (and weaker on big hulls) | 0.5, size 0.5 | full brake (stop from top in 0.75 s) | **Keep in the lab** | It contradicts the 5 Dec ask "make the braking work faster", and Fluid flight DOWN now also backs up; Troy should pick one. |');
P('');
P('The recommendation is the list for ORCH and Troy to decide; shipping any of them is one flag or number each (`CAMP.effort.on`, `CAMP.coast.on`, `CAMP.thrustBuild.time`, `CAMP.grip`) and a new card.');
console.log(lines.join('\n'));
