// smoke: enemy fighters fly like fighters at the ship he flies: with CAMP.flags.foedog on they make attack runs, break away, flip, jink and extend instead of orbiting him; off (as shipped) nothing changes (plain Node)
// Card space-game-fluid-flight (Troy, 11 Dec 2026: "enemy fighters move like fighters, like Hale's ship: not circling the player and facing him while evading"): src/campdogfight.js campDogFlown, campDogOn, campDogSteer.
// Run: node tests/campfoedog.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 260) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch');
check('CAMP.flags.foedog is OFF as shipped, and the N panel has the row (Foes group) with words', J("CAMP.flags.foedog") === false && J("CAMP_TUNE.rows.some(r => r.id === 'foedog' && r.kind === 'flag' && r.group === 'foes')"));
const duel = flag => `(() => { CAMP.flags.cockpit = true; CAMP.flags.foedog = ${flag}; const C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); const w = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0 && s !== u);
  const e = campSpawn(C, 'skiff', 700, 300), r = campSpawn(C, 'raider', 900, 300);`;
check('off: a hostile fighter is not in a dogfight with the ship he flies; on: it is; against a wing fighter it is a dogfight either way; against the cruiser never', J(`${duel(false)} const off = [campDogOn(C, e, u), campDogOn(C, r, u), campDogOn(C, e, w), campDogOn(C, e, C.carrier)]; CAMP.flags.foedog = true; const on = [campDogOn(C, e, u), campDogOn(C, r, u), campDogOn(C, e, w), campDogOn(C, e, C.carrier)]; CAMP.flags.foedog = false; return [off, on]; })()`).map(a => a.join()).join('|') === 'false,false,true,false|true,true,true,false');

console.log('B. flown: a skiff against the ship he flies, 40 s, he flies a slow circle');
const fight = flag => J(`${duel(flag)} C.ships = C.ships.filter(s => s.team !== 'earth' || s === u || s === C.carrier); C.ships = C.ships.filter(s => s !== r); delete C.by[r.id]; e.hp = 1e6; e.maxHp = 1e6; e.docked = false;
  Object.assign(C.cockpit.input, { thrust: 0.25, turn: 0.35 });
  const modes = {}; let n = 0, fast = 0, back = 0, orb = 0, passes = 0, near = false, dprev = null, face = 0, dmax = 0;
  for (let i = 0; i < 40 * 60; i++) { campStep(C, 1 / 60); u.hp = 1e6; const dx = u.x - e.x, dy = u.y - e.y, d = Math.hypot(dx, dy), los = Math.atan2(dy, dx), off = Math.abs(Math.atan2(Math.sin(los - e.rot), Math.cos(los - e.rot)));
    if (i > 120) { n++; const spd = Math.hypot(e.vx, e.vy); if (spd > 80) { fast++; const vd = Math.atan2(e.vy, e.vx); if (Math.abs(Math.atan2(Math.sin(vd - e.rot), Math.cos(vd - e.rot))) > Math.PI / 2) back++; } if (dprev !== null && d > 150 && d < 500 && Math.abs((d - dprev) * 60) < 40) orb++; if (d < 150 && !near) { near = true; passes++; } if (d > 320) near = false; if (off < 0.35) face++; dmax = Math.max(dmax, d); const m = e.dog && e.dog.mode || 'none'; modes[m] = (modes[m] || 0) + 1; }
    dprev = d; }
  const out = { back: back / Math.max(1, fast), modes, passes, orbit: orb / n, face: face / n, dmax: Math.round(dmax), end: [Math.round(e.x), Math.round(e.y), +e.rot.toFixed(3)] }; CAMP.flags.foedog = false; return out; })()`);
const off = fight(false), on = fight(true), on2 = fight(true);
check('off (as shipped): none of the fighter moves are flown at him (no dogfight mode at all)', Object.keys(off.modes).join() === 'none', JSON.stringify(off.modes));
check('on: attack, break and at least two of flip, jink and extend are flown at him', ['attack', 'break'].every(m => on.modes[m] > 0) && ['flip', 'jink', 'extend'].filter(m => on.modes[m] > 0).length >= 2, JSON.stringify(on.modes));
check('on: it makes attack runs (a pass close to him at least 5 times in 40 s; off: at most 2)', on.passes >= 5 && off.passes <= 2, JSON.stringify([off.passes, on.passes]));
check('on: it does not orbit him (time spent at a ring distance, neither closing nor opening, under 10 percent; off: over 15 percent)', on.orbit < 0.1 && off.orbit > 0.15, JSON.stringify([off.orbit, on.orbit]));
check('on: it faces him less of the time than off (the nose within 20 degrees of him, under 40 percent against over 45)', on.face < 0.4 && off.face > 0.45, JSON.stringify([off.face, on.face]));
check('on: the nose follows its travel: it flies with its nose more than 90 degrees off its way (backwards) under 15 percent of the time it is moving fast; off, over 40 percent', on.back < 0.15 && off.back > 0.4, JSON.stringify([off.back, on.back]));
check('on: it stays in the fight (never farther than 1200 px in 40 s)', on.dmax < 1200, on.dmax);
check('a seed repeats the fight exactly (two runs with the switch on end in the same place with the same nose)', JSON.stringify(on.end) === JSON.stringify(on2.end), JSON.stringify([on.end, on2.end]));

console.log('C. the move: nose follows travel');
const mv = (flown, ang, face) => J(`(() => { const C = campNew('lab', [], { seed: 3 }); const u = { x: 0, y: 0, rot: 0, vx: 0, vy: 0, accel: 500, vmax: 400, turn: 4, kind: 'skiff', team: 'alien' }; const m = { ang: ${ang}, face: ${face}, thrust: 1, snap: true${flown ? ', flown: true' : ''} }; for (let i = 0; i < 20; i++) campDogMove(C, u, m, 1 / 60); return [u.vx, u.vy, u.rot]; })()`);
const pl = mv(false, 3.14159, 0), fl2 = mv(true, 3.14159, 0);
check('a push that wants to go backwards (retro): the plain duel pushes the ship backwards, the flown one never does (no push against its nose)', pl[0] < -5 && fl2[0] >= -0.001, JSON.stringify([pl, fl2]));
const sw = J(`(() => { const C = campNew('lab', [], { seed: 3 }); const u = { x: 0, y: 0, rot: 0, vx: -300, vy: 0, accel: 500, vmax: 400, turn: 4, kind: 'skiff', team: 'alien' }; const m = { ang: 0, face: 0, thrust: 0, snap: false, flown: true }; for (let i = 0; i < 90; i++) campDogMove(C, u, m, 1 / 60); return [u.vx, u.vy, Math.hypot(u.vx, u.vy)]; })()`);
check('travelling backwards at 300 with the nose forward: in 1.5 s the path has swung round to the nose (it is flying forward) and it kept some speed', sw[0] > 0 && sw[2] > 20, JSON.stringify(sw));

console.log(failed ? `FAILED ${failed}` : 'PASS enemy dogfight');
process.exit(failed ? 1 : 0);
