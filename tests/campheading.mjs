// smoke: heading triangle and quiet ring: the triangle's corners, the ring's opacity by level and hit (off / on hit / always), the level of a fighter and of the cruiser, the N rows, the old arc skips the ship he flies
// Card space-game-heading-pointer-quiet-ring (src/campheading.js; Troy, 4 Dec 2026). Plain Node; the look is a picture and was not seen in Chrome.
// Run: node tests/campheading.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the bump');
const bp = J('campHeadBump(100, 50, 0, 20, 2, 14)');
check('facing east: 15 corners, the middle one is the nose, h = 2 outside the ring on the nose line; the ends are ON the ring', bp.length === 15 && near(bp[7][0], 122) && near(bp[7][1], 50) && near(Math.hypot(bp[0][0] - 100, bp[0][1] - 50), 20, 1e-9) && near(Math.hypot(bp[14][0] - 100, bp[14][1] - 50), 20, 1e-9));
check('it is symmetric about the nose line and never lower than the ring', near(bp[3][1] - 50, -(bp[11][1] - 50), 1e-9) && bp.every(q => Math.hypot(q[0] - 100, q[1] - 50) >= 20 - 1e-9));
const bs = J('campHeadBump(0, 0, Math.PI / 2, 20, 2, 14)');
check('facing south (y down): the nose is below', near(bs[7][0], 0, 1e-9) && near(bs[7][1], 22));
check('the bump is small: its height is a tenth of the ring and its width about 4 h of ring', Math.hypot(bp[0][0] - bp[14][0], bp[0][1] - bp[14][1]) < 2 * 4 * 2);
check('the bump is a quarter of the old triangle: the table says 0.25, and a bump alone shows at 40 percent', J('[CAMPHEAD.bumpK, CAMPHEAD.bumpA]').join() === '0.25,0.4');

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
check('the N panel has the three rows in the view group', ['heading', 'headsize', 'shieldring'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the ship he flies (the cruiser here) is owned by the ring: the old arc and ring skip it; a switch off gives them back', J('campHeadOwns({ camp: __C }, __C.carrier)') === true && (() => { g.run('CAMP.flags.heading = false'); const o = J('campHeadOwns({ camp: __C }, __C.carrier)'); g.run('CAMP.flags.heading = true'); return o === false; })());
check('another ship is not owned', J('campHeadOwns({ camp: __C }, { id: "x", hp: 1 })') === false);
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
