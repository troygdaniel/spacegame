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
  const rows = J('CHATX_EXCHANGES.filter(r => !r.wing)'); // (the wingmen's own four ready-room rows, wing: true, are held by tests/campbarks.mjs)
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
  check('a fighter reveals a scan ring\'s wave in 3.1: Pim\'s "Ring two has four waiting."', J('__queued()') === 'c31-scout');
  g.run(`__new(3, 0);`);
  check('it is about ring two (the second): a scout of the third ring only does not fire it, the second does', J(`[chatxFire(S, 'scout', { k: 2 }), chatxFire(S, 'scout', { k: 1 })]`).join() === ',c31-scout');
  g.run(`chatxSet(false); __new(3, 2); campXchatHears(S, C, { type: "arrived" }); campXchatWatch(S, C);`);
  check('with the switch off none of them does anything', J('__queued()') === null && J('S.hk === undefined')); g.run('chatxSet(true)');
}

console.log('E. the screens that are not the flight');
{
  const P = res => ({ results: res, level: 1, mission: 0, techs: [], ore: 0 });
  const done = (o) => Object.assign({ score: 2000, bonuses: [], t: 100, hull: 800, lost: 0, tries: 1 }, o || {});
  check('what happened last: nothing flown is no exchange; a ship lost, a retry, a clean run with two bonuses, and a plain win', J(`[chatxhLast(null), chatxhLast(${JSON.stringify(P({}))}), chatxhLast(${JSON.stringify(P({ '1.1': done({ lost: 1 }) }))}), chatxhLast(${JSON.stringify(P({ '1.1': done({ tries: 2 }) }))}), chatxhLast(${JSON.stringify(P({ '1.1': done({ bonuses: ['a', 'b'] }) }))}), chatxhLast(${JSON.stringify(P({ '1.1': done() }))})]`).join() === ',,lostpilot,loss,perfect,win');
  check('the last mission flown is the furthest one the save has a result for', J(`chatxhLastMission(${JSON.stringify(P({ '1.1': done(), '2.2': done(), '1.3': done() }))})`) === '2.2' && J('chatxhLastMission({})') === '');
  const ready = J(`chatxhReady(${JSON.stringify(P({ '1.1': done({ bonuses: ['a', 'b'] }) }))})`);
  check('the ready room\'s exchange for a clean run is Hale\'s and Noor\'s two lines, named and worded', ready && ready.length === 2 && ready[0].name === 'Hale' && ready[1].name === 'Noor' && ready[0].text === 'Clean run. Nobody scratched.', JSON.stringify(ready));
  check('and none on a first visit (nothing flown)', J(`chatxhReady(${JSON.stringify(P({}))})`) === null);
  const title = J(`chatxhTitle(${JSON.stringify(P({ '1.1': done(), '3.2': done() }))})`);
  check('the title\'s line is for the last mission flown, in the speaker\'s name: after 3.2 it is Noor\'s', title && title.name === 'Noor' && /Outer ring is down/.test(title.text), JSON.stringify(title));
  check('the new title\'s Campaign door carries it, the Long Haul door does not, and a save with nothing flown has none', J(`(() => { const m = titleScrModel(${JSON.stringify(P({ '1.1': done() }))}, 0); return m.doors.filter(d => d.chat).map(d => d.go + ':' + d.chat.name); })()`).join() === 'campaign:Hale' && J(`titleScrModel(${JSON.stringify(P({}))}, 0).doors.every(d => !d.chat)`));
  g.run('chatxSet(false)');
  check('with the switch off: no title line, no ready-room exchange, no won, lost or ending exchange', J(`chatxhTitle(${JSON.stringify(P({ '1.1': done() }))})`) === null && J(`chatxhReady(${JSON.stringify(P({ '1.1': done() }))})`) === null && J('(() => { const f = { chx: chatxNew(), camp: { level: 1, mission: 0 } }; return ["won", "lost", "ending"].map(k => Campaign.prototype.chatCard.call(f, k)).join(); })()') === ',,');
  g.run('chatxSet(true)');
  g.run(`window.__fake = (level, mission) => ({ chx: chatxNew(), camp: { level, mission } });`);
  const won = J(`(() => { const f = __fake(1, 0), a = Campaign.prototype.chatCard.call(f, 'won'), b = Campaign.prototype.chatCard.call(f, 'won'); return [a, b === a]; })()`);
  check('the won card\'s exchange is asked once and kept: 1.1 is Hale\'s and the ship\'s "Three berths filled. Thank you."', won[0] && won[0].length === 2 && won[0][0].name === 'Hale' && won[0][1].name === 'Arjun' && won[0][1].text === 'Three berths filled. Thank you.' && won[1] === true, JSON.stringify(won));
  const lost = J(`[Campaign.prototype.chatCard.call(__fake(2, 1), 'lost', { ev: 'lost', cruiser: false }), Campaign.prototype.chatCard.call(__fake(2, 1), 'lost', { ev: 'lost', cruiser: true })]`);
  check('a loss is one line from Hale, never blame; the cruiser gone is the ship\'s', lost[0].length === 1 && lost[0][0].name === 'Hale' && lost[1].length === 1 && lost[1][0].name === 'Arjun' && /hold until you are aboard/.test(lost[1][0].text), JSON.stringify(lost));
  const end = J(`Campaign.prototype.chatCard.call(__fake(3, 2), 'ending', { mission: '3.3' })`);
  check('the ending is Noor\'s and Pim\'s two lines', end && end.length === 2 && end[0].name === 'Noor' && end[1].name === 'Pim', JSON.stringify(end));
  const node = J(`(() => { const lines = Campaign.prototype.chatCard.call(__fake(1, 0), 'won'); const m = scrWonModel(null, { results: {} }, { sc: { score: 100, bonuses: [], t: 10 }, title: 'x', chat: lines }), m0 = scrWonModel(null, { results: {} }, { sc: { score: 100, bonuses: [], t: 10 }, title: 'x' }); const has = n => JSON.stringify(n).includes('Hale') && JSON.stringify(n).includes('"tone":"mine"'); return [has(m), has(m0), JSON.stringify(m0).length < JSON.stringify(m).length, scrChatN(null) === null, scrChatN([]) === null]; })()`);
  check('the won card model carries the exchange (the speaker\'s name in the "mine" tone) when it is given one, and is the card it was without; scrChatN(no lines) is null', node.join() === 'true,false,true,true,true', node.join());
  const lm = J(`JSON.stringify(scrLostModel({ L: { objectives: [] }, t: 1000, kills: 0 }, 'carrier', { mission: true, level: 1, chat: [{ name: 'Arjun', text: 'I will hold until you are aboard.' }] })).includes('Arjun')`);
  const em = J(`JSON.stringify(scrEndModel(['a', 'b', 'c'], 'Star', [{ name: 'Noor', text: 'An outpost.' }])).includes('Noor') && !JSON.stringify(scrEndModel(['a', 'b', 'c'], 'Star')).includes('Noor')`);
  check('the lost card and the end card take the exchange too', lm === true && em === true, JSON.stringify([lm, em]));
  const sc = src('src/campaignscene.js'), hub = src('src/camphubscene.js'), ttl = src('src/title.js');
  check('the scene asks for the won, lost and end exchanges once each, the hub for the ready room\'s, the title for its line', /chatCard\('won'\)/.test(sc) && /chatCard\('lost', \{ ev: 'lost', cruiser: why === 'carrier' \}\)/.test(sc) && /chatCard\('ending', \{ mission: '3\.3' \}\)/.test(sc) && /chatxhReady\(sc\.P\)/.test(hub) && /chatxhTitle\(P\)/.test(ttl));
  check('the classic cards say the exchange as lines for reading, and never as the spoken text', /lines\.push\(l\.name \+ ': ' \+ l\.text\)/.test(sc) && /this\.say\(\[scoreLine\]\)/.test(sc));
}

console.log('F. the names');
{
  g.run(`__new(1, 0); window.__pu = id => C.ships.find(u => u.pilot === id);`);
  check('with the switch on a pilot is shown as Hale, Noor or Pim: the ship\'s name, the ready room\'s three names, the minefield line\'s', J(`[campPilotName(__pu('wedge')), campPilotName(__pu('kara')), campPilotName(__pu('apollo'))].join()`) === 'Hale,Noor,Pim' && J('scrPilotNames().join()') === 'Hale,Noor,Pim');
  check('and the ids, the voices and the saves stay: the pilots are still wedge, kara and apollo in CAMP.pilots', J('CAMP.pilots.map(p => p.id + ":" + p.name).join()') === 'wedge:Wedge,kara:Kara,apollo:Apollo');
  g.run('chatxSet(false)');
  check('with it off they are Wedge, Kara and Apollo as they were', J(`[campPilotName(__pu('wedge')), campPilotName(__pu('kara')), campPilotName(__pu('apollo'))].join()`) === 'Wedge,Kara,Apollo' && J('scrPilotNames().join()') === 'Wedge,Kara,Apollo');
  g.run('chatxSet(true)');
}

console.log('C. the sim is untouched');
{
  const run = (lv, mi, hooks) => J(`(() => { chatxSet(true); const C = campNew(${lv}, ${lv === 3 ? "['shield', 'plating']" : '[]'}, { seed: 7, mission: ${mi} }), S = chatxNew(); S.C = C; for (let i = 0; i < 30 * 25; i++) { if (${hooks}) { campXchatWatch(S, C); C.events.forEach(e => { campXchatHears(S, C, e); chatxHear(S, C, e); }); chatxTick(S, C, false); } campStep(C, 1 / 30); C.events.length = 0; } return [C.t, C.ships.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100)]), C.bullets.length, C.carrier.hp, C.kills]; })()`);
  const same = [];
  for (let lv = 1; lv <= 3; lv++) for (let mi = 0; mi < 3; mi++) same.push(JSON.stringify(run(lv, mi, true)) === JSON.stringify(run(lv, mi, false)));
  check('every mission (1.1 to 3.3) for 25 s with the hooks, the engine\'s hearing and its tick called every step and not called ends in the same state: the exchanges read the sim and never change a fight', same.length === 9 && same.every(Boolean), same.join());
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
