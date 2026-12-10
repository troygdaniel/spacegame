// smoke: the crew options page's drawing code runs for every style, person and view (a stand-in canvas), and the cast is eight distinct people
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const CW = require('../tools/crewopts.js');
let failed = 0; const check = (n, ok) => { console.log((ok ? '  ok   ' : '  FAIL ') + n); if (!ok) failed++; };
const mkctx = () => { const calls = { n: 0 }; return new Proxy({}, { get: (t, k) => k === '__calls' ? calls : (k in t ? t[k] : (...a) => { calls.n++; return /Gradient|Pattern/.test(k) ? { addColorStop() {} } : undefined; }), set: (t, k, v) => { t[k] = v; return true; } }); };
check('three styles and three cartoony ones, eight people, each with an expression', CW.STYLES.length === 3 && CW.TOONS.length === 3 && CW.CAST.every(p => CW.EX[p.id]) && CW.CAST.length === 8 && new Set(CW.CAST.map(p => p.id)).size === 8);
check('the cast is varied: ages from teens to sixties, five or more skin tones, glasses and beards among them', Math.min(...CW.CAST.map(p => p.age)) < 22 && Math.max(...CW.CAST.map(p => p.age)) >= 60 && new Set(CW.CAST.map(p => p.skin)).size === 8 && CW.CAST.some(p => p.glasses) && CW.CAST.some(p => p.beard !== 'none'));
let ok = true, total = 0;
[...CW.STYLES, ...CW.TOONS].forEach(st => CW.CAST.forEach(p => { try { const c = mkctx(); CW.portrait(c, st, p, 0, 0, 1); CW.figure(c, st, p, 50, 50, 400, Math.PI / 2); total += c.__calls.n; } catch (e) { ok = false; console.log(st.id, p.id, e.message); } }));
check('every style draws every person, portrait and room figure, without an error (' + total + ' calls)', ok && total > 5000);
check('colour helpers', CW.mix('#000000', '#ffffff', 0.5) === '#808080' && CW.shade('#808080', -1) !== '#808080');
console.log(failed ? '\nCREWOPTS FAIL (' + failed + ')' : '\nCREWOPTS PASS'); process.exit(failed ? 1 : 0);
