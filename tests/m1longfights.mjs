// smoke: the two fights of mission 1.1 last a bit longer (src/m1long.js, switch CAMP.flags.m1longfights; Troy, 12 Dec 2026: "the miner one.. keep.. the other 2.. make them a bit longer"): the ambush comes in two parts (three skiffs when one of the six is left), the mercenaries charge in two parts (the same nine: five, then four), each fight at least 1.3 times as long over four seeds, the miner's fight and every wave table untouched, the switch off and the story run bare as before, the mission still won and the transport no worse off
// Run: node tests/m1longfights.mjs   (exit code 1 on a failed check; about 40 s: eight whole missions, no key pressed)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false;`;   // mission 1.1 as the lane page plays it (the fleet orders on). THE SWITCH OF 18 DEC 2026 IS OFF HERE (?m1deploy=0, src/m1deploy.js): with it on the ambush's second part is the group from astern and the runner decides how the mercenaries come (tests/m1deploy-fights.mjs); this suite pins the long fights as they are without it
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
// today's tables, as they were before the switch (12 Dec 2026): the story's two waves, the mercenaries, the clock of the cost
const WAVES = '[{"on":{"cue":"m1distress"},"beat":"distress","victim":"dm","thanks":40,"harry":0.4,"from":[-10274.8,-7143],"ships":{"skiff":2},"prey":"miners","say":"camp.say.distress"},{"on":{"cue":"m1ambush"},"ahead":2000,"ships":{"skiff":4,"tboat":2},"goal":"convoy:t1","ambush":true,"say":"camp.say.rimambush"}]';
const REST = '[["brute","skiff","skiff","skiff","cutter","cutter","cutter","brute","brute"],55,2.2,{"distressCue":"m1distress","ambushCue":"m1ambush","minerHp":4,"standDist":800,"farK":2.4,"biteMax":30,"pimFar":1500,"ambushWait":25,"escortSide":90,"joinDist":450,"homeStop":80,"lostGone":6,"bitCap":140}]';
const tables = `[JSON.stringify(campNew(1, [], { seed: 1 }).L.waves), JSON.stringify([M1STORY.hail.fleet, M1ACTS.costAt, M1STORY.night.tough, M1STORY.timing])]`;

console.log('A. the switch, and the tables it does not touch');
{ const m = mk(); m.g.run(`{ ${LANE} }`);
  check('1 ON in the table, on in the lane, off by the address ?m1longfights=0, off where the fleet orders are not (the story run bare)', m.J(`(() => { if (typeof m1longOn !== 'function') return 'none'; const C = campNew(1, [], { seed: 1 }), v = [CAMP.flags.m1longfights, m1longOn(C)]; const was = location; location = { search: '?preview=1&m1longfights=0', pathname: was.pathname }; v.push(m1longOn(C)); location = was; CAMP.cockpit.fleetq = 0; v.push(m1longOn(C)); CAMP.cockpit.fleetq = 1; CAMP.flags.m1longfights = false; v.push(m1longOn(C)); CAMP.flags.m1longfights = true; return v.join(); })()`) === 'true,true,false,false,false');
  const on = m.J(tables), off = (() => { const o = mk(); o.g.run(`{ ${LANE} CAMP.flags.m1longfights = false; }`); return o.J(tables); })();
  check('2 the waves of the mission are today\'s, byte for byte, with the switch on and off: the miner\'s pirates (two skiffs, his fight is not touched) and the ambush\'s own six', on[0] === WAVES && off[0] === WAVES, on[0]);
  check('3 so are the mercenaries (the same nine kinds), the clock of the cost (55 s), their toughness and the story\'s timing table (the miner\'s stand-off, his hull, the bite)', on[1] === REST && off[1] === REST, on[1]);
  const src = readFileSync(ROOT + '/src/m1long.js', 'utf8');
  check('4 the new file never names the miner\'s wave or Pim\'s errand, and gives no ship of the first groups more hull (the only hull it sets is a ship of its own, as tough as the mercenaries it joins)', !/distress|\.pim\b|minerHp|m1storyBite/.test(src.replace(/^\/\/.*$/gm, '')) && src.split('maxHp').length - 1 === 2 && /m1longSpawn\(C, K\.ships, p, K\.spread, u => \{ u\.hp = u\.maxHp = /.test(src));
  check('5 nothing more comes with the mercenaries\' back four (the table: none) and the ambush\'s second part is the weakest kind only', m.J(`[Object.keys(M1LONG.mercs.ships).length, Object.keys(M1LONG.ambush.ships).join(), M1LONG.ambush.ships.skiff, M1LONG.mercs.front]`).join() === '0,skiff,3,5');
}

// a whole mission with no key pressed (Hale's fighter flies itself): for each fight when it began, when its last ship was down, how many ships it had, the transport's lowest hull in it
const play = (seed, tune) => { const m = mk(); return m.J(`(() => { ${LANE} ${tune}
  const C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C); const sec = () => +campMissionClock(C).toFixed(1), wi = C.L.waves.findIndex(w => w.beat === 'distress'), ai = C.L.waves.findIndex(w => w.ambush);
  const F = { miner: { ids: {}, n: 0 }, ambush: { ids: {}, n: 0 }, mercs: { ids: {}, n: 0 } }, o = { F, held: 0, heldShot: 0, part2: {} };
  const upd = (k, list) => { const q = F[k]; list.forEach(u => { if (!q.ids[u.id]) { q.ids[u.id] = u.kind; q.n++; } }); if (q.start == null || q.end != null) return; const f = C.by['freighter-t1']; q.tr = Math.min(q.tr, f && f.hp > 0 ? f.hp / f.maxHp : 0); if (!list.some(u => u.hp > 0)) q.end = sec(); };
  const st = k => { if (F[k].start == null) { F[k].start = sec(); F[k].tr = 1; } };
  for (let i = 0; i < 60 * 900 && !C.result; i++) {
    campStep(C, 1 / 60); C.events.length = 0; const M = C.m1, fl = (M.fleet || []).map(id => C.by[id]).filter(u => u);
    if (M.pim && M.pim.bit) st('miner'); if (C.waves[ai].started) st('ambush'); if (C.cues.hailfight != null) st('mercs');
    upd('miner', C.ships.filter(u => u.team === 'alien' && u.wave === wi)); upd('ambush', C.ships.filter(u => u.team === 'alien' && u.wave === ai)); upd('mercs', fl);
    if (M.hail === 'fight' && !M.act) { const h = fl.filter(u => u.hp > 0 && u.untargetable); o.held = Math.max(o.held, h.length); if (h.some(u => u.hp < u.maxHp)) o.heldShot++; }
    if (M.long && M.long.amb != null && o.part2.amb == null) o.part2.amb = { t: sec(), left: C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === ai && !u.m1long).length, hail: M.hail };
    if (M.long && M.long.merc != null && o.part2.merc == null) { const up = ids => ids.map(id => C.by[id]).filter(u => u && u.hp > 0); o.part2.merc = { t: sec(), front: up(M.long.split.front).length, back: up(M.long.split.back).filter(u => !u.untargetable && !u.farContact).length }; }
    if (F.mercs.start != null && F.mercs.end == null && M.act) F.mercs.end = sec();   // (the cost has begun: the fire is held, what is left is left behind)
    if (M.act && o.costAt == null) o.costAt = +(sec() - M.fightAt).toFixed(1);
    if (M.act === 'done') break;
  }
  Object.values(F).forEach(q => { q.kinds = Object.values(q.ids).sort().join(); delete q.ids; q.len = q.end != null ? +(q.end - q.start).toFixed(1) : null; });
  o.result = C.result || ''; o.end = sec(); o.hpMax = Math.max(...C.ships.filter(u => u.team === 'alien').map(u => u.maxHp), 0); return o; })()`); };
const SEEDS = [1, 2, 3, 4];
const off = SEEDS.map(s => play(s, 'CAMP.flags.m1longfights = false;')), on = SEEDS.map(s => play(s, ''));
const sum = (R, k) => R.reduce((a, r) => a + (r.F[k].len || 0), 0), row = R => R.map(r => ['miner', 'ambush', 'mercs'].map(k => r.F[k].len).join('/') + ' ' + r.result + ' ' + r.end).join('  ');
console.log('   off: ' + row(off) + '\n   on:  ' + row(on));

console.log('B. off: the fights of before');
check('1 the ambush is its six ships and no more, the mercenaries all nine at once (none held back), nothing of the second parts', off.every(r => r.F.ambush.n === 6 && r.F.mercs.n === 9 && r.held === 0 && r.part2.amb == null && r.part2.merc == null), JSON.stringify(off.map(r => [r.F.ambush.n, r.F.mercs.n, r.held])));
check('2 the cost comes 55 s into the fight (when the fight\'s own scenes are said)', off.every(r => r.costAt >= 55 && r.costAt < 58), off.map(r => r.costAt).join());

console.log('C. on: each of the two fights in two parts');
check('1 the ambush: three skiffs more (nine ships, the six of the row and three skiffs), come when one of the six was left, while the hail still waited', on.every(r => r.F.ambush.n === 9 && r.F.ambush.kinds === 'skiff,skiff,skiff,skiff,skiff,skiff,skiff,tboat,tboat' && r.part2.amb && r.part2.amb.left <= 1 && r.part2.amb.hail === 'wait'), JSON.stringify(on.map(r => [r.F.ambush.kinds, r.part2.amb])));
check('2 the mercenaries: the same nine ships, no more; four are held back out of reach while the front five charge, and none of the four is hit while it is held', on.every(r => r.F.mercs.n === 9 && r.F.mercs.kinds === off[0].F.mercs.kinds && r.held === 4 && r.heldShot === 0), JSON.stringify(on.map(r => [r.F.mercs.n, r.held, r.heldShot])));
check('3 the back four charge when the front has lost a ship (four of the five left), all four let go at once', on.every(r => r.part2.merc && r.part2.merc.front <= 4 && r.part2.merc.back === 4), JSON.stringify(on.map(r => r.part2.merc)));
check('4 the cost waits for them: never before the old 55 s, 80 s into the fight at the latest (and the scene on stage)', on.every(r => r.costAt >= 55 && r.costAt < 84), on.map(r => r.costAt).join());
check('5 no hostile ship has more hull than it had (the toughest on is the toughest off)', on.every((r, i) => r.hpMax === off[i].hpMax), JSON.stringify([on.map(r => r.hpMax), off.map(r => r.hpMax)]));

console.log('D. the lengths, the mission, the transport (four seeds, no key pressed)');
const ra = sum(on, 'ambush') / sum(off, 'ambush'), rm = sum(on, 'mercs') / sum(off, 'mercs');
check('1 the ambush, from its coming to its last ship down, is at least 1.3 times as long (and not twice)', ra >= 1.3 && ra < 2, ra.toFixed(2));
check('2 the mercenaries\' fight, from the charge to the last ship down (or the cost), is at least 1.3 times as long (and not twice)', rm >= 1.3 && rm < 2, rm.toFixed(2));
check('3 the miner\'s fight is Pim\'s, far off, and is not made longer: the same two skiffs, and over the seeds its length is within a tenth of what it was (the fights share one stream of chance, so a seed may move a second)', on.every(r => r.F.miner.n === 2 && r.F.miner.kinds === 'skiff,skiff') && Math.abs(sum(on, 'miner') / sum(off, 'miner') - 1) < 0.1, (sum(on, 'miner') / sum(off, 'miner')).toFixed(3));
check('4 every seed that was won is still won', off.every(r => r.result === 'won') && on.every(r => r.result === 'won'), JSON.stringify([off.map(r => r.result), on.map(r => r.result)]));
const lo = R => Math.min(...R.map(r => Math.min(r.F.ambush.tr, r.F.mercs.tr)));
check('5 the transport is no worse off: her lowest hull in the two fights over the seeds is not under what it was', lo(on) >= lo(off) - 0.05, [lo(on).toFixed(2), lo(off).toFixed(2)].join());
const me = R => R.reduce((a, r) => a + r.end, 0) / R.length;
check('6 the whole mission is under 45 s longer on average', me(on) - me(off) > 0 && me(on) - me(off) < 45, (me(on) - me(off)).toFixed(1));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
