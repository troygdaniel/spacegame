// smoke: the briefing room's centre screen: the mission list (nothing lit until the first click or arrow, click to pick) that turns into the walk's briefing on the same glass, placed into any rectangle of the frame; plain Node, no Chrome
// Card space-game-title-briefing-one-shot (src/briefscreen.js the rules, src/briefscreendraw.js the painter; Troy, 8 Dec 2026: "the center screen being the briefing screen", one smooth move from the title).
//   A. the layout: a tile for each mission, all on the 1280 by 720 picture, none over another, the next mission carries the cursor's place, the rest of the future does not
//   B. the place: the picture goes into any rectangle (the whole frame is the identity), never stretched, and a point of the frame goes back to a point of the picture
//   C. keys and clicks: nothing lit at first; the first ARROW only lights; Enter opens the lit mission (or the next one when nothing is lit); a click on a mission opens its briefing at once; a later mission says what to fly first; Esc goes back; a mission done is a replay
//   D. the painter on a stand-in scene: the list draws with graphics calls and text only, a pick turns it into the briefing INSIDE the same container, the briefing ends once with the pick, the room takes the screen away whole
//   E. files: the pure half has no Phaser or page, the painter no shader or texture, the page has the two scripts after the walk briefing's, no new words
// Run: node tests/briefscreen.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the layout');
const lay = J(`(() => { const L = bscrLayout(campProgressNew()); const total = campHubLevels().reduce((a, l) => a + campMissions(l).length, 0); return { n: L.tiles.length, total, heads: L.heads.length, tiles: L.tiles.map(t => [t.id, t.state, t.cur, t.x, t.y, t.w, t.h, t.title]) }; })()`);
check('a tile for each mission of the campaign', lay.n === lay.total && lay.n >= 3, lay.n + ' of ' + lay.total);
check('every tile is on the picture (1280 by 720) and none is over another', lay.tiles.every(t => t[3] >= 0 && t[4] >= 64 && t[3] + t[5] <= 1280 && t[4] + t[6] <= 650) && lay.tiles.every((a, i) => lay.tiles.every((b, k) => i === k || a[3] + a[5] <= b[3] || b[3] + b[5] <= a[3] || a[4] + a[6] <= b[4] || b[4] + b[6] <= a[4])));
check('on a new save the next mission is 1.1 and it alone can be picked; the rest of the future is dim', lay.tiles[0][0] === '1.1' && lay.tiles[0][1] === 'next' && lay.tiles[0][2] === 0 && lay.tiles.slice(1).every(t => t[2] === -1 && t[1] === 'later'));
check('each tile says its mission\'s own title (the ready room\'s)', lay.tiles.every(t => typeof t[7] === 'string' && t[7].length > 0 && !/camp\.|\{/.test(t[7])));
const st0 = J(`(() => { const s = bscrNew(campProgressNew()); return { mode: s.mode, lit: s.H.lit, open: s.H.open, pick: s.pick }; })()`);
check('the screen opens as the list with NOTHING lit and nothing picked', st0.mode === 'list' && st0.lit === false && st0.open === 'board' && st0.pick === null);

console.log('B. the place');
const pl = J(`({ full: bscrPlace({ x: 0, y: 0, w: 1280, h: 720 }), half: bscrPlace({ x: 320, y: 180, w: 640, h: 360 }), tall: bscrPlace({ x: 0, y: 0, w: 1280, h: 1000 }), small: bscrPlace({ x: 500, y: 300, w: 128, h: 72 }), none: bscrPlace({ x: 10, y: 10, w: 0, h: 0 }) })`);
check('the whole frame is the identity: at the last frame of the push the screen IS the window', pl.full.x === 0 && pl.full.y === 0 && pl.full.k === 1);
check('a half-size rectangle halves the picture and starts at its corner', pl.half.k === 0.5 && pl.half.x === 320 && pl.half.y === 180);
check('a rectangle of another shape keeps the picture\'s shape (centred, not stretched)', pl.tall.k === 1 && pl.tall.x === 0 && Math.abs(pl.tall.y - 140) < 1e-9);
check('a small rectangle is a small picture of the same thing', Math.abs(pl.small.k - 0.1) < 1e-9 && pl.small.x === 500 && pl.small.y === 300);
check('a rectangle with no size gives no picture', pl.none.k === 0);
const loc = J(`({ a: bscrLocal({ x: 320, y: 180, w: 640, h: 360 }, 640, 360), b: bscrLocal({ x: 320, y: 180, w: 640, h: 360 }, 320, 180), c: bscrLocal({ x: 320, y: 180, w: 640, h: 360 }, 100, 100), d: bscrLocal({ x: 0, y: 0, w: 1280, h: 720 }, 1280, 720) })`);
check('a point of the frame goes back to a point of the picture, and a point outside it to nothing', Math.abs(loc.a.x - 640) < 1e-9 && Math.abs(loc.a.y - 360) < 1e-9 && loc.b.x === 0 && loc.b.y === 0 && loc.c === null && loc.d.x === 1280);

console.log('C. keys and clicks');
const key = (code, setup) => J(`(() => { const s = window.__s; const r = bscrKey(s, ${JSON.stringify(code)}); return { r, mode: s.mode, lit: s.H.lit, cur: s.H.cur, pick: bscrPick(s), say: s.say }; })()`);
g.run(`window.__s = bscrNew(campProgressNew());`);
let r = key('Escape');
check('Esc goes back (the caller leaves the screen)', r.r.back === true && r.r.used === true && r.mode === 'list');
r = key('Enter');
check('Enter with nothing lit opens the briefing of the next mission at once: pick is 1.1, not a replay', r.r.opened === true && r.lit === true && r.mode === 'brief' && r.pick && r.pick.level === 1 && r.pick.mission === 0 && r.pick.replay === false && r.pick.via === 'hub');
r = key('Enter');
check('a key on a screen that has gone to the briefing does nothing here', r.r.used === false && r.mode === 'brief');
g.run(`window.__s = bscrNew(campProgressNew());`);
r = key('ArrowDown');
check('the first arrow also only lights, and a stray key does not', r.lit === true && r.r.moved === true && r.mode === 'list' && key('KeyQ').r.used === false);
g.run(`window.__P = campProgressNew(); __P.mission = 1; __P.results = { '1.1': { score: 4280, bonuses: ['swift'], t: 306, hull: 600, lost: 0, tries: 1 } }; window.__s = bscrNew(__P);`);
const lay2 = J(`bscrLayout(__P).tiles.slice(0, 3).map(t => [t.id, t.state, t.cur])`);
check('with 1.1 flown it is done (cursor place 0) and 1.2 is next (cursor place 1); 1.3 is later', lay2[0][1] === 'done' && lay2[0][2] === 0 && lay2[1][1] === 'next' && lay2[1][2] === 1 && lay2[2][1] === 'later' && lay2[2][2] === -1, JSON.stringify(lay2));
key('ArrowLeft'); r = key('ArrowLeft');
check('Left goes to the mission flown, and Right again to the next', r.cur === 0 && key('ArrowRight').cur === 1);
r = key('ArrowRight');
check('Right with only a later mission beside it does not move, and says what to fly first', r.r.moved === false && r.say && r.say.key === 'camp.hub.locked' && r.say.vars.title.length > 0, JSON.stringify(r));
key('ArrowLeft'); r = key('Enter');
check('Enter on a mission already flown is a replay of it', r.r.opened === true && r.pick && r.pick.mission === 0 && r.pick.replay === true, JSON.stringify(r));
g.run(`window.__s = bscrNew(__P); window.__T = bscrLayout(__P).tiles;`);
const click = (t, how) => J(`(() => { const s = window.__s, tl = __T[${t}], r = bscrClick(s, tl.x + tl.w / 2, tl.y + tl.h / 2); return { r, mode: s.mode, lit: s.H.lit, cur: s.H.cur, pick: bscrPick(s), say: s.say }; })()`);
r = click(2);
check('a click on a later mission opens nothing and says what to fly first', r.r.opened === false && r.mode === 'list' && r.lit === false && r.say && r.say.key === 'camp.hub.locked');
g.run(`window.__s = bscrNew(__P);`); r = click(0);
check('one click on a mission already flown opens its briefing at once, as a replay', r.r.opened === true && r.mode === 'brief' && r.lit === true && r.cur === 0 && r.pick && r.pick.mission === 0 && r.pick.replay === true, JSON.stringify(r));
g.run(`window.__s = bscrNew(__P);`); r = click(1);
check('one click on the next mission opens its briefing (not a replay)', r.r.opened === true && r.mode === 'brief' && r.pick && r.pick.mission === 1 && r.pick.replay === false, JSON.stringify(r));
check('a click on the screen once it is the briefing does nothing here', click(0).r.used === false);
check('a click in empty space does nothing', J(`(() => { const s = bscrNew(__P); const r = bscrClick(s, 5, 700); return r.used; })()`) === false);

const looks = (setup, hover) => J(`(() => { ${setup}; const L = bscrLayout(__P).tiles; return L.map(t => bscrTileLook(__s, t, ${JSON.stringify(hover || '')}.length ? ${JSON.stringify(hover || '')} : '')); })()`);
check('NOTHING is preselected: on a fresh screen every tile looks plain, the next one too', looks('window.__s = bscrNew(__P)').every(v => v === 'plain'));
const lit1 = looks("window.__s = bscrNew(__P); bscrKey(__s, 'ArrowRight')");
check('the first arrow lights the one mission the cursor is on (the next one), and no other tile', lit1.filter(v => v === 'lit').length === 1 && lit1[1] === 'lit', lit1.join());
const hv = looks('window.__s = bscrNew(__P)', '1.1');
check('the pointer on a mission that can be picked lights it as hot; on a later one it lights nothing', hv.filter(v => v === 'hot').length === 1 && looks('window.__s = bscrNew(__P)', '1.3').every(v => v === 'plain'), hv.join());

console.log('D. the painter on a stand-in scene');
g.run(`
  window.__calls = { g: 0, text: 0, bad: [] }; window.__live = 0; window.__done = []; window.__box = null;
  const mkG = () => { const t = { destroy() { if (t._p) { const i = t._p.kids.indexOf(o); if (i >= 0) t._p.kids.splice(i, 1); } __live--; } }; const o = new Proxy(t, { get: (tt, k) => k in tt ? tt[k] : k === 'setDepth' ? (d => { tt.depth = d; return o; }) : (k === 'then' ? undefined : (...a) => { __calls.g++; if (typeof k === 'string' && /shader|texture|load|pipeline/i.test(k)) __calls.bad.push(k); return o; }) }); __live++; return o; };
  const mkText = t0 => { const o = { _t: String(t0 == null ? '' : t0), depth: 0, visible: true, setText(t) { this._t = String(t); __calls.text++; return o; }, setPosition() { return o; }, setOrigin() { return o; }, setScrollFactor() { return o; }, setDepth(d) { o.depth = d; return o; }, setVisible(v) { o.visible = v; return o; }, setColor() { return o; }, setAlpha() { return o; }, destroy() { if (o._p) { const i = o._p.kids.indexOf(o); if (i >= 0) o._p.kids.splice(i, 1); } __live--; } }; __live++; return o; };
  const mkBox = () => { const b = { kids: [], x: 0, y: 0, k: 1, a: 1, visible: true, depth: 0, add(x) { (Array.isArray(x) ? x : [x]).forEach(c => { c._p = b; b.kids.push(c); }); return b; }, setDepth(d) { b.depth = d; return b; }, setVisible(v) { b.visible = v; return b; }, setPosition(x, y) { b.x = x; b.y = y; return b; }, setScale(k) { b.k = k; return b; }, setAlpha(a) { b.a = a; return b; }, destroy(all) { b.gone = true; if (all) b.kids.slice().forEach(c => c.destroy()); } }; window.__box = b; return b; };
  window.__scene = { add: { text: (x, y, t) => mkText(t), graphics: () => mkG(), container: () => mkBox() }, wbm: null };
  window.__PD = campProgressNew();
  window.__bs = bscrMount(__scene, { P: __PD, depth: 5, onDone: (pick, how) => __done.push([pick && pick.mission, how]) });
`);
check('mounting makes one container, hidden, at the depth asked, with its tiles and words in it', J('__box.kids.length') > 10 && J('__box.visible') === false && J('__box.depth') === 5 && g.run('bscrMode(__bs)') === 'list');
g.run(`bscrPlaceAt(__bs, { x: 320, y: 180, w: 640, h: 360 }, 1);`);
check('placing it puts the container in the rectangle at half size and shows it', J('[__box.x, __box.y, __box.k, __box.visible]').join() === '320,180,0.5,true', J('[__box.x, __box.y, __box.k, __box.visible]').join());
g.run(`bscrPlaceAt(__bs, { x: 320, y: 180, w: 640, h: 360 }, 0);`);
check('at no opacity it is hidden', J('__box.visible') === false);
g.run(`bscrPlaceAt(__bs, { x: 0, y: 0, w: 1280, h: 720 }, 1); for (let k = 0; k < 120; k++) bscrUpdate(__bs, k * 16, 16);`);
check('120 frames of the list draw with graphics calls and text only, no error', J('__calls.bad.length') === 0 && J('__calls.g') > 100 && g.errors.length === 0, g.errors.join(' | '));
const tx = J('__box.kids.map(k => k._t).filter(t => typeof t === "string")');
check('it shows the board\'s heading, every tile\'s id and no raw key or brace', tx.some(t => /MISSION BOARD/i.test(t)) && tx.some(t => t === '1.1') && tx.every(t => !/[{}]|scr\.|camp\./.test(t)), tx.join(' | '));
check('the pointer moving over a mission sets the hover, off it clears it, and nothing is lit by it', g.run(`(() => { const t = bscrLayout(__PD).tiles[0]; bscrPlaceAt(__bs, { x: 0, y: 0, w: 1280, h: 720 }, 1); return bscrPointerMove(__bs, t.x + 10, t.y + 10); })()`) === true && J('__bs.hover') === '1.1' && J('__bs.st.H.lit') === false && g.run('bscrPointerMove(__bs, 1300, 100)') === false && J('__bs.hover') === '');
check('a press off the picture does nothing, and a press on a tile opens the briefing at once: the same container takes its objects, the list is hidden, the mode is brief', g.run(`bscrPointer(__bs, 1300, 100)`) === false && g.run('bscrMode(__bs)') === 'list' && g.run(`(() => { const t = bscrLayout(__PD).tiles[0]; return bscrPointer(__bs, t.x + 10, t.y + 10); })()`) === true && g.run('bscrMode(__bs)') === 'brief' && J('__box.kids.length') > 40 && J('__scene.wbm !== null') === true);
g.run(`for (let k = 0; k < 400; k++) bscrUpdate(__bs, 2000 + k * 16, 16);`);
check('the briefing plays on the screen (the beats advance) and the screen has not ended by itself', J('__scene.wbm.st.i') >= 1 && J('__done.length') === 0 && g.errors.length === 0, g.errors.join(' | '));
check('every key goes to the briefing while it is up; Esc ends it once with the pick and how: skip', g.run(`bscrKeyDown(__bs, 'ArrowLeft')`) === true && g.run(`bscrKeyDown(__bs, 'Escape')`) === true && J('__done').length === 1 && J('__done[0]').join() === '0,skip' && g.run('bscrMode(__bs)') === 'done' && J('__scene.wbm') === null);
check('after it the screen takes no key and ends only once', g.run(`bscrKeyDown(__bs, 'Enter')`) === false && J('__done.length') === 1);
g.run(`bscrUnmount(__bs);`);
check('the room takes the whole screen away: the container and every object in it', J('__box.gone') === true && J('__live') === 0, J('__live'));
// a mission with no moving briefing goes straight on ('none'), the list is left behind
g.run(`window.__done = []; window.__P2 = campProgressNew(); __P2.mission = 1; __P2.results = { '1.1': { score: 100, bonuses: [], t: 100, hull: 600, lost: 0, tries: 1 } }; window.__bs2 = bscrMount(__scene, { P: __P2, onDone: (pick, how) => __done.push([pick && pick.mission, how]) }); bscrKeyDown(__bs2, 'Enter');`);
check('a mission with no moving briefing (1.2 here) ends at once as none with its pick, the walk goes on to the launch', J('__done').length === 1 && J('__done[0]').join() === '1,none' && g.run('bscrMode(__bs2)') === 'done', J('__done').join('|'));
g.run(`bscrUnmount(__bs2);`);

console.log('E. files');
const pure = srcOf('src/briefscreen.js').replace(/\/\/.*$/gm, ''), draw = srcOf('src/briefscreendraw.js').replace(/\/\/.*$/gm, ''), html = srcOf('index.html');
check('the pure half has no Phaser, no page, no storage, no random number', !/Phaser|document\.|window\.|localStorage|Math\.random/.test(pure));
check('the painter has no shader, no texture, no loader, no outside art', !/postFX|shader|textures\.|load\.|\.png|\.jpg|\.mp3/.test(draw));
check('the page has the two scripts after the walk briefing\'s', html.indexOf('src/briefscreen.js') > html.indexOf('src/walkinbriefdraw.js') && html.indexOf('src/briefscreendraw.js') > html.indexOf('src/briefscreen.js'));
check('the screen uses only keys the ready room has, and ONE word of its own: the key line at the list\'s foot, scr.room.boardkeys (night card space-game-night-polish-12dec)', ['scr.room.board', 'scr.room.flown', 'scr.room.next', 'scr.room.boardkeys', 'camp.hub.locked'].every(k => g.run(`Object.prototype.hasOwnProperty.call(UI_TEXT, ${JSON.stringify(k)})`) === true) && !/uiText\('(?!scr\.room\.(boardkeys|board|flown|next)|camp\.hub\.locked)/.test(pure + draw) || /camp\.hub\.locked/.test(pure));
check('no key, address or personal detail in the new files', !/\/Users\/|@[a-z]+\.(com|ca)|sk-[A-Za-z0-9]{10}/.test(pure + draw));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
