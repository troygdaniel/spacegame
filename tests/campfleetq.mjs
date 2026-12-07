// smoke: fleet orders (card space-game-q-fleet-orders): you fly only Hale, Q has four orders (go, with me, defend, dock), Hale flies home on autopilot for defend and dock only, docked refills, the cruiser is never hand-flown and is very hard to kill
// Run: node tests/campfleetq.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = lab => { Object.assign(CAMP.cockpit, { hpK: 1, turrets: 'off', lockMode: 0, faceTarget: 0, fleetq: 1, fqTough: 0.25, fqRefill: 4 }); const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; }); C.lab = !!lab;
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = 3000; C.carrier.y = 0; C.carrier.vx = 0; C.carrier.vy = 0; window.__f = f; campSeen = () => true; return C; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
}`);

console.log('A. it is a lab mode');
g.run('__mk(false);');
check('outside the lab (and with no lane address) the mode is off, the old Q list stays', J('campFleetQOn(C)') === false);
g.run('__mk(true);');
check('in the lab it is on', J('campFleetQOn(C)') === true);
check('the Q list has four rows: Fly to the goal, With me, Defend the cruiser, Dock', J('campFleetQRows().map(r => r.fq).join()') === 'go,with,defend,dock' && /Dock/.test(J('campFleetQRows()[3].label')));
check('the shipped table: fleetq is on in the lab only (fqShip 0), the cruiser takes a quarter of a hit', /fleetq: 1, fqShip: 0, fqTough: 0\.25/.test(src('src/campaign.js')));

console.log('B. the cruiser is never hand-flown, and is very hard to kill');
g.run('__mk(true); C.cockpit && campCockpitGive(C, "hand"); C.input.turn = 1; C.input.thrust = 1; window.__r0 = C.carrier.rot; window.__x0 = C.carrier.x; __tick(30);');
check('the arrows do nothing for the cruiser (no turn, no thrust)', J('Math.abs(C.carrier.rot - __r0) < 1e-6 && Math.abs(C.carrier.x - __x0) < 1'), J('[C.carrier.rot, __r0, C.carrier.x, __x0]'));
g.run('__mk(true); C.shield = 0; window.__h0 = C.carrier.hp; campHurt(C, C.carrier, 80, "x");');
check('a hit of 80 does 20 to the cruiser (fqTough 0.25)', J('Math.abs(__h0 - C.carrier.hp - 20) < 0.01'), J('__h0 - C.carrier.hp'));
g.run('__mk(true); C.shield = 0; campHurt(C, C.carrier, 1e6, "x");');
check('but it is not unkillable', J('C.carrier.hp <= 0'));
g.run('__mk(true); C.shield = 0; C.events.length = 0; campHurt(C, C.carrier, 40, "x"); __tick(2);');
check('a hit on the cruiser says CRUISER UNDER ATTACK (an event for the screen), not again within five seconds', J('C.events.filter(e => e.type === "fqwarn").length') === 1 && (g.run('C.events.length = 0; campHurt(C, C.carrier, 40, "x"); __tick(2);'), J('C.events.filter(e => e.type === "fqwarn").length') === 0));

console.log('C. the old orders are gone');
g.run('__mk(true);');
check('Repair hull, Emergency shields and Dock at the outpost say no', ['repair', 'emergency', 'dock'].every(o => J(`campOrder(C, '${o}', '', 'key').ok`) === false));
g.run('__mk(false);');
check('outside the lab the repair order is what it was (not blocked)', J("campFleetQBlocks(C, 'repair')") === false);

console.log('D. 2: with me');
g.run('__mk(true); __tick(2); window.__p = campFleetQPilots(C); campFleetQDo(C, "with", "key"); __tick(40);');
check('the pilots guard Hale', J('__p.length > 0 && __p.every(u => u.order && u.order.type === "guard" && u.order.at && u.order.at.id === __f.id)'), J('__p.map(u => u.order)'));
g.run('window.__foe = campSpawn(C, "raider", 900, 0); __foe.hp = __foe.maxHp = 99999; C.tgt = __foe.id; __tick(40);');
check('with a target picked they attack it', J('__p.every(u => u.order && u.order.type === "attack" && u.order.target === __foe.id)'), J('__p.map(u => u.order)'));
check('the cruiser comes to Hale (an autopilot on, Hale not moved)', J('!!(C.nav && C.nav.on) && __f.x === 0 && __f.rot === 0'), J('[C.nav && C.nav.on, __f.x, __f.rot]'));

console.log('E. 3: defend the cruiser, Hale flies home');
g.run('__mk(true); __tick(2); campFleetQDo(C, "defend", "key"); window.__d0 = campDist(__f, C.carrier); __tick(60);');
check('Hale flies toward the cruiser by himself (no key pressed)', J('campDist(__f, C.carrier) < __d0 - 50'), J('[__d0, campDist(__f, C.carrier)]'));
check('the pilots guard the cruiser', J('campFleetQPilots(C).every(u => u.order && u.order.type === "guard" && u.order.at.kind === "carrier")'));
g.run('__tick(900);');
check('he stops by the cruiser and the autopilot lets go', J('C.fq.home === "" && campDist(__f, C.carrier) < 400 && Math.hypot(__f.vx, __f.vy) < 80'), J('[C.fq.home, campDist(__f, C.carrier)]'));
g.run('__mk(true); __tick(2); campFleetQDo(C, "defend", "key"); __tick(20); window.__x1 = __f.x; C.cockpit.input.turn = -1; __tick(2);');
check('a key of the stick takes it back at once', J('C.fq.home === ""'), J('C.fq.home'));

console.log('F. 1 and 2 never move Hale');
g.run('__mk(true); __tick(2); campFleetQDo(C, "with", "key"); __tick(60);');
check('With me: Hale has not moved on his own', J('__f.x === 0 && __f.y === 0 && __f.vx === 0'), J('[__f.x, __f.vx]'));

console.log('G. 4: dock');
g.run('__mk(true); __tick(2); campFleetQDo(C, "dock", "key"); __tick(30);');
check('every pilot is recalled', J('campFleetQPilots(C).every(u => u.order && u.order.type === "recall")'));
g.run('__tick(1500);');
check('Hale flew home and docked: the stick is the cruiser\'s, his fighter is in the bay', J('C.fq.docked === true && C.cockpit === null && __f.docked === true'), J('[C.fq.docked, !!C.cockpit, __f.docked, campDist(__f, C.carrier)]'));
g.run('C.carrier.hp = C.carrier.maxHp * 0.3; C.shield = 0; __tick(30 * 5);');
check('docked, the cruiser\'s hull and shield refill by themselves', J('C.carrier.hp >= C.carrier.maxHp - 0.5 && C.shield >= campShieldMax(C) - 0.5'), J('[C.carrier.hp, C.carrier.maxHp, C.shield]'));
g.run('campNavGo(C, campNavFind(C, "the objective").row, false); __tick(3);');
check('docked, a spot picked on the map is flown in a burn', J('C.nav && C.nav.on && C.nav.fast === true && C.nav.burn > 1'), J('C.nav'));
check('the cruiser\'s own autopilot steering is not taken for a key: Hale is still aboard while it burns', J('C.fq.docked === true'), J('[C.fq.docked, C.input]'));
g.run('C.input.thrust = 1; __tick(3);');
check('a flight key launches Hale at once, whole, and he has the stick', J('C.fq.docked === false && C.cockpit !== null && !!campCockpitFlown(C)'), J('[C.fq.docked, !!C.cockpit]'));

console.log('G2. everyone comes back out of the bay');
g.run('window.__n0 = C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0).length; __mk(true); __tick(2); window.__n0 = C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0).length; campFleetQDo(C, "dock", "key"); __tick(30 * 60);');
check('everyone docked: the pilots and Hale are all in the bay', J('C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0 && !u.docked).length') === 0 && J('C.fq.docked') === true, J('[C.bay.fighters, C.fq.docked]'));
g.run('C.input.thrust = 1; __tick(3); C.input.thrust = 0; __tick(30 * 6);');
check('a flight key launches Hale AND the wing, and the dock order\'s upkeep does not call them in again', J('C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0 && !u.docked).length') === J('__n0') && J('C.fq.mode') !== 'dock', J('[C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0 && !u.docked).length, __n0, C.fq.mode]'));
g.run('__mk(true); __tick(2); campFleetQDo(C, "dock", "key"); __tick(30 * 60); campFleetQDo(C, "with", "key"); __tick(30 * 6);');
check('order 2 from the bay launches everyone too (Hale has the stick, the pilots guard him)', J('!!campCockpitFlown(C) && C.ships.filter(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0 && !u.docked).length') === J('__n0') && J('C.fq.docked') === false);
g.run('__mk(true); __tick(2); campFleetQDo(C, "dock", "key"); __tick(30 * 60); campFleetQDo(C, "defend", "key"); __tick(30 * 6);');
check('order 3 from the bay launches everyone and Hale flies home', J('!!campCockpitFlown(C) && C.fq.docked === false'));

console.log('G3. order 1 flies Hale too');
g.run('__mk(true); __tick(2); window.__hx = __f.x; campFleetQDo(C, "go", "key"); C.carrier.x = 3000; C.carrier.vx = 0; __tick(60);');
check('order 1 puts Hale on autopilot after the cruiser (a way home, no key pressed), and a key takes it back', J('C.fq.home === "go"') && (g.run('C.cockpit.input.turn = 1; __tick(2);'), J('C.fq.home === ""')), J('C.fq.home'));

console.log('H. the wording and the wiring');
check('the file is loaded by index.html after the panel', /camppanel\.js"><\/script>\s*<script src="src\/campfleetq\.js">/.test(src('index.html')));
check('the tick calls Before and Step; the panel runs a row with fq', /campFleetQBefore\(C, dt\)/.test(src('src/campaign.js')) && /campFleetQStep\(C, dt\)/.test(src('src/campaign.js')) && /row\.fq\) return campFleetQDo/.test(src('src/camppanel.js')));
console.log(failed ? `FLEET Q FAIL (${failed})` : `FLEET Q PASS (${n} checks)`); process.exit(failed ? 1 : 0);
