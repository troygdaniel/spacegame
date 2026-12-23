// smoke: the pirates press the fighter he flies (Troy, 22 Dec 2026: "they arent engaging me sometimes, but just waiting"): with his fighter in range of a group that waits its turn and outside the cruiser's reach there is no stretch of more than a few seconds with nobody shooting at him (the old rule: 30 s of nothing); the group still waits its turn; two of the duel fight him at a time; the edge of her reach and the transport's pirates turn on him from farther; under her guns everything is as it was; ?press=0 is every pirate as before, ship for ship
// The rule is src/camppress.js (campPressOn, campPressHale, campPressPass, campPressDuel, campPressBite, campPressBait), asked by src/m1groups.js, src/m2groups.js, src/m1story.js (the waiting ships' holds),
// src/campduel.js, src/campwary.js and src/camppirates.js; the numbers are CAMP.press; the switch is CAMP.flags.press.
// Run: node tests/press.mjs   (exit code 1 on a failed check; about a minute)
// The real rules on Mission 2 as the play page has it (the pirates as his equals, the hard fight, restless, wary), put at Hale's line with the two groups waiting, and on the lane's mission 1.1. Pure: no browser.
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const QUIET = 4;   // s: "a few seconds". A stretch with nobody shooting at him longer than this fails

// ---- Mission 2 on the page's configuration, at Hale's line: the ambush is on the President's ship and groups 2 and 3 wait their turn ----
function mk2(press = 'table', addr = '') {
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { restless: 'table', wary: 'table', toughpirates: 'table', hardfight: 'table', press, store: new Map() }));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?lab=1&preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(120); m2storyJump(C, 'm2swoop'); for (let i = 0; i < 60 * 40 && !C.m1.stood; i++) __tick(1);
    window.waiting = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2hold && u.m2hold.kind === 'grp');
    /* THE FIGHT WATCHED for secs s with the fighter he flies kept at a point off group 3: off px past the group's middle, on the side away from the cruiser (inside < 0: toward her, |inside| px from her). His hull is put back every tick, so he is there to be shot at all the while. A shot AT HIM: a pirate's gun fired with its nose within 0.5 rad of him and him within 900 px */
    window.watch = (secs, off, inside) => { const me = C.by[C.cockpit.id], c = C.carrier, g3 = waiting().filter(u => u.m2hold.g === 3), cx = g3.reduce((s, u) => s + u.x, 0) / g3.length, cy = g3.reduce((s, u) => s + u.y, 0) / g3.length, a = Math.atan2(cy - c.y, cx - c.x);
      const hx = inside ? c.x + Math.cos(a) * inside : cx + Math.cos(a) * off, hy = inside ? c.y + Math.sin(a) * inside : cy + Math.sin(a) * off, ns = {}, last = {}, t0 = C.t, n0 = waiting().length; let run = 0, worst = 0, shots = 0, most = 0, far = 0, byWaiting = 0;
      const pre = { fromHer: Math.round(Math.hypot(hx - c.x, hy - c.y)), zone: campReach(C) + CAMP.wary.margin, nearWaiting: Math.round(Math.min(...waiting().map(u => Math.hypot(u.x - hx, u.y - hy)))), nearOther: Math.round(Math.min(...C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.m2hold).map(u => Math.hypot(u.x - hx, u.y - hy)))) };
      for (let i = 0; i < 60 * secs; i++) { me.x = hx; me.y = hy; me.vx = me.vy = 0; me.hp = me.maxHp; campStep(C, 1 / 60); C.events.length = 0;
        C.ships.forEach(u => { if (u.faction !== 'pirate' || !(u.hp > 0)) return; const was = ns[u.id]; ns[u.id] = u.nextShot; if (was === undefined || !(u.nextShot > was) || !(u.nextShot > C.t)) return; if (campDist(u, me) < 900 && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < 0.5) { last[u.id] = C.t; shots++; if (u.m2hold) byWaiting++; } });
        most = Math.max(most, campPressPassing(C).length); waiting().forEach(u => { far = Math.max(far, Math.hypot(u.x - u.m2hold.x, u.y - u.m2hold.y)); });
        if (Object.keys(last).some(k => C.t - last[k] < 2500)) run = 0; else { run += 1 / 60; worst = Math.max(worst, run); } }
      return { pre, worst: Math.round(worst * 10) / 10, shots, byWaiting, most, far: Math.round(far), waiting: [n0, waiting().length], quiet: waiting().every(u => u.sfQuiet), came: C.m1.grp2.came.map(x => (x == null ? null : Math.round((x - t0) / 1000))), ships: C.ships.map(u => [u.id, Math.round(u.hp * 1000), Math.round(u.x), Math.round(u.y)]) }; }; }`);
  return { g, J };
}
const K = (() => { const g = nodeGame({ press: 'table', store: new Map() }); return JSON.parse(g.run('JSON.stringify(CAMP.press)')); })();

console.log('A. the numbers and the switch');
{ const on = nodeGame({ press: 'table', store: new Map() }), off = nodeGame({ store: new Map() });
  check('1 the table: a waiting ship comes at him from 650 px, three at the most, on a leash; two of the duel at a time; the edge from 900 px; the bait from 650', K.kinds.join() === 'skiff,cutter,brute' && K.wake === 650 && K.most === 3 && K.keep > K.wake && K.leash > K.wake && K.duel === 2 && K.bite === 900 && K.bait === 650, JSON.stringify(K));
  check('2 ON in the table, and the rule says so; ?press=0 turns it off with the flag still on; the harness with no word of it has the flag off', on.run('CAMP.flags.press === true && campPressOn()') === true && (on.run(`location = { search: '?press=0' }`), on.run('CAMP.flags.press === true && !campPressOn()')) === true && off.run('CAMP.flags.press') === false && off.run('campPressOn()') === false);
}

console.log('B. Mission 2, his fighter 480 px past a waiting group, outside the cruiser\'s reach, for 30 s');
const now = mk2('table').J('watch(30, 480)'), old = mk2(false).J('watch(30, 480)'), addr = mk2('table', '&press=0').J('watch(30, 480)');
console.log(`     the longest stretch with nobody shooting at him: ${old.worst} s as it was, ${now.worst} s now (${now.shots} shots at him, ${now.byWaiting} of them from waiting ships, ${now.most} on a pass at once)`);
check('3 the stage: he is outside her danger zone, a waiting ship is between 300 px (where the whole group would come) and 650 px of him, and no other pirate is within the old bait\'s 500 px', now.pre.fromHer > now.pre.zone && now.pre.nearWaiting > 300 && now.pre.nearWaiting < K.wake && now.pre.nearOther > 500 && JSON.stringify(now.pre) === JSON.stringify(old.pre), JSON.stringify(now.pre));
check('4 AS IT WAS (the switch off): nobody shoots at him for the whole 30 s. This is the waiting Troy saw', old.worst >= 29.9 && old.shots === 0, JSON.stringify([old.worst, old.shots]));
check(`5 NOW: never more than ${QUIET} s with nobody shooting at him`, now.worst <= QUIET && now.shots > 10, JSON.stringify([now.worst, now.shots]));
check('6 it is the waiting ships that shoot, never more than three on a pass at once', now.byWaiting > 10 && now.most >= 1 && now.most <= K.most, JSON.stringify([now.byWaiting, now.most]));
check('7 the group STILL WAITS ITS TURN: no group came in those 30 s, all eight are still waiting ships, still left alone by the cruiser and the wing, none farther than its leash from its place', now.came.slice(1).every(x => x === null) && now.waiting.join() === '8,8' && now.quiet && now.far <= K.leash + 60, JSON.stringify([now.came, now.waiting, now.quiet, now.far]));
check('8 ?press=0 is the old fight ship for ship (every hull and place after the 30 s), and so is the flag off', JSON.stringify(addr.ships) === JSON.stringify(old.ships) && addr.shots === 0 && JSON.stringify(now.ships) !== JSON.stringify(old.ships));
{ const far = mk2('table').J('watch(12, 1300)');
  check('9 1300 px past the group (nobody within 650 px of him): nobody comes, as before', far.pre.nearWaiting > K.wake && far.most === 0 && far.byWaiting === 0, JSON.stringify([far.pre, far.most, far.byWaiting]));
  const under = mk2('table').J('watch(12, 0, 250)'), underOld = mk2(false).J('watch(12, 0, 250)');
  check('10 UNDER HER GUNS (250 px from the cruiser, inside her danger zone, a waiting ship within 650 px of him): no waiting ship flies a pass, and the fight is the old one ship for ship', under.pre.fromHer < under.pre.zone && under.pre.nearWaiting > 300 && under.pre.nearWaiting < 650 && under.most === 0 && JSON.stringify(under.ships) === JSON.stringify(underOld.ships), JSON.stringify([under.pre, under.most, under.byWaiting, underOld.byWaiting]));
}

console.log('C. the duel, the edge of her reach and the bait: mission 1.1');
{ const mk = (press, addr = '?preview=1') => { const g = nodeGame({ m1story: 'table', press, wary: 'table', store: new Map() }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
    g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.flags.m1deploy = false; const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60); C.events.length = 0;
      const c = window.c = C.carrier, F = window.F = C.by[C.cockpit.id]; window.Z = campReach(C) + CAMP.wary.margin;
      window.put = d => { F.x = c.x + d; F.y = c.y; F.vx = F.vy = 0; };
      window.sk = (dx, dy) => { const u = campSpawn(C, 'skiff', F.x + dx, F.y + (dy || 0)); u.hp = u.maxHp = 1000; u.breakAt = 0; return u; }; }`);
    return { g, J }; };
  const on = mk('table'), off = mk(false);
  on.g.run(`put(Z + 900); window.d = [sk(200), sk(400), sk(600)]; d.forEach(u => { u.duel = true; });`);
  check('11 the duel, him outside her reach: the lead and the NEAREST of the others fight him; the third circles', on.J('[campPressHale(C) === F, campPressDuel(C, d[0], F, d[0]), campPressDuel(C, d[1], F, d[0]), campPressDuel(C, d[2], F, d[0]), campPressDuel(C, d[0], F, d[2])]').join() === 'true,false,true,false,true');
  check('12 with `duel` 1 it is one at a time, as before', (on.g.run('CAMP.press.duel = 1'), on.J('campPressDuel(C, d[1], F, d[0])')) === false && (on.g.run(`CAMP.press.duel = ${K.duel}`), true));
  on.g.run(`put(Z - 100); d.forEach((u, i) => { u.x = F.x + 200 * (i + 1); u.y = F.y; });`);
  check('13 him under her guns: one at a time, as before (nothing of the rule holds there)', on.J('[campPressHale(C), campPressDuel(C, d[1], F, d[0])]').join() === ',false');
  on.g.run(`d.forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.hp > 0); put(Z + 400); window.e = sk(800); window.e2 = sk(950);`);
  check('14 the edge of her reach: a pirate 800 px from him comes out to him (900), one 950 px off does not; under her guns neither does', on.J('[campPressBite(C, e) === F, campPressBite(C, e2)]').join() === 'true,' && (on.g.run('put(Z - 100); e.x = F.x + 800; e.y = F.y;'), on.J('campPressBite(C, e)')) === null);
  on.g.run(`put(Z + 400); e.x = F.x + 600; e.y = F.y; e.goal = 'convoy:t1'; e2.x = F.x + 700; e2.y = F.y; e2.goal = 'convoy:t1';`);
  check('15 the bait: a pirate that goes for the transport turns on him from 600 px outside her reach (650), not from 700; under her guns from under 500 only, as before', on.J('[campPirateTarget(C, e) === F, campPirateTarget(C, e2) === F]').join() === 'true,false' && (on.g.run('put(Z - 100); e.x = F.x + 600; e.y = F.y; e2.x = F.x + 450; e2.y = F.y;'), on.J('[campPirateTarget(C, e) === F, campPirateTarget(C, e2) === F]').join()) === 'false,true');
  off.g.run(`put(Z + 900); window.d = [sk(200), sk(400), sk(600)]; d.forEach(u => { u.duel = true; }); window.e = sk(600); e.goal = 'convoy:t1';`);
  check('16 the switch off: no second fighter of the duel, no longer bite, the old bait, no pass', off.J('[campPressHale(C), campPressDuel(C, d[1], F, d[0]), campPressBite(C, e), campPirateTarget(C, e) === F, campPressPass(C, e, e.x, e.y, 1 / 60), campPressBait(C, 500)]').join() === ',false,,false,false,500');
  on.g.run(`put(Z + 900); window.w = sk(500); C.ceasefire = true;`);
  check('17 a cease-fire of the story (the hail): nothing of the rule holds, and no waiting ship flies a pass', on.J('[campPressHale(C), campPressPass(C, w, w.x, w.y, 1 / 60), !!w.pressing]').join() === ',false,false' && (on.g.run('C.ceasefire = false;'), on.J('campPressHale(C) === F')));
  check('18 a torpedo boat and the ship with nobody in it never fly a pass', (on.g.run('w.boat = true;'), on.J('campPressPass(C, w, w.x, w.y, 1 / 60)')) === false && (on.g.run('w.boat = false; w.unmanned = true;'), on.J('campPressPass(C, w, w.x, w.y, 1 / 60)')) === false);
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
