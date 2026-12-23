// smoke: heading triangle and quiet ring: the triangle's corners, the ring's opacity by level and hit (off / on hit / always), the level of a fighter and of the cruiser, the N rows, the old arc skips the ship he flies
// Card space-game-heading-pointer-quiet-ring (src/campheading.js; Troy, 4 Dec 2026). Plain Node; the look is a picture and was not seen in Chrome.
// Run: node tests/campheading.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the arrow');
const pk = J('campHeadArrow(100, 50, 0, 20, 2.4, 1.5)');
check('facing east: the tip is 2.4 past the base on the nose line; the two base corners are ON the circle of radius 20, either side, 1.5 apart from the line', near(pk[0][0], 122.4) && near(pk[0][1], 50) && near(Math.hypot(pk[1][0] - 100, pk[1][1] - 50), Math.hypot(20, 1.5), 1e-9) && near(pk[1][1] + pk[2][1], 100));
const ps = J('campHeadArrow(0, 0, Math.PI / 2, 20, 2.4, 1.5)');
check('facing south (y down): the tip is below', near(ps[0][0], 0, 1e-9) && near(ps[0][1], 22.4));
check('the arrow is small and solid: 12 percent of the ring high, 60 percent visible alone, never under 7 px, a gap off the ring, the saved marker row on (1)', J('[CAMPHEAD.markH, CAMPHEAD.markA, CAMPHEAD.arrowMin, CAMPHEAD.arrowGap > 0, CAMP.heading.marker]').join() === '0.12,0.6,7,true,1');
check('no peak and no gapped ring any more: the ring is whole, the arrow stands clear of it', J("typeof campHeadPeak + typeof campHeadArc") === 'undefinedundefined');

console.log('B. the ring');
const r = (m, l, s) => J(`campHeadRing(${m}, ${l}, ${s})`);
check('off draws nothing at any level or hit', r(0, 0.1, 0).a === 0 && r(0, 1, 100).a === 0);
check('on hit: nothing at full level at rest', r(1, 1, 99999).a === 0);
check('on hit: a hit lights it bright and thick, then it fades back within 1.5 s', r(1, 1, 0).a > 0.9 && r(1, 1, 0).w > 2 && r(1, 1, 1499).a < 0.4 && r(1, 1, 1500).a === 0);
check('on hit: under half the level it stays visible (0.7)', near(r(1, 0.4, 99999).a, 0.7));
check('always: a faint hairline at full level, near 35 percent at empty, never over the low-level 0.7', r(2, 1, 99999).a > 0.1 && r(2, 1, 99999).a < 0.2 && r(2, 0.6, 99999).a < 0.35);

console.log('C. the level and the switches');
check('a fighter\'s level is its hull share', J('campHeadLevel({ carrier: {} }, { hp: 30, maxHp: 120 })') === 0.25);
check('the cruiser\'s level is its shield share', (() => { g.run('window.__C = campNew(1, [], {}); __C.shield = campShieldMax(__C) / 4;'); return near(J('campHeadLevel(__C, __C.carrier)'), 0.25, 1e-9); })());
check('defaults: pointer on, size 1, ring on hit', J('[campHeadOn(), CAMP.heading.size, CAMP.heading.ring]').join() === 'true,1,1');
check('the N panel has the four rows in the view group', ['heading', 'headsize', 'shieldring', 'headmarker'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the ship he flies (the cruiser here) is owned by the ring: the old arc and ring skip it; a switch off gives them back', J('campHeadOwns({ camp: __C }, __C.carrier)') === true && (() => { g.run('CAMP.flags.heading = false'); const o = J('campHeadOwns({ camp: __C }, __C.carrier)'); g.run('CAMP.flags.heading = true'); return o === false; })());
check('another ship is not owned', J('campHeadOwns({ camp: __C }, { id: "x", hp: 1 })') === false);
check('the quiet ring gives way to the shield bubble on a fighter that carries a shield, and only there (Troy, 23 Dec 2026)', (() => { const was = J('CAMP.flags.bubble'); g.run('CAMP.flags.bubble = true'); const on = J('[campHeadRingHidden({ kind: "fighter", fsh: 10 }), campHeadRingHidden({ kind: "fighter" }), campHeadRingHidden(__C.carrier), campHeadRingHidden(null)]').join(); g.run('CAMP.flags.bubble = false'); const off = J('campHeadRingHidden({ kind: "fighter", fsh: 10 })'); g.run('CAMP.flags.bubble = ' + JSON.stringify(was)); return on === 'true,false,false,false' && off === false; })());
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
