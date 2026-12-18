// smoke: flip and burn (src/campflipburn.js, Troy 18 Dec 2026): DOWN turns the flown fighter tail-first and the main engine stops him: the flip, the stop time, no reverse flight, no forward jet drawn, the off switch
// Run: node tests/flipburn.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ flipburn: 'table' }), off = nodeGame(), J = (e, G = g) => JSON.parse(G.run(`JSON.stringify(${e}) ?? 'null'`));
// __fb(o): the lab's fighter (o.hale: with Hale's own turn and thrust) at o.v0 px/s along +x, nose at o.rot, flown by o.inp (a function of the ship and the seconds) for o.secs. The record: when the tail first faced his
// flight (flipAt), when the engine lit (burnAt), when he stopped (stopAt), the worst angle of the tail off his flight while it burned (offMax, degrees), the most he ever went back along -x (backMax), the flame's number
// at its highest, what the brake's flames and puffs would have drawn, and where he ended.
const prep = G => G.run(`campLabEnsure(); window.__fb = o => { CAMP.flags.cockpit = true; const C = campNew('lab', [], { seed: 1 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; const S = C.cockpit; S.settle = false; S.held = 5; u.x = 0; u.y = 0; u.rot = o.rot || 0; u.vx = o.v0 || 0; u.vy = 0;
  C.ships.forEach(s => { if (s.team !== 'earth') { s.x = 90000; s.y = 90000; } });
  const hs = typeof m1storyHaleShip === 'function' ? m1storyHaleShip : null; if (o.hale) m1storyHaleShip = (c, s) => s === u;
  const R = { flipAt: null, burnAt: null, stopAt: null, offMax: 0, backMax: 0, thMax: 0, flames: 0, puffs: 0, fbSeen: false, fbbSeen: false, rots: [] }, F = campFxNew(), F0 = campFxNew(), deg = 180 / Math.PI;
  for (let i = 0; i < Math.round(o.secs * 60); i++) {
    const t = i / 60, inp = o.inp(u, t); Object.assign(S.input, { turn: 0, thrust: 0, brake: false, reverse: false, strafe: 0, boost: false, fire: false }, inp); const th0 = S.boost.th;
    campStep(C, 1 / 60); const sp = Math.hypot(u.vx, u.vy), t1 = (i + 1) / 60;
    let d = Math.atan2(-u.vy, -u.vx) - u.rot; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * deg;
    if (sp > 0 && R.flipAt === null && d < 5) R.flipAt = t1;
    if (S.boost.th > th0 + 1e-9 && !(S.input.thrust > 0)) { if (R.burnAt === null) R.burnAt = t1; if (sp > 0) R.offMax = Math.max(R.offMax, d); }
    if (R.stopAt === null && sp === 0) R.stopAt = t1;
    R.backMax = Math.max(R.backMax, -u.vx); R.thMax = Math.max(R.thMax, S.boost.th); R.fbSeen = R.fbSeen || !!S.fb; R.fbbSeen = R.fbbSeen || !!S.fbb; if (i % 6 === 0) R.rots.push(Math.round(u.rot * deg));
    if (campBrakeFlamesWant(u, S.input, C)) R.flames++;
    const pu = { x: u.x, y: u.y, rot: u.rot, vx: u.vx, vy: u.vy, hp: 1, maxHp: 1 }; // (the puffs the brake adds: what the frame emits with the stick's brake, less what it emits without: the turn's own side puffs are in both)
    R.puffs += campFxEmitPuffs(F, pu, { brake: S.input.brake }, 30, t1 * 1000, 16.7, 1, 1, true, campFlipBurnOn(C)) - campFxEmitPuffs(F0, pu, {}, 30, t1 * 1000, 16.7, 1, 1, true, true);
  }
  if (hs) m1storyHaleShip = hs;
  return Object.assign(R, { x: u.x, y: u.y, vx: u.vx, vy: u.vy, rot: u.rot, sp: Math.hypot(u.vx, u.vy), th: S.boost.th }); };
  window.__down = () => ({ brake: true, reverse: true });`);
prep(g); prep(off);
const r3 = v => Math.round(v * 1000) / 1000;

check('1 the switch is ON in the table with its numbers (on 1, turn 1.3, cone 25, time 0.5, min 6); a node game that did not ask has it off', J('[CAMP.flags.flipburn, CAMP.flipburn.on, CAMP.flipburn.turn, CAMP.flipburn.cone, CAMP.flipburn.time, CAMP.flipburn.min]').join() === 'true,1,1.3,25,0.5,6' && J('CAMP.flags.flipburn', off) === false);
check('2 on in the lab, off in a plain mission (as the other handling rules), on in every battle at on 2, off at on 0 and with the flag off', J(`[campFlipBurnOn({ lab: {} }), campFlipBurnOn({}), campFlipBurnOn(null), (CAMP.flipburn.on = 2, campFlipBurnOn({})), (CAMP.flipburn.on = 0, campFlipBurnOn({ lab: {} })), (CAMP.flipburn.on = 1, CAMP.flags.flipburn = false, campFlipBurnOn({ lab: {} })), (CAMP.flags.flipburn = true, 1)]`).join() === 'true,false,false,true,false,false,1');
const rule = (u, inp, C) => J(`(() => { const u = ${JSON.stringify(u)}, S = {}; const r = campFlipBurn(${C || '{ lab: {} }'}, u, S, ${JSON.stringify(inp)}, 3.6, 480, 1 / 60); return { r, u, fb: S.fb }; })()`);
{ const a = rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true });
  check('3 the rule, nose-on at 480: he turns at 1.3 times his rate, no burn yet, no speed lost', a.r && a.r.act === true && a.r.burn === false && Math.abs(Math.abs(a.u.rot) - 3.6 * 1.3 / 60) < 1e-9 && a.u.vx === 480 && a.fb === true, JSON.stringify(a));
  const b = rule({ rot: Math.PI, vx: 480, vy: 0 }, { brake: true, reverse: true });
  check('4 tail on his flight: the engine burns along the nose, 480 px/s in 0.5 s (16 px/s a step)', b.r.burn === true && Math.abs(b.u.vx - 464) < 1e-6 && Math.abs(b.u.vy) < 1e-6, JSON.stringify(b));
  const c = rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true, turn: -1 }), d = rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true, turn: 1 });
  check('5 nose-on, a turn key held picks the side he flips to', c.u.rot < 0 && d.u.rot > 0);
  const e = rule({ rot: Math.PI, vx: 5, vy: 0 }, { brake: true, reverse: true }), f = rule({ rot: Math.PI, vx: 10, vy: 0 }, { brake: true, reverse: true });
  check('6 nearly stopped: the speed is zero, the engine is out, he is not turned; and a burn never goes through the stop', e.r.act === false && e.r.burn === false && e.u.vx === 0 && e.u.rot === Math.PI && f.u.vx === 0 && f.u.vy === 0, JSON.stringify([e, f]));
  const no = [rule({ rot: 0, vx: 480, vy: 0 }, { brake: true }), rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true, thrust: 1 }), rule({ rot: 0, vx: 480, vy: 0 }, {}), rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true }, `{ lab: {}, fq: { wrote: '[1]' } }`), rule({ rot: 0, vx: 480, vy: 0 }, { brake: true, reverse: true }, '{}')];
  check('7 not his hand on DOWN alone (the autopilot\'s brake, UP held with it, no key, a stick the fleet orders write, a plain mission): nothing is touched', no.every(x => x.r === null && x.u.rot === 0 && x.u.vx === 480)); }

const hale = J(`__fb({ hale: true, v0: 480, rot: 0, secs: 2.5, inp: __down })`), wren = J(`__fb({ v0: 480, rot: 0, secs: 2.5, inp: __down })`);
const haleOld = J(`__fb({ hale: true, v0: 480, rot: 0, secs: 2.5, inp: __down })`, off), wrenOld = J(`__fb({ v0: 480, rot: 0, secs: 2.5, inp: __down })`, off);
console.log(`     stop from 480 px/s, nose-on: Hale's ship ${haleOld.stopAt.toFixed(2)} s -> ${hale.stopAt.toFixed(2)} s (flip done ${hale.flipAt.toFixed(2)}, engine lit ${hale.burnAt.toFixed(2)}, ${Math.round(hale.x)} px), the plain fighter ${wrenOld.stopAt.toFixed(2)} s -> ${wren.stopAt.toFixed(2)} s (${Math.round(wren.x)} px; it was ${Math.round(wrenOld.x)} px)`);
check('8 flown in the lab, Hale\'s ship: the flip completes (the tail within 5 degrees of his flight) and the stop from cruise takes 0.8 to 1.2 s', hale.flipAt !== null && hale.flipAt < 0.7 && hale.stopAt >= 0.8 && hale.stopAt <= 1.2, JSON.stringify([hale.flipAt, hale.burnAt, hale.stopAt]));
check('9 the plain fighter too: 0.8 to 1.2 s (it was over 1.4 s)', wren.stopAt >= 0.8 && wren.stopAt <= 1.2 && wrenOld.stopAt > 1.4 && wren.flipAt !== null, JSON.stringify([wren.flipAt, wren.stopAt, wrenOld.stopAt]));
check('10 the engine lights only with the tail within the cone of his flight, and it is the MAIN engine: the rear flame\'s number rises, and the 3D look\'s exhaust is told', hale.offMax <= 25.001 && wren.offMax <= 25.001 && hale.burnAt < hale.stopAt && hale.thMax > 0.9 && haleOld.thMax === 0 && J(`[look3dPush({ cockpit: { fbb: true } }, { thrust: 0 }), look3dPush({ cockpit: { fbb: false } }, { thrust: 0 }), look3dPush({ cockpit: {} }, { thrust: 1 })]`).join() === '1,0,1' && hale.fbbSeen === true && haleOld.fbbSeen === false, JSON.stringify([hale.offMax, wren.offMax, hale.thMax]));
check('11 he ends tail-first (his nose where he came from), stopped, and DOWN still held for a second and a half never moves him back', Math.abs(Math.abs(hale.rot) - Math.PI) < 0.09 && hale.sp === 0 && hale.backMax <= 0 && wren.backMax <= 0 && hale.x > 0, JSON.stringify([hale.rot, hale.sp, hale.backMax, hale.x]));
check('12 stopped, the engine goes out (the flame\'s number falls away)', hale.th < 0.01, hale.th);
check('13 NO FORWARD JET: the brake\'s flames and its puffs draw nothing through the whole stop; with the switch off they did', hale.flames === 0 && hale.puffs === 0 && wren.flames === 0 && wren.puffs === 0 && haleOld.flames > 20 && haleOld.puffs > 4, JSON.stringify([hale.flames, hale.puffs, haleOld.flames, haleOld.puffs]));
check('14 and none for the autopilot\'s brake or a backing-up ship either, where the switch is on', J(`[campBrakeFlamesWant({ vx: 300, vy: 0, rot: 0 }, { brake: true }, { lab: {} }), (CAMP.flags.fluid = true, campBrakeFlamesWant({ vx: -20, vy: 0, rot: 0 }, { brake: true, reverse: true }, { lab: {} })), (CAMP.flags.fluid = false, 1)]`).join() === ',,1' && J(`campBrakeFlamesWant({ vx: 300, vy: 0, rot: 0 }, { brake: true }, {}) !== null`) === true);
check('15 the docking\'s nose jets and the bay film\'s nose puffs are skipped where it is on (the page: on 2 here)', J(`(() => { CAMP.flipburn.on = 2; const u = { x: 0, y: 0, rot: 0, v: 1, acc: -99, yaw: 0, slot: 0 }; const a = rbPuffs(u, 1).filter(p => !p.rcs && p.x > 0).length; CAMP.flipburn.on = 0; const b = rbPuffs(u, 1).filter(p => !p.rcs && p.x > 0).length; CAMP.flipburn.on = 1; return [a, b > 0]; })()`).join() === '0,true');
{ const side = J(`__fb({ hale: true, v0: 480, rot: Math.PI / 2, secs: 2, inp: __down })`), tail = J(`__fb({ hale: true, v0: 480, rot: Math.PI, secs: 2, inp: __down })`);
  check('16 already sideways or tail-first he stops sooner (tail-first: the half second of the burn alone)', side.stopAt < hale.stopAt && Math.abs(tail.stopAt - 0.5) < 0.04 && tail.backMax <= 0, JSON.stringify([side.stopAt, tail.stopAt])); }
{ const rel = J(`__fb({ hale: true, v0: 480, rot: 0, secs: 1.2, inp: (u, t) => t < 0.3 ? __down() : {} })`);
  check('17 DOWN let go in the flip: he is left as he is (the nose stays where the flip left it, no burn, nothing turns him back)', rel.stopAt === null && rel.burnAt === null && rel.sp > 200 && rel.rots.slice(4).every(a => a === rel.rots[4]) && Math.abs(rel.rots[4]) > 60 && Math.abs(rel.rots[4]) < 150, JSON.stringify([rel.sp, rel.rots])); }
{ const up = J(`(() => { CAMP.flags.nosegrip = true; const r = __fb({ hale: true, v0: 480, rot: 0, secs: 2, inp: (u, t) => t < 1 ? __down() : { thrust: 1 } }); CAMP.flags.nosegrip = false; return r; })()`);
  check('18 with the nose\'s grip on: the flip is the same, and UP after the stop flies him off along his nose (back the way he came)', Math.abs(up.stopAt - hale.stopAt) < 1e-9 && up.vx < -100 && Math.abs(up.vy) < 30, JSON.stringify([up.stopAt, up.vx, up.vy])); }
{ const lead = J(`(() => { const C = { cockpit: { fb: true } }, eye = { cockpit: true, vx: 400, vy: 0, rot: 2 }, a = { x: 0, y: 0 }, b = { x: 0, y: 0 }; CAMP.flags.camlead = true; campCamLeadAdd(a, C, eye, 0, 1000, 600, 0.12); C.cockpit.fb = false; campCamLeadAdd(b, C, eye, 0, 1000, 600, 0.12); CAMP.flags.camlead = false; return [a, b, campCamLeadAt(400, 0, 0, 480, 0, 1000, 600, 0.12)]; })()`);
  check('19 the view in a flip: its nose share looks along his flight, not round with the nose (no sideways swing); out of a flip it is as it was', lead[0].y === 0 && lead[0].x === lead[2].x && lead[1].y !== 0 && hale.fbSeen === true, JSON.stringify(lead)); }
const strip = r => JSON.stringify(Object.assign({}, r, { rots: 0 }));
check('20 a plain mission (no lab, no lane page) brakes the same with the switch on as off', J(`(() => { const C = campNew(1, [], { seed: 1 }); return campFlipBurnOn(C); })()`) === false);
g.run('CAMP.flags.flipburn = false');
check('21 the switch off in the lab is the brake of before, to the number: both ships, every recorded value', JSON.stringify(J(`__fb({ hale: true, v0: 480, rot: 0, secs: 2.5, inp: __down })`)) === JSON.stringify(haleOld) && JSON.stringify(J(`__fb({ v0: 480, rot: 0, secs: 2.5, inp: __down })`)) === JSON.stringify(wrenOld) && haleOld.fbSeen === false && r3(haleOld.stopAt) > 1.4, strip(haleOld));
g.run('CAMP.flags.flipburn = true');
{ const a = J(`__fb({ hale: true, v0: 480, rot: 0.4, secs: 1.5, inp: (u, t) => ({ thrust: t < 0.5 ? 1 : 0, turn: t < 0.3 ? 1 : 0, strafe: t > 1 ? 1 : 0 }) })`), b = J(`__fb({ hale: true, v0: 480, rot: 0.4, secs: 1.5, inp: (u, t) => ({ thrust: t < 0.5 ? 1 : 0, turn: t < 0.3 ? 1 : 0, strafe: t > 1 ? 1 : 0 }) })`, off);
  check('22 with DOWN never pressed the flight is the same with the switch on as off, to the number', JSON.stringify(a) === JSON.stringify(b), strip(a)); }
check('23 no error was logged', g.errors.length === 0 && off.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
