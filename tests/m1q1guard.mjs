// smoke: under order 1 the cruiser still guards the transport in mission 1.1 (src/m1story.js m1storyQ1Guard, hooked in src/campfleetq.js campFleetQDrive): while Q 1 keeps the cruiser with the transport and a hostile is near her, the story's keeper puts the cruiser between them and her as it does with no order; with none near, the order's own cruise control has her, as before; not for a click's trip, another order or another mission; the switch off is the old flight exactly; the mission with Q 1 pressed and no hand on the stick is no longer lost
// Run: node tests/m1q1guard.mjs   (exit code 1 on a failed check)
// Found 12 Dec 2026 evening: with no key at all mission 1.1 was won on 8 seeds of 8; with Q 1 pressed once six seconds in and nothing else, the transport was lost in the second fight (about 205 s) on 7 of 8. The keeper
// (m1storyKeep) stands aside for any trip of the autopilot, and Q 1 is a trip to the transport that never ends, so the keeper's dash to the side the hostiles come from never ran again.
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
// mission 1.1 as the lane page plays it; Q 1 six seconds in; 40 s more with no key: the cruiser is beside the transport. A test hostile is a gunship that cannot die, kept at its place off the transport every tick.
function mk(seed = 3, tune = '', addr = '?preview=1', story = false) { // story false: the miner's call (and with it every wave of the story) is left out, so the only hostile is the test's
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ CAMP.flags.m1deploy = false; }`);   // THE SWITCH OF 18 DEC 2026 IS OFF HERE (?m1deploy=0, src/m1deploy.js; its own suites are tests/m1deploy-*.mjs): this suite pins Mission 1 as it is without it
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C); window.F = C.by[C.cockpit.id]; window.c = C.carrier; window.FOE = null; window.jump = 0;
    window.__tick = k => { for (let i = 0; i < k && !C.result; i++) { if (FOE && FOE.hp > 0) { FOE.x = T.x + FOE.pin[0]; FOE.y = T.y + FOE.pin[1]; FOE.vx = T.vx; FOE.vy = T.vy; } const vx = c.vx, vy = c.vy; if (${story ? 'false' : 'true'} && C.m1.flow && C.m1.flow.done) C.m1.flow.done.miner = true; campStep(C, 1 / 60); C.events.length = 0; jump = Math.max(jump, Math.hypot(c.vx - vx, c.vy - vy)); } };
    window.side = () => { const a = Math.atan2(c.y - T.y, c.x - T.x); return { d: Math.hypot(c.x - T.x, c.y - T.y), a }; };
    window.foe = (dx, dy) => { const X = campSpawn(C, 'gunship', T.x + dx, T.y + dy); X.hp = X.maxHp = 1e6; X.hold = true; X.pin = [dx, dy]; FOE = X; return X; };
    window.toFoe = () => Math.abs(campAimWrap(Math.atan2(FOE.y - T.y, FOE.x - T.x) - side().a));
    __tick(360); window.T = C.by['freighter-t1']; campFleetQDo(C, 'go', 'key'); __tick(60 * 40); jump = 0; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const r1 = x => Math.round(x * 10) / 10;

console.log('A. the switch, and order 1 with nothing near: as before');
{ const on = mk(), off = mk(3, 'CAMP.flags.q1guard = false;');
  check('1 ON in the table', on.J('CAMP.flags.q1guard') === true && on.J('m1storyQ1GuardOn()') === true);
  check('2 the picture: order 1\'s trip to the transport is on, the cruiser beside her at the order\'s own 300 px, no hostile about: the keeper stands aside', on.J('[C.fq.mode, C.nav.on, C.nav.moving, Math.abs(side().d - 300) < 12, m1storyQ1Guard(C)]').join() === 'go,true,true,true,false', JSON.stringify(on.J('[side(), C.nav]')));
  const q = m => { m.run('__tick(600);'); return m.J('[c.x, c.y, c.vx, c.vy, c.rot, F.x, F.y, T.x, C.t]').join(); };
  check('3 with no hostile near, on and off are the same flight to the last digit', q(on) === q(off));
}

console.log('B. a hostile comes at the transport from the far side: the cruiser puts herself between them');
{ const on = mk(), off = mk(3, 'CAMP.flags.q1guard = false;');
  [on, off].forEach(m => m.run('{ const s = side(); window.s0 = s; window.rot0 = T.rot; window.X = foe(-Math.cos(s.a) * 1300, -Math.sin(s.a) * 1300); window.t0 = toFoe(); __tick(60 * 25); }')); // (the far side of her from the cruiser)
  check('1 the picture: the hostile is 1,300 px off the transport, on the side away from the cruiser (the cruiser\'s side is over 2.5 rad round from it)', on.J('t0') > 2.5 && on.J('Math.hypot(X.x - T.x, X.y - T.y)') > 1250, on.J('t0'));
  check('2 25 s on, the cruiser is on the hostile\'s side of her (within 0.5 rad of the line to it), at the keeper\'s guard distance (350 px, within 90)', on.J('toFoe()') < 0.5 && Math.abs(on.J('side().d') - on.J('M1STORY.station.guard')) < 90, JSON.stringify(on.J('[toFoe(), side().d]').map(r1)));
  check('3 she was flown there by the keeper\'s own eased hand: her speed never changed in a tick by more than the engine and the eased step can give (1.5 engine steps), and order 1 is still the order (its trip still on, Hale still held beside the transport)', on.J('jump <= 1.5 * CAMP.carrier.accel * campPowerFx(C).accel / 60 + 1e-6') && on.J('[C.fq.mode, C.nav.on, C.fq.home, !!campFleetQBeside(C)]').join() === 'go,true,go,true', JSON.stringify(on.J('[jump, C.fq.home]')));
  check('4 the switch off: she stays where the order keeps her, on the far side from the hostile (as before)', off.J('toFoe()') > 2 && Math.abs(off.J('side().d') - 300) < 40, JSON.stringify(off.J('[toFoe(), side().d]').map(r1)));
  on.run('X.hp = 0; __tick(60 * 30);');
  check('5 the hostile gone: she is flown back to the side of the transport the order had her on (within 0.2 rad of it, 300 px off), and the order\'s own cruise control has her again', on.J('[m1storyQ1Guard(C), C.m1.q1g === null]').join() === 'false,true' && Math.abs(on.J('side().d') - 300) < 25 && Math.abs(on.J('campAimWrap(side().a - s0.a - (T.rot - rot0))')) < 0.2, JSON.stringify(on.J('[side().d, campAimWrap(side().a - s0.a - (T.rot - rot0)), C.m1.q1g]')));
  const near = mk();
  near.run('{ const s = side(); c.x = T.x + Math.cos(s.a) * 120; c.y = T.y + Math.sin(s.a) * 120; c.vx = T.vx; c.vy = T.vy; window.X = foe(-Math.cos(s.a) * 1300, -Math.sin(s.a) * 1300); __tick(2); window.g0 = Math.hypot(C.m1.q1g.fw, C.m1.q1g.rt); __tick(60 * 20); X.hp = 0; __tick(60 * 60); }');
  check('6 the fight begins while she is only 120 px off the transport (still closing, or just out of a scene): the place she is flown back to is still the order\'s own 300 px off, never the spot she was passing (seen in the browser, 12 Dec: she ended 54 px from the transport)', Math.abs(near.J('g0') - 300) < 5 && near.J('side().d') > 270, JSON.stringify(near.J('[g0, side().d]')));
  check('nothing was thrown', on.g.errors.length === 0 && off.g.errors.length === 0 && near.g.errors.length === 0, on.g.errors.concat(off.g.errors, near.g.errors).join(' | '));
}

console.log('C. only order 1\'s own trip, only this mission');
{ const m = mk(); m.run('{ const s = side(); foe(-Math.cos(s.a) * 1300, -Math.sin(s.a) * 1300); __tick(2); }');
  check('1 with the hostile there it is on; for a trip a click gave, a burn, another order of the Q list, or the address ?q1guard=0, it is not', m.J(`(() => { const N = C.nav, v = [m1storyQ1Guard(C)]; N.click = true; v.push(m1storyQ1Guard(C)); N.click = false; N.fast = true; v.push(m1storyQ1Guard(C)); N.fast = false; C.fq.mode = 'with'; v.push(m1storyQ1Guard(C)); C.fq.mode = 'go'; const was = location; location = { search: '?preview=1&q1guard=0', pathname: was.pathname }; v.push(m1storyQ1Guard(C)); location = was; v.push(m1storyQ1Guard(C)); return v; })()`).join() === 'true,false,false,false,false,true');
  check('2 mission 1.2 (the Envoy) has no keeper: never', (() => { const g = nodeGame({ m1story: 'table', store: new Map() }); return g.run(`{ (() => { location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; const C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60); campFleetQDo(C, 'go', 'key'); for (let i = 0; i < 600; i++) campStep(C, 1 / 60); return m1storyQ1Guard(C); })() }`) === false; })());
  const src = readFileSync(ROOT + '/src/campfleetq.js', 'utf8'), st = readFileSync(ROOT + '/src/m1story.js', 'utf8');
  check('3 one hook, in the order\'s own drive, and the keeper itself is the old one (it only no longer stands aside when asked by the hook)', src.split('m1storyQ1Guard(C)').length === 2 && /function campFleetQDrive\(C, dt\) \{[\s\S]{0,400}if \(typeof m1storyQ1Guard === 'function' && m1storyQ1Guard\(C\)\) return;/.test(src) && /\|\| \(C\.nav && !q1\)\) return;/.test(st) && st.split('m1storyKeep(C, true)').length === 2);
}

console.log('D. the mission: Q 1 pressed once, no hand on the stick (three seeds; the fights are chaotic, so it is a count, not one seed)');
{ const play = (seed, tune) => { const m = mk(seed, tune, '?preview=1', true); m.run('__tick(60 * 215);'); return m.J('[C.result || "", Math.round(C.t / 1000), T.hp > 0]'); };
  const on = [1, 2, 3].map(s => play(s, '')), off = [1, 2, 3].map(s => play(s, 'CAMP.flags.q1guard = false;')), alive = r => r.filter(x => x[0] !== 'lost' && x[2] === true).length;
  check('with the guard the transport is alive and the mission not lost at 260 s on at least two seeds of three; with it off, on at most one (it was lost at about 205 s on seven of eight)', alive(on) >= 2 && alive(off) <= 1, JSON.stringify([on, off]));
}

console.log('E. after the last fight the transport is parked: the cruiser does not sit on her (she cannot back up: the place is taken abeam)');
{ // the whole mission, Q 1 once and no hand on the stick, to 20 s after the last hostile of the mercenaries' fight is gone and the transport has stopped
  const play = tune => { const m = mk(3, tune, '?preview=1', true); m.run(`{ window.minD = 1e9; window.slow = 0; window.quiet = 0; window.jump = 0; for (let i = 0; i < 60 * 330 && !C.result && quiet < 60 * 20; i++) { __tick(1); const foes = C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact), still = Math.hypot(T.vx, T.vy) < 8; if (C.m1.hail === 'fight' && !foes && still) { quiet++; if (quiet > 60 * 12) minD = Math.min(minD, side().d); } else if (quiet) quiet = 0; } }`); return m; };
  const on = play(''), old = play('M1STORY.station.still = 0;');
  check('1 the picture: the mercenaries\' fight is over, the transport parked for the scene, order 1 still the order', on.J('[C.m1.hail, quiet >= 60 * 20, C.fq.mode, C.nav.on]').join() === 'fight,true,go,true', JSON.stringify(on.J('[C.m1.hail, quiet, C.fq.mode, Math.round(C.t / 1000)]')));
  check('2 from 12 s after the quiet began the cruiser is never nearer the transport than 250 px (her picture clear of the transport\'s), and at 20 s she is at the order\'s own 300 px (within 25), let go by the keeper', on.J('minD') > 250 && Math.abs(on.J('side().d') - 300) < 25 && on.J('C.m1.q1g === null'), JSON.stringify(on.J('[minD, side().d, C.m1.q1g]')));
  check('3 she slid there on the keeper\'s eased side jets: no step of her speed over 1.5 engine steps', on.J('jump <= 1.5 * CAMP.carrier.accel * campPowerFx(C).accel / 60 + 1e-6'), on.J('jump'));
  // (how near she ends is the fight's luck: 44 to 215 px on seeds 1 to 6, so it is held to check 2's own 250, not to one seed's number)
  check('4 with `still` 0 it is as it was found: she sits nearer the transport than the 250 px of check 2, the keeper still holding her', old.J('minD') < 250 && old.J('C.m1.q1g !== null'), JSON.stringify(old.J('[minD, side().d]')));
  check('nothing was thrown', on.g.errors.length === 0 && old.g.errors.length === 0, on.g.errors.concat(old.g.errors).join(' | '));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
