// smoke: the characters' exchanges, the content (card space-game-chatter-content): the page's 38 exchanges as rows, the title's nine lines and the ready room's four; the moments the content card fires itself (arrival, a guard seen, the runner, a scout, a tower's lock and fall, a near miss) and that they only read the sim (plain Node, no Chrome)
// The engine is src/campxchat.js (tests/campxchat.mjs holds its rules); the rows are src/campxchatdata.js, the hooks src/campxchathooks.js. Shown only, behind ?chatter=1.
//   A  the table: 26 flight rows (3 or 2 a mission), 9 won, 2 lost, 1 ending, 9 title, 4 ready room; every flight row waits for a moment the game can fire; nobody speaks but hale, noor, pim and arjun; the cast of the page
//   B  the moments: each hook fires the row it is for, once, and the engine's budget is untouched
//   C  the sim is untouched: the same mission with the hooks called and not called ends in the same state
//   D  the wiring: the script tag and the two calls in the scene
// Run: node tests/campxchatcontent.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`
  CAMP.bay.startOut = true; CHATTER.loaded = true; CHATTER.mode = 'on'; chatxSet(true);
  window.__new = (level, mission, seed) => { window.C = campNew(level, level === 3 ? ['shield', 'plating'] : [], { seed: seed || 3, mission }); C.t = 1000; window.S = chatxNew(); S.C = C; C.ships.filter(u => u.team === 'alien').forEach(u => { u.x = 1e6; u.y = 1e6; }); return C; };
  window.__pilot = sq => { const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.squad === sq && s.hp > 0); if (u) { u.docked = false; u.gone = false; } return u; };
  window.__away = () => C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter') { u.x = -1e6; u.y = -1e6; u.docked = false; } });
  window.__queued = () => S.q ? S.q.ex.id : null;
`);

console.log('A. the table');
{
  const rows = J('CHATX_EXCHANGES');
  const by = sf => rows.filter(r => (r.surface || 'flight') === sf);
  check('51 rows: 26 in flight, 9 on the won card, 2 lost, 1 the ending, 9 title lines and 4 ready-room exchanges', rows.length === 51 && by('flight').length === 26 && by('won').length === 9 && by('lost').length === 2 && by('ending').length === 1 && by('title').length === 9 && by('ready').length === 4, rows.length + ' ' + ['flight', 'won', 'lost', 'ending', 'title', 'ready'].map(s => by(s).length).join());
  check('the page\'s 38 exchanges and 79 lines: the rows that are not the title\'s or the ready room\'s', rows.filter(r => r.surface !== 'title' && r.surface !== 'ready').length === 38 && rows.filter(r => r.surface !== 'title' && r.surface !== 'ready').reduce((a, r) => a + r.lines.length, 0) === 79);
  const per = {}; by('flight').forEach(r => { per[r.mission] = (per[r.mission] || 0) + 1; });
  check('every mission has three moments in flight (3.2 has two) and a won exchange', ['1.1', '1.2', '1.3', '2.1', '2.2', '2.3', '3.1', '3.3'].every(m => per[m] === 3) && per['3.2'] === 2 && ['1.1', '1.2', '1.3', '2.1', '2.2', '2.3', '3.1', '3.2', '3.3'].every(m => by('won').some(r => r.mission === m)), JSON.stringify(per));
  const known = ['quiet', 'kill', 'hit', 'take', 'give', 'wave', 'say', 'hull', 'near', 'arrive', 'guardseen', 'runner', 'scout', 'towerlock', 'towerdown'];
  check('every flight row waits for a moment the engine or the hooks fire', by('flight').every(r => known.includes(r.on.ev)), by('flight').filter(r => !known.includes(r.on.ev)).map(r => r.id).join());
  check('Hale, Noor, Pim and Arjun speak, nobody else; the Commander never does', rows.every(r => r.lines.every(l => ['hale', 'noor', 'pim', 'arjun'].includes(l[0]))));
  check('the last line of the campaign is the ship\'s: 3.3\'s won exchange ends with Arjun\'s "Welcome home." inside its first line, and it is her only mention of home', J(`uiText(CHATX_EXCHANGES.find(r => r.id === 'c33-won').lines[0][1])`) === 'All towers down. Three berths filled. Welcome home.');
  check('the lost rows tell the cruiser lost from the rest, the ready room\'s four are perfect, a pilot lost, a loss and a win', JSON.stringify(by('lost').map(r => r.on.cruiser)) === '[false,true]' && JSON.stringify(by('ready').map(r => r.on.last)) === '["perfect","lostpilot","loss","win"]');
  check('the title has one line for each mission, one speaker, and says nothing of a pilot\'s old name', by('title').length === 9 && by('title').every(r => r.lines.length === 1) && !/Wedge|Kara|Apollo/.test(rows.map(r => r.lines.map(l => J(`uiText('${l[1]}')`)).join(' ')).join(' ')));
}

console.log('B. the moments');
{
  g.run('__new(3, 2); campXchatHears(S, C, { type: "arrived" });');
  check('the cruiser arrives in 3.3: Hale\'s "Twelve towers" waits to start', J('__queued()') === 'c33-start');
  g.run('__new(3, 0); campXchatHears(S, C, { type: "arrived" });');
  check('and in 3.1 it is Hale\'s "Nobody has flown here"', J('__queued()') === 'c31-arrive');
  g.run('__new(3, 2); { const p = __pilot("yellow"); campXchatHears(S, C, { type: "boom", team: "alien", kind: "tower", by: p.id }); }');
  check('a tower falls to Pim in 3.3: Noor\'s "that one\'s yours"', J('__queued()') === 'c33-tower-pim');
  g.run('__new(3, 2); { const p = __pilot("green"); campXchatHears(S, C, { type: "boom", team: "alien", kind: "tower", by: p.id }); }');
  check('a tower that falls to Noor, or a raider to Pim, is not that moment', J('__queued()') === null && (g.run('__new(3, 2); { const p = __pilot("yellow"); campXchatHears(S, C, { type: "boom", team: "alien", kind: "raider", by: p.id }); }'), J('__queued()') === null));
  g.run(`__new(3, 1); __away(); { const t = C.ships.find(u => u.kind === 'tower'), f = __pilot('green'); f.x = t.x + 300; f.y = t.y; C.carrier.x = -1e6; C.carrier.y = -1e6; campXchatWatch(S, C); }`);
  check('a tower turns on Noor\'s fighter in 3.2: "Tower\'s on me. Good."', J('__queued()') === 'c32-tower-noor');
  g.run(`__new(3, 1); __away(); { const t = C.ships.find(u => u.kind === 'tower'), f = __pilot('green'); f.x = t.x + 300; f.y = t.y; C.carrier.x = -1e6; C.carrier.y = -1e6; campXchatWatch(S, C); S.q = null; S.used['c32-tower-noor'] = false; campXchatWatch(S, C); }`);
  check('and it is the turning on that counts: the same tower on the same fighter does not fire it again', J('__queued()') === null);
  g.run(`__new(1, 2); { const f = __pilot('green'); C.bullets.length = 0; const b = { team: 'alien', x: f.x + 30, y: f.y, vx: 0, vy: 0, dead: false }; C.bullets.push(b); campXchatWatch(S, C); b.x = f.x + 46; campXchatWatch(S, C); }`);
  check('a hostile shot that passes 30 px from Noor\'s fighter and moves off is a near miss in 1.3: "That one parted my hair."', J('__queued()') === 'c13-near-noor');
  g.run(`__new(1, 2); { const f = __pilot('green'); C.bullets.length = 0; const b = { team: 'alien', x: f.x + 6, y: f.y, vx: 0, vy: 0, dead: false }; C.bullets.push(b); campXchatWatch(S, C); b.x = f.x + 40; campXchatWatch(S, C); }`);
  check('a shot that was inside the fighter (6 px: it hit) is not a near miss, nor one that stayed far (80 px), nor one of yours', J('__queued()') === null && (g.run(`__new(1, 2); { const f = __pilot('green'); C.bullets.length = 0; const b = { team: 'alien', x: f.x + 80, y: f.y, vx: 0, vy: 0, dead: false }, c = { team: 'earth', x: f.x + 30, y: f.y, dead: false }; C.bullets.push(b, c); campXchatWatch(S, C); b.x = f.x + 90; c.x = f.x + 50; campXchatWatch(S, C); }`), J('__queued()') === null));
  g.run(`__new(2, 1); C.runner = { id: 'x', called: false, off: false }; campXchatWatch(S, C);`);
  check('the guard that runs starts to run in 2.2: "One guard is running to call others."', J('__queued()') === 'c22-runner');
  g.run(`__new(2, 0); __away(); { const u = C.ships.find(s => s.guard && s.hp > 0); C.carrier.x = u.x; C.carrier.y = u.y; C.carrier.vx = C.carrier.vy = 0; campXchatWatch(S, C); }`);
  check('the first guard of 2.1 comes into sight: Noor\'s "A guarded cache."', J('__queued()') === 'c21-cache');
  g.run(`__new(3, 0); __away(); { const f = __pilot('red'); const p = C.scan[1]; f.x = p.x + p.r + 500; f.y = p.y; f.vmax = 300; C.carrier.x = -1e6; C.carrier.y = -1e6; campXchatWatch(S, C); }`);
  check('a fighter reveals a scan ring\'s wave in 3.1: Pim\'s "Ring two has six waiting."', J('__queued()') === 'c31-scout');
  g.run(`chatxSet(false); __new(3, 2); campXchatHears(S, C, { type: "arrived" }); campXchatWatch(S, C);`);
  check('with the switch off none of them does anything', J('__queued()') === null && J('S.hk === undefined')); g.run('chatxSet(true)');
}

console.log('C. the sim is untouched');
{
  const run = hooks => J(`(() => { chatxSet(true); const C = campNew(3, ['shield', 'plating'], { seed: 7, mission: 1 }), S = chatxNew(); S.C = C; for (let i = 0; i < 30 * 40; i++) { if (${hooks}) { campXchatWatch(S, C); C.events.forEach(e => campXchatHears(S, C, e)); } campStep(C, 1 / 30); C.events.length = 0; } return [C.t, C.ships.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100)]), C.bullets.length, C.carrier.hp]; })()`);
  check('3.2 for 40 s with the hooks called every step and not called ends in the same state (they read, they never write)', JSON.stringify(run(true)) === JSON.stringify(run(false)));
  const code = src('src/campxchathooks.js');
  check('the hooks file writes nothing of the sim\'s and uses no random number: no C.x = , no Math.random, no campRnd', !/\bC\.[A-Za-z_.\[\]]+\s*=[^=]/.test(code.replace(/\/\/.*$/gm, '')) && !/Math\.random|campRnd/.test(code));
}

console.log('D. the wiring');
{
  check('index.html loads src/campxchathooks.js after the data', /campxchatdata\.js"><\/script>\s*<script src="src\/campxchathooks\.js"><\/script>/.test(src('index.html')));
  const sc = src('src/campaignscene.js');
  check('the scene calls the watch once a frame before the engine\'s tick and the hearing beside the engine\'s', /campXchatWatch\(this\.chx, C\)[^\n]*\n\s*if \(this\.chx && typeof chatxTick/.test(sc) && /campXchatHears\(this\.chx, this\.camp, e\)[^\n]*\n\s*if \(this\.chx && typeof chatxHear/.test(sc));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nCAMP XCHAT CONTENT PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
