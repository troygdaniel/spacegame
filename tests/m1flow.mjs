// smoke: Mission 1's new story, the radio scenes of the road (play lane only, src/m1flow.js): the launch, the road, the miner's call and the ambush are scenes of lines as data, spoken one at a time over the flight when they come due, with the old one-line events they replace kept quiet
// Card space-game-night-8dec (7-GEN, 8 Dec 2026). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound and nothing is generated; the scene engine's own half is tests/m1hail.mjs.
// Run: node tests/m1flow.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the scenes are data');
const SC = J('M1FLOW.scenes');
check('the radio scenes are the launch, the road, the miner, the ambush, the report of Pim, Pim\'s word when the miner dies and the three of the fight, in order', SC.map(s => s.id).join() === 'launch,road,miner,ambush,safe,minerlost,fight1,unmanned,fight2,fight3', SC.map(s => s.id).join());
check('every line has a speaker and words, and a gap (when it has one) is a number of seconds; the speakers are the cast of the script', SC.every(s => s.lines.length >= 1 && s.lines.every(l => typeof l.who === 'string' && typeof l.text === 'string' && l.text.length > 3 && (l.gap == null || typeof l.gap === 'number'))) && SC.every(s => s.lines.every(l => ['Arjun', 'Hale', 'Noor', 'Pim', 'Vance', 'Blake', 'Miner', 'Mercs', 'President'].indexOf(l.who) >= 0)));
const voices = new URL('../m1voices/index.js', import.meta.url).pathname;
check('every line has a recording in the index when the folder is there (it is untracked: absent on a clean checkout, and then the lines are read)', !existsSync(voices) || (() => { const A = JSON.parse(readFileSync(voices, 'utf8').slice('window.M1AUDIO='.length).replace(/;\s*$/, '')); return SC.filter(s => !s.noRec).every(s => s.lines.every(l => A[l.who + '|' + l.text])); })()); // (a scene with noRec is newer than the recordings: text only until Troy records it)
console.log('  note no recording yet (text only): ' + JSON.stringify(SC.filter(s => s.noRec).flatMap(s => s.lines.map(l => l.who + ': ' + l.text))));
const cold = SC.filter(s => s.cold).flatMap(s => s.cold.map(l => l.who + ': ' + l.text));
console.log('  note the cooler lines have no recording yet (text only): ' + JSON.stringify(cold));
check('no line of the scenes is in the game\'s own text files (the words are the scenes\' own; a reused key would silence an old line)', (() => { const tx = readFileSync(new URL('../src/contenttables.js', import.meta.url), 'utf8'); return SC.every(s => s.lines.every(l => tx.indexOf(l.text) < 0)); })());

console.log('B. the flow on a real battle');
const B = J(`(() => {
  const C = campNew(1, [], { seed: 1 }), o = {}; C.m1engine = true; const fakeEngine = (secs) => { const def = C.m1scene; if (def && !def.done) { def.age = (def.age || 0) + 1 / 30; if (def.age >= secs) def.done = true; } };
  const log = []; let lastId = ''; const step = (n, secs) => { for (let i = 0; i < n; i++) { campStep(C, 1 / 30); fakeEngine(secs || 5); const id = C.m1scene ? C.m1scene.id : ''; if (id !== lastId && C.m1scene && !C.m1scene.done) log.push([id, +(C.t / 1000).toFixed(1)]); lastId = id; } };
  o.first = !!C.m1 && C.m1.hail; step(30 * 2, 5); o.at2 = C.m1scene ? C.m1scene.id : '';   // (nothing before 3 s)
  step(30 * 2, 5); o.at4 = C.m1scene ? C.m1scene.id : ''; o.lines = C.m1scene ? C.m1scene.lines.length : 0;
  step(30 * 30, 5); o.road = log.filter(x => x[0] === 'road')[0];
  o.launchDone = !!C.m1.flow.endAt.launch;
  const before = log.length; o.waveBefore = C.waves[0].started; for (let k = 0; k < 60 && !log.some(x => x[0] === 'miner'); k++) step(30, 12); o.waveAtMiner = C.waves[0].started && C.cues.m1distress != null; o.miner = log.filter(x => x[0] === 'miner')[0]; o.sayDistress = C.events.some(e => e.type === 'say' && e.key === 'camp.say.distress');
  o.sayOther = (() => { C.events.length = 0; campSay(C, 'camp.say.transport', { name: 'x' }); return C.events.length; })(); o.sayPatrol = (() => { C.events.length = 0; campSay(C, 'camp.say.patrolleave'); campSay(C, 'camp.say.distress'); campSay(C, 'camp.say.rimambush'); return C.events.length; })();
  o.order = log.map(x => x[0]).join();
  return o; })()`);
check('nothing is spoken before three seconds; the launch scene (three lines) is on stage after them', B.at2 === '' && B.at4 === 'launch' && B.lines === 3, JSON.stringify([B.at2, B.at4, B.lines]));
check('the road scene follows the launch by about twelve seconds (after it has ended, not on the clock alone)', B.launchDone && B.road && B.road[1] > 3 + 5 + 11 && B.road[1] < 3 + 5 + 16, JSON.stringify(B.road));
check('the miner\'s call is spoken after the road scene (about six seconds after the road scene is over: not by the road), its wave starts on the scene\'s first line, and the old one-line events it replaces (the patrol turning back, the distress, the ambush, and "under way") are not said', B.miner && B.waveAtMiner && B.miner[1] > B.road[1] + 10 && B.sayPatrol === 0 && B.sayOther === 0 && !B.sayDistress, JSON.stringify([B.miner, B.waveBefore, B.waveAtMiner, B.sayPatrol, B.sayOther, B.sayDistress]));
check('the scenes came in order, one at a time', B.order === 'launch,road,miner', B.order);

const C2 = J(`(() => {
  campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = {}; campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); C.m1engine = true; o.t0 = Math.round(C.t); o.amb = C.waves[C.m1.amb].started;
  for (let i = 0; i < 30 * 3; i++) { campStep(C, 1 / 30); } o.late = C.m1scene ? C.m1scene.id : '';   // (a game begun late does not speak what is past)
  o.done = Object.keys(C.m1.flow.done).sort().join();
  // the hail begins when its quiet is over, whatever scene is on stage: the radio scene is let go (the engine does that when its def is no longer the battle's)
  const D = campNew(1, [], { seed: 1 }); campQuickApply(D, campQuickBeats().findIndex(b => b.id === 'hail')); D.m1engine = true; D.m1.hail = 'quiet'; D.m1.t = 0; D.m1scene = { id: 'x', lines: [], done: false }; for (let i = 0; i < 30 * 8; i++) campStep(D, 1 / 30); o.takes = D.m1.hail; o.defNow = D.m1scene.id;
  return o; })()`);
check('a game begun late (the quick loop\'s hail beat) speaks none of the scenes that are already past', C2.late !== 'launch' && C2.late !== 'road' && C2.late !== 'miner' && C2.late !== 'ambush' && C2.done.indexOf('ambush') >= 0, JSON.stringify(C2));
check('the hail begins when its quiet is over, whatever radio scene is on stage: it takes the screen (the scene on stage is let go by the engine)', C2.takes === 'scene' && C2.defNow === 'hail', JSON.stringify([C2.takes, C2.defNow]));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
check('the flow file has its own script tag, before the scene engine', /m1flow\.js"><\/script>\s*<script src="src\/m1fx\.js"><\/script>\s*<script src="src\/m1scene\.js">/.test(src('index.html')));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nall checks passed');
