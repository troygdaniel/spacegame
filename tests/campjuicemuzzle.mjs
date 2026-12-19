// smoke: the flash at the nose when the fighter he flies fires (src/campjuicemuzzle.js, 19 Dec 2026): a star for HIS shot only, gone in two frames, turned every other shot, off with the switch, ?muzzle=0 or ?juice=0; nothing of the sim written, the same battle with it on and off (plain Node, no Chrome)
// Run: node tests/campjuicemuzzle.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.muzzle') === true && J(`CAMPJUICE.parts.some(p => p.id === 'muzzle' && p.flag === 'muzzle')`) === true && J(`campJuiceOn('muzzle')`) === true);
check('2 the star is full at once, shrinks, fades and is over after its time', J(`(() => { const K = CAMPJMUZZLE, a = campJuiceMuzzleAt(0), b = campJuiceMuzzleAt(K.ms / 2), c = campJuiceMuzzleAt(K.ms), d = campJuiceMuzzleAt(-1); return a.a === 1 && a.r === K.dot[0] && a.ray === K.ray[0] && b.a < 1 && b.a > 0 && b.r < a.r && b.ray < a.ray && c === null && d === null; })()`) === true);
check('3 every other shot is turned an eighth of a turn', J('[campJuiceMuzzleTurn(0), campJuiceMuzzleTurn(1), campJuiceMuzzleTurn(2)]').join() === [0, Math.PI / 4, 0].join());

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.lines = []; window.dots = []; window.G0 = { clear() { lines.length = 0; dots.length = 0; return this; }, lineStyle(w, c, a) { this.ls = [w, c, a]; return this; }, fillStyle(c, a) { this.fs = [c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.ls[1], this.ls[2]]); return this; }, fillCircle(x, y, r) { dots.push([x, y, r, this.fs[0], this.fs[1]]); return this; } };
  ['strokeCircle', 'fillTriangle', 'fillRect', 'strokeRect', 'beginPath', 'arc', 'strokePath', 'moveTo', 'lineTo', 'fillPath', 'closePath'].forEach(k => { G0[k] = function () { return this; }; });
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() { window.shook = true; } } } }; campJuiceReset(S); S.juiceG = G0;
  Object.keys(CAMP.flags).forEach(k => { if (CAMPJUICE.parts.some(p => p.flag === k && k !== 'muzzle')) CAMP.flags[k] = false; }); /* (the other pieces draw too: off here so what is counted is this piece's) */
  window.ev = e => campJuiceEvent(S, e); window.shot = (u, o) => ev(Object.assign({ type: 'wingshot', x: u.x, y: u.y, kind: u.kind, id: u.id }, o || {}));`);
const snap = g.run('window.t0 = C.t; JSON.stringify(C)');
check('4 his shot: a star ahead of his nose (two dots and four rays), nothing shaken', (g.run('shot(me); campJuiceFrame(S, 16);'), J('S.juice.muzzle.drawn') === 1 && J('dots.length') === 2 && J('lines.length') === 4 && J(`(() => { const d = dots[1], a = Math.atan2(d[1] - me.y, d[0] - me.x), far = Math.hypot(d[0] - me.x, d[1] - me.y); let da = a - me.rot; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; return Math.abs(da) < 1e-6 && far > (me.r || 8); })()`) === true && J('window.shook !== true')));
check('5 it is gone after its time, and a second shot lights it again, turned', (g.run('C.t += CAMPJMUZZLE.ms; campJuiceFrame(S, 16); window.gone = S.juice.muzzle.drawn; shot(me); campJuiceFrame(S, 16);'), J('gone') === 0 && J('S.juice.muzzle.drawn') === 1 && J('S.juice.muzzle.n') === 2));
check('6 not his: a wingman\'s shot, a ladder shot of a higher tier, a turret', (g.run(`C.t += 1000; window.n0 = S.juice.muzzle.n; shot(mate); shot(me, { tier: 2 }); ev({ type: 'turret', i: 0, x: 1, y: 1 }); campJuiceFrame(S, 16);`), J('S.juice.muzzle.n === n0') && J('S.juice.muzzle.drawn') === 0));
check('7 none in the cruiser, none with the switch off, ?muzzle=0 or ?juice=0', (g.run(`window.cp = C.cockpit; C.cockpit = null; shot(me); C.cockpit = cp; CAMP.flags.muzzle = false; shot(me); CAMP.flags.muzzle = true; location = { search: '?muzzle=0' }; shot(me); location = { search: '?juice=0' }; shot(me); location = { search: '' };`), J('S.juice.muzzle.n === n0')));
check('8 the sim is not written by any of it (the clock this test moved is put back)', g.run('C.t = t0; JSON.stringify(C)') === snap);
check('9 the same battle with the piece on and off: 600 ticks with a fighter flown and firing, every event and frame passed to the hook, end in the same state, and it drew only when on', J(`(() => { const run = on => { CAMP.flags.muzzle = on; const C2 = campNew('lab', [], { seed: 5 }); campStep(C2, 2); const f = C2.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C2, f.id); for (let i = 0; i < 3; i++) campSpawn(C2, 'raider', f.x + 260 + 40 * i, f.y + 30 * i); C2.cockpit.input.fire = true;
  const S2 = { camp: C2, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S2); S2.juiceG = G0; let drew = 0;
  for (let i = 0; i < 600; i++) { campStep(C2, 1 / 30); C2.events.forEach(e => campJuiceEvent(S2, e)); C2.events.length = 0; campJuiceFrame(S2, 33); drew += S2.juice.muzzle.drawn; } return [JSON.stringify(C2), drew]; }; const a = run(true), b = run(false); CAMP.flags.muzzle = true; return a[0] === b[0] && a[0].length > 1000 && a[1] > 0 && b[1] === 0; })()`) === true);
const code = readFileSync(ROOT + '/src/campjuicemuzzle.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('10 the file makes no sound, shakes nothing, draws no random number and writes nothing to a ship', !/\bsfx\(|\btone\(|\bburst\(|\.shake\(|Math\.random|\.hp\s*[-+]?=[^=]|me\.\w+\s*=[^=]/.test(code));
check('11 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'muzzle').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
