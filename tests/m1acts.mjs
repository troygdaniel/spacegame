// smoke: Mission 1's new story after the hail (play lane only, src/m1acts.js): the cost (a torpedo, Blake in its path, held off until his last line), the jump (the flash takes the mercenaries), the President, the last word, and the mission won as a delivery is
// Card space-game-night-8dec (7-GEN, 8 Dec 2026). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound; the engine's half is tests/m1hail.mjs and the radio scenes' tests/m1flow.mjs. The engine is played here by a stand-in that says each line in turn.
// Run: node tests/m1acts.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 800) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

console.log('A. the acts are data');
const AC = J('M1ACTS.acts'), SH = J('M1ACTS.shots'), HS = J('M1STORY.hail.shots');
check('the acts come in order: the cost, the jump, the President, the last word (the ship\'s offer moved to the start of Mission 2, Troy 11 Dec)', Object.keys(AC).join() === 'cost,jump,president,wreck' && AC.cost.next === 'jump' && AC.jump.next === 'president' && AC.president.next === 'wreck' && AC.wreck.next === '' && !AC.ship, Object.keys(AC).join());
const all = Object.values(AC).flatMap(a => a.lines);
check('every line has a speaker of the cast and words, or is a silence with a length; every shot a line names is in a table', all.every(l => l.pause != null ? typeof l.pause === 'number' : ['Arjun', 'Hale', 'Noor', 'Pim', 'Vance', 'Blake', 'Mercs', 'President'].indexOf(l.who) >= 0 && l.text.length > 3) && all.every(l => !l.shot || SH[l.shot] || HS[l.shot]) && Object.values(AC).every(a => SH[a.shot] || HS[a.shot]), '');
const voices = new URL('../m1voices/index.js', import.meta.url).pathname;
check('every line has a recording in the index when the folder is there (it is untracked: absent on a clean checkout, and then the lines are read)', !existsSync(voices) || (() => { const A = JSON.parse(readFileSync(voices, 'utf8').slice('window.M1AUDIO='.length).replace(/;\s*$/, '')); return all.filter(l => l.who).every(l => A[l.who + '|' + l.text]); })());
check('no word of the acts is in the game\'s own text tables', (() => { const tx = src('src/contenttables.js'); return all.filter(l => l.who).every(l => tx.indexOf(l.text) < 0); })());

console.log('B. the acts on a real battle');
const B = J(`(() => {
  CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = {}; campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); C.m1engine = true;
  const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true);
  const eng = { id: '', i: -1, t: 0 };
  const engine = (dt, per) => { const d = C.m1scene; if (!d || d.done) return; if (eng.id !== d.id) { eng.id = d.id; eng.i = -1; eng.t = 1e9; } eng.t += dt; const cur = d.lines[eng.i], need = eng.i < 0 ? 0.2 : cur.pause != null ? cur.pause : per; if (eng.t >= need) { eng.i++; eng.t = 0; if (eng.i >= d.lines.length) { d.done = true; return; } d.now = d.lines[eng.i]; d.i = eng.i; } };
  const step = (secs, per) => { for (let i = 0; i < secs * 30; i++) { campStep(C, 1 / 30); engine(1 / 30, per || 3); } };
  let guard = 0; while (C.m1.hail !== 'scene' && guard++ < 600) campStep(C, 1 / 30); o.hail = C.m1.hail;
  C.m1scene.done = true; C.m1scene.skipped = true; step(4); o.afterHail = C.m1.hail; o.fightAt = C.m1.fightAt != null;
  const blake = () => C.ships.find(u => u.kind === 'bodyguard' && u.cname === 'Blake'), vance = () => C.ships.find(u => u.kind === 'bodyguard' && u.cname === 'Vance'), fr = () => C.by['freighter-t1'];
  o.blake0 = !!blake() && blake().deathless === true; o.hostiles0 = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; const fhp0 = fr().hp;
  // the radio scenes of the fight come first: nothing of the acts before a minute and while they are said
  C.m1.flow.q.length = 0; C.m1.flow.cur = ''; C.m1scene = { id: 'x', lines: [], done: true }; ['fight1', 'fight2', 'fight3'].forEach(k => { C.m1.flow.done[k] = true; }); // (the fight's radio scenes are said)
  C.m1.fightAt = m1flowClock(C) - 20; step(2); o.early = C.m1.act || '';
  C.m1.fightAt = m1flowClock(C) - 56; step(0.5); o.costOn = { act: C.m1.act, cine: !!(C.m1cine && C.m1cine.on), ceasefire: C.ceasefire === true, stickTaken: C.cockpit === null || C.cockpit === undefined, scene: C.m1scene.id };
  // line 0: the torpedo comes
  while (!C.m1.torp && guard++ < 3000) step(0.2); const t = () => C.by[C.m1.torp]; o.torp = { id: !!C.m1.torp, dist: Math.round(Math.hypot(t().x - fr().x, t().y - fr().y)), from: t().from };
  let held = 0, maxGoSp = 0, minHold = 1e9, blakeMoved = 0, bpos0 = { x: blake().x, y: blake().y }; const fpos0 = { x: fr().x, y: fr().y }; o.rivals = C.L.rivals.length; o.leaderBonus = (C.L.bonus || []).some(b => b.type === 'rival');
  const idxGo = AC_COST.findIndex(l => l.do === 'go'), idxBlock = AC_COST.findIndex(l => l.do === 'block');
  // play lines up to the release: the torpedo is held, Blake stands in its way
  let n = 0; while (C.m1scene.id === 'cost' && eng.i < idxGo && n++ < 3000) { step(0.1); if (eng.i >= idxBlock && blake()) { const p = m1actBlockPoint(C); if (p) minHold = Math.min(minHold, Math.round(Math.hypot(blake().x - p.x, blake().y - p.y))); } }
  o.beforeGo = { i: eng.i, torpAlive: !!t() && !t().dead, d: Math.round(Math.hypot(t().x - fr().x, t().y - fr().y)), blake: !!blake(), blakeHold: !!blake().m1hold, minHold, deathless: blake().deathless };
  // the release and the blast: within seconds Blake is dead and the torpedo is gone and the transport is whole
  n = 0; const bid = blake().id; while (C.m1.torpDone !== true && n++ < 600) step(0.1); o.blast = { done: C.m1.torpDone === true, t: +(C.m1.goT || 0).toFixed(1), blake: C.ships.some(u => u.id === bid && u.hp > 0), torp: !!t() && !t().dead, fr: fr() ? fr().hp >= fhp0 - 1 : false, blastAt: !!C.m1.blast, vance: !!vance() };
  // the rest of the cost, then the jump
  n = 0; while (C.m1.act === 'cost' && n++ < 3000) step(0.2); o.afterCost = C.m1.act;
  n = 0; while (!(C.m1fx && C.m1fx.kind === 'slip') && n++ < 3000) step(0.1); o.slipOn = !!C.m1fx; o.hostilesAtSlip = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; o.frMovedCost = Math.round(Math.hypot(fr().x - fpos0.x, fr().y - fpos0.y)); o.spool = { go: C.m1.slip && C.m1.slip.go, sp: C.m1fx && C.m1fx.sp };
  n = 0; while (!C.m1.slipped && n++ < 600) step(0.1); o.hostilesAfter = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; o.torpAfter = C.torpedoes.filter(x => !x.dead).length;
  n = 0; while (C.m1.act === 'jump' && n++ < 3000) step(0.2); o.afterJump = C.m1.act; o.slipPhaseAtActEnd = C.m1.slip.phase; n = 0; while (C.m1.slip.phase !== 'done' && n++ < 600) step(0.1); o.fxAfterJump = C.m1fx; o.frMoved = Math.round(Math.hypot(fr().x - fpos0.x, fr().y - fpos0.y)); o.slipDone = C.m1.slip.phase; o.dCeres = Math.round(Math.hypot(fr().x - fr().dest.x, fr().y - fr().dest.y)); o.runLen = C.m1.slip.plan.D; o.carrierGap = Math.round(Math.hypot(C.carrier.x - fr().x, C.carrier.y - fr().y));
  const seq = [C.m1.act]; n = 0; while (C.m1.act !== 'done' && n++ < 9000) { step(0.2); if (seq[seq.length - 1] !== C.m1.act) seq.push(C.m1.act); } o.seq = seq.join(); o.fx = C.m1fx;
  step(0.5); o.end = { act: C.m1.act, cine: C.m1cine.on, ceasefire: C.ceasefire, stick: C.cockpit ? C.cockpit.id : null, cam: C.m1cam, delivered: C.delivered, result: C.result, why: C.why };
  step(3); o.result = C.result; o.why = C.why;
  return o; })()`.replaceAll('AC_COST', 'M1ACTS.acts.cost.lines'));
check('the fight is on after the hail (Blake is alive and cannot be lost yet) and the acts do not come in the first minute of it', B.afterHail === 'fight' && B.fightAt && B.blake0 && B.early === '', JSON.stringify([B.afterHail, B.blake0, B.early]));
check('a minute into the fight the cost begins: the bars are in, the stick is taken, the fire is held', B.costOn.act === 'cost' && B.costOn.cine && B.costOn.ceasefire && B.costOn.stickTaken && B.costOn.scene === 'cost', JSON.stringify(B.costOn));
check('the torpedo comes at the transport from out of reach (about three thousand px), fired by no boat', B.torp.id && B.torp.dist > 2400 && B.torp.dist < 3300 && B.torp.from === 'm1', JSON.stringify(B.torp));
check('it is held off until Blake\'s last line (it has not come closer than the hold, his post is still safe) and Blake has left his post to stand in its way, alive', B.beforeGo.torpAlive && B.beforeGo.d > 200 && B.beforeGo.blake && B.beforeGo.blakeHold && B.beforeGo.minHold < 60, JSON.stringify(B.beforeGo));
check('on his last line it is let go and Blake takes it: within seconds he is dead, the torpedo is gone, the transport is whole, and Vance is alive', B.blast.done && B.blast.t < 8 && !B.blast.blake && !B.blast.torp && B.blast.fr && B.blast.blastAt && B.blast.vance, JSON.stringify(B.blast));
check('the jump follows the cost; its slip is a run, not a flash: the mercenaries (and every torpedo) are left behind and gone before it is over', B.afterCost === 'jump' && B.slipOn && B.hostilesAtSlip > 0 && B.hostilesAfter === 0 && B.torpAfter === 0, JSON.stringify([B.afterCost, B.slipOn, B.hostilesAtSlip, B.hostilesAfter, B.torpAfter]));
check('the transport holds where she is under the cost (she does not go on down the road and arrive in the middle of it), and the old road\'s pirate leader and its bonus are gone', B.frMovedCost < 60 && B.rivals === 0 && B.leaderBonus === false, JSON.stringify([B.frMovedCost, B.rivals, B.leaderBonus]));
check('the slip is a fast trip along the road: the transport has gone the whole road that was left (thousands of px) and stopped short of Ceres (not at its door: the arrival is the mission\'s end), the cruiser is still with her, and the run\'s picture is cleared when it is over', B.slipDone === 'done' && B.runLen > 3000 && Math.abs(B.frMoved - B.runLen) < 120 && B.dCeres > 400 && B.dCeres < 650 && B.carrierGap < 950 && B.fxAfterJump === null, JSON.stringify([B.slipDone, B.runLen, B.frMoved, B.dCeres, B.carrierGap, B.fxAfterJump]));
check('then the President and the last word, in order', B.afterJump === 'president' && B.seq === 'president,wreck,done', B.seq);
check('at the end the bars lift, the fire is let go, the stick is his again (or the mission is already won and the card has the screen), the camera is home, and the mission is won as a delivery is', B.end.act === 'done' && B.end.cine === false && B.end.ceasefire === false && (B.end.stick || B.end.result === 'won') && B.end.cam === null && B.end.delivered === 1 && B.result === 'won', JSON.stringify([B.end, B.result, B.why]));

const S = J(`(() => {
  CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = {}; campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); C.m1engine = true;
  const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true);
  let guard = 0; while (C.m1.hail !== 'scene' && guard++ < 600) campStep(C, 1 / 30); C.m1scene.done = true; C.m1scene.skipped = true; for (let i = 0; i < 120; i++) campStep(C, 1 / 30);
  C.m1.flow.q.length = 0; C.m1.flow.cur = ''; C.m1scene = { id: 'x', lines: [], done: true }; ['fight1', 'fight2', 'fight3'].forEach(k => { C.m1.flow.done[k] = true; }); C.m1.fightAt = m1flowClock(C) - 56; for (let i = 0; i < 20; i++) campStep(C, 1 / 30); o.act = C.m1.act;
  // Enter in the cost (the engine ends the scene and says skipped): what it was for is done at once
  C.m1scene.done = true; C.m1scene.skipped = true; for (let i = 0; i < 5; i++) campStep(C, 1 / 30);
  o.afterSkip = { act: C.m1.act, blake: C.ships.some(u => u.cname === 'Blake' && u.hp > 0), torp: C.torpedoes.filter(t => !t.dead).length, blast: !!C.m1.blast };
  C.m1scene.done = true; C.m1scene.skipped = true; for (let i = 0; i < 5; i++) campStep(C, 1 / 30); o.afterJumpSkip = { act: C.m1.act, hostiles: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length };
  for (let k = 0; k < 4; k++) { C.m1scene.done = true; C.m1scene.skipped = true; for (let i = 0; i < 5; i++) campStep(C, 1 / 30); } o.end = C.m1.act; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); o.result = C.result;
  return o; })()`);
check('Enter skips an act and what it was for is done at once: the skipped cost has Blake dead and the torpedo gone, the skipped jump has no mercenary left, and the others pass; the mission is still won', S.act === 'cost' && S.afterSkip.act === 'jump' && !S.afterSkip.blake && S.afterSkip.torp === 0 && S.afterSkip.blast && S.afterJumpSkip.act === 'president' && S.afterJumpSkip.hostiles === 0 && S.end === 'done' && S.result === 'won', JSON.stringify(S));
const H = J(`(() => {
  CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = {}; campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); // (no engine in the page: C.m1engine is not set)
  for (let i = 0; i < 30 * 400 && !C.result; i++) { const f = C.by['freighter-t1']; if (f && !C.m1.act) f.hp = Math.max(f.hp, 1e5); /* (nobody flies: the mercenaries would have her) */ campStep(C, 1 / 30); const M = C.m1; if (M.hail === 'scene' && C.m1scene && !C.m1scene.done && M.cineT > 12) C.m1scene.done = true; }
  o.result = C.result; o.why = C.why; o.blake = C.ships.some(u => u.cname === 'Blake' && u.hp > 0); o.cues = ['blaketorp', 'blakeram', 'blakedead', 'slip', 'slipped'].every(k => C.cues[k] != null); o.act = C.m1.act; o.hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length; o.t = Math.round(C.t / 1000); return o; })()`);
check('with no engine in the page (a headless run: the bots, the node tests) the battle tells the scenes line by line itself, so every order is still given: Blake is lost to the torpedo, the slip takes the mercenaries, the cues of the cost are set in order, and the mission is won', H.result === 'won' && !H.blake && H.cues && H.act === 'done' && H.hostiles === 0, JSON.stringify(H));
check('the acts, the flow and the effects have their own script tags, before the engine', /m1acts\.js"><\/script>\s*<script src="src\/m1flow\.js"><\/script>\s*<script src="src\/m1fx\.js"><\/script>\s*<script src="src\/m1scene\.js">/.test(src('index.html')));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nall checks passed');
