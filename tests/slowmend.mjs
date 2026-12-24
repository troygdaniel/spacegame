// smoke: the slow mend (Troy, 21 Dec 2026): beside the cruiser the fighter he flies mends a whole hull in 60 s and not at all for 4 s after a hit; docked hurt, the hangar repairs him in the hull's share of 15 s and he cannot launch before it is done
// The rules are src/campcockpitmend.js (campSlowMendOn, campCockpitMendRate, campCockpitMendHeld, campCockpitMendTick) and src/campdock0.js (campDock0FixShare, campDock0StepMs, campDock0FixHolds, campDock0FixWait);
// the numbers are CAMP.mend.flownSecs, CAMP.mend.flownDelay, CAMP.repair.dockSecs, flownMin and flownMax; the switch is CAMP.flags.slowmend (?slowmend=0: the mend and the dock as before).
// Run: node tests/slowmend.mjs   (exit code 1 on a failed check)
// The real rules (campStep at 60 a second) on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '', slowmend = 'table') {
  const g = nodeGame({ m1story: 'table', slowmend, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; /* Mission 1's own mend near the cruiser is off here (src/m1deploy.js): this suite reads the cruiser's own */ ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.until = (f, max) => { let i = 0; for (; i < max && !f(); i++) __tick(1); return i; };
    window.St = () => campDock0State(C);
    window.K = code => campDock0KeyCode(C, code);
    window.Fl = () => campCockpitFlown(C);
    __tick(360); window.c = C.carrier;
    window.calm = () => { C.ships.forEach(u => { if (u.team === 'alien') u.hp = 0; }); C.ships = C.ships.filter(u => u.team !== 'alien'); C.bullets.length = 0; };
    window.far = d => { const f = Fl(); f.x = c.x + d; f.y = c.y + 60; f.vx = c.vx || 0; f.vy = c.vy || 0; C.events.length = 0; };
    window.at = (d, share) => { const f = Fl(); far(d); f.hp = f.maxHp * share; f.hurtAt = undefined; return f; };
    window.mt = s => { const f = Fl(), h = f.hp; for (let i = 0; i < Math.round(s * 60); i++) { C.t += 1000 / 60; campCockpitMendTick(C, 1 / 60); } return (f.hp - h) / f.maxHp; };   /* the mend's own step, on the battle clock: the share of a whole hull it gave in s seconds */
    window.dockAt = (share, pts) => { calm(); until(() => St() === '', 900); const f = at(700, 0.5); C.ore = 500; K('Digit0'); until(() => St() === 'landing', 3600); f.hp = pts ? f.maxHp - pts : f.maxHp * share; return f; };   /* he lands with this share of his hull (or this many points short of whole) */
    window.inHangar = () => until(() => St() === 'hangar', 3600) < 3600;
    window.hangarSecs = max => until(() => St() !== 'hangar', max * 60) / 60; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

console.log('A. the numbers and the switch');
{ const { g, J } = mk();
  check('1 the table: beside her a whole hull in 60 s, nothing for 4000 ms after a hit; the hangar mends a whole hull in 15 s, never under 2 s, and a stop with no ore is never over 30 s', J('[CAMP.mend.flownSecs, CAMP.mend.flownDelay, CAMP.repair.dockSecs, CAMP.repair.dockMin, CAMP.repair.dockMax]').join() === '60,4000,15,2,30');
  check('2 ON in the table (CAMP.flags.slowmend); the rate beside her is a sixtieth of a hull a second', J('[CAMP.flags.slowmend, campSlowMendOn()]').join() === 'true,true' && near(J('campCockpitMendRate(C)'), 100 / 60));
  check('3 the numbers the pilots and the cruiser use are untouched: a pilot\'s turn-round 4 s for 15 ore, 4 times as long with none; the cruiser\'s own hull in 8 s; the old rate is still in the table', J('[CAMP.repair.time, CAMP.repair.ore, CAMP.repair.slow, CAMP.mend.hullSecs, CAMP.cockpit.mend, CAMP.mend.range]').join() === '4,15,4,8,2.5,700');
  check('4 the N panel has the switch and the three numbers, in the flown fighter\'s group, with words', J('["slowmend", "mendflown", "mendflowndelay", "dockfix"].map(id => { const r = campTuneRow(id), w = uiText("camp.ui.tune.row." + id); return !!r && r.group === "cockpit" && (r.flag || r.path) && w.length > 3 && !/^camp\\.ui/.test(w) ? (r.flag || r.path) : "?"; })').join() === 'slowmend,mend.flownSecs,mend.flownDelay,repair.dockSecs');
  check('5 the slider writes the table and resets', J('(() => { campTuneSet("mendflown", 90); const a = CAMP.mend.flownSecs; campTuneReset("mendflown"); return [a, CAMP.mend.flownSecs]; })()').join() === '90,60');
  check('6 CAMP.cockpit.mend 0 still turns the mend beside her off', J('(() => { CAMP.cockpit.mend = 0; const r = campCockpitMendRate(C); CAMP.cockpit.mend = 2.5; return r; })()') === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. beside the cruiser: a slow trickle');
{ const { g, J, run } = mk();
  run('calm(); at(300, 0.4); window.__g = mt(6);');
  check('1 six seconds beside her mend a tenth of his hull (a whole hull in 60 s), and the tell is on', near(J('__g'), 0.1, 1e-9) && J('C.cockpit.mending > 0'), J('__g'));
  run('at(300, 0.01); window.__g = mt(59); window.__h = Fl().hp / Fl().maxHp; window.__g2 = mt(2);');
  check('2 from next to nothing he is not whole after 59 s and is whole after 61', J('__h') < 1 - 1e-6 && near(J('Fl().hp / Fl().maxHp'), 1, 1e-9), J('[__h, Fl().hp / Fl().maxHp]').join());
  run('at(700, 0.4).y = c.y; window.__in = mt(3); at(701, 0.4).y = c.y; window.__out = mt(10);');
  check('3 at 700 px it mends; at 701 px nothing, and the tell is off', J('__in') > 0 && J('__out') === 0 && J('C.cockpit.mending') === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. no mending under fire');
{ const { g, J, run } = mk();
  run('calm(); const f = at(300, 0.5); campHurt(C, f, 1); window.__h0 = f.hp / f.maxHp; window.__a = mt(3.9);');
  check('1 a hit: nothing for the next 3.9 s, the tell is off, and he is held by the rule\'s own word', J('__a') === 0 && J('C.cockpit.mending') === 0 && J('campCockpitMendHeld(C, Fl())') === true, J('__a'));
  run('window.__b = mt(0.2); window.__c = mt(6);');
  check('2 past 4 s it runs again, at the same rate', J('__b') > 0 && near(J('__c'), 0.1, 1e-9) && J('campCockpitMendHeld(C, Fl())') === false, J('[__b, __c]').join());
  run('campHurt(C, Fl(), 1); window.__d = mt(2); campHurt(C, Fl(), 1); window.__e = mt(3.9); window.__f = mt(1);');
  check('3 every hit starts the 4 s again: hit, 2 s, hit, 3.9 s: nothing; then it runs', J('__d') === 0 && J('__e') === 0 && J('__f') > 0);
  run('at(300, 0.5); Fl().hurtAt = C.t; CAMP.mend.flownDelay = 1000; window.__g = [mt(0.9), mt(0.3)]; CAMP.mend.flownDelay = 4000;');
  check('4 the wait is the table\'s number (1000 ms: nothing at 0.9 s, mending after)', J('__g[0]') === 0 && J('__g[1]') > 0);
  check('5 the same every run: it reads the battle clock, no random number', !/Math\.random|campRng|C\.rng/.test(J('String(campCockpitMendTick) + String(campCockpitMendHeld) + String(campCockpitMendRate)')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the hangar\'s repair takes time by the hull missing');
{ const { g, J, run } = mk();
  const ms = (fix, paid, id = 'arm') => J(`(() => { const D = campDock0S(C); const o = [D.fix, D.paid]; D.fix = ${fix}; D.paid = ${paid}; const r = campDock0StepMs(C, '${id}'); D.fix = o[0]; D.paid = o[1]; return r; })()`);
  check('1 with ore: whole 15 s, half 7.5 s, a fifth 3 s, a scratch 2 s (the floor); nothing missing is the quick check as before', [ms(1, true), ms(0.5, true), ms(0.2, true), ms(0.01, true), ms(0, true)].join() === '15000,7500,3000,2000,450', [ms(1, true), ms(0.5, true), ms(0.2, true), ms(0.01, true), ms(0, true)].join());
  check('2 with no ore: 4 times as long, never under the slow check of before (8 s), and with the fuel check (8 s) never over 30 s in all', [ms(0.01, false), ms(0.2, false), ms(0.3, false), ms(0.5, false), ms(1, false), ms(0, false), ms(1, false, 'fuel')].join() === '8000,12000,18000,22000,22000,8000,8000', [ms(0.01, false), ms(0.2, false), ms(0.3, false), ms(0.5, false), ms(1, false), ms(0, false), ms(1, false, 'fuel')].join());
  run('window.__f = dockAt(0.5); window.__ore = C.ore; window.__ok = inHangar();');
  check('3 he docks at half his hull: the hangar has the share missing, the turn-round\'s ore is paid as before, and he is held', J('__ok') && near(J('C.dock0.fix'), 0.5, 1e-9) && J('campDock0FixHolds(C)') === true && J('(__tick(2), __ore - C.ore)') === J('CAMP.repair.ore'), J('[C.dock0.fix, __ore, C.ore, C.dock0.paid, campOreSpare(C), C.dock0.run]').join());
  check('4 the panel counts it down in plain words', /^Repairing your fighter: [78] s$/.test(J('campDock0Panel(C).hint')) && J('(() => { const a = campDock0FixWait(C), k = campDock0Panel(C).key; __tick(120); return campDock0FixWait(C) === a - 2 && campDock0Panel(C).key !== k; })()'), J('campDock0Panel(C).hint'));
  check('5 he cannot launch before it is done: 0 and Up are taken and do nothing, a flight key does not launch him, and the checks go on', J('(() => { const a = K("Digit0"), b = K("ArrowUp"); C.input.thrust = 1; __tick(30); C.input.thrust = 0; return [a.used, a.ok, b.used, b.ok, St(), C.fq.docked, !!C.dock0.run || !!C.dock0.did.fuel, campDock0FixHolds(C)]; })()').join() === 'true,false,true,false,hangar,true,true,true');
  run('window.__s = hangarSecs(30) + 2.5 + 2 / 60;');
  check('6 the stop in the hangar is the fuel check and 7.5 s of repair (about 8 s), then the crew raises him', Math.abs(J('__s') - (0.45 + 7.5)) < 0.3 && J('St()') === 'raising', J('__s'));
  run('until(() => St() === "deck", 600);');
  check('7 on the deck again he is whole, and 0 launches him', J('(() => { const f = Fl(); const r = K("Digit0"); __tick(5); return [f.hp === f.maxHp, r.ok, St()]; })()').join() === 'true,true,out');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('E. a scratch, a wreck, no ore, and an order while he is mended');
{ const { g, J, run } = mk();
  run('dockAt(0, 2); inHangar(); window.__fix = C.dock0.fix; window.__s = hangarSecs(30);');
  check('1 a scratch (2 points): the floor, 2 s of repair after the fuel check', J('__fix') > 0 && J('__fix') < 0.05 && Math.abs(J('__s') - 2.45) < 0.2, J('[__fix, __s]').join());
  run('until(() => St() === "deck", 600); K("Digit0"); until(() => St() === "", 600); const f = dockAt(0.02); inHangar(); window.__s = hangarSecs(40);');
  check('2 next to dead: about 15 s of repair with ore', Math.abs(J('__s') - (0.45 + 0.98 * 15)) < 0.3, J('__s'));
  run('until(() => St() === "deck", 600); K("Digit0"); until(() => St() === "", 600); const f = dockAt(0.02); C.ore = 0; inHangar(); __tick(3); window.__paid = C.dock0.paid; window.__hint = campDock0Panel(C).hint; window.__s = hangarSecs(60);');
  check('3 with no ore to spare it is free and slow, 30 s in all and no more, and the panel says why', J('__paid') === false && Math.abs(J('__s') - 30) < 0.3 && /^Repairing slowly, no ore to spare: (30|29) s$/.test(J('__hint')), J('[__paid, __s, __hint]').join());
  run('until(() => St() === "deck", 600); K("Digit0"); until(() => St() === "", 600); dockAt(0.5); inHangar(); __tick(30); window.__r = campFleetQDo(C, "go", "key"); __tick(60);');
  check('4 an order of the Q list that sends the fleet out is taken, but he stays below until he is whole', J('[C.fq.docked, St(), C.dock0.want, campDock0FixHolds(C)]').join() === 'true,hangar,true,true', J('[__r && __r.ok, C.fq.docked, St(), C.dock0.want]').join());
  run('window.__s = hangarSecs(30); until(() => St() === "out" || St() === "", 900);');
  check('5 then the order takes him up and out by itself, whole', J('__s') > 5 && J('(() => { const f = Fl(); return [!!f, f && f.hp === f.maxHp, C.fq.docked, C.dock0.want]; })()').join() === 'true,true,false,false', J('[__s, St()]').join());
  run('calm(); until(() => St() === "", 900); const f = at(700, 1); C.ore = 500; C.missiles = Math.min(C.magazine | 0, CAMP.missile.max); K("Digit0"); until(() => St() === "deck", 3600); __tick(60); window.__r = K("Digit0"); __tick(5);');
  check('6 whole, he is not held at all: 0 on the deck launches him at once', J('[__r.ok, St(), campDock0FixHolds(C)]').join() === 'true,out,false', J('[__r.ok, St()]').join());
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('F. the switch off: the mend and the dock as before');
for (const [name, m] of [['?slowmend=0 in the address', () => mk('?preview=1&slowmend=0')], ['the flag off (the N panel, and every older node suite)', () => mk('?preview=1', '', false)]]) {
  const { g, J, run } = m();
  check(`1 ${name}: off; beside her 2.5 percent of his hull a second (a whole hull in 40 s)`, J('campSlowMendOn()') === false && J('campCockpitMendRate(C)') === 2.5 && near(J('(calm(), at(300, 0.4), mt(4))'), 0.1, 1e-9));
  check('2 a hit does not stop it', J('(() => { const f = at(300, 0.5); campHurt(C, f, 1); return [mt(1) > 0, campCockpitMendHeld(C, f)]; })()').join() === 'true,false');
  run('window.__f = dockAt(0.5); inHangar(); __tick(2);');
  check('3 docked at half his hull: no share is kept, both checks are the quick ones, nothing holds him', J('[C.dock0.fix, campDock0StepMs(C, "arm"), campDock0StepMs(C, "fuel"), campDock0FixHolds(C), campDock0FixWait(C)]').join() === '0,450,450,false,0');
  check('4 0 takes him out of the hangar at once, as before', J('(() => { const r = K("Digit0"); return [r.used, r.ok, St()]; })()').join() === 'true,true,raising');
  run('window.__f2 = dockAt(0.5); inHangar(); window.__s = hangarSecs(30);');
  check('5 left alone the stop is the two quick checks (under a second)', J('__s') < 1.2, J('__s'));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('G. Mission 1: beside the cruiser his small shield fills no faster than anywhere else');
{ const play = slowmend => { const g = nodeGame({ m1story: 'table', slowmend, store: new Map() }); return JSON.parse(g.run(`{ (() => { location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = true;
    const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = s => { for (let i = 0; i < 60 * s && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    run(20); const c = C.carrier, h = campCockpitFlown(C), noor = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== h)[0];
    [noor, h].forEach(u => { u.hp = u.maxHp * 0.4; u.fsh = 0; u.fshHitAt = C.t; u.hurtAt = C.t; }); const h0 = h.hp, dist = [campDist(noor, c), campDist(h, c)];
    run(2.5); const a = [noor.fsh, h.fsh, h.hp - h0]; run(1.4); const b = h.fsh; run(1.1); const d = h.fsh; run(3);
    return JSON.stringify({ dist, a, b, d, hull: (h.hp - h0) / h.maxHp, own: campCockpitMendRate(C), num: [CAMP.mend.flownShield, M1DEPLOY.heal.shield, M1DEPLOY.heal.wait, CAMP.fshield.delay, CAMP.fshield.rate], k: campFShieldK(C, h) }); })() }`)); };
  const on = play('table'), off = play(false);
  console.log('   on:  ' + JSON.stringify(on) + '\n   off: ' + JSON.stringify(off));
  check('1 the numbers: the cruiser adds 0 points a second to his shield (CAMP.mend.flownShield); the pilots\' 10 a second from 1.5 s after a hit is as it was', on.num.join() === '0,10,1.5,4,5' && on.dist[0] < 700 && on.dist[1] < 700, on.num.join());
  check('2 2.5 s after a hit beside her: Noor\'s shield is filling (as before), his is not, and his hull has not mended (no mending under fire)', on.a[0] >= 8 && on.a[1] === 0 && on.a[2] === 0, on.a.join());
  check('3 his shield waits its own 4 s (nothing at 3.9 s), then fills at its own rate: 5 points a second times CAMP.fshield.flownK, his shield being that many times the wing\'s (23 Dec 2026, src/campfshield.js)', on.b === 0 && on.k === 3 && on.d > 3 * on.k && on.d < 7 * on.k, [on.b, on.d, on.k].join());
  check('4 his hull: 8 s after the hit he has mended a little by the cruiser\'s own trickle (never more than 4 s of it, a fifteenth of a hull), not by Mission 1\'s 3 percent a second as well', on.hull > 0 && on.hull <= 4 / 60 + 1e-6 && on.hull < off.hull / 2 && on.own > 0, [on.hull, off.hull].join());
  check('5 the switch off: his shield fills beside her as the pilots\' does, and his hull mends at once, as before', off.a[1] >= 8 && off.a[2] > 0 && off.hull > 0.1 && off.own === 2.5, [off.a.join(), off.hull].join());
}

console.log(failed ? `\nFAILED: ${failed} of ${n} checks` : `\nALL OK: ${n} checks`);
process.exit(failed ? 1 : 0);
