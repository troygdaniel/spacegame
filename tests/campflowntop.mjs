// smoke: the fighter he flies is drawn over the ships of his own side (src/campflowntop.js, night card space-game-night-critic2-12dec): its picture's layer is lifted over the wing's and the transport's and under the cruiser's, put back when he leaves it or the switch goes off, a picture lifted higher by the launch is left alone; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campflowntop.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (View) with its words', J('CAMP.flags.flowntop') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'flowntop' && r.kind === 'flag' && r.flag === 'flowntop' && r.group === 'view')`) && J(`uiText('camp.ui.tune.row.flowntop')`) === 'My fighter over friendly ships');
check('2 the layer: over his side\'s ships (4) and the hostiles (3), under the cruiser (5)', J('CAMPFLOWNTOP.depth') > 4 && J('CAMPFLOWNTOP.depth') < 4.5);
check('3 a picture on a lower layer is lifted; one there already, or lifted higher (the launch), is left alone', J('campFlownTopDepth(4)') === J('CAMPFLOWNTOP.depth') && J('campFlownTopDepth(3)') === J('CAMPFLOWNTOP.depth') && J('campFlownTopDepth(CAMPFLOWNTOP.depth)') === null && J('campFlownTopDepth(5.8)') === null && J('campFlownTopDepth(undefined)') === null);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.mk = d => ({ depth: d, setDepth(x) { this.depth = x; return this; } });
  window.S = { camp: C, mode: 'play', add: {}, cameras: { main: { zoom: 1 } }, sp: {} }; S.sp[me.id] = mk(4); S.sp[mate.id] = mk(4); S.sp[C.carrier.id] = mk(5); campJuiceReset(S);`);
check('4 a frame: his picture is over the wingman\'s and under the cruiser\'s; nobody else\'s moved', (g.run('campJuiceFrame(S, 16);'), J('S.sp[me.id].depth') === J('CAMPFLOWNTOP.depth') && J('S.sp[mate.id].depth') === 4 && J('S.sp[C.carrier.id].depth') === 5));
check('5 the launch lifts his picture higher and puts back what it found: it is left alone meanwhile', (g.run('const d0 = S.sp[me.id].depth; S.sp[me.id].setDepth(5.8); campJuiceFrame(S, 16); window.mid = S.sp[me.id].depth; S.sp[me.id].setDepth(d0); campJuiceFrame(S, 16);'), J('mid') === 5.8 && J('S.sp[me.id].depth') === J('CAMPFLOWNTOP.depth')));
check('6 he takes the other fighter: the first goes back to its own layer, the new one is lifted', (g.run('campCockpitTake(C, mate.id); campJuiceFrame(S, 16);'), J('S.sp[me.id].depth') === 4 && J('S.sp[mate.id].depth') === J('CAMPFLOWNTOP.depth')));
check('7 in the cruiser nothing is lifted', (g.run('window.cp = C.cockpit; C.cockpit = null; campJuiceFrame(S, 16);'), J('S.sp[mate.id].depth') === 4 && J('S.sp[me.id].depth') === 4 && J('S.sp[C.carrier.id].depth') === 5));
check('8 the switch off, ?flowntop=0 and ?juice=0 each put it back', (g.run('C.cockpit = cp; campJuiceFrame(S, 16); window.a = S.sp[mate.id].depth; CAMP.flags.flowntop = false; campJuiceFrame(S, 16); window.b = S.sp[mate.id].depth; CAMP.flags.flowntop = true; campJuiceFrame(S, 16); window.c = S.sp[mate.id].depth; location = { search: "?flowntop=0" }; campJuiceFrame(S, 16); window.d = S.sp[mate.id].depth; location = { search: "" }; campJuiceFrame(S, 16); window.e = S.sp[mate.id].depth; location = { search: "?juice=0" }; campJuiceFrame(S, 16); window.f = S.sp[mate.id].depth; location = { search: "" };'), J('[a, b, c, d, e, f]').join() === [4.4, 4, 4.4, 4, 4.4, 4].map(x => x === 4.4 ? J('CAMPFLOWNTOP.depth') : x).join()));
check('9 a ship with no picture yet (the frame before the scene makes it) is no error', (g.run('const k = S.sp[mate.id]; delete S.sp[mate.id]; campJuiceFrame(S, 16); S.sp[mate.id] = k; campJuiceFrame(S, 16);'), J('S.sp[mate.id].depth') === J('CAMPFLOWNTOP.depth')));
check('10 the sim is not written by a frame of it, on or off', J(`(() => { const a = JSON.stringify(C); campJuiceFrame(S, 16); CAMP.flags.flowntop = false; campJuiceFrame(S, 16); CAMP.flags.flowntop = true; campJuiceFrame(S, 16); return a === JSON.stringify(C); })()`) === true);
const code = readFileSync(ROOT + '/src/campflowntop.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('11 the file makes no sound, shakes nothing and writes nothing to a ship of the sim', !/\bsfx\(|\btone\(|\bburst\(|\.shake\(|\.hp\s*[-+]?=[^=]|battleSound|\.(x|y|vx|vy|rot)\s*[-+]?=[^=]/.test(code));
check('12 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'flowntop').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
