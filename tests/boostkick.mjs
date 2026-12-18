// smoke: the boost kicks (src/campboostkick.js, night of 17 Dec 2026): the switch, the kick on the step the boost lights, its cool-down, the whole push while it burns, the store and the top speed untouched, the picture's piece, and the off switch flies as before
// Run: node tests/boostkick.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ boostkick: 'table' }), off = nodeGame(), J = (e, G = g) => JSON.parse(G.run(`JSON.stringify(${e}) ?? 'null'`));
const prep = G => G.run(`campLabEnsure(); window.__mk = (lab) => { CAMP.flags.cockpit = true; const C = campNew(lab ? 'lab' : 1, [], { seed: 1 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = 0; u.vy = 0;
  C.ships.forEach(s => { if (s.team !== 'earth') { s.x = 90000; s.y = 90000; } }); C.events.length = 0; return [C, u]; };
  window.__fly = (lab, inpf, secs) => { const [C, u] = __mk(lab); let kicks = 0; for (let i = 0; i < Math.round(secs * 60); i++) { Object.assign(C.cockpit.input, inpf(i / 60)); campStep(C, 1 / 60); kicks += C.events.filter(e => e.type === 'boostkick').length; C.events.length = 0; }
    return { sp: Math.round(Math.hypot(u.vx, u.vy) * 100) / 100, x: Math.round(u.x * 100) / 100, en: Math.round(C.cockpit.boost.en * 1000) / 1000, kicks, vmax: C.cockpit.vmax }; };`);
prep(g); prep(off);
const B = `() => ({ thrust: 1, boost: true })`;
check('1 the switch is ON in the table with its numbers (on 1, kick 160, cool 1.5); a node game that did not ask has it off', J('[CAMP.flags.boostkick, CAMP.boostkick.on, CAMP.boostkick.kick, CAMP.boostkick.cool]').join() === 'true,1,160,1.5' && J('CAMP.flags.boostkick', off) === false);
check('2 on in the lab, off in a plain mission, on in every battle at on 2, off at on 0 and with the flag off', J(`[campBoostKickOn({ lab: {} }), campBoostKickOn({}), (CAMP.boostkick.on = 2, campBoostKickOn({})), (CAMP.boostkick.on = 0, campBoostKickOn({ lab: {} })), (CAMP.boostkick.on = 1, CAMP.flags.boostkick = false, campBoostKickOn({ lab: {} })), (CAMP.flags.boostkick = true, 1)]`).join() === 'true,false,true,false,false,1');
{ const r = J(`(() => { const C = { lab: {}, t: 5000, events: [] }, u = { id: 'f', rot: Math.PI / 2, vx: 10, vy: 0, x: 1, y: 2 }, S = { boost: { flare: 0 } }; const a = campBoostKick(C, u, S, true), b = campBoostKick(C, u, S, true); return [a, b, Math.round(u.vx), Math.round(u.vy), S.boost.flare, C.events.length, C.events[0].type, C.events[0].id]; })()`);
  check('3 the rule: the step the boost lights he is thrown kick px/s along the nose, once (a held boost does not kick again), the flame flares and one event says so', r.join() === '160,0,10,160,1,1,boostkick,f', r.join()); }
check('4 the cool-down: let go and lit again inside 1.5 s is no second kick; after it, it is', J(`(() => { const C = { lab: {}, t: 5000, events: [] }, u = { id: 'f', rot: 0, vx: 0, vy: 0 }, S = {}; const o = [campBoostKick(C, u, S, true)]; campBoostKick(C, u, S, false); C.t += 1000; o.push(campBoostKick(C, u, S, true)); campBoostKick(C, u, S, false); C.t += 600; o.push(campBoostKick(C, u, S, true)); return o; })()`).join() === '160,0,160');
check('5 a stick the autopilot writes gets no kick and no whole push; no boost, no whole push', J(`[campBoostKick({ lab: {}, t: 0, events: [], fq: { wrote: '[1]' } }, { rot: 0 }, {}, true), campBoostKickPush({ lab: {}, fq: { wrote: '[1]' } }, {}, true, 0.3, 1), campBoostKickPush({ lab: {} }, {}, false, 0.3, 1), campBoostKickPush({ lab: {} }, {}, true, 0.3, 1), campBoostKickPush({}, {}, true, 0.3, 1)]`).join() === '0,0.3,0.3,1,0.3');
const on = J(`__fly(true, ${B}, 0.5)`), was = J(`__fly(true, ${B}, 0.5)`, off);
check('6 flown in the lab: Shift with UP from a standstill is over 700 px/s after half a second (it was under 300), with one kick', on.sp > 700 && was.sp < 300 && on.kicks === 1 && was.kicks === 0, on.sp + ' / ' + was.sp);
check('7 the store drains the same and the top speed is the boost\'s own 800: nothing is made past it', on.en === was.en && on.vmax === 800 && J(`__fly(true, ${B}, 2)`).sp <= 800.001, on.en + ' / ' + was.en);
check('8 UP alone (no Shift) is the engine of before, to the number', JSON.stringify(J('__fly(true, () => ({ thrust: 1 }), 1)')) === JSON.stringify(J('__fly(true, () => ({ thrust: 1 }), 1)', off)));
check('9 a plain mission (no lab, no lane page) boosts the same with the switch on as off', JSON.stringify(J(`__fly(false, ${B}, 1)`)) === JSON.stringify(J(`__fly(false, ${B}, 1)`, off)));
check('10 hammering Shift five times in two seconds is one kick, then one more after the cool-down', J(`__fly(true, t => ({ thrust: 1, boost: Math.floor(t * 5) % 2 === 0 }), 2)`).kicks === 2);
check('11 the picture is a piece of the juice hook, with the streaks\' own clock: there at 0 ms, fading, gone at 200', J(`[!!CAMPJUICE.parts.find(p => p.id === 'boostkick' && p.flag === 'boostkick'), campBoostKickFxAt(0).a, campBoostKickFxAt(100).a, campBoostKickFxAt(200), campBoostKickFxAt(-1)]`).join() === 'true,1,0.5,,');
{ const src = (await import('node:fs')).readFileSync(new URL('../src/campboostkick.js', import.meta.url), 'utf8'), part = src.slice(src.indexOf('campJuicePart({'));
  check('12 the picture writes nothing to the sim: no ship\'s speed, place or store is set in the piece', !/\b(vx|vy|rot|hp|en)\s*[-+*]?=[^=]/.test(part) && !/setFollowOffset/.test(src)); }
check('13 the switch off in the lab is the boost of before, to the number', (g.run('CAMP.flags.boostkick = false'), JSON.stringify(J(`__fly(true, ${B}, 0.5)`)) === JSON.stringify(was)));
check('14 no error was logged', g.errors.length === 0 && off.errors.length === 0, JSON.stringify(g.errors).slice(0, 200));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
