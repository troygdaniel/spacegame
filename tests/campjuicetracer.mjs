// smoke: the short bright tail on the shots of the fighter he flies (src/campjuicetracer.js, night of 18 Dec 2026): only his shots, along their flight, never back past his ship, the same size on the screen with the view out, none for the wing, the turrets, a hostile, a beam or a ladder shot, off with the switch, ?mytracer=0 or ?juice=0; nothing of the sim written, the same battle with it on and off (plain Node, no Chrome)
// Run: node tests/campjuicetracer.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.mytracer') === true && J(`CAMPJUICE.parts.some(p => p.id === 'mytracer' && p.flag === 'mytracer')`) === true && J(`campJuiceOn('mytracer')`) === true);
g.run(`window.M = { id: 'f1', x: 0, y: 0 }; window.B = o => Object.assign({ x: 200, y: 0, vx: 900, vy: 0, rot: 0, team: 'earth', from: 'f1' }, o || {});`);
check('2 his shot well out: a tail of the full length straight behind it along its flight', J('campJuiceTracerSeg(B(), M, 1)').x1 === 200 - J('CAMPJTRACER.len') && J('campJuiceTracerSeg(B(), M, 1)').y1 === 0 && J('(() => { const q = campJuiceTracerSeg(B({ x: 0, y: 200, vx: 0, vy: 700 }), M, 1); return Math.abs(q.x1) < 1e-9 && Math.abs(q.y1 - (200 - CAMPJTRACER.len)) < 1e-9; })()') === true);
check('3 a shot just fired has a short tail that stops clear of his ship, or none', J('(() => { const K = CAMPJTRACER, q = campJuiceTracerSeg(B({ x: K.clear + 10 }), M, 1); return Math.abs((q.x0 - q.x1) - 10) < 1e-9; })()') === true && J('campJuiceTracerSeg(B({ x: 13 }), M, 1)') === null && J('campJuiceTracerSeg(B({ x: 0 }), M, 1)') === null);
check('4 with the view out the tail is longer in the world: the same on the screen', J('(() => { const q = campJuiceTracerSeg(B({ x: 400 }), M, 2); return q.x0 - q.x1; })()') === 2 * J('CAMPJTRACER.len'));
check('5 a shot that stands still takes its heading', J('(() => { const q = campJuiceTracerSeg(B({ vx: 0, vy: 0, rot: Math.PI / 2, x: 0, y: 300 }), M, 1); return Math.abs(q.x1) < 1e-9 && q.y1 < 300; })()') === true);
check('6 not his: a wingman\'s, a hostile\'s, a dead shot, a beam, a ladder shot, nobody flown', J(`[B({ from: 'f2' }), B({ team: 'alien' }), B({ dead: true }), B({ beam: true }), B({ tier: 2 })].map(b => campJuiceTracerSeg(b, M, 1))`).every(x => x === null) && J('campJuiceTracerSeg(B(), null, 1)') === null && J('campJuiceTracerIs(B({ tier: 1 }), M)') === true);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.lines = []; window.G0 = { clear() { lines.length = 0; return this; }, lineStyle(w, c, a) { this.ls = [w, c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.ls[1], this.ls[0]]); return this; } };
  ['fillStyle', 'fillCircle', 'strokeCircle', 'fillTriangle', 'fillRect', 'strokeRect', 'beginPath', 'arc', 'strokePath', 'moveTo', 'lineTo', 'fillPath', 'closePath'].forEach(k => { G0[k] = function () { return this; }; });
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S); S.juiceG = G0;
  ['wingtrails', 'hullsmoke', 'foetell', 'hitmark'].forEach(k => { CAMP.flags[k] = false; }); /* (other pieces draw lines too: off here so the lines counted are this piece's) */
  C.bullets.length = 0; window.mk = (from, team, d) => campBullet(C, { id: from.id, x: from.x + d, y: from.y, vx: 0, vy: 0 }, 0, 900, 1, 900, team, 0);`);
check('7 the real sim\'s own shots: two of his and one of a wingman\'s in flight: two tails (a wide line and a thin one each), none for the wingman\'s', (g.run(`mk(me, 'earth', 120); mk(me, 'earth', 220); const w = mk(mate, 'earth', 150); window.snap = JSON.stringify(C); campJuiceFrame(S, 16);`), J('S.juice.tracer.n') === 2 && J('lines.length') === 4 && J('lines.every(l => l[4] === CAMPJTRACER.color)') && J('lines[0][5] > lines[2][5]') && J('lines.every(l => Math.abs(l[1] - me.y) < 1e-6)')));
check('8 none in the cruiser, none with the switch off, ?mytracer=0 or ?juice=0', (g.run(`window.cp = C.cockpit; C.cockpit = null; campJuiceFrame(S, 16); window.a = lines.length; C.cockpit = cp; CAMP.flags.mytracer = false; campJuiceFrame(S, 16); window.b = lines.length; CAMP.flags.mytracer = true; location = { search: '?mytracer=0' }; campJuiceFrame(S, 16); window.c = lines.length; location = { search: '?juice=0' }; campJuiceFrame(S, 16); window.d = lines.length; location = { search: '' }; campJuiceFrame(S, 16);`), J('[a, b, c, d, lines.length].join()') === '0,0,0,0,4'));
check('9 at most the cap in a frame', (g.run('for (let i = 0; i < 60; i++) mk(me, "earth", 100 + i * 5); campJuiceFrame(S, 16);'), J('S.juice.tracer.n') === J('CAMPJTRACER.cap')));
check('10 the sim is not written by drawing (the shots this test made are taken out again)', (g.run('C.bullets.length = 3;'), g.run('JSON.stringify(C)') === g.run('snap')));
check('11 the same battle with the piece on and off: 600 ticks with a fighter flown and firing, every event and frame passed to the hook, end in the same state', J(`(() => { const run = on => { CAMP.flags.mytracer = on; const C2 = campNew('lab', [], { seed: 5 }); campStep(C2, 2); const f = C2.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C2, f.id); for (let i = 0; i < 3; i++) campSpawn(C2, 'raider', f.x + 260 + 40 * i, f.y + 30 * i); C2.cockpit.input.fire = true;
  const S2 = { camp: C2, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S2); S2.juiceG = G0; let drew = 0;
  for (let i = 0; i < 600; i++) { campStep(C2, 1 / 30); C2.events.forEach(e => campJuiceEvent(S2, e)); C2.events.length = 0; campJuiceFrame(S2, 33); drew += S2.juice.tracer.n; } return [JSON.stringify(C2), drew]; }; const a = run(true), b = run(false); CAMP.flags.mytracer = true; return a[0] === b[0] && a[0].length > 1000 && a[1] > 0 && b[1] === 0; })()`) === true);
const code = readFileSync(ROOT + '/src/campjuicetracer.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('12 the file makes no sound, shakes nothing and writes nothing to a shot or a ship', !/\bsfx\(|\btone\(|\bburst\(|\.shake\(|\.hp\s*[-+]?=[^=]|b\.\w+\s*=[^=]/.test(code));
check('13 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'mytracer').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
