// smoke: Mission 1's story when the miner dies (play lane only): Pim says so at once, asks Noor to fly with him and she takes the wing's escort order on him; "Miner's safe" is not said over a dead miner; the lines are data
// Card space-game-miner-dies-pim-noor (7-GEN; Troy, 11 Dec 2026: "when the miner dies the crew should react in character: Pim reports, then asks Noor to join him, Pim leading the pair").
//   A. the scene as data: three lines (Pim, Pim, Noor), the ask gives the order 'pair', it waits for the cue the errand fires, and the old report skips itself when that cue is fired
//   B. on a real battle: the miner is killed while Pim is on his errand: the cue, the scene after it, the order on Noor (escort, target Pim), and 'safe' never said
//   C. the same battle with the miner alive: no cue, no scene, 'safe' is said as before
// Run: node tests/minerdies.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the scene as data');
const SC = J('M1FLOW.scenes'), S = SC.find(s => s.id === 'minerlost'), safe = SC.find(s => s.id === 'safe');
check('the scene is there: Pim reports, Pim asks Noor to join him, Noor answers (three lines)', !!S && S.lines.map(l => l.who).join() === 'Pim,Pim,Noor' && /the miner didn't make it/.test(S.lines[0].text) && /Noor/.test(S.lines[1].text) && /lead/.test(S.lines[1].text), JSON.stringify(S));
check('the ask gives the order "pair" (Noor flies on Pim), and only that line gives an order', S && S.lines[1].do === 'pair' && S.lines.filter(l => l.do).length === 1);
check('it waits for the cue the errand fires when the miner dies, only while Pim is on his errand, and is marked as not recorded yet', S && S.when.cue === 'minerdied' && S.needs === 'pim' && S.noRec === true && !S.gate);
check('the old report skips itself when the miner has died, and still holds the hail', safe && safe.skip === 'minerdied' && safe.gate === 'hail' && safe.needs === 'pim');
check('every line is short (Pim\'s and Noor\'s are under 13 words) and none is in the game\'s text files (a reused key would silence an old line)', (() => { const tx = readFileSync(new URL('../src/contenttables.js', import.meta.url), 'utf8'); return S.lines.every(l => l.text.split(/\s+/).length <= 12 && tx.indexOf(l.text) < 0); })());
check('the wing already has the order the pair needs: escort a named ship, flown beside it in its flight (nothing new in the wing)', J("typeof CAMPWING_ORDER.escort") === 'function' && J("CAMPWING_ORDER.escort({}, {}, { id: 'x' }, 1).type") === 'escort' && J("typeof m1storyPair") === 'function');

console.log('B. the miner is killed while Pim is on his errand');
const run = kill => J(`(() => {
  const C = campNew(1, [], { seed: 1 }), o = { log: [], orders: [] }; C.m1engine = true;
  const fake = secs => { const def = C.m1scene; if (def && !def.done) { def.age = (def.age || 0) + 1 / 30; if (def.age >= secs) def.done = true; } };
  let last = ''; const step = (k, secs) => { for (let i = 0; i < k; i++) { if (!${kill}) { const mn = m1storyMinerOf(C); if (mn) mn.hp = Math.max(mn.hp, 9999); } campStep(C, 1 / 30); fake(secs || 5); const id = C.m1scene ? C.m1scene.id : ''; if (id !== last && C.m1scene && !C.m1scene.done) o.log.push([id, +(C.t / 1000).toFixed(1)]); last = id; } };
  for (let k = 0; k < 120 && !o.log.some(x => x[0] === 'miner'); k++) step(30, 12);   // the road, then the miner's call
  for (let k = 0; k < 40 && !(C.m1.pim && C.m1.pim.st === 'away'); k++) step(30, 12);   // Hale sends Pim
  o.away = !!(C.m1.pim && C.m1.pim.st === 'away'); const pim0 = C.m1.pim && C.by[C.m1.pim.id];
  const miner = m1storyMinerOf(C); o.miner = !!miner;
  if (${kill} && miner) { miner.hp = 0; }
  const noor0 = m1storyUnit(C, 'Noor'); o.noorIsPim = noor0 === pim0;
  for (let k = 0; k < 60 && !(o.log.some(x => x[0] === 'minerlost')); k++) { step(15, 12); if (!${kill} && k > 6) break; }
  o.cue = C.cues.minerdied != null; o.died = !!(C.m1.pim && C.m1.pim.minerDied);
  step(30 * 14, 12);   // the scene is said (the fake engine ends it), its order is given when it is over
  const noor = m1storyUnit(C, 'Noor'); o.order = noor && noor.order ? { type: noor.order.type, target: noor.order.target } : null; o.pimId = C.m1.pim && C.m1.pim.id; o.pair = C.cues.pimpair != null;
  for (let k = 0; k < 400 && !o.log.some(x => x[0] === 'safe') && !C.result && C.m1.hail !== 'fight'; k++) step(30, 12);
  o.ids = o.log.map(x => x[0]).join(); o.hail = C.m1.hail; return o; })()`);
const D = run(true);
check('Pim is on his errand and the miner is there to be lost', D.away && D.miner, JSON.stringify([D.away, D.miner]));
check('the errand notices the death and fires the cue, once', D.cue && D.died, JSON.stringify([D.cue, D.died]));
check('the scene is said after it', /(^|,)minerlost(,|$)/.test(D.ids), D.ids);
check('and Noor then flies on Pim: the wing\'s escort order, with Pim\'s ship as the target', D.pair && D.order && D.order.type === 'escort' && D.order.target === D.pimId && !D.noorIsPim, JSON.stringify([D.order, D.pimId, D.noorIsPim]));
check('"Miner\'s safe" is never said over a dead miner (the scene \'safe\' is skipped), and the hail still comes', !/(^|,)safe(,|$)/.test(D.ids) && /hail|scene|charge|fight|quiet/.test(D.hail), JSON.stringify([D.ids, D.hail]));

console.log('C. the miner lives');
const L = run(false);
check('no cue, no scene, no order on Noor (the miner is kept alive by hand: left alone he is often lost to the pirates, and then the scene is said, as in B)', !L.cue && !/(^|,)minerlost(,|$)/.test(L.ids) && !(L.order && L.order.type === 'escort' && L.order.target === L.pimId) && !L.pair, JSON.stringify([L.cue, L.ids, L.order]));

console.log(failed ? `\nMINER DIES FAIL (${failed} of ${n})` : `\nMINER DIES PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
