// smoke: enemy fighters fly like fighters at the ship he flies: with CAMP.flags.foedog on they make attack runs, break away, flip, jink and extend instead of orbiting him; off (as shipped) nothing changes (plain Node)
// Card space-game-fluid-flight (Troy, 11 Dec 2026: "enemy fighters move like fighters, like Hale's ship: not circling the player and facing him while evading"): src/campdogfight.js campDogFlown, campDogOn, campDogSteer.
// Run: node tests/campfoedog.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 260) + ')' : ''}`); } };
const g = nodeGame({ foedog: 'table' }); g.run('campLabEnsure();'); // (the table's own switch: the harness turns the dogfight off for a suite that has no word of it, tests/nodegame.mjs)
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch');
check('CAMP.flags.foedog is ON as shipped (Troy 20 Dec: turn it on now), and the N panel has the row (Foes group) with words', J("CAMP.flags.foedog") === true && J("CAMP_TUNE.rows.some(r => r.id === 'foedog' && r.kind === 'flag' && r.group === 'foes')"));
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
check('on: the nose follows its travel: not one frame with the nose more than 90 degrees off its way (tail-first) while moving fast; off, over 40 percent of them', on.back === 0 && off.back > 0.4, JSON.stringify([off.back, on.back]));
check('on: it stays in the fight (never farther than 1200 px in 40 s)', on.dmax < 1200, on.dmax);
check('a seed repeats the fight exactly (two runs with the switch on end in the same place with the same nose)', JSON.stringify(on.end) === JSON.stringify(on2.end), JSON.stringify([on.end, on2.end]));

console.log('B2. the hard rule over seeds and kinds: never tail-first, not for one frame');
const tail = (kind, seed) => J(`(() => { CAMP.flags.cockpit = true; CAMP.flags.foedog = true; const C = campNew('lab', [], { seed: ${seed} }); C.god = true; campStep(C, 2);
  const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = 150; u.vy = 0; u.hp = u.maxHp = 1e9;
  C.ships = C.ships.filter(s => s.team !== 'earth' || s === u); const e = campSpawn(C, '${kind}', 350, 150); e.hp = 1e9; e.maxHp = 1e9; Object.assign(C.cockpit.input, { thrust: 0.25, turn: 0.35 });
  let fast = 0, tailFirst = 0, maxLag = 0; for (let i = 0; i < 40 * 60; i++) { u.hp = 1e9; campStep(C, 1 / 60); const sp = Math.hypot(e.vx, e.vy); if (i > 60 && sp > 20) { fast++; const vd = Math.atan2(e.vy, e.vx), a = Math.abs(Math.atan2(Math.sin(vd - e.rot), Math.cos(vd - e.rot))); if (a > Math.PI / 2) tailFirst++; maxLag = Math.max(maxLag, a); } }
  CAMP.flags.foedog = false; return { fast, tailFirst, maxLag: +maxLag.toFixed(3) }; })()`);
const runs = []; for (const k of ['skiff', 'raider']) for (const sd of [3, 7, 11]) runs.push([k, sd, tail(k, sd)]);
check('skiff and raider, three seeds each, 40 s: zero frames tail-first (more than 90 degrees)', runs.every(r => r[2].fast > 300 && r[2].tailFirst === 0), JSON.stringify(runs.map(r => [r[0], r[1], r[2].tailFirst, r[2].fast])));
check('and the path is never more than the hard limit (CAMP.dog.flown.maxLag 0.5 rad, with a little for the turn inside a step) off the nose', runs.every(r => r[2].maxLag <= 0.56), JSON.stringify(runs.map(r => r[2].maxLag)));

console.log('C. the move: nose follows travel');
const mv = (flown, ang, face) => J(`(() => { const C = campNew('lab', [], { seed: 3 }); const u = { x: 0, y: 0, rot: 0, vx: 0, vy: 0, accel: 500, vmax: 400, turn: 4, kind: 'skiff', team: 'alien' }; const m = { ang: ${ang}, face: ${face}, thrust: 1, snap: true${flown ? ', flown: true' : ''} }; for (let i = 0; i < 20; i++) campDogMove(C, u, m, 1 / 60); return [u.vx, u.vy, u.rot]; })()`);
const pl = mv(false, 3.14159, 0), fl2 = mv(true, 3.14159, 0);
check('a push that wants to go backwards (retro): the plain duel pushes the ship backwards, the flown one never does (no push against its nose)', pl[0] < -5 && fl2[0] >= -0.001, JSON.stringify([pl, fl2]));
const sw = J(`(() => { const C = campNew('lab', [], { seed: 3 }); const u = { x: 0, y: 0, rot: 0, vx: -300, vy: 0, accel: 500, vmax: 400, turn: 4, kind: 'skiff', team: 'alien' }; const m = { ang: 0, face: 0, thrust: 0, snap: false, flown: true }; for (let i = 0; i < 90; i++) campDogMove(C, u, m, 1 / 60); return [u.vx, u.vy, Math.hypot(u.vx, u.vy)]; })()`);
check('travelling backwards at 300 with the nose forward: in 1.5 s the path has swung round to the nose (it is flying forward) and it kept some speed', sw[0] > 0 && sw[2] > 20, JSON.stringify(sw));

const rand = J(`(() => { const C = campNew('lab', [], { seed: 3 }); CAMP.flags.foedog = true; let bad = 0, n = 0; const r = (() => { let a = 777; return () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  for (let k = 0; k < 40; k++) { const u = { x: 0, y: 0, rot: r() * 6.28 - 3.14, vx: (r() - 0.5) * 800, vy: (r() - 0.5) * 800, accel: 520, vmax: 430, turn: 5, kind: 'raider', team: 'alien' };
    for (let i = 0; i < 120; i++) { const m = { ang: r() * 6.28 - 3.14, face: r() * 6.28 - 3.14, thrust: r(), snap: r() < 0.5, flown: true }; campDogMove(C, u, m, 1 / 60); const sp = Math.hypot(u.vx, u.vy); if (sp > 20) { n++; const vd = Math.atan2(u.vy, u.vx), a = Math.abs(Math.atan2(Math.sin(vd - u.rot), Math.cos(vd - u.rot))); if (a > 0.5 + 1e-6) bad++; } } }
  CAMP.flags.foedog = false; return [bad, n]; })()`);
check('whatever the steer asks (4800 random pushes and noses): after every move the path is within the hard limit of the nose, so it is never tail-first', rand[0] === 0 && rand[1] > 1000, JSON.stringify(rand));

console.log(failed ? `FAILED ${failed}` : 'PASS enemy dogfight');
process.exit(failed ? 1 : 0);
