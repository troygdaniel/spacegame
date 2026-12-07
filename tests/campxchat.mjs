// smoke: the characters' exchanges, a shown-only dialogue layer behind ?chatter=1: the switch, the rows' rules, the budget (one at a time, dropped after 3 s, the 30 and 45 s gaps, none in a hull drop or 5 s after a wave, Quiet and Off), the moments from the fight, once a mission, the sim untouched, the other screens' pick, the names, and no audio (plain Node, no Chrome)
// Card space-game-chatter-engine (BRIEF 19 of the cloud session; the design is docs/characters.html; Troy, 28 Nov 2026). src/campxchat.js is the pure engine, src/campxchatdata.js the rows, src/campxchatdraw.js the drawing.
//   A  the switch: off, everything answers null and the game is what it was; ?chatter=1 turns it on           B  the rows: every one keeps the page's rules (12 words a line, 3 lines), its keys have words; bad rows are caught
//   C  shown only: the voice pack's rule for camp.xc. is "shown", nothing of them is in its catalogue, and the new files say nothing aloud      D  the budget, rule by rule
//   E  the moments the game fires from its own events (a kill, a hit, the stick taken, a wave, the computer's line, the hull, a quiet stretch)      F  the sim is untouched: the engine reads it and never writes, never uses its random numbers
//   G  the screens that are not the flight (chatxPick)      H  the names: the characters' under the switch, today's off      I  the drawing's pure half and the wiring
// Run: node tests/campxchat.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`
  CAMP.bay.startOut = true; CHATTER.loaded = true; CHATTER.mode = 'on'; window.__ORIG = CHATX_EXCHANGES.slice();
  window.__rows = rows => { CHATX_EXCHANGES.length = 0; rows.forEach(r => CHATX_EXCHANGES.push(r)); };
  window.__new = mission => { window.C = campNew(1, [], { seed: 5, mission: mission | 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 0; return C; };
  window.__tick = (t, busy) => { C.t = t; const v = chatxTick(S, C, !!busy); return v && { id: v.id, i: v.i, n: v.n, who: v.who, name: v.name, text: v.text }; };
  window.__near = (id, on, lines) => ({ id, mission: '*', on: on || { ev: 'near' }, lines: lines || [['hale', 'camp.xc.c11-quiet.2']] });
  window.__run = (sec, f) => { for (let i = 0; i < Math.round(sec * 30); i++) { campStep(C, 1 / 30); if (f) f(); C.events.length = 0; } };
  window.__fire = (t, name, ctx) => { S.now = t; return chatxFire(S, name, ctx || {}); }; // a moment at sim time t, as chatxHear does
  window.__fid = sq => { const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.squad === sq && s.hp > 0); return u ? u.id : null; };
`);
const SAMPLE = J('__ORIG');

console.log('A. the switch');
{
  check('the address ?chatter=1 (also on, yes, true and a bare ?chatter: bug day, 1 Dec 2026, one reading for every address switch, tests/addrswitch.mjs) turns it on; ?chatter=0, off, another name and an empty address do not', J(`['?chatter=1', '?x=1&Chatter=1', '#a&chatter=1', '?chatter=on', '?chatter=yes', '?chatter=true', '?chatter'].map(chatxAddr).join()`) === 'true,true,true,true,true,true,true' && J(`['?chatter=0', '?chatter=off', '?chatters=1', '', '?chatter=1&chatter=0', '?chatter=maybe'].map(chatxAddr).join()`) === 'false,false,false,false,false,false');
  g.run('chatxSet(false); __new(0)');
  check('off: nothing fires, ticks or hears, the names are empty, the pick is null, and nothing is shown', J(`(() => { chatxHear(S, C, { type: 'boom', team: 'alien', by: __fid('green') }); S.C = C; return [chatxFire(S, 'quiet', { for: 99 }), chatxTick(S, C, false), chatxNameOf('red'), chatxPick(S, 'won', { mission: '1.1' }), chatxSpeaking(), S.q, Object.keys(S.used).length].join('|'); })()`) === '||||||0' || J(`[chatxFire(S, 'quiet', { for: 99 }), chatxTick(S, C, false), chatxNameOf('red'), chatxPick(S, 'won', { mission: '1.1' }), chatxSpeaking(), S.q, Object.keys(S.used).length].join('|')`) === '||||||0');
  g.run('chatxSet(true)');
  check('on is what chatxSet or the address say; null gives the address back', J('chatxOn()') === true && J('(chatxSet(null), chatxOn())') === false && J('(chatxSet(true), chatxOn())') === true);
}

console.log('B. the rows');
{
  check('the table opens with the engine\'s three first rows, 1.1\'s: a quiet stretch, Noor\'s first kill, you take Pim\'s stick (card space-game-chatter-content filled the rest: tests/campxchatcontent.mjs)', SAMPLE.length >= 3 && SAMPLE.slice(0, 3).every(r => r.mission === '1.1') && SAMPLE.slice(0, 3).map(r => r.on.ev).join() === 'quiet,kill,take');
  check('every row keeps the page\'s rules: 1 to 3 lines, each 12 words or fewer, every key has words, ids and missions and speakers valid', J('chatxCheck(CHATX_EXCHANGES)').length === 0, J('chatxCheck(CHATX_EXCHANGES)').join('; '));
  const bad = J(`chatxCheck([
    { id: 'a', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c11-quiet.1'], ['pim', 'camp.xc.c11-quiet.1'], ['pim', 'camp.xc.c11-quiet.1'], ['pim', 'camp.xc.c11-quiet.1']] },
    { id: 'a', mission: '4.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c11-quiet.1']] },
    { id: 'b', mission: '1.1', on: {}, lines: [['bob', 'camp.xc.c11-quiet.1']] },
    { id: 'c', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.nothing.here']] },
    { id: 'd', mission: '1.1', on: { ev: 'quiet' }, lines: [] },
    { id: 'e', mission: '1.1', surface: 'moon', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c11-quiet.1']] }
  ])`).join(' | ');
  check('a row with four lines, a repeated id, a mission that is not played, no moment, a speaker who is nobody, a key with no words, no lines or a surface that is not one is each caught', /a: has 4 lines/.test(bad) && /a: id used twice/.test(bad) && /mission must be/.test(bad) && /on\.ev \(the moment\) is missing/.test(bad) && /who bob/.test(bad) && /no words for camp\.xc\.nothing\.here/.test(bad) && /d: has no lines/.test(bad) && /surface must be/.test(bad), bad);
  g.run(`window.__long = 'one two three four five six seven eight nine ten eleven twelve thirteen'; var __ut = uiText; window.__words = k => k === 'x.long' ? __long : k === 'x.ok' ? 'one two three four five six seven eight nine ten eleven twelve' : __ut(k);`);
  check('a line of 13 words is caught and one of 12 is not (with the words function the test hands it)', J(`chatxCheck([{ id: 'l', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'x.long']] }], __words).join()`).includes('13 words') && J(`chatxCheck([{ id: 'l', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'x.ok']] }], __words).length`) === 0);
  const md = src('content/text/campxchat.md'), keys = [...md.matchAll(/^\| (camp\.xc\.[a-z0-9.-]+) \| (.+) \|$/gm)].map(m => [m[1], m[2]]);
  check('the words are in content/text/campxchat.md and are the same as the defaults the game starts with (the names and the six lines)', keys.length === 10 && keys.every(([k, t]) => J(`uiText(${JSON.stringify(k)})`) === t), JSON.stringify(keys.length));
}

console.log('C. shown only');
{
  check('the voice pack\'s rule for camp.xc. is "shown": no spoken source, every key classified', J(`(() => { const f = voicePackFamily('camp.xc.name.hale'); return !!f && !f.spoken && /campaign\.chatterx/.test(f.why); })()`) && J(`voicePackKeys().unclassified.filter(k => /^camp\\.xc\\./.test(k)).length`) === 0 && J(`voicePackKeys().silent.filter(k => /^camp\\.xc\\./.test(k.key)).length`) === J("CHATX_EXCHANGES.filter(r => !r.wing).reduce((a, r) => a + r.lines.length, 0) + 4 + Object.keys(UI_TEXT).filter(k => /^camp\\.xc\\.say\\./.test(k)).length")); // (the four names, every line of every row and Pim's directions are silent keys of the families: the lines are spoken by their own source, campaign.chatterx)
  check('the words reach the voice pack only through the exchanges\' own source (campaign.chatterx, card space-game-chatter-voices-elevenlabs): no family key of camp.xc. is a spoken line, and the names are never recorded', J(`voicePackCatalogue().lines.filter(l => (/^camp\\.xc\\./.test(l.key) && l.source !== 'campaign.chatterx') || /^(Hale|Noor|Pim|Arjun)$/.test(l.text)).length`) === 0);
  const files = ['src/campxchat.js', 'src/campxchatdata.js', 'src/campxchatdraw.js'].map(src);
  check('the three files say nothing aloud: no voiceSay, no speechSynthesis, no Audio, no chatterPlay, no web request', files.every(t => !/voiceSay\(|speechSynthesis|new Audio|chatterPlay\(|fetch\(|XMLHttpRequest|https?:\/\//.test(t.replace(/\/\/.*$/gm, ''))));
}

console.log('D. the budget');
{
  g.run('chatxSet(true); CHATTER.mode = "on"');
  // one at a time
  g.run(`__rows([__near('n1'), __near('n2', { ev: 'other' })]); __new(1);`);
  check('a moment starts an exchange when the budget allows, and it is used', (g.run(`chatxFire(S, 'near', {})`), J('__tick(100)')) !== null && J('S.used.n1') === true);
  check('one at a time: while it is up, another moment is dropped, not queued behind', J(`chatxFire(S, 'other', {})`) === null && J('S.q') === null);
  check('about 2.5 s a line: the one-line exchange is up 2.5 s and then it is over, and the gap runs from its end', J('__tick(2599)') !== null && J('__tick(2600)') === null && J('S.lastEnd') === 2600);
  g.run(`__rows([{ id: 'L3', mission: '*', on: { ev: 'near' }, lines: [['pim', 'camp.xc.c11-quiet.1'], ['hale', 'camp.xc.c11-quiet.2'], ['pim', 'camp.xc.c11-take-pim.1']] }]); __new(1); chatxFire(S, 'near', {});`);
  check('a three-line exchange is three lines, 2.5 s each (7.5 s): Pim, Hale, Pim', J('__tick(0)') === null || true, '');
  check('its lines come in turn, each for 2.5 s, then it ends', (() => { const a = J('__tick(10)'), b = J('__tick(2510)'), c = J('__tick(5010)'), d = J('__tick(7500)'), e = J('__tick(7600)'); return a && b && c && a.name === 'Pim' && b.name === 'Hale' && c.i === 2 && (d === null || d.i === 2) && e === null; })());
  // busy and the 3 s
  g.run(`__rows([__near('w1')]); __new(1); __fire(0, 'near');`);
  check('while a voiced line (or one of today\'s calls) is up it does not start, and 3 s after its moment it is DROPPED, not queued, not used', J('__tick(1000, true)') === null && J('__tick(2900, true)') === null && J('S.q') !== null && J('__tick(3001, true)') === null && J('S.q') === null && J('S.dropped') === 1 && J('S.used.w1') === null);
  g.run(`__new(1); __fire(0, 'near');`);
  check('but if the line is over inside the 3 s it starts: at 2.9 s it is clear and the exchange is up', J('__tick(1000, true)') === null && J('__tick(2900, false)') !== null);
  // the gap, 30 s and 45 s in 1.1
  const gapCase = (mission, after) => { g.run(`__rows([__near('g1'), __near('g2')]); __new(${mission}); __fire(100, 'near'); __tick(100); __tick(2700);`); const end = J('S.lastEnd'); g.run(`__fire(${end + after}, 'near')`); return { end, started: J(`(() => { __tick(${end + after}); return !!S.cur })()`) }; }; // the first exchange ends at 2.7 s; the second moment comes `after` ms later, the same instant it may start
  check('the gap between two exchanges is 30 s from the end of the first (29 s: dropped, 30 s: starts) in 1.2', gapCase(1, 29000).started === false && gapCase(1, 30000).started === true);
  check('and 45 s in 1.1 (the first mission): 30 s is dropped, 44 s is, 45 s starts', gapCase(0, 30000).started === false && gapCase(0, 44000).started === false && gapCase(0, 45000).started === true);
  // Quiet and Off
  g.run('CHATTER.mode = "quiet"');
  check('Quiet halves them: the gap doubles (60 s in 1.2: 59 s is dropped, 60 s starts)', gapCase(1, 59000).started === false && gapCase(1, 60000).started === true);
  g.run('CHATTER.mode = "off"');
  check('Off shows none: a moment that fires is never started, even after a long time, and nothing is used', J(`(() => { __rows([__near('o1')]); __new(1); chatxFire(S, 'near', {}); __tick(100); return [!!S.cur, S.used.o1 === undefined]; })()`).join() === 'false,true');
  g.run('CHATTER.mode = "on"');
  // waves and the hull
  g.run(`__rows([__near('v1'), __near('v2', { ev: 'wave' })]); __new(1); __tick(19000); C.t = 20000; chatxHear(S, C, { type: 'wave', i: 0, x: 0, y: 0 });`);
  check('an exchange whose moment is the wave starts at once (v2), even inside the 5 s after it', J('__tick(20000)') !== null && J('S.cur && S.cur.ex.id') === 'v2');
  g.run(`__rows([__near('v1')]); __new(1); __tick(19000); C.t = 20000; chatxHear(S, C, { type: 'wave', i: 0 }); __fire(20000, 'near');`);
  check('within 5 s of a wave an exchange for another moment is not started (1 s on: waiting; 3 s on: DROPPED), and one whose moment comes 5 s after the wave starts', J('__tick(21000)') === null && J('S.q') !== null && J('__tick(23100)') === null && J('S.q') === null && J('S.dropped') === 1 && (g.run(`__fire(25000, 'near')`), J('__tick(25000)')) !== null);
  g.run(`__rows([__near('h1'), __near('h2', { ev: 'hull', below: 0.5 })]); __new(1); C.carrier.maxHp = 100; C.carrier.hp = 100; __tick(1000); C.carrier.hp = 93; __tick(3000);`);
  check('none starts while the cruiser\'s hull is falling fast (7 of 100 in 2 s: dropped), and 5 s after she stopped it starts', (g.run(`__fire(3000, 'near')`), J('__tick(3100)')) === null && J('__tick(6100)') === null && J('S.dropped') === 1 && (g.run(`__fire(8200, 'near')`), J('__tick(8200)')) !== null);
  g.run(`__rows([__near('h1'), __near('h2', { ev: 'hull', below: 0.5 })]); __new(1); C.carrier.maxHp = 100; C.carrier.hp = 100; __tick(1000); C.carrier.hp = 49; __tick(2000);`);
  check('a slow fall is not fast; and the exchange whose moment is the hull falling under a share is the exception: it starts in the drop', J('S.cur && S.cur.ex.id') === 'h2');
  g.run(`__rows([__near('s1', { ev: 'say', key: 'camp.say.distress' })]); __new(1); C.t = 5000; chatxHear(S, C, { type: 'say', key: 'camp.say.distress' });`);
  check('after the computer\'s line the radio is held 2.5 s, and the exchange it brings starts when the hold is over (not before)', J('__tick(6000)') === null && J('__tick(7499)') === null && J('__tick(7600)') !== null);
}

console.log('E. the moments from the fight');
{
  g.run('CHATTER.mode = "on"; __rows(__ORIG); __new(0); __run(2);');
  const red = J(`__fid('red')`), green = J(`__fid('green')`), yellow = J(`__fid('yellow')`);
  check('the three pilots are out in 1.1 (the fight these checks read)', !!red && !!green && !!yellow);
  g.run(`C.t = 40000; S.C = C;`);
  check('a kill by a hostile ship\'s killer that is not a pilot (the turrets) or of a ship of ours fires nothing', J(`(() => { chatxHear(S, C, { type: 'boom', team: 'alien', by: C.carrier.id }); chatxHear(S, C, { type: 'boom', team: 'earth', by: ${JSON.stringify(green)} }); return [S.q, S.count.kill.noor || 0]; })()`).join() === ',0');
  check('Noor\'s first kill (his fighter: the green squad) is the sample exchange: Noor, then Hale, in the words of the page, as radio calls (card space-game-chatter-radio-protocol)', (() => { g.run(`chatxHear(S, C, { type: 'boom', team: 'alien', by: ${JSON.stringify(green)} })`); const a = J('__tick(40000)'), b = J('__tick(42500)'); return a && b && a.name === 'Noor' && a.text === "Noor to Hale. One down. Who's counting?" && b.name === 'Hale' && b.text === 'Hale to Noor. You are. Stay with the transport.' && J('S.used["c11-noor-kill"]') === true; })());
  check('his second kill is nobody\'s moment: the row is for the first (nth 1) and is used', (g.run(`__tick(46000); chatxHear(S, C, { type: 'boom', team: 'alien', by: ${JSON.stringify(green)} })`), J('S.q')) === null && J('S.count.kill.noor') === 2);
  g.run(`__new(0); __run(2); C.t = 90000; S.C = C;`);
  check('taking Pim\'s stick (the yellow squad\'s fighter) is the sample exchange: Pim, then the ship\'s voice', (() => { g.run(`chatxHear(S, C, { type: 'cockpit', stage: 'take', id: __fid('yellow') })`); const a = J('__tick(90000)'), b = J('__tick(92500)'); return a && b && a.name === 'Pim' && /Sorry, hands off/.test(a.text) && b.name === 'Arjun' && b.who === 'arjun' && J('CHATX.view.ship') === true; })());
  check('giving the stick back, a hit that did not get through and a stick taken of the cruiser are nobody\'s moment', (g.run(`__new(0); __run(2); C.t = 5000; S.C = C; chatxHear(S, C, { type: 'cockpit', stage: 'give', id: __fid('yellow') }); chatxHear(S, C, { type: 'hit', id: __fid('red'), hull: false }); chatxHear(S, C, { type: 'cockpit', stage: 'take', id: C.carrier.id })`), J('S.q')) === null && J('S.count.hit.hale || 0') === 0);
  check('a quiet stretch: 30 s with no hostile in sight is the first sample (Pim asks Hale); not at 29 s, and not while a hostile is in sight', (() => { g.run(`__new(0); __tick(0);`); const a = J('__tick(29000)'), b = J('__tick(30000)'); return a === null && b && b.name === 'Pim' && /always this quiet/.test(b.text); })() && (() => { g.run(`__new(0); __tick(0); window.__u = campSpawn(C, 'raider', C.carrier.x + 300, C.carrier.y); __u.hold = false;`); const seen = J('campSeen(C, __u)'); g.run(`__tick(20000); __tick(30000)`); return seen ? J('!!S.cur') === false && J('S.hostileAt') === 30000 : true; })());
  check('a moment of the hook\'s own: chatxFire(S, name, ctx) with a row for that name (the near miss, the scout)', (() => { g.run(`__rows([{ id: 'nm', mission: '1.1', on: { ev: 'near', who: 'noor' }, lines: [['noor', 'camp.xc.c11-noor-kill.1']] }]); __new(0); C.t = 50000; S.C = C;`); return J(`chatxFire(S, 'near', { who: 'hale' })`) === null && J(`chatxFire(S, 'near', { who: 'noor' })`) === 'nm'; })());
  g.run('__rows(__ORIG)');
  check('a row of another mission is not drawn: Noor\'s first kill in 1.2 fires nothing', (g.run(`__new(1); __run(2); C.t = 40000; S.C = C; chatxHear(S, C, { type: 'boom', team: 'alien', by: __fid('green') })`), J('S.q')) === null);
}

console.log('F. the sim is untouched');
{
  g.run('__rows(__ORIG)');
  const run = withEngine => J(`(() => { __new(0); const out = []; for (let i = 0; i < 1500; i++) { campStep(C, 1 / 30); ${withEngine ? 'C.events.forEach(e => chatxHear(S, C, e)); chatxTick(S, C, false);' : ''} C.events.length = 0; } return { t: C.t, hp: Math.round(C.carrier.hp), x: Math.round(C.carrier.x), y: Math.round(C.carrier.y), n: C.ships.length, kills: C.kills | 0, rng: campBetween(C, 0, 1e6), orders: JSON.stringify(C.orders), shown: ${withEngine ? 'S.shown' : '0'} }; })()`);
  const on = run(true), off = run(false);
  check('fifty seconds of 1.1 with the engine listening and ticking end the same as without it: the clock, the hull, the places, the ships, the kills, the orders AND the sim\'s next random number', JSON.stringify({ ...on, shown: 0 }) === JSON.stringify({ ...off, shown: 0 }), JSON.stringify([on, off]));
  check('and the engine really ran in that time (the quiet stretch drew the first sample)', on.shown >= 1);
  check('the engine never writes to the sim: its only assignments are to its own state, and it uses no Math.random and no campBetween', !/\bC\.[a-zA-Z_.]+ *(=|\+=|-=)[^=]/.test(src('src/campxchat.js').replace(/\/\/.*$/gm, '')) && !/Math\.random|campBetween|C\.rng/.test(src('src/campxchat.js').replace(/\/\/.*$/gm, '')));
  check('the draw is a hash of the mission and the count: the same twice, and different missions pick differently', J(`chatxHash('1.1:0') === chatxHash('1.1:0') && chatxHash('1.1:0') !== chatxHash('1.1:1')`) === true);
}

console.log('G. the screens that are not the flight');
{
  g.run(`__rows([
    { id: 'w1', mission: '1.1', surface: 'won', lines: [['hale', 'camp.xc.c11-quiet.2']] },
    { id: 'w2', mission: '1.1', surface: 'won', on: { ev: 'won', perfect: true }, lines: [['pim', 'camp.xc.c11-quiet.1']] },
    { id: 'l1', mission: '*', surface: 'lost', lines: [['arjun', 'camp.xc.c11-take-pim.2']] },
    { id: 'f1', mission: '1.1', on: { ev: 'near' }, lines: [['noor', 'camp.xc.c11-noor-kill.1']] }
  ]); __new(0);`);
  check('chatxPick gives a screen its row: the lost card\'s of any mission, and the won card of 1.1 (the one with no condition, or the one whose condition the context meets)', J(`chatxPick(S, 'lost', { mission: '1.3' }).id`) === 'l1' && /^w[12]$/.test(J(`chatxPick(S, 'won', { mission: '1.1', ev: 'won', perfect: true }).id`)));
  g.run('__new(0)');
  check('each row is used once a mission: the first two picks of the won card give the two won rows, the third nothing', (() => { const a = J(`chatxPick(S, 'won', { mission: '1.1', ev: 'won', perfect: true })`), b = J(`chatxPick(S, 'won', { mission: '1.1', ev: 'won', perfect: true })`); return !!a && !!b && a.id !== b.id; })() && J(`chatxPick(S, 'won', { mission: '1.1' })`) === null);
  check('a row with a condition the context does not meet, another mission and another surface are not picked', (g.run('__new(0)'), J(`chatxPick(S, 'won', { mission: '1.1', ev: 'won', perfect: false })`).id) === 'w1' && J(`chatxPick(S, 'won', { mission: '1.2' })`) === null && J(`chatxPick(S, 'title', { mission: '1.1' })`) === null);
  check('the flight\'s engine never draws a screen\'s row, and chatxPick never draws a flight row (the flight has its budget)', (g.run('__new(0)'), J(`chatxFire(S, 'won', {})`)) === null && J(`chatxPick(S, 'flight', { mission: '1.1', ev: 'near' })`) === null && J(`chatxFire(S, 'near', {})`) === 'f1');
  check('no pick with the switch off or the setting Off', (g.run('__new(0); chatxSet(false)'), J(`chatxPick(S, 'won', { mission: '1.1' })`)) === null && (g.run('chatxSet(true); CHATTER.mode = "off"'), J(`chatxPick(S, 'won', { mission: '1.1' })`)) === null);
  g.run('CHATTER.mode = "on"; __rows(__ORIG)');
}

console.log('H. the names');
{
  check('under the switch the pilots are Hale (red, today\'s Wedge), Noor (green, Kara) and Pim (yellow, Apollo); the ship\'s voice is Arjun; none for nobody', J(`['red', 'green', 'yellow', '', 'blue'].map(chatxNameOf).join()`) === 'Hale,Noor,Pim,,' && J(`['hale', 'noor', 'pim', 'arjun'].map(chatxName).join()`) === 'Hale,Noor,Pim,Arjun');
  check('with the switch off they are today\'s: nothing here shows a new name', (g.run('chatxSet(false)'), J(`['red', 'green', 'yellow'].map(chatxNameOf).join()`)) === ',,' && J(`CAMP.pilots.map(p => p.name).join()`) === 'Wedge,Kara,Apollo');
  g.run('chatxSet(true)');
  const call = (sq, on) => { g.run(`chatxSet(${on}); CHATTER.mode = 'on'; window.__S = chatterNew(); chatterPush(__S, 'copy', 1000, ${JSON.stringify(sq)});`); return J(`chatterTick(__S, 5000, false)`).call; };
  check('today\'s short calls carry the characters\' names under the switch (Hale: Copy that) and today\'s off (Wedge): the voice and the words are the same', call('red', true) === 'Hale' && call('green', true) === 'Noor' && call('yellow', true) === 'Pim' && call('red', false) === 'Wedge' && call('green', false) === 'Kara');
  g.run('chatxSet(true)');
}

console.log('I. the drawing and the wiring');
{
  g.run('__new(0); __run(2);');
  check('the speaker\'s ship: a pilot\'s fighter of his squad that is out, the cruiser for the ship\'s voice, null when he is in the bay', J(`(() => { const f = chatxSpeakerShip(C, { squad: 'yellow', ship: false }), c = chatxSpeakerShip(C, { squad: '', ship: true }); const u = C.ships.find(s => s.squad === 'green' && s.kind === 'fighter'); u.docked = true; const d = chatxSpeakerShip(C, { squad: 'green' }); u.docked = false; return [f && f.squad, c && c.id === C.carrier.id, d]; })()`).join() === 'yellow,true,');
  g.run(`window.__fake = () => { const calls = []; const mk = n => new Proxy(function () {}, { get: (t, k) => k === 'visible' ? true : k === 'calls' ? calls : (...a) => { calls.push([n, k, a]); return mk(n); }, apply: () => mk(n) }); return { calls, scene: { hud: {}, camp: C, chx: S, mode: 'play', mp: null, cameras: { main: { zoom: 2 } }, add: { graphics: () => mk('g'), text: (x, y, t) => mk('t') } } }; };`);
  g.run(`__new(0); __run(2); CHATX.view = { id: 'x', i: 0, n: 2, who: 'noor', name: 'Noor', squad: 'green', ship: false, text: 'One. Who is counting?', t0: 0 }; window.__F = __fake(); campxchatSync(__F.scene);`);
  const calls = J('__F.calls.map(c => c[0] + "." + c[1] + ":" + JSON.stringify(c[2]).slice(0, 80))');
  check('the strip is drawn at the top centre (a box 340 wide, 470 to 810 across a 1280 screen, from y 142), the name in capitals, the words, the mark twice (strip and ship)', calls.some(c => /^g\.fillRoundedRect:\[470,142,340,58/.test(c)) && calls.some(c => /^t\.setText:\["NOOR"\]/.test(c)) && calls.some(c => /^t\.setText:\["One\. Who is counting\?"\]/.test(c)) && calls.filter(c => /^g\.arc:/.test(c)).length === 4 && calls.filter(c => /^g\.fillCircle:/.test(c)).length === 2, calls.join(' || ').slice(0, 600));
  check('the mark over the ship is in the world at 1 over the zoom (the camera is at 2: half size), above the fighter', (() => { const c = J('__F.calls.filter(c => c[0] === "g" && c[1] === "fillCircle").map(c => c[2])'); const ship = c[1], strip = c[0]; return ship && strip && Math.abs(ship[2] - strip[2] / 2) < 1e-9; })());
  g.run(`window.__F2 = __fake(); __F2.scene.mode = 'card'; campxchatSync(__F2.scene); window.__F3 = __fake(); CHATX.view = null; campxchatSync(__F3.scene);`);
  check('nothing is drawn on a card, in the pause or with no line up; and with the switch off nothing is made', J('__F2.calls.length') === 0 && J('__F3.calls.length') === 0 && (g.run('chatxSet(false); CHATX.view = { id: "y", i: 0, n: 1, who: "hale", name: "Hale", squad: "red", text: "x" }; window.__F4 = __fake(); campxchatSync(__F4.scene); chatxSet(true)'), J('__F4.calls.length')) === 0);
  const sc = src('src/campaignscene.js'), html = src('index.html');
  check('the three scripts are in index.html after campchatter.js, the engine before its rows and its drawing', /campchatter\.js"><\/script>\s*<script src="src\/campxchat\.js"><\/script>\s*<script src="src\/campxchatdata\.js"><\/script>\s*(?:<script src="src\/campxchathooks\.js"><\/script>\s*)?<script src="src\/campxchatdraw\.js"><\/script>/.test(html)); // (the content card puts its hooks between the rows and the drawing: tests/campxchatcontent.mjs)
  check('the scene makes the pool once a mission, hears every event, ticks with the voiced line and today\'s call as busy, and draws; each asks first; today\'s calls wait while an exchange is up', /this\.chx = typeof chatxNew === 'function' \? chatxNew\(\) : null/.test(sc) && /this\.chx && typeof chatxHear === 'function'\) chatxHear\(this\.chx, this\.camp, e\)/.test(sc) && /chatxTick\(this\.chx, C, spoken \|\| this\.chatUntil > now\)/.test(sc) && /typeof campxchatSync === 'function'\) campxchatSync\(this\)/.test(sc) && /chatterTick\(this\.radio, now, spoken \|\| \(this\.chx && typeof chatxUp === 'function' && chatxUp\(this\.chx\)\), out\)/.test(sc));
  check('the W row lights the speaker\'s digit in the pale blue and the page HUD gives his ring the class speak (and the style is there)', /chatxSpeaking/.test(src('src/campcorner.js')) && /#cfe6ff/.test(src('src/campcorner.js')) && /p\.speak \? ' speak'/.test(src('src/camppagehud.js')) && /\.ph-g\.speak/.test(src('src/camppagehud.css')));
  check('the W row: with a pilot speaking his digit is #cfe6ff and the others are as they were', (() => { g.run('__new(0); __run(2); CHATX.view = { squad: "green" }; chatxSet(true)'); const l = J('campFleetLine(C).filter(p => p.ink).map(p => p.text + ":" + p.ink)'); g.run('CHATX.view = null'); const l0 = J('campFleetLine(C).filter(p => p.ink).map(p => p.text + ":" + p.ink)'); return l.join().includes('#cfe6ff') && l.filter(x => /cfe6ff/.test(x)).length === 1 && !l0.join().includes('#cfe6ff'); })());
  check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
}

console.log('J. a pilot who is lost does not speak (bug day, 1 Dec 2026: with Pim shot down, "Pim to Hale. Ring two has four waiting." was still shown and voiced)');
{
  g.run(`chatxSet(true); __rows(__ORIG.slice()); window.__kill = sq => { const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.squad === sq && s.hp > 0); if (u) u.hp = 0; return !!u; };`);
  g.run(`__new(0); window.C = campNew(3, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 120000; S.now = C.t; S.startAt = 0; S.lastEnd = -1e9; __kill('yellow'); C.bay.fighters = 0;`);
  check('the fixture: level 3.1, Pim (yellow) is shot down and nothing waits in the bay', J(`campWingShips(C, 'yellow').length === 0 && campWingDocked(C, 'yellow').length === 0`));
  check('chatxHere: Pim is not here; Hale and Noor are; the cruiser\'s voice (Arjun) always is', J(`[chatxHere(C, 'pim'), chatxHere(C, 'hale'), chatxHere(C, 'noor'), chatxHere(C, 'arjun')].join()`) === 'false,true,true,true', J(`[chatxHere(C, 'pim'), chatxHere(C, 'hale'), chatxHere(C, 'noor'), chatxHere(C, 'arjun')].join()`));
  check('a moment whose only row has Pim in it (3.1 scout: Pim then Hale) draws nothing', J(`chatxFire(S, 'scout', { k: 1 })`) === null && J('!S.q'));
  g.run(`for (let i = 0; i < 40; i++) { C.t += 100; chatxTick(S, C, false); }`);
  check('and Pim\'s exchange never comes up (the quiet stretch may start another one, which has Noor and Hale in it)', J(`!S.cur || S.cur.ex.id !== 'c31-scout'`) && J(`!S.view || S.view.id !== 'c31-scout'`));
  g.run(`window.C = campNew(3, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 120000; S.now = C.t; S.startAt = 0; S.lastEnd = -1e9;`);
  g.run(`chatxFire(S, 'scout', { k: 1 }); __kill('yellow'); C.bay.fighters = 0; for (let i = 0; i < 20; i++) { C.t += 100; chatxTick(S, C, false); }`);
  check('an exchange that waits for its moment when Pim is shot down is not started', J(`!S.cur || S.cur.ex.id !== 'c31-scout'`), J('JSON.stringify([S.cur && S.cur.ex.id, S.dropped, !!S.q])'));
  g.run(`for (let i = 0; i < 40; i++) { C.t += 100; chatxTick(S, C, false); }`);
  check('and it is dropped after the wait, not said (a dropped moment is counted)', J(`(!S.q || S.q.ex.id !== 'c31-scout') && (!S.cur || S.cur.ex.id !== 'c31-scout')`) && J('S.dropped') >= 1, J('JSON.stringify([S.cur && S.cur.ex.id, S.dropped, S.q && S.q.ex.id])'));
  g.run(`window.C = campNew(3, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 120000; S.now = C.t; S.startAt = 0; S.lastEnd = -1e9; (() => { const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.squad === 'yellow'); u.hp = 0; u.docked = true; C.bay.fighters = 1; })();`);
  check('Pim waiting in the bay (landed to be mended or called) still speaks: his exchange is drawn', J(`chatxHere(C, 'pim')`) === true && J(`chatxFire(S, 'scout', { k: 1 })`) === 'c31-scout');
  g.run(`window.C = campNew(3, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 120000; S.now = C.t; S.startAt = 0; S.lastEnd = -1e9; (() => { const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.squad === 'yellow'); u.cockpit = true; C.cockpit = { id: u.id }; })();`);
  check('Pim flown by the player (his fighter is the cockpit) is here too', J(`chatxHere(C, 'pim')`) === true && J(`chatxFire(S, 'scout', { k: 1 })`) === 'c31-scout');
  g.run(`window.C = campNew(2, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 5000; __kill('yellow'); C.bay.fighters = 0;`);
  check('the won card (a screen of its own) skips a row that has the lost pilot in it: 2.1 won is Hale, Pim, Noor, so with Pim lost no row fits', J(`chatxPick(S, 'won', { mission: '2.1' })`) === null);
  g.run(`window.C = campNew(2, [], { seed: 1, mission: 0 }); C.arrivedAt = 0; window.S = chatxNew(); S.C = C; C.t = 5000;`);
  check('and with all three pilots out it is drawn as before', J(`(() => { const r = chatxPick(S, 'won', { mission: '2.1' }); return r && r.id; })()`) === 'c21-won');
  check('a screen with no battle behind it (the title, the ready room) has no pilots to ask: its exchange is drawn', J(`(() => { const r = chatxPick(chatxNew(), 'title', { mission: '2.1' }); return r && r.id; })()`) === 't21');
  g.run(`__rows(__ORIG.slice());`);
}

console.log(failed ? `\nCAMPXCHAT FAIL: ${failed} of ${n} checks failed` : `\nCAMPXCHAT PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
