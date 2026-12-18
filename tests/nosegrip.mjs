// smoke: the path follows the nose while UP is held (src/campnosegrip.js, night of 17 Dec 2026): the switch, the rule's limits, the measured slide after a quarter turn, and that the plain game and the off switch fly as before
// Run: node tests/nosegrip.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ nosegrip: 'table' }), off = nodeGame(), J = (e, G = g) => JSON.parse(G.run(`JSON.stringify(${e}) ?? 'null'`));
const prep = G => G.run(`campLabEnsure(); window.__fly = (lab, inpf, secs, v0) => { CAMP.flags.cockpit = true; const C = campNew(lab ? 'lab' : 1, [], { seed: 1 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; C.cockpit.held = 5; u.x = 0; u.y = 0; u.rot = 0; u.vx = v0 || 0; u.vy = 0;
  C.ships.forEach(s => { if (s.team !== 'earth') { s.x = 90000; s.y = 90000; } });
  for (let i = 0; i < Math.round(secs * 60); i++) { Object.assign(C.cockpit.input, inpf(u, C)); campStep(C, 1 / 60); }
  let d = Math.atan2(u.vy, u.vx) - u.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); return { slip: Math.abs(d) * 180 / Math.PI, sp: Math.hypot(u.vx, u.vy), vx: u.vx, vy: u.vy, rot: u.rot }; };
  window.__quarter = u => ({ thrust: 1, turn: u.rot < Math.PI / 2 ? 1 : 0 });`);
prep(g); prep(off);
check('1 the switch is ON in the table with its numbers (on 1, pull 3.2, min 30); a node game that did not ask has it off', J('[CAMP.flags.nosegrip, CAMP.nosegrip.on, CAMP.nosegrip.pull, CAMP.nosegrip.min]').join() === 'true,1,3.2,30' && J('CAMP.flags.nosegrip', off) === false);
check('2 on in the lab, off in a plain mission (as the other handling rules), on in every battle at on 2, off at on 0 and with the flag off', J(`[campNoseGripOn({ lab: {} }), campNoseGripOn({}), (CAMP.nosegrip.on = 2, campNoseGripOn({})), (CAMP.nosegrip.on = 0, campNoseGripOn({ lab: {} })), (CAMP.nosegrip.on = 1, CAMP.flags.nosegrip = false, campNoseGripOn({ lab: {} })), (CAMP.flags.nosegrip = true, 1)]`).join() === 'true,false,true,false,false,1');
const rule = (inp, th, C) => J(`(() => { const u = { rot: Math.PI / 2, vx: 300, vy: 0 }; const did = campNoseGrip(${C || '{ lab: {} }'}, u, ${JSON.stringify(inp)}, ${th}, 0.1); return [did, Math.round(Math.atan2(u.vy, u.vx) * 1800 / Math.PI) / 10, Math.round(Math.hypot(u.vx, u.vy) * 1000) / 1000]; })()`);
{ const r = rule({}, 1); check('3 the rule: UP held, the path turns toward the nose by 1 - exp(-pull dt) of the angle and the speed is kept to the px', r[0] === true && Math.abs(r[1] - 90 * (1 - Math.exp(-0.32))) < 0.06 && r[2] === 300, r.join()); }
check('4 no push, no turn of the path: engine off', rule({}, 0).join() === 'false,0,300');
check('5 a slide, the brake and a stick the autopilot writes are left alone', rule({ strafe: 1 }, 1)[0] === false && rule({ brake: true }, 1)[0] === false && rule({ reverse: true }, 1)[0] === false && rule({}, 1, `{ lab: {}, fq: { wrote: '[1]' } }`)[0] === false && rule({}, 1, `{ lab: {}, fq: { wrote: '' } }`)[0] === true);
check('6 under min px/s there is no path to turn', J(`(() => { const u = { rot: 1, vx: 20, vy: 0 }; return [campNoseGrip({ lab: {} }, u, {}, 1, 0.1), u.vx, u.vy]; })()`).join() === 'false,20,0');
const on = J('__fly(true, __quarter, 1, 480)'), was = J('__fly(true, __quarter, 1, 480)', off);
check('7 flown in the lab: one second after a quarter turn at top speed with UP held the slide is under 25 degrees (it was over 55)', on.slip < 25 && was.slip > 55, on.slip.toFixed(1) + ' / ' + was.slip.toFixed(1));
check('8 and no speed was made or lost by it: the top speed still holds', Math.abs(on.sp - was.sp) < 1 && on.sp <= 480.001, on.sp + ' / ' + was.sp);
const coastOn = J(`__fly(true, u => ({ turn: u.rot < Math.PI / 2 ? 1 : 0 }), 0.6, 480)`), coastOff = J(`__fly(true, u => ({ turn: u.rot < Math.PI / 2 ? 1 : 0 }), 0.6, 480)`, off);
check('9 UP let go: he drifts with the nose free exactly as before (the same numbers as with the switch off)', JSON.stringify(coastOn) === JSON.stringify(coastOff), JSON.stringify(coastOn));
check('10 a plain mission (no lab, no lane page) flies the same with the switch on as off', JSON.stringify(J('__fly(false, __quarter, 1, 480)')) === JSON.stringify(J('__fly(false, __quarter, 1, 480)', off)));
check('11 the switch off in the lab is the flight of before, to the number', (g.run('CAMP.flags.nosegrip = false'), JSON.stringify(J('__fly(true, __quarter, 1, 480)')) === JSON.stringify(was)));
check('12 no error was logged', g.errors.length === 0 && off.errors.length === 0, JSON.stringify(g.errors).slice(0, 200));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
