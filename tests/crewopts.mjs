// smoke: the crew options page's drawing code runs for every style, person and view (a stand-in canvas), and the cast is eight distinct people
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const CREWLOOK = require('../src/crewlook.js');
let failed = 0; const check = (n, ok) => { console.log((ok ? '  ok   ' : '  FAIL ') + n); if (!ok) failed++; };
const mkctx = () => { const calls = { n: 0 }; return new Proxy({}, { get: (t, k) => k === '__calls' ? calls : (k in t ? t[k] : (...a) => { calls.n++; return /Gradient|Pattern/.test(k) ? { addColorStop() {} } : undefined; }), set: (t, k, v) => { t[k] = v; return true; } }); };
check('three styles and three cartoony ones, eight people, each with an expression', CREWLOOK.STYLES.length === 3 && CREWLOOK.TOONS.length === 3 && CREWLOOK.CAST.every(p => CREWLOOK.EX[p.id]) && CREWLOOK.CAST.length === 8 && new Set(CREWLOOK.CAST.map(p => p.id)).size === 8);
check('the cast is varied: ages from the early twenties (Pim is 23: Troy, 12 Dec 2026) to sixties, five or more skin tones, glasses and beards among them', Math.min(...CREWLOOK.CAST.map(p => p.age)) === 23 && CREWLOOK.BYID.pim.age === 23 && Math.max(...CREWLOOK.CAST.map(p => p.age)) >= 60 && new Set(CREWLOOK.CAST.map(p => p.skin)).size === 8 && CREWLOOK.CAST.some(p => p.glasses) && CREWLOOK.CAST.some(p => p.beard !== 'none'));
let ok = true, total = 0;
[...CREWLOOK.STYLES, ...CREWLOOK.TOONS, ...CREWLOOK.TOONS4, ...CREWLOOK.TOONS5, ...CREWLOOK.TOONS6, ...CREWLOOK.TOONS7, ...CREWLOOK.TOONS8, ...CREWLOOK.TOONS9].forEach(st => CREWLOOK.CAST.forEach(p => { try { const c = mkctx(); CREWLOOK.portrait(c, st, p, 0, 0, 1); CREWLOOK.figure(c, st, p, 50, 50, 400, Math.PI / 2); total += c.__calls.n; } catch (e) { ok = false; console.log(st.id, p.id, e.message); } }));
check('every style draws every person, portrait and room figure, without an error (' + total + ' calls)', ok && total > 5000);
{ // the grey hair of the two older men (Troy, 13 Dec 2026: "is that their hair? it looks like a cap")
  const B = CREWLOOK.BYID, sk = CREWLOOK.skull(40, 1, 103, 0.5, 2.5), ink = []; const c = mkctx(); c.stroke = () => ink.push([c.strokeStyle, c.lineWidth]);
  CREWLOOK.hairFront(c, CREWLOOK.TOONS9[1], B.hale, 40, 1);
  check('Hale and Arjun have hair styles of their own (greycrop, greypart) in their old greys and at 55 and 60; nobody else has them; the old cap styles are still in the painter', B.hale.hair.style === 'greycrop' && B.hale.hair.color === '#cfd3d6' && B.hale.age === 55 && B.arjun.hair.style === 'greypart' && B.arjun.hair.color === '#9ea4a8' && B.arjun.age === 60 && CREWLOOK.CAST.filter(p => CREWLOOK.GREY[p.hair.style]).length === 2 && /case 'crop':/.test(String(CREWLOOK.hairFront)) && /case 'side':/.test(String(CREWLOOK.hairFront)));
  check('the grey hair sits on the skull (at most 3 above the crown, mirrored foot above the ear\'s middle) and its hairline is a thin grey line, not the ink', sk.length > 10 && Math.min(...sk.map(q => q[1])) >= 55 && sk[0][1] <= 103 && sk[0][0] < 75 && ink.length >= 3 && ink[0][0] !== CREWLOOK.TOONS9[1].ink && ink[0][1] < CREWLOOK.TOONS9[1].line * 0.6 && ink[ink.length - 1][0] === CREWLOOK.TOONS9[1].ink);
}
check('colour helpers', CREWLOOK.mix('#000000', '#ffffff', 0.5) === '#808080' && CREWLOOK.shade('#808080', -1) !== '#808080');
console.log(failed ? '\nCREWOPTS FAIL (' + failed + ')' : '\nCREWOPTS PASS'); process.exit(failed ? 1 : 0);
