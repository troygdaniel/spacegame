// smoke: the pirates weigh the cruiser's guns (Troy, 22 Dec 2026): a pirate fighter whose prey is under her guns stays outside her reach, flies passes along the edge and fights the fighters that come out; the ones at the edge dive in together, or while her guns are busy, and come out again; ?wary=0 is every pirate as it was, ship for ship
// Troy, from a play session (22 Dec 2026): "the enemies still fly into the cruiser's danger zone (her guns' reach) without thinking it through."
// His rule, the same day ("sounds good"): "small enemies stay outside her reach and try to draw him out, and dive in only as a group or when her guns are busy."
// The rule is src/campwary.js (campWaryOn, campWaryIs, campWaryIn, campWaryPick, campWaryFly, campWaryWhy, campWaryBusy), asked by src/camppirates.js campPirateAI; the numbers are CAMP.wary; the switch is CAMP.flags.wary.
// Run: node tests/wary.mjs   (exit code 1 on a failed check; about 40 s: two whole Mission 1s are flown by tools/m1deploy-bot.mjs)
// The real rules on the lane's mission 1.1 (the cruiser, the transport beside her, three pilots on guard) and on the page's Mission 1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
// wary: 'table' (the table's own: ON) or false (the harness's twin of ?wary=0); addr: the page's address
function mk(wary = 'table', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', wary, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60); C.events.length = 0;
    const c = window.c = C.carrier; window.R = campReach(C) + CAMP.wary.margin; window.K = CAMP.wary;
    window.dc = u => Math.round(campDist(u, c));
    /* a pirate dist px from her on the bearing brg, tough enough to be watched */
    window.foe = (kind, dist, brg) => { const u = campSpawn(C, kind, c.x + Math.cos(brg || 0) * dist, c.y + Math.sin(brg || 0) * dist); u.hp = u.maxHp = 1000; u.breakAt = 0; u.vx = 0; u.vy = 0; return u; };
    window.mine = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0);
    window.home = () => mine().forEach((f, i) => { f.x = c.x + 40 * i; f.y = c.y + 60; f.vx = 0; f.vy = 0; });   /* his fighters, all under her guns */
    window.clear = () => { C.ships.forEach(u => { if (u.team === 'alien') u.hp = 0; }); C.ships = C.ships.filter(u => u.hp > 0); C.wary = null; C.turrets.forEach(tu => { tu.target = ''; }); C.events.length = 0; home(); };
    /* THE RULE ALONE, for secs s: nothing else in the battle moves (the clock is stepped by hand). L: the pirates; tgt: what each has picked (her, unless said). Each tick: what the rule answers, and its events */
    window.rule = (L, secs, tgt) => { const out = { ev: [], flew: L.map(() => 0), ticks: 0, minD: L.map(() => 1e9), maxD: L.map(() => 0), slow: L.map(() => 1e9), pick: L.map(() => '') };
      for (let i = 0; i < secs * 60; i++) { C.t += 1000 / 60; out.ticks++;
        L.forEach((u, k) => { const p = campWaryPick(C, u, tgt || c); out.pick[k] = p ? p.id : ''; if (campWaryFly(C, u, p, 1 / 60)) out.flew[k]++; const d = campDist(u, c); out.minD[k] = Math.min(out.minD[k], d); out.maxD[k] = Math.max(out.maxD[k], d); if (i > 180) out.slow[k] = Math.min(out.slow[k], Math.hypot(u.vx, u.vy)); });
        C.events.forEach(e => { if (e.type === 'wary') out.ev.push({ at: Math.round((C.t - window.t0) / 100) / 10, stage: e.stage, why: e.why || '', n: e.n, ids: e.ids }); }); C.events.length = 0; }
      out.minD = out.minD.map(Math.round); out.maxD = out.maxD.map(Math.round); out.slow = out.slow.map(Math.round); out.why = L.map(u => campWaryWhy(C, u)); out.d = L.map(dc); return out; };
    /* k skiffs that have come from far off and are now at the edge (a ship first flown close to her is on its first run: C 17) */
    window.edge = k => { clear(); const L = Array.from({ length: k }, (_, i) => foe('skiff', 4000, 0.2 * i)); L.forEach((u, i) => { campWaryPick(C, u, c); const b = 0.2 * i; u.x = c.x + Math.cos(b) * (R + K.ring); u.y = c.y + Math.sin(b) * (R + K.ring); }); C.wary = null; C.t += 1000 / 60; window.t0 = C.t; return L; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&wary=0'), T = on.J('CAMP.wary');

console.log('A. the numbers and the switch');
{ const { J } = on;
  check('1 the table: the skiff, the cutter and the brute; a zone 80 px past her reach; three make a run; 7 s of patience, 12 s inside, 24 s at the most; four busy turrets; a third of its hull',
    [T.kinds.join(), T.margin, T.numbers, T.patience, T.inside, T.lone, T.busy, T.hurt].join('|') === 'skiff,cutter,brute|80|3|7|12|24|4|0.33', JSON.stringify(T));
  check('2 ON in the table (CAMP.flags.wary), and the rule says so; the zone is her turrets\' reach and the margin', J('[CAMP.flags.wary, campWaryOn(), campWaryR(C) === campReach(C) + CAMP.wary.margin, campReach(C)]').join() === 'true,true,true,500');
  check('3 the address ?wary=0 turns it off with the flag still on; the harness with no word of it has the flag off', addr.J('[CAMP.flags.wary, campWaryOn()]').join() === 'true,false' && off.J('[CAMP.flags.wary, campWaryOn()]').join() === 'false,false');
  check('4 the waiting is shorter than the last patience, and the edge they fly is outside the zone and inside the range at which they count for a run', T.patience < T.lone && T.ring > 0 && T.ring < T.gather && T.shy < T.bite);
}

console.log('B. hang back: a pirate whose prey is under her guns does not go in');
{ const { J } = on;
  const r = J(`(() => { clear(); window.t0 = C.t; const L = [foe('skiff', 1300, 0), foe('cutter', 1300, 0.3), foe('brute', 1250, 0.6), foe('skiff', 4000, 2), foe('skiff', 4000, 2.1), foe('skiff', 4000, 2.2)];
    const far = L.slice(3); far.forEach(u => campWaryPick(C, u, c));   /* three more that are far off: the three at the edge are not all that are left */
    const o = rule(L.slice(0, 3), K.patience - 0.5); o.far = far.map(u => campWaryWhy(C, u)); o.R = R; return o; })()`);
  check('5 a skiff, a cutter and a brute that come from outside, her as their prey: until their patience is up none was ever inside the zone, and the two quick ones are at its edge', r.minD.every(d => d > r.R) && r.d.slice(0, 2).every(d => d < r.R + 220), JSON.stringify([r.minD, r.d, r.R]));
  check('6 the rule flew each of them every tick, and none of them is committed', r.flew.every(f => f === r.ticks) && r.why.every(w => w === '') && r.ev.length === 0, JSON.stringify([r.flew, r.why, r.ev]));
  check('7 they are never parked: each is moving at more than 30 px a second all the while it waits', r.slow.every(v => v > 30), JSON.stringify(r.slow));
  check('8 what it picked is still her (the prey is not changed while nobody of his is outside)', r.pick.every(p => p === 'carrier-1'), JSON.stringify(r.pick));
  const p = J(`(() => { clear(); window.t0 = C.t; const u = edge(1)[0], far = [foe('skiff', 4000, 2), foe('skiff', 4000, 2.1)]; far.forEach(x => campWaryPick(C, x, c)); const a = []; for (let i = 0; i < 12; i++) { rule([u], 0.5); a.push(Math.round(Math.atan2(u.y - c.y, u.x - c.x) * 100) / 100); } return { a, arc: K.arc }; })()`);
  check('9 the pass: it flies along the edge, and turns back within the stretch the pack waits off (it does not circle her)', new Set(p.a).size >= 6 && p.a.every(a => Math.abs(a) <= p.arc + 0.35), JSON.stringify(p));
}

console.log('C. the dive: together, and out again');
{ const { J } = on;
  const r = J(`(() => { const L = edge(3), a = rule(L, K.patience - 0.5), b = rule(L, 1.2); L.forEach(u => { u.x = c.x + 200; u.y = c.y; });   /* (the run has carried them in) */
    const mid = rule(L, K.inside - 2), end = rule(L, 1.5), after = rule(L, 4); return { a, b, mid, end, after, ids: L.map(u => u.id), R }; })()`);
  check('10 three at the edge: until half a second before their patience is up nobody goes in', r.a.ev.length === 0 && r.a.why.join('') === '', JSON.stringify(r.a.ev));
  check('11 when it is up (CAMP.wary.patience) all three turn in on the same tick: one event, a run of three, the reason "group"', r.b.ev.length === 1 && r.b.ev[0].stage === 'commit' && r.b.ev[0].why === 'group' && r.b.ev[0].n === 3 && r.b.ev[0].ids.join() === r.ids.join() && Math.abs(r.b.ev[0].at - T.patience) <= 0.2 && r.b.why.join() === 'group,group,group', JSON.stringify(r.b.ev));
  check('12 on the run the rule does not fly them (the pirate\'s own flying and guns), and they stay committed', r.mid.flew.every(f => f === 0) && r.mid.why.join() === 'group,group,group' && r.mid.ev.length === 0, JSON.stringify([r.mid.flew, r.mid.why]));
  check('13 CAMP.wary.inside s after they turned in the run is over for all three at once', r.end.ev.length === 1 && r.end.ev[0].stage === 'out' && r.end.ev[0].n === 3 && Math.abs(r.end.ev[0].at - T.patience - T.inside) <= 0.2 && r.end.why.join('') === '', JSON.stringify(r.end.ev));
  check('14 and they fly straight out of the zone: flown by the rule every tick, 4 s later every one is outside it', r.after.flew.every(f => f === r.after.ticks) && r.after.d.every(d => d > r.R), JSON.stringify([r.after.flew, r.after.d]));
  const two = J(`(() => { const L = edge(2); const a = rule(L, K.patience + 0.5); return a.ev; })()`);
  check('15 two that are all that are left make the run when their patience is up (the group is whoever is left)', two.length === 1 && two[0].why === 'group' && two[0].n === 2, JSON.stringify(two));
  const one = J(`(() => { const L = edge(1); const a = rule(L, K.patience + 0.5); return a.ev; })()`);
  check('16 the last one alone goes then too: nothing waits for ever', one.length === 1 && one[0].why === 'group' && one[0].n === 1, JSON.stringify(one));
  const first = J(`(() => { clear(); const a = foe('skiff', 300, 1), b = foe('skiff', 1500, 1), m = C.ships.find(u => u.kind === 'miner'), d = foe('skiff', 300, 2); campWaryPick(C, a, c); campWaryPick(C, b, c); campWaryPick(C, d, m); return [campWaryWhy(C, a), campWaryWhy(C, b), campWaryWhy(C, d), campWaryFly(C, a, c, 1 / 60)]; })()`);
  check('17 a pirate first flown close to her with its prey under her guns came with its group and is on its first run; one first flown far off, or with its prey elsewhere, is not', first.join('|') === 'group|||false', JSON.stringify(first));
}

console.log('D. the patience runs out, her guns are busy, and the hurt');
{ const { J } = on;
  const r = J(`(() => { const L = edge(2), far = foe('skiff', 4000, 2); campWaryPick(C, far, c); const a = rule(L, K.lone - 0.5), b = rule(L, 1); return { a: a.ev, b: b.ev, far: campWaryWhy(C, far) }; })()`);
  check('18 two at the edge and a third far off: no run when the patience is up (three are needed), and at CAMP.wary.lone s the two go anyway, the reason "last"', r.a.length === 0 && r.b.length === 1 && r.b[0].why === 'last' && r.b[0].n === 2 && Math.abs(r.b[0].at - T.lone) <= 0.2 && r.far === '', JSON.stringify(r));
  const b = J(`(() => { const L = edge(1), far = [foe('skiff', 4000, 2), foe('skiff', 4000, 2.1)]; far.forEach(x => campWaryPick(C, x, c)); rule(L, 1);
    C.turrets.slice(0, K.busy - 1).forEach(tu => { tu.target = 'torpedo-9'; }); const few = [campWaryBusy(C), rule(L, 0.1).ev.length];
    C.turrets.forEach(tu => { tu.target = L[0].id; }); const self = [campWaryBusy(C), rule(L, 0.1).ev.length];
    C.turrets.slice(0, K.busy).forEach(tu => { tu.target = 'torpedo-9'; }); const now = campWaryBusy(C), ev = rule(L, 0.1).ev; return { few, self, now, ev, why: campWaryWhy(C, L[0]) }; })()`);
  check('19 her guns are busy: three turrets on a torpedo are not enough, eight on the pirate itself do not count, four on a torpedo and the one at the edge goes in at once, the reason "busy"', b.few.join() === '3,0' && b.self.join() === '0,0' && b.now === 4 && b.ev.length === 1 && b.ev[0].why === 'busy' && b.ev[0].n === 1 && b.why === 'busy', JSON.stringify(b));
  const h = J(`(() => { const L = edge(3); rule(L, K.patience + 0.2); L.forEach(u => { u.x = c.x + 200; u.y = c.y; }); L[0].hp = 320; const a = rule(L, 0.1); const moved = rule(L, 3); return { ev: a.ev, why: a.why, id: L[0].id, flew: moved.flew, d: moved.d, R }; })()`);
  check('20 a pirate on a run that is hurt under a third of its hull leaves at once (the other two stay in), flown out by the rule', h.ev.length === 1 && h.ev[0].stage === 'out' && h.ev[0].ids.join() === h.id && h.why.join() === ',group,group' && h.flew[0] === 180 && h.flew[1] === 0 && h.d[0] > 580, JSON.stringify(h));
  const g = J(`(() => { const L = edge(3); L[2].hp = 300; const a = rule(L, K.patience + 0.2); const M = edge(1); M[0].hp = 300; const early = rule(M, K.lone - 0.5).ev, b = rule(M, 1).ev; return { a: a.ev, why: a.why, early, b, hurt: L[2].id }; })()`);
  check('21 a hurt pirate at the edge joins no run of the group (the two fit ones go without it)', g.a.length === 1 && g.a[0].why === 'group' && g.a[0].n === 2 && g.a[0].ids.indexOf(g.hurt) < 0 && g.why[2] === '', JSON.stringify(g.a));
  check('22 a hurt pirate that is all that is left waits out the long patience (CAMP.wary.lone) and then goes all the same, the reason "last"', g.early.length === 0 && g.b.length === 1 && g.b[0].why === 'last' && g.b[0].n === 1, JSON.stringify([g.early, g.b]));
}

console.log('E. the bait: a fighter of his that comes out is met; one that stays under her guns is not followed');
{ const { J } = on;
  const r = J(`(() => { const L = edge(1), u = L[0], f = mine()[1], far = [foe('skiff', 4000, 2), foe('skiff', 4000, 2.1)]; far.forEach(x => campWaryPick(C, x, c)); rule(L, 0.5);
    const at = d => { const a = Math.atan2(u.y - c.y, u.x - c.x); f.x = c.x + Math.cos(a) * d; f.y = c.y + Math.sin(a) * d; };
    at(R + 40); const out = rule(L, 0.1); at(R - 40); const inn = rule(L, 0.1); f.x = u.x + K.bite + 300; f.y = u.y; const farF = rule(L, 0.1);
    at(campDist(u, c) - 120); const d0 = dc(u), shy = rule(L, 3); return { out: [out.pick[0], out.flew[0]], inn: [inn.pick[0], inn.flew[0]], farF: [farF.pick[0], farF.flew[0]], f: f.id, d0, d1: shy.d[0], fd: Math.round(campDist(u, f)), shyPx: K.shy, why: campWaryWhy(C, u) }; })()`);
  check('23 a fighter of his outside the zone and near: the pirate picks it and flies its own fight at it (the rule does not fly it)', r.out.join() === r.f + ',0', JSON.stringify(r.out));
  check('24 the same fighter 80 px nearer her, inside the zone: the pirate does not follow (its prey is her again, the rule flies it along the edge)', r.inn.join() === 'carrier-1,6', JSON.stringify(r.inn));
  check('25 a fighter outside the zone but far from the pirate is not the bait', r.farF.join() === 'carrier-1,6', JSON.stringify(r.farF));
  check('26 a fighter inside the zone that comes close: the pirate gives ground outward, by as much as he is nearer than CAMP.wary.shy (he has to leave her guns to reach it), still not committed', r.d1 > r.d0 + 50 && r.fd > 300 && r.why === '', JSON.stringify(r));
}

console.log('F. who the rule flies');
{ const { J } = on;
  const r = J(`(() => { clear(); const m = C.ships.find(u => u.kind === 'miner'); const mkd = (kind, set) => { const u = foe(kind, 300, 1); set(u); return [campWaryIs(C, u), campWaryPick(C, u, c) === c, campWaryFly(C, u, c, 1 / 60), !!u.wary].join(); };
    const out = { boat: mkd('tboat', u => {}), duel: mkd('skiff', u => { u.duel = true; }), unmanned: mkd('skiff', u => { u.unmanned = true; }), running: mkd('skiff', u => { u.running = { since: C.t }; }), waits: mkd('skiff', u => { u.m1hold = { kind: 'grp' }; }), guard: mkd('skiff', u => { u.hold = true; }), leader: mkd('skiff', u => { u.rival = {}; }), alien: mkd('skiff', u => { u.faction = 'alien'; }) };
    const s = foe('skiff', 2500, 1), mx = m.x, my = m.y; m.x = c.x + 3000; m.y = c.y; out.miner = [campWaryPick(C, s, m) === m, campWaryFly(C, s, m, 1 / 60), campWaryIn(C, m)].join(); m.x = mx; m.y = my; return out; })()`);
  check('27 not the torpedo boats, the duel\'s fighters, the ship with nobody in it, a runner, a ship that waits its turn, a guard, the leader or an alien: each keeps its target, is not flown, and gets no state', Object.keys(r).filter(k => k !== 'miner').every(k => r[k] === 'false,true,false,false'), JSON.stringify(r));
  check('28 a pirate whose prey is far from her (a miner 3,000 px off) is left to its own flying', r.miner === 'true,false,false', r.miner);
}

console.log('G. a fight flown with the whole battle, the rule on and off');
// six skiffs come at her from 1,500 px; his fighters are kept under her guns (the player who never comes out); the battle is stepped for 60 s. inside: seconds a pirate of the rule was inside the zone; bare: of those, with no reason and not on its way out
const FLY = `(() => { clear(); const L = Array.from({ length: 6 }, (_, i) => { const u = campSpawn(C, 'skiff', c.x + 1500 + 60 * i, c.y + 90 * i); u.breakAt = 0; u.hp = u.maxHp = 400; return u; });
  const o = { inside: 0, bare: 0, out: 0, commits: [], shots: 0 }; const Rz = campReach(C) + CAMP.wary.margin;
  for (let i = 0; i < 60 * 60; i++) { home(); campStep(C, 1 / 60); L.forEach(u => { if (u.hp <= 0 || u.running || campDist(u, C.carrier) > Rz) return; o.inside += 1 / 60; if (campWaryWhy(C, u)) return; if (u.wary && u.wary.leave) o.out += 1 / 60; else o.bare += 1 / 60; });
    C.events.forEach(e => { if (e.type === 'wary' && e.stage === 'commit') o.commits.push(e.why + e.n); }); C.events.length = 0; }
  o.inside = Math.round(o.inside); o.bare = Math.round(o.bare * 10) / 10; o.out = Math.round(o.out);
  o.snap = C.ships.map(u => [u.id, Math.round(u.x * 1000), Math.round(u.y * 1000), Math.round(u.hp * 1000)].join(':')).join(' '); o.state = C.ships.some(u => u.wary) || !!C.wary; o.rng = C.rng(); return o; })()`;
const A = on.J(FLY), B = off.J(FLY), D = addr.J(FLY);
check('29 the rule on: over the 60 s no pirate is inside her reach without a reason for more than a moment (2 s in all, of six ships)', A.bare <= 2 && A.inside > 0, JSON.stringify([A.inside, A.out, A.bare]));
check('30 nobody came out to them, and they still came: runs of the group, three or more together, again and again (a player who sits under her guns is not left in peace)', A.commits.length >= 2 && A.commits.every(x => /^group[3-6]$/.test(x)), JSON.stringify(A.commits));
check('31 the rule off: the same six fly into her reach as before (more seconds inside, every one of them with no reason), no run, no state', B.commits.length === 0 && B.state === false && B.bare > A.bare + 10 && B.inside > A.inside, JSON.stringify([B.inside, B.bare, A.inside]));
check('32 ?wary=0 is the flag off, ship for ship: the same places and hulls to the thousandth, and the battle\'s next number', D.snap === B.snap && D.rng === B.rng && D.state === false && D.commits.length === 0);
check('33 and the rule on is not that battle (it changes what they do), with the battle\'s numbers still its own', A.snap !== B.snap);

console.log('H. the page\'s Mission 1, flown by the good player (tools/m1deploy-bot.mjs), seed 2');
{ const opt = { page: true, duel: true, tough: true, hard: true, restless: true }, w = m1deployPlay(2, 'good', Object.assign({ wary: true }, opt)), o = m1deployPlay(2, 'good', opt);
  check('34 with the rule the mission ends (won or lost, no timeout) and the pirate fighters\' seconds inside her reach with no reason are under 3% of the seconds they flew', w.result !== 'timeout' && w.reach.all > 100 && w.reach.bare <= 0.03 * w.reach.all, JSON.stringify([w.result, w.t, w.reach]));
  check('35 without the word the bot meets the pirates as before: every second inside her reach is one with no reason, and there are more of them', o.result !== 'timeout' && o.reach.bare === o.reach.in && o.reach.out === 0 && o.reach.in > w.reach.bare * 5, JSON.stringify([o.result, o.t, o.reach]));
}

console.log(`\n${n - failed} of ${n} passed`);
process.exit(failed ? 1 : 0);
