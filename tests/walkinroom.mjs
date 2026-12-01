// smoke: the walk-in's ready room, the pure half (card space-game-walkin-ready-room): the pilots from the cast, one line as you come in from a pool, a reaction after a win (clean, costly, close), the mission board, the door; words in content, no names in code (plain Node, no Chrome)
//   A. the words: every scr.room.* key is in content/text/walkinroom.md and the table, ruled shown-only, no line over 12 words
//   B. the pilots: the cast's three pilots, named from content (rename one and the room follows); the cruiser's voice is not a person in the room
//   C. the line as you come in: from the hello pool, a different line on the next visit, said by a pilot in the room, with the speaker's name
//   D. after a win: costly when a ship was lost, close when the hull came home low, clean otherwise; each from its own pool
//   E. the board: the next mission's level, its missions flown, next and later; the door and its hint
//   F. no name is written in the code: src/walkinroom.js has no pilot's or ship's name in it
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
check('the model has the pilots, the line, the board, the door and its hint', m.pilots.length === 3 && m.line && m.board.rows.length === 3 && m.door === J('uiText("scr.room.door")') && /Enter/.test(m.hint));

console.log('F. no names in the code');
const code = src('src/walkinroom.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('no pilot\'s, call sign\'s or ship\'s name is written in src/walkinroom.js', !/\b(Hale|Noor|Pim|Arjun|Wedge|Kara|Apollo|Rook)\b/.test(code));
g.run(`localStorage.removeItem(WROOM.store);`);
check('the visit counts up from 0 in its own key, beside the save', J('[wroomVisit(), wroomVisit(), wroomVisit()]').join() === '0,1,2' && J(`localStorage.getItem(${JSON.stringify('walkin.room.visits')})`) === '3');

console.log(failed ? `WALKIN ROOM FAIL: ${failed} of ${n}` : `WALKIN ROOM PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
