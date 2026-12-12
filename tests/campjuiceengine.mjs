// smoke: the Campaign's engine sound (src/campjuiceengine.js, the night feel pass): the hum follows the burn and the boost, the pitch the speed, the fighter is higher than the cruiser, the brake hisses only while the ship drifts with no thrust, silent out of play, the switch, nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuiceengine.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const mix = v => J(`campJuiceEngineMix(${JSON.stringify(v)})`);

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (Systems) with its words', J('CAMP.flags.enginehum') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'enginehum' && r.kind === 'flag' && r.flag === 'enginehum' && r.group === 'systems')`) && J(`uiText('camp.ui.tune.row.enginehum')`) === 'Engine hum and brake hiss');
const idle = mix({ th: 0, boost: 0, brake: false, turn: 0, strafe: 0, speed: 0, top: 300 }), half = mix({ th: 0.5, boost: 0, speed: 100, top: 300 }), full = mix({ th: 1, boost: 0, speed: 300, top: 300 }), bst = mix({ th: 1, boost: 1, speed: 300, top: 300 });
check('2 at rest with no key every level is 0', idle.out === 0 && idle.brk === 0 && idle.rcs === 0);
check('3 the hum builds with the burn and the boost adds to it and opens the filter', half.out > 0 && full.out > half.out && bst.out > full.out && bst.cut > full.cut && full.cut > half.cut && full.rush > half.rush);
check('4 the pitch rises with the burn and with the speed', full.f > half.f && mix({ th: 1, speed: 0, top: 300 }).f < full.f);
check('5 it is quieter than the Long Haul\'s engine (0.2 at full boost) and nothing is louder than the hum', bst.out < 0.2 && J('CAMPJENG.brk') < J('CAMPJENG.out') && J('CAMPJENG.rcs') < J('CAMPJENG.brk'));
check('6 the fighter is pitched higher than the cruiser at every burn', [0, 0.5, 1].every(th => mix({ th, speed: 100, top: 300, fighter: true }).f > mix({ th, speed: 100, top: 300 }).f));
const b1 = mix({ th: 0, brake: true, speed: 300, top: 300 }), b2 = mix({ th: 0, brake: true, speed: 60, top: 300 }), b3 = mix({ th: 0, brake: true, speed: 2, top: 300 }), b4 = mix({ th: 1, thrust: 1, brake: true, speed: 300, top: 300 }), b5 = mix({ th: 0.6, thrust: 0, brake: true, speed: 300, top: 300 });
check('7 the brake hisses hardest at full speed, still audibly while it drifts slowly, not at the stop, not while thrust is held, and at once when Down follows Up (the burn still fading)', b1.brk > b2.brk && b2.brk > 0 && b3.brk === 0 && b4.brk === 0 && b1.out === 0 && b5.brk > 0);
check('8 a turn or a slide is a thin hiss; no stick, none', mix({ turn: -1 }).rcs > 0 && mix({ strafe: 1 }).rcs > 0 && mix({ turn: 0, strafe: 0 }).rcs === 0);
check('9 nothing to read (out of play) is silence, and odd numbers never give NaN', (() => { const m = mix(null); return m.out === 0 && m.brk === 0 && m.rcs === 0 && Object.values(mix({ th: 'x', boost: undefined, speed: NaN, top: 0, turn: null })).every(Number.isFinite); })());

console.log('B. in a scene');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2);
  window.calls = []; const P = name => ({ setTargetAtTime(v, t, k) { calls.push([name, v]); }, cancelScheduledValues() {}, value: 0 });
  window.mk = () => ({ ac: AC, master: AUD.master, out: { gain: P('out'), disconnect() {} }, brk: { gain: P('brk'), disconnect() {} }, rcs: { gain: P('rcs'), disconnect() {} }, flt: { frequency: P('cut') }, saw: { frequency: P('f') }, sub: { frequency: P('sub') }, rush: { frequency: P('rush') }, list: [] });
  window.S = { camp: C, mode: 'play', time: { now: 0 }, events: { once(n, f) { S.off = f; } } }; campJuiceReset(S); AC = { currentTime: 0 }; AUD.master = {}; AUD.ducked = false; G.muted = false; G.volume = 1; FX.vol = 1; S.juice.eng.nodes = mk();
  window.tick = () => { calls.length = 0; S.time.now += 100; campJuiceFrame(S, 16); return Object.fromEntries(calls); };`);
const snap = g.run('JSON.stringify(C)');
check('10 in play with the burn on the hum is set above 0, at the pitch of the ship he flies (the lab starts him in Hale\'s fighter: the fighter\'s table)', (g.run('window.th0 = campBoostHolder(C).th; campBoostHolder(C).th = 1;'), (() => { const t = J('tick()'), F = J(`CAMPJENG.f[campEye(C) === C.carrier ? 'cruiser' : 'fighter']`), sp = J('Math.min(1, Math.hypot(campEye(C).vx, campEye(C).vy) / campFeelTop(C, campEye(C)))'); return t.out > 0 && J('campEye(C) !== C.carrier') === true && Math.abs(t.f - (F[0] + F[1] + F[2] * sp)) < 1e-6; })()));
check('11 a retune comes no more often than every 60 ms', (g.run('calls.length = 0; S.time.now += 10; campJuiceFrame(S, 16);'), J('calls.length') === 0));
check('12 paused, on a result card, with the map open, or ducked: every level goes to 0', ['S.mode = "pause"', 'S.mode = "play"; C.result = "won"', 'C.result = null; S.mp = {}', 'S.mp = null; AUD.ducked = true'].every(st => { g.run(st); const t = J('tick()'); return t.out === 0 && t.brk === 0 && t.rcs === 0; }) && (g.run('AUD.ducked = false; C.result = null;'), J('tick().out') > 0));
check('12b with no sound context the frame does nothing and does not throw', (g.run('window.ac0 = AC; AC = null; S.juice.eng.nodes.ac = null; S.time.now += 100; calls.length = 0; campJuiceFrame(S, 16); AC = ac0; S.juice.eng.nodes = mk();'), J('calls.length') === 0 && J(`!CAMPJUICE.parts.find(p => p.id === 'enginehum').dead`) === true));
check('13 the switch off (or the scene ending) fades the loop out and lets it go', (g.run(`CAMP.flags.enginehum = false; S.time.now += 100; campJuiceFrame(S, 16); CAMP.flags.enginehum = true;`), J('S.juice.eng.nodes') === null) && (g.run('S.juice.eng.nodes = mk(); S.off();'), J('S.juice.eng.nodes') === null));
check('14 the sim is not written by any of it (the burn this test set is put back)', (g.run('campBoostHolder(C).th = th0;'), g.run('JSON.stringify(C)') === snap));
check('15 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'enginehum').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
