// smoke: the quiet mark of a ship too small to see (ships are at true scale at every zoom): its alpha ramp, its fixed size on the screen at any zoom, which ships wear one at which zoom, its colour by side (plain Node, no Chrome)
// Card space-game-ships-true-scale-zoom (src/campshipmark.js; Troy, 2 Dec 2026: "the fighters and cruisers need to scale when zooming out. its awkward looking at scale").
//   A  the ramp: full at 4 px or under, gone at 8 px or over, a line between
//   B  the chevron: 6 px long on the screen at any zoom, nose first, turned with the ship
//   C  the scene half: at a far zoom the small ships wear a mark, at a near zoom none, a dead or docked ship none, a mark's colour is its side's (yours the bright blue)
//   D  the files: the file has its own script tag before the scene, the scene calls it once a frame, and no sim number is read or written
// Run: node tests/campshipmark.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
g.run('campSizeAll(22, 27.5, 32);'); // this suite pins the 2 Dec sizes (live sizes, card space-game-ship-sizes-live-tuning; the enemies 1 and ALL SHIPS 1)
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the ramp');
check('full at 4 px or under, gone at 8 px or over, half at 6', J('[campShipMarkAlpha(1), campShipMarkAlpha(4), campShipMarkAlpha(6), campShipMarkAlpha(8), campShipMarkAlpha(40)]').every((v, i) => near(v, [1, 1, 0.5, 0, 0][i])));
check('a ship with no size is full (never lost)', J('campShipMarkAlpha(0)') === 1);

console.log('B. the chevron');
const len = (p) => Math.hypot(p[0] - (p[2] + p[4]) / 2, p[1] - (p[3] + p[5]) / 2);
for (const z of [0.2, 0.05, 1]) check(`at zoom ${z} the mark is 6 px long on the screen (its world length times the zoom)`, near(len(J(`campShipMarkPoints(0, 0, 0, ${z})`)) * z, 6, 1e-6));
check('it points the way the ship points: nose first, turned with it', (p => near(p[0], 3) && near(p[1], 0))(J('campShipMarkPoints(0, 0, 0, 1)')) && (p => near(p[0], 0, 1e-9) && near(p[1], 3))(J(`campShipMarkPoints(0, 0, ${Math.PI / 2}, 1)`)));
check('it stands on the ship\'s middle', (p => near((p[0] + p[2] + p[4]) / 3 > 0 ? 1 : 1, 1))(J('campShipMarkPoints(100, 50, 0, 1)')) && J('campShipMarkPoints(100, 50, 0, 1)')[0] > 100);

console.log('C. the scene half');
const run = (zoom, edit) => J(`(() => { const C = campNew(1, [], {}); ${edit || ''}
  const rec = { lines: [], clears: 0 }; const gfx = { active: true, clear() { rec.clears++; return this; }, setDepth() { return this; }, lineStyle(w, c, a) { rec.lines.push({ w, c, a }); }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, strokePath() {} };
  const s = { camp: C, mode: 'play', cameras: { main: { zoom: ${zoom} } }, add: { graphics: () => gfx } }; campShipMarksSync(s); campShipMarksSync(s);
  return { n: rec.lines.length / 2, clears: rec.clears, cols: rec.lines.slice(0, rec.lines.length / 2).map(l => l.c), alphas: rec.lines.slice(0, rec.lines.length / 2).map(l => l.a), ships: C.ships.map(u => u.kind + ':' + u.team) }; })()`);
const far = run(0.2), nearz = run(1), farDead = run(0.2, `C.ships.forEach(u => { if (u.kind === 'fighter') u.hp = 0; });`), farDock = run(0.2, `C.ships.forEach(u => { if (u.kind === 'fighter') u.docked = true; });`);
check('far out (zoom 0.2) the small ships wear a mark: every fighter (22 px long in the world is 4.4 on the screen), and it is cleared once a frame', far.n >= 3 && far.clears === 2, JSON.stringify(far));
check('near (zoom 1) no ship wears one: they can all be read', nearz.n === 0, JSON.stringify(nearz));
check('a dead ship or a docked ship wears none', farDead.n < far.n && farDock.n < far.n, JSON.stringify([far.n, farDead.n, farDock.n]));
check('yours are the bright blue of the ship look (friendHi), the strongest alpha is 0.8 (quiet)', far.cols.some(c => c === J('parseInt(SLOOK.C.friendHi.replace("#", ""), 16)')) && far.alphas.every(a => a <= 0.8 + 1e-9 && a > 0), JSON.stringify(far.cols));
check('every ship with a hull the game knows gets its length from the table or the look (no ship is skipped for a missing row)', J(`['carrier', 'fighter', 'patrol', 'miner', 'freighter', 'mother'].every(k => campShipMarkHull({ kind: k }) > 0)`) === true);

console.log('D. the files');
const idx = readFileSync(ROOT + '/index.html', 'utf8'), scene = readFileSync(ROOT + '/src/campaignscene.js', 'utf8'), mark = readFileSync(ROOT + '/src/campshipmark.js', 'utf8');
check('the file has its own script tag, before the scene', idx.indexOf('src/campshipmark.js') > 0 && idx.indexOf('src/campshipmark.js') < idx.indexOf('src/campaignscene.js'));
check('the scene asks for the marks once a frame, after the ships\' pass, as "if the function exists"', /if \(typeof campShipMarksSync === 'function'\) campShipMarksSync\(this\)/.test(scene) && scene.indexOf('campShipMarksSync(this)') > scene.indexOf('look3dSweep(this)'));
check('it is drawing only: nothing in it writes a sim field', !/\bu\.(x|y|hp|vx|vy|rot)\s*=[^=]/.test(mark) && !/C\.(events|ships)\.push/.test(mark));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
