// smoke: the hit tick and the hit mark of the fighter he flies (src/campjuicehit.js, the night feel pass): only his own hits on a hostile, a note that climbs with hits in a row and falls back after a pause, one mark a ship that fades, the switch, nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicehit.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (Systems) with its words', J('CAMP.flags.hitmark') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'hitmark' && r.kind === 'flag' && r.flag === 'hitmark' && r.group === 'systems')`) && J(`uiText('camp.ui.tune.row.hitmark')`) === 'Hit tick and hit mark for my shots');
check('2 the first hit is the base note; hits in a row climb; the top note holds', J(`(() => { const S = { at: -1e9, n: 0 }, out = []; for (let i = 0; i < 11; i++) out.push(campJuiceHitNote(S, 1000 + i * 183).n); return out.join(); })()`) === '0,1,2,3,4,5,6,7,7,7,7');
check('3 the notes rise in pitch and the first is the base', J(`(() => { const S = { at: -1e9, n: 0 }, f = []; for (let i = 0; i < 8; i++) f.push(campJuiceHitNote(S, i * 100).f); return f.every((x, i) => i === 0 ? x === CAMPJHIT.base : x > f[i - 1]); })()`) === true);
check('4 two hits inside the gap are one tick; a pause longer than the combo starts again at the base', J(`(() => { const S = { at: -1e9, n: 0 }; const a = campJuiceHitNote(S, 0), b = campJuiceHitNote(S, 20), c = campJuiceHitNote(S, 200), d = campJuiceHitNote(S, 200 + CAMPJHIT.combo + 1); return [a.play, b.play, c.n, d.n, d.play]; })()`).join() === 'true,false,1,0,true');
check('5 the mark: snaps in from farther out, fades, and is over at its time', J(`(() => { const a = campJuiceHitMarkAt(0), b = campJuiceHitMarkAt(60), c = campJuiceHitMarkAt(CAMPJHIT.mark.ms - 1); return a.r > b.r && a.a === 1 && b.a > c.a && c.a > 0 && campJuiceHitMarkAt(CAMPJHIT.mark.ms) === null && campJuiceHitMarkAt(-1) === null; })()`) === true);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2);
  window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.foe = campSpawn(C, 'raider', me.x + 300, me.y); window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.lines = []; window.G0 = { clear() { lines.length = 0; return this; }, lineStyle(w, c, a) { this.st = [w, c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.st[1], this.st[2]]); return this; }, fillStyle() { return this; }, fillCircle() { return this; } };
  window.S = { camp: C, juiceG: G0, add: { graphics: () => G0 }, cameras: { main: { zoom: 1 } } }; campJuiceReset(S); S.juiceG = G0;
  window.hit = (id, by, side) => campJuiceEvent(S, { type: 'hit', x: C.by[id].x, y: C.by[id].y, id, by, side, hull: true });`);
const snap = g.run('JSON.stringify(C)');
check('6 his own hit on a hostile leaves a mark; the frame draws four mint ticks round that ship, outside its hit circle', (g.run(`hit(foe.id, me.id, 'own'); campJuiceFrame(S, 16);`), J('S.juice.hit.marks.length') === 1 && J('lines.length') === 4 && J(`lines.every(l => l[4] === CAMPJHIT.mark.color && Math.hypot(l[0] - foe.x, l[1] - foe.y) > foe.r && Math.hypot(l[2] - foe.x, l[3] - foe.y) > Math.hypot(l[0] - foe.x, l[1] - foe.y))`) === true));
check('7 a second hit on the same ship is still one mark (it starts again); a wingman\'s hit, a hit on him and a hostile\'s hit leave none', (g.run(`hit(foe.id, me.id, 'own'); hit(foe.id, mate.id, 'own'); hit(me.id, foe.id, 'foe'); hit(mate.id, foe.id, 'foe'); hit(me.id, me.id, 'own');`), J('S.juice.hit.marks.length') === 1));
check('8 the mark is gone after its time and nothing is drawn', (g.run(`C.t += CAMPJHIT.mark.ms + 1; campJuiceFrame(S, 16); C.t -= CAMPJHIT.mark.ms + 1;`), J('S.juice.hit.marks.length') === 0 && J('lines.length') === 0));
check('9 in the cruiser (no fighter flown) his turrets\' hits make no mark', (g.run(`const cp = C.cockpit; C.cockpit = null; hit(foe.id, C.carrier.id, 'own'); C.cockpit = cp;`), J('S.juice.hit.marks.length') === 0));
check('10 with the switch off, or ?juice=0, a hit leaves no mark', (g.run(`CAMP.flags.hitmark = false; hit(foe.id, me.id, 'own'); CAMP.flags.hitmark = true; location = { search: '?juice=0' }; hit(foe.id, me.id, 'own'); location = { search: '' };`), J('S.juice.hit.marks.length') === 0));
check('11 at most the cap of marks is kept', J(`(() => { for (let i = 0; i < 20; i++) campJuiceEvent(S, { type: 'hit', x: 0, y: 0, id: 'x' + i, by: me.id, side: 'own' }); const k = S.juice.hit.marks.length; S.juice.hit.marks.length = 0; return k; })()`) === J('CAMPJHIT.mark.cap'));
check('12 the sim is not written by any of it', g.run('JSON.stringify(C)') === snap);
check('14 the sim really says it so: he fires at a hostile ahead of his nose and the hit event names his fighter and the side own', J(`(() => { const C2 = campNew('lab', [], { seed: 3 }); C2.god = true; campStep(C2, 2); const f = C2.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C2, f.id);
  const e = campSpawn(C2, 'raider', f.x + Math.cos(f.rot) * 160, f.y + Math.sin(f.rot) * 160); e.hp = e.maxHp = 1e6; C2.cockpit.input.fire = true; let hits = 0;
  for (let i = 0; i < 180; i++) { campStep(C2, 1 / 60); hits += C2.events.filter(v => v.type === 'hit' && v.id === e.id && v.by === f.id && v.side === 'own').length; C2.events.length = 0; } return hits; })()`) > 0);
check('15 the ticks start outside the target\'s own bracket (its corners, root two times half the least bracket, plus the gap), and ?tickout=0 puts them back at the hull', (g.run(`hit(foe.id, me.id, 'own'); campJuiceFrame(S, 16); window.inner = Math.min(...lines.map(l => Math.hypot(l[0] - foe.x, l[1] - foe.y)) ); location = { search: '?tickout=0' }; hit(foe.id, me.id, 'own'); campJuiceFrame(S, 16); window.old = Math.min(...lines.map(l => Math.hypot(l[0] - foe.x, l[1] - foe.y))); location = { search: '' };`), J('inner') >= J('CAMPTGT.minScreen / 2 * Math.SQRT2 + CAMPJHIT.mark.out') / J('S.cameras.main.zoom || 1') - 1e-6 && J('old') < J('inner')));
check('13 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'hitmark').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
