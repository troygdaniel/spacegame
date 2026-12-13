// smoke: Mission 2 of the new story, the Envoy (play lane only, src/m2story.js): it stands where 1.2 stood, and every wave and move is on a line of the story or its end: the raid, the clue, the President's leaving, the mayday, the slip burn, the swoop, safe, the runner
// Card space-game-m2-envoy (7-GEN, 8 Dec 2026; Troy: build Mission 2 from the script, one owner of the timeline, nothing starts while talk is playing or a fight is unfinished). The recordings are not made yet: the lines are shown as text and listed in the story notes.
//   A  the data: the switch, the row that stands where 1.2 stood (the shipped table is untouched), the cast, waves only on cues, the scene table is the script's lines
//   B  a real battle, headless (the battle tells the scenes line by line): the order of the scenes, no scene on top of another, each wave on its scene's first line, none while a fight is not over, the raiders load and run and never touch a miner, the President leaves on her line, the ambush at the same share of her road, the burn carries the cruiser and the wing and leaves the fight where it is, Sato is hit and Pim covers her, the runner runs on its line, the mission is won
//   C  Enter on the burn is a cut: the party is put at the stop at once and the mission goes on to the win
//   D  the beats (the quick loop's links, ?lab=1&quick=1&beat=m2raid ...): each puts the game where the beat is and the mission goes on to the win from it
// Run: node tests/m2story.mjs   (exit code 1 on a failed check)      node tests/m2story.mjs --table   prints the beat table (time, line, wave, where the President and the party are) as markdown
import { readFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const TABLE = process.argv.includes('--table');
const log = (...a) => { if (!TABLE) console.log(...a); };

log('A. the data');
check('the switch is on in the table of the play lane (a node test starts with it off, like Mission 1\'s) and the shipped table is untouched: mission 1.2 is still "mine" with its own rows', /m2story: true/.test(src('src/campaign.js')) && J('CAMP.flags.m2story') === false && J("CAMP.levels[1].missions[1].id") === 'mine' && J('campMissions(1)[1].id') === 'mine');
g.run('CAMP.flags.m1story = true; CAMP.flags.m2story = true');
const R = J('M2STORY.row');
check('with it on, the mission that stands where 1.2 stood is the Envoy; every other mission of the level, and every other level, is as it was; the level\'s own table still says "mine"', J('campMissions(1)[1].id') === 'envoy' && J('campMissions(1)[0].id') === 'escort' && J('campMissions(1)[2].id') === 'haulers' && J('campMissions(2) === CAMP.levels[2].missions') && J("CAMP.levels[1].missions[1].id") === 'mine');
check('the row starts at Ceres, asks that the envoy be delivered (by the story), and has nothing by the road or the clock: the two waves come on cues, the one convoy starts when the story says (an hour away)', R.place === 'ceres' && R.start === 'ceres' && R.objectives[0].type === 'deliver' && R.waves.length === 2 && R.waves.every(w => w.on && w.on.cue && w.at == null && w.on.lane == null && w.on.t == null) && R.convoys.length === 1 && R.convoys[0].at >= 1e6 && R.cues.length === 0);
const SC = J('M2STORY.flow.scenes'), cast = ['Hale', 'Noor', 'Pim', 'Arjun', 'Vance', 'Sato', 'President', 'Foreman', 'Ceres', 'Raider'];
check('the scenes are the script\'s eight parts in order, each with a unique id, every line has a speaker of the cast and words, and every order a line gives is one the story knows', SC.map(s => s.id).join() === 'ceres,raid,volley,clue1,clue2,leaves,mayday,swoop1,swoop2,safe,runner' && new Set(SC.map(s => s.id)).size === SC.length && SC.every(s => s.lines.every(l => cast.indexOf(l.who) >= 0 && l.text.length > 3 && (!l.do || ['wing', 'leave', 'ambush', 'burn', 'sato', 'runner', 'end'].indexOf(l.do) >= 0))));
check('at Ceres, offered the new ship, Hale says his new line (card space-game-hale-12-line; Troy, 12 Dec 2026), third in the scene, between Vance\'s offer and Pim\'s answer; the old one is gone', (() => { const L = SC[0].lines; return L[2].who === 'Hale' && L[2].text === "It's been a long time since I flew one of these." && L[1].who === 'Vance' && L[3].who === 'Pim' && !SC.some(s => s.lines.some(l => /sort of thing anymore/.test(l.text))); })(), JSON.stringify(SC[0].lines.slice(1, 4)));
check('Vance\'s offer at Ceres by radio (two lines, both recorded) plays exactly as before with the corridor switch off, and with it on while the corridor\'s hand-over scene has not been shown; once Vance has given Hale the ship in the corridor (card space-game-corridor-scenes-every-mission; Troy, 12 Dec 2026) the two become one short line, text only until Troy records it, and Hale\'s line and the rest of the scene are as they were', (() => {
  const lines = () => J(`(() => { const C = campNew(1, [], { mission: 1 }); return C.m1.table.scenes.find(s => s.id === 'ceres').lines.map(l => l.who + ': ' + l.text); })()`), old = SC[0].lines.map(l => l.who + ': ' + l.text), same = a => a.join('|') === old.join('|');
  g.run('corrForget(); CAMP.flags.corridor = false;'); const off = lines();
  g.run('CAMP.flags.corridor = true;'); const unseen = lines();
  g.run(`corrMark('1.1', 'a');`); const handed = lines(); g.run('CAMP.flags.corridor = false;'); const offSeen = lines(); g.run('CAMP.flags.corridor = true; corrForget();'); const after = lines();
  const short = J('M2STORY.handed');
  return old[0] === 'Vance: Admiral. I ran this past the President.' && old[1] === 'Vance: My ship is yours. She is the new mark of the one you flew in the war.' && same(off) && same(unseen) && same(offSeen) && same(after) && J('campNew(1, [], { mission: 1 }).m1.table === M2STORY.flow')
    && short.length === 1 && short[0].who === 'Vance' && short[0].text.split(/\s+/).length <= 12 && handed.length === old.length - 1 && handed[0] === 'Vance: ' + short[0].text && handed.slice(1).join('|') === old.slice(2).join('|') && handed[1] === "Hale: It's been a long time since I flew one of these."
    && J('M2STORY.flow.scenes[0].lines.length') === old.length && !/M1AUDIO|\.mp3/.test(src('src/m2story.js').split('M2STORY.handed')[1].slice(0, 200));
})());
check('every scene is due on something of the story (an earlier scene, a cue, a count, a test, a road share), and the two that start fights fire their wave with their first line (go)', SC.every(s => s.when && (s.when.after || s.when.t != null || s.when.test || s.when.cue || s.when.lane != null)) && SC.find(s => s.id === 'raid').go === 'm2raid' && SC.find(s => s.id === 'mayday').go === 'm2ambush' && SC.filter(s => s.go).length === 2);
const script = homedir() + '/dev/spacegame-night/story/mission-2-script.md';
check('every line of the script (private notes, when they are there) is a line of a scene, word for word, but for the one number the burn needed (twenty seconds, not forty: the run is about fifteen)', !existsSync(script) || (() => { const all = new Set(SC.flatMap(s => s.lines.map(l => l.who + ': ' + l.text))), lines = readFileSync(script, 'utf8').split('\n').filter(l => /^(Hale|Noor|Pim|Arjun|Vance|Sato|President|Foreman|Ceres|Raider): /.test(l)); return lines.every(l => all.has(l) || (l.indexOf('forty seconds') >= 0 && all.has(l.replace('forty', 'twenty')))); })());
check('no word of the story is in the game\'s own text tables', (() => { const tx = src('src/contenttables.js'); return SC.every(s => s.lines.every(l => tx.indexOf(l.text) < 0)); })());
check('the file has its own script tag, after Mission 1\'s story and before the page starts, and the Z volley is open in this mission (the gate looks at the row)', /m1story\.js"><\/script>\s*<script src="src\/m2story\.js"><\/script>/.test(src('index.html')) && /!\(C\.L && C\.L\.m2\)/.test(src('src/camplockon.js')));

console.log(TABLE ? '' : 'B. a real battle');
const B = J(`(() => {
  const C = campNew(1, [], { seed: 1, mission: 1 }), o = { ev: [], rows: [] }; if (!C) return { err: 'no campaign' };
  { const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && fg && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true); }   // (Troy flies Hale: the stick is his)
  o.id = C.L.mid; o.m2 = !!(C.m1 && C.m1.m2); o.convoys0 = C.L.convoys.length; o.shared = CAMP.levels[1].missions[1].convoys === C.L.convoys;
  o.cast = C.ships.filter(u => u.kind === 'bodyguard').map(u => u.cname).join(); o.miners = C.ships.filter(u => u.kind === 'miner').length;
  const pos = u => u ? [Math.round(u.x), Math.round(u.y)] : null, d = (a, b) => a && b ? Math.round(Math.hypot(a.x - b.x, a.y - b.y)) : -1;
  let scene = '', line = '', waveSeen = [false, false], pimOrder = '', minerHp0 = C.ships.filter(u => u.kind === 'miner').map(u => u.hp), sato0 = null, burnSeen = {}, hostilesAtWave = [-1, -1], sceneAtWave = ['', ''], endScenes = {}, lastLines = {};
  for (let i = 0; i < 30 * 700 && !C.result; i++) {
    campStep(C, 1 / 30); const sec = campMissionClock(C), sc = C.m1scene && !C.m1scene.done ? C.m1scene.id : '', now = C.m1scene && !C.m1scene.done && C.m1scene.now ? C.m1scene.now : null, P = C.by['freighter-p1'];
    if (sc !== scene) { if (scene) endScenes[scene] = sec; o.ev.push({ t: +sec.toFixed(1), k: sc ? 'scene' : 'quiet', v: sc || scene, p: P ? Math.round(Math.hypot(P.x, P.y)) : -1, h: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length }); scene = sc; }
    if (now && now.text !== line) { line = now.text; o.ev.push({ t: +sec.toFixed(1), k: 'line', v: now.who + ': ' + now.text, p: P ? Math.round(Math.hypot(P.x, P.y)) : -1, h: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length, party: d(C.carrier, P), do: now.do || '' }); }
    C.waves.forEach((w, k) => { if (w.started && !waveSeen[k]) { waveSeen[k] = true; hostilesAtWave[k] = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !(u.wave === k)).length; sceneAtWave[k] = sc; o.ev.push({ t: +sec.toFixed(1), k: 'wave', v: k === 0 ? 'the raid' : 'the ambush', scene: sc, p: P ? Math.round(Math.hypot(P.x, P.y)) : -1, lane: +(typeof campLane === 'function' ? campLane(C, 'p1') : 0).toFixed(2) }); } });
    if (sc === 'mayday' && !burnSeen.p0) { burnSeen.p0 = P ? pos(P) : null; burnSeen.v0 = C.ships.filter(u => u.kind === 'bodyguard').map(u => pos(u)); burnSeen.h0 = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; }
    if (C.m1.burn === 'run' && !burnSeen.start) { burnSeen.start = sec; burnSeen.cdist0 = d(C.carrier, P); burnSeen.cine = !!(C.m1cine && C.m1cine.on); burnSeen.stick = !C.cockpit; burnSeen.hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; }
    if (C.m1.burn === 'done' && !burnSeen.end) { burnSeen.end = sec; burnSeen.cdist1 = d(C.carrier, P); burnSeen.hostiles1 = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; burnSeen.p1 = pos(P); burnSeen.wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0).map(u => d(u, P)); burnSeen.cine1 = !!(C.m1cine && C.m1cine.on); burnSeen.stick1 = !!C.cockpit; burnSeen.fire = C.ceasefire === true; burnSeen.plan = C.m1.slip && C.m1.slip.plan ? { D: Math.round(C.m1.slip.plan.D), total: +C.m1.slip.plan.total.toFixed(1), V: Math.round(C.m1.slip.plan.V) } : null; burnSeen.vmax = P ? P.vmax : null; }
    if (sc === 'swoop2' && !o.sato) { const s = C.ships.find(u => u.cname === 'Sato'); if (s && C.m1scene.now && C.m1scene.now.do === 'sato') {} }
    const s = C.ships.find(u => u.cname === 'Sato'); if (s && s.hp < s.maxHp * 0.3 && !o.sato) { o.sato = { share: +(s.hp / s.maxHp).toFixed(2), t: +sec.toFixed(1) }; const pim = m2storyPim(C); o.pimOrder = pim && pim.order ? pim.order.type + ':' + (pim.order.target === s.id) : ''; }
    if (i % 300 === 0) o.rows.push([Math.round(sec), sc, P ? Math.round(Math.hypot(P.x, P.y)) : -1]);
  }
  o.result = C.result; o.why = C.why; o.t = +campMissionClock(C).toFixed(1); o.delivered = C.delivered; o.burn = burnSeen; o.hostilesAtWave = hostilesAtWave; o.sceneAtWave = sceneAtWave; o.endScenes = endScenes;
  o.minersAlive = C.ships.filter(u => u.kind === 'miner' && u.hp > 0).length; o.minerHp = C.ships.filter(u => u.kind === 'miner').map(u => u.hp); o.minerHp0 = minerHp0;
  o.escorts = C.ships.filter(u => u.kind === 'bodyguard').map(u => u.cname + ':' + Math.round(u.hp)).join();
  o.runner = C.ships.some(u => u.m2 && u.m2.runner && u.hp > 0); o.escaped = C.escaped | 0; o.kills = C.kills | 0; o.loaded = C.m1.loaded; o.raiders = C.m1.raiders; o.amb = C.m1.amb;
  return o; })()`);
if (TABLE) {
  const rows = B.ev.filter(e => e.k === 'line' || e.k === 'wave'), pad = n => String(n);
  console.log('| time (s) | line / event | wave | President from Ceres (px) | hostiles |\n|---|---|---|---|---|');
  rows.forEach(e => console.log(`| ${pad(e.t)} | ${e.k === 'wave' ? '**WAVE: ' + e.v + '** (in scene ' + (e.scene || 'none') + ')' : e.v + (e.do ? '  [' + e.do + ']' : '')} | ${e.k === 'wave' ? e.v : ''} | ${e.p < 0 ? 'at the dock' : e.p} | ${e.h == null ? '' : e.h} |`));
  process.exit(0);
}
const sceneOrder = B.ev.filter(e => e.k === 'scene').map(e => e.v);
check('the game is Mission 2: the Envoy stands where 1.2 stood, the cast is at Ceres (Vance and Sato, three miners at the claim), her road is a copy of the row\'s (the shipped table\'s is not changed by the story starting her)', B.id === 'envoy' && B.m2 && B.cast === 'Vance,Sato' && B.miners === 3 && B.convoys0 === 1 && !B.shared && J('M2STORY.row.convoys[0].at') >= 1e6 && J('M2STORY.row.convoys[0].at === 1e9'));
check('the scenes come in the script\'s order, each once (the burn is an act between the mayday and the swoop)', sceneOrder.filter(s => s !== 'm2burn').join() === 'ceres,raid,volley,clue1,clue2,leaves,mayday,swoop1,swoop2,safe,runner' && sceneOrder.indexOf('m2burn') === sceneOrder.indexOf('mayday') + 1 && sceneOrder.filter(s => s === 'm2burn').length === 1, sceneOrder.join());
const evs = B.ev.filter(e => e.k === 'scene' || e.k === 'quiet'), direct = evs.map((e, i) => i && e.k === 'scene' && evs[i - 1].k === 'scene' ? evs[i - 1].v + '>' + e.v : '').filter(Boolean);
check('no scene begins on top of another: between two scenes there is a quiet moment, but for the one hand-over the story makes (the mayday\'s last line ends and the burn begins)', evs.length > 18 && direct.join() === 'mayday>m2burn', direct.join());
check('each wave starts with its scene\'s first line and not by the road or the clock: the raid with the raid scene, the ambush with the mayday; and neither on a hostile that was still alive (no fight is begun on top of another)', B.sceneAtWave[0] === 'raid' && B.sceneAtWave[1] === 'mayday' && B.hostilesAtWave[0] === 0 && B.hostilesAtWave[1] === 0, JSON.stringify([B.sceneAtWave, B.hostilesAtWave]));
check('nothing hostile is alive while the first scene, the clue, the leaving are said (the raid is over, every raider dead or gone, before the clue\'s second scene and the President\'s leaving begin)', (() => { const ev = B.ev, at = id => (ev.find(e => e.k === 'scene' && e.v === id) || {}).t; const h = id => (ev.find(e => e.k === 'scene' && e.v === id) || {}).h; return h('ceres') === 0 && h('clue2') === 0 && h('leaves') === 0 && at('clue2') > at('clue1') && at('leaves') > at('clue2'); })());
check('the raiders load ore and run: every raider is held by the story (loads, then runs), none touches a miner (every miner is alive and whole), and the one with no cockpit is the last of them', B.raiders === 4 && B.loaded >= 2 && B.minersAlive === 3 && B.minerHp.every((h, i) => h === B.minerHp0[i]) && B.escaped + B.kills >= 2, // (the bot kills the raiders it reaches and the rest run off: none stays, which the check on the clue pins; with the ship's offer in the first scene the raid is 34 s later and the bot reaches two of the four, not all)
 JSON.stringify([B.raiders, B.loaded, B.minersAlive, B.escaped, B.kills]));
const leave = B.ev.find(e => e.k === 'line' && e.do === 'leave'), may = B.ev.find(e => e.k === 'wave' && e.v === 'the ambush');
check('the President pulls out on her line (she is at the dock before it, on the road after it), and the ambush falls on her at the share of her road the table says (62 percent: about six thousand px from Ceres) while she is held where she is', leave && B.ev.filter(e => e.t < leave.t).every(e => e.p === -1) && leave.p < 400 && may && may.lane >= 0.62 && may.lane < 0.66 && B.burn.p0 && Math.abs(B.burn.p1[0] - B.burn.p0[0]) < 90 && Math.abs(B.burn.p1[1] - B.burn.p0[1]) < 90 && B.burn.vmax <= 0.5, JSON.stringify([leave, may, B.burn.p0, B.burn.p1]));
check('the burn is a cinematic (the bars, the stick given away) that carries the cruiser and the wing to her: before it the cruiser is thousands of px away, after it she is about the stop\'s distance away with the wing round her, the fight is where it was (the ambushers alive and none left behind: at most one falls to the escorts while it runs, the fire is not held), and the stick and the fire come back', B.burn.cine && B.burn.stick && B.burn.cdist0 > 2500 && B.burn.cdist1 > 600 && B.burn.cdist1 < 900 && B.burn.wing.every(w => w < 1500) && B.burn.hostiles1 <= B.burn.hostiles && B.burn.hostiles - B.burn.hostiles1 <= 1 && B.burn.hostiles1 >= 4 && !B.burn.cine1 && B.burn.stick1 && !B.burn.fire && B.burn.plan && B.burn.plan.total > 8 && B.burn.plan.total < 30, JSON.stringify(B.burn));
check('Sato is hit on Pim\'s line (her hull falls to about a fifth, she cannot die) and Pim covers her (his order is to escort her); the escorts both live to the end', B.sato && B.sato.share < 0.3 && B.pimOrder === 'escort:true' && /Vance:\d+,Sato:\d+/.test(B.escorts) && B.escorts.split(',').every(s => +s.split(':')[1] > 0), JSON.stringify([B.sato, B.pimOrder, B.escorts]));
check('safe comes when no hostile is left but the runner, and the runner runs on Arjun\'s line (it was held to its place until then)', B.ev.find(e => e.k === 'scene' && e.v === 'safe') && B.ev.find(e => e.k === 'scene' && e.v === 'safe').h <= 1 && B.ev.find(e => e.k === 'line' && e.do === 'runner'));
check('the mission is won by the story: the envoy is delivered at the end of the last line (no bonus or road for it), in about five minutes', B.result === 'won' && B.why === 'deliver' && B.delivered === 1 && B.t > 200 && B.t < 400, JSON.stringify([B.result, B.why, B.delivered, B.t]));

console.log('D. the beats (the quick loop\'s links)');
const BT = J(`(() => {
  const out = {}; CAMP.flags.m1story = true; CAMP.flags.m2story = true;
  const ids = M2STORY.beats.map(b => b.id), first = { m2raid: 'raid', m2leaves: 'leaves', m2mayday: 'mayday', m2swoop: 'swoop1', m2safe: 'safe', m2runner: 'runner' };
  out.ids = ids.join(); out.addr = ids.map(id => { const q = campQuickAddr('?lab=1&quick=1&beat=' + id); return q ? CAMPQUICK.beats[q.beat].id + ':' + CAMPQUICK.beats[q.beat].mission : null; }).join();
  ids.forEach(id => {
    const C = campNew(1, [], { seed: 1, mission: 1 }), r = { ok: false };
    { const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && fg && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true); }
    r.ok = campQuickApply(C, CAMPQUICK.beats.findIndex(b => b.id === id)); let seen = []; r.t0 = +campMissionClock(C).toFixed(1);
    for (let i = 0; i < 30 * 600 && !C.result; i++) { campStep(C, 1 / 30); const sc = C.m1scene && !C.m1scene.done ? C.m1scene.id : ''; if (sc && seen[seen.length - 1] !== sc) seen.push(sc); }
    r.first = seen[0]; r.result = C.result; r.seen = seen.length; r.t = +campMissionClock(C).toFixed(1); r.want = first[id]; r.hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length;
    out[id] = r;
  });
  return out; })()`);
check('the beats are in the quick loop\'s list, each of the second mission, and an address names them', BT.ids === 'm2raid,m2leaves,m2mayday,m2swoop,m2safe,m2runner' && BT.addr === 'm2raid:1,m2leaves:1,m2mayday:1,m2swoop:1,m2safe:1,m2runner:1', JSON.stringify([BT.ids, BT.addr]));
check('each beat puts the game at its place: the first scene after it is the one that is due there (the raid; the President\'s leaving; the mayday; the swoop; safe; the runner), nothing before it is said again, and the mission goes on to the win from it', ['m2raid', 'm2leaves', 'm2mayday', 'm2swoop', 'm2safe', 'm2runner'].every(id => BT[id].ok && BT[id].first === BT[id].want && BT[id].result === 'won'), JSON.stringify(['m2raid', 'm2leaves', 'm2mayday', 'm2swoop', 'm2safe', 'm2runner'].map(id => [id, BT[id].first, BT[id].result, BT[id].seen])));
check('the later the beat, the fewer scenes are left: the scenes said after the swoop are the three of it and the next', BT.m2swoop.seen > BT.m2safe.seen && BT.m2safe.seen > BT.m2runner.seen && BT.m2runner.seen === 1 && BT.m2raid.seen > BT.m2leaves.seen, JSON.stringify(['m2raid', 'm2leaves', 'm2mayday', 'm2swoop', 'm2safe', 'm2runner'].map(id => BT[id].seen)));

console.log('E. the words and the ship with no cockpit');
const W = J(`(() => { const o = {}; CAMP.flags.m2story = true; campMissions(1); o.on = ['camp.m.1.2.title', 'camp.m.1.2.b1', 'camp.m.1.2.b2', 'scr.m.1.2.goal', 'camp.bf.1.2.w1', 'camp.bf.1.2.w2', 'camp.o.deliver.envoy'].map(k => uiText(k, { got: 0, need: 1 })); o.w3 = Object.prototype.hasOwnProperty.call(UI_TEXT, 'camp.bf.1.2.w3'); o.w5 = Object.prototype.hasOwnProperty.call(UI_TEXT, 'camp.bf.1.2.w5'); o.m1 = uiText('scr.bf.1.2.m1');
  CAMP.flags.m2story = false; campMissions(1); o.off = ['camp.m.1.2.title', 'camp.m.1.2.b1', 'camp.bf.1.2.w3', 'scr.m.1.2.goal', 'scr.bf.1.2.m1'].map(k => uiText(k)); o.w3off = Object.prototype.hasOwnProperty.call(UI_TEXT, 'camp.bf.1.2.w3'); o.envoyOff = Object.prototype.hasOwnProperty.call(UI_TEXT, 'camp.o.deliver.envoy'); CAMP.flags.m2story = true; campMissions(1); o.again = uiText('camp.m.1.2.title'); return o; })()`);
check('with the switch on, 1.2\'s title is "The Envoy" and its brief is the two lines Troy gave (via ORCH), its goal line, walk-through (two steps, the other three are gone) and objective speak of the envoy', W.on[0] === 'The Envoy' && W.on[1] === 'Guard the miners at Ceres.' && W.on[2] === 'The President leaves on a quiet errand.' && W.on[3] === 'Guard the miners at Ceres.' && W.on[4] === 'Guard the miners at Ceres.' && W.on[5] === 'The President leaves on a quiet errand.' && /envoy is safe: 0 of 1/.test(W.on[6]) && !W.w3 && !W.w5 && W.m1 === 'The east claim', JSON.stringify(W));
check('with it off they are 1.2\'s own again (mine and defend, five steps, the new key gone), and on again they are the Envoy\'s: the shipped words are never lost', W.off[0] === 'Mine and defend' && W.off[1] === 'Mine ore at Ceres and sell it at the Works.' && /Beat the 5 raids/.test(W.off[2]) && W.off[3] === 'Mine Ceres, sell the ore.' && W.off[4] === 'Mine the rocks' && W.w3off && !W.envoyOff && W.again === 'The Envoy', JSON.stringify(W));
const K0 = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 1 }), o = {}; o.has = ['skiff0', 'cutter0', 'brute0'].every(k => SLOOK.K[k] && SLOOK.K[k].bare === true) && !SLOOK.K.skiff.bare; o.len = ['skiff', 'cutter', 'brute'].every(k => slookLen(k + '0') === slookLen(k)); o.side = slookKindSide('skiff0') === slookKindSide('skiff'); o.enum = Object.keys(CAMP.size).some(k => /0$/.test(k));
  const rec = kind => { const c = []; const g = new Proxy({}, { get: (t, k) => (...a) => { if (k === 'fillStyle') c.push(a[0]); return g; } }); slookPaint(g, kind, 'foe', 40, 0, 0); return c; };
  const a = rec('skiff'), b = rec('skiff0'); o.plain = a.length === b.length && a[0] === b[0] && a[1] !== SLOOKDRAW.bare; o.bare = b[1] === SLOOKDRAW.bare && b[0] === a[0];
  for (let i = 0; i < 30 * 200 && C.m1.raiders < 4; i++) campStep(C, 1 / 30); campStep(C, 1 / 30); o.raid = C.ships.filter(u => u.m2 && u.m2.raider).map(u => u.m2look || '').join();
  return o; })()`);
check('the ship with no cockpit has a picture of its own: the variant kinds are in the look\'s table with the same size and side as their kinds (and not in the size panel\'s rows), and the painter fills its canopy facet with a pale blank plate where a plain ship has the darker facet; everything else of the picture is the same', K0.has && K0.len && K0.side && !K0.enum && K0.plain && K0.bare, JSON.stringify(K0));
check('the raid\'s last ship wears it (the cutter) and no other raider does; the runner wears it too (the first of the ambushers); the flat look reads the ship\'s own look kind', /^,,,cutter0$/.test(K0.raid) && /u\.m2look && SLOOK\.K\[u\.m2look\]/.test(src('src/shiplookdraw.js')) && /u\.m2look = u\.kind \+ '0'; u\.m2\.runner|runner = true; u\.m2\.nocockpit = true; u\.m2look/.test(src('src/m2story.js')), JSON.stringify(K0.raid));

console.log('C. Enter on the burn');
const S = J(`(() => {
  const C = campNew(1, [], { seed: 1, mission: 1 }), o = {};
  { const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && fg && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true); }
  for (let i = 0; i < 30 * 700 && !C.result && C.m1.act !== 'm2burn'; i++) campStep(C, 1 / 30);
  for (let i = 0; i < 30 * 3; i++) campStep(C, 1 / 30);
  const P = C.by['freighter-p1']; o.act = C.m1.act; o.d0 = Math.round(Math.hypot(C.carrier.x - P.x, C.carrier.y - P.y));
  C.m1scene.done = true; C.m1scene.skipped = true; for (let i = 0; i < 6; i++) campStep(C, 1 / 30);
  o.act1 = C.m1.act; o.burn = C.m1.burn; o.d1 = Math.round(Math.hypot(C.carrier.x - P.x, C.carrier.y - P.y)); o.cine = !!(C.m1cine && C.m1cine.on); o.stick = !!C.cockpit; o.hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length;
  for (let i = 0; i < 30 * 400 && !C.result; i++) campStep(C, 1 / 30);
  o.result = C.result; o.why = C.why; return o; })()`);
check('a skip is a cut: the party is at the stop at once (about the stop\'s distance from her), the bars are gone, the stick is back, the fight is still there, and the mission goes on to the win', S.act === 'm2burn' && S.d0 > 900 && S.act1 === '' && S.burn === 'done' && S.d1 > 600 && S.d1 < 900 && !S.cine && S.stick && S.hostiles >= 4 && S.result === 'won', JSON.stringify(S));
check('m2jump.html is one small page with a link for each of the six parts, and the Mission 1 page no longer says the slip is a flash', existsSync(new URL('../m2jump.html', import.meta.url)) && ['m2raid', 'm2leaves', 'm2mayday', 'm2swoop', 'm2safe', 'm2runner'].every(id => src('m2jump.html').includes('beat=' + id)) && !/flash/.test(src('m1jump.html')));
process.exit(failed ? 1 : 0);
