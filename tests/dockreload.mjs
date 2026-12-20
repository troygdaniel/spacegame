// smoke: DOCKING RELOADS HIS MISSILES FOR ORE (Troy, 19 Dec 2026: "docking should reload my missles"; each costs ore, too little ore reloads what the ore pays for), and the deck says what it did
// A. campDockReload: R's price a missile, from the ore over the shield's reserve; short of ore it loads what the ore pays; a build under way is finished and not counted as bought; a full rack is nothing
// B. the real dock (key 0, one button) on the lane's mission 1.1: he is taken below for a rack with room, even when the ore pays none; the switch off is the dock of before
// C. the deck's line (change 16): "3 missiles reloaded, -60 ore." in place of "Guns loaded"; the short and the none lines; a full rack keeps the old line
// Run: node tests/dockreload.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const mkJ = g => e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));

console.log('A. the reload itself');
{ const g = nodeGame(), J = mkJ(g);
  g.run(`window.__m = (ore, missiles) => { window.C = campNew('home', [], { seed: 1, god: true }); C.ore = ore; C.missiles = missiles; C.queued = 0; C.reloadAt = 0; C.events.length = 0; return 1; };`);
  const COST = J('CAMP.missile.cost'), RES = J('CAMP.ore.reserve'), MAG = J('CAMP.missile.magazine');
  check('the switch is on in the table, the price is R\'s (CAMP.missile.cost, 20) and the dock does not spend the reserve (dockDeep false)', J('[CAMP.flags.dockreload, campDockReloadOn(), CAMP.missile.dockDeep]').join() === 'true,true,false' && COST === 20 && J('campMissileCost()') === COST);
  J('__m(600, 3)');
  check('3 missing, ore to spare: 3 reloaded for 3 times the price, the rack is full, and it is remembered', JSON.stringify(J('(() => { const R = campDockReload(C); return [R.n, R.ore, R.left, R.built, C.missiles, C.ore, C.dockReload === R, C.events.some(e => e.type === "mbuilt")]; })()')) === JSON.stringify([3, 3 * COST, 0, 0, MAG, 600 - 3 * COST, true, true]));
  check('a full rack: nothing to say, nothing spent', J('(() => { const o = C.ore, R = campDockReload(C); return [R === null, C.ore === o, C.dockReload === null]; })()').join() === 'true,true,true');
  J(`__m(${RES + 2 * COST + 5}, 1)`);
  check('too little ore: it reloads what the ore over the reserve pays (2 of 5) and says how many slots are left; the reserve is whole', JSON.stringify(J('(() => { const R = campDockReload(C); return [R.n, R.ore, R.left, C.missiles, C.ore]; })()')) === JSON.stringify([2, 2 * COST, MAG - 3, 3, RES + 5]));
  J(`__m(${RES}, 2)`);
  check('ore at the reserve: none reloaded, none spent, and that too is remembered (0 of 4)', JSON.stringify(J('(() => { const R = campDockReload(C); return [R.n, R.ore, R.left, C.missiles, C.ore]; })()')) === JSON.stringify([0, 0, MAG - 2, 2, RES]));
  J('__m(600, 2)'); g.run('C.reloadAt = C.t + 5000; C.queued = 2;');
  check('a build under way (paid before) is finished and not counted as bought; the queue is emptied', JSON.stringify(J('(() => { const R = campDockReload(C); return [R.n, R.ore, R.built, R.left, C.missiles, C.reloadAt, C.queued]; })()')) === JSON.stringify([MAG - 3, (MAG - 3) * COST, 1, 0, MAG, 0, 0]));
  J(`__m(${2 * COST + 5}, 0)`); g.run('CAMP.missile.dockDeep = true;');
  check('CAMP.missile.dockDeep true: the dock may spend the reserve too (2 for 45 ore aboard)', JSON.stringify(J('(() => { const R = campDockReload(C); return [R.n, R.ore, C.ore]; })()')) === JSON.stringify([2, 2 * COST, 5]));
  g.run('CAMP.missile.dockDeep = false;');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. the dock');
function mk(tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() }), J = mkJ(g);
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.said = () => C.events.filter(e => e.type === 'dock0' && e.key).map(e => e.key);
    window.St = () => campDock0State(C);
    __tick(360); window.c = C.carrier;
    window.dock = (ore, missiles) => { C.ships.forEach(u => { if (u.team !== 'earth') u.hp = 0; }); __tick(2); const f = campCockpitFlown(C); f.hp = f.maxHp; f.x = c.x + 700; f.y = c.y + 60; f.vx = c.vx || 0; f.vy = c.vy || 0; C.shield = CAMP.carrier.shield; C.ore = ore; C.missiles = missiles; C.reloadAt = 0; C.queued = 0; C.events.length = 0; window.__seen = {}; campDock0KeyCode(C, 'Digit0'); let i = 0, ready = 0; for (; i < 7200 && ready < 30; i++) { __tick(1); __seen[St()] = 1; ready = St() === 'deck' && C.dock0.svc === '' ? ready + 1 : 0; } return i < 7200; }; }`);
  return { g, J };
}
{ const { g, J } = mk();
  const COST = J('CAMP.missile.cost'), RES = J('CAMP.ore.reserve'), PAY = J('CAMP.repair.ore');
  check('on the lane the one button dock is on', J('[campDock0On(C), campDock0One(C)]').join() === 'true,true');
  check('he docks with 2 of 6 and 600 ore: taken below, the rack is full; the missiles bought at the dock cost R\'s price each (one more may have been building on the way in, paid before)', J('dock(600, 2)') === true && J('(() => { const R = C.dockReload; return !!__seen.hangar && C.missiles === 6 && R.left === 0 && R.n + R.built === 4 && R.n >= 3 && R.ore === R.n * CAMP.missile.cost; })()') === true, JSON.stringify(J('[__seen, C.missiles, C.dockReload, C.ore]')));
  check('the store lost the four missiles\' ore and the turn-round\'s own price (CAMP.repair.ore), nothing more', Math.abs(J('600 - C.ore') - (4 * COST + PAY)) <= 1, String(J('C.ore')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J } = mk();
  const RES = J('CAMP.ore.reserve');
  check('he docks with 1 of 6 and the ore at the reserve: still taken below (the rack has room), none reloaded, the reserve whole', J(`dock(${RES}, 1)`) === true && JSON.stringify(J('[!!__seen.hangar, C.missiles, C.dockReload.n, C.dockReload.ore, C.dockReload.left, Math.round(C.ore)]')) === JSON.stringify([true, 1, 0, 0, 5, RES]), JSON.stringify(J('[__seen, C.missiles, C.dockReload, C.ore]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J } = mk('CAMP.flags.dockreload = false;');
  const RES = J('CAMP.ore.reserve');
  check('the switch off: a whole ship with room in the rack and no ore to spare is not taken below, as before', J(`dock(${RES}, 1)`) === true && JSON.stringify(J('[!!__seen.hangar, C.missiles, C.dockReload == null]')) === JSON.stringify([false, 1, true]), JSON.stringify(J('[__seen, C.missiles]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J } = mk('CAMP.flags.dockreload = false;');
  check('the switch off, ore to spare: the rack still loads in the hangar (the fill of 5 Dec), nothing remembered', J('dock(600, 2)') === true && JSON.stringify(J('[!!__seen.hangar, C.missiles, C.dockReload == null]')) === JSON.stringify([true, 6, true]));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('C. the deck says what the reload did');
{ const g = nodeGame(), J = mkJ(g);
  const L = r => J(`(() => { const x = campDockReloadLine(${JSON.stringify(r)}); return x ? uiText(x.key, x.vars) : ''; })()`);
  check('all of them: "Deck. 3 missiles reloaded, -60 ore."', L({ n: 3, ore: 60, left: 0, built: 0 }) === 'Deck. 3 missiles reloaded, -60 ore.', L({ n: 3, ore: 60, left: 0, built: 0 }));
  check('one: "1 missile", not "1 missiles"', L({ n: 1, ore: 20, left: 0, built: 0 }) === 'Deck. 1 missile reloaded, -20 ore.');
  check('the ore ran short: it says how many more it could not pay', L({ n: 2, ore: 40, left: 3, built: 0 }) === 'Deck. 2 missiles reloaded, -40 ore. No ore to spare for 3 more.' && L({ n: 1, ore: 20, left: 4, built: 0 }) === 'Deck. 1 missile reloaded, -20 ore. No ore to spare for 4 more.');
  check('the ore paid for none: it says so', L({ n: 0, ore: 0, left: 5, built: 0 }) === 'Deck. No missiles reloaded. No ore to spare.');
  check('nothing to say: no record (a full rack), or only the build under way was finished', L(null) === '' && L({ n: 0, ore: 0, left: 0, built: 1 }) === '');
  check('every line is in the content tables', J(`['done','done1','short','short1','none'].every(k => uiText('dock0.reload.' + k, { n: 2, ore: 40, left: 1 }).indexOf('dock0.') < 0)`) === true);
}
{ const { g, J } = mk();
  check('at the dock, 2 of 6 and 600 ore: the deck\'s word after the hangar is the reload\'s line, with the count and the ore, in place of "Guns loaded"', J('dock(600, 2)') === true && J('(() => { const e = C.events.filter(e => e.type === "dock0" && e.key), R = C.dockReload, x = e.find(v => /^dock0\\.reload\\./.test(v.key)); return !!x && x.who === "deck" && x.key === "dock0.reload.done" && x.vars.n === R.n && x.vars.ore === R.ore && uiText(x.key, x.vars) === "Deck. " + R.n + " missiles reloaded, -" + R.ore + " ore." && !e.some(v => v.key === "dock0.say.arm"); })()') === true, JSON.stringify(J('[said(), C.dockReload]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J } = mk();
  check('ore at the reserve: the deck says none were reloaded', J('dock(CAMP.ore.reserve, 1)') === true && J('said().join()') === 'dock0.clear.3,dock0.deck,dock0.reload.none', String(J('said().join()')));
}
{ const { g, J } = mk();
  check('a full rack: no reload line is said', J('(() => { C.ships.forEach(u => { if (u.team !== "earth") u.hp = 0; }); return 1; })()') === 1 && J('(() => { const ok = dock(600, 6); return ok; })()') === true && !/reload/.test(String(J('said().join()'))), String(J('said().join()')));
}
{ const { g, J } = mk('CAMP.flags.dockreload = false;');
  check('the switch off: the old line whatever was loaded', J('dock(600, 2)') === true && J('said().join()') === 'dock0.clear.3,dock0.deck,dock0.say.arm', String(J('said().join()')));
}
console.log(`\n${n - failed} of ${n} passed`);
process.exit(failed ? 1 : 0);
