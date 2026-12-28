// smoke: the keys page (H) in the new look of the screens: three groups, a chip and two or three words a row, every chip the key table's, the mock's words, near the mock's word count, behind the switch (plain Node, no Chrome)
// Card space-game-screens-e-keys-settings (landing E; src/scrkeys.js, src/campkeys.js, content/text/scrkeys.md). The mock is docs/screens-mock.html (section "Keys page (H)": three groups; 62 words and numbers against today's 360).
//   A. the model: the three groups and their rows, the words of the mock, the chip of each row
//   B. the chips are the key table's: each is an entry of CAMP_KEYS (or a list's key), and when the table moves a key the page follows; a key the table has not has no row
//   C. the word budget: the page shows about what the mock shows, far fewer than today's
//   D. the page on a scene: with the switch on it is a panel of the host (the title, the three groups, the chips, the close chip) and a veil; H or Esc closes it and the host goes; with the switch off, or no page to draw on, today's page is the one made
//   E. the ready room's page: the same panel, with the table's own groups and words
// Run: node tests/scrkeys.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
import { SCR_DOM } from './scrdomstand.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame({ screens: 'table' });
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
g.run(SCR_DOM);
g.run(`CAMP.flags.screens = true;`);

console.log('A. the model');
const M = J('scrKeysModel()');
check('three groups, in the mock\'s order: Fly and fire, Fleet, Cruiser', M.groups.map(x => x.title).join('|') === 'Fly and fire|Fleet|Cruiser' && M.groups.map(x => x.id).join() === 'fly,fleet,cruiser');
check('six, six and four rows', M.groups.map(x => x.rows.length).join() === '6,6,4'); // (R, build a missile, went on 27 Dec 2026; C, take a pilot\'s stick, is the seventh of Fly and fire since card space-game-cockpit-default-on; Shift, the boost, moved from the Cruiser group to Fly and fire: card space-game-chunk1-c-on-key-row; it was five, six and five)
const rows = x => x.rows.map(r => r.chips.map(c => c.k).join(' ') + '=' + r.t);
check('Fly and fire: Arrows Fly, Space Fire (the bottom key row says Fire too: it said Turrets here), Shift Boost, Z Missile, - = Zoom (no R: 27 Dec 2026), in the key row\'s order', rows(M.groups[0]).join('|') === 'Arrows=Fly|Space=Fire|Shift=Boost|Z=Missile|- ==Zoom|C=Pilot\'s stick: take, auto target' && J("uiText('camp.corner.chip.fire')") === 'Fire', rows(M.groups[0]).join('|'));
check('Fleet: W, E, ], \\, Enter and F, with the mock\'s words (the digits are the lists\' own: 1 to 3, bug day 1 Dec 2026)', rows(M.groups[1]).join('|') === 'W=Who, then 1 to 3|E=Friendly, then a digit|]=Next enemy|\\=Nearest threat|Enter=Attack, guard or form up|F=Look at it', rows(M.groups[1]).join('|'));
check('Cruiser: the list key, M (the map: it was Tab until 20 Dec 2026), Esc and N (Shift, the boost, is under Fly and fire now)', rows(M.groups[2]).join('|') === 'Q=List, then 1 to 6|M=Map: Enter flies the cruiser|Esc=Back, then pause|N=Tuning', rows(M.groups[2]).join('|'));
check('C, take a pilot\'s stick, is on the page and on the bottom key row by default (card space-game-cockpit-default-on), and gone with the cockpit switch off (?cockpit=0: the page and the row as they were)', (() => { const has = () => J("scrKeysModel().groups.some(x => x.rows.some(r => r.chips.some(c => c.k === 'C')))"), row = () => J("(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); const f = campPageHudFirst(C); return !!f && f.items.some(i => i.id === 'cockpit'); })()"); const on = [has(), row()]; g.run('CAMP.flags.cockpit = false;'); const off = [has(), row()]; g.run('CAMP.flags.cockpit = true;'); return off.join() === 'false,false' && on.join() === 'true,true'; })());
check('the heading is Keys and the close chip is H (the key table\'s help key), with the word Close', M.title === 'Keys' && M.close && M.close.k === J('CAMP_KEYS.help.k') && M.closeWord === 'Close', JSON.stringify(M.close));

console.log('B. the chips are the table\'s');
check('every chip of the page is one the table has (an entry of CAMP_KEYS, or a list\'s key), with that cap', M.groups.every(x => x.rows.every(r => r.chips.every(c => J(`scrKeysChipOk(${JSON.stringify(c)})`)))));
check('a chip that is not the table\'s is refused (a letter typed in a screen would be)', J(`scrKeysChipOk({ id: 'missile', k: 'B' })`) === false && J(`scrKeysChipOk({ id: 'nope', k: 'X' })`) === false && J(`scrKeysChipOk(null)`) === false);
g.run(`window.__was = { missile: CAMP_KEYS.missile.k, focus: CAMP_KEYS.focus.k }; CAMP_KEYS.missile.k = 'B'; CAMP_KEYS.focus.k = '';`);
const M2 = J('scrKeysModel()');
check('the table moves a key and the page follows: Missile is B now; a key the table has not (F) has no row', rows(M2.groups[0])[3] === 'B=Missile' && M2.groups[1].rows.length === 5 && !rows(M2.groups[1]).some(r => /Look at it/.test(r)));
g.run(`CAMP_KEYS.missile.k = __was.missile; CAMP_KEYS.focus.k = __was.focus;`);
check('the words are all in the content table: none of the page\'s words is a key name left over', M.groups.every(x => !/^scr\./.test(x.title) && x.rows.every(r => !/^scr\./.test(r.t))) && !/^scr\./.test(M.title));
const md = readFileSync(ROOT + '/content/text/scrkeys.md', 'utf8');
check('content/text/scrkeys.md has every word of the page and holds no key name', [...md.matchAll(/^\| (scr\.keys\.[\w.]+) \| (.*) \|$/gm)].length === 20 + 24 && !/Space bar|Arrow keys/.test(md));

console.log('C. the word budget');
const shown = m => [m.title, m.closeWord, m.close ? m.close.k : ''].concat(m.groups.flatMap(x => [x.title].concat(x.rows.flatMap(r => r.chips.map(c => c.k).concat([r.t])))));
const words = J(`scrWords(${JSON.stringify(shown(M))})`), mock = J('SCR_BUDGET.keys.mock'), today = J('SCR_BUDGET.keys.today');
check('the page shows ' + words + ' words and numbers: within the budget (the mock\'s ' + mock + ', a quarter and six more: ' + J(`scrWordsMax('keys')`) + ') and far under today\'s ' + today, words <= J(`scrWordsMax('keys')`) && words < today / 3, words);
check('no row is longer than five words', M.groups.every(x => x.rows.every(r => J(`scrWords(${JSON.stringify(r.t)})`) <= 5)));

console.log('D. the page on a scene');
g.run(`
  window.__veils = []; window.__calls = 0;
  window.__keysScene = () => { const s = __canvasScene(); s.add = { rectangle: () => { const o = { destroyed: false, setScrollFactor() { return o; }, setDepth() { return o; }, setInteractive() { return o; }, destroy() { o.destroyed = true; } }; __veils.push(o); return o; } }; return s; };
  window.S = __keysScene();
`);
check('with the switch on the page opens (true) as a panel of the host: s.ck is the open page, one veil, the panel in the root', J('campKeysOpen(S)') === true && J('campKeysIsOpen(S)') === true && J('__veils.length') === 1 && J('!!S.ck.scr') && J('S.scrHost.root.children.length') === 1);
const txt = J('__texts(S.scrHost.root)');
check('it reads: Keys, the H chip and Close, then the three groups with their chips and words', txt[0] === 'Keys' && txt[1] === 'H' && txt[2] === 'Close' && txt.includes('Fly and fire') && txt.includes('Look at it') && txt.includes('List, then 1 to 6') && txt.includes('Arrows') && txt.includes('- ='), txt.join('|'));
check('what a person reads is the model\'s words, nothing more', J(`scrWords(__texts(S.scrHost.root))`) === words, J(`scrWords(__texts(S.scrHost.root))`));
check('three columns of a group each, a heading in gold; the chips are elements of the table\'s role (the cap)', J(`__find(S.scrHost.root, e => / sc-gold/.test(e._cls)).length`) === 3 && J(`__find(S.scrHost.root, e => /(^| )sc-k( |$)/.test(e._cls)).length`) === 1 + 16);
check('nothing is focusable and nothing takes a click: only div, span and body were made, no handler on the page', J('__tags.every(t => ["div", "span", "body"].indexOf(t) >= 0)') && J(`__find(S.scrHost.root, e => Object.keys(e.listeners).length).length`) === 0, J('[...new Set(__tags)]').join());
check('a second open while it is open does nothing; every key is the page\'s; H closes it: the panel is off the page, the veil destroyed, the host dropped', J('campKeysOpen(S)') === false && J(`campKeysKey(S, 'KeyQ')`) === true && J('campKeysIsOpen(S)') === true && J(`campKeysKey(S, 'KeyH')`) === true && J('campKeysIsOpen(S)') === false && J('__veils[0].destroyed') === true && J('document.body.children.length') === 0 && J('S.scrHost') === null);
g.run(`window.S = __keysScene(); campKeysOpen(S);`);
check('Esc closes it too', J(`campKeysKey(S, 'Escape')`) === true && J('campKeysIsOpen(S)') === false && J('document.body.children.length') === 0);
g.run(`CAMP.flags.screens = false; window.__spy = scrKeysOpen; window.scrKeysOpenCalls = 0; scrKeysOpen = (...a) => { scrKeysOpenCalls++; return __spy(...a); }; window.S = __keysScene(); try { campKeysOpen(S); } catch (e) { /* the stand-in has no text objects: today's page needs them */ }`);
check('with the switch off the new page is not asked for: today\'s page is the one made', J('scrKeysOpenCalls') === 0 && J('!!(S.ck && S.ck.scr)') === false && J('document.body.children.length') === 0);
g.run(`scrKeysOpen = __spy; CAMP.flags.screens = true; window.S3 = { add: S.add, events: { once() {} } };`); // a scene with no canvas: nowhere to put a panel
check('with the switch on but no canvas (a stand-in, a page with no document) the host is not made and the page of today is tried', J(`scrKeysOpen(S3)`) === false && J('document.body.children.length') === 0);

console.log('E. the ready room\'s page');
const R = J(`scrKeysModel(CAMPKEYS.room)`);
const room = R.groups.flatMap(x => x.rows.map(r => r.chips.map(c => c.k).join(' ') + '=' + r.t));
check('with the new screens on it has four groups, one for each screen H is pressed on: The ready room, The missions, The briefing, The refit', R.groups.map(x => x.title).join('|') === 'The ready room|The missions|The briefing|The refit' && R.groups.map(x => x.id).join() === 'ready,pick,brief,refit', R.groups.map(x => x.title).join('|'));
check('The ready room: Left Right choose, Up Down go to the card and back, 1 2 3 jump to a chip, Enter opens, L briefing then Launch, Esc T back to the title, N tuning (the arrows only choose)', room.slice(0, 7).join('|') === 'Left Right=Choose Missions, Refit or Rank|Up Down=Up to the mission card, down back|1 2 3=Jump to a chip|Enter=Open it|L=Briefing, then Launch|Esc T=Back to the title|N=Tuning', room.slice(0, 7).join('|'));
check('The missions, The briefing, The refit: the arrows choose, Enter opens or buys, R picks a replay and opens its briefing, X lets go, the briefing steps with Left Right and zooms with - = Q, Esc is Back', room.slice(7).join('|') === 'Up Down Left Right=Choose a mission|Enter=Open its briefing|R=Pick it to fly again, open its briefing|X=Let go of the one picked|Esc=Back|Left Right=Step through the moments|Enter L=Launch|- = Q=Zoom the map, reset|M=Map: area, system, route|Esc=Back|Up Down Left Right=Choose|Enter F=Buy|Backspace=Give the last one back|Esc=Back', room.slice(7).join('|'));
check('none of the old room\'s words is on it (the arrows used to open and close rows, Enter or Right went on in the briefing)', !room.some(r => /Open the row|Close an open row|Move the row|next screen|back a screen|Pick a row/.test(r)) && R.groups.every(x => x.rows.every(r => r.chips.length > 0 && r.t.length > 0 && J(`scrWords(${JSON.stringify(r.t)})`) <= 8)));
check('every chip of it is the table\'s: a role of the menu table or an entry of CAMP_KEYS, with that cap', R.groups.every(x => x.rows.every(r => r.chips.every(c => J(`scrKeysChipOk(${JSON.stringify(c)})`) && c.id.indexOf('table:') < 0))));
g.run(`window.__wasRoom = { pick: CAMP_KEYS.pick.k, buy: CAMP_SCREEN_KEYS.buy.k }; CAMP_SCREEN_KEYS.buy.k = 'B'; CAMP_SCREEN_KEYS.buy.codes = ['KeyB'];`);
check('the table moves the buy key and the refit row follows (Enter B); a role the table has not has no chip', J(`scrKeysModel(CAMPKEYS.room).groups[3].rows[1].chips.map(c => c.k).join(' ')`) === 'Enter B');
g.run(`CAMP_SCREEN_KEYS.buy.k = __wasRoom.buy; CAMP_SCREEN_KEYS.buy.codes = ['KeyF'];`);
g.run(`CAMP.flags.screens = false;`);
const R0 = J(`scrKeysModel(CAMPKEYS.room)`);
check('with the new screens off it keeps the table\'s own groups (THE READY ROOM, THE BRIEFING), as chips one cap each, the old page as it was', R0.groups.length === 2 && R0.groups[0].title === 'THE READY ROOM' && R0.groups[1].title === 'THE BRIEFING' && R0.groups.every(x => x.rows.every(r => r.chips.length > 0 && r.t.length > 0)) && R0.groups[0].rows.some(r => /Open the row/.test(r.t)));
g.run(`CAMP.flags.screens = true;`);
check('H lists the keys of the screen it was pressed on (docs/screens-flow.html step 6): the briefing while one is up, the missions on the grid, the refit on the refit, the ready room everywhere else; a dock\'s room and a scene with no hub get every group', (() => {
  const at = x => J(`scrKeysRoomAt(${x})`);
  return at(`{ hub: { open: '' } }`) === 'ready' && at(`{ hub: { open: 'rank' } }`) === 'ready' && at(`{ hub: { open: 'board' } }`) === 'pick' && at(`{ hub: { open: 'refit' } }`) === 'refit' && at(`{ hub: { open: 'board' }, bf: { open: true } }`) === 'brief' && at(`{ hub: { open: '' }, d: { dock: true } }`) === null && at(`{}`) === null; })());
check('the page of one screen has that one group, in the table\'s words, under the plain title Keys (not "all the keys"); with no screen named it is the four groups under the room\'s title, as before', (() => {
  const one = J(`scrKeysModel(CAMPKEYS.room, 'brief')`), all = J(`scrKeysModel(CAMPKEYS.room)`);
  return one.groups.length === 1 && one.groups[0].id === 'brief' && one.groups[0].rows.length === 5 && one.title === J(`uiText('scr.keys.title')`) && JSON.stringify(one.groups[0]) === JSON.stringify(all.groups[2]) && all.groups.length === 4 && all.title === J(`uiText('camp.keys.roomtitle')`) && ['ready', 'pick', 'refit'].every(id => J(`scrKeysModel(CAMPKEYS.room, '${id}').groups.map(x => x.id).join()`) === id); })());
g.run(`window.S5 = __keysScene(); S5.hub = { open: 'board' }; campKeysOpen(S5, CAMPKEYS.room);`);
check('opened on the grid it shows The missions only', J('__texts(S5.scrHost.root)[0]') === J(`uiText('scr.keys.title')`) && J('__texts(S5.scrHost.root)').indexOf(J(`uiText('scr.keys.g.pick')`)) > 0 && J('__texts(S5.scrHost.root)').indexOf(J(`uiText('scr.keys.g.brief')`)) < 0 && J('__texts(S5.scrHost.root)').indexOf(J(`uiText('scr.keys.g.ready')`)) < 0);
g.run(`window.S4 = __keysScene(); campKeysOpen(S4, CAMPKEYS.room);`);
check('opened for the room it is the same panel in two columns, with the room\'s heading', J('!!S4.ck.scr') && J(`/two/.test(S4.ck.scr.children[1]._cls)`) && J('__texts(S4.scrHost.root)[0]') === J(`uiText('camp.keys.roomtitle')`));
g.run(`campKeysClose(S4);`);

check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
// bug day 1 Dec 2026 (1-GEN, level 1): the keys page said "W  Who, then 1 to 4" and "Q  List, then 1 to 7" while the fleet pick has 3 rows and the cruiser list 6: the digits are the lists' own now
{ const rows = J(`scrKeysModel().groups.reduce((a, gg) => a.concat(gg.rows.map(r => r.t)), [])`), most = J(`[campPanelMost('fleet'), campPanelMost('cruiser')]`), ctl = J(`scrSetControls({ ctab: 'campaign' })[1].rows.map(r => r.t)`);
  check('the keys page counts the W pick and the Q list as they are (1 to ' + most[0] + ', 1 to ' + most[1] + '), and so does the Controls tab', rows.indexOf('Who, then 1 to ' + most[0]) >= 0 && rows.indexOf('List, then 1 to ' + most[1]) >= 0 && ctl.indexOf('Who, then 1 to ' + most[0]) >= 0 && !rows.concat(ctl).some(t => /\{|1 to 4$|1 to 7$/.test(t)), JSON.stringify({ most, rows: rows.filter(t => /1 to/.test(t)), ctl: ctl.filter(t => /1 to/.test(t)) })); }

console.log(failed ? `SCR KEYS FAIL (${failed} of ${n})` : `SCR KEYS PASS (${n} checks)`);
process.exitCode = failed ? 1 : 0;
