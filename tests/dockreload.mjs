// smoke: DOCKING RELOADS HIS MISSILES FOR ORE (Troy, 19 Dec 2026: "docking should reload my missles"; each costs ore, too little ore reloads what the ore pays for), and the deck says what it did
// A. campDockReload: R's price a missile, from the ore over the shield's reserve; short of ore it loads what the ore pays; a build under way is finished and not counted as bought; a full rack is nothing
// B. the real dock (key 0, one button) on the lane's mission 1.1: he is taken below for a rack with room, even when the ore pays none; the switch off is the dock of before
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
console.log(`\n${n - failed} of ${n} passed`);
process.exit(failed ? 1 : 0);
