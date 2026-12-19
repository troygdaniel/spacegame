// smoke: the low hull warning of the fighter he flies (src/campjuicewarn.js, night of 18 Dec 2026): once as the hull drops under a third, once more under a sixth, not again until it has mended above the mark, nothing for a fighter taken over hurt, off with the switch, ?hullwarn=0 or ?juice=0; nothing of the sim written, the same battle with it on and off (plain Node, no Chrome)
// Run: node tests/campjuicewarn.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.hullwarn') === true && J(`CAMPJUICE.parts.some(p => p.id === 'hullwarn' && p.flag === 'hullwarn')`) === true && J(`campJuiceOn('hullwarn')`) === true);
check('2 the level rises at each mark on the way down', J('[1, 0.5, 0.34, 0.33, 0.2, 0.17, 0.16, 0.01].map(f => campJuiceWarnLevel(f, 0)).join("")') === '00011122');
check('3 on the way up a level is kept until the hull is `back` above its mark; a dead ship keeps what it had', J('[campJuiceWarnLevel(0.2, 2), campJuiceWarnLevel(0.26, 2), campJuiceWarnLevel(0.36, 1), campJuiceWarnLevel(0.36, 2), campJuiceWarnLevel(0.42, 1), campJuiceWarnLevel(0.9, 2), campJuiceWarnLevel(0, 1), campJuiceWarnLevel(0, 0)].join("")') === '21110010');
check('4 the step sounds a level once: down through both marks, hovering at the line, mended and down again', J(`(() => { const S = { id: null, lvl: 0 }, out = []; [1, 0.8, 0.3, 0.31, 0.34, 0.3, 0.15, 0.2, 0.15, 0.6, 0.3, 0.1].forEach(f => out.push(campJuiceWarnStep(S, 'a', f))); return out.join(''); })()`) === '001000200012');
check('5 a fighter taken over already hurt says nothing, and nothing with no fighter', J(`(() => { const S = { id: 'a', lvl: 0 }; return [campJuiceWarnStep(S, 'b', 0.1), campJuiceWarnStep(S, 'b', 0.1), campJuiceWarnStep(S, null, 1), campJuiceWarnStep(S, 'b', 0.2), campJuiceWarnStep(null, 'b', 0.1)].join(''); })()`) === '00000');
check('6 a first warning falls, the second is three pips and higher', J('CAMPJWARN.notes[0].length === 2 && CAMPJWARN.notes[0][0][0] > CAMPJWARN.notes[0][1][0] && CAMPJWARN.notes[1].length === 3 && CAMPJWARN.notes[1][0][0] > CAMPJWARN.notes[0][0][0]') === true);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.G0 = { clear() { return this; } }; ['lineStyle', 'fillStyle', 'fillCircle', 'strokeCircle', 'lineBetween', 'fillTriangle', 'fillRect', 'strokeRect', 'beginPath', 'arc', 'strokePath', 'moveTo', 'lineTo', 'fillPath', 'closePath'].forEach(k => { G0[k] = function () { return this; }; });
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S); S.juiceG = G0; window.fr = () => campJuiceFrame(S, 16);`);
const snap = g.run('window.hp0 = me.hp; JSON.stringify(C)');
check('7 whole hull: frames pass and nothing sounds', (g.run('fr(); fr();'), J('S.juice.warn.n') === 0));
check('8 under a third: once, and not again while it stays there', (g.run('me.hp = me.maxHp * 0.3; fr(); fr(); me.hp = me.maxHp * 0.25; fr();'), J('S.juice.warn.n') === 1 && J('S.juice.warn.last') === 1));
check('9 under a sixth: the sharper one, once', (g.run('me.hp = me.maxHp * 0.1; fr(); fr();'), J('S.juice.warn.n') === 2 && J('S.juice.warn.last') === 2));
check('10 mended whole and hurt again: it warns again', (g.run('me.hp = me.maxHp; fr(); me.hp = me.maxHp * 0.3; fr();'), J('S.juice.warn.n') === 3 && J('S.juice.warn.last') === 1));
check('11 not in the cruiser; not on a card (the scene is not in play); not with the switch off, ?hullwarn=0 or ?juice=0; and coming back on with the hull low says nothing', (g.run(`me.hp = me.maxHp; fr(); window.n0 = S.juice.warn.n; window.cp = C.cockpit; C.cockpit = null; me.hp = 1; fr(); C.cockpit = cp; me.hp = me.maxHp; fr();
  S.mode = 'won'; me.hp = 1; fr(); S.mode = 'play'; fr(); me.hp = me.maxHp; fr();
  CAMP.flags.hullwarn = false; me.hp = 1; fr(); CAMP.flags.hullwarn = true; fr(); me.hp = me.maxHp; fr();
  location = { search: '?hullwarn=0' }; me.hp = 1; fr(); location = { search: '?juice=0' }; fr(); location = { search: '' }; fr(); me.hp = me.maxHp; fr();`), J('S.juice.warn.n === n0')));
check('12 the sim is not written by any of it (the hull this test moved is put back)', g.run('me.hp = hp0; JSON.stringify(C)') === snap);
check('13 the same battle with the piece on and off: 600 ticks with a fighter flown under fire, every event and frame passed to the hook, end in the same state', J(`(() => { const run = on => { CAMP.flags.hullwarn = on; const C2 = campNew('lab', [], { seed: 5 }); campStep(C2, 2); const f = C2.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C2, f.id); for (let i = 0; i < 3; i++) campSpawn(C2, 'raider', f.x + 260 + 40 * i, f.y + 30 * i);
  const S2 = { camp: C2, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S2); S2.juiceG = G0;
  for (let i = 0; i < 600; i++) { campStep(C2, 1 / 30); C2.events.forEach(e => campJuiceEvent(S2, e)); C2.events.length = 0; campJuiceFrame(S2, 33); } return JSON.stringify(C2); }; const a = run(true), b = run(false); CAMP.flags.hullwarn = true; return a === b && a.length > 1000; })()`) === true);
const code = readFileSync(ROOT + '/src/campjuicewarn.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('14 the file shakes nothing, draws nothing and writes nothing to a ship', !/\.shake\(|\.hp\s*[-+]?=[^=]|lineStyle|fillStyle/.test(code));
check('15 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'hullwarn').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
