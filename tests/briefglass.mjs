// smoke: the room's own briefing on the wall screen's glass (src/briefglass.js): what is painted, only in a room the opening's look drew, the page's classes each time the page is made, and the room's key line dark under the briefing
// Run: node tests/briefglass.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame({ m1story: 'table', storyfix: 'table', walkin: 'table' }), P = e => JSON.parse(g.run(`JSON.stringify((() => { ${e} })()) ?? 'null'`));
g.run(`
  window.__g = () => { const calls = [], o = { calls, fillStyle: (c, a) => { calls.push(['fill', c, a]); return o; }, fillRect: (x, y, w, h) => { calls.push(['rect', x, y, w, h]); return o; }, lineStyle: (w, c, a) => { calls.push(['line', w, c, a]); return o; }, strokeRect: (x, y, w, h) => { calls.push(['stroke', x, y, w, h]); return o; } }; return o; };
  window.__scene = rrl => ({ add: { graphics: __g }, wroom: rrl ? { rrl: { L: { tiles: [] } } } : { M: {} } });
  window.__el = () => { const c = []; return { c, classList: { add: k => { if (c.indexOf(k) < 0) c.push(k); } } }; };
`);

const plan = P('return briefGlassPlan()');
check('the glass is painted back to front: the dark ground far past the frame, the glass on the 1280 by 720 frame, the panel, two rules, the short cyan rule', plan.length === 6 && plan[0].x <= -1000 && plan[0].w >= 3280 && plan[0].a === 1 && plan[1].x === 0 && plan[1].y === 0 && plan[1].w === 1280 && plan[1].h === 720 && plan[1].a === 1, JSON.stringify(plan.slice(0, 2)));
check('nothing of the room shows through: the ground and the glass are opaque, and they are the wall pages\' own colours', P('return [BRIEFGLASS.ground, BRIEFGLASS.bg, BRIEFGLASS.panel].map(c => "#" + c.toString(16).padStart(6, "0")).join() === [WALLPAGES.ground, WALLPAGES.bg, WALLPAGES.panel].join()'));
check('the panel lies between the page\'s heading and its bonus row, and holds the map\'s frame and the moments\' strip', P('const B = BRIEFGLASS.band, F = SCRBRIEF.frame; return B.y0 < F.y && B.y0 > 720 * 0.04 + 60 && B.y1 > 720 * 0.68 + 40 && B.y1 > F.y + F.h && B.y1 < 720 * 0.95 - 20'));
check('every piece is inside the frame but the ground', plan.slice(1).every(r => r.x >= 0 && r.y >= 0 && r.x + r.w <= 1280 && r.y + r.h <= 720));

check('it is on only in a room the opening\'s look drew: the old room, no room and a stand-in that answers anything are not', P(`const any = new Proxy(function () {}, { get: () => any, apply: () => any });
  return [briefGlassOn(__scene(true)), briefGlassOn(__scene(false)), briefGlassOn({}), briefGlassOn(null), briefGlassOn({ wroom: any }), briefGlassOn({ wroom: { rrl: true } })]`).join() === 'true,false,false,false,false,false');
const drawn = P(`const s = __scene(true), bf = {}, put = []; const ok = briefGlass(s, bf, (o, d) => { put.push(d); return o; }); const g = s.add.graphics; return { ok, glass: bf.glass, put };`);
check('in such a room it paints under the briefing\'s own drawing (one layer over the veil) and marks the briefing', drawn.ok === true && drawn.glass === true && drawn.put.join() === '1', JSON.stringify(drawn));
const rects = P(`const s = __scene(true), bf = {}; let G = null; briefGlass(s, bf, o => (G = o)); return G.calls.filter(c => c[0] === 'rect').length`);
check('each piece of the plan is one filled rectangle', rects === plan.length, rects);
check('in the old room it paints nothing and marks nothing', P(`const s = __scene(false), bf = {}; let n = 0; const ok = briefGlass(s, bf, o => { n++; return o; }); return [ok, n, bf.glass === undefined]`).join() === 'false,0,true');

check('the page\'s classes are put on each time the page is made: its own name always, the glass\'s only on the glass', P(`const a = { el: __el(), glass: true }, b = { el: __el() }; scrBriefDress(a); scrBriefDress(a); scrBriefDress(b); return [a.el.c.join(), b.el.c.join(), scrBriefDress({}), scrBriefDress(null)]`).join('|') === 'sc-bf,rrl-bf|sc-bf|false|false');
check('the map\'s frame on the glass is the board\'s square line; anywhere else the frame is left to the map\'s own painter', P(`const G = __g(), F = SCRBRIEF.frame; const on = briefGlassFrame({ bf: { glass: true } }, G, F), off = briefGlassFrame({ bf: {} }, __g(), F), none = briefGlassFrame({}, __g(), F);
  return [on, off, none, G.calls.map(c => c[0]).join(), G.calls[0][2] === BRIEFGLASS.line]`).join() === 'true,false,false,line,stroke,true');

// the stylesheet: the look's rules are all under the glass's class, the fit's under the page's own name, and the page is linked
const css = readFileSync(ROOT + '/src/briefglass.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), rules = css.split('}').map(r => r.trim()).filter(Boolean), html = readFileSync(ROOT + '/index.html', 'utf8');
check('every rule of the stylesheet is under the glass\'s class or the briefing page\'s own', rules.length > 10 && rules.every(r => r.split('{')[0].split(',').every(sel => /\.sc-scr\.(rrl-bf|sc-bf)/.test(sel))), rules.find(r => !/\.sc-scr\.(rrl-bf|sc-bf)/.test(r)));
check('the briefing page\'s two rows wrap inside the page (the heading and its keys, the bonus and the pilots)', /\.sc-scr\.sc-bf>\.sc-abs>\.sc-r\{[^}]*flex-wrap:wrap/.test(css));
check('the page loads the stylesheet and the script', html.includes('<link rel="stylesheet" href="src/briefglass.css">') && html.includes('<script src="src/briefglass.js"></script>'));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
