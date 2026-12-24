// smoke: the ring that closes onto the flown fighter when its shield is whole again (src/campjuiceback.js, night card space-game-night-critic2-12dec): once each time it fills after being under half, not for a small loss, not in the cruiser, not for the wing; closes and blinks; none with the switch off, ?shieldback=0 or ?juice=0; no sound; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuiceback.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (View) with its words', J('CAMP.flags.shieldback') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'shieldback' && r.kind === 'flag' && r.flag === 'shieldback' && r.group === 'view')`) && J(`uiText('camp.ui.tune.row.shieldback')`) === 'Ring when my shield is back');
check('2 the ring closes from far out onto the shield, growing stronger, then blinks wider and fades; over after that', J(`(() => { const K = CAMPJBACK, a = campJuiceBackAt(0), b = campJuiceBackAt(K.ms / 2), c = campJuiceBackAt(K.ms - 1), d = campJuiceBackAt(K.ms), e = campJuiceBackAt(K.ms + K.land - 1); return a.k === K.from && b.k < a.k && b.k > 1 && c.k < 1.02 && b.a > a.a && d.k === 1 && d.w > 1 && d.a === K.a && e.a < 0.05 && campJuiceBackAt(K.ms + K.land) === null && campJuiceBackAt(-1) === null; })()`) === true);
check('3 told once when it is whole again after being under half; not for a small loss; not twice; a ship with no shield forgets', J(`(() => { const M = { low: false }, r = []; [1, 0.8, 1, 0.3, 0.6, 0.99, 1, 1, 0, null, 1, 0.2, 1].forEach(f => r.push(campJuiceBackStep(M, f) ? 1 : 0)); return r.join(''); })()`) === '0000001000001');

console.log('B. in a battle (the lane\'s rules: the wing has its small shields)');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.lines = []; window.GR = { clear() { lines.length = 0; }, lineStyle(w, c, a) { this.w = w; this.c = c; this.a = a; }, lineBetween() {}, strokeCircle(x, y, r) { lines.push({ w: this.w, c: this.c, a: this.a, r, on: Math.hypot(x - me.x, y - me.y) < 1e-6 }); }, fillStyle() {}, fillCircle() {}, setDepth() { return this; }, setBlendMode() { return this; } };
  window.S = { camp: C, mode: 'play', add: { graphics: () => GR }, cameras: { main: { zoom: 1, shake() {} } }, sp: {} }; campJuiceReset(S);
  window.frames = k => { for (let i = 0; i < k; i++) { C.t += 16.67; campJuiceFrame(S, 16.67); } }; window.has = campFShieldOn(C, me);`);
check('4 his fighter has the small shield here', J('has') === true);
const snap = g.run('window.t0 = C.t; window.f0 = me.fsh; window.m0 = mate.fsh; JSON.stringify(C)');
check('5 whole from the start: no ring', (g.run('me.fsh = campFShieldMax(C, me); frames(10);'), J('S.juice.back.n') === 0 && J('lines.length') === 0));
check('6 knocked down, then whole again: one ring in the shield\'s blue, closing onto him frame by frame, gone after its time', (g.run('me.fsh = 0; frames(5); me.fsh = campFShieldMax(C, me) * 0.7; frames(5); window.n0 = S.juice.back.n; me.fsh = campFShieldMax(C, me); frames(1); window.r1 = lines.length ? lines[0].r : -1; window.c1 = lines.length ? lines[0].c : -1; frames(8); window.r2 = lines.length ? lines[0].r : -1; frames(60); window.after = lines.length;'), J('n0') === 0 && J('S.juice.back.n') === 1 && J('c1') === J('CAMPJBACK.color') && J('r1') > J('r2') && J('r2') > 0 && J('after') === 0, JSON.stringify(J('[n0, S.juice.back.n, r1, r2, after]'))));
check('7 a small loss made good: none; the wingman\'s shield coming back: none; in the cruiser: none', (g.run('me.fsh = campFShieldMax(C, me) * 0.8; frames(3); me.fsh = campFShieldMax(C, me); frames(3); mate.fsh = 0; frames(3); mate.fsh = CAMP.fshield.max; frames(3); window.cp = C.cockpit; me.fsh = 0; frames(2); C.cockpit = null; me.fsh = campFShieldMax(C, me); frames(3); C.cockpit = cp; frames(3);'), J('S.juice.back.n') === 1));
check('8 none with the switch off, ?shieldback=0 or ?juice=0 (and nothing is owed when it comes back on)', (g.run(`const down = () => { me.fsh = 0; frames(2); }, up = () => { me.fsh = campFShieldMax(C, me); frames(2); }; down(); CAMP.flags.shieldback = false; up(); CAMP.flags.shieldback = true; frames(2); down(); location = { search: '?shieldback=0' }; up(); location = { search: '' }; frames(2); down(); location = { search: '?juice=0' }; up(); location = { search: '' }; frames(2);`), J('S.juice.back.n') === 1));
check('9 the sim is not written by any of it (the shield and the clock this test moved are put back)', (g.run('me.fsh = f0; mate.fsh = m0; C.t = t0;'), g.run('JSON.stringify(C)') === snap));
const code = readFileSync(ROOT + '/src/campjuiceback.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('10 the file makes no sound, shakes nothing and writes nothing to a ship', !/\bsfx\(|\btone\(|\bburst\(|\.shake\(|battleSound|\.(hp|fsh|x|y|vx|vy)\s*[-+*]?=[^=]/.test(code));
check('11 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'shieldback').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
