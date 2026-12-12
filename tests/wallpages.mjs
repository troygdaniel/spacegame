// smoke: the Missions, Refit and Rank pages on the ready room's wall screen (play lane only): the switch, the camera's way into the wall screen (the glass ends covering the frame), the order the glass and the words come in, the page's class and opacity, the old pages behind the switch, no key and no word of its own
// Card space-game-pages-on-wall-screen (src/wallpages.js, src/wallpages.css; the room is src/readyroomlook.js, the pages src/scrhub.js). The picture itself is looked at in Chrome by hand; this is the arithmetic and the wiring.
// Run: node tests/wallpages.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
g.run(`var wpP = () => { const P = campProgressNew(); P.results['1.1'] = { score: 2550, won: true }; P.mission = 1; return P; }; var wpL = () => rrlLayout(wroomModel(wpP(), { last: { hull: 600, lost: 0 }, n: 0 }));
  var wpEl = id => { const cl = new Set(), el = { style: { opacity: '' }, classList: { contains: c => cl.has(c), toggle: (c, on) => { if (on) cl.add(c); else cl.delete(c); } }, has: c => cl.has(c) }; return el; };
  var wpScene = (open, id) => { const el = wpEl(); return { hub: { open }, scrHub: { on: true, id, el } }; };
  var wpRoom = () => ({ going: false, rrl: { L: wpL(), st: { cam: rrlCam() } } });`);

console.log('A. the switch');
check('on in the table; off with the flag', J('CAMP.flags.wallpages') === true && J('wallPagesOn()') === true && P(`CAMP.flags.wallpages = false; const off = wallPagesOn(); CAMP.flags.wallpages = true; return off;`) === false);
check('the address wins: ?wallpages=0 is the panels over the dimmed room, =1 the wall with the flag off, a word that is neither leaves the table\'s', P(`const keep = location; const say = s => { location = { search: s }; return wallPagesOn(); }; const a = say('?preview=1&wallpages=0'), b = say('?wallpages=off'); CAMP.flags.wallpages = false; const c = say('?wallpages=1'), d = say('?wallpages=maybe'); CAMP.flags.wallpages = true; const e = say('?wallpages=maybe'); location = keep; return [a, b, c, d, e];`).join() === 'false,false,true,false,true');

console.log('B. the camera goes into the wall screen');
const L = J('wpL()'), Z = J('wpgZoom(wpL())'), K = J('WALLPAGES');
const at = (c, x, y) => ({ x: c.cx + c.z * (x - c.cx), y: c.cy + c.z * (y - c.cy) - (c.oy || 0) }); // where a point of the wall is on the frame (as rrlPaint and the stage's room draw it)
check('at rest the camera is the room\'s own, to the last number', JSON.stringify(J('wpgCam(wpL(), 0)')) === JSON.stringify(J('rrlCam()')));
const c1 = J('wpgCam(wpL(), 1)'), a = at(c1, L.glass.x, L.glass.y), b = at(c1, L.glass.x + L.glass.w, L.glass.y + L.glass.h);
check('at the end the glass covers the whole 1280 by 720 frame, with its middle at the frame\'s middle', a.x <= 1e-6 && a.y <= 1e-6 && b.x >= 1280 - 1e-6 && b.y >= 720 - 1e-6 && Math.abs((a.x + b.x) / 2 - 640) < 1e-6 && Math.abs((a.y + b.y) / 2 - 360) < 1e-6 && Z.z > 1, JSON.stringify([a, b, Z]));
check('the way in only goes in: the glass only grows, its middle only nears the frame\'s, the camera never goes through the door (d stays 0)', P(`const L = wpL(), g = L.glass, gx = g.x + g.w / 2; let z = 0, far = 1e9, ok = true; for (let k = 0; k <= 1.0001; k += 0.02) { const c = wpgCam(L, k), x = c.cx + c.z * (gx - c.cx), d = Math.abs(x - 640); if (c.z < z - 1e-9 || d > far + 1e-6 || c.d !== 0 || c.x !== OPENART.INT.camO) ok = false; z = c.z; far = d; } return ok;`));
check('in while a page is open, out when none is, never past either end, and both ways are short (under three quarters of a second)', P(`let k = 0; for (let i = 0; i < 200; i++) k = wpgStep(k, true, 16.67); const full = k; for (let i = 0; i < 200; i++) k = wpgStep(k, false, 16.67); return full === 1 && k === 0 && wpgStep(0.5, true, 16) > 0.5 && wpgStep(0.5, false, 16) < 0.5 && wpgStep(0.5, true, 5000) <= 0.5 + 100 / WALLPAGES.ms.go + 1e-9;`) && K.ms.go >= 200 && K.ms.go <= 750 && K.ms.back >= 150 && K.ms.back <= 750);
check('the glass comes first and the words last: no word before the glass is mostly there, both whole at the end, neither at the start', J('wpgGlass(0)') === 0 && J('wpgWords(0)') === 0 && J('wpgGlass(1)') === 1 && J('wpgWords(1)') === 1 && J('wpgWords(WALLPAGES.words)') === 0 && J('wpgGlass(WALLPAGES.words)') > 0.2 && K.glass < K.words);

console.log('C. once a frame');
const run = P(`const R = wpRoom(), sc = wpScene('refit', 'refit'), out = []; for (let i = 0; i <= 40; i++) { const k = wpgTick(sc, R, 1000 + i * 16.67, 'refit'); if (i === 0 || i === 12 || i === 40) out.push({ k, cls: sc.scrHub.el.has('rrl-pg'), op: sc.scrHub.el.style.opacity, z: R.rrl.st.cam.z }); }
  const back = wpScene('', 'ready'); for (let i = 41; i <= 80; i++) { const k = wpgTick(back, R, 1000 + i * 16.67, ''); if (i === 44 || i === 80) out.push({ k, cls: back.scrHub.el.has('rrl-pg'), op: back.scrHub.el.style.opacity, z: R.rrl.st.cam.z, same: JSON.stringify(R.rrl.st.cam) === JSON.stringify(rrlCam()), id: R.rrl.pgId }); } return out;`);
check('a page opens: it has the wall\'s class from the first frame and its words are not seen until the glass is there; at the end it is whole and the camera is in', run[0].cls && run[0].op === '0' && run[0].k === 0 && run[1].cls && +run[1].op < 0.5 && run[1].z > 1 && run[2].k === 1 && run[2].op === '' && Math.abs(run[2].z - Z.z) < 1e-9, JSON.stringify(run.slice(0, 3)));
check('Esc: the room\'s card has no wall class, is not seen while the camera is still deep, and at the end the camera is the room\'s own again and the card is whole', !run[3].cls && run[3].op === '0' && run[3].k < 1 && run[3].k > 0.5 && run[4].k === 0 && run[4].op === '' && run[4].same && run[4].id === 'refit', JSON.stringify(run.slice(3)));
check('with the switch off nothing moves: no class, no opacity, the camera untouched, the share 0', P(`CAMP.flags.wallpages = false; const R = wpRoom(), sc = wpScene('board', 'pick'), cam = R.rrl.st.cam; let k = 0; for (let i = 0; i < 30; i++) k = wpgTick(sc, R, 1000 + i * 16.67, 'board'); CAMP.flags.wallpages = true; return k === 0 && !sc.scrHub.el.has('rrl-pg') && sc.scrHub.el.style.opacity === '' && R.rrl.st.cam === cam;`));
check('the walk through the door keeps the camera: a page that is open as the door opens goes out and the camera is not this file\'s', P(`const R = wpRoom(), sc = wpScene('board', 'pick'); for (let i = 0; i < 40; i++) wpgTick(sc, R, 1000 + i * 16.67, 'board'); R.going = true; const mine = { mine: true }; R.rrl.st.cam = mine; let k = 1; for (let i = 40; i < 80; i++) k = wpgTick(sc, R, 1000 + i * 16.67, 'board'); return k === 0 && R.rrl.st.cam === mine;`));

console.log('D. the glass');
const paint = P(`const rects = [], texts = [], c = { fillStyle: '', globalAlpha: 1, font: '', save() {}, restore() {}, fillRect(x, y, w, h) { rects.push({ x, y, w, h, s: c.fillStyle, a: c.globalAlpha }); }, fillText(s, x, y) { texts.push({ s, x, y, f: c.font, col: c.fillStyle }); } };
  const R = { rrl: { pgId: 'rank' } }; const none = wpgPaint(c, R, 0.1), n0 = rects.length; const did = wpgPaint(c, R, 1); return { none, n0, did, rects, texts, ox: OPENSTAGE.OX };`);
check('nothing is painted before the glass begins to show', paint.none === false && paint.n0 === 0);
check('whole: the dark ground the whole wide picture, then the board\'s glass on the frame, its panel between the two rules, and the short rule', paint.did === true && paint.rects[0].x === -paint.ox && paint.rects[0].w === 1280 + 2 * paint.ox && paint.rects[0].s === K.ground && paint.rects[1].x === 0 && paint.rects[1].w === 1280 && paint.rects[1].h === 720 && paint.rects[1].s === K.bg && paint.rects[2].y === 64 && paint.rects[2].h === 586 && paint.rects[2].s === K.panel && paint.rects.filter(r => r.s === K.line).length === 2 && paint.rects.every(r => r.a === 1), JSON.stringify(paint.rects));
check('the glass is the mission board\'s own: the same ground, panel and band as src/briefscreendraw.js', (() => { const B = J('BSCRLOOK'), hex = v => '#' + v.toString(16).padStart(6, '0'); return hex(B.bg) === K.bg && hex(B.panel) === K.panel && /fillRect\(0, 64, BSCR\.W, 586\)/.test(srcOf('src/briefscreendraw.js')); })());
check('the heading is the word the room\'s own row has for the page, in the board\'s cyan capitals (Missions, Refit, Rank)', paint.texts.length === 1 && paint.texts[0].s === J(`uiText('scr.hub.rank')`).toUpperCase() && paint.texts[0].col === K.cyan && paint.texts[0].y < 53 && ['board', 'refit', 'rank'].every(id => J(`uiText(WALLPAGES.title.${id})`) !== K.title[id]) && J(`uiText(WALLPAGES.title.board)`) === J(`uiText('scr.hub.missions')`));

console.log('E. the wiring, and what it does not touch');
const html = srcOf('index.html'), room = srcOf('src/readyroomlook.js'), code = srcOf('src/wallpages.js'), css = srcOf('src/wallpages.css'), bare = code.replace(/\/\/.*$/gm, '');
check('the script tag is after the room\'s look; the stylesheet is on the page after the room\'s', html.indexOf('src="src/wallpages.js"') > html.indexOf('src="src/readyroomlook.js"') && html.indexOf('href="src/wallpages.css"') > html.indexOf('href="src/readyroomlook.css"') && /<link rel="stylesheet" href="src\/wallpages\.css">/.test(html));
check('the room hands over in two places only (once a frame, and as it paints), and each asks first whether this file is there', (room.match(/wpg[A-Z]\w*\(/g) || []).join() === 'wpgPaint(,wpgPaint(,wpgTick(' && /typeof wpgTick === 'function' \? wpgTick\(sc, R, time, open\) : 0/.test(room) && /typeof wpgPaint === 'function' \? X\.pg \|\| 0 : 0/.test(room));
check('the room behind an open page is dimmed only when the pages are NOT on the wall (the old look is whole behind the switch)', /X\.dim\.setVisible\(open && !wall\)/.test(room));
check('no key is read: the keys are the room\'s own (nothing here names a key code or listens)', !/\b(Key[A-Z]|Digit\d|Arrow(Up|Down|Left|Right)|Escape|keydown|keyboard|addEventListener)\b/.test(bare) && !/['"](Enter|Space|Esc)['"]/.test(bare));
check('no rule, save or number of the game is written: the progress and the hub\'s state are only read', !/\b(sc\.P|sc\.hub|P)\.[a-zA-Z]+\s*(=|\+=|-=|\+\+|--)[^=]/.test(bare) && !/campProgressSave|localStorage|campHubKey/.test(bare));
check('no new word: the three headings are keys the ready room already has', Object.values(K.title).every(k => /^scr\.hub\.(missions|refit|rank)$/.test(k)) && !/uiText\('/.test(bare));
check('the stylesheet only speaks under the wall\'s own class (the pages elsewhere are as they were)', css.split('\n').filter(l => /^\s*[.#a-z]/i.test(l) && l.indexOf('{') > 0).every(l => l.indexOf('.sc-root .sc-scr.rrl-pg') === 0) && css.split('\n').filter(l => l.indexOf('{') > 0 && /^\./.test(l)).length >= 10 && !/rrl-on/.test(css));
check('the pages\' own models are not touched: the three pages of src/scrhub.js have the ids the wall reads', ['pick', 'refit', 'rank'].every(id => new RegExp("scrScreenN\\('" + id + "'").test(srcOf('src/scrhub.js'))));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
