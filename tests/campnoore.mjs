// smoke: a mission whose ore goal can no longer be met is lost, with words (mission 1.2: sell the ore early and it stayed on "Mine ore: 280 of 450" for ever)
// Bug day, card space-game-bugday-lose-retry-stuck (1 Dec 2026, 7-GEN). Mission 1.2 has 800 ore in its rocks and two ore goals: the store must hold 450 at some time (the `ore` goal) and 160 ore must be SOLD at the Works
// (`cashin`). A dock sells everything aboard at once, so a player who sold twice before the store was full had the ore of the field gone and the goal out of reach: no win, no lose, no word, and a
// Retry only for a player who thought to pause. A mission whose haulers are too few is lost the same way (campMissions_tick); the ore goals now are too, once nothing is left to mine, nothing lies about,
// no alien is alive or still to come (their wrecks leave ore) and the store and the field together cannot reach the goal.
//   A. the dead end: ore sold early, the rocks mined out: lost, why 'noore', and the card's words are plain (cause, how long, a tip), no raw key
//   B. not yet: ore still in the rocks or lying about that is enough; an alien alive, or a wave still to come; the goal already met
//   C. the cash-in goal alone: met ore goal, nothing left to sell
//   D. the other missions have no ore goal and are not touched
// Run: node tests/campnoore.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.ore.reserve = 0;'); // THE SALE AS THIS SUITE PINS IT: a dock sells the whole store. Since 17 Dec 2026 the last 100 ore (CAMP.ore.reserve) stay aboard for the shield and are not sold; that is switched off here and tested in tests/orelife.mjs
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
// mission 1.2 with its waves past and no alien about, then `state` (code) and two ticks
const run = state => J(`(() => { const C = campNew(1, [], { seed: 7, mission: 1, ore: 0 }); /* (an empty store at the start, as when this was pinned: a goal of ore counts what the mission brings aboard, not the 300 the cruiser starts with since 17 Dec 2026) */ C.waves.forEach(w => { w.started = true; }); C.ships = C.ships.filter(s => s.team !== 'alien'); const rocks = (n, ore) => { C.rocks = C.rocks.slice(0, n); C.rocks.forEach(r => { r.ore = ore; }); }; ${state}; window.__C = C; campStep(C, 1 / 15); return { result: C.result, why: C.why }; })()`);
const mk = state => run(state);

console.log('A. the dead end');
let r = mk('rocks(0, 20); C.pickups = []; C.ore = 280; C.oreBest = 280; C.sold = 520;');
check('520 ore sold, 280 aboard, the rocks mined out: the 450 goal cannot be met, the mission is lost (noore)', r.result === 'lost' && r.why === 'noore', JSON.stringify(r));
const lines = J(`campLoseLines(__C, 'noore')`);
check('the lose card has a cause, how long it lasted and a tip, in plain words (no raw key, no unfilled word)', lines.length === 3 && lines.every(l => l && !/^camp\.|\{[a-z]+\}/.test(l)), JSON.stringify(lines));
check('the cause says the ore is gone and the tip says what to do differently (sell after the store is full)', /ore/i.test(lines[0]) && /sell/i.test(lines[2]), JSON.stringify(lines));

console.log('B. not yet');
r = mk('rocks(20, 20); C.pickups = []; C.ore = 100; C.oreBest = 100; C.sold = 0;');
check('100 aboard and 400 in the rocks: 500 can still be had, the mission goes on', r.result === null, JSON.stringify(r));
r = mk('rocks(15, 20); C.pickups = []; C.ore = 100; C.oreBest = 100;');
check('100 aboard and 300 in the rocks: 400 of 450, lost', r.result === 'lost' && r.why === 'noore', JSON.stringify(r));
r = mk('rocks(0, 20); C.pickups = [{ id: "chunk-x", kind: "chunk", x: 0, y: 0, ore: 400, born: 0 }]; C.ore = 100; C.oreBest = 100;');
check('ore lying about counts: 100 aboard and 400 in a chunk is enough', r.result === null, JSON.stringify(r));
r = mk('rocks(0, 20); C.pickups = []; C.ore = 100; C.oreBest = 100; campSpawn(C, "raider", C.carrier.x + 900, C.carrier.y);');
check('an alien alive may still leave a wreck of ore: the mission goes on', r.result === null, JSON.stringify(r));
r = mk('rocks(0, 20); C.pickups = []; C.ore = 100; C.oreBest = 100; C.waves[C.waves.length - 1].started = false;');
check('a wave still to come brings aliens and their wrecks: the mission goes on', r.result === null, JSON.stringify(r));
r = mk('rocks(0, 20); C.pickups = []; C.ore = 0; C.oreBest = 450; C.sold = 200;');
check('the ore goal met (the store held 450 once) and the cash-in met: nothing is out of reach, and the mission is won, not lost', r.result === 'won', JSON.stringify(r));

console.log('C. the cash-in goal alone');
r = mk('rocks(0, 20); C.pickups = []; C.ore = 0; C.oreBest = 450; C.sold = 0;');
check('450 held once and sold nothing, nothing aboard, nothing left to mine: 160 can never be sold, lost', r.result === 'lost' && r.why === 'noore', JSON.stringify(r));
r = mk('rocks(8, 20); C.pickups = []; C.ore = 0; C.oreBest = 450; C.sold = 0;');
check('450 held once, sold nothing, 160 still in the rocks: it can be sold, the mission goes on', r.result === null, JSON.stringify(r));
r = mk('rocks(0, 20); C.pickups = []; C.ore = 160; C.oreBest = 450; C.sold = 0;');
check('160 aboard to sell: it can be sold, the mission goes on', r.result === null, JSON.stringify(r));

console.log('D. the other missions');
const other = J(`(() => { const out = []; for (const [level, mi] of [[1, 0], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]]) { const C = campNew(level, [], { seed: 7, mission: mi }); C.waves.forEach(w => { w.started = true; }); C.ships = C.ships.filter(s => s.team !== 'alien'); C.ore = 0; C.pickups = []; C.rocks = []; for (let i = 0; i < 30 * 40; i++) { campStep(C, 1 / 30); if (C.result) break; } out.push(level + '.' + (mi + 1) + ':' + (C.result || '-') + ':' + (C.why || '')); } return out; })()`);
check('no other mission has an ore goal: with no ore at all none of them is lost for it (not lost in 40 s of sim)', other.every(s => !/noore/.test(s)), other.join(' '));
const md = readFileSync(ROOT + '/content/text/ux-lose.md', 'utf8');
check('the two new strings are in content/text (the file the lose words are in) and in the code table', /\| camp\.lose\.noore \|/.test(md) && /\| camp\.lose\.tip\.noore \|/.test(md) && J(`uiText('camp.lose.noore') !== 'camp.lose.noore' && uiText('camp.lose.tip.noore') !== 'camp.lose.tip.noore'`));
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMP NOORE FAIL: ${failed} of ${n}` : `\nCAMP NOORE PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
