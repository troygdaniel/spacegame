// smoke: Missions 3, 4 and 5 of the new story fly on one engine and each has a 'choice' (and Missions 3 and 4 a 'lane'): in every part and every cinematic of each, both ways, the map's list, the goal, the orders and the panels' numbers answer with no error, the words and the marks are that mission's own, and Mission 3's code gives nothing to the two that carry its word
import { nodeGame } from './nodegame.mjs';
let bad = 0, n = 0; const check = (name, ok, note) => { n++; if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || note === undefined ? '' : '  (' + String(note).slice(0, 900) + ')')); };
const g = nodeGame({ m1story: 'table', storyfix: 'table', slipdock: 'table', store: new Map() });
const P = e => JSON.parse(g.run(`JSON.stringify((() => { ${e} })()) ?? 'null'`));
// WHY (17 Dec 2026): Mission 5 froze at its choice. The map's list asked Mission 3 for its marks in any mission whose part is called 'choice', and Mission 3 looked for its ore ships, which Mission 5 has not. One thrown error stops the
// game's loop for good. tests/mission5fly.mjs part F asks the list and the orders in every part of Mission 5; this suite asks more of the screen's questions, of all three missions, with the cinematics skipped too.
// ask(C, bad, tag): everything a screen asks of a battle that takes no scene: the list of the map (N), a mark found by its name, the goal and its arrow, the goal's words, every order of Q (dry: nothing is done), what each ship is doing, the page HUD's numbers
const ASK = `const ask = (C, bad, tag) => { const T = (name, f) => { try { return f(); } catch (e) { const k = tag + ' ' + name + ': ' + e.message; if (bad.indexOf(k) < 0) bad.push(k); return null; } };
  T('campNavRows', () => campNavRows(C)); T('campNavFind', () => campNavFind(C, 'the objective')); T('campObjectives', () => campObjectives(C));
  T('campNavArrow', () => campNavArrow(C, { x: C.carrier.x - 640, y: C.carrier.y - 360 }, 1280, 720, 1));
  CAMPFLEETQ.modes.forEach(m => T('campFleetQDo ' + m, () => campFleetQDo(C, m, '', true)));
  ['campPageHudShips', 'campPageHudBoost', 'campPageHudSpeed', 'campPageHudEnterNow', 'campPageHudFirst', 'campPageHudGoal', 'campPageHudReloadFrac', 'campPageHudStock', 'campPageHudMother', 'campPageHudFoesAlone', 'campPageHudHint', 'campPageHudFoesScout', 'campPageHudFoes', 'campPageHudTarget', 'campFleetQPick', 'campFleetQBeside'].forEach(k => { if (typeof globalThis[k] === 'function') T(k, () => globalThis[k](C)); });
  C.ships.forEach(u => { if (u.hp > 0) T('campTdispDoing', () => campTdispDoing(C, u)); if (u.team === 'earth') T('campFleetQDoing', () => campFleetQDoing(C, u)); });
  return { words: T('campObjective', () => campObjective(C)), goal: T('campNavGoal', () => campNavGoal(C)) };
};`;
// a flight with nobody at the stick (each of the three ends by itself), the choice made for him when `pick` says so; skip: Enter, that many seconds into every cinematic (0: none)
const fly = (q, mi, pick, skip) => P(`${ASK} location = { search: '${q}', pathname: '/x' }; CAMP.cockpit.fleetq = 1; const C = campNew(1, [], { seed: 1, mission: ${mi} }); campCockpitStartPilot(C);
  const o = { id: C.L.id, bad: [], seen: [], words: [], nogoal: [], marks: null, skips: [], asked: 0 }; let k0 = '', forced = false, act0 = '', actAt = 0;
  for (let i = 0; i < 60 * 1500 && !C.result; i++) {
    campStep(C, 1 / 60); C.events.length = 0; const M = C.m1, k = M.ph + (M.act ? '/' + M.act : '');
    if (M.ph === 'choice' && !forced) { const pick = '${pick}'; if (pick === 'ore') { M.sent = { w: 'ore', hale: null }; forced = true; } else if (pick === 'power') { if (M.station && C.by[M.station]) { C.by[M.station].hp = 0; forced = true; } } else if (pick === 'warn') C.input.turn = m5WarnLeft(M.road) ? -1 : 1; else forced = true; }
    if (M.act !== act0) { act0 = M.act; actAt = C.t; } if (${+skip || 0} && M.act && C.m1cine && C.m1cine.on && C.m1scene && !C.m1scene.done && C.t - actAt > ${+skip || 0} * 1000) { C.m1scene.skipped = true; C.m1scene.done = true; o.skips.push(M.act); }
    if (k !== k0 || i % 90 === 0) { const a = ask(C, o.bad, k); o.asked++; if (k !== k0) o.seen.push(k); if (a.words != null && o.words.indexOf(a.words) < 0) o.words.push(a.words); if (!a.goal && !C.result && o.nogoal.indexOf(k) < 0) o.nogoal.push(k); k0 = k; }
    if (M.ph === 'choice' && !o.marks) o.marks = campNavRows(C).filter(r => /^place:m[345]/.test(r.id)).map(r => r.id).sort();
  }
  o.res = C.result; o.choice = C.m1.choice; o.secs = Math.round(C.t / 1000); o.stayed = typeof slipdockStayed === 'function' && !!slipdockStayed(C); location = { search: '', pathname: '/x' }; campMissions(1); return o;`);
// the words a mission may show in the goal panel: its own table's (a number in place of {n}, a side in place of {a} and {b})
const TABLES = P(`return { poornoor: Object.values(M3STORY.words), hiddenmoon: Object.values(M4STORY.words), thedoor: Object.values(M5STORY.words) };`);
const pattern = t => new RegExp('^' + String(t).split(/\{[a-z]\}/).map(x => x.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')).join('[A-Za-z0-9%]+') + '$');
const isOwn = (id, w) => TABLES[id].some(t => pattern(t).test(w));
const MARKS = { poornoor: ['place:m3her', 'place:m3ore'], hiddenmoon: ['place:m4power', 'place:m4run'], thedoor: ['place:m5relay', 'place:m5road'] };
const PARTS = { poornoor: ['ring1', 'hide', 'ring2', 'station', 'lane', 'plan', 'trap', 'choice', 'exit', 'over'], hiddenmoon: ['drift', 'moon', 'lane', 'docks', 'berth', 'choice', 'past', 'over'], thedoor: ['dark', 'bend', 'gate', 'edge', 'under', 'run', 'clear', 'choice', 'over'] };
const FLIGHTS = [
  ['Mission 3, he saves her', '?preview=1&mission3=1', 2, '', 'save'], ['Mission 3, he follows the ore', '?preview=1&mission3=1', 2, 'ore', 'ore'],
  ['Mission 4, they run the guns', '?preview=1&mission4=saved', 3, '', 'guns'], ['Mission 4, he hits the power (she was taken)', '?preview=1&mission4=ore', 3, 'power', 'power'],
  ['Mission 5, they race home', '?preview=1&mission5=1', 3, '', 'race'], ['Mission 5, they stop to warn', '?preview=1&mission5=1', 3, 'warn', 'warn']
];
console.log('A. every part of each mission, both ways: nothing throws, always a goal, its own words and its own two marks');
for (const [name, q, mi, pick, want] of FLIGHTS) {
  const o = fly(q, mi, pick, 0), acts = o.seen.filter(k => k.includes('/')).length, strange = o.words.filter(w => !isOwn(o.id, w));
  console.log(`  ${name}: ${o.res} in ${Math.floor(o.secs / 60)} min ${o.secs % 60} s, ${o.seen.length} parts and cinematics, asked ${o.asked} times`);
  check(`${name}: flown to its end by itself, the way chosen, every part and ${acts} cinematics seen, and no question of the screen throws in any of them`, o.res === 'won' && o.choice === want && PARTS[o.id].every(p => o.seen.includes(p)) && acts >= 3 && o.bad.length === 0, JSON.stringify([o.res, o.choice, o.seen, o.bad]));
  check(`${name}: there is always a goal, the goal panel's words are this mission's own in every part, and the marks of its choice are its own two`, o.nogoal.length === 0 && strange.length === 0 && o.words.length >= 8 && JSON.stringify(o.marks) === JSON.stringify(MARKS[o.id]), JSON.stringify([o.nogoal, strange, o.marks]));
}
console.log('B. Enter half a second into every cinematic of Missions 3 and 4 (Mission 5 has this in tests/mission5fly.mjs): still an end, and still nothing thrown');
for (const [name, q, mi, pick, want] of FLIGHTS.slice(0, 4)) {
  const o = fly(q, mi, pick, 0.5);
  check(`${name}, every cinematic skipped: it ends, won, the same way, the three aboard for the slip, nothing thrown`, o.res === 'won' && o.choice === want && o.skips.length >= 3 && o.stayed && o.bad.length === 0 && o.nogoal.length === 0, JSON.stringify([o.res, o.choice, o.skips, o.stayed, o.bad, o.nogoal]));
}
console.log('C. Mission 3\'s own answers are for Mission 3 only');
// a battle of each mission put at its choice (and Mission 4's at its lane): what Mission 3's functions answer for it
const G = P(`const r = {}; const to = (C, ph) => { for (let i = 0; i < 60 * 600 && C.m1.ph !== ph && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } return C.m1.ph === ph; }, make = (q, mi) => { location = { search: q, pathname: '/x' }; const C = campNew(1, [], { seed: 1, mission: mi }); campCockpitStartPilot(C); return C; };
  const T = f => { try { const v = f(); return v == null ? null : Array.isArray(v) ? v.length : typeof v === 'object' ? (v.id || 'object') : v; } catch (e) { return 'THREW ' + e.message; } };
  const all = C => [T(() => m3storyGoal(C)), T(() => m3storyWords(C)), T(() => m3storyRows(C)), T(() => m3storyAt(C, 'place:m3ore')), T(() => m3storyAt(C, 'place:m3her'))];
  const C3 = make('?preview=1&mission3=1', 2); r.at3 = to(C3, 'choice'); for (let i = 0; i < 120; i++) campStep(C3, 1 / 60); r.m3 = all(C3); r.m3word = C3.m1.m3;
  const C4 = make('?preview=1&mission4=1', 3); r.at4 = [to(C4, 'lane')]; r.m4lane = all(C4); r.at4.push(to(C4, 'choice')); for (let i = 0; i < 120; i++) campStep(C4, 1 / 60); r.m4 = all(C4); r.m4word = [C4.m1.m3, C4.L.m3];
  const C5 = make('?preview=1&mission5=1', 3); r.at5 = to(C5, 'choice'); r.m5 = all(C5); r.m5word = [C5.m1.m3, C5.L.m3];
  const P0 = () => ({ level: 1, mission: 9, levelDone: 1, results: {} }), a = P0(), b = P0(), c = P0(); r.stays = [m3storyStays(a, C4), a.mission, m3storyStays(b, C5), b.mission];
  location = { search: '?preview=1&mission4=0', pathname: '/x' }; campMissions(1); const D = campNew(1, [], { seed: 1, mission: 2 }); r.stays3 = [m3storyStays(c, D), c.mission, c.levelDone];
  const w = k => walkNew('won', { level: 1, mission: 3, camp: k, noLanding: true }).steps.join(); location = { search: '?preview=1&mission4=1', pathname: '/x' }; campMissions(1); r.walk4 = w(C4); location = { search: '?preview=1&mission5=1', pathname: '/x' }; campMissions(1); r.walk5 = w(C5);
  location = { search: '?preview=1&mission3=1&mission4=1', pathname: '/x' }; campMissions(1); let went = 0; const wg = walkGo; walkGo = () => { went++; }; r.won3 = [m3storyWon({ camp: C4, P: {} }), went]; walkGo = wg;
  location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('Mission 3 at its choice has its goal, its words, its two marks and its places (the guards did not take them from it)', G.at3 && G.m3word === true && typeof G.m3[0] === 'string' && /^place:m3(her|ore)$/.test(G.m3[0]) && /^Fly to her/.test(G.m3[1]) && G.m3[2] === 2 && G.m3[3] === 'object' && G.m3[4] === 'object', JSON.stringify(G.m3));
check('Mission 4 at its choice and in its lane, and Mission 5 at its choice, get nothing from Mission 3: no goal, no words, no marks, no place, and no error (Mission 5 has no ore ships: the goal threw there)', G.at4.join() === 'true,true' && G.at5 && [G.m4, G.m4lane, G.m5].every(a => a[0] === null && a[1] === '' && a[2] === 0 && a[3] === null && a[4] === null) && G.m4word.join() === 'm4,m4' && G.m5word.join() === 'm5,m5', JSON.stringify([G.m4, G.m4lane, G.m5, G.m4word, G.m5word]));
check('a try-out of Mission 4 or 5 won does not put the save on Mission 3 (they carry its word), its walk is its own, and Mission 3\'s try-out does not take its win; Mission 3 won on the play link with nothing joined after it stays as it did', G.stays.join() === 'false,9,false,9' && G.stays3.join() === 'true,2,0' && G.walk4 === 'corridor,m4end' && G.walk5 === 'm5end' && G.won3.join() === 'false,0', JSON.stringify([G.stays, G.walk4, G.walk5, G.won3, G.stays3]));
check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 3).join(' | '));
console.log(`STORYLISTS ${bad ? 'FAIL' : 'OK'} (${bad ? bad + ' of ' : ''}${n})`); process.exit(bad ? 1 : 0);
