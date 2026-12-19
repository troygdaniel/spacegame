// smoke: a wing pilot guards the ship of yours you right click (Troy, 14 Dec 2026): with Noor or Pim selected, a right click on another pilot's fighter, on Hale, on the cruiser or on a ship you protect orders that pilot to guard it by the pilots' own Guard, in the words of Hale's guard and with its dashed line; on himself nothing new; a hostile and empty space are as they were; Hale's and the cruiser's own right clicks are as they were; ?rguard=0 is the old click
// Run: node tests/camprguard.mjs   (exit code 1 on a failed check)
// Troy: "select a fighter (pim, noor, hale or cruiser). and then right clicking another friendly should let me ask the first to guard the second." The real rules (campStep at 60 a second) on the lane's mission 1.1.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ CAMP.flags.m1deploy = false; }`);   // THIS SUITE PINS THE ROWS AS THEY ARE WITH THE SWITCH OF 18 DEC 2026 OFF (?m1deploy=0, src/m1deploy.js): tests/m1deploy-rclick.mjs pins the right click with it on
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.L = (x, y, z) => campClickOrdClick(C, x, y, z || 1, 'left');
    window.R = (x, y, z) => campClickOrdClick(C, x, y, z || 1, 'right');
    window.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    window.lines = () => campClickOrdShow(C).list;
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier; window.T = C.by["freighter-t1"];
    window.N = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.M = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u !== N && u.hp > 0); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch');
{ const { g, J } = mk();
  check('1 ON in the table (CAMP.flags.rguard), and the lane has Hale, two wing pilots, the cruiser and the transport', J('[CAMP.flags.rguard, campRClickGuardOn(), campRClickOn(C), !!F, !!N, !!M, !!T, N.squad !== M.squad]').join() === 'true,true,true,true,true,true,true,true');
  check('2 off by ?rguard=0 and by the flag', [mk('?preview=1&rguard=0').J('campRClickGuardOn()'), mk('?preview=1', 'CAMP.flags.rguard = false;').J('campRClickGuardOn()')].join() === 'false,false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. a wing pilot selected, RIGHT on a ship of yours: he guards it');
{ const { g, J, run } = mk();
  run('M.x = N.x + 1400; M.y = N.y + 300; campSelHold(C, N.squad); window.__o = JSON.stringify(M.order); window.__n = C.orders.guard | 0; window.__r = R(M.x, M.y);');
  check('1 right on the other pilot\'s fighter: the pilots\' own Guard, on that fighter, to him alone (the other pilot\'s order is untouched)', J('[__r.used, __r.ok, __r.verb, N.order.type, N.order.at.kind, N.order.at.id === M.id, JSON.stringify(M.order) === __o, (C.orders.guard | 0) - __n]').join() === 'true,true,guard,guard,friend,true,true,1', JSON.stringify(J('[__r, N.order]')));
  check('2 the words are those of Hale\'s guard ("Noor  guard  Pim"), and he is still the selection (the click did not make the other pilot WHO)', J('__r.say') === J('[campRClickSel(C).name, "guard", campClickOrdUnitName(M)].join("  ")') && J('[campRClickSel(C).who, campRClickSel(C).unit === N, C.sel === CAMP_SELPILOT + N.squad]').join() === 'pilot,true,true', J('__r.say'));
  check('3 the picture: one dashed line of the click orders\' own list, kind guard, from him to the ship guarded, with its ring', J('(() => { const l = lines(); return [l.length, l[0].who, l[0].kind, l[0].unit === N, l[0].to.x === M.x, l[0].to.r > 0, l[0].at === C.t]; })()').join() === '1,pilot,guard,true,true,true,true');
  check('4 an event of the click orders says it', J('C.events.some(e => e.type === "clickord" && e.who === "pilot" && e.verb === "guard" && e.id === N.id && e.target === M.id)') === true);
  run('window.__d0 = dist(N, M); for (let i = 0; i < 60 * 25; i++) __tick(1);');
  check('5 he flies to it and stays by it: 25 s on he is within 400 px (he was over 1000 away), the order and the line still standing', J('[__d0 > 1000, dist(N, M) < 400, N.order.type, N.order.at.id === M.id, lines().length]').join() === 'true,true,guard,true,1', JSON.stringify(J('[__d0, dist(N, M)]')));
  run('window.__r = R(F.x, F.y);');
  check('6 a second right click, no new selection, on HALE: he guards Hale ("guard  Hale"); one line, to Hale; Hale is given no order and is not selected', J('[__r.ok, __r.verb, N.order.at.id === F.id, lines().length, lines()[0].to.x === F.x, !C.clickord.hale, C.clickord.sel]').join() === 'true,guard,true,1,true,true,' && /^\S+ {2}guard {2}\S+/.test(J('__r.say')), JSON.stringify(J('[__r, N.order]')));
  run('window.__r = R(T.x, T.y);');
  check('7 on the ship you protect (the transport): he guards it, and it is the target held, as a click on it always made it', J('[__r.ok, __r.verb, N.order.type, N.order.at.id === T.id, lines()[0].to.x === T.x, !!C.fsel]').join() === 'true,guard,guard,true,true,true' && / {2}guard {2}Transport/.test(J('__r.say')), JSON.stringify(J('[__r, N.order, C.fsel]')));
  run('window.__r = R(c.x, c.y - c.r * 0.5);');
  check('8 on the cruiser: he guards her (where a pilot rests), with the line to her; she is given no order', J('[__r.ok, __r.verb, N.order.type, N.order.at.kind, lines().length, lines()[0].to.x === c.x, !C.clickord.cruiser]').join() === 'true,guard,guard,carrier,1,true,true' && /^\S+ {2}guard {2}Cruiser$/.test(J('__r.say')), JSON.stringify(J('[__r, N.order]')));
  run('window.__o = N.order; window.__r = R(N.x, N.y);');
  check('9 right on HIMSELF: nothing new (not a click order, his order stands, he is still who)', J('[__r.used, N.order === __o, campRClickSel(C).unit === N]').join() === 'false,true,true');
  run('R(M.x, M.y); campWingOrder(C, N.squad, "hold", { x: N.x + 300, y: N.y }, "key"); ');
  check('10 another order to him ends the line (and a go by the right click draws its own)', J('[lines().length, Object.keys(C.clickord.wing).length]').join() === '0,0' && J('(() => { R(N.x + 900, N.y - 500); const l = lines(); return [l.length, l[0].kind]; })()').join() === '1,go');
  run('R(M.x, M.y); M.hp = 0; __tick(2);');
  check('11 the ship guarded is lost: the line is gone', J('lines().length') === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. what was, stays');
{ const { g, J, run } = mk();
  run('campSelHold(C, N.squad); window.X = campSpawn(C, "gunship", N.x + 600, N.y); X.hp = X.maxHp = 1e6; X.hold = true; window.__o = N.order; window.__r = R(X.x, X.y);');
  check('1 a pilot selected, right on a HOSTILE: not a click order (the old order key\'s click has it), no guard written', J('[__r.used, N.order === __o, lines().length]').join() === 'false,true,0');
  run('X.hp = 0; __tick(2); window.__r = R(N.x + 900, N.y - 500);');
  check('2 a pilot selected, right on empty space: go there, as before', J('[__r.verb, N.order.type]').join() === 'go,hold');
  run('campSelClear(C); window.__o = JSON.stringify(N.order); window.__r = R(M.x, M.y);');
  check('3 nobody selected, right on a pilot: the old click, no order', J('[__r.used, JSON.stringify(N.order) === __o]').join() === 'false,true');
  run('L(F.x, F.y); window.__a = R(N.x, N.y); window.__b = R(T.x, T.y); window.__s = R(F.x, F.y);');
  check('4 HALE selected: right on a pilot and on the transport is his guard (the click orders\' own), on himself nothing', J('[__a.verb, __b.verb, C.clickord.hale.kind, C.clickord.hale.target === T.id, __s.ok, C.clickord.sel]').join() === 'guard,guard,guard,true,false,hale');
  run('F.x += 2500; L(c.x, c.y); window.__a = R(F.x, F.y); window.__h = C.nav.id === "ship:" + F.id; window.__b = R(N.x, N.y); window.__s = R(c.x, c.y);');
  check('5 THE CRUISER selected: right on Hale guards him, on a pilot guards that pilot, on herself nothing', J('[__a.verb, __h, __b.verb, C.clickord.cruiser.target === N.id, __s.ok, C.clickord.sel]').join() === 'guard,true,guard,true,false,cruiser', JSON.stringify(J('[__a, __b]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the way back');
{ const off = mk('?preview=1&rguard=0'), fl = mk('?preview=1', 'CAMP.flags.rguard = false;');
  check('1 ?rguard=0 and the flag off: with a pilot selected a right click on another pilot, on Hale, on the cruiser or on the transport is the old click\'s, exactly (not used, no order written, no line)', [off, fl].map(m => m.J('(() => { campSelHold(C, N.squad); const o = JSON.stringify(N.order), r = [R(M.x, M.y), R(F.x, F.y), R(c.x, c.y - c.r * 0.5), R(T.x, T.y)].map(x => x.used); return [r.join("/"), JSON.stringify(N.order) === o, !C.clickord.wing]; })()').join()).join(' ') === 'false/false/false/false,true,true false/false/false/false,true,true');
  check('2 ?rguard=0: the go there and Hale\'s guard are as they were', off.J('(() => { campSelHold(C, N.squad); const a = R(N.x + 900, N.y - 500).verb; L(F.x, F.y); return [a, R(T.x, T.y).verb]; })()').join() === 'go,guard');
  const rc = mk('?preview=1&rclick=0');
  check('3 ?rclick=0 (two left clicks): a right click with a pilot selected is never a click order', rc.J('(() => { campSelHold(C, N.squad); const o = JSON.stringify(N.order); return [R(M.x, M.y).used, JSON.stringify(N.order) === o]; })()').join() === 'false,true');
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
