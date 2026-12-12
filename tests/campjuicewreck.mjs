// smoke: the wreckage a dead ship leaves (src/campjuicewreck.js, night card space-game-night-round4-12dec): pieces thrown along the killing shot, slowing, glowing and fading, more for a big ship, none for a torpedo, with the switch off, ?wreckage=0 or ?juice=0; the same ship breaks the same way; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicewreck.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (View) with its words', J('CAMP.flags.wreckage') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'wreckage' && r.kind === 'flag' && r.flag === 'wreckage' && r.group === 'view')`) && J(`uiText('camp.ui.tune.row.wreckage')`) === 'Wreckage when a ship dies');
check('2 the same ship breaks the same way, another ship another way; the numbers are 0 to 1', J(`(() => { const a = campJuiceWreckSeed('raider-7'), b = campJuiceWreckSeed('raider-7'), c = campJuiceWreckSeed('raider-8'); let ok = a === b && a !== c; for (let i = 0; i < 10; i++) for (let k = 0; k < 10; k++) { const r = campJuiceWreckRand(a, i, k); ok = ok && r >= 0 && r < 1 && r === campJuiceWreckRand(a, i, k); } return ok; })()`) === true);
check('3 a small ship leaves n pieces, a big one more, larger and for longer', J(`(() => { const s = campJuiceWreckMake({ x: 0, y: 0, id: 'a', big: false }, 0, 0, 0), b = campJuiceWreckMake({ x: 0, y: 0, id: 'a', big: true }, 0, 0, 0); return s.n === CAMPJWRECK.n && b.n === CAMPJWRECK.big && b.r > s.r && b.k > s.k && campJuiceWreckMake(null) === null && campJuiceWreckMake({ id: 'a' }) === null; })()`) === true);
check('4 the pieces go away from the side the shot came from (most of them), slow down, turn, glow at first, fade and are over', J(`(() => { const w = campJuiceWreckMake({ x: 100, y: 50, id: 'raider-7', big: false }, Math.PI, 9, 0); let right = 0, ok = true;
  for (let i = 0; i < w.n; i++) { const a = Object.assign({}, campJuiceWreckPiece(w, i, 0)), b = Object.assign({}, campJuiceWreckPiece(w, i, 400)), c = Object.assign({}, campJuiceWreckPiece(w, i, 800)), d = Object.assign({}, campJuiceWreckPiece(w, i, 1400));
    const d1 = Math.hypot(b.x - a.x, b.y - a.y), d2 = Math.hypot(c.x - b.x, c.y - b.y); if (c.x > 100) right++;
    ok = ok && d1 > 0 && d2 > 0 && d2 < d1 && a.hot === 1 && b.hot > 0 && b.hot < 1 && c.hot === 0 && a.a === 1 && b.rot !== a.rot && a.size > 0 && Math.hypot(a.x - 100, a.y - 50) <= 9 && campJuiceWreckPiece(w, i, CAMPJWRECK.life[1]) === null && campJuiceWreckPiece(w, i, -1) === null && d.a <= 1; }
  return ok && right >= w.n - 2; })()`) === true);
check('5 with no shot known the pieces go all round (not all to one side)', J(`(() => { const w = campJuiceWreckMake({ x: 0, y: 0, id: 'x-1', big: true }, undefined, 0, 0); let l = 0, r = 0; for (let i = 0; i < w.n; i++) { const p = campJuiceWreckPiece(w, i, 600); if (p.x > 0) r++; else l++; } return w.dir === null && l > 0 && r > 0; })()`) === true);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.tris = []; window.dots = []; window.lines = [];
  const mk = () => ({ clear() { tris.length = 0; dots.length = 0; lines.length = 0; return this; }, setDepth() { return this; }, setBlendMode() { return this; }, lineStyle(w, c, a) { this.ls = [w, c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.ls[1], this.ls[2]]); return this; }, fillStyle(c, a) { this.fs = [c, a]; return this; }, fillCircle(x, y, r) { dots.push([x, y, r, this.fs[0], this.fs[1]]); return this; }, fillTriangle(a, b, c, d, e, f) { tris.push([a, b, c, d, e, f, this.fs[0], this.fs[1]]); return this; } });
  window.G0 = mk(); window.made = 0;
  window.S = { camp: C, mode: 'play', add: { graphics: () => { made++; return mk(); } }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S); S.juiceG = G0;
  window.ev = o => campJuiceEvent(S, o);
  window.kill = (o, a) => { const id = (o && o.id) || 'raider-99'; ev({ type: 'hit', x: me.x + 200, y: me.y, id, hull: true, by: me.id, side: 'own', a: a === undefined ? Math.PI : a }); ev(Object.assign({ type: 'boom', x: me.x + 200, y: me.y, big: false, id, kind: 'raider', team: 'alien', fac: 'pirate', by: me.id }, o || {})); };`);
const snap = g.run('JSON.stringify(C)');
check('6 a hostile dies: one wreck, its pieces drawn as shards with the hot glow on the shared light, thrown the way the shot was going', (g.run('kill(); campJuiceFrame(S, 16);'), J('S.juice.wreck.list.length') === 1 && J('tris.length') === J('CAMPJWRECK.n') && J('dots.length') === 2 * J('CAMPJWRECK.n') && J('made') === 1 && J('Math.abs(S.juice.wreck.list[0].dir - 2 * Math.PI) < 1e-9 || Math.abs(S.juice.wreck.list[0].dir) < 1e-9')));
check('7 any ship that dies leaves one (a wingman\'s kill, a friend lost, his own pod), a hit on ANOTHER ship just before gives no way; not a torpedo shot down', (g.run(`S.juice.wreck.list.length = 0; ev({ type: 'boom', x: 1, y: 1, id: 'f-1', kind: 'fighter', team: 'earth', by: 'raider-3' }); ev({ type: 'boom', x: 1, y: 1, id: 'f-2', kind: 'fighter', team: 'earth', pod: true }); ev({ type: 'hit', x: 0, y: 0, id: 'other', a: 1 }); ev({ type: 'boom', x: 1, y: 1, id: 'r-5', kind: 'raider', team: 'alien' }); ev({ type: 'boom', x: 1, y: 1, id: 't-1', kind: 'torpedo' });`), J('S.juice.wreck.list.length') === 3 && J('S.juice.wreck.list[2].dir') === null));
check('8 a hit from an EARLIER step is not the killing shot', (g.run(`S.juice.wreck.list.length = 0; ev({ type: 'hit', x: 0, y: 0, id: 'r-6', a: 1 }); C.t += 50; ev({ type: 'boom', x: 1, y: 1, id: 'r-6', kind: 'raider', team: 'alien' }); C.t -= 50;`), J('S.juice.wreck.list[0].dir') === null));
check('9 none with the switch off (and what was up is cleared), with ?wreckage=0 or ?juice=0', (g.run('S.juice.wreck.list.length = 0; CAMP.flags.wreckage = false; kill(); campJuiceFrame(S, 16); CAMP.flags.wreckage = true; location = { search: "?wreckage=0" }; kill(); location = { search: "?juice=0" }; kill(); location = { search: "" };'), J('S.juice.wreck.list.length') === 0 && J('tris.length') === 0));
check('10 the wrecks are gone after their time and the layer is cleared; at most the cap is kept', (g.run('kill(); campJuiceFrame(S, 16); C.t += CAMPJWRECK.life[1] + 1; campJuiceFrame(S, 16); campJuiceFrame(S, 16);'), J('S.juice.wreck.list.length') === 0 && J('tris.length') === 0) && J('(() => { for (let i = 0; i < 14; i++) kill({ id: "r" + i }); const k = S.juice.wreck.list.length; S.juice.wreck.list.length = 0; return k; })()') === J('CAMPJWRECK.cap'));
check('11 the sim is not written by any of it (the clock this test moved is put back)', (g.run('C.t -= CAMPJWRECK.life[1] + 1;'), g.run('JSON.stringify(C)') === snap), '');
const code = readFileSync(ROOT + '/src/campjuicewreck.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('12 the file uses no random number of the page or the sim, and writes nothing to a ship', !/Math\.random|campRng|C\.rng|\.hp\s*[-+]?=[^=]|\.vx\s*[-+]?=[^=]/.test(code));
check('13 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'wreckage').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
