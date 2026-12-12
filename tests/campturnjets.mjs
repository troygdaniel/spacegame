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
console.log('D. every flying ship (night card space-game-night-looks-12dec)');
const LIST = on => J(`(() => { const was = CAMP.flags.alljets; CAMP.flags.alljets = ${on}; const C = { carrier: { id: 'c', hp: 9, x: 0, y: 0 }, ships: [{ id: 'f', team: 'earth', kind: 'fighter', hp: 1, x: 5, y: 5 }, { id: 'r', team: 'alien', kind: 'raider', hp: 1, x: 5, y: 5 }, { id: 'g', team: 'alien', kind: 'gunship', hp: 1, x: 5, y: 5 }, { id: 'e', team: 'earth', kind: 'escort', hp: 1, x: 5, y: 5 }, { id: 'm', team: 'alien', kind: 'mother', hp: 1, x: 5, y: 5 }, { id: 't', team: 'alien', kind: 'tower', hp: 1, x: 5, y: 5 }, { id: 'd', team: 'alien', kind: 'drone', hp: 0, x: 5, y: 5 }, { id: 'k', team: 'earth', kind: 'miner', hp: 1, docked: true, x: 5, y: 5 }] }; const o = campTurnJetsList(C).map(u => u.id).join(); CAMP.flags.alljets = was; return o; })()`);
check('on by default: the cruiser, his fighters, the aliens and the escorts; never the mothership, a tower, a dead or a docked ship', J('campTurnJetsAll()') === true && LIST(true) === 'c,f,r,g,e', LIST(true));
check('the switch off: the list as it was (the cruiser and his fighters; the pirates only while they fly like him)', LIST(false) === 'c,f', LIST(false));
check('a hostile the sensors do not see shows no jets', J(`campTurnJetsList({ carrier: { id: 'c', hp: 9, x: 0, y: 0 }, ships: [{ id: 'far', team: 'alien', kind: 'raider', hp: 1, x: 9e6, y: 0 }, { id: 'pal', team: 'earth', kind: 'escort', hp: 1, x: 9e6, y: 0 }] }).map(u => u.id).join()`) === 'c,pal');
check('an enemy turning left fires the same two jets as the player (one rule: thrusterTurn)', /thrusterTurn\(rate >= 0 \? 1 : -1\)/.test(readFileSync(ROOT + '/src/campturnjets.js', 'utf8')));
console.log('E. a small ship\'s jets can be seen (night card space-game-night-polish-12dec)');
const SM = J(`(() => { const z = 0.7, L = 26, dim = o => ({ out: Math.hypot(o.pts[0] - (o.pts[2] + o.pts[4]) / 2, o.pts[1] - (o.pts[3] + o.pts[5]) / 2) * z, wid: Math.hypot(o.pts[2] - o.pts[4], o.pts[3] - o.pts[5]) * z });
  const was = campTurnJetsShapes(0, 0, 0, L, 3, 1).map(dim), now = campTurnJetsShapes(0, 0, 0, L, 3, 1, campTurnJetsLeast(L * z, z)).map(dim), big = campTurnJetsLeast(50 * z, z), half = campTurnJetsShapes(0, 0, 0, L, 1.35, 1, campTurnJetsLeast(L * z, z)).map(dim);
  return { was, now, big, half, same: JSON.stringify(campTurnJetsShapes(3, 4, 1, 60, 2, 1)) === JSON.stringify(campTurnJetsShapes(3, 4, 1, 60, 2, 1, null)), none: campTurnJetsShapes(0, 0, 0, L, 0.1, 1, campTurnJetsLeast(L * z, z)).length }; })()`);
check('a 26 px raider at zoom 0.70, a full turn: the jets were under 4 px long and 1.5 px wide on the screen, and are now 7 by 3', SM.was.every(d => d.out < 4 && d.wid < 1.5) && SM.now.every(d => Math.abs(d.out - 7) < 0.01 && Math.abs(d.wid - 3) < 0.01), JSON.stringify([SM.was, SM.now]));
check('a gentler turn is smaller, as ever; no turn, no jets; a ship of 35 px or more on the screen (his fighter) is as it was', SM.half.every(d => d.out < 7 && d.out > 3.4) && SM.none === 0 && SM.big === null && SM.same === true, JSON.stringify(SM.half));
check('the frame gives the least only with every ship\'s jets on (the looks\' switch), from the hull\'s length on the screen, and then places the jets on the ship\'s own hull', /campTurnJetsAll\(\) \? campTurnJetsLeast\(L0 \* z, z\) : null, L = least \? L0 : Math\.max\(L0, K\.minPx \* 4 \/ z\)/.test(readFileSync(ROOT + '/src/campturnjets.js', 'utf8')));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
