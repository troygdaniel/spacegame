// smoke: steady flames and side jets: the turn rate read from the heading, the strength by rate, the nose and tail jets on the Long Haul's sides, the size scale, the N rows, the 3D look's flame bends only with the switch off
// Card space-game-steady-thrusters-side-jets (src/campturnjets.js; Troy, 4 Dec 2026). Plain Node; the look is a picture and was not seen in Chrome.
// Run: node tests/campturnjets.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the turn rate and its strength');
check('no history, a hitch or a stopped clock is no turn', J('[campTurnJetsRate(null, 1, 16, 0), campTurnJetsRate(0, 1, 300, 0), campTurnJetsRate(0, 1, 0, 0)]').join() === '0,0,0');
check('a heading that grows 0.1 rad in 50 ms is 2 rad/s, eased in (full ease at 70 ms: all of it)', near(J('campTurnJetsRate(0, 0.1, 50, 0)'), 2 * 50 / 70, 1e-9));
check('the wrap at pi is not a spin: 3.1 to -3.1 is a small turn the short way round', J('campTurnJetsRate(3.1, -3.1, 70, 0)') > 0 && J('campTurnJetsRate(3.1, -3.1, 70, 0)') < 1.2);
check('under 0.3 rad/s nothing, 2.4 and over full, 1.35 half', J('[campTurnJetsStrength(0.2), campTurnJetsStrength(-0.3), campTurnJetsStrength(2.4), campTurnJetsStrength(-9), campTurnJetsStrength(1.35)]').join() === '0,0,1,1,0.5');

console.log('B. the jets');
check('no turn, no size, or no ship: no jets', J('[campTurnJetsShapes(0, 0, 0, 40, 0.1, 1).length, campTurnJetsShapes(0, 0, 0, 40, 2, 0).length, campTurnJetsShapes(0, 0, 0, 0, 2, 1).length]').join() === '0,0,0');
const left = J('campTurnJetsShapes(100, 100, 0, 40, -2.4, 1)'), right = J('campTurnJetsShapes(100, 100, 0, 40, 2.4, 1)');
check('two jets, one at the nose (ahead of the middle) and one at the tail (behind it)', left.length === 2 && left[0].pts[2] > 100 && left[1].pts[2] < 100, JSON.stringify(left));
const tipY = o => o.pts[1], rootY = o => (o.pts[3] + o.pts[5]) / 2;
check('a LEFT turn (rot 0, y down: left is up the screen): the nose jet is on the RIGHT (below) and blows right (down), the tail jet on the LEFT (above) and blows up, as the Long Haul fires them', rootY(left[0]) > 100 && tipY(left[0]) > rootY(left[0]) && rootY(left[1]) < 100 && tipY(left[1]) < rootY(left[1]), JSON.stringify(left));
check('a RIGHT turn is the other way round', rootY(right[0]) < 100 && tipY(right[0]) < rootY(right[0]) && rootY(right[1]) > 100 && tipY(right[1]) > rootY(right[1]));
const big = J('campTurnJetsShapes(0, 0, 0, 40, 2.4, 2)'), one = J('campTurnJetsShapes(0, 0, 0, 40, 2.4, 1)'), small = J('campTurnJetsShapes(0, 0, 0, 10, 2.4, 1)');
const len = o => Math.abs(o.pts[1] - (o.pts[3] + o.pts[5]) / 2);
check('the jets scale with the ship (a quarter the hull, a quarter the jet) and with the N size row (twice)', near(len(small[0]) * 4, len(one[0]), 1e-9) && near(len(big[0]), 2 * len(one[0]), 1e-9));
check('a jet is short: under a quarter of the hull', len(one[0]) < 40 * 0.25);
check('a gentle turn is a smaller, fainter jet than a hard one', len(J('campTurnJetsShapes(0, 0, 0, 40, 0.6, 1)')[0]) < len(one[0]) && J('campTurnJetsShapes(0, 0, 0, 40, 0.6, 1)')[0].a < one[0].a);

console.log('C. the switches, the rows and the straight flame');
check('defaults: on, size 1', J('[campTurnJetsOn(), CAMP.turnjets.size]').join() === 'true,1');
check('the N panel has the two rows in the view group', ['turnjets', 'turnjetsize'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the 3D look bends the flame only when the switch is off', /bend = typeof campTurnJetsOn === 'function' && campTurnJetsOn\(\) \? 0 :/.test(readFileSync(ROOT + '/src/look3dpaint.js', 'utf8')));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
