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
// (key 0's flight deck, CAMP.flags.dock0, changes Hale's part of order 4 and of the orders out of the bay: tests/campdock0.mjs section K. G and G2 are the old way, with the switch off)
g.run('CAMP.flags.dock0 = false;');
g.run('__mk(true); __tick(2); campFleetQDo(C, "dock", "key"); __tick(30);');
check('every pilot is recalled', J('campFleetQPilots(C).every(u => u.order && u.order.type === "recall")'));
g.run('__tick(1500);');
check('Hale flew home and docked: the stick is the cruiser\'s, his fighter is in the bay', J('C.fq.docked === true && C.cockpit === null && __f.docked === true'), J('[C.fq.docked, !!C.cockpit, __f.docked, campDist(__f, C.carrier)]'));
g.run('C.carrier.hp = C.carrier.maxHp * 0.3; C.shield = 0; __tick(30 * 5);');
check('docked, the cruiser\'s hull and shield refill by themselves', J('C.carrier.hp >= C.carrier.maxHp - 0.5 && C.shield >= campShieldMax(C) - 0.5'), J('[C.carrier.hp, C.carrier.maxHp, C.shield]'));
// docked, the cruiser's guns fire by themselves, no key held (card space-game-cruiser-fires-docked; Troy, 7 Dec: "the cruiser should fire on its own when I am docked")
g.run('__mk(true); CAMP.cockpit.turrets = "auto"; __tick(2); campFleetQDo(C, "dock", "key"); __tick(1500); window.__foe = campSpawn(C, "raider", C.carrier.x + 300, C.carrier.y + 100); __foe.hold = true; __foe.hp = __foe.maxHp = 1e9; __foe.vx = __foe.vy = 0; C.input.fire = false; __tick(90);');
check('docked with no key held: the turrets fire at a raider in reach and hit it', J('C.fq.docked === true && C.cockpit === null && campFiring(C) === false && __foe.hp < __foe.maxHp'), J('[C.fq.docked, campFiring(C), __foe.hp, __foe.maxHp]'));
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

g.run('CAMP.flags.dock0 = true;');

console.log('G3. order 1 flies Hale too');
g.run('__mk(true); __tick(2); window.__hx = __f.x; campFleetQDo(C, "go", "key"); C.carrier.x = 3000; C.carrier.vx = 0; __tick(60);');
check('order 1 puts Hale on autopilot after the cruiser (a way home, no key pressed), and a key takes it back', J('C.fq.home === "go"') && (g.run('C.cockpit.input.turn = 1; __tick(2);'), J('C.fq.home === ""')), J('C.fq.home'));

console.log('I. W, E, Enter and the top-left panel');
g.run('campFleetQInstall(true);');
check('W has Noor and Pim only (no Hale): 1 and 2', J("campPanelList(campNew(1, [], { seed: 3 }), 'fleet').filter(r => r.who).map(r => r.who).join()") === 'pilot:green,pilot:yellow');
g.run('__mk(true); __tick(30 * 8);');
check('E has the transport and the miner as 1 and 2, no Me', J('campFriNumbered(C).map(e => e.number + ":" + e.name).join()') === '1:Transport,2:Miner', J('campFriNumbered(C).map(e => e.number + ":" + e.name).join()'));
g.run('window.__P = null; { const P = campPanelNew(); window.__P = P; campFleetQPickClear = 0; }');
check('nothing picked: the top-left panel has no ship to show', J('campFleetQPick(C)') === null);
g.run('campSelPick(C, "pilot:green", "key");');
check('a W pilot picked: the panel shows the pilot (Noor in the game), her hull and what she is doing (guarding the cruiser)', J('campFleetQPick(C) && campFleetQPick(C).name === campSelNow(C).name && /guarding the cruiser/.test(campFleetQPick(C).doing) && campFleetQPick(C).hull > 0.9'), JSON.stringify(J('campFleetQPick(C)')));
check('a pilot guarding another pilot: the panel names him by his name, not "Fighter 7"', J(`(() => { const P = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && campPilotName(u)), b = P[P.length - 1]; return !!b && campFleetQDoing(C, { kind: 'fighter', order: { type: 'guard', at: { kind: 'ship', id: b.id } } }) === 'guarding ' + campPilotName(b) && !/fighter/i.test(campPilotName(b)); })()`));
g.run('campFriJump(C, 2, "key");');
check('an E ship picked: the panel shows her (the miner) instead, with her hull', J('campFleetQPick(C) && campFleetQPick(C).name === "Miner" && campFleetQPick(C).hull > 0'), J('campFleetQPick(C)'));
g.run('{ const P = campPanelNew(); window.__r = campPanelKey(P, C, "Enter", 2000); }');
check('Enter with the volley on and Hale flown: Noor goes to guard the miner', J('__r.ran === true && __r.ok === true') && J('(() => { const n = C.ships.find(u => u.team === "earth" && u.pilot === "kara" || u.squad === "green"); return !!n && n.order && n.order.type === "guard" && n.order.at && n.order.at.id === "miner-4"; })()'), J('[__r, C.ships.filter(u => u.team === "earth" && u.kind === "fighter").map(u => [u.pilot, u.squad, u.order])]'));
g.run('window.__foe = campSpawn(C, "raider", 900, 0); __foe.hp = __foe.maxHp = 9999; C.fsel = ""; C.tgt = __foe.id; { const P = campPanelNew(); window.__r2 = campPanelKey(P, C, "Enter", 4000); }');
check('Enter with an enemy picked: the picked pilot attacks it', J('__r2.ran === true && __r2.ok === true') && J('(() => { const n = C.ships.find(u => u.team === "earth" && u.squad === "green"); return !!n && n.order && n.order.type === "attack"; })()'), J('__r2'));
g.run('campFleetQInstall(false);');

console.log('J. order 1 to the freighter settles (no spinning)');
g.run('__mk(true); __tick(30 * 8); { const f = C.by["freighter-t1"], c = C.carrier; const ux = f.vx / (Math.hypot(f.vx, f.vy) || 1), uy = f.vy / (Math.hypot(f.vx, f.vy) || 1); c.x = f.x - ux * 700; c.y = f.y - uy * 700; c.vx = 0; c.vy = 0; c.rot = Math.atan2(uy, ux) + 2; if (C.cockpit) campCockpitGive(C, "hand"); campFleetQDo(C, "go", "key"); window.__rot0 = []; for (let i = 0; i < 30 * 90; i++) { campStep(C, 1 / 30); if (i % 30 === 0) __rot0.push(+c.rot.toFixed(2)); } }');
check('90 s after Fly to the goal the cruiser is beside the moving freighter (a steady gap), at her speed', J('(() => { const f = C.by["freighter-t1"], c = C.carrier, d = campDist(c, f); return d > 60 && d < 260 && Math.abs(Math.hypot(c.vx, c.vy) - Math.hypot(f.vx, f.vy)) < 8; })()'), J('(() => { const f = C.by["freighter-t1"], c = C.carrier; return [campDist(c, f), Math.hypot(c.vx, c.vy), Math.hypot(f.vx, f.vy)]; })()'));
check('and it did not spin: its nose is steady over the last 20 s (a turn of less than a third of a radian)', J('Math.abs(__rot0[__rot0.length - 1] - __rot0[__rot0.length - 20]) < 0.35'), J('__rot0.slice(-22)'));
check('the file keeps the follow: campFleetQDrive is defined and the tick calls it', J('typeof campFleetQDrive') === 'function' && /campFleetQDrive\(C, dt\)/.test(src('src/campaign.js')));

console.log('K. formations (card space-game-q-formations)');
g.run('__mk(true); C.carrier.x = 0; C.carrier.y = 0; C.carrier.rot = 0; __f.x = -600; __f.y = 300; campFleetQPilots(C).forEach((u, i) => { u.x = -400 - i * 80; u.y = 200 + i * 90; u.vx = 0; u.vy = 0; }); campFleetQDo(C, "go", "key"); C.nav = null; C.carrier.vx = 0; C.carrier.vy = 0; __tick(30 * 14);');
const fm = () => J('(() => { const c = C.carrier, f = __f, ps = campFleetQPilots(C).sort((a, b) => a.id < b.id ? -1 : 1), loc = u => { const dx = u.x - c.x, dy = u.y - c.y, h = c.rot || 0; return [Math.round(dx * Math.cos(h) + dy * Math.sin(h)), Math.round(-dx * Math.sin(h) + dy * Math.cos(h))]; }; const sl = campFleetQSlotAt(C, "hale", 0), p0 = campFleetQSlotAt(C, "pilot", 0), p1 = campFleetQSlotAt(C, "pilot", 1); return { hale: loc(f), hd: Math.round(campDist(f, sl)), hface: Math.abs(campAimWrap(sl.face - f.rot)).toFixed(2), n: ps.length, p: ps.map(loc), pd: ps.map((u, i) => Math.round(campDist(u, i ? p1 : p0))), slots: [sl, p0, p1].map(q => [Math.round(q.x - c.x), Math.round(q.y - c.y)]), spin: Math.abs(f.rot - (window.__r0 = window.__r0 || f.rot)) }; })()');
const fgo = fm(); console.log('      go:', JSON.stringify(fgo));
check('order 1: Hale settles in the point of the V (ahead of the cruiser, on its line), nose with it', fgo.hd < 45 && fgo.hale[0] > 150 && Math.abs(fgo.hale[1]) < 45 && +fgo.hface < 0.25, JSON.stringify(fgo));
check('order 1: Noor and Pim hold the two back corners of the V, one each side, behind Hale', fgo.n === 2 && fgo.pd.every(d => d < 90) && fgo.p[0][0] < fgo.hale[0] && fgo.p[1][0] < fgo.hale[0] && fgo.p[0][1] * fgo.p[1][1] < 0, JSON.stringify(fgo));
g.run('campFleetQDo(C, "with", "key"); C.cockpit.input.thrust = 0; __f.vx = 0; __f.vy = 0; __tick(30 * 12);');
const fwi = J('(() => { const f = __f, h = f.rot, ps = campFleetQPilots(C).sort((a, b) => a.id < b.id ? -1 : 1); return ps.map(u => { const dx = u.x - f.x, dy = u.y - f.y; return [Math.round(dx * Math.cos(h) + dy * Math.sin(h)), Math.round(-dx * Math.sin(h) + dy * Math.cos(h))]; }); })()');
console.log('      with me (behind, right of Hale):', JSON.stringify(fwi));
check('order 2: both pilots tight behind Hale (never ahead of or on top of him), in an echelon on one side', fwi.length === 2 && fwi.every(p => p[0] < -40 && p[0] > -260) && fwi[0][0] > fwi[1][0] && fwi[0][1] * fwi[1][1] > 0 && Math.abs(fwi[0][1]) > 30, JSON.stringify(fwi));
g.run('C.cockpit.input.thrust = 0; __a = campSpawn(C, "raider", C.carrier.x + 1200, C.carrier.y - 700); __a.hold = true; __a.hp = __a.maxHp = 1e9; __a.vx = __a.vy = 0; campFleetQDo(C, "defend", "key");');
g.run('__tick(30 * 16);');
const fde = J('(() => { const c = C.carrier, f = __f, th = Math.atan2(__a.y - c.y, __a.x - c.x), ang = u => Math.abs(campAimWrap(Math.atan2(u.y - c.y, u.x - c.x) - th)), ps = campFleetQPilots(C); return { hale: +ang(f).toFixed(2), halDist: Math.round(campDist(f, c)), ps: ps.map(u => +ang(u).toFixed(2)), pd: ps.map(u => Math.round(campDist(u, c))), nose: +Math.abs(campAimWrap(th - f.rot)).toFixed(2), stick: C.fq.home }; })()');
console.log('      defend:', JSON.stringify(fde));
check('order 3: Hale is on the side of the nearest threat, nose out, and the stick is his again', fde.hale < 0.3 && fde.nose < 0.35 && fde.stick === '', JSON.stringify(fde));
check('order 3: the pilots are spread round the cruiser, each a third of the way round from Hale', fde.ps.length === 2 && fde.ps.every(a => a > 1.7 && a < 2.7) && fde.pd.every(d => d > 150 && d < 450), JSON.stringify(fde));
console.log('L. rapid notes: C and X fly Hale alone to the picked target (or the cruiser) and holds close; the cruiser fires its own missiles');
g.run('__mk(true); C.carrier.x = 0; C.carrier.y = 0; __f.x = 700; __f.y = 200; __tick(2); window.__ok = campFleetQHaleTo(C, "cruiser"); __tick(30 * 40);');
check('C: Hale flies to the cruiser and holds close (not docked)', J('__ok === true && C.fq.docked === false && !!C.cockpit && campDist(__f, C.carrier) < 330'), J('[__ok, C.fq.docked, campDist(__f, C.carrier)]'));
check('C: the pilots were not recalled (the cruiser and the wing keep their orders)', J('campFleetQPilots(C).every(u => !u.order || u.order.type !== "recall")'));
g.run('__mk(true); C.carrier.x = 0; C.carrier.y = 0; __f.x = 100; __f.y = 100; window.__t = campSpawn(C, "raider", 2200, -900); __t.hold = true; __t.vmax = 0; __t.accel = 0; __t.hp = __t.maxHp = 1e9; __t.vx = __t.vy = 0; C.tgt = __t.id; __tick(2); window.__ok = campFleetQHaleTo(C, "target");');
let near = 1e9; for (let i = 0; i < 100; i++) { near = Math.min(near, J('campDist(__f, __t)')); if (process.env.DBGK && i % 4 === 0) console.log('DBG', JSON.stringify(J(`[Math.round(campDist(__f, __t)), Math.round(Math.hypot(__f.vx, __f.vy)), +C.cockpit.input.turn.toFixed(2), C.cockpit.input.thrust, C.cockpit.input.brake, C.cockpit.input.boost, +__f.rot.toFixed(2), +Math.atan2(__t.y - __f.y, __t.x - __f.x).toFixed(2)]`))); g.run('__t.vx = 0; __t.vy = 0; __tick(15);'); } // (the target is held still: a raider on its own wanders off faster than he flies)
check('X with a target picked: Hale flies 2 km to it, gets close and stays with it', near < 330 && J('campDist(__f, __t) < 450 && C.fq.docked === false && C.fq.home === "near"'), near + ' / ' + J('[campDist(__f, __t), C.fq.home]'));
check('C and X are wired: the panel key code runs them', /code === 'KeyC' \|\| code === 'KeyX'\) && typeof campFleetQHaleTo/.test(src('src/camppanel.js')));
g.run('__mk(true); C.carrier.x = 0; C.carrier.y = 0; C.missiles = 3; C.nextRocket = 0; __tick(2); window.__g = campSpawn(C, "gunship", C.carrier.x + 500, C.carrier.y + 100); __g.hold = true; __g.hp = __g.maxHp = 1e9; __g.vx = __g.vy = 0; __tick(60);');
check('the cruiser fires a missile by itself at a gunship in reach (Hale flown, no key)', J('C.missiles < 3 && C.rockets.length + 0 >= 0 && !!C.cockpit && C.orders.missiles >= 1'), J('[C.missiles, C.rockets.length, !!C.cockpit]'));
g.run('__mk(true); C.carrier.x = 0; C.carrier.y = 0; C.missiles = 3; C.nextRocket = 0; __tick(2); window.__r = campSpawn(C, "raider", C.carrier.x + 300, C.carrier.y); __r.hold = true; __r.hp = __r.maxHp = 1e9; __r.vx = __r.vy = 0; __tick(60);');
check('a plain raider is not worth a missile', J('C.missiles === 3'), J('C.missiles'));
console.log('H. the wording and the wiring');
check('the file is loaded by index.html after the panel', /camppanel\.js"><\/script>\s*<script src="src\/campfleetq\.js">/.test(src('index.html')));
check('the tick calls Before and Step; the panel runs a row with fq', /campFleetQBefore\(C, dt\)/.test(src('src/campaign.js')) && /campFleetQStep\(C, dt\)/.test(src('src/campaign.js')) && /row\.fq\) return campFleetQDo/.test(src('src/camppanel.js')));
console.log('I. the lines that name a row of the old Q list still read (night card space-game-night-critic-12dec: the goal box showed the braces)');
check('before the four rows are in the list the 1.1 hint names the old row: 1, "Fly to the goal"', (() => { const h = J(`uiText('camp.hint.go')`); return !/[{}]/.test(h) && /: 1, "Fly to the goal"/.test(h); })(), J(`uiText('camp.hint.go')`));
g.run('campFleetQInstall(true);');
check('with the four rows in (the lab and the lane pages) the old row goal is not in the table, and the hint still has no brace: 1, "Fly to the goal"', J(`campKeyRow('goal')`) === null && (() => { const h = J(`uiText('camp.hint.go')`); return !/[{}]/.test(h) && /: 1, "Fly to the goal"/.test(h); })(), J(`uiText('camp.hint.go')`));
check('{digitgoal} is 1 and {rowgoal} the first order; {digitdock} is 0 (Dock is the 0 key: Troy, 18 Dec 2026) and {rowdock} Dock (the 1.2 briefing step); the stray line has no brace left but its own {name} and {km}', J(`campKeyVar('digitgoal')`) === '1' && J(`campKeyVar('rowgoal')`) === 'Fly to the goal' && J(`campKeyVar('digitdock')`) === '0' && J(`campKeyVar('rowdock')`) === 'Dock' && !/[{}]/.test(J(`uiText('camp.say.stray', { name: 'Pim', km: 3 })`)), J(`[campKeyVar('digitgoal'), campKeyVar('rowgoal'), campKeyVar('digitdock'), campKeyVar('rowdock'), uiText('camp.say.stray', { name: 'Pim', km: 3 })]`));
check('a row that no list has still gives nothing (no guess)', J(`campKeyVar('rownosuchrow')`) === '' && J(`campKeyVar('digitnosuchrow')`) === '');
console.log(failed ? `FLEET Q FAIL (${failed})` : `FLEET Q PASS (${n} checks)`); process.exit(failed ? 1 : 0);
