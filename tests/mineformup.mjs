// smoke: mining and form-up orders (card space-game-mining-stuck-formup; Troy 8 Dec 2026: "the mining action isnt working consistently; seems to get stuck when they form up"): a pilot ordered to mine keeps mining after the fleet orders Q1, Q3 and Q4 are used and Q2's upkeep never takes a mine order off a pilot; a new Q order always takes the pilot off a mine order
// Run: node tests/mineformup.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = () => { Object.assign(CAMP.cockpit, { hpK: 1, turrets: 'off', lockMode: 0, faceTarget: 0, fleetq: 1, fqTough: 0.25, fqRefill: 4 }); const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; }); C.lab = true; for (let i = 0; i < 3; i++) C.rocks.push({ id: 'rock-t' + i, x: C.carrier.x + 900, y: C.carrier.y + i * 120, hp: 1e6, maxHp: 1e6, r: CAMP.ore.rockR, ore: CAMP.ore.rock, cutAt: -1e9, field: 0 });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); return C; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
  window.__pil = () => campFleetQPilots(C);
}`);
g.run('__mk();');
check('setup: two pilots, and ore to mine', J('__pil().length') === 2 && J('C.rocks.filter(r => r.hp > 0).length + C.pickups.length') > 0, J('[__pil().length, C.rocks.length, C.pickups.length]'));
console.log('A. Q2 (with me) keeps ordering; a mine order must survive it');
g.run('campFleetQDo(C, "with", "key"); __tick(40); campWingOrder(C, "fighters", "mine", null, "key"); __tick(60);');
check('after Q2 then Mine, the pilots are still on a mine order a few seconds later', J('__pil().every(u => u.order && u.order.type === "mine")'), J('JSON.stringify(__pil().map(u => u.order))'));
console.log('B. a new Q order always takes them off the mine order');
for (const [mode, type] of [['defend', 'guard'], ['go', 'guard'], ['with', 'guard'], ['dock', 'recall']]) {
  g.run('__mk(); campWingOrder(C, "fighters", "mine", null, "key"); __tick(20);');
  const was = J('__pil().every(u => u.order && u.order.type === "mine")');
  g.run(`campFleetQDo(C, "${mode}", "key"); __tick(30);`);
  check(`mine, then Q ${mode}: the pilots leave the mine order for ${type}`, was && J(`__pil().every(u => u.order && u.order.type === "${type}" || u.docked)`), J('JSON.stringify(__pil().map(u => u.order))'));
}
console.log('C. back to mining from each');
for (const mode of ['defend', 'go', 'with']) {
  g.run(`__mk(); campFleetQDo(C, "${mode}", "key"); __tick(40); campWingOrder(C, "fighters", "mine", null, "key"); __tick(40);`);
  check(`Q ${mode}, then Mine: they mine`, J('__pil().every(u => u.order && u.order.type === "mine")'), J('JSON.stringify(__pil().map(u => u.order))'));
}
console.log('D. dock, then Mine; and a pilot told to mine after With me goes back to Hale when the ore is gone');
g.run('__mk(); campFleetQDo(C, "dock", "key"); __tick(900);');
g.run('campWingOrder(C, "fighters", "mine", null, "key"); __tick(60);');
check('Q dock (everyone docks), then Mine: they come out and mine', J('__pil().length') > 0 && J('__pil().every(u => u.order && u.order.type === "mine")'), J('JSON.stringify([__pil().length, C.fq.mode, C.bay.fighters])'));
g.run('__mk(); campFleetQDo(C, "with", "key"); __tick(40); campWingOrder(C, "fighters", "mine", null, "key"); __tick(30); C.rocks = []; C.pickups = []; __tick(60);');
check('With me, Mine, the ore runs out: they go back to guarding Hale (With me upkeep resumes)', J('__pil().every(u => u.order && u.order.type === "guard" && u.order.at.kind === "ship")'), J('JSON.stringify(__pil().map(u => u.order))'));
console.log(failed ? `failed: ${failed} of ${n}` : 'all checks passed'); process.exit(failed ? 1 : 0);
