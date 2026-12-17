// smoke: Mission 1's new story, the whole TIMELINE of its first half run headless (play lane only, src/m1flow.js and src/m1story.js): nothing hostile while the launch and the road are talked, the miner's pirates stand off until Hale sends Pim, the ambush comes only once Pim is far away, Pim walks the miner home and is called back by Hale, and the next beat never starts on top of a scene or a fight
// Card space-game-m1-timing (7-GEN, 8 Dec 2026; Troy: "the fights and the talk do not line up"). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound and nothing is generated. No engine is in the page, so the battle tells each scene line by line itself (m1flowSim), each line for the time it reads in.
// Run: node tests/m1timing.mjs            (exit code 1 on a failed check)
//      node tests/m1timing.mjs --table    also prints the timeline as a table (time, line, waves, hostiles, Pim) for story/night-8dec.md
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const TABLE = process.argv.includes('--table');

console.log('A. the waves of the mission are the story\'s own');
const W = J(`(() => { const C = campNew(1, [], { seed: 1 }); return { waves: C.L.waves.map(w => ({ beat: w.beat || '', ambush: !!w.ambush, on: w.on })), cues: C.L.cues, started: C.waves.map(w => w.started), rivals: C.L.rivals.length, mh: (C.L.traffic.find(t => t.id === 'dm') || {}).hp }; })()`);
check('the old probe and the price are not in the mission: two waves, the miner\'s pirates and the ambush', W.waves.length === 2 && W.waves[0].beat === 'distress' && W.waves[1].ambush, JSON.stringify(W.waves));
check('neither wave comes by the road or the clock: each starts on a cue of the story\'s own', W.waves.every(w => w.on && w.on.cue && w.on.lane == null) && W.waves[0].on.cue === 'm1distress' && W.waves[1].on.cue === 'm1ambush', JSON.stringify(W.waves));
check('the miner\'s call (the row\'s cue) is the story\'s too, and nothing has started', W.cues.every(c => !c.on || (c.on.lane == null && c.on.cue)) && W.started.every(s => s === false), JSON.stringify(W.cues));
check('the miner has more hull than the old crippled one, so he lasts till Pim is there', W.mh > 24, W.mh);

console.log('B. the first half of the mission, run headless (the transport\'s hull held from the hail on: the fight is not the player\'s here)');
const R = J(`(() => {
  const C = campNew(1, [], { seed: 1 }); const log = [], o = { cuts: 0, waveAt: {}, stand: { minDist: 1e9, hpLoss: 0 } };
  const sec = () => +campMissionClock(C).toFixed(2), fr = () => C.by['freighter-t1'], aliens = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact);
  const minerOf = () => C.ships.find(u => u.team === 'neutral' && u.kind === 'miner'), pimOf = () => { const P = C.m1.pim; return P && P.id ? C.by[P.id] : null; };
  let lastNow = null, lastId = '', lastWaves = '', lastHail = '', lastPim = '', lastDone = true, hp0 = null; const idle = [];
  for (let i = 0; i < 30 * 700 && !C.result; i++) {
    campStep(C, 1 / 30);
    const M = C.m1, d = C.m1scene, P = M.pim || {}, f = fr(), mn = minerOf(), pim = pimOf(), onStage = d && !d.done ? d.id : '';
    if (M.hail === 'scene' || M.hail === 'charge' || M.hail === 'fight') { if (f) f.hp = f.maxHp; }   // (the fight is not tested here: the transport is held whole)
    if (hp0 == null && mn) hp0 = mn.hp;
    if (d && onStage && d.id !== lastId && !lastDone && !(['cost', 'jump', 'president', 'ship', 'wreck'].indexOf(lastId) >= 0 && ['cost', 'jump', 'president', 'ship', 'wreck'].indexOf(d.id) >= 0)) { o.cuts++; (o.cutAt = o.cutAt || []).push([sec(), lastId, d.id]); }   // a scene begun while another was on stage
    if (d) { lastId = d.id; lastDone = !!d.done; }
    const now = d && !d.done ? d.now : null;
    if (now && now !== lastNow) {
      lastNow = now;
      log.push({ t: sec(), k: 'line', scene: d.id, who: now.who || '', text: now.who ? now.text : '(' + now.pause + ' s)', pim: P.st || '', pimF: pim && f ? Math.round(Math.hypot(pim.x - f.x, pim.y - f.y)) : -1, pimM: pim && mn ? Math.round(Math.hypot(pim.x - mn.x, pim.y - mn.y)) : -1, foes: aliens().length, w: C.waves.map(w => w.started ? 1 : 0).join(''), hail: M.hail });
    }
    const ws = C.waves.map(w => w.started ? 1 : 0).join('');
    if (ws !== lastWaves) { C.waves.forEach((w, k) => { if (w.started && o.waveAt[k] == null) o.waveAt[k] = { t: sec(), onStage, q: (M.flow && M.flow.q.length) || 0, pimF: pim && f ? Math.round(Math.hypot(pim.x - f.x, pim.y - f.y)) : -1, pim: P.st || '', foes: aliens().length }; }); lastWaves = ws; log.push({ t: sec(), k: 'wave', w: ws, onStage, foes: aliens().length }); }
    if (M.hail !== lastHail) { lastHail = M.hail; log.push({ t: sec(), k: 'hail', hail: M.hail, foes: aliens().length, safe: !!(M.flow && M.flow.done.safe), onStage }); if (M.hail === 'quiet' || M.hail === 'scene') o['hail_' + M.hail] = { t: sec(), foes: aliens().length, safeDone: !!(M.flow && M.flow.done.safe), onStage }; }
    if ((P.st || '') !== lastPim) { lastPim = P.st || ''; log.push({ t: sec(), k: 'pim', st: lastPim, pimF: pim && f ? Math.round(Math.hypot(pim.x - f.x, pim.y - f.y)) : -1, onStage }); o['pim_' + lastPim] = { t: sec(), onStage }; }
    // the stand-off: the miner's pirates (wave 0) before the bite: how near they come, and what the miner loses
    if (!P.bit && C.waves[0] && C.waves[0].started && mn) { C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === 0).forEach(u => { o.stand.minDist = Math.min(o.stand.minDist, Math.round(Math.hypot(u.x - mn.x, u.y - mn.y))); }); o.stand.hpLoss = Math.max(o.stand.hpLoss, Math.round((hp0 - mn.hp) * 10) / 10); o.stand.n = aliens().length; }
    if ((d && !d.done && (d.id === 'launch' || d.id === 'road'))) o.foesInTalk = Math.max(o.foesInTalk || 0, aliens().length);
    if (C.waves.every(w => !w.started)) o.foesBefore = Math.max(o.foesBefore || 0, aliens().length);
    if (C.m1.act === 'done') break;
  }
  o.log = log; o.end = sec(); o.result = C.result; o.pimFinal = (C.m1.pim || {}).st; o.minerAlive = !!minerOf(); o.minerHp = minerOf() ? Math.round(minerOf().hp) : 0; o.minerHp0 = hp0; o.bitAt = C.m1.pim && C.m1.pim.bitAt != null ? +(((C.m1.pim.bitAt) - (C.arrivedAt || 0)) / 1000).toFixed(1) : null;
  o.chatter = (function () { try { const S = chatxNew(); S.q = { ex: { id: 'x' }, at: 0, from: 0 }; const v = chatxTick(S, C, false); return { v, q: S.q }; } catch (e) { return { err: String(e) }; } })();
  return o; })()`);
const L = R.log, lines = L.filter(r => r.k === 'line');
const first = id => lines.find(r => r.scene === id), last = id => lines.filter(r => r.scene === id).pop();
const seq = []; lines.forEach(r => { if (seq[seq.length - 1] !== r.scene) seq.push(r.scene); });
check('the scenes come in the order of the script: launch, road, miner, ambush, Pim\'s report, the hail, the fight\'s three, the cost, the jump, the President, the last word (the ship\'s offer is Mission 2\'s first scene now)', seq.join() === 'launch,road,miner,ambush,safe,hail,fight1,unmanned,fight2,fight3,cost,jump,president,wreck', seq.join());
check('the mission is won at the end of the last word (the run reached the end of the acts)', R.result === 'won' || R.end > 0 && seq[seq.length - 1] === 'wreck', R.result + ' ' + R.end);
check('no scene was begun while another was on stage (the acts after the hail run on one into the next, by design)', R.cuts === 0, JSON.stringify(R.cutAt));
check('nothing hostile was in the mission before the miner\'s call: no wave, no ship', R.foesBefore === 0 || R.foesBefore === undefined);
check('nothing hostile came near while the launch and the road were talked', !R.foesInTalk, R.foesInTalk);
const m0 = first('miner'), mHale = lines.find(r => r.scene === 'miner' && r.who === 'Hale'), mMiner = lines.find(r => r.scene === 'miner' && r.who === 'Miner');
check('the miner\'s pirates come out with the call\'s first line (the wave starts when the scene does), not by the road', R.waveAt['0'] && Math.abs(R.waveAt['0'].t - m0.t) < 1.5, JSON.stringify([R.waveAt['0'], m0.t]));
check('they close on him and STAND OFF: never nearer than 700 px (where they wear him down) and he loses nothing until the bite', R.stand.minDist >= 700 && R.stand.minDist < 1000 && R.stand.hpLoss === 0, JSON.stringify(R.stand));
check('Pim is sent on Hale\'s line (not before): he is away within a second of it, and idle before', R.pim_away && mHale && Math.abs(R.pim_away.t - mHale.t) < 1.5 && lines.filter(r => r.t < mHale.t && r.scene === 'miner').every(r => r.pim === 'idle'), JSON.stringify([R.pim_away, mHale && mHale.t]));
check('the pirates bite on the miner\'s line, after Pim has gone, and not before', R.bitAt != null && mMiner && Math.abs(R.bitAt - mMiner.t) < 1.5 && R.bitAt > R.pim_away.t, JSON.stringify([R.bitAt, mMiner && mMiner.t]));
check('Pim flies a long way (more than a mile and a half from the transport) before anyone else comes', L.some(r => r.k === 'line' && r.scene === 'miner' && r.pimF > 1500), JSON.stringify(L.filter(r => r.scene === 'miner').map(r => r.pimF)));
const am = R.waveAt['1'], mEnd = lines.filter(r => r.scene === 'miner').pop();
check('the ambush comes only AFTER Pim is far away, and after the miner\'s scene (at least five seconds after its last line has begun)', am && am.t >= mEnd.t + 5 && (am.pimF >= 1500 || am.t - mEnd.t >= 25), JSON.stringify([am, mEnd.t]));
check('the ambush starts between scenes: none was on stage and none waited', am && am.onStage === '' && am.q === 0, JSON.stringify(am));
check('the ambush\'s first line follows the wave\'s start by a second or so', (first('ambush').t - am.t) >= 0.5 && (first('ambush').t - am.t) < 4, [first('ambush').t, am && am.t].join());
check('the miner lives: Pim saves him', R.minerAlive && R.minerHp > 0, R.minerHp);
const sf = first('safe');
check('Pim reports only when the last pirate is down (no hostile alive at his first line), and he is still on his errand', sf && sf.foes === 0 && (sf.pim === 'away' || sf.pim === 'escort') && sf.t > last('ambush').t, JSON.stringify(sf));
check('on that report Pim walks the miner home: he is escorting from then on', R.pim_escort && R.pim_escort.t >= sf.t && R.pim_escort.t - sf.t < 1.5, JSON.stringify([R.pim_escort, sf && sf.t]));
check('the hail does not begin before Pim\'s report is said, nor with a hostile alive', R.hail_quiet && R.hail_quiet.safeDone && R.hail_quiet.t > last('safe').t && R.hail_quiet.foes === 0 && R.hail_scene && R.hail_scene.foes === 0, JSON.stringify([R.hail_quiet, R.hail_scene]));
const hHale = lines.find(r => r.scene === 'hail' && r.who === 'Hale' && /^Pim\. Drop it/.test(r.text || '')); // (his call to Pim; since 11 Dec his answer to Pim's question comes first)
check('Pim is still away (with the miner, far off) when the hail begins, and nowhere near the wing', lines.find(r => r.scene === 'hail').pimF > 2500, lines.find(r => r.scene === 'hail').pimF);
check('Hale calls him in ("Pim. Drop it and get back here."): he turns back on that line, and not before', hHale && hHale.text.startsWith('Pim. Drop it') && R.pim_back && Math.abs(R.pim_back.t - hHale.t) < 1.5, JSON.stringify([R.pim_back, hHale && hHale.t]));
const pLast = lines.filter(r => r.scene === 'hail').pop();
check('he is back with the wing before the charge (within 800 px of the transport by the last line of the hail)', pLast.pimF >= 0 && pLast.pimF < 800, JSON.stringify(pLast));
check('the hail is the first beat after the report and the fight follows the hail: no scene or wave between them', seq.indexOf('safe') + 1 === seq.indexOf('hail') && seq.indexOf('hail') + 1 === seq.indexOf('fight1'), seq.join());

console.log('C. the old chatter is out of this mission');
check('no cross-chat or bark of the wingmen comes in the story\'s mission (the "is it always this quiet" exchange and the rest)', R.chatter.v === null && R.chatter.q === null, JSON.stringify(R.chatter));
const S = J(`(() => { const C = campNew(1, [], { seed: 1 }); return ['camp.say.transport', 'camp.say.sight', 'camp.say.pirate.run', 'camp.say.thanks', 'camp.say.miner.short', 'camp.say.miner.bait', 'camp.say.distress', 'camp.say.rimambush', 'camp.say.patrolleave', 'camp.say.torp.fire.name'].map(k => [k, m1flowSilence(C, k)]); })()`);
check('the old one-line radio events the scenes replace are kept quiet (under way, contact calls, the pirate running, the thanks, the price, the call, the ambush, the patrol), and the torpedo\'s own warning is not', S.every(([k, v]) => v === (k !== 'camp.say.torp.fire.name')), JSON.stringify(S));

if (TABLE) {
  const w = r => r.w || '';
  console.log('\n| time (s) | line / event | waves (miner, ambush) | hostiles | where Pim is |\n|---|---|---|---|---|');
  const pimWhere = r => { const st = r.pim != null ? r.pim : r.st; return !st || st === 'idle' ? 'with the wing' : st === 'away' ? (r.pimM >= 0 && r.pimM < 700 ? 'at the miner, ' + r.pimM + ' px off' : 'flying to the miner, ' + r.pimF + ' px from the transport') : st === 'escort' ? 'walking the miner home, ' + r.pimF + ' px from the transport' : st === 'back' ? (r.pimF < 0 ? 'back with the wing' : r.pimF < 500 ? 'back with the wing, ' + r.pimF + ' px from the transport' : 'flying back, ' + r.pimF + ' px from the transport') : st; };
  L.filter(r => r.k !== 'line' || r.who).forEach(r => {
    if (r.k === 'line') console.log(`| ${r.t.toFixed(1)} | ${r.scene}: **${r.who}** ${r.text} | ${w(r).replace(/./g, (c, i) => (i ? ' ' : '') + (c === '1' ? 'started' : 'no')).trim().replace(/ /, ' / ')} | ${r.foes} | ${pimWhere(r)} |`);
    else if (r.k === 'wave') console.log(`| ${r.t.toFixed(1)} | WAVE: ${r.w === '10' ? 'the miner\'s pirates come out' : r.w === '11' ? 'the ambush comes out of the rocks' : r.w} | ${r.w} | ${r.foes} | |`);
    else if (r.k === 'hail') console.log(`| ${r.t.toFixed(1)} | HAIL: ${r.hail} | | ${r.foes} | |`);
    else if (r.k === 'pim') console.log(`| ${r.t.toFixed(1)} | PIM: ${r.st} | | | ${r.pimF} px from the transport |`);
  });
}
console.log(failed ? `\nM1 TIMING FAIL: ${failed}` : '\nM1 TIMING PASS');
process.exit(failed ? 1 : 0);
