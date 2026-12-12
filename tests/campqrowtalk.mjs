// smoke: the open Q row keeps clear of the speaker's line (src/camppagehud.js campPageHudQrowTop, night card space-game-night-critic2-12dec): under the goal panel as before with no line up, under the band of a radio scene's words while one stands over the flight; the scene's sync asks it (plain Node, no Chrome)
// Run: node tests/campqrowtalk.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
check('1 no line up: the row stands where it stood, under the goal panel', J('campPageHudQrowTop(86.4, null, 1, 7)') === 86 && J('campPageHudQrowTop(120, undefined, 0.8, 7)') === 120);
check('2 a line is up and its band reaches lower than the goal panel: the row stands under the band, a gap below it', J('campPageHudQrowTop(86, { x: 640, y: 118, w: 800, h: 96 }, 1, 7)') === 118 + 48 + 7);
check('3 the band is in game px: a smaller page scales it', J('campPageHudQrowTop(60, { x: 640, y: 118, w: 800, h: 96 }, 0.5, 4)') === Math.round(166 * 0.5 + 4));
check('4 a band that ends above the goal panel\'s foot moves nothing', J('campPageHudQrowTop(200, { x: 640, y: 118, w: 800, h: 96 }, 1, 7)') === 200);
check('5 a page with no size yet is no error', J('campPageHudQrowTop(86, { x: 640, y: 118, w: 800, h: 96 }, 0, 7)') === 86 && J('campPageHudQrowTop(undefined, null, 1, 7)') === 0);
if (J(`typeof campPageHudTalkRect === 'function'`)) check('6 the band is the one the place pills and the radio note keep clear of: none in a cinematic or with no line', J('campPageHudTalkRect({ m1s: { low: true, band: { alpha: 1, displayWidth: 800, displayHeight: 96, x: 640, y: 118 } } }, 0, 0)') === null && J('campPageHudTalkRect({ m1s: { low: false, band: { alpha: 0, displayWidth: 800, displayHeight: 96, x: 640, y: 118 } } }, 0, 0)') === null && J('campPageHudTalkRect({ m1s: { low: false, band: { alpha: 1, displayWidth: 800, displayHeight: 96, x: 640, y: 118 } } }, 0, 10).y') === 128);
else console.log('  (6 skipped: this build has no band rule of the polish round; the row then stands where it stood)');
const src = readFileSync(ROOT + '/src/camppagehud.js', 'utf8');
check('7 the sync places the open row with it, under the goal panel and the band', /set\(R\.qrow\.el, 'top', campPageHudQrowTop\(\(gr\.bottom - r\.top\) \+ 0\.5 \* fs, typeof campPageHudTalkRect === 'function' \? campPageHudTalkRect\(s, 0, soy\) : null, k, 0\.5 \* fs\) \+ 'px'\)/.test(src));
check('8 no error was logged', g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
