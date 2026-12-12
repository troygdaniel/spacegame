// smoke: speed dust: a fixed lattice of near motes, placed from the camera alone (no state), faster than the world, streaks at speed, fades zoomed out, on only in the night build or a lane page, nothing of the sim written
// Night card space-game-night-looks-12dec (src/campspeeddust.js; 3-GAME's own idea: starfield depth). Plain Node.
// Run: node tests/campspeeddust.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. the lattice and the fade');
check('the motes are made once, the same every run (a seed, no Math.random), two layers', J('campSpeedDustMotes() === campSpeedDustMotes()') && J('campSpeedDustMotes().length') === J('CAMPDUST.n[0] + CAMPDUST.n[1]') && J('campSpeedDustMotes().every(m => m.x >= 0 && m.x < CAMPDUST.tile && m.y >= 0 && m.y < CAMPDUST.tile && (m.l === 0 || m.l === 1))'));
check('a far view has no near dust: nothing at zoom 0.3, all of it at 0.55, a share between', J('[campSpeedDustFade(0.3), campSpeedDustFade(0.1), campSpeedDustFade(0.55), campSpeedDustFade(2)]').join() === '0,0,1,1' && near(J('campSpeedDustFade(0.425)'), 0.5) && J('campSpeedDustAt(0, 0, 0.25, 1280, 720, 0, 0, 1).length') === 0);

console.log('B. on the screen');
const at = (mx, my, z, vx, vy) => J(`campSpeedDustAt(${mx}, ${my}, ${z}, 1280, 720, ${vx}, ${vy}, 1)`);
const a0 = at(1000, 500, 0.7, 0, 0), a1 = at(1000, 500, 0.7, 0, 0);
check('some motes are in view, every one inside the screen (a margin of nothing), under the cap', a0.length > 8 && a0.length <= J('CAMPDUST.cap') && a0.every(m => m.x >= 0 && m.x <= 1280 && m.y >= 0 && m.y <= 720), a0.length);
check('the same camera gives the same picture (no state)', JSON.stringify(a0) === JSON.stringify(a1));
check('at rest a mote is a dot (no streak)', a0.every(m => m.x1 === m.x && m.y1 === m.y));
const one = J('(() => { CAMPDUST_MOTES = [{ x: 100, y: 100, l: 0, k: 1 }]; const a = campSpeedDustAt(0, 0, 1, 1280, 720, 0, 0, 1), b = campSpeedDustAt(10, 0, 1, 1280, 720, 0, 0, 1); CAMPDUST_MOTES = null; return [a[0].x, b[0].x, a[0].y, b[0].y]; })()');
check('the camera goes 10 px right: the mote goes 13 px left (parallax 1.3: nearer than the ships, which go 10)', near(one[0] - one[1], 13) && one[2] === one[3], one.join());
const fast = at(1000, 500, 0.7, 300, 0), len = m => Math.hypot(m.x1 - m.x, m.y1 - m.y);
check('at speed every mote is a streak along the flight, its tail on the side it came from (it goes against the flight)', fast.length === a0.length && fast.every(m => m.x1 > m.x && m.y1 === m.y));
check('faster is longer, to a cap; the near layer streaks longer than the far one', len(at(1000, 500, 0.7, 150, 0)[0]) < len(fast[0]) && at(1000, 500, 0.7, 9000, 0).every(m => len(m) <= J('CAMPDUST.streakMax[1]') + 1e-9) && Math.max(...fast.map(len)) > Math.min(...fast.map(len)));
check('under the least speed: no streak', at(1000, 500, 0.7, 30, 0).every(m => len(m) === 0));

console.log('B2. in a fight the dust stands back (night card space-game-night-critic-12dec)');
const calm = (d, more = '') => J(`(() => { const was = campSeen; campSeen = () => true; const r = campSpeedDustCalm({ ships: [{ team: 'earth', hp: 5, x: 10, y: 0 }, { team: 'alien', hp: 5, x: ${d}, y: 0 ${more} }] }, { x: 0, y: 0 }); campSeen = was; return r; })()`); // (a hostile the sensors see: the stand-in battle has no sensors)
check('no hostile, or one far off: the dust is whole; one close: it is at its least; between: between, and it only falls as the hostile nears', J(`campSpeedDustCalm({ ships: [] }, { x: 0, y: 0 })`) === 1 && calm(5000) === 1 && calm(J('CAMPDUST.calm[1]')) === 1 && near(calm(100), J('CAMPDUST.calmA')) && near(calm(J('CAMPDUST.calm[0]')), J('CAMPDUST.calmA')) && calm(1250) > calm(1000) && calm(1250) < 1 && J('CAMPDUST.calmA') > 0 && J('CAMPDUST.calmA') < 1, [calm(100), calm(1000), calm(1250), calm(5000)].join());
check('a dead or a docked hostile does not count, nor one the sensors do not see; no ship flown: whole', calm(100, ', hp: 0') === 1 && calm(100, ', docked: true') === 1 && J(`(() => { const was = campSeen; campSeen = () => false; const r = campSpeedDustCalm({ ships: [{ team: 'alien', hp: 5, x: 100, y: 0 }] }, { x: 0, y: 0 }); campSeen = was; return r; })()`) === 1 && J(`campSpeedDustCalm({ ships: [] }, null)`) === 1);
console.log('C. the switch, and drawing only');
check('the flag is on in the table', J('CAMP.flags.speeddust') === true);
check('it follows the lane page rule: off when the page is not a lane or the night build, off with the flag off', J('(() => { const was = CAMP.flags.laneall; CAMP.flags.laneall = false; const off = campSpeedDustOn(); CAMP.flags.laneall = was; const lane = campLanePage(), on = campSpeedDustOn(); CAMP.flags.speeddust = false; const flagOff = campSpeedDustOn(); CAMP.flags.speeddust = true; return [off, on === lane, flagOff]; })()').join() === 'false,true,false');
check('slow ship: no dust at 120 px/s and under, whole at 220 and over, rising between; ?dustslow=0 restores the old dust', J('[campSpeedDustSlow(0), campSpeedDustSlow(120), campSpeedDustSlow(220), campSpeedDustSlow(480), campSpeedDustSlow(170) > 0 && campSpeedDustSlow(170) < 1]').join() === '0,0,1,1,true' && J('(() => { const w = typeof location === "undefined" ? undefined : location; globalThis.location = { search: "?dustslow=0" }; const off = campSpeedDustSlowOff(); globalThis.location = { search: "" }; const on = campSpeedDustSlowOff(); globalThis.location = w; return [off, on]; })()').join() === 'true,false');
check('the sync draws nothing when slow and uses the slow fade', /campSpeedDustSlow\(u \?/.test(readFileSync(ROOT + '/src/campspeeddust.js', 'utf8')));
const code = readFileSync(ROOT + '/src/campspeeddust.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('nothing of the sim is written, no Math.random, no clock', !/\b(u|C)\.[a-zA-Z.]+\s*[-+*]?=[^=]/.test(code) && !/Math\.random|Date\.now|performance\.now|time\.now/.test(code));
check('the scene calls it once a frame', /campSpeedDustSync\(this\)/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
