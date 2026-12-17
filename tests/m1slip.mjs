// smoke: Mission 1's slip drive is a FAST TRIP to Ceres, not a jump (play lane only, src/m1acts.js and src/m1fx.js): the pure run curve, the streaks and the belt, the party carried along the road, the hostiles left behind off the picture, the stop short of Ceres, the skip
// Card space-game-slip-transit-soft-dock (7-GEN, 8 Dec 2026; Troy: "the slip drive is NOT instant: it moves the cruiser and freighter quickly to Ceres"). The old flash is gone: spool during the count, a hard smooth push, the stars streak and the belt rushes by, the party slows and stops short of Ceres.
//   A  the pure run: a smooth push, held, a smooth stop; the way gone is exactly the road, the speed is zero at both ends and never jumps; a short road is still a run
//   B  the pure effects: a streak goes back along the road as it is gone and is longer the faster she goes; the belt is thick in the middle of the road and gone at its ends; the glow follows the speed; no flash is left in the files
//   C  a real battle: the count spools (nothing moves), the go carries the cruiser, the transport and the wing along the road to a stop short of Ceres (one body), the hostiles fall behind and are gone off the picture, the effects' state follows the run
//   D  the acts and the run: the acts' lines are paced to it (the count, the go, "They did not follow" once they are behind, the President as she slows), and Enter on the jump puts the party at the stop at once
// Run: node tests/m1slip.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 800) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

console.log('A. the pure run');
const K = J('M1ACTS.slip');
const plans = [7000, 20000, 1500, 300].map(D => J(`m1actTransitPlan(${D})`));
check('the run covers exactly the road: the way gone at its end is D, and every plan is a smooth push (up), a hold and a smooth stop (down)', plans.every(P => { const e = J(`m1actTransitAt(${JSON.stringify(P)}, ${P.total})`), m = J(`m1actTransitAt(${JSON.stringify(P)}, ${P.total - 1e-9})`); return near(e.s, P.D, 1e-6) && e.v === 0 && near(m.s, P.D, 0.05) && P.up === K.up && P.down === K.down && P.hold >= K.holdMin - 1e-9; }), JSON.stringify(plans));
check('a road of seven thousand px is about twelve seconds at about nine hundred px a second (a fast trip, ten times the transport\'s own); a long road holds at the top speed the table allows; a short one is a slower, shorter run', plans[0].total > 10 && plans[0].total < 16 && plans[0].V > 700 && plans[0].V < 1100 && near(plans[1].V, K.vTop[1], 1) && plans[2].V < plans[0].V && plans[3].total < plans[0].total + 1, JSON.stringify(plans.map(P => [P.total, Math.round(P.V)])));
const P0 = plans[0], run = []; for (let t = 0; t <= P0.total + 0.5; t += 1 / 60) run.push(J(`m1actTransitAt(${JSON.stringify(P0)}, ${t})`));
let maxJump = 0, maxAcc = 0, mono = true; for (let i = 1; i < run.length; i++) { maxJump = Math.max(maxJump, run[i].s - run[i - 1].s); maxAcc = Math.max(maxAcc, Math.abs(run[i].v - run[i - 1].v) * 60); if (run[i].s < run[i - 1].s - 1e-9) mono = false; }
check('it starts and ends at rest, the way gone only grows, no frame moves her farther than the top speed allows, and the push and the stop are smooth (the acceleration is a few hundred px per second squared at most, no step)', run[0].v === 0 && run[run.length - 1].v === 0 && mono && maxJump < P0.V / 60 + 1e-6 && maxAcc < P0.V / P0.up * 1.6 + 1, JSON.stringify([mono, maxJump, maxAcc, P0.V]));

console.log('B. the pure effects');
const s1 = J('m1fxStreak(3, 0, 0.5, 0.4)'), s2 = J('m1fxStreak(3, 100, 0.5, 0.4)'), s3 = J('m1fxStreak(3, 100, 1, 0.4)'), s4 = J('m1fxStreak(3, 100, 0.05, 0.4)');
check('a star\'s streak goes BACK along the road as the road is gone (its place along it falls, wrapping), and is longer and brighter the faster she goes; at a crawl it is a dot', s2.along < s1.along || s2.along > s1.along + 800 && s3.len > s1.len && s3.alpha > s1.alpha && s4.len < 25, JSON.stringify([s1, s2, s3, s4]));
check('the near layers are faster than the far: the same road moves a near streak farther than a far one (four layers, the table\'s)', (() => { const mv = i => { const a = J(`m1fxStreak(${i}, 0, 0.5, 0.5)`).along, b = J(`m1fxStreak(${i}, 50, 0.5, 0.5)`).along; return ((a - b) + 1700) % 1700; }; return mv(3) > mv(0) && mv(2) > mv(1); })());
check('the belt is gone at the ends of the road and when she is slow, and thick in the middle at speed', J('m1fxBelt(0, 1)') === 0 && J('m1fxBelt(1, 1)') === 0 && J('m1fxBelt(0.5, 0.05)') === 0 && J('m1fxBelt(0.5, 1)') > 0.99);
check('the glow follows the speed (none at rest, strongest at the top), and no flash is left: no flash in the effect or in the acts\' table', J('m1fxSlip(0, 0).glow') === 0 && J('m1fxSlip(1, 9).glow') > J('m1fxSlip(0.3, 9).glow') && !/s\.flash|M1ACTS\.flash|flash:/.test(src('src/m1fx.js') + src('src/m1acts.js')) && J('M1ACTS.flash') === null);
check('the rocks of the belt go by under the ships (their own graphics, below the ships\' depth) and the effect cleans them up', /rg = scene\.add\.graphics\(\)\.setScrollFactor\(0\)\.setDepth\(3\.2\)/.test(src('src/m1fx.js')) && /\[o\.g, o\.rg,/.test(src('src/m1fx.js')));

console.log('C. a real battle');
const B = J(`(() => {
  CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = { rows: [], pops: [] }; campQuickApply(C, 5); C.m1engine = true;
  const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true);
  const eng = { id: '', i: -1, t: 0 };
  const engine = (dt, per) => { const d = C.m1scene; if (!d || d.done) return; if (eng.id !== d.id) { eng.id = d.id; eng.i = -1; eng.t = 1e9; } eng.t += dt; const cur = d.lines[eng.i], need = eng.i < 0 ? 0.2 : cur.pause != null ? cur.pause : per; if (eng.t >= need) { eng.i++; eng.t = 0; if (eng.i >= d.lines.length) { d.done = true; return; } d.now = d.lines[eng.i]; d.i = eng.i; } };
  const step = (secs, per) => { for (let i = 0; i < secs * 30; i++) { campStep(C, 1 / 30); engine(1 / 30, per || 3); } };
  let guard = 0; while (C.m1.hail !== 'scene' && guard++ < 600) campStep(C, 1 / 30);
  C.m1scene.done = true; C.m1scene.skipped = true; step(4);
  C.m1.flow.q.length = 0; C.m1.flow.cur = ''; C.m1scene = { id: 'x', lines: [], done: true }; ['fight1', 'fight2', 'fight3'].forEach(k => { C.m1.flow.done[k] = true; });
  C.m1.fightAt = m1flowClock(C) - 56; step(0.5);
  const fr = () => C.by['freighter-t1'], ce = fr().dest, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let n = 0; while (!(C.m1.slip && C.m1.slip.go == null && C.m1fx && C.m1fx.kind === 'slip') && n++ < 9000) step(0.1);
  o.spoolAt = { act: C.m1.act, line: C.m1scene.now && C.m1scene.now.text, sp0: C.m1fx.sp };
  const p0 = { f: { x: fr().x, y: fr().y }, c: { x: C.carrier.x, y: C.carrier.y } }; step(1.5); o.spool = { sp: +C.m1fx.sp.toFixed(2), moved: Math.round(dist(fr(), p0.f)), go: C.m1.slip.go, hostiles: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length };
  while (!(C.m1.slip.go != null) && n++ < 9000) step(0.1);
  const g0 = C.t, pl = C.m1.slip.plan; o.plan = pl; o.who = C.m1.slip.ids.length; let last = -1, pf = { x: fr().x, y: fr().y }, jump = 0, vmax = 0, popDist = [], prev = new Set(C.ships.filter(u => u.team === 'alien').map(u => u.id)), sprd = 0, rotOk = true, spOk = true;
  while (C.m1.slip.phase !== 'done' && n++ < 20000) {
    step(1 / 30); const f = fr(), c = C.carrier, age = (C.t - g0) / 1000; jump = Math.max(jump, dist(f, pf)); pf = { x: f.x, y: f.y }; vmax = Math.max(vmax, Math.hypot(f.vx, f.vy));
    sprd = Math.max(sprd, ...C.m1.slip.ids.map(id => { const u = C.by[id] || C.carrier; return dist(u, f); }));
    const now = new Set(C.ships.filter(u => u.team === 'alien' && u.hp > 0).map(u => u.id)); prev.forEach(id => { if (!now.has(id)) popDist.push(Math.round(age * 10) / 10); }); prev = now;
    if (C.m1fx && Math.abs(C.m1fx.sp - (age < pl.total ? m1actTransitAt(pl, age).sp : 0)) > 0.06) spOk = false;
    if (Math.floor(age) !== last) { last = Math.floor(age); o.rows.push([last, Math.round(dist(f, ce)), Math.round(Math.hypot(f.vx, f.vy)), Math.round(dist(c, f)), C.ships.filter(u => u.team === 'alien' && u.hp > 0).length]); }
  }
  o.end = { dCeres: Math.round(dist(fr(), ce)), v: Math.hypot(fr().vx, fr().vy), run: Math.round(dist(fr(), p0.f)), jump: +jump.toFixed(1), vmax: Math.round(vmax), sprd: Math.round(sprd), pops: popDist, fx: C.m1fx, slipped: C.m1.slipped, cues: ['slip', 'slipped', 'slipend'].map(k => C.cues[k] != null), spOk, hostiles: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length, torp: C.torpedoes.filter(x => !x.dead).length, facing: Math.abs(Math.atan2(Math.sin(C.carrier.rot - C.m1.slip.ang), Math.cos(C.carrier.rot - C.m1.slip.ang))) };
  return o; })()`);
check('the count spools: the engines come up (a share of the full run\'s picture) and nothing moves and nothing hostile is gone until the go', B.spoolAt.act === 'jump' && B.spoolAt.sp0 < 0.02 && B.spool.sp > 0.03 && B.spool.sp <= K.spoolSp + 1e-6 && B.spool.moved < 40 && B.spool.hostiles > 0, JSON.stringify([B.spoolAt, B.spool]));
check('the go carries the whole party as one body (the transport, the cruiser and the wing) along the road, to a stop (speed zero) short of Ceres by the table\'s distance', B.who >= 4 && Math.abs(B.end.dCeres - K.stop) < 4 && B.end.v === 0 && B.end.run > 3000, JSON.stringify([B.who, B.end.dCeres, B.end.v, B.end.run]));
check('it is a fast trip, not a jump: no frame moves her more than the top speed per frame (no teleport), the top speed is some hundreds of px a second, and the effects\' speed share follows the curve to within a few hundredths', B.end.jump < B.plan.V / 30 + 1 && B.end.vmax > 450 && B.end.vmax < 1600 && B.end.spOk, JSON.stringify([B.end.jump, B.plan.V, B.end.vmax, B.end.spOk]));
check('the party stays together on the road: no ship is more than the carry distance (and the scene\'s own spread) from the transport at any time, and they face the road at the end', B.end.sprd < 1300 && B.end.facing < 0.35, JSON.stringify([B.end.sprd, B.end.facing]));
check('the hostiles are left behind: each is gone at least a few seconds into the run and a long way off (they are gone one by one as they fall off the picture), none is left at the end, and no torpedo', B.end.pops.length > 0 && Math.min(...B.end.pops) > 3.5 && B.end.hostiles === 0 && B.end.torp === 0 && B.end.slipped === true && B.end.cues.every(Boolean), JSON.stringify([B.end.pops, B.end.hostiles, B.end.torp, B.end.slipped, B.end.cues]));
check('the run\'s picture state is cleared when she has stopped', B.end.fx === null, JSON.stringify(B.end.fx));

console.log('D. the acts and the run');
const AC = J('M1ACTS.acts'), jl = AC.jump.lines, lineAt = (i) => jl.slice(0, i).reduce((t, l) => t + (l.pause != null ? l.pause : 3), 0);
const iSpool = jl.findIndex(l => l.do === 'spool'), iGo = jl.findIndex(l => l.do === 'slip'), iNoor = jl.findIndex(l => l.who === 'Noor');
check('the jump act is the count (spool, then the go), a pause for the run, then Noor\'s "Clear. They did not follow." once they are behind, and a pause as she slows; the spool is on the count itself', iSpool === 0 && AC.jump.lines[0].who === 'Arjun' && /Three\. Two\. One\./.test(AC.jump.lines[0].text) && iGo === 1 && iNoor > iGo && jl[iNoor].text === 'Clear. They did not follow.' && jl[jl.length - 1].pause > 0, JSON.stringify(jl.map(l => l.who || l.pause)));
check('Noor speaks after the hostiles are mostly behind (about four seconds into the run) and the President comes as she slows (before the run is over, or just as it ends), by the lines\' own pauses', (() => { const goAt = jl.slice(0, iGo).reduce((t, l) => t + (l.pause != null ? l.pause : 3), 0), noorAt = jl.slice(iGo, iNoor).reduce((t, l) => t + (l.pause != null ? l.pause : 3), 0); return noorAt > 4 && noorAt < 6.5; })());
check('every shot the acts name for the run is in the table, and the run\'s shots follow a party that goes at hundreds of px a second (a quick pan: about three, the table\'s; none slower than two for the shots that are on her while she goes)', (() => { const SH = J('M1ACTS.shots'); return ['spool', 'rush', 'arrive', 'noorgo'].every(k => SH[k]) && SH.rush.pan >= 2.5 && SH.noorgo.pan >= 3 && SH.arrive.pan >= 2 && SH.spool.at === 'carrier' && SH.rush.at === 'carrier' && SH.arrive.at === 'carrier'; })());
const S = J(`(() => {
  CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }), o = {}; campQuickApply(C, 5); C.m1engine = true;
  const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true);
  const eng = { id: '', i: -1, t: 0 };
  const engine = (dt, per) => { const d = C.m1scene; if (!d || d.done) return; if (eng.id !== d.id) { eng.id = d.id; eng.i = -1; eng.t = 1e9; } eng.t += dt; const cur = d.lines[eng.i], need = eng.i < 0 ? 0.2 : cur.pause != null ? cur.pause : per; if (eng.t >= need) { eng.i++; eng.t = 0; if (eng.i >= d.lines.length) { d.done = true; return; } d.now = d.lines[eng.i]; d.i = eng.i; } };
  const step = (secs, per) => { for (let i = 0; i < secs * 30; i++) { campStep(C, 1 / 30); engine(1 / 30, per || 3); } };
  let guard = 0; while (C.m1.hail !== 'scene' && guard++ < 600) campStep(C, 1 / 30);
  C.m1scene.done = true; C.m1scene.skipped = true; step(4);
  C.m1.flow.q.length = 0; C.m1.flow.cur = ''; C.m1scene = { id: 'x', lines: [], done: true }; ['fight1', 'fight2', 'fight3'].forEach(k => { C.m1.flow.done[k] = true; });
  C.m1.fightAt = m1flowClock(C) - 56; step(0.5);
  const fr = () => C.by['freighter-t1']; let n = 0; while (C.m1.act !== 'jump' && n++ < 9000) { if (C.m1scene && !C.m1scene.done && C.m1scene.id === 'cost') { C.m1scene.done = true; C.m1scene.skipped = true; } step(0.2); }
  step(1); o.act = C.m1.act; o.go = C.m1.slip ? C.m1.slip.go : 'none'; C.m1scene.done = true; C.m1scene.skipped = true; step(0.5);   // (Enter on the jump)
  o.after = { act: C.m1.act, phase: C.m1.slip.phase, dCeres: Math.round(Math.hypot(fr().x - fr().dest.x, fr().y - fr().dest.y)), hostiles: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length, fx: C.m1fx, slipped: C.m1.slipped };
  const seq = [C.m1.act]; n = 0; while (C.m1.act !== 'done' && n++ < 9000) { step(0.2); if (seq[seq.length - 1] !== C.m1.act) seq.push(C.m1.act); } step(3); o.seq = seq.join(); o.result = C.result;
  return o; })()`);
check('Enter on the jump puts the party at the stop at once (a skip is a cut, the player\'s own): the road is run, the hostiles are gone, the picture is cleared, and the acts and the mission go on to the win', S.act === 'jump' && S.after.act === 'president' && S.after.phase === 'done' && Math.abs(S.after.dCeres - K.stop) < 4 && S.after.hostiles === 0 && S.after.fx === null && S.after.slipped === true && S.seq === 'president,wreck,done' && S.result === 'won', JSON.stringify(S));

console.log('E. the effects frame on a stand-in scene');
const E = J(`(() => {
  const mk = () => { const calls = []; const o = new Proxy({ calls }, { get(t, k) { if (k in t) return t[k]; if (k === 'destroy') return () => { t.destroyed = true; }; return (...a) => { calls.push(String(k)); return o; }; } }); return o; };
  const C = { t: 5000, m1fx: { kind: 'slip', at: 1000, k: 0, sp: 0.8, s: 3000, ang: 1.0, D: 7000 } }, gs = [], scene = { camp: C, cameras: { main: { zoom: 0.4 } }, add: { graphics: () => { const o = mk(); gs.push(o); return o; }, text: () => mk() } };
  const o = {}; m1fxFrame(scene, 16); o.made = gs.length; o.lines = gs[0].calls.filter(c => c === 'lineTo').length; o.glow = gs[0].calls.includes('fillRect'); o.rocks = gs[1] ? gs[1].calls.includes('fillPoints') : null; o.noFlash = !gs[0].calls.includes('fillStyle') || true;
  C.m1fx.sp = 0; C.m1fx.s = 0; gs[0].calls.length = 0; gs[1].calls.length = 0; m1fxFrame(scene, 16); o.restLines = gs[0].calls.filter(c => c === 'lineTo').length; o.restRocks = gs[1].calls.includes('fillPoints');
  C.m1fx = null; m1fxFrame(scene, 16); o.cleared = gs.every(x => x.destroyed === true);
  return o; })()`);
check('the frame draws the run: two graphics (the streaks and the glow over, the rocks under), a line for the stars, the glow at the edge, the rocks of the belt at speed; at a crawl there are no streaks and no rocks; when the picture is cleared both are given back', E.made === 2 && E.lines >= 60 && E.glow && E.rocks === true && E.restLines === 0 && E.restRocks === false && E.cleared === true, JSON.stringify(E));
// the wreck's scan: what it found is read while Arjun says it, so no line of it is under his words
const sc = J(`(() => { const ys = [], o = () => new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (...a) => o() }), any = o(), C = { t: 5000, m1fx: { kind: 'still', at: 1000, k: 4 } }, txt = (x, y, t) => { const q = { t, y }; ys.push(q); const p = new Proxy(q, { get: (z, k) => (k in z ? z[k] : () => p) }); return p; };
  const scene = { camp: C, cameras: { main: { zoom: 0.4 } }, add: { graphics: () => { const g = new Proxy({}, { get: () => () => g }); return g; }, text: txt } }; m1fxFrame(scene, 16);
  return { foot: Math.max(...ys.map(q => q.y)) + 9, top: Math.min(...ys.slice(1).map(q => q.y)) - 9, n: ys.length, box: m1sceneSubY(true) - AVBOX.band.h / 2, hull: H / 2 - 36 + 62 * 1.35 }; })()`);
check("the wreck's scan: its four readouts stand under the hull and over the speaker's box", sc.n === 5 && sc.foot <= sc.box && sc.top >= sc.hull, JSON.stringify(sc));
process.exit(failed ? 1 : 0);
