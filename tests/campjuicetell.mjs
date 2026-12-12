// smoke: the glint that tells a hostile's shot at the fighter he flies (src/campjuicetell.js, the night feel pass): it swells over the last ms before the gun is ready while the nose is on him, glows as a ready gun swings on, is nothing out of reach, off the nose, for towers and big ships, for wingmen's targets and in a ceasefire; the real sim's shots at him are told; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicetell.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`window.me = { id: 'me', x: 0, y: 0, hp: 10 }; window.foe = (o) => Object.assign({ id: 'f', team: 'alien', kind: 'raider', hp: 10, x: 300, y: 0, rot: Math.PI, nextShot: 1000, r: 8 }, o || {}); window.tl = (t, o, c) => campJuiceTellOf(Object.assign({ t }, c || {}), foe(o), me);`);

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (Systems) with its words', J('CAMP.flags.foetell') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'foetell' && r.kind === 'flag' && r.flag === 'foetell' && r.group === 'systems')`) && J(`uiText('camp.ui.tune.row.foetell')`) === 'Glint before a hostile fires at me');
check('2 long before the gun is ready: nothing; over the last lead ms it swells from 0 toward 1', J('tl(1000 - CAMPJTELL.lead - 1)') === 0 && J('tl(1000 - CAMPJTELL.lead * 0.75)') > 0 && J('tl(1000 - CAMPJTELL.lead * 0.25)') > J('tl(1000 - CAMPJTELL.lead * 0.75)') && J('tl(999)') > 0.99 && J('tl(999)') <= 1);
check('3 the gun ready and the nose on him: full; the nose still swinging on: weaker the farther off, never more than the swing\'s share, nothing outside the cone', J('tl(2000)') === 1 && J('tl(2000, { rot: Math.PI + 0.2 })') > J('tl(2000, { rot: Math.PI + 0.4 })') && J('tl(2000, { rot: Math.PI + 0.2 })') <= J('CAMPJTELL.swing') && J('tl(2000, { rot: Math.PI + 0.6 })') === 0 && J('tl(2000, { rot: 0 })') === 0);
check('3b a kind that fires from farther off its nose (its table\'s aim) tells from that far off', J('tl(999, { rot: Math.PI + 0.35 })') === 0 && J('tl(999, { rot: Math.PI + 0.35, def: { aim: 0.4, range: 520 } })') > 0.9 && J('tl(2000, { rot: Math.PI + 0.35, def: { aim: 0.4, range: 520 } })') === 1);
check('4 a cooling gun pointed well away from him tells nothing', J('tl(900, { rot: Math.PI + 0.4 })') === 0);
check('5 out of reach: nothing (the default reach, and a kind\'s own range when its table has one)', J('tl(999, { x: CAMPJTELL.reach + 1 })') === 0 && J('tl(999, { x: 420 * CAMPJTELL.far + 1, def: { range: 420 } })') === 0 && J('tl(999, { x: 400, def: { range: 420 } })') > 0.9);
check('6 never: a tower (it has its own ring), the mothership, a friend, a dead ship, a ship with no gun clock, a dead pilot, a ceasefire', ['{ kind: "tower" }', '{ kind: "mother" }', '{ team: "earth" }', '{ hp: 0 }', '{ nextShot: undefined }', '{ nextShot: NaN }'].every(o => J(`tl(999, ${o})`) === 0) && J(`campJuiceTellOf({ t: 999 }, foe(), { id: 'me', x: 0, y: 0, hp: 0 })`) === 0 && J('tl(999, {}, { ceasefire: true })') === 0 && J('campJuiceTellOf(null, null, null)') === 0);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me2 = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me2.id);
  window.e = campSpawn(C, 'raider', me2.x + 260, me2.y); e.hp = e.maxHp = 1e6;
  window.dots = []; window.G0 = { clear() { dots.length = 0; return this; }, fillStyle(c, a) { this.st = [c, a]; return this; }, fillCircle(x, y, r) { dots.push([x, y, r, this.st[0], this.st[1]]); return this; }, lineStyle() { return this; }, lineBetween() { return this; } };
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1 } } }; campJuiceReset(S); S.juiceG = G0;`);
const told = J(`(() => { let shots = 0, toldShots = 0, frames = 0, glints = 0, last = 0; for (let i = 0; i < 1500; i++) { const n0 = e.nextShot, k0 = campJuiceTellOf(C, e, me2); campJuiceFrame(S, 16); frames++; if (dots.length) glints++; campStep(C, 1 / 60); C.events.length = 0; if (e.nextShot !== n0) { shots++; if (last > 0.5 || k0 > 0.5) toldShots++; } last = k0; } return { shots, toldShots, frames, glints }; })()`);
check('7 the real sim: a raider near him fires at him many times in 25 s, and most of its shots were told by a glint the frame before', told.shots >= 5 && told.toldShots >= told.shots * 0.8, JSON.stringify(told));
check('8 the glint is not always up: it is a tell, not a lamp', told.glints > 0 && told.glints < told.frames * 0.6, JSON.stringify(told));
const snap = g.run('JSON.stringify(C)'); g.run('window.e0 = { x: e.x, y: e.y, rot: e.rot, nextShot: e.nextShot };');
check('9 the glint is drawn at the hostile\'s nose, pink, and grows with the strength (a white core at the end)', (g.run('e.x = me2.x + 200; e.y = me2.y; e.rot = Math.PI; e.nextShot = C.t + CAMPJTELL.lead * 0.5; campJuiceFrame(S, 16); window.d1 = dots.slice(); e.nextShot = C.t + 5; campJuiceFrame(S, 16); window.d2 = dots.slice();'), J('d1.length') === 1 && J('d1[0][3]') === J('CAMPJTELL.color') && J('Math.abs(d1[0][0] - (e.x - e.r - 2)) < 1e-6 && Math.abs(d1[0][1] - e.y) < 1e-6') && J('d2.length') === 2 && J('d2[0][2] > d1[0][2]') && J('d2[1][3]') === 0xffffff));
check('10 nothing while he is in the cruiser, out of play, or with the switch off', ['const cp = C.cockpit; C.cockpit = null; campJuiceFrame(S, 16); C.cockpit = cp;', 'S.mode = "pause"; campJuiceFrame(S, 16); S.mode = "play";', 'CAMP.flags.foetell = false; campJuiceFrame(S, 16); CAMP.flags.foetell = true;'].every(c => (g.run(c), J('dots.length') === 0)));
check('11 the sim is not written by the drawing (the hostile this test moved is put back)', (g.run('Object.assign(e, { x: e0.x, y: e0.y, rot: e0.rot, nextShot: e0.nextShot });'), g.run('JSON.stringify(C)') === snap));
check('12 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'foetell').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
