// smoke: Hale defends himself while the fleet code flies him (src/campfleetq.js campFleetQDefend; Troy's status page, 12 Dec 2026): held in his place by a Q order, he turns to a hostile within his gun range and fires the pilots' own gun, as a pilot holding a point does, and does not leave the place; with none in reach his nose is the formation's again; a flight key takes the stick at once; the switch off is the old flight exactly; only where the fleet orders are on
// Run: node tests/camphaledefend.mjs   (exit code 1 on a failed check)
// Seen in the browser, 12 Dec 2026 afternoon: under Q 1 beside the transport skiffs came within 137 px of him, his shield went to 0 and his hull from 216 to 199, and he never fired.
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
import { blockAround } from './srcpin.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
// (a test hostile is a gunship that cannot die, kept at its place beside him every tick, so the picture is the same whatever else flies)
// mission 1.1 as the lane page plays it, Q 1 pressed six seconds in, flown 50 s more with no key: Hale is in his place beside the transport
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); window.F = C.by[C.cockpit.id]; window.shots = 0; window.far = 0; window.turns = []; window.keys = {};
    window.slot = () => campFleetQSlotAt(C, 'hale', 0);
    window.__tick = k => { for (let i = 0; i < k; i++) { if (FOE && FOE.hp > 0) { FOE.x = F.x + FOE.pin[0]; FOE.y = F.y + FOE.pin[1]; FOE.vx = F.vx; FOE.vy = F.vy; } campStep(C, 1 / 60); shots += C.events.filter(e => e.type === 'wingshot' && e.id === F.id).length; C.events.length = 0; const q = slot(), I = C.cockpit.input; if (q) far = Math.max(far, Math.hypot(F.x - q.x, F.y - q.y)); turns.push(I.turn); if (FOE && FOE.hp > 0) best = Math.min(best, off(FOE)); ['thrust', 'brake', 'boost', 'fire', 'strafe', 'reverse'].forEach(k => { if (I[k]) keys[k] = 1; }); } };
    window.foe = (dx, dy) => { const X = campSpawn(C, 'gunship', F.x + dx, F.y + dy); X.hp = X.maxHp = 1e6; X.hold = true; X.pin = [dx, dy]; FOE = X; return X; };
    window.off = X => Math.abs(campAimWrap(Math.atan2(X.y - F.y, X.x - F.x) - F.rot)); window.best = 9; window.FOE = null;
    __tick(360); campFleetQDo(C, 'go', 'key'); __tick(60 * 50); shots = 0; far = 0; turns = []; keys = {}; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch, and the place he is held in');
{ const { g, J } = mk();
  check('1 ON in the table; on where the fleet orders are', J('CAMP.flags.haledefend') === true && J('campFleetQDefendOn()') === true && J('campFleetQOn(C)') === true);
  check('2 the picture: order 1 flies him, he is in his place (within 15 px of it) and holds it, nose on the formation\'s heading', J('[C.fq.mode, C.fq.home, C.fq.fly.hold, Math.hypot(F.x - slot().x, F.y - slot().y) < 15, Math.abs(campAimWrap(slot().face - F.rot)) < 0.1]').join() === 'go,go,true,true,true', JSON.stringify(J('[C.fq, Math.hypot(F.x - slot().x, F.y - slot().y)]')));
  check('3 with no hostile in reach he does nothing new: no shot, no turn', (g.run('{ __tick(300); }'), J('[shots, turns.every(t => Math.abs(t) < 0.05)]').join() === '0,true'));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. a hostile in his reach: he turns to it and fires, and keeps his place');
{ const { g, J, run } = mk();
  run('window.X = foe(-180, 240); window.hp0 = X.hp; window.rot0 = F.rot; window.o0 = off(X); window.d0 = Math.hypot(X.x - F.x, X.y - F.y); __tick(300);');
  check('1 the picture: the hostile is abeam and astern of him (over 1 rad off his nose), within the gun\'s range', J('o0') > 1 && J('d0 < CAMP.fighter.range'), JSON.stringify(J('[o0, d0]')));
  check('2 in five seconds his nose is on it (inside the gun\'s aim) and he has fired the pilots\' own gun: several shots, and it is hurt', J('[best < CAMP.fighter.aim / 2, shots >= 3, X.hp < hp0]').join() === 'true,true,true', JSON.stringify(J('[best, off(X), shots, hp0 - X.hp]')));
  check('3 he did NOT leave his place: never more than 25 px from it, still held by order 1, in the hold', J('[far < 25, C.fq.home, C.fq.fly.hold]').join() === 'true,go,true', JSON.stringify(J('far')));
  check('4 only his nose moved: no thrust, brake, boost, slide or fire key was written (the gun is the pilots\', not the stick\'s), and the turn was eased, never slammed from side to side', J('[Object.keys(keys).length, turns.every(t => Math.abs(t) <= 1), turns.filter((t, i) => i && Math.abs(t - turns[i - 1]) > 0.5).length]').join() === '0,true,0', JSON.stringify(J('[keys, turns.filter((t, i) => i && Math.abs(t - turns[i - 1]) > 0.5).length]')));
  run('X.hp = 0; __tick(4); shots = 0; __tick(360);');
  check('5 it is gone: no more shots, and in six seconds his nose is the formation\'s again, in his place', J('[shots, Math.abs(campAimWrap(slot().face - F.rot)) < 0.15, Math.hypot(F.x - slot().x, F.y - slot().y) < 20]').join() === '0,true,true', JSON.stringify(J('[shots, campAimWrap(slot().face - F.rot)]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { J, run } = mk();
  run('window.X = foe(0, CAMP.fighter.range + 240); __tick(300);');
  check('6 a hostile past his reach (the gun\'s range and 40 px) is left alone: no turn, no shot', J('[shots, turns.every(t => Math.abs(t) < 0.05)]').join() === '0,true', JSON.stringify(J('[shots, Math.max(...turns.map(Math.abs)), Math.hypot(X.x - F.x, X.y - F.y), X.hold]')));
}

console.log('C. the stick');
{ const { g, J, run } = mk();
  run('window.X = foe(-180, 240); __tick(120); window.s0 = shots; C.cockpit.input.turn = 1; __tick(1); window.h1 = C.fq.home; C.cockpit.input.turn = 0; shots = 0; __tick(240);');
  check('1 he was firing; a flight key takes the stick that tick, and he fires no more by himself with the hostile still beside him', J('[s0 > 0, h1, shots, X.hp > 0]').join() === 'true,,0,true', JSON.stringify(J('[s0, h1, shots]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the switch off, and what is left alone');
{ const on = mk(), off = mk('?preview=1', 'CAMP.flags.haledefend = false;'), addr = mk('?preview=1&haledefend=0');
  const quiet = m => { m.run('__tick(600);'); return m.J('[F.x, F.y, F.vx, F.vy, F.rot, C.carrier.x, C.carrier.y, C.t, shots]').join(); };
  check('1 with no hostile near, on and off are the same flight to the last digit', quiet(on) === quiet(off));
  [off, addr].forEach((m, i) => { m.run('window.X = foe(-180, 240); window.hp0 = X.hp; shots = 0; turns = []; __tick(300);');
    check(`${i ? '3 ?haledefend=0' : '2 the flag off'}: he holds his place and never fires or turns to it, as before`, m.J('[campFleetQDefendOn(), shots, turns.every(t => Math.abs(t) < 0.05), C.fq.home]').join() === 'false,0,true,go', JSON.stringify(m.J('[shots, Math.max(...turns.map(Math.abs))]'))); });
  const src = readFileSync(ROOT + '/src/campfleetq.js', 'utf8');
  check('4 no new pilot: the reach is the holding pilot\'s own (the gun\'s range and 40 px, as campWingAI\'s hold), the gun is campWingFire, and it is asked in one place, inside the hold of his place', /campNearest\(campFoes\(C\), f, k\.range \+ 40\)/.test(src) && /campWingFire\(C, f, k, fo, campDist\(f, fo\), face, true\)/.test(src) && src.split('campFleetQDefend(C, f, I, wr)').length === 3 && (() => { const hold = blockAround(src, 'Y.hold = true;'), a = hold.indexOf('Y.hold = true;'), b = hold.indexOf('if (campFleetQDefend(C, f, I, wr)) return wrote();'); return a >= 0 && b > a; })() /* (27 Dec 2026: in the same block as the hold and after it, read by indentation, tests/srcpin.mjs; before, a count of characters) */);
  check('5 only where the fleet orders are on: a page without them never flies him, so no bot table or pinned fight can move', on.J('(() => { const was = CAMP.cockpit.fleetq; CAMP.cockpit.fleetq = 0; const v = campFleetQOn(C); CAMP.cockpit.fleetq = was; return v; })()') === false && /function campFleetQStep\(C, dt\) \{\s*if \(!campFleetQOn\(C\)\) return;/.test(src));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
