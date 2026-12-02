// smoke: the walk-in's ready room, the pure half (card space-game-walkin-ready-room): the pilots from the cast, one line as you come in from a pool, a reaction after a win (clean, costly, close), the mission board, the door; words in content, no names in code (plain Node, no Chrome)
//   A. the words: every scr.room.* key is in content/text/walkinroom.md and the table, ruled shown-only, no line over 12 words
//   B. the pilots: the cast's three pilots, named from content (rename one and the room follows); the cruiser's voice is not a person in the room
//   C. the line as you come in: from the hello pool, a different line on the next visit, said by a pilot in the room, with the speaker's name
//   D. after a win: costly when a ship was lost, close when the hull came home low, clean otherwise; each from its own pool
//   E. the board: the next mission's level, its missions flown, next and later; the door and its hint
//   F. no name is written in the code: src/walkinroom.js has no pilot's or ship's name in it
//   H. the room as a picture with depth: the far wall holds the vanishing point, the window and the door; three pilots at three distances; the line a caption over the console; the page card a slim strip under the bar with every word and key
//   G. the walk's scene (src/walkreadyroom.js): it opens the game's ready room over the host with the reaction, takes the keys while up, Space opens the door (not over an open page), the walk flies the mission chosen, the keys go back
// Run: node tests/walkinroom.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ chatter: 'table' });
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const src = f => readFileSync(join(ROOT, f), 'utf8');

console.log('A. the words');
const md = src('content/text/walkinroom.md'), keys = [...md.matchAll(/^\| (scr\.room\.[\w.]+) \| (.*) \|$/gm)].map(m => [m[1], m[2]]);
check('20 keys in the file, each in the table with the same words', keys.length === 20 && keys.every(([k, t]) => J(`uiText(${JSON.stringify(k)})`) === t), keys.length);
check('every key is ruled shown-only (the voice pack never records them as they stand)', keys.every(([k]) => { const f = J(`voicePackFamily(${JSON.stringify(k)})`); return f && !f.spoken && /walk-in/.test(f.why); }));
check('no line is over 12 words', keys.every(([, t]) => t.split(/\s+/).length <= 12), keys.filter(([, t]) => t.split(/\s+/).length > 12).map(k => k[0]).join());
check('every key of the code is in the file', [...src('src/walkinroom.js').matchAll(/'(scr\.room\.[\w.]+)'/g)].every(m => keys.some(k => k[0] === m[1])));

console.log('B. the pilots');
const pilots = J('wroomPilots()');
check('three pilots, the cast\'s, named from content', pilots.length === 3 && pilots.map(p => p.who).join() === 'hale,noor,pim' && pilots.every(p => p.name && p.name === J(`chatxName(${JSON.stringify(p.who)})`)), JSON.stringify(pilots));
check('the cruiser\'s own voice is not a person in the room', !pilots.some(p => p.who === 'arjun'));
g.run(`window.__oldName = UI_TEXT['camp.xc.name.noor']; UI_TEXT['camp.xc.name.noor'] = 'Rook';`);
check('rename a pilot in the content and the room says the new name', J('wroomPilots()[1].name') === 'Rook' && J('wroomLine({ n: 1 }).name') === 'Rook', JSON.stringify(J('wroomLine({ n: 1 })')));
g.run(`UI_TEXT['camp.xc.name.noor'] = window.__oldName;`);

console.log('C. the line as you come in');
const hello = [0, 1, 2, 3, 4, 5, 6].map(i => J(`wroomLine({ n: ${i} })`));
check('a line from the hello pool, with the speaker\'s name and the words', hello[0] && /^scr\.room\.hello\./.test(hello[0].key) && hello[0].name && hello[0].text === J(`uiText(${JSON.stringify(hello[0].key)})`) && hello[0].how === '', JSON.stringify(hello[0]));
check('the next visit says another line; six lines before one comes again', hello[0].key !== hello[1].key && new Set(hello.slice(0, 6).map(l => l.key)).size === 6 && hello[6].key === hello[0].key);
check('each line is said by a pilot in the room', hello.every(l => pilots.some(p => p.who === l.who)));
check('a visit number that is no number is the first visit', J('wroomLine({ n: "x" }).key') === hello[0].key && J('wroomLine().key') === hello[0].key);

console.log('D. after a win');
const full = J('CAMP.carrier.hull');
check('a ship lost is costly', J(`wroomHow({ hull: ${full}, lost: 1 })`) === 'costly' && /^scr\.room\.costly\./.test(J(`wroomLine({ last: { hull: ${full}, lost: 1 } }).key`)));
check('the hull home at a third or less is close', J(`wroomHow({ hull: ${Math.floor(full * 0.3)}, lost: 0 })`) === 'close' && /^scr\.room\.close\./.test(J(`wroomLine({ last: { hull: 100, lost: 0 } }).key`)));
check('otherwise clean', J(`wroomHow({ hull: ${full}, lost: 0 })`) === 'clean' && J(`wroomHow({ hull: ${Math.ceil(full * 0.36)}, lost: 0 })`) === 'clean' && /^scr\.room\.clean\./.test(J(`wroomLine({ last: { hull: ${full}, lost: 0 } }).key`)));
check('no run (in from the title) is the hello pool', J('wroomHow(null)') === '' && /^scr\.room\.hello\./.test(J('wroomLine({ last: null }).key')));
check('each reaction pool turns over by visit too', J(`wroomLine({ last: { hull: ${full}, lost: 0 }, n: 0 }).key`) !== J(`wroomLine({ last: { hull: ${full}, lost: 0 }, n: 1 }).key`));

console.log('E. the board and the door');
g.run(`window.PR = campProgressNew();`);
const b0 = J('wroomBoard(PR)');
check('a new save: level 1, three missions, 1.1 next and the rest later', b0.level === 1 && b0.name && b0.rows.length === 3 && b0.rows[0].id === '1.1' && b0.rows[0].state === 'next' && b0.rows.slice(1).every(r => r.state === 'later') && b0.rows.every(r => r.title), JSON.stringify(b0));
g.run(`PR.mission = 1; PR.results = { '1.1': { score: 4280, bonuses: ['swift'], t: 306, hull: 600, lost: 0, tries: 1 } };`);
const b1 = J('wroomBoard(PR)');
check('1.1 flown: it is done with its score, 1.2 is next', b1.rows[0].state === 'done' && b1.rows[0].score === 4280 && b1.rows[1].state === 'next', JSON.stringify(b1.rows));
const m = J('wroomModel(PR, { n: 2 })');
check('the model has the pilots, the line, the board, the door and its hint', m.pilots.length === 3 && m.line && m.board.rows.length === 3 && m.door === J('uiText("scr.room.door")') && /Space/.test(m.hint));

console.log('F. no names in the code');
const code = src('src/walkinroom.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('no pilot\'s, call sign\'s or ship\'s name is written in src/walkinroom.js', !/\b(Hale|Noor|Pim|Arjun|Wedge|Kara|Apollo|Rook)\b/.test(code));
g.run(`localStorage.removeItem(WROOM.store);`);
check('the visit counts up from 0 in its own key, beside the save', J('[wroomVisit(), wroomVisit(), wroomVisit()]').join() === '0,1,2' && J(`localStorage.getItem(${JSON.stringify('walkin.room.visits')})`) === '3');

console.log('G. the walk\'s scene (src/walkreadyroom.js), with a stand-in host');
g.run(`window.__wk = () => { const sc = { leaving: false, hostKeys: [], hint: { v: true, setVisible(v) { this.v = v; } }, launched: [] };
  sc.onKey = e => sc.hostKeys.push(e.code);
  sc.scene = { launch(k, d) { sc.launched.push({ k, d }); }, bringToTop(k) { sc.top = k; }, stop(k) { sc.stopped = k || 'self'; }, isActive() { return true; }, get() { return sc.hub || null; } };
  return { sc, h: { scene: sc } }; };
  window.__R = WALKIN.scenes.readyroom; window.__K = __wk(); window.__ownKey = __K.sc.onKey;
  window.__w = walkNew('won', { level: 1, mission: 1, techs: [], reaction: { mood: 'close', lost: 0, hullPct: 20 } }); __w.i = 1; __R.enter(__w, __K.h);`);
check('the walk opens the game\'s own ready room over its host, with the walk\'s handle and the landing\'s reaction', J('__K.sc.launched.length') === 1 && J('__K.sc.launched[0].k') === 'CampHub' && J('__K.sc.launched[0].d.walk === __w.room') === true && J('__K.sc.launched[0].d.last.mood') === 'close' && J('__K.sc.top') === 'CampHub');
check('the room is drawn as a place only when the walk opened it (not a dock\'s, not with the walk off)', J('wroomOn({ d: { walk: __w.room } })') === true && J('wroomOn({ d: {} })') === false && J('wroomOn({ d: { walk: __w.room, dock: true } })') === false);
check('a close landing makes a close line', /^scr\.room\.close\./.test(J('wroomLine({ last: __w.ctx.reaction }).key')) && J('wroomHow({ mood: "losses" })') === 'costly' && J('wroomHow({ mood: "clean" })') === 'clean');
check('while the room is up it has the keys: the host\'s skip key does nothing there, its hint is hidden', (g.run(`__K.sc.onKey({ code: 'Enter' }); __K.sc.onKey({ code: 'Escape' });`), J('__K.sc.hostKeys.length')) === 0 && J('__K.sc.hint.v') === false);
check('the scene stays until the door: not done, and a skip that reaches it stays', J('__R.done(__w)') === false && J('__R.skip(__w)') === 'stay');
g.run(`window.__hub = { d: { walk: __w.room }, P: campProgressNew(), hub: { open: 'refit', row: 1 }, modalUp() { return false; }, wroom: { M: {}, going: false } }; __hub.hub = Object.assign(campHubNew(__hub.P, {}), { open: 'refit' }); __K.sc.hub = __hub;`);
check('Space while a page (the Refit) is open is that page\'s: the door stays shut', J('walkRoomKey(__K.h, { code: "Space" })') === false && J('__hub.wroom.going') === false);
g.run(`__hub.hub.open = '';`);
check('Space with nothing open walks to the door: it starts to open (Enter and L do the same through the room\'s own keys)', J('walkRoomKey(__K.h, { code: "Space" })') === true && J('__hub.wroom.going') === true && J('walkRoomKey(__K.h, { code: "Space" })') === false);
g.run(`__hub.P.mission = 1; __hub.P.results = { '1.1': { score: 3000, bonuses: [], t: 200, hull: 600, lost: 0, tries: 1 } }; __hub.hub.pick = { level: 1, i: 0 }; wroomChose(__hub);`);
check('the door open: the walk is told, with the mission chosen in the room (a replay of 1.1 picked on the grid)', J('__R.done(__w)') === true && J('__w.room.pick.level') === 1 && J('__w.room.pick.mission') === 0 && J('__w.room.pick.replay') === true, JSON.stringify(J('__w.room.pick')));
g.run(`__R.leave(__w, __K.h);`);
check('as it ends: the host has its keys and its hint back, the room is stopped, and the walk flies the mission chosen', J('__K.sc.onKey === __ownKey') === true && J('__K.sc.hint.v') === true && J('__K.sc.stopped') === 'CampHub' && J('__w.ctx.mission') === 0 && J('__w.ctx.replay') === true);
g.run(`window.__w2 = walkNew('start', { level: 1, mission: 0, techs: [] }); window.__h2 = { calls: [], title(a) { __h2.calls.push(a); } }; __R.enter(__w2, __h2);`);
check('a host with no Phaser behind it (a plain test): the stub\'s way, its name and a second, and a skip ends it', J('__h2.calls.length') === 1 && J('__R.done(__w2)') === false && (g.run('__w2.t = 1000'), J('__R.done(__w2)')) === true && J('__R.skip(__w2)') === null);

console.log('H. the room as a picture with depth (src/walkinroomdraw.js; Troy, 1 Dec 2026: "room looks flat"), its layout');
const lay = J(`(() => { const K = WROOMD, B = K.back, W = K.win, Dd = K.door; return { vpIn: K.vp.x > B.x0 && K.vp.x < B.x1 && K.vp.y > B.y0 && K.vp.y < B.y1, win: W.x0 > B.x0 && W.x1 < B.x1 && W.y0 > B.y0 && W.y1 < B.y1, door: Dd.x - Dd.w / 2 > W.x1 && Dd.x + Dd.w / 2 < B.x1 && Dd.y + Dd.h / 2 === B.y1, feet: K.pilots.at.map(a => a[1]), floor: B.y1, fg: K.fg.y, say: K.say.bottom, out: wroomOut(B.x0, B.y1, 2) }; })()`);
check('the far wall holds the vanishing point, the window and the briefing door (the door stands on the floor)', lay.vpIn && lay.win && lay.door, JSON.stringify(lay));
check('the pilots stand at three distances on the floor, nearest first, the nearest at the console', lay.feet.length === 3 && lay.feet[0] > lay.feet[1] && lay.feet[1] > lay.feet[2] && lay.feet[2] > lay.floor && lay.feet[0] > lay.fg);
check('a point run out from the far wall moves away from the vanishing point (twice as far at t = 2)', lay.out.x === J('WROOMD.vp.x') + 2 * (J('WROOMD.back.x0') - J('WROOMD.vp.x')) && lay.out.y === J('WROOMD.vp.y') + 2 * (J('WROOMD.back.y1') - J('WROOMD.vp.y')));
check('the line is a caption over the console, clear of the page card', lay.say <= lay.fg && J('WROOMD.say.x') - J('WROOMD.say.w') / 2 > 300);
const card = room => J(`(() => { const P = campProgressNew(), m = scrHubModel(P, campHubNew(P, {}), { room: ${room} }), c = (m.kids || []).find(k => k && k.id === 'ready'); return c ? { at: c.at || null, top: c.top, w: c.w } : null; })()`);
check('the room the walk opened makes the page card a slim strip under the bar, edge to edge; any other room keeps it in the middle', card(true) && card(true).at && card(true).at.left && card(true).at.right && card(true).at.top && card(false) && !card(false).at && card(false).top === 20, JSON.stringify([card(true), card(false)]));
const strip = J(`(() => { const P = campProgressNew(), H = campHubNew(P, {}), w = o => { const m = scrHubModel(P, H, o), c = m.kids.find(k => k && k.id === 'ready'), words = []; (function f(n) { if (!n) return; if (n.k === 'text') words.push(n.text); if (n.k === 'chip') words.push('#' + n.id); (n.kids || []).forEach(f); })(c); return { rows: c.kids.length, words }; }; return { room: w({ room: true }), hall: w({}) }; })()`);
check('the strip is one row, and shows every word and key the full card does (the mission, its goal, Enter, the three rows)', strip.room.rows === 1 && strip.hall.words.every(x => strip.room.words.includes(x)) && strip.room.words.length === strip.hall.words.length, JSON.stringify(strip));

console.log(failed ? `WALKIN ROOM FAIL: ${failed} of ${n}` : `WALKIN ROOM PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
