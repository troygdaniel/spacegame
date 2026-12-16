// smoke: quiet marks in a dogfight seen from far out (src/campfightmarks.js): OFF in the table and then every mark is as it was; on, a ship with a stream has no box, no count and no chevron, the hostile picked has one mark, and everything without a stream keeps what it had
// Card orch-fight-radio (Troy, 16 Dec 2026: "the reticles though.. at zoomed out.. its a little distracting"). Plain Node on stand-ins; the look was judged on pictures.
// Run: node tests/campfightmarks.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({}), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`)), src = f => readFileSync(ROOT + '/' + f, 'utf8'), code = f => src(f).split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
const at = (search, e) => J(`(() => { const was = location; try { location = { search: ${JSON.stringify(search)} }; return ${e}; } finally { location = was; } })()`);

console.log('A. the switch');
check('OFF in the table; on alone it does nothing without ace flight', J('(() => { const a = [CAMP.flags.fightmarks, campFightMarksOn()]; CAMP.flags.fightmarks = true; a.push(campFightMarksOn()); CAMP.flags.aceflight = true; a.push(campFightMarksOn()); CAMP.flags.aceflight = CAMP.flags.fightmarks = false; return a; })()').join() === 'false,false,false,true');
check('?fightmarks=1 and 0 in the address', at('?aceflight=1&fightmarks=1', 'campFightMarksOn()') === true && at('?aceflight=1&fightmarks=0', '(() => { CAMP.flags.fightmarks = true; const r = campFightMarksOn(); CAMP.flags.fightmarks = false; return r; })()') === false);
check('ON where Troy plays, set as ace flight is, and the N panel has the row with a word', /if \(typeof campLanePage === 'function' && campLanePage\(\)\) CAMP\.flags\.fightmarks = true;/.test(src('src/campfightmarks.js')) && J("CAMP_TUNE.rows.some(r => r.id === 'fightmarks' && r.kind === 'flag' && r.flag === 'fightmarks' && r.group === 'view')") && J("uiText('camp.ui.tune.row.fightmarks')") === 'Quiet marks in a dogfight');

console.log('B. the marks');
g.run(`window.rec = () => { const r = { lines: 0, dots: 0, alphas: [], gfx: null }; r.gfx = { active: true, scene: {}, clear() { r.lines = 0; r.dots = 0; r.alphas = []; return this; }, setDepth() { return this; }, setScrollFactor() { return this; }, setBlendMode() { return this; }, lineStyle(w, c, a) { r.alphas.push(a); return this; }, fillStyle() { return this; }, fillCircle() { r.dots++; return this; }, fillRect() { r.lines++; return this; }, beginPath() {}, moveTo() {}, lineTo() { r.lines++; }, closePath() {}, strokePath() {}, strokePoints() { r.lines++; return this; }, strokeCircle() { r.lines++; return this; }, lineBetween() { r.lines++; return this; } }; return r; };
  // a stand-in scene at a zoom: one of ours, three hostiles, with or without a stream
  window.look = (on, zoom, trails, pick) => { CAMP.flags.aceflight = true; CAMP.flags.fightmarks = on; CAMP.flags.reticles = true; const C = campNew(1, [], {}); C.ships = C.ships.filter(u => u === C.carrier || u.kind === 'fighter'); const P = C.ships.filter(u => u.kind === 'fighter'); const E = [0, 1, 2].map(i => campSpawn(C, 'raider', C.carrier.x + 900 + i * 40, C.carrier.y + 300));
    P.forEach((u, i) => { u.x = C.carrier.x + 700; u.y = C.carrier.y - 500 - i * 400; }); if (pick) C.tgt = E[0].id;
    const ret = rec(), chev = rec(), by = {}; if (trails) P.concat(E).forEach(u => { by[u.id] = { on: true, flies: true, pts: [{}, {}] }; }); const texts = [], T = () => { const t = { text: '', vis: false, setScrollFactor() { return t; }, setDepth() { return t; }, setColor() { return t; }, setText(x) { t.text = x; return t; }, setOrigin() { return t; }, setPosition() { return t; }, setAlpha() { return t; }, setVisible(v) { t.vis = v; return t; } }; texts.push(t); return t; };
    const s = { camp: C, mode: 'play', level: 1, _ace: { ok: true, C, by }, cameras: { main: { zoom, scrollX: C.carrier.x - W / 2, scrollY: C.carrier.y - H / 2, width: W, height: H } }, hud: {}, add: { graphics: () => ret.gfx, text: T } }; s.shipMarkG = chev.gfx;
    campReticleSync(s); campShipMarksSync(s); const o = { box: ret.lines, alphas: ret.alphas.slice(), counts: texts.filter(t => t.vis).length, chev: chev.lines, dots: chev.dots, calm: campFightCalm(s, E[0]), calmCar: campFightCalm(s, C.carrier) }; CAMP.flags.aceflight = CAMP.flags.fightmarks = false; return o; };`);
const was = J('look(false, 0.2, true, false)'), now = J('look(true, 0.2, true, false)'), bare = J('look(true, 0.2, false, false)'), bareOff = J('look(false, 0.2, false, false)');
check('far out, off: boxes and a count round the ships, as before', was.box >= 24 && was.counts >= 1 && was.chev > 0 && was.dots === 0, JSON.stringify(was));
check('on: no ship with a stream has a box or a count', now.counts === 0 && now.box < was.box, JSON.stringify([was.box, now.box]));
check('and a small one has a soft glow in place of the chevron, not both: six ships, six glows of three circles', now.dots === 18 && now.chev < was.chev, JSON.stringify(now));
check('ships with no stream keep all they had', bare.box === bareOff.box && bare.chev === bareOff.chev && bare.counts === bareOff.counts && bare.dots === 0, JSON.stringify([bare, bareOff]));
const pk = J('look(true, 0.2, true, true)');
check('the hostile he picked has one mark: two thin soft arcs, nothing else', pk.box - now.box === J('2 * CAMPFIGHTMARKS.pick.steps') && pk.calm === 1 && pk.counts === 0, JSON.stringify([pk.box, now.box, pk.calm]));
check('near in nothing steps aside (a fighter 17.5 px long or more: the view the game starts with), and the cruiser never does', J('look(true, 0.8, true, true)').calm === 0 && pk.calmCar === 0 && J('[campFightFar(18), campFightFar(17.5), campFightFar(14), campFightFar(5)]').join() === '0,0,1,1');
check('the red corners, the click order\'s ring, the words and the key chip each ask before they draw', ['camptargetdraw', 'campclickorddraw', 'camporderline', 'campkeyhintdraw'].every(f => /campFightCalm\(/.test(code(`src/${f}.js`))) && ['camporderline', 'campkeyhintdraw'].every(f => /campFightFlown\(/.test(code(`src/${f}.js`))));
check('the words and the chip go only when that attack is being flown already', J("[campFightFlown({ ships: [], clickord: { hale: { kind: 'attack', target: 'a' } } }, { id: 'a' }), campFightFlown({ ships: [], clickord: { hale: { kind: 'attack', target: 'a' } } }, { id: 'b' }), campFightFlown({ ships: [{ team: 'earth', kind: 'fighter', hp: 1, order: { type: 'attack', target: 'b' } }] }, { id: 'b' }), campFightFlown({ ships: [] }, { id: 'b' })]").join() === 'true,false,true,false');
check('the click orders tell the picture which ship the order is at', /id: t\.id, x: t\.x/.test(code('src/campclickord.js')));
check('it only draws: it writes nothing to a ship and uses no random number', !/\bu\.(x|y|rot|hp|vx|vy|ace)\s*=[^=]|\.rng\b|Math\.random/.test(code('src/campfightmarks.js')));
check('the page loads it before the marks that ask it', (h => h.indexOf('src/campfightmarks.js') > h.indexOf('src/aceflight.js') && h.indexOf('src/campfightmarks.js') < h.indexOf('src/campshipmark.js'))(src('index.html')));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMPFIGHTMARKS FAIL (${failed})` : '\nCAMPFIGHTMARKS PASS');
process.exit(failed ? 1 : 0);
