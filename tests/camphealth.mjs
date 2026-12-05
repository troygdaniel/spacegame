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
console.log('B. the places');
const L = J('campHealthGeom(1, "left")'), M = J('campHealthGeom(1, "centre")'), B = J('campHealthGeom(2, "centre")');
check('the centre block is centred on the screen and the left block is at the margin', Math.abs(M.x + M.w / 2 - J('W') / 2) <= 1 && L.x === J('CAMPHEALTH.edge'));
check('both end above the bottom key line (the screen\'s bottom less 60) and do not overlap each other', M.y + M.h <= J('H') - 55 && L.y + L.h <= J('H') - 55 && L.x + L.w < M.x);
check('the pilots\' radio line stands above the left block', J('H - CAMP.corner.radio') <= L.y);
check('size 2 is twice as wide; size 0 or none falls back to 1', B.w === 2 * M.w && J('campHealthGeom(0, "left").w') === L.w);
console.log('C. the flash');
check('1 at the hit, fading, 0 after a second', J('campHealthFlash(100, 100)') === 1 && J('campHealthFlash(100, 600)') === 0.5 && J('campHealthFlash(100, 1100)') === 0 && J('campHealthFlash(100, 50)') === 0);
console.log('D. the switches and the rows');
check('bars on, always-on ring off: the old rings are off; with the ring on or the bars off they are back', J('(() => { CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false; const a = campHealthRingsOff(); CAMP.flags.alwaysring = true; const b = campHealthRingsOff(); CAMP.flags.alwaysring = false; CAMP.flags.healthbars = false; const c = campHealthRingsOff(); CAMP.flags.healthbars = true; return [a, b, c].join(); })()') === 'true,false,false');
check('the defaults: bars on, flash on, always-on ring off, size 1', J('[CAMP.flags.healthbars, CAMP.flags.hitflash, CAMP.flags.alwaysring, CAMP.healthbars.size]').join() === 'true,true,false,1');
check('the N panel has the four rows in the view group', ['healthbars', 'hitflash', 'healthsize', 'alwaysring'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the hull arc skips every ship while the bars are on', (() => { g.run('CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false;'); return J('slookArcDraw({ lineStyle() {}, strokePoints() {}, fillStyle() {} }, { camp: __C }, __C.carrier, 1)') === false; })());
console.log(failed ? `\nHEALTH FAIL (${failed})` : '\nHEALTH PASS');
process.exit(failed ? 1 : 0);
