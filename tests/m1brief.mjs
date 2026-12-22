// smoke: Mission 1's new story, the briefing as a talk in the ready room (play lane only, src/m1brief.js): the walk-in's moving map keeps its road and its launch, and its beats are the script's eleven lines said by four people, each with its recording; nothing of the trouble ahead is drawn
// Card space-game-night-8dec (7-GEN, 8 Dec 2026). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound (a stand-in for the radio's player) and nothing is generated.
// Run: node tests/m1brief.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const off = J(`(() => { CAMP.flags.m1story = false; const p = walkinBriefPlan(1, 0); return { n: p.beats.length, m1: !!p.m1 }; })()`);
check('with the story off (as shipped) the briefing is the walk-in\'s own: six beats of the commander\'s', off.n === 6 && !off.m1, JSON.stringify(off));
const P = J(`(() => { CAMP.flags.m1story = true; const p = walkinBriefPlan(1, 0); return { m1: !!p.m1, beats: p.beats.map(b => ({ who: b.who, text: b.text, note: b.note, hold: +b.hold.toFixed(1), marks: b.marks.map(m => m.kind), n: b.n })), secs: Math.round(p.secs), road: !!p.road, other: [walkinBriefPlan(1, 1) && walkinBriefPlan(1, 1).beats.length, walkinBriefPlan(2, 0) && !!walkinBriefPlan(2, 0).m1] }; })()`);
check('with the story on Mission 1.1 is briefed by the script: eleven lines, said by Arjun, Pim, Noor and Hale, in order, the last two on the private channel', P.m1 && P.beats.length === 11 && P.beats.map(b => b.who).join() === 'Arjun,Arjun,Pim,Noor,Hale,Pim,Hale,Hale,Noor,Arjun,Hale' && P.beats[0].text.startsWith('Today is simple.') && P.beats[9].note === 'private channel' && P.beats[10].note === 'private channel' && P.beats[2].note === '', JSON.stringify(P.beats.map(b => b.who)));
check('the map keeps its road and where they launch from, and shows nothing of the trouble ahead (no threat, no call for help, no goal ring): the cover story is two escorts', P.road && P.beats.every(b => b.marks.every(m => ['start', 'route'].indexOf(m) >= 0)) && P.beats.some(b => b.marks.indexOf('route') >= 0), JSON.stringify(P.beats.map(b => b.marks)));
check('each line is held long enough to be said and read, and the talk takes about a minute', P.beats.every(b => b.hold > 3) && P.secs > 40 && P.secs < 110, JSON.stringify([P.secs, P.beats.map(b => b.hold)]));
check('no other mission is touched (1.2 has its own beats, level 2 has none of the story\'s)', P.other[0] > 0 && P.other[1] === false || P.other[1] === null, JSON.stringify(P.other));
const voices = new URL('../m1voices/index.js', import.meta.url).pathname;
check('every line has a recording in the index when the folder is there (it is untracked: absent on a clean checkout, and then the lines are read)', !existsSync(voices) || (() => { const A = JSON.parse(readFileSync(voices, 'utf8').slice('window.M1AUDIO='.length).replace(/;\s*$/, '')); return P.beats.every(b => A[b.who + '|' + b.text]); })());
check('no word of the talk is in the game\'s own text tables', (() => { const tx = src('src/contenttables.js').split('\n').filter(l => !/^\s*'camp\.lull\./.test(l)).join('\n'); return P.beats.every(b => tx.indexOf(b.text) < 0); })()); // (the dead-air radio talk, camp.lull.*, may say a line of the talk again: Noor's "I am awake. Mostly." comes back after her kill in Mission 1, content/text/camplull.md since de8914d0, 18 Dec 2026; every other table is still searched)
const V = J(`(() => {
  globalThis.window = globalThis.window || globalThis; const plan = walkinBriefPlan(1, 0), played = [], stopped = []; window.M1AUDIO = {}; plan.beats.forEach((b, i) => { window.M1AUDIO[b.who + '|' + b.text] = 'b' + i + '.mp3'; M1SCENE.bufs['b' + i + '.mp3'] = { duration: 2 }; });
  AC = { state: 'running', destination: {} }; radiofxPlay = (ac, dest, buf, who, k) => { const h = { who, k, n: played.length, stop() { stopped.push(h.n); } }; played.push(h); return { stop: () => h.stop() }; };
  const s = { wbm: { plan } }, w = s.wbm; m1briefBeat(s, w, plan.beats[0]); m1briefBeat(s, w, plan.beats[1]); const o = { n: played.length, firstStopped: stopped.slice(), plain: played.every(p => p.k === 0), who: played[0].who + ',' + played[1].who };
  m1briefStop(s); o.afterStop = stopped.slice(); o.voice = w.m1voice; AC.state = 'suspended'; m1briefBeat(s, w, plan.beats[2]); o.suspended = played.length;
  const plain = walkinBriefPlan(1, 1); o.otherPlan = plain && !plain.m1;
  return o; })()`);
check('a beat\'s voice is played PLAIN (they are in the room: no radio) and the voice of the line before is stopped; Stop stops the voice; with no sound yet the line is only read', V.n === 2 && V.firstStopped.join() === '0' && V.plain && V.afterStop.join() === '0,1' && V.voice === null && V.suspended === 2 && V.who === 'arjun,arjun', JSON.stringify(V));
g.run(`globalThis.LATE = []; (() => { const plan = walkinBriefPlan(1, 0), b0 = plan.beats[0], b1 = plan.beats[1], f0 = 'late0.mp3', f1 = 'late1.mp3'; LATE.hold = b0.hold;
  window.M1AUDIO = { [b0.who + '|' + b0.text]: f0, [b1.who + '|' + b1.text]: f1 }; AC = { state: 'running', destination: {} }; m1sceneLoad = () => {}; radiofxPlay = (ac, d, buf) => { LATE.push(buf.n); return { stop() {} }; };
  const s = { wbm: { plan } }, w = s.wbm; m1briefBeat(s, w, b0); LATE.first = LATE.length; setTimeout(() => { M1SCENE.bufs[f0] = { n: 'zero' }; }, 120); setTimeout(() => { LATE.grew = b0.hold - LATE.hold; m1briefBeat(s, w, b1); m1briefStop(s); M1SCENE.bufs[f1] = { n: 'one' }; }, 400); })()`);
await new Promise(r => setTimeout(r, 700));
const L8 = J(`({ said: LATE.slice(), first: LATE.first, grew: LATE.grew })`);
check('a recording still on its way when its line begins is said when it comes (the first lines are Arjun\'s), the line held as much longer; a line that was left is never said late', L8.first === 0 && L8.said.join() === 'zero' && L8.grew > 0.05 && L8.grew < 1, JSON.stringify(L8));
check('the drawing asks for the speaker\'s name, colour and voice at each beat and stops the voice when it closes (a line of the existing draw, each)', /m1briefBeat\(s, w, n\.beat\)/.test(src('src/walkinbriefdraw.js')) && /m1briefStop\(s\)/.test(src('src/walkinbriefdraw.js')) && /n\.beat\.who/.test(src('src/walkinbriefdraw.js')) && /m1brief\.js"><\/script>/.test(src('index.html')));

// the words begin with the voice where the camera does not move (night card space-game-night-polish-12dec: after Enter the name stood over a blank line for about a second)
const Q = J(`(() => { CAMP.flags.m1story = true; const p = walkinBriefPlan(1, 0), at = (i, t) => { const st = walkinBriefNew(p); st.i = i; st.t = t; return walkinBriefNow(p, st).chars; }; return { lead: p.beats.map(b => b.lead == null ? null : b.lead), c4: at(4, 0.4), c0: at(0, 0.4), c1: at(1, 0.4), c2: at(2, 0.4), c0late: at(0, 2), hold: p.beats.map(b => +b.hold.toFixed(2)), own: (() => { CAMP.flags.m1story = false; const q = walkinBriefPlan(1, 0); return q.beats.every(b => b.lead == null); })() }; })()`);
check('a line of the talk the camera stays for types from the start (0.4 s after Enter its words are coming up); the first line and the two the camera moves for keep the map\'s lead', Q.c4 > 5 && Q.c0 === 0 && Q.c1 === 0 && Q.c2 === 0 && Q.c0late > 5 && Q.lead[0] === null && Q.lead[1] === null && Q.lead[2] === null && Q.lead.slice(3).every(x => x > 0 && x < 0.3), JSON.stringify(Q));
check('how long a line is held is as it was, and the walk-in\'s own briefing has no such line', Q.hold.every((h, i) => Math.abs(h - P.beats[i].hold) < 0.06) && Q.own === true, JSON.stringify(Q.hold));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nall checks passed');
