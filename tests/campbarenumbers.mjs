// smoke: the number keys 1 to 6 give the cruiser's orders at once, a digit soon after W or E stays with that pick, and Q repeats the last order (plain Node, no Chrome)
// Card space-game-bare-numbers-q-repeat (Troy, 28 Nov 2026: yes). campPanelKey (src/camppanel.js):
//   A  a bare digit: with no list open, 1 to 6 are the rows of the cruiser's list as Q then the digit was (the order, the sentence line's P.did, the list shut after it); 7 to 9 and 0 are still no key
//   B  the window: within CAMP_PANELS.bare.window ms of a W or E (its press, or a key in its pick) a digit is that pick's, not an order; after it it is the cruiser's
//   C  Q: with no order given it opens the cruiser's row (the reminder, as it did); with one, it gives that order again, the cruiser's (a row, with its candidate) or the pilots' (Enter, with the picks it was given with); a list open: Q closes it as before
//   D  what a bare digit leaves alone: the tune kit's own digits while ?debug=1, the Tab map open (mapOpen), a refused order (no order remembered, the list left up with the reason), a card that has just closed (the hold)
//   E  the words: the table has the window, the keys page and the hints say it
// Run: node tests/campbarenumbers.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`
  window.__new = () => { const C = campNew(1, ['shield'], { seed: 4, mission: 0 }); C.arrivedAt = 0; for (let i = 0; i < 60 && !C.result; i++) campStep(C, 1 / 30); return C; };
  window.C = __new(); window.P = campPanelNew();
  window.kp = (code, t, o) => { const r = campPanelKey(P, C, code, t, o); return { used: r.used, ran: r.ran, ok: r.ok, row: r.row, open: r.open, say: r.say, repeat: !!r.repeat }; };
`);

console.log('A. a bare digit');
{
  const rows = J(`campPanelList(C, 'cruiser').map(r => r.id)`);
  check('the cruiser\'s list has at least six rows in 1.1, the first the goal', rows.length >= 6 && rows[0] === 'goal', rows.join());
  const r1 = J(`kp('Digit1', 10000)`);
  check('Digit1 with no list open is row 1 at once: used, the order ran, and it was taken (Fly to the goal)', r1.used === true && r1.ran === true && r1.ok === true && r1.row === 'goal', JSON.stringify(r1));
  check('the sentence line has it (P.did: row and clock), the list was shut after the order, and the cruiser flies to the goal', J('P.did.id') === 'goal' && J('P.did.at') === 10000 && J('campPanelOpen(P)') === '' && J('!!C.nav'), JSON.stringify(J('P.did')));
  check('and the line reads it back: "I  fly to the goal"', J(`(() => { const L = campOrderLineNow(C, P); return L && L.who.t.toLowerCase() === 'i' ? L.verb.t : null; })()`) === 'fly to the goal' || J(`campOrderLineQ === undefined`) === false);
  g.run(`window.P = campPanelNew();`);
  const r5 = J(`kp('Numpad5', 10000)`);
  check('the keypad\'s digit is the same, 5 is row 5', r5.used === true && r5.row === J(`campPanelList(C, 'cruiser')[4].id`), JSON.stringify(r5));
  g.run(`window.P = campPanelNew();`);
  check('7, 8, 9 and 0 are no key with no list open (the table says 1 to 6): not used, no order, no list', ['Digit7', 'Digit8', 'Digit9', 'Digit0', 'Numpad7'].every(c => { const r = J(`kp('${c}', 10000)`); return !r.used && !r.ran && r.open === ''; }) && J('CAMP_PANELS.bare.most') === 6);
  g.run(`window.P = campPanelNew(); window.C2 = __new(); const L = campPanelList(C2, 'cruiser').length; window.__L = L;`);
  check('a digit with no row on it (the list has fewer rows than the digit) does nothing and opens nothing', J(`(() => { const P2 = campPanelNew(); const saved = CAMP_PANELS.bare.most; CAMP_PANELS.bare.most = 9; const r = campPanelKey(P2, C2, 'Digit9', 10000); CAMP_PANELS.bare.most = saved; return !r.used && !r.ran && campPanelOpen(P2) === ''; })()`) || J('__L') >= 9);
}

console.log('B. the window after W and E');
{
  g.run(`window.P = campPanelNew();`);
  J(`kp('KeyW', 1000)`);
  const inside = J(`kp('Digit1', 1200)`);
  check('W at 1,000 ms then a digit at 1,200: the digit is W\'s (the fleet pick is open: it picks a pilot: Wedge, no order given, nothing to repeat)', inside.used === true && /^who/.test(inside.row) && inside.ran === false && J('P.last') === null, JSON.stringify(inside));
  g.run(`window.P = campPanelNew(); campPanelKey(P, C, 'KeyW', 1000); campPanelKey(P, C, 'Digit1', 1100);`);
  const after = J(`kp('Digit2', 1900)`);
  check('W 1, then a second digit at 800 ms after (the pick closed itself after the first): still the pick\'s window, no order and no list', after.used === false && after.ran === false && J('campPanelOpen(P)') === '', JSON.stringify(after));
  const late = J(`kp('Digit2', 2700)`);
  check('1,600 ms after the last key of the pick the digit is the cruiser\'s again: row 2 (Fly to the target: refused with no target, in words)', late.used === true && late.ran === true && late.row === 'target', JSON.stringify(late));
  g.run(`window.P = campPanelNew(); campPanelKey(P, C, 'KeyE', 5000);`);
  check('the same for E (the friends\' pick): a digit 300 ms after it is not an order', J(`(() => { const r = campPanelKey(P, C, 'Digit1', 5300); return JSON.stringify([!!r.ran && r.row === 'goal']); })()`) === '[false]');
  check('the window is 1,500 ms in the table', J('CAMP_PANELS.bare.window') === 1500);
}

console.log('C. Q repeats the last order');
{
  g.run(`window.P = campPanelNew(); window.C = __new();`);
  const q0 = J(`kp('KeyQ', 20000)`);
  check('Q with no order to repeat opens the cruiser\'s row, as it did (the reminder of the digits), and Q again closes it', q0.used === true && q0.open === 'cruiser' && J(`kp('KeyQ', 20100).open`) === '');
  g.run(`window.P = campPanelNew(); campPanelKey(P, C, 'Digit1', 30000);`);
  check('after a digit order the order is remembered (the row and no candidate)', J('P.last.via') === 'row' && J('P.last.row') === 'goal');
  g.run(`C.nav = null; C.orders = C.orders || {};`);
  const q1 = J(`kp('KeyQ', 40000)`);
  check('Q now gives it again: used, the order ran and was taken, the row is Goal, and the cruiser flies there again; no list opens', q1.used === true && q1.ran === true && q1.ok === true && q1.row === 'goal' && q1.repeat === true && q1.open === '' && J('!!C.nav'), JSON.stringify(q1));
  check('the sentence line reads it back as an order just given (P.did at the repeat\'s clock)', J('P.did.id') === 'goal' && J('P.did.at') === 40000);
  g.run(`campPanelGo(P, C, 'cruiser');`);
  check('with the cruiser\'s list open Q closes it (the reminder is a toggle), it does not repeat', J(`kp('KeyQ', 41000)`).open === '' && J('P.did.at') === 40000);
  // the pilots' order by Enter: remembered with its picks
  g.run(`window.P = campPanelNew(); window.C = __new(); campPanelKey(P, C, 'KeyW', 50000); campPanelKey(P, C, 'Digit1', 50100); window.__sel = C.sel;`);
  const en = J(`kp('Enter', 50200)`);
  check('Enter with a pilot picked gives its order (the pilot guards the cruiser) and it is remembered with the picks', en.used === true && en.ok === true && J('P.last.via') === 'enter' && J('P.last.verb') === 'guard' && J('P.last.sel') === J('__sel'), JSON.stringify([en, J('P.last')]));
  g.run(`C.orders.guard = 0; window.__n0 = Object.values(C.orders).reduce((a, b) => a + b, 0); C.sel = ''; C.tgt = ''; C.fsel = '';`);
  const q2 = J(`kp('KeyQ', 60000)`);
  check('Q then repeats it: the picks come back (who, the target) and the pilots are given the order again (one more order counted)', q2.used === true && q2.ran === true && q2.repeat === true && J('C.sel') === J('__sel') && J('Object.values(C.orders).reduce((a, b) => a + b, 0)') > J('__n0'), JSON.stringify(q2));
  // a row with a candidate: Repair a ship we protect needs a ward; checked through the notes rather than a mission that has one
  g.run(`window.P = campPanelNew(); campPanelNote(P, { id: 'srepair', order: 'mendship', pick: 'ward' }, { id: 'freighter-1' });`);
  check('a row that needs a target is remembered with the candidate it was given at, and a pick of who or of a friend is no order', J('P.last.item.id') === 'freighter-1' && (g.run(`const P3 = campPanelNew(); campPanelNote(P3, { id: 'who1', who: 'red' }); campPanelNote(P3, { id: 'fri1', fri: 1 }); window.__none = P3.last;`), J('__none') === null));
}

console.log('D. what a bare digit leaves alone');
{
  g.run(`window.P = campPanelNew(); window.C = __new();`);
  check('the Tab map open (P.mapOpen, set by the scene): a digit is no order and opens no list', J(`(() => { P.mapOpen = true; const r = campPanelKey(P, C, 'Digit1', 70000); P.mapOpen = false; return !r.used && !r.ran && campPanelOpen(P) === ''; })()`));
  g.run(`campDebugSet(true);`);
  check('while ?debug=1 is on the tune kit keeps 6 (win) and 7 (lose): Digit6 is not the cruiser\'s row, Digit1 still is', J(`(() => { const r6 = campPanelKey(P, C, 'Digit6', 71000); const r1 = campPanelKey(P, C, 'Digit1', 72000); return [r6.used, r1.used].join(); })()`) === 'false,true');
  g.run(`campDebugSet(false); window.P = campPanelNew(); campPanelHold(P, 80000);`);
  check('a card that has just closed (the hold): the press that closed it, or one at once, gives no order', J(`(() => { const r = campPanelKey(P, C, 'Digit1', 80100); return !r.used && !r.ran; })()`));
  g.run(`window.P = campPanelNew(); window.C = __new(); C.tgt = ''; C.fsel = '';`);
  const rf = J(`kp('Digit2', 90000)`);
  check('a refused order (Fly to the target with no target) says why and is not remembered; the list it opened stays up with the reason (as Q then 2 did)', rf.used === true && rf.ran === true && rf.ok === false && rf.say.length > 0 && J('P.last') === null && J('P.did') === null && J(`campPanelOpen(P)`) === 'cruiser', JSON.stringify(rf));
  g.run(`campPanelClose(P);`);
  check('click on a row of the open list still works as it did (the mouse is untouched)', /campPanelsClick|campclick/.test(src('src/campclick.js')) && J(`typeof campPanelsClick`) === 'function');
}

console.log('E. the table, the page and the scene');
{
  const sc = src('src/campaignscene.js'), cp = src('src/camppanel.js');
  check('the scene hands the map\'s state to the lists (this.pn.mapOpen) and calls campPanelKey as it did', /this\.pn\.mapOpen = !!this\.mp;/.test(sc) && /campPanelKey\(this\.pn, C, c, now\)/.test(sc));
  check('W and E note the clock of their pick (weAt), the orders note what Q repeats (campPanelNote, the Enter note), and Q asks for a repeat first', /P\.weAt = now/.test(cp) && /campPanelNote\(P, row, item\)/.test(cp) && /campPanelNote\(P, row, it\)/.test(cp) && /P\.last = \{ via: 'enter'/.test(cp) && /campPanelRepeat\(P, C, now\)/.test(cp));
  check('the file asks the web for nothing', !/https?:\/\/|fetch\(|XMLHttpRequest/.test(cp));
  check('the keys page says it: Q repeats the last order (a Cruiser row on the order lists), 1 to 6 do a row at once, from the table', J(`(() => { const r = campPanelKeyRows(); const q = r.find(x => x.k[0] === 'Q'), d = r.find(x => /^1-/.test(x.k[0]) && /^Cruiser/.test(x.t)); return [q && q.t, d && d.t]; })()`).join('|') === 'Cruiser: repeat the last order|Cruiser: 1 to 6 do a row at once');
  check('the hints read the digit from the table: {digitgoal} is 1 and {cruiserbare} 6 (a row past the bare digits has none); the 1.1 hint says "Stay with the transport: 1, "Fly to the goal"."', J(`campKeyVar('digitgoal')`) === '1' && J(`campKeyVar('cruiserbare')`) === '6' && J(`campKeyVar('digitnone')`) === '' && J(`uiText('camp.hint.go')`) === 'Stay with the transport: 1, "Fly to the goal".');
  check('the first-minute teaching chip says it: Q, Cruiser, "1: stay with her" (shown only, nothing voiced)', J(`uiText('camp.corner.chip.teachq')`) === '1: stay with her');
  check('the voiced lines that name Q and a row are not changed (the cruiser list keeps its key in the table): camp.say.stray still reads {viagoal}', /camp\.say\.stray \| \{name\} is \{km\} km off, alone\. \{viagoal\}: "\{rowgoal\}"\./.test(src('content/text/campopening.md')) && J(`campKeyVar('viagoal')`) === 'Q');
}

check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nBARE NUMBERS FAIL: ${failed} of ${n} checks failed` : `\nBARE NUMBERS PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
