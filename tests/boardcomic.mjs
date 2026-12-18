// smoke: the mission board as a comic's contents page (src/boardcomic.js): a look only; the switch and ?boardcomic=0, the storyboard's bigger panels stay on the page, the page's words are the board's own, the old board where there is no canvas (plain Node, no Chrome)
// Troy, 17 Dec 2026: "the mission board .. it looks cheap. what can we do?"; he picked the comic-book contents page.
//   A  the switch: on; the address ?boardcomic=0 gives the old tiles back
//   B  the layout: the storyboard's nine panels are bigger, stay on the page, do not overlap; what can be picked, the keys and the clicks are as before
//   C  the page: painted on a stand-in canvas with no error; every word on it is the board's own (the titles, flown, next, to come, the three questions, the heading)
//   D  the board: with no canvas (here) the old board mounts and draws; the cursor's frame follows the panel
//   E  the files
// Run: node tests/boardcomic.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame({ m1story: 'table', storyfix: 'table', store: new Map() });
const P = body => JSON.parse(g.run(`JSON.stringify((() => { ${body} })()) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

g.run(`window.__won = (...ids) => { const P = campProgressNew(); ids.forEach(k => { P.results[k] = { score: 2100, bonuses: [], t: 1, hull: 1, lost: 0, tries: 1 }; }); P.mission = ids.length; return P; };
  window.__at = q => { location = { search: q, pathname: '/x' }; campMissions(1); };`);

console.log('A. the switch');
const sw = P(`const r = {}; __at('?preview=1'); r.on = boardComicOn(); r.tile = boardComicTile(); __at('?preview=1&boardcomic=0'); r.off = boardComicOn(); r.tile0 = boardComicTile(); __at(''); return r;`);
check('on by itself, with the storyboard\'s bigger panels; ?boardcomic=0 turns it off and gives no panel size', sw.on === true && sw.tile && sw.tile.w > 188 && sw.off === false && sw.tile0 === null, JSON.stringify(sw));

console.log('B. the layout');
const lay = P(`const r = {}; __at('?preview=1'); const L = bscrLayout(__won('1.1', '1.2')); r.t = L.tiles.map(t => [t.no, t.title, t.state, t.cur, t.x, t.y, t.w, t.h]); r.heads = L.heads.map(h => [h.label, h.y]);
  const st = bscrNew(__won('1.1', '1.2')); const t3 = L.tiles[2], t9 = L.tiles[8]; r.hit = bscrHit(st.P, t3.x + t3.w - 3, t3.y + t3.h - 3).no; r.late = bscrClick(st, t9.x + 9, t9.y + 9).opened; r.open = bscrClick(st, t3.x + 9, t3.y + 9).opened;
  __at('?preview=1&boardcomic=0'); const O = bscrLayout(__won('1.1', '1.2')); r.o = O.tiles.map(t => [t.no, t.title, t.state, t.cur, t.w, t.h]); __at(''); return r;`);
check('nine panels, each ' + lay.t[0][6] + ' by ' + lay.t[0][7] + ', on the page above the foot\'s line and under their headings, none over another', lay.t.length === 9 && lay.t.every(t => t[6] === sw.tile.w && t[7] === sw.tile.h && t[4] >= 20 && t[4] + t[6] <= 1260 && t[5] + t[7] <= 640) && lay.t.every((a, i) => lay.t.every((b, k) => k <= i || a[4] + a[6] <= b[4] || b[4] + b[6] <= a[4] || a[5] + a[7] <= b[5] || b[5] + b[7] <= a[5])) && lay.heads.every((h, i) => h[1] + 22 <= lay.t[i * 3][5]), JSON.stringify(lay.t));
check('a look only: the names, the states and what can be picked are the same with the switch off (only the size differs)', JSON.stringify(lay.t.map(t => t.slice(0, 4))) === JSON.stringify(lay.o.map(t => t.slice(0, 4))) && lay.o.every(t => t[4] === 188 && t[5] === 92), JSON.stringify(lay.o));
check('a click lands on the whole of a bigger panel; the next mission opens, one to come does not', lay.hit === '3' && lay.open === true && lay.late === false, JSON.stringify([lay.hit, lay.open, lay.late]));

console.log('C. the page');
const page = P(`__at('?preview=1'); const words = [], calls = { n: 0 }, grad = { addColorStop() {} };
  const q = new Proxy({ canvas: null }, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? (s => ({ width: String(s).length * 8 })) : /^create.*Gradient$/.test(String(k)) ? (() => grad) : k === 'fillText' || k === 'strokeText' ? (s => { words.push(String(s)); }) : (typeof k === 'string' ? ((...a) => { calls.n++; }) : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  let err = ''; const L = bscrLayout(__won('1.1', '1.2')), per = []; try { [0, 1, 2, 3].forEach(k => { const a = words.length; boardComicDraw(q, L, k); per.push(words.slice(a).map(w => w.toUpperCase()).sort().join('|')); }); } catch (e) { err = String(e && e.stack); }
  const looks = [boardComicLook()]; ['?boardlook=2', '?preview=1&boardlook=3', '?boardlook=0', '?boardlook=7'].forEach(a => { location = { search: a, pathname: '/x' }; looks.push(boardComicLook()); }); __at('?preview=1');
  const r = { per, looks, tilt: [0, 1, 2, 3].map(k => boardComicTilt(L.tiles[0], 0, k) !== 0), err, words, calls: calls.n, subs: L.tiles.map(t => boardComicSub(t)), quad: boardComicQuad(L.tiles[0], 0, 0, 0), t0: [L.tiles[0].x, L.tiles[0].y, L.tiles[0].w, L.tiles[0].h], board: uiText('scr.room.board'), flown: uiText('scr.room.flown'), next: uiText('scr.room.next'), soon: M3STORY.board.soon, rows: M3STORY.board.rows }; __at(''); return r;`);
check('each of the four treatments paints the whole page with no error, with the same words on it', page.err === '' && page.calls > 800 && page.per.length === 4 && page.per.every(w => w === page.per[0]), page.err || page.per.join(' ## '));
check('the treatment is the table\'s (3, cards of light: Troy\'s pick) unless the address ?boardlook=0..3 says another; the panels are straight on the display (1, 3) and a little crooked on paper (0, 2)', page.looks.join() === '3,2,3,0,3' && page.tilt.join() === 'true,false,true,false', JSON.stringify([page.looks, page.tilt]));
const up = s => String(s).toUpperCase(), has = s => page.words.some(w => up(w) === up(s));
check('its words are the board\'s own: the heading, the three questions, the nine names, each number', has(page.board) && page.rows.every(([ask, names]) => has(ask) && names.every(has)) && ['1', '2', '3', '4', '5', '6', '7', '8', '9'].every(has), page.words.join(' | '));
check('flown and the score on a mission flown, next on the next one, to come on the ones not made; no raw key or brace anywhere', page.subs[0] === page.flown + '  2100' && page.subs[2] === page.next && page.subs[8] === page.soon && has(page.flown + '  2100') && has(page.next) && has(page.soon) && page.words.every(w => !/[{}]|scr\.|camp\.|sf\./.test(w)), JSON.stringify(page.subs));
check('a panel\'s frame is the panel, a little crooked: its corners are within 4 px of the tile\'s', page.quad.length === 4 && Math.abs(page.quad[0].x - page.t0[0]) < 4 && Math.abs(page.quad[0].y - page.t0[1]) < 4 && Math.abs(page.quad[2].x - page.t0[0] - page.t0[2]) < 4 && Math.abs(page.quad[2].y - page.t0[1] - page.t0[3]) < 4 && page.quad[0].y !== page.quad[1].y, JSON.stringify(page.quad));

console.log('D. the board');
const bd = P(`__at('?preview=1'); const calls = { g: 0 }, mkG = () => { const o = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (...a) => { calls.g++; return o; } }); return o; };
  const mkT = t0 => { const o = { _t: String(t0), visible: true, setText(t) { o._t = String(t); return o; }, setOrigin() { return o; }, setVisible(v) { o.visible = v; return o; }, destroy() {} }; return o; };
  const box = { kids: [], add(x) { box.kids.push(x); return box; }, setDepth() { return box; }, setVisible() { return box; }, setPosition() { return box; }, setScale() { return box; }, setAlpha() { return box; }, destroy() {} };
  const s = { add: { text: (x, y, t) => mkT(t), graphics: mkG, container: () => box } }; let err = ''; const r = {};
  try { const bs = bscrMount(s, { P: __won('1.1', '1.2') }); r.comic = !!bs.comic; r.foot = !!bs.foot; r.shown = box.kids.filter(k => k.visible === true).length; bscrPlaceAt(bs, { x: 0, y: 0, w: 1280, h: 720 }, 1); bscrKeyDown(bs, 'ArrowRight'); for (let k = 0; k < 30; k++) bscrUpdate(bs, k * 16, 16); r.g = calls.g;
    bs.comic = { key: 'x' }; calls.g = 0; for (let k = 0; k < 30; k++) bscrUpdate(bs, k * 16, 16); r.gc = calls.g; bs.comic = null; bscrUnmount(bs); } catch (e) { err = String(e && e.stack); }
  r.err = err; __at(''); return r;`);
check('a scene with no textures gets the old board: no page, every word still shown, drawn as before', bd.err === '' && bd.comic === false && bd.foot === true && bd.shown > 25 && bd.g > 100, JSON.stringify(bd));
check('with the page up a frame draws only the halo and the cursor (a few lines, no fill of the whole screen)', bd.gc > 0 && bd.gc < bd.g, JSON.stringify([bd.gc, bd.g]));

console.log('E. the files');
check('the picked card of light is not washed out: nothing is filled over its art (no fillPoints over the card); it is drawn again a little bigger over the page', !/fillPoints/.test(src('src/boardcomic.js')) && /C\.lift\.setCrop\(/.test(src('src/boardcomic.js')) && g.run('BOARDCOMIC.lift.k') > 1 && g.run('BOARDCOMIC.lift.k') <= 1.06);
const code = src('src/boardcomic.js').replace(/\/\/.*$/gm, ''), html = src('index.html');
check('the page has the script after the board\'s painter', html.indexOf('src/boardcomic.js') > html.indexOf('src/briefscreendraw.js'));
check('no simulation number is read or written, no save, no image or sound file, no random number', !/\bCAMP\.|localStorage|Math\.random|\.png|\.jpg|\.mp3|load\./.test(code));
check('no new word: the only keys it reads are the board\'s own', (code.match(/'(scr|sf|camp)\.[a-z.]+'/g) || []).every(k => ["'scr.room.board'", "'scr.room.flown'", "'scr.room.next'", "'sf.board.oldtag'"].includes(k)), (code.match(/'(scr|sf|camp)\.[a-z.]+'/g) || []).join());
check('the board asks it in three places (mount, paint, unmount), the storyboard for its panel size, the room for the page on its glass', /boardComicMount\(bs\)/.test(src('src/briefscreendraw.js')) && /if \(bs\.comic\) \{ boardComicPaint\(bs\); return; \}/.test(src('src/briefscreendraw.js')) && /boardComicUnmount\(bs\)/.test(src('src/briefscreendraw.js')) && /boardComicTile\(\)/.test(src('src/m3story.js')) && /boardComicCanvas\(lay\)/.test(src('src/openroom.js')));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
