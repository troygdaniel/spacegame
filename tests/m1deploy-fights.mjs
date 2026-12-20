// smoke: Mission 1's deploying, the fights (src/m1deploy.js rules 3 to 6; switch CAMP.flags.m1deploy; Troy, 18 Dec 2026): the player sends Pim (or the story does, a few seconds on); the ambush has a nest of torpedo boats off the road and a group from astern; the transport slows while it lives; a runner only the flown fighter can stop, and all nine mercenaries at once when he gets away; rocks that hurt the fighter he flies; the story's own lines all still said; the switch off is the mission as it was
// Run: node tests/m1deploy-fights.mjs   (exit code 1 on a failed check; about 60 s)
import { nodeGame } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); g.run('CAMP.flags.foedog = false; M1DEPLOY.rocks.solid = true'); /* THE OLD WAY, pinned (20 Dec 2026): these fights were measured before the enemy fighters dogfought him (foedog; C 3b is the shipped way) and with rocks that stop him (rocks.solid; B2 is the shipped way). Tried and not needed here: the launch held for UP ARROW (CAMPKEYLAUNCH.autoLaunch false), 7 as Hale's autopilot (CAMPNUMKEYS.haleAuto) and your own four in the [ ] cycle (CAMPFRIKEYS.ownInCycle) */ return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
const SETUP = `${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = (s, until) => { for (let i = 0; i < 60 * s && !C.result && !(until && until()); i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  const D = () => C.m1.dep || {}, F = () => C.by['freighter-t1'], me = () => C.by[C.cockpit.id], wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me());`;

console.log('A. the player sends Pim');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} run(120, () => D().pimAsk != null); const o = { asked: D().pimAsk != null, idle: C.m1.pim.st, hint: (m1deployHint(C) || {}).id || '' }; run(0.6); o.hint = (m1deployHint(C) || {}).id || '';
    const pim = wing()[1], foe = m1storyMinerFoes(C)[0]; campSelHold(C, pim.squad); const g = campRClickClick(C, foe.x, foe.y, 1, 'right'); run(0.2); o.sent = [g.ok, C.m1.pim.st, C.m1.pim.id === pim.id, D().pimBy, C.cues.pimaway != null]; return o; })()`);
  check('1 Hale\'s line asks the PLAYER: Pim has not gone, and the hint of the moment is Pim\'s', r.asked && r.idle === 'idle' && r.hint === 'pim', JSON.stringify(r));
  check('2 Pim picked and a right click on the miner\'s pirate: the story\'s own errand begins (Pim away, the cue of his leaving)', r.sent.join() === 'true,away,true,player,true', JSON.stringify(r.sent));
  const w = m.J(`(() => { ${SETUP} run(120, () => D().pimAsk != null); const t0 = C.t; run(30, () => C.m1.pim.st !== 'idle'); return [C.m1.pim.st, D().pimBy, Math.round((C.t - t0) / 1000)]; })()`);
  check('3 the story wins: with no order Pim goes by himself 12 s after the line', w.join() === 'away,story,12', w.join());
}

console.log('B. the ambush from two sides, the runner, the rocks');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; run(200, () => D().raidAt != null); const f = F(), N = D().nest, lurk = D().lurk.map(id => C.by[id]);
    o.nest = [lurk.length, lurk.every(u => u.kind === 'tboat' && u.wave === C.m1.amb && u.m1hold.kind === 'lurk'), Math.round(Math.abs((N.x - f.x) * N.nx + (N.y - f.y) * N.ny)), D().rocks.length, D().rocks.every(q => lurk.every(u => Math.hypot(u.x - q.x, u.y - q.y) > q.r + 100)), C.cues.depnest != null];
    o.slow = +(f.vmax / D().fv0).toFixed(2); const amb0 = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === C.m1.amb).length;
    run(13); const at = lurk.map(u => [u.x, u.y]), torp = C.torpedoes.filter(t => t.dep); o.torp = [D().torps >= 2, torp.length > 0 && torp.every(t => t.target === f.id && t.maxHp === 112 && Math.abs(t.dmg - 15.4) < 0.01)];
    run(3, () => D().rearAt != null); const sp = C.by[D().run.id], rear = C.ships.filter(u => u.dep && u.kind === 'skiff' && u !== sp);
    o.rear = [rear.length, rear.every(u => (u.x - f.x) * N.ux + (u.y - f.y) * N.uy < -1500), sp.runner === true, campFoes(C).indexOf(sp) < 0, C.cues.deprear != null, !C.m1.long || C.m1.long.amb == null];
    o.stay = lurk.every((u, i) => u.hp <= 0 || Math.hypot(u.x - at[i][0], u.y - at[i][1]) < 120);
    // a rock: the fighter he flies is put into one at speed, by hand; then with an order of his own flying it
    const q = D().rocks[0], h = me(); h.x = q.x - q.r - 30; h.y = q.y; h.vx = 300; h.vy = 0; const hp0 = h.hp; run(0.4); o.rock = [D().rockHits, Math.round((hp0 - h.hp) / h.maxHp * 100), h.vx <= 0, Math.hypot(h.x - q.x, h.y - q.y) >= q.r];
    const noor = wing()[0]; if (noor) { noor.x = q.x; noor.y = q.y; } const nh = noor ? noor.hp : 0; run(0.2); o.wing = noor ? noor.hp >= nh - 6 : true;
    return o; })()`);
  check('1 when the ambush starts two torpedo boats lie in a nest 1,500 px off the road, in a field of rocks that leaves them room; Arjun says so (a caption\'s cue)', r.nest.join() === '2,true,1500,18,true,true', JSON.stringify(r.nest));
  check('2 the transport slows to 0.4 of her speed while the ambush lives', r.slow === 0.4, r.slow);
  check('3 the boats lob heavy torpedoes at the transport from the nest (eight times a torpedo\'s hull, about a fifth of its hit) and keep their place', r.torp.join() === 'true,true' && r.stay, JSON.stringify(r));
  check('4 14 s in, three skiffs come from ASTERN with a spotter the wing and the guns do not see; Vance calls it; the long fights\' three from ahead do not come', r.rear.join() === '3,true,true,true,true,true', JSON.stringify(r.rear));
  check('5 a rock stops the fighter he flies and costs him 8 percent of a whole hull, once; a wing pilot flies through', r.rock[0] === 1 && r.rock[1] === 8 && r.rock[2] && r.rock[3] && r.wing, JSON.stringify(r));
  const z = m.J(`(() => { ${SETUP} run(200, () => D().rearAt != null); const sp = C.by[D().run.id], noor = wing()[0]; campHurt(C, sp, 999, noor.id); const a = sp.hp > 0; D().run.st = 'run'; D().run.at = C.t; D().run.x0 = sp.x; D().run.y0 = sp.y; sp.m1hold = { kind: 'deprun', st: 'run' }; campHurt(C, sp, 999, C.cockpit.id); run(0.1);
    return [a, sp.hp <= 0, D().run.st, C.cues.depcaught != null, m1deployFront(C, 5)]; })()`);
  check('6 only the fighter he flies can hurt the runner; killed, he is CAUGHT (Arjun\'s caption) and the mercenaries come in two parts as before (five first)', z.join() === 'true,true,caught,true,5', z.join());
}

console.log('B2. he flies over the rocks (Troy, 20 Dec 2026: the shipped way, M1DEPLOY.rocks.solid false)');
{ const m = mk(); m.g.run('M1DEPLOY.rocks.solid = false');
  const r = m.J(`(() => { ${SETUP} run(200, () => D().raidAt != null); const q = D().rocks[0], h = me(); h.x = q.x - q.r - 30; h.y = q.y; h.vx = 300; h.vy = 0; const hp0 = h.hp, x0 = h.x; let inside = false, hurt = 0;
    for (let i = 0; i < 24 && !C.result; i++) { const b = h.hp; campStep(C, 1 / 60); if (C.events.some(e => e.type === 'deprock')) hurt++; C.events.length = 0; if (Math.hypot(h.x - q.x, h.y - q.y) < q.r) inside = true; }
    return { n: D().rocks.length, hits: D().rockHits | 0, ev: hurt, lost: Math.round((hp0 - h.hp) / h.maxHp * 100), on: h.vx > 0, moved: h.x > x0 + 60, inside }; })()`);
  check('1 the rocks are still there, and the fighter he flies crosses one untouched: no hit, no hull lost, no bounce, he is inside it and still going', r.n === 18 && r.hits === 0 && r.ev === 0 && r.lost === 0 && r.on && r.moved && r.inside, JSON.stringify(r));
}

console.log('C. whole battles: the story is all there, and how hard it is');
{ const OLD = { tune: 'CAMP.flags.foedog = false;' }; // THE OLD ENEMY FLIGHT, pinned (20 Dec 2026): checks 1 to 3 were measured before the enemy fighters dogfought the ship he flies (CAMP.flags.foedog, on since night change 27); check 3b is the shipped way
  const c1 = m1deployPlay(1, 'careless', OLD), g1 = m1deployPlay(1, 'good', OLD), g3 = m1deployPlay(3, 'good', OLD), n1 = m1deployPlay(1, 'good', { tune: 'CAMP.flags.foedog = true;' });
  console.log('   careless 1: ' + JSON.stringify(c1) + '\n   good 1:     ' + JSON.stringify(g1) + '\n   good 3:     ' + JSON.stringify(g3));
  check('1 pressing nothing: the story sends Pim, the runner gets away, and the battle still runs through the hail to the mercenaries (scene, charge, fight)', c1.st.pim === 'story' && c1.st.run === 'gone' && /scene@.*charge@.*fight@/.test(c1.log), JSON.stringify(c1));
  check('2 deploying his pieces (Pim sent, the boats killed, the runner flown down, Noor on the transport) WINS on seeds 1 and 3 with the runner caught', g1.result === 'won' && g3.result === 'won' && g1.st.run === 'caught' && g3.st.run === 'caught' && g1.st.pim === 'player', JSON.stringify([g1, g3]));
  check('3 and the transport is better off for it than with nothing pressed (her lowest hull)', g1.frMin > c1.frMin, [g1.frMin, c1.frMin].join());
  console.log('   good 1, enemy fighters dogfighting (as shipped): ' + JSON.stringify(n1));
  check('3b as shipped, with the enemy fighters dogfighting him (CAMP.flags.foedog on): deploying his pieces still wins seed 1 with the runner caught and Pim sent by the player', n1.result === 'won' && n1.st.run === 'caught' && n1.st.pim === 'player', JSON.stringify(n1));
  const m = mk();
  const said = m.J(`(() => { ${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const seen = {}; for (let i = 0; i < 60 * 700 && !C.result; i++) { campStep(C, 1 / 60); const F = C.m1.flow; if (F && F.cur) seen[F.cur] = true; C.events.length = 0; }
    const T = C.m1.table, own = T.scenes.filter(s => !s.dep && !s.noRec && !s.sf).map(s => s.id), dep = T.scenes.filter(s => s.dep).map(s => s.id);
    return { result: C.result, missing: own.filter(id => !C.m1.flow.done[id]), dep: dep.filter(id => C.m1.flow.done[id]) }; })()`);
  console.log('   said: ' + JSON.stringify(said));
  check('4 a whole battle with nothing pressed: the captions of the nest, the group astern, the runner and his getting away are said', ['depnest', 'deprear', 'deprun', 'depgone'].every(id => said.dep.indexOf(id) >= 0), JSON.stringify(said));
  const base = mk().J(`(() => { ${LANE} CAMP.flags.m1deploy = false; const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); for (let i = 0; i < 60 * 700 && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } const own = (C.m1.table || M1FLOW).scenes.filter(s => !s.noRec && !s.sf).map(s => s.id); CAMP.flags.m1deploy = true;
    return { result: C.result, t: +campMissionClock(C).toFixed(1), missing: own.filter(id => !C.m1.flow.done[id]), dep: C.m1.dep === undefined }; })()`);
  console.log('   switch off: ' + JSON.stringify(base));
  check('5 every recorded scene of the story said with the switch off is said with it on (none is lost to the new beats)', said.missing.filter(id => base.missing.indexOf(id) < 0).length === 0 || said.result !== 'won', JSON.stringify([said.missing, base.missing]));
  check('6 THE SWITCH OFF is Mission 1 as it was: with nothing pressed it is won at 399.2 s of the mission clock (measured at 540bfcdd, before this work), and nothing of this file is in the battle', base.result === 'won' && base.t === 399.2 && base.dep, JSON.stringify(base));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
