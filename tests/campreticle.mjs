// smoke: reticle boxes of a far view: the fade by ship size, the floor size, one box for ships that stand together with their count, the corners, the switch, the scene half draws once a frame
// Card space-game-reticle-boxes (src/campreticle.js; Troy, 3 Dec 2026: zoomed out in a fight "its hard to see things"). Plain Node on stand-ins; the look of the boxes is a picture and was not seen here.
// Run: node tests/campreticle.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the ramp and the size');
check('card space-game-reticles-only-when-tiny: the box is full at 10 px or under, a line between, gone at 14 px and over (so gone well before 18 going up)', J('[campReticleAlpha(2), campReticleAlpha(10), campReticleAlpha(12), campReticleAlpha(14), campReticleAlpha(18), campReticleAlpha(25), campReticleAlpha(200)]').join() === '1,1,0.5,0,0,0,0');
check('the numbers are one table, CAMP.reticle (under 14, fade 4), and the N row sets under: at 30 the box is full to 26 px and gone at 30', J('[CAMP.reticle.under, CAMP.reticle.fade]').join() === '14,4' && (() => { g.run('CAMP.reticle.under = 30'); const r = J('[campReticleAlpha(26), campReticleAlpha(28), campReticleAlpha(30)]').join(); g.run('CAMP.reticle.under = 14'); return r === '1,0.5,0'; })());
check('under 0 is no ship box at all, and with the table gone the file\'s own 14 holds', (() => { g.run('CAMP.reticle.under = 0'); const r = J('[campReticleAlpha(0), campReticleAlpha(3)]').join(); g.run('CAMP.reticle.under = 14'); return r === '0,0'; })() && J("(() => { const t = CAMP.reticle; delete CAMP.reticle; const v = campReticleAlpha(20) + campReticleAlpha(5); CAMP.reticle = t; return v; })()") === 1);
check('Troy\'s picture (four friendly ships 20 to 30 px long on the screen) has no box, and the N panel has the row for it', J('[campReticleAlpha(20), campReticleAlpha(30)]').join() === '0,0' && J("CAMP_TUNE.rows.some(r => r.id === 'reticleunder' && r.group === 'view' && r.root === 'CAMP' && r.path === 'reticle.under' && r.when === 'now')") && J("uiText('camp.ui.tune.row.reticleunder')") === 'Reticle shows under (px)');
check('a ship with no size is full (never lost)', J('campReticleAlpha(0)') === 1);
check('the box is never under the floor (18 px) and grows with the ship: 40 px long is 52 px', J('[campReticleSize(1), campReticleSize(40), campReticleSize(0)]').join() === '18,52,18');

console.log('B. groups: one box for ships that stand together');
const gr = J(`campReticleGroups([{ x: 100, y: 100, side: 'foe', a: 1, px: 4 }, { x: 110, y: 104, side: 'foe', a: 0.5, px: 4 }, { x: 118, y: 96, side: 'foe', a: 1, px: 4 }, { x: 105, y: 102, side: 'friend', a: 1, px: 4 }, { x: 400, y: 300, side: 'foe', a: 1, px: 4 }], 30)`);
check('three foes close together are one box with the count 3, and it holds them all (wider than the floor)', gr.some(b => b.side === 'foe' && b.n === 3 && b.w > 18 && b.x > 100 && b.x < 118), JSON.stringify(gr));
check('a friend beside them is its own box (a group is one side), and a far foe its own: three boxes in all', gr.length === 3 && gr.filter(b => b.n === 1).length === 2, JSON.stringify(gr));
check('a group is as strong as its strongest ship', gr.find(b => b.n === 3).a === 1);
check('no items, no boxes', J('campReticleGroups([], 30)').length === 0 && J('campReticleGroups(null, 30)').length === 0);

console.log('C. the corners');
const cs = J('campReticleCorners(50, 50, 20, 20, 0.5)');
check('eight short lines, two at each corner, each half the side long', cs.length === 8 && near(Math.hypot(cs[0][2] - cs[0][0], cs[0][3] - cs[0][1]), 10) && near(cs[0][0], 40) && near(cs[0][1], 40) && near(cs[7][0], 60) && near(cs[7][1], 60));

console.log('D. the scene half');
g.run('window.__lines = 0; window.__texts = 0;');
const mk = (zoom, edit, on) => J(`(() => { CAMP.flags.reticles = ${on === false ? 'false' : 'true'}; const C = campNew(1, [], {}); ${edit || ''}
  const rec = { lines: 0, clears: 0, cols: [] }; const gfx = { active: true, clear() { rec.clears++; return this; }, setDepth() { return this; }, setScrollFactor() { return this; }, lineStyle(w, c, a) { rec.cols.push(c); return this; }, beginPath() {}, moveTo() {}, lineTo() { rec.lines++; }, closePath() {}, strokePath() {} };
  const txt = []; const T = { setScrollFactor() { return this; }, setDepth() { return this; }, setColor() { return this; }, setText(t) { this.text = t; return this; }, setOrigin() { return this; }, setPosition() { return this; }, setAlpha() { return this; }, setVisible(v) { this.vis = v; return this; }, text: '' };
  const s = { camp: C, mode: 'play', level: 1, cameras: { main: { zoom: ${zoom}, scrollX: 0, scrollY: 0, width: W, height: H, midPoint: { x: C.carrier.x, y: C.carrier.y } } }, hud: {}, add: { graphics: () => gfx, text: () => { const t = Object.assign({}, T); txt.push(t); return t; } } };
  if (typeof camzoomSX === 'function') { s.cameras.main._cz = {}; }
  campReticleSync(s); const a = rec.lines; rec.lines = 0; campReticleSync(s);
  return { lines: a, again: rec.lines, clears: rec.clears, cols: rec.cols.length, texts: txt.filter(t => t.vis).length }; })()`);
let far, near1, off;
try { far = mk(0.2); near1 = mk(1.0); off = mk(0.2, '', false); } catch (e) { console.log('  FAIL the scene half ran: ' + e.message); failed++; }
if (far) {
  check('far out the ships wear boxes (eight lines each) and it is cleared once a frame', far.lines >= 8 && far.lines % 8 === 0 && far.clears === 2, JSON.stringify(far));
  check('the same frame again draws the same boxes (nothing builds up)', far.again === far.lines, JSON.stringify(far));
  check('the switch off draws nothing', off.lines === 0 && off.clears === 2, JSON.stringify(off));
  const fx = k => mk(0.2, `CAMP.flags.tidy12 = true; C.m1fx = { kind: '${k}', at: 0 };`), still = fx('still'), slip = fx('slip');
  check("while the wreck's scan is the picture no ship behind it has a box on it; during the slip run they have them", still.lines === 0 && still.clears === 2 && slip.lines === far.lines, JSON.stringify([still, slip]));
  check('near (zoom 1) the ships need no box: fewer lines than far out', near1.lines < far.lines, JSON.stringify([near1, far]));
}

g.run('CAMP.flags.reticles = true;'); // (the off run above put it back here)
console.log('E. the file is in the page and the scene, and the switch is on with a row');
const idx = readFileSync(ROOT + '/index.html', 'utf8'), scene = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
check('its own script tag after the chevron\'s and before the scene', idx.indexOf('src/campreticle.js') > idx.indexOf('src/campshipmark.js') && idx.indexOf('src/campreticle.js') < idx.indexOf('src/campaignscene.js'));
check('the scene asks once a frame as "if the function exists", after the far marks and the sight arrows (so the boxes sit over them)', /campSightSync\(this\);[^\n]*\n\s*if \(typeof campReticleSync === 'function'\) campReticleSync\(this\)/.test(scene) && scene.indexOf('campFarSync(this)') < scene.indexOf('campReticleSync(this)'));
check('the switch is on by default and the N panel has its row (a flag, in the view group, live)', J('CAMP.flags.reticles') === true && J("CAMP_TUNE.rows.some(r => r.id === 'reticles' && r.kind === 'flag' && r.group === 'view' && r.flag === 'reticles' && r.when === 'now')"));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
