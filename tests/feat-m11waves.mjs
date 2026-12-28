// smoke: 1.1: the mercenaries come in waves (src/m11waves.js, src/feat_m11waves.js; Troy, 28 Dec 2026): the switch; five stand at the hail and Arjun counts them; the waves' order, sizes and sides; the next wave is called at one left or at the time cap and appears after the quiet; never more alive than the cap; a breath is not the end; the slip and the win come once, after the last wave; off, the spawn list is today's
// Run: node tests/feat-m11waves.mjs   (exit code 1 on a failed check; about 90 s: one flight stepped by hand and two flown by the middling bot)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ m11waves: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.m11waves') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('m11waves') || {}).group") === 'foes' && J("uiText('camp.ui.tune.row.m11waves')") === '1.1: the mercenaries come in waves' && J("campTuneDefault('m11waves')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?m11waves=0' }"); const a = J("campFeatureOn('m11waves')"); g.run("location = { search: '?m11waves=1' }"); const b = J("campFeatureOn('m11waves')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.m11waves') === false);
// ---- the battle a player meets (the page's switches, the lean 1.1, the three groups on), stepped by hand: nobody shoots (a ceasefire), and the test kills who it wants ----
const PLAYED = { quickroad: 'table', duel: 'table', toughpirates: 'table', hardfight: 'table', restless: 'table', wary: 'table', harderhits: 'table', press: 'table', m11lean: 'table', fightfeel: 'table', sparks: 'table', quiet: 'table' };
const gw = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() }, PLAYED, { m11waves: 'table' }));
const HAND = `(() => { try {
  location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], { seed: 3, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
  const K = M11WAVES, R = { on: m11wavesIs(C), costAt: M1LONG.mercs.costAt, capT: M1STORY.night.capT, says: [], max: 0, acts: [], ends: 0, steps: [] };
  const f = () => C.by['freighter-t1'], foes = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact), S = () => m11wavesState(C), sec = () => +(C.t / 1000).toFixed(2);
  let hold = false, actWas = '';
  const tick = () => { if (hold) C.ceasefire = true; campStep(C, 1 / 60); C.events.forEach(e => { if (e.type === 'say') R.says.push([e.key, sec()]); if (e.type === 'end') R.ends++; }); C.events.length = 0; R.max = Math.max(R.max, C.ships.filter(u => u.team === 'alien' && u.hp > 0).length); if ((C.m1.act || '') !== actWas) { actWas = C.m1.act || ''; R.acts.push([actWas, sec()]); } };
  const run = s => { for (let i = 0; i < Math.round(s * 60); i++) tick(); }, until = (fn, most) => { for (let i = 0; i < most * 60 && !fn(); i++) tick(); return fn(); };
  const kill = n => foes().slice(0, n).forEach(u => campKill(C, u));
  const where = ids => { const u = C.by[ids[0]], t = f(), g = t.rot || 0, sd = S().side, dx = u.x - t.x, dy = u.y - t.y, me = C.cockpit ? C.by[C.cockpit.id] : null; return { deg: Math.round(sd * Math.atan2(-dx * Math.sin(g) + dy * Math.cos(g), dx * Math.cos(g) + dy * Math.sin(g)) * 180 / Math.PI), d: Math.round(Math.hypot(dx, dy)), me: me ? Math.round(Math.hypot(u.x - me.x, u.y - me.y)) : -1 }; };
  const line = id => { const L = m11wavesLine(C, { id, text: 'own', sub: 'own' }); return L.text + ' | ' + L.sub; };
  // to the hail (the three of the ambush are killed for him if the wing has not done it), and what stands there
  until(() => C.m1.hail === 'scene' || C.result, 40) || (C.ships.filter(u => u.team === 'alien' && u.hp > 0).forEach(u => campKill(C, u)), until(() => C.m1.hail === 'scene' || C.result, 40));
  run(1); R.hail = { stand: C.ships.filter(u => u.team === 'alien' && u.hp > 0).map(u => u.kind), far: C.ships.filter(u => u.team === 'alien' && u.hp > 0).every(u => u.farContact && u.untargetable), count: m1hailCount(C), arjun: (C.m1scene.lines.find(l => l && l.who === 'Arjun' && /behind him/.test(l.text)) || {}).text, grp: !!(C.m1.grp && C.m1.grp.merc), before: S() };
  until(() => C.m1.hail === 'fight' || C.result, 90); hold = true; run(0.1);
  // wave 1: the five of the hail, and nobody else
  { const s = S(), tough = M1STORY.night.tough; R.w1 = { n: s.n, total: s.total, kinds: s.ids[0].map(id => C.by[id].kind), alive: s.alive, all: foes().length, line: line('m11.fight'), where: where(s.ids[0]), unmanned: s.ids[0].map(id => !!C.by[id].unmanned), split: [C.m1.long.split.front.length, C.m1.long.split.back.length], grp: !!(C.m1.grp && C.m1.grp.merc) }; R.hp = {}; s.ids[0].forEach(id => { R.hp[C.by[id].kind] = C.by[id].maxHp / (C.by[id].unmanned ? M1STORY.unmanned.tough : 1); }); }
  // the gap rule: two left calls nobody; one left calls the next at once; it appears after the quiet; a breath with nobody alive is not the end
  kill(3); run(3); R.two = { alive: S().alive, calling: S().calling, n: S().n, says: R.says.length };
  kill(1); run(0.05); R.one = { alive: S().alive, calling: S().calling, n: S().n, says: R.says.map(x => x[0]), line: line('m11.fight'), merc: C.m1.long.merc };
  kill(1); run(5); R.breath = { alive: S().alive, n: S().n, act: C.m1.act || '', line: line('m11.slip'), clearAt: C.m1.long.clearAt != null };
  until(() => S().n === 2, 10); { const s = S(), u0 = C.by[s.ids[1][0]]; R.w2 = { gap: +((s.came[1] - s.called[1]) / 1000).toFixed(2), kinds: s.ids[1].map(id => C.by[id].kind), where: where(s.ids[1]), form: s.ids[1].every(id => C.by[id].m1hold && C.by[id].m1hold.kind === 'form'), seen: s.ids[1].every(id => !C.by[id].farContact && !C.by[id].untargetable), tough: s.ids[1].every(id => C.by[id].maxHp === R.hp[C.by[id].kind]), fleet: s.ids[1].every(id => C.m1.fleet.indexOf(id) >= 0), line: line('m11.fight') }; }
  // the time cap: nobody is killed, and the next wave is called cap s after this one came
  until(() => S().n === 3, 100); { const s = S(); R.w3 = { capS: +((s.called[2] - s.came[1]) / 1000).toFixed(2), gap: +((s.came[2] - s.called[2]) / 1000).toFixed(2), kinds: s.ids[2].map(id => C.by[id].kind), where: where(s.ids[2]), alive: s.alive }; }
  // never more than the cap: the last wave is due, and waits until there is room
  until(() => S().calling, 100); run(K.gap + 5); R.wait = { n: S().n, calling: S().calling, alive: S().alive, merc: C.m1.long.merc, would: S().alive + K.waves[3].ships.length };
  kill(S().alive + K.waves[3].ships.length - K.most); run(0.05); { const s = S(); R.w4 = { n: s.n, kinds: s.ids[3].map(id => C.by[id].kind), where: where(s.ids[3]), alive: s.alive, merc: C.m1.long.merc != null, line: line('m11.fight') }; }
  // the ending: with the last wave out and still alive, nothing; when the last is dead, the slip after the lull, once
  run(6); R.late = { act: C.m1.act || '', n: S().n }; R.costFloor = +(M1ACTS.costAt - (m1flowClock(C) - C.m1.fightAt)).toFixed(1);
  kill(99); const dead = sec(); R.own = line('m11.slip'); until(() => !!C.m1.act, 80); R.slip = { act: C.m1.act || '', after: +(sec() - dead).toFixed(2), lull: M1LONG.mercs.lull };
  hold = false; until(() => !!C.result, 120); R.result = C.result; R.why = C.why; run(3); R.says2 = R.says.map(x => x[0]); R.total = S().ids.reduce((a, b) => a + b.length, 0);
  return JSON.stringify(R); } catch (x) { return JSON.stringify({ THROWS: x.message + ' ' + String(x.stack).slice(0, 400) }); } })()`;
const H = JSON.parse(gw.run(HAND)), T = J('M11WAVES');
console.log('A. the table, and the battle it is on in');
check('the table is four waves of five, six, seven and eight (26; it was 18), each later one a ship bigger, and never more than eighteen alive', T.waves.map(w => w.ships.length).join() === '5,6,7,8' && T.most === 18 && T.left === 1 && T.gap >= 3 && T.cap >= 30, T.waves.map(w => w.ships.length));
check('the later waves are of tougher kinds: no brute in waves 2 and 3, more cutters in 3 than in 2, three brutes in the last', (c => c(1, 'brute') === 0 && c(2, 'brute') === 0 && c(2, 'cutter') > c(1, 'cutter') && c(3, 'brute') === 3)((i, k) => T.waves[i].ships.filter(x => x === k).length));
check('it is on in the lean 1.1 a player meets, and the story\'s two latest ends are later for it', H.on === true && H.costAt === T.costAt && H.capT === T.capT && !H.THROWS, H.THROWS || [H.on, H.costAt, H.capT]);
console.log('B. the hail');
check('only wave 1 stands at the hail: five, out of reach, no flank and no back of the wedge', H.hail.stand.join() === T.waves[0].ships.join() && H.hail.far && !H.hail.grp, H.hail);
check('Arjun counts what stands there: "Four more behind him."', H.hail.count === 5 && /Four more behind him\./.test(H.hail.arjun || ''), H.hail.arjun);
console.log('C. the waves, in order');
check('the fight begins as wave 1 of 4: the five of the hail charge and nobody else is on the field; the ship with nobody in it is still one of them', H.w1.n === 1 && H.w1.total === 4 && H.w1.kinds.join() === T.waves[0].ships.join() && H.w1.all === 5 && H.w1.unmanned.filter(Boolean).length === 1 && H.w1.split.join() === '5,0', H.w1);
check('the goal box says "Guard the transport" and, small, "Wave 1 of 4, 5 left"', H.w1.line === 'Guard the transport | Wave 1 of 4, 5 left', H.w1.line);
check('two left: the next wave is not called (3 s on)', H.two.alive === 2 && H.two.calling === false && H.two.n === 1 && H.two.says === 0, H.two);
check('one left: it is called at once, the radio says "A second group, coming in from the far side.", and the box counts wave 2', H.one.alive === 1 && H.one.calling === true && H.one.n === 1 && H.one.says.join() === 'camp.say.l2wave2' && H.one.line === 'Guard the transport | Wave 2 of 4, 1 left' && H.one.merc == null, H.one);
check('a breath with nobody alive is not the end: no slip, and the box still says wave 2 is coming', H.breath.alive === 0 && H.breath.n === 1 && H.breath.act === '' && H.breath.clearAt && H.breath.line === 'Guard the transport | Wave 2 of 4', H.breath);
check('wave 2 appears the quiet (' + T.gap + ' s) after its call: six, its kinds, a wedge charging the transport, to be seen and shot, as tough as every mercenary', Math.abs(H.w2.gap - T.gap) < 0.05 && H.w2.kinds.join() === T.waves[1].ships.join() && H.w2.form && H.w2.seen && H.w2.tough === true && H.w2.fleet && H.w2.line === 'Guard the transport | Wave 2 of 4, 6 left', JSON.stringify(H.w2));
check('the time cap: with nobody killed wave 3 is called ' + T.cap + ' s after wave 2 came, and appears the quiet later: seven', Math.abs(H.w3.capS - T.cap) < 0.05 && Math.abs(H.w3.gap - T.gap) < 0.05 && H.w3.kinds.join() === T.waves[2].ships.join() && H.w3.alive === 13, H.w3);
check('never more than the cap: the last wave is due but 13 and 8 would be 21, so it waits', H.wait.n === 3 && H.wait.calling === true && H.wait.would === 21 && H.wait.merc == null, H.wait);
check('with room made (three killed) it comes at once: eight, and now the story may end', H.w4.n === 4 && H.w4.kinds.join() === T.waves[3].ships.join() && H.w4.alive === 18 && H.w4.merc === true, H.w4);
check('no more than eighteen hostiles were ever alive', H.max <= T.most && H.max === 18, H.max);
{ const d = [H.w1.where.deg, H.w2.where.deg, H.w3.where.deg, H.w4.where.deg], apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  check('each wave comes from its own side: wave 1 off one bow, wave 2 abaft the other beam, wave 3 astern on wave 1\'s side, wave 4 off the other bow (every two at least 60 degrees apart)', d[0] > 25 && d[0] < 85 && Math.abs(d[1] + 110) < 8 && Math.abs(d[2] - 150) < 8 && Math.abs(d[3] + 30) < 8 && [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].every(([a, b]) => apart(d[a], d[b]) >= 60), d);
  check('a later wave appears far off: 1,900 px or more from the transport, and not near the fighter he flies', [H.w2, H.w3, H.w4].every(w => w.where.d >= 1900 && w.where.me >= T.clear), [H.w2.where, H.w3.where, H.w4.where]); }
console.log('D. the ending comes once, after the last wave');
check('with the last wave out and alive nothing ends', H.late.act === '' && H.late.n === 4, H.late);
check('when the last of them is dead the box is its own again, and the slip to Ceres begins after the story\'s lull, not before', H.own === 'own | own' && H.slip.act === 'jump' && H.slip.after >= H.slip.lull - 0.05 && H.slip.after <= Math.max(H.slip.lull, H.costFloor) + 1.5, [H.slip, H.costFloor]);
check('the acts play once each in their order, the mission is won by the delivery, and the end is said once', H.acts.map(a => a[0]).filter(a => a === 'jump').length === 1 && H.acts[0][0] === 'jump' && new Set(H.acts.map(a => a[0])).size === H.acts.length && H.result === 'won' && H.why === 'deliver' && H.ends === 1, JSON.stringify([H.acts, H.result, H.why, H.ends]));
check('the radio spoke once a wave: the second group, the third, the last reserves; 26 mercenaries came in all', H.says2.filter(k => /l2wave2|l3wave3/.test(k)).join() === 'camp.say.l2wave2,camp.say.l2wave2b,camp.say.l3wave3' && H.total === 26, [H.says2, H.total]);

// ---- flown by the middling bot (tools/m1deploy-bot.mjs), the switch on and off ----
const BOT = { page: true, duel: true, tough: true, hard: true, restless: true, wary: true, harder: true, press: true, quick: true };
const WATCH = { pre: `X = { born: [], max: 0, ends: 0, acts: [], seen: {}, w: null, low: [] }; let aw = '';`,
  each: `{ const al = C.ships.filter(u => u.team === 'alien' && u.hp > 0); X.max = Math.max(X.max, al.length); al.forEach(u => { if (!X.seen[u.id]) { X.seen[u.id] = 1; X.born.push(u.kind); } }); C.events.forEach(e => { if (e.type === 'end') X.ends++; }); if ((C.m1.act || '') !== aw) { aw = C.m1.act || ''; X.acts.push([aw, Math.round(C.t / 100) / 10, al.length]); } const s = typeof m11wavesState === 'function' ? m11wavesState(C) : null; if (s) { if (s.calling && X.low.length < s.n) X.low.push([s.alive, Math.round((C.t - s.came[s.n - 1]) / 1000)]); X.w = { n: s.n, came: s.came.map(t => Math.round(t / 100) / 10), sizes: s.ids.map(a => a.length) }; } }` };
const on = m1deployPlay(2, 'middling', Object.assign({}, BOT, WATCH, { game: Object.assign({}, PLAYED, { m11waves: 'table' }) }));
const off = m1deployPlay(2, 'middling', Object.assign({}, BOT, WATCH, { game: Object.assign({}, PLAYED, { m11waves: 'table' }), addr: '&m11waves=0' }));
const plain = m1deployPlay(2, 'middling', Object.assign({}, BOT, WATCH, { game: PLAYED }));
console.log('E. a flight by the middling bot, the switch on');
check('he wins it by the delivery, and the end is said once', on.result === 'won' && on.why === 'deliver' && on.x.ends === 1, [on.result, on.why, on.t, on.x.ends]);
check('the four waves came in order, five, six, seven and eight, after the three of the ambush', !!on.x.w && on.x.w.n === 4 && on.x.w.sizes.join() === '5,6,7,8' && on.x.w.came.every((t, i, a) => !i || t > a[i - 1]) && on.x.born.length === 3 + 26, on.x.w);
check('each later wave was called at one left or fewer, or at the time cap', on.x.low.length === 3 && on.x.low.every(([alive, since]) => alive <= T.left || since >= T.cap), on.x.low);
check('never more hostiles alive than today\'s opening rush', on.x.max <= T.most, on.x.max);
check('the slip came after the last wave, with nobody of it left alive, and the acts ran once each', on.x.acts.length >= 2 && on.x.acts[0][0] === 'jump' && new Set(on.x.acts.map(a => a[0])).size === on.x.acts.length && on.x.acts[0][1] > on.x.w.came[3] && on.x.acts[0][2] === 0, JSON.stringify(on.x.acts));
console.log('F. the switch off is today\'s mission');
const TODAY = 'skiff,skiff,skiff,brute,skiff,skiff,skiff,cutter,cutter,cutter,brute,brute,skiff,cutter,skiff,cutter,skiff,skiff,cutter,skiff,skiff';
check('?m11waves=0: no waves are made, and the spawn list is today\'s: the three of the ambush, then eighteen at the hail, all at once', off.x.w === null && off.x.born.join() === TODAY && off.x.max === 18, [off.x.born.join(), off.x.max]);
check('and that flight is the flight of a game that never heard of the switch: the same end, second, hulls and births', JSON.stringify([off.result, off.t, off.frMin, off.me, off.x.born, off.x.acts]) === JSON.stringify([plain.result, plain.t, plain.frMin, plain.me, plain.x.born, plain.x.acts]), [off.t, plain.t]);
check('on, the mission is longer than off', on.t > off.t, [on.t, off.t]);
check('nothing was said on the hand-stepped game\'s error console', gw.errors.length === 0, gw.errors.join(' | '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
