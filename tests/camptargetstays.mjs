// smoke: a target he picked stays picked: a nearer enemy appearing, the pick leaving the nose's cone, or the guns' own tracking never swaps it for another (card space-game-target-stays-selected; Troy, 5 Dec 2026: "when i select a target, sometimes it automatically selects another")
// What swapped it: the flown fighter's aim (src/campcockpitaim.js campCockpitAimPick) only looked at hostiles inside the nose's cone, so a picked ship that fell outside it (behind, to the side) was dropped and the lead circle and the guns jumped to
// the nearest other enemy while the pick square stayed on the first: now the pick is the tracked ship wherever it is (in reach and seen); the guns steer to it only while it is in the cone. The auto target still works only when nothing is picked.
//   A  a picked ship far ahead, a nearer enemy appears in the cone: the pick (C.tgt) and the lead circle stay on the pick
//   B  the pick is behind the nose (outside the cone) and another enemy is in the cone: the lead circle stays on the pick; the shot goes straight (no steer outside the cone)
//   C  with nothing picked the nearest in the cone is the guns' own (the help works); the pick dying hands over to the nearest again
// Run: node tests/camptargetstays.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = () => { Object.assign(CAMP.cockpit, { hpK: 2, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 90, aimReach: 0.85, aimAhead: 1, aimK: 0.07, aimOn: 4, aimMark: 30, assist: 1 }); CAMP.flags.cockpitauto = true; const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; campSeen = () => true; return C; };
  window.__foe = (x, y) => { const u = campSpawn(C, 'raider', x, y); u.vx = 0; u.vy = 0; u.hp = u.maxHp = 1e6; u.hold = true; u.run = null; return u; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
}`);

console.log('A. a nearer enemy appears');
g.run(`__mk(); window.__far = __foe(700, 0); campTgtHold(C, __far.id); __tick(3); window.__near = __foe(300, 40); __tick(30);`);
check('the pick is still the far one after a nearer enemy appears', J('C.tgt') === J('__far.id'), J('C.tgt'));
check('the lead circle (the guns\' tracked ship) stays on the pick', J('C.cockpit.aim && C.cockpit.aim.id') === J('__far.id'), J('C.cockpit.aim && C.cockpit.aim.id'));

console.log('B. the pick falls outside the cone');
g.run(`__mk(); window.__a = __foe(-500, 100); window.__b = __foe(400, 0); campTgtHold(C, __a.id); __tick(30);`);
check('the pick behind the nose is still the pick', J('C.tgt') === J('__a.id'));
check('the lead circle stays on the pick, not on the enemy in the cone', J('C.cockpit.aim && C.cockpit.aim.id') === J('__a.id'), J('C.cockpit.aim && C.cockpit.aim.id'));
check('the shot does not steer outside the cone (it goes along the nose)', J('C.cockpit.aim.steer') === false, J('C.cockpit.aim'));
g.run(`__mk(); window.__a = __foe(500, 0); campTgtHold(C, __a.id); __tick(30);`);
check('a pick inside the cone still steers the shot (the help is as it was)', J('C.cockpit.aim.steer') === true && J('C.cockpit.aim.id') === J('__a.id'), J('C.cockpit.aim'));

console.log('C. nothing picked: the auto target works; the pick dying hands over');
g.run(`__mk(); window.__a = __foe(-500, 100); window.__b = __foe(400, 0); __tick(30);`);
check('with nothing picked the guns track the one in the cone', J('C.cockpit.aim && C.cockpit.aim.id') === J('__b.id'), J('C.cockpit.aim && C.cockpit.aim.id'));
g.run(`__mk(); window.__a = __foe(500, 0); window.__b = __foe(900, 0); campTgtHold(C, __a.id); __tick(5); __a.hp = 0; __tick(30);`);
check('the pick dying clears it and the guns track the other enemy', J('C.tgt') === '' && J('C.cockpit.aim && C.cockpit.aim.id') === J('__b.id'), J('[C.tgt, C.cockpit.aim && C.cockpit.aim.id]'));

check('the game logged no errors', g.errors.length === 0, g.errors.join(' | '));
console.log(`\n${n - failed}/${n} checks passed`);
if (failed) { console.log('TARGET STAYS FAIL (' + failed + ')'); process.exit(1); } else console.log('TARGET STAYS PASS');
