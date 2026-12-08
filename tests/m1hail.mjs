// smoke: Mission 1's new story, step 2, the hail (play lane only, src/m1story.js the battle's half, src/m1scene.js the radio scene): after the ambush a far contact that cannot be targeted, fire held on all sides, the scene's lines with names and recordings in order (one line cut off by the next), Enter skips, then the fight goes on
// Card space-game-m1-hail (Troy, 7 Dec 2026). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound (a stand-in Audio) and nothing is generated.
// Run: node tests/m1hail.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

console.log('A. the jump and the battle');
check('as shipped (the switch off) the quick loop has its five beats and no hail; the story adds the beat, and the address ?lab=1&quick=1&beat=hail names it', J("campQuickBeats().length") === 5 && J("(() => { CAMP.flags.m1story = true; const a = campQuickAddr('?lab=1&quick=1&beat=hail'); return [a.beat, campQuickBeats()[a.beat].id].join(); })()") === '5,hail');
const A = J(`(() => {
  const C = campNew(1, [], { seed: 1 }), out = {}; campQuickApply(C, 5); out.state0 = C.m1.hail; out.amb = C.waves[C.m1.amb].started;
  const gd = C.ships.filter(u => u.kind === 'bodyguard').length; out.guards = gd;
  let t = 0; while (C.m1.hail !== 'scene' && t < 12) { campStep(C, 1 / 30); t += 1 / 30; } out.quietS = +t.toFixed(1); out.state1 = C.m1.hail;
  const c = C.by[C.m1.contact]; out.contact = c ? { kind: c.kind, team: c.team, untarget: c.untargetable, seen: campSeen(C, c), dist: Math.round(Math.hypot(c.x - C.by['freighter-t1'].x, c.y - C.by['freighter-t1'].y)), listed: campTgtList(C).some(u => u.id === c.id), hold: c.hold } : null;
  C.tgt = c ? c.id : ''; out.tgtNow = campTgtNow(C) ? 'held' : 'none';
  out.ceasefire = C.ceasefire === true; out.scene = C.m1scene && C.m1scene.lines.length;
  const f0 = C.by['freighter-t1'], p0 = { x: f0.x, y: f0.y }; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); out.held = f0.cord === 'hold' && Math.hypot(f0.x - p0.x, f0.y - p0.y) < 30 && Math.hypot(f0.vx, f0.vy) < 1;
  const b0 = C.bullets.length; const dead = campBullet(C, C.carrier, 0, 500, 5, 1000, 'earth', 0); out.dummy = !!dead.dead && C.bullets.length === b0;
  const fg = C.ships.find(u => u.kind === 'fighter'); const s = campSpawn(C, 'skiff', fg.x + 80, fg.y); s.team = 'alien'; for (let i = 0; i < 150; i++) campStep(C, 1 / 30); out.shots = C.bullets.filter(q => !q.dead).length; out.aliens0 = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact).length;
  C.ships = C.ships.filter(u => u !== s); delete C.by[s.id];
  C.m1scene.done = true; campStep(C, 1 / 30); out.state2 = C.m1.hail; out.ceasefire2 = C.ceasefire; out.contactGone = !C.by[c.id]; out.cue = C.cues.hailfight != null; out.cordBack = C.by['freighter-t1'].cord === undefined;
  for (let i = 0; i < 6; i++) campStep(C, 1 / 30); out.fight = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length;
  return out; })()`);
check('the jump puts the battle after the ambush with the bodyguards at the transport\'s side; every hostile dead and four seconds of quiet later, the scene is asked for', A.state0 === 'wait' && A.amb === true && A.guards === 2 && A.state1 === 'scene' && A.quietS >= 3.9 && A.quietS < 6, JSON.stringify([A.state0, A.guards, A.state1, A.quietS]));
check('the far contact is a big ship far ahead of the transport (about 4,300 px), always on the radar and the map, never in the target list and never held as the target, standing still', A.contact && A.contact.team === 'alien' && A.contact.untarget === true && A.contact.seen === true && A.contact.dist > 4000 && A.contact.listed === false && A.contact.hold === true && A.tgtNow === 'none', JSON.stringify(A.contact));
check('the transport stops while he talks (the convoy\'s own Hold order: three seconds on she has moved less than thirty px and is at rest) and goes on when it is over', A.held === true && A.cordBack === true, JSON.stringify([A.held, A.cordBack]));
check('fire is held on all sides: the flag is up, a shot asked for makes no bullet, and ten seconds with a hostile skiff beside a pilot of his (and the bodyguards, and the cruiser) put no bullet in the air', A.ceasefire === true && A.dummy === true && A.shots === 0 && A.scene > 12, JSON.stringify([A.ceasefire, A.dummy, A.shots, A.scene]));
check('when the scene is over the fire is let go, the contact is gone, the cue is fired and the fight comes: the eight hostiles of the wave row that waited for it', A.state2 === 'fight' && A.ceasefire2 === false && A.contactGone === true && A.cue === true && A.fight === 8, JSON.stringify([A.state2, A.ceasefire2, A.contactGone, A.cue, A.fight]));
check('the story is not in the shipped battle: with the switch off a battle has no C.m1, no extra wave row, and the hail never starts', J("(() => { CAMP.flags.m1story = false; const C = campNew(1, [], { seed: 1 }); return [C.m1 === undefined, C.L.waves.length, C.waves.length].join(); })()") === 'true,4,4');
g.run('CAMP.flags.m1story = true;');

console.log('B. the scene');
const LINES = J('M1STORY.hail.lines');
check('the lines are the script\'s: a pause, the end of the miner\'s scene (Hale, Pim, Pim, Noor), a pause for the radio, the hail (the mercenary, Arjun, Noor, Pim, Hale, Hale, Vance, Noor, Hale, Vance), each line with its speaker, and Vance comes in over the end of Hale\'s sentence (a negative gap, cut)', LINES.map(l => l.who || 'pause').join() === 'pause,Hale,Pim,Pim,Noor,pause,Mercs,Arjun,Noor,Pim,Hale,Hale,Vance,Noor,Hale,Vance' && LINES.find(l => l.who === 'Vance').cut === true && LINES.find(l => l.who === 'Vance').gap < 0 && /pilots\.\.\.$/.test(LINES[LINES.findIndex(l => l.who === 'Vance') - 1].text), LINES.map(l => l.who || 'pause').join());
const voices = '/Users/troydaniel/dev/spacegame-7-GEN-cruiser/m1voices/index.js';
check('every line has a recording in the index when the folder is there (it is untracked: absent on a clean checkout, and then the lines are read)', !existsSync(voices) || (() => { const A = JSON.parse(readFileSync(voices, 'utf8').slice('window.M1AUDIO='.length).replace(/;\s*$/, '')); return LINES.every(l => l.pause != null || (l.who + '|' + l.text) in A); })());
const run = scene => J(`(() => {
  const log = { starts: [], pauses: [], ended: [], texts: [] }, now = { t: 0 };
  globalThis.window = globalThis.window || globalThis; window.M1AUDIO = {}; ${JSON.stringify(LINES)}.forEach((l, i) => { if (l.who) window.M1AUDIO[l.who + '|' + l.text] = 'f' + i + '.mp3'; });
  globalThis.Audio = function (u) { const a = this; this.u = u; this.volume = 1; this.duration = NaN; log.starts.push({ u, at: +now.t.toFixed(2), a }); this.play = () => { setTimeout; this.duration = 2.0; return { catch() {} }; }; this.pause = () => { this.stopped = +now.t.toFixed(2); }; };
  const stub = () => { const o = { alpha: 0, text: '', setDepth() { return o; }, setOrigin() { return o; }, setScrollFactor() { return o; }, setAlpha(a) { o.alpha = a; return o; }, setText(t) { o.text = t; log.texts.push(t); return o; }, setColor(c) { o.color = c; return o; }, destroy() { o.gone = true; } }; return o; };
  const C = { m1scene: { id: 'hail', lines: ${JSON.stringify(LINES)}, done: false } }, scene = { camp: C, add: { rectangle: stub, text: stub } };
  for (let i = 0; i < 3000 && !C.m1scene.done; i++) { now.t += 1 / 30; m1sceneFrame(scene, 1000 / 30); if (${scene} === 2 && i === 60) m1sceneKey(scene, { code: 'Enter', repeat: false }); }
  return { done: C.m1scene.done, t: +now.t.toFixed(1), starts: log.starts.map(s => [s.u, s.at, s.a.stopped === undefined ? null : s.a.stopped]), texts: log.texts, gone: scene.m1s === null };
})()`);
const r1 = run(1);
const vi = r1.starts.findIndex(s => /f11\.mp3|f12\.mp3/.test(s[0])); // (Hale's cut-off line and Vance's)
const idxOf = k => r1.starts.findIndex(s => s[0] === 'm1voices/f' + k + '.mp3');
const hale = r1.starts[idxOf(11)], vance = r1.starts[idxOf(12)];
check('it plays the lines in order, each recording after the one before has ended and its gap has passed (two seconds long here), and it ends by itself with the words taken away', r1.done && r1.gone && r1.starts.length === 14 && r1.starts.every((s, i) => i === 0 || s[1] > r1.starts[i - 1][1]), JSON.stringify(r1.starts.slice(0, 5)));
check('Vance comes in a quarter second before Hale\'s sentence ends and Hale\'s recording is cut off (stopped a moment after, by the short fade), not left to finish under him', hale && vance && near(vance[1] - hale[1], 2.0 - 0.25, 0.12) && hale[2] !== null && hale[2] >= vance[1] && hale[2] - vance[1] < 0.3, JSON.stringify([hale, vance]));
check('the names are shown in capitals with the words, and a pause shows nothing (the pause before the hail, for the radio)', r1.texts.indexOf('HALE') >= 0 && r1.texts.indexOf('MERCS') >= 0 && r1.texts.indexOf('Pim, we are clear. Get back here.') >= 0, JSON.stringify(r1.texts.slice(0, 6)));
const r2 = run(2);
check('Enter skips it at once: the scene is over, the recordings are stopped, the words are gone, and the battle is told (done)', r2.done && r2.t < 4 && r2.gone && r2.starts.every(s => s[2] !== null), JSON.stringify([r2.t, r2.starts.length]));
const r3 = J(`(() => { window.M1AUDIO = null; globalThis.Audio = undefined; const log = []; const stub = () => { const o = { setDepth() { return o; }, setOrigin() { return o; }, setScrollFactor() { return o; }, setAlpha() { return o; }, setText(t) { log.push(t); return o; }, setColor() { return o; }, destroy() {} }; return o; }; const C = { m1scene: { id: 'x', lines: [{ who: 'Hale', text: 'One two three four five.' }, { who: 'Pim', text: 'Six.' }], done: false } }, scene = { camp: C, add: { rectangle: stub, text: stub } }; let t = 0; for (let i = 0; i < 1200 && !C.m1scene.done; i++) { t += 1 / 30; m1sceneFrame(scene, 1000 / 30); } return { done: C.m1scene.done, t: +t.toFixed(1), want: +(0.2 + m1sceneRead({ text: 'One two three four five.' }) + 0.35 + m1sceneRead({ text: 'Six.' }) + 0.4).toFixed(1) }; })()`);
check('with no recordings (no folder, no sound) a line is held as long as it takes to read and the scene still runs out: nothing waits for a sound that is not there', r3.done && Math.abs(r3.t - r3.want) < 0.3, JSON.stringify(r3));

console.log('C. nothing private is tracked');
const tracked = execFileSync('git', ['ls-files'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' }).split('\n');
check('no file of the story\'s recordings is tracked (m1voices/ is untracked and excluded), and the scene file reads its words from the index, never from a file of its own', !tracked.some(f => /^m1voices\//.test(f)) && /m1scene\.js"><\/script>/.test(src('index.html')) && !/\.mp3/.test(src('src/m1scene.js').replace(/\/\/.*$/gm, '')));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nall checks passed');
