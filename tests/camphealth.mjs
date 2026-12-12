// smoke: health on the HUD: the bars' rows for a fighter and the cruiser, their places at the bottom (centre and left, clear of each other), the hit flash fade, the old rings off while the bars are on, the N rows
// Card space-game-hud-health-bars (src/camphealth.js; Troy, 4 Dec 2026). Plain Node; the look is a picture and was not seen in Chrome.
// Run: node tests/camphealth.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
console.log('A. the rows');
check('a fighter at 30 of 120: hull 0.25, no shield bar', (() => { const r = J('campHealthRows({ carrier: {} }, { id: "f1", kind: "fighter", team: "earth", hp: 30, maxHp: 120 })'); return r && r.hull.share === 0.25 && r.shield === null; })());
check('the cruiser: both bars, the shield from C.shield', (() => { g.run('window.__C = campNew(1, [], {}); __C.shield = campShieldMax(__C) / 2;'); const r = J('campHealthRows(__C, __C.carrier)'); return r && r.shield && Math.abs(r.shield.share - 0.5) < 1e-9 && r.hull.share === 1; })());
check('nothing for no ship', J('campHealthRows(__C, null)') === null);
check('the cruiser\'s bars are named "Cruiser", not the kind and number of the code ("Carrier 1") (card space-game-bars-label-cruiser; Troy, 12 Dec 2026)', J('campHealthRows(__C, __C.carrier).name') === 'Cruiser', J('campHealthRows(__C, __C.carrier).name'));
check('so is she as the target held under his own bars; a fighter and a hostile keep their names', J('[campTBarsLabel(__C.carrier), campHealthRows(__C, { id: "skiff-3", kind: "skiff", team: "alien", hp: 5, maxHp: 10 }).name]').join() === 'Cruiser,Skiff 3', JSON.stringify(J('[campTBarsLabel(__C.carrier), campHealthRows(__C, { id: "skiff-3", kind: "skiff", team: "alien", hp: 5, maxHp: 10 }).name]')));
check('CAMPHEALTH.cruiserWord false: the old name', (() => { g.run('CAMPHEALTH.cruiserWord = false;'); const r = J('campHealthRows(__C, __C.carrier).name'); g.run('CAMPHEALTH.cruiserWord = true;'); return /^Carrier/.test(r); })());
console.log('B. the places');
const L = J('campHealthGeom(1, "left")'), M = J('campHealthGeom(1, "centre")'), B = J('campHealthGeom(2, "centre")');
check('the block is centred on the screen\'s width and ends above the key strip (H-35, 26 high), thick', Math.abs(L.x + L.w / 2 - J('W') / 2) <= 1 && L.y + L.h <= J('H') - 48 && L.y > J('H') / 2);
check('the bars are thick (10 px or more) and the block has room for the name and the numbers', L.barH >= 10 && L.nameH >= 15);
check('size 2 is twice as wide; size 0 or none falls back to 1', B.w === 2 * M.w && J('campHealthGeom(0, "left").w') === L.w);
console.log('C. the flash');
check('1 at the hit, fading, 0 after a second', J('campHealthFlash(100, 100)') === 1 && J('campHealthFlash(100, 600)') === 0.5 && J('campHealthFlash(100, 1100)') === 0 && J('campHealthFlash(100, 50)') === 0);
check('a bar that drops remembers the share before and when; another ship starts clean', (() => { const r = (sh, hu) => ({ shield: { share: sh }, hull: { share: hu } }); g.run('window.__M = {}'); J('campHealthDrops(__M, "a", ' + JSON.stringify(r(1, 1)) + ', 1000)'); const m = J('campHealthDrops(__M, "a", ' + JSON.stringify(r(0.5, 1)) + ', 2000)'); const n = J('campHealthDrops(__M, "b", ' + JSON.stringify(r(0.2, 0.2)) + ', 3000)'); return m.sw === 1 && m.st === 2000 && m.ht === null && n.st === null && n.s === 0.2; })());
console.log('D. the switches and the rows');
check('bars on, always-on ring off: the old rings are off; with the ring on or the bars off they are back', J('(() => { CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false; const a = campHealthRingsOff(); CAMP.flags.alwaysring = true; const b = campHealthRingsOff(); CAMP.flags.alwaysring = false; CAMP.flags.healthbars = false; const c = campHealthRingsOff(); CAMP.flags.healthbars = true; return [a, b, c].join(); })()') === 'true,false,false');
check('the defaults: bars on, tint flash on, every ring off (always-on, hit ring, circles round items), size 1', J('[CAMP.flags.healthbars, CAMP.flags.hitflash, CAMP.flags.alwaysring, CAMP.flags.hitring, CAMP.flags.circles, CAMP.healthbars.size]').join() === 'true,true,false,false,false,1');
check('circles round items follows its switch (the helper the rings ask)', J('(() => { const a = campCircles(); CAMP.flags.circles = true; const b = campCircles(); CAMP.flags.circles = false; return [a, b].join(); })()') === 'false,true');
check('the N panel has the six rows in the view group', ['healthbars', 'hitflash', 'hitring', 'circles', 'healthsize', 'alwaysring'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the hull arc skips every ship while the bars are on', (() => { g.run('CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false;'); return J('slookArcDraw({ lineStyle() {}, strokePoints() {}, fillStyle() {} }, { camp: __C }, __C.carrier, 1)') === false; })());
// a long name and big numbers do not run into each other over the bars (night card space-game-night-polish-12dec: "CarriSr150/150" as a mission was won)
const FIT = J(`(() => { const mk = w => ({ text: '', width: 0, setText(t) { this.text = t; this.width = t.length * w; return this; }, setPosition() { return this; }, setVisible() { return this; } });
  const G0 = { fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {} }, G = campHealthGeom(1, 'left'), run = (name, sh, hp) => { const tx = { n: mk(8), v: mk(8) }; campHealthBars(G0, tx, G, { name, shield: sh ? { share: 1, now: sh, max: sh } : null, hull: { share: 1, now: hp, max: hp } }, null, 0); return tx.v.text; };
  return { long: run('Carrier', 150, 600), short: run('Hale', 15, 216), w: G.w }; })()`);
check('"Carrier" with S 150/150 and H 600/600 does not fit in the block: the numbers lose their maximums; "Hale" with S 15/15 and H 216/216 fits and is as it was', FIT.long === 'S 150  H 600' && FIT.short === 'S 15/15  H 216/216', JSON.stringify(FIT));
console.log(failed ? `\nHEALTH FAIL (${failed})` : '\nHEALTH PASS');
process.exit(failed ? 1 : 0);
