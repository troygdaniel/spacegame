// smoke: brake flames: two bright flames on the side the drift goes to, blowing along the drift, sized by speed, eased in and out, the fighter only, the sim untouched, the switch
// Night card space-game-night-looks-12dec (src/campbrakeflames.js; the parked card space-game-brake-flames). Plain Node.
// Run: node tests/campbrakeflames.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. when the jets fire and which way');
check('no brake, a slow ship, or the engine held against the brake: nothing', J('[campBrakeFlamesWant({ vx: 300, vy: 0, rot: 0 }, { brake: false }), campBrakeFlamesWant({ vx: 30, vy: 0, rot: 0 }, { brake: true }), campBrakeFlamesWant({ vx: 300, vy: 0, rot: 0 }, { brake: true, thrust: 1 })]').every(v => v === null));
const fw = J('campBrakeFlamesWant({ vx: 300, vy: 0, rot: 0 }, { brake: true, reverse: true })');
check('braking a forward drift: the jets blow FORWARD, along the drift (src/thrusters.js)', fw && near(fw.dx, 1) && near(fw.dy, 0) && fw.k > 0 && fw.k < 1, JSON.stringify(fw));
const sw = J('campBrakeFlamesWant({ vx: 0, vy: -200, rot: 0 }, { brake: true })');
check('a sideways drift is braked by jets that blow sideways, whatever the heading', sw && near(sw.dx, 0) && near(sw.dy, -1));
check('stronger at speed: full at 450 px/s and over, a least strength just over the least speed', J('campBrakeFlamesWant({ vx: 450, vy: 0, rot: 0 }, { brake: true }).k') === 1 && J('campBrakeFlamesWant({ vx: 900, vy: 0, rot: 0 }, { brake: true }).k') === 1 && near(J('campBrakeFlamesWant({ vx: 45.001, vy: 0, rot: 0 }, { brake: true }).k'), J('CAMPBRAKE.least'), 1e-3));
check('backing up (fluid flight on): the reverse jets blow forward from the nose', J('(() => { const was = CAMP.flags.fluid; CAMP.flags.fluid = true; const w = campBrakeFlamesWant({ vx: -20, vy: 0, rot: 0 }, { brake: true, reverse: true }); CAMP.flags.fluid = was; return w; })()').dx === 1);
check('fluid off: a slow backward drift shows nothing', J('campBrakeFlamesWant({ vx: -20, vy: 0, rot: 0 }, { brake: true, reverse: true })') === null);

console.log('B. the flames');
const sh = J('campBrakeFlamesShapes({ x: 100, y: 100 }, 40, { dx: 1, dy: 0 }, 1, 0)');
check('two jets, each an outer flame and a core: four triangles', sh.length === 4, sh.length);
check('both roots are ahead of the middle, one on each side; the tips are further ahead still', sh.every(o => o.pts[2] > 100 && o.pts[0] > o.pts[2]) && sh[0].pts[1] < 100 && sh[2].pts[1] > 100, JSON.stringify(sh[0]));
check('the roots sit on the hull: further out for a drift along the nose than for one to the side', (sh[0].pts[2] + sh[0].pts[4]) / 2 - 100 > (J('campBrakeFlamesShapes({ x: 100, y: 100, rot: Math.PI / 2 }, 40, { dx: 1, dy: 0 }, 1, 0)')[0].pts[2] - 100) + 1);
check('the core is shorter, narrower and white', (sh[1].pts[0] - sh[1].pts[2]) < (sh[0].pts[0] - sh[0].pts[2]) && Math.abs(sh[1].pts[3] - sh[1].pts[5]) < Math.abs(sh[0].pts[3] - sh[0].pts[5]) && sh[1].color === 0xffffff);
const len = o => Math.hypot(o.pts[0] - (o.pts[2] + o.pts[4]) / 2, o.pts[1] - (o.pts[3] + o.pts[5]) / 2);
check('a weak brake is a shorter flame; no strength or no hull is none', len(J('campBrakeFlamesShapes({ x: 0, y: 0 }, 40, { dx: 1, dy: 0 }, 0.4, 0)')[0]) < len(sh[0]) && J('[campBrakeFlamesShapes({ x: 0, y: 0 }, 40, { dx: 1, dy: 0 }, 0, 0).length, campBrakeFlamesShapes({ x: 0, y: 0 }, 0, { dx: 1, dy: 0 }, 1, 0).length]').join() === '0,0');
check('a flame is under a hull long, and scales with the hull', len(sh[0]) < 40 && near(len(J('campBrakeFlamesShapes({ x: 0, y: 0 }, 10, { dx: 1, dy: 0 }, 1, 0)')[0]) * 4, len(sh[0]), 1e-9));
check('it flickers with the clock and is the same for the same clock (no random number)', len(J('campBrakeFlamesShapes({ x: 0, y: 0 }, 40, { dx: 1, dy: 0 }, 1, 50)')[0]) !== len(sh[0]) && JSON.stringify(J('campBrakeFlamesShapes({ x: 100, y: 100 }, 40, { dx: 1, dy: 0 }, 1, 0)')) === JSON.stringify(sh));
check('the strength eases up in 90 ms and down in 180', near(J('campBrakeFlamesEase(0, 1, 45)'), 0.5) && near(J('campBrakeFlamesEase(1, 0, 90)'), 0.5) && J('campBrakeFlamesEase(0.9, 1, 500)') === 1 && J('campBrakeFlamesEase(0.1, 0, 500)') === 0);

console.log('C. the switch, and drawing only');
check('on by default (CAMP.flags.brakeflames)', J('campBrakeFlamesOn()') === true);
check('the flag off: off', J('(() => { CAMP.flags.brakeflames = false; const v = campBrakeFlamesOn(); CAMP.flags.brakeflames = true; return v; })()') === false);
const src = readFileSync(ROOT + '/src/campbrakeflames.js', 'utf8'), code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('nothing of the ship is written (no u.vx =, u.x =, u.rot =) and no random number', !/\bu\.(vx|vy|x|y|rot|hp)\s*[-+*]?=[^=]/.test(code) && !/Math\.random/.test(code));
check('the cruiser is left out (Troy, 3 Dec 2026)', /u === C\.carrier \|\| u\.kind === 'carrier'/.test(code));
check('the scene calls it once a frame', /campBrakeFlamesSync\(this\)/.test(readFileSync(ROOT + '/src/campaignscene.js', 'utf8')));
const u0 = '({ x: 1, y: 2, vx: 300, vy: 10, rot: 0.3 })';
check('the unit handed in comes back as it went', J(`(() => { const u = ${u0}, b = JSON.stringify(u); const w = campBrakeFlamesWant(u, { brake: true }); campBrakeFlamesShapes(u, 40, w, 1, 5); return JSON.stringify(u) === b; })()`) === true);
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
process.exit(failed ? 1 : 0);
