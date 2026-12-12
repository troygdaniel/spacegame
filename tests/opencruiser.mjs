// smoke: the opening's cruiser worn in (play lane only): the switch, the patches and marks keep clear of the viewport the camera goes in through, the lights blink, it paints without an error on a stand-in context
// Card space-game-title-briefing-one-shot (src/opencruiser.js; her picture is src/openart.js, the stage src/openstage.js). The look itself is judged in Chrome by hand.
// Run: node tests/opencruiser.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
// a stand-in 2D context: every call is counted, a gradient is an object with addColorStop
g.run(`var ocCtx = () => { const calls = {}, grad = { addColorStop() {} }; return new Proxy({ calls }, { get(t, k) { if (k === 'calls') return calls; if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => { calls[k] = (calls[k] || 0) + 1; return grad; }; if (typeof k !== 'string') return undefined; return (...a) => { calls[k] = (calls[k] || 0) + 1; }; }, set() { return true; } }); };`);

console.log('A. the switch');
check('on in the table; off with the flag', J('CAMP.flags.opencruiser') === true && J('openCruiserOn()') === true && P(`CAMP.flags.opencruiser = false; const off = openCruiserOn(); CAMP.flags.opencruiser = true; return off;`) === false);
check('off: the stage paints nothing over her and no extra light', P(`CAMP.flags.opencruiser = false; const c = ocCtx(); OPENSTAGE.wear(c); const n = Object.keys(c.calls).length; CAMP.flags.opencruiser = true; return n;`) === 0);

console.log('B. what is painted');
check('on: the stage paints over her (fills, a clip to her hull, strokes) with no error', P(`const c = ocCtx(); OPENSTAGE.wear(c); return c.calls.fillRect > 30 && c.calls.clip >= 2 && c.calls.stroke > 10 && c.calls.restore === c.calls.save;`));
check('nothing is put over the viewport the camera goes in through, or round it', P(`const w = OPENART.SHIP.win, C = OPENCRUISER, hit = (x, y, bw, bh) => x < w.x + w.w + 8 && x + bw > w.x - 8 && y < w.y + w.h + 6 && y + bh > w.y - 6; return !C.plates.some(p => hit(p[0], p[1], p[2], p[3])) && !C.soot.some(s => hit(s[0] - s[2], s[1] - s[3], 2 * s[2], 2 * s[3])) && !hit(C.gun.x - 15, C.gun.y - 16, 56, 16) && !hit(C.pipe.x0, C.pipe.y - 8, C.pipe.x1 - C.pipe.x0, 12);`));
check('every patch lies on her (inside her picture) and no two are the same place', P(`const S = OPENART.SHIP, pl = OPENCRUISER.plates; return pl.length >= 6 && pl.every(p => p[0] > 60 && p[0] + p[2] < 1100 && p[1] > 100 && p[1] + p[3] < 292) && new Set(pl.map(p => p[0] + ',' + p[1])).size === pl.length;`));
check('the patches are not one colour (whatever paint was to hand)', P(`return new Set(OPENCRUISER.plates.map(p => p[4])).size >= 4;`));
check('a light is a short flash each turn and dim between, never dark', P(`let hi = 0, lo = 0; for (let t = 0; t < 20; t += 0.05) { const b = openCruiserBlink(t, 1.9, 0); if (b === 1) hi++; else if (b > 0 && b < 0.3) lo++; else return false; } return hi > 3 && lo > hi * 3;`));
check('the lights are drawn each frame without an error', P(`const c = ocCtx(); openCruiserLights(c, 1.234); return c.calls.fillRect === OPENCRUISER.lights.length;`));

console.log('C. files');
const html = srcOf('index.html'), stage = srcOf('src/openstage.js'), code = srcOf('src/opencruiser.js');
check('the script tag is before the stage', /src="src\/opencruiser\.js"><\/script>\n(<script src="src\/[a-z]+\.js"><\/script>\n)*<script src="src\/openstage\.js">/.test(html));
check('both of her pictures (far, and bare for near) get the same wear, and the lights follow her engines', (stage.match(/S\.wear\(x\);/g) || []).length === 2 && /A\.shipBurn\(ctx, t\); if \(typeof openCruiserOn === 'function' && openCruiserOn\(\)\) openCruiserLights\(ctx, t\);/.test(stage));
check('no word and no number of the simulation', !/uiText\(/.test(code) && !/campNew|campStep/.test(code));
console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
