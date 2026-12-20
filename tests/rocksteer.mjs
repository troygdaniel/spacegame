// smoke: fly-to orders steer round asteroids (Troy, 19 Dec 2026; src/camprocksteer.js, switch CAMP.flags.rocksteer): the point a ship flies at goes round a rock across its line and not round one beside it, behind it or at the end of the way; a pilot sent to a point, Hale on the autopilot home and the cruiser on a trip pass a rock clear that they flew through before; out of a cluster of rocks he gets home nearly as fast as the straight line, without looping, on one side; off, and off the play page, the straight lines as they were
// Run: node tests/rocksteer.mjs   (exit code 1 on a failed check; about 10 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1rocks = false; ${tune}
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier;
    window.N = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.rock = (x, y, r) => { const q = { id: 'rock-t' + C.rocks.length, x, y, r, hp: 1e9, maxHp: 1e9, ore: 0 }; C.rocks.push(q); return q; };
    window.near = (u, q, k) => { let m = 1e9; for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; m = Math.min(m, Math.hypot(u.x - q.x, u.y - q.y)); } return Math.round(m); }; }`);
  return { g, J };
}
console.log('A. the point to fly at');
{ const { J } = mk();
  const u = `{ x: 0, y: 0, r: 12 }`;
  check('1 on in the table and on this page; off with no fleet orders', J(`[CAMP.flags.rocksteer, campRockSteerOn(C), campRockSteerOn(null)]`).join() === 'true,true,false');
  check('2 nothing in the way: the place itself', J(`campRockWay([{ x: 500, y: 400, r: 60 }], ${u}, 1000, 0)`).round === false && J(`campRockWay([], ${u}, 1000, 0)`).x === 1000);
  const a = J(`campRockWay([{ x: 500, y: 20, r: 60 }], ${u}, 1000, 0)`), b = J(`campRockWay([{ x: 500, y: -20, r: 60 }], ${u}, 1000, 0)`);
  check('3 a rock across the line is passed on the side the line already favours, clear of it', a.round && a.y < 0 && b.round && b.y > 0, JSON.stringify([a, b]));
  const clear = J(`(() => { const q = { x: 500, y: 20, r: 60 }, w = campRockWay([q], ${u}, 1000, 0), L = Math.hypot(w.x, w.y), t = (q.x * w.x + q.y * w.y) / L; return Math.abs(q.x * w.y - q.y * w.x) / L; })()`);
  check('4 the line to that point clears the rock by the ship and the room kept', clear >= 60 + 12 + 30, clear);
  check('5 the point is never so near that a ship slows for it', Math.hypot(a.x, a.y) >= 420 - 1e-6, Math.hypot(a.x, a.y));
  check('6 a rock behind, one beyond the place, and one further than it looks are not in the way', J(`[campRockWay([{ x: -200, y: 0, r: 60 }], ${u}, 1000, 0).round, campRockWay([{ x: 1300, y: 0, r: 60 }], ${u}, 1000, 0).round, campRockWay([{ x: 2000, y: 0, r: 60 }], ${u}, 5000, 0).round]`).join() === 'false,false,false');
  check('7 the rock the ship is going to, and the rock it is on, are not gone round', J(`[campRockWay([{ x: 1000, y: 30, r: 60 }], ${u}, 1000, 0).round, campRockWay([{ x: 20, y: 0, r: 60 }], ${u}, 1000, 0).round]`).join() === 'false,false');
  check('8 of two rocks across the line the nearer one is taken first', J(`campRockWay([{ x: 600, y: 10, r: 50 }, { x: 300, y: -10, r: 50 }], ${u}, 1000, 0).rock.x`) === 300);
  check('9 a place of the pilots keeps its own fields and gets the point; a clear way gives the place itself back', J(`(() => { rock(F.x + 400, F.y + 5, 60); const p = { x: F.x + 900, y: F.y, vx: 3, vy: 0, fly: true, rank: 2 }, w = campRockSteerTo(C, F, p), q = { x: F.x - 900, y: F.y }; return [w !== p, w.fly, w.rank, w.round, w.vx, campRockSteerTo(C, F, q) === q]; })()`).join() === 'true,true,2,true,0,true');
}
console.log('B. flown');
const HOLD = `(() => { const q = rock(N.x + 700, N.y + 8, 70); campWingOrder(C, N.squad, 'hold', { x: N.x + 1500, y: N.y }, 'key'); const m = near(N, q, 600); return [m, Math.round(Math.hypot(N.x - N.order.at.x, N.y - N.order.at.y))]; })()`;
{ const on = mk().J(HOLD), off = mk('?preview=1&rocksteer=0').J(HOLD), flag = mk('?preview=1', 'CAMP.flags.rocksteer = false;').J(HOLD);
  check('1 a pilot sent to a point past a rock goes round it and arrives', on[0] >= 70 + 12 + 10 && on[1] < 120, JSON.stringify(on));
  check('2 ?rocksteer=0 and the flag off: the straight line through it, as before, and the same as each other', off[0] < 60 && off.join() === flag.join(), JSON.stringify([off, flag]));
}
const HOME = `(() => { F.x = c.x + 2600; F.y = c.y + 40; F.vx = F.vy = 0; C.ships.forEach(u => { if (u.team === 'alien') { u.hp = 0; u.gone = true; } }); __tick(2); campFleetQHaleTo(C, 'cruiser'); for (let i = 0; i < 400 && Math.hypot(F.vx, F.vy) < 300; i++) __tick(1); const L = Math.hypot(F.vx, F.vy) || 1, q = rock(F.x + F.vx / L * 650 - F.vy / L * 6, F.y + F.vy / L * 650 + F.vx / L * 6, 80); /* (a rock 650 px ahead on the way he is flying) */ const m = near(F, q, 900); return [m, Math.round(campDist(F, c)), C.fq.home]; })()`;
{ const on = mk().J(HOME), off = mk('?preview=1&rocksteer=0').J(HOME);
  check('3 Hale on the autopilot home to the cruiser goes round a rock on his line, and comes to her', on[0] >= 80 + 12 + 10 && on[1] < 700, JSON.stringify(on));
  check('4 off: he flies through it, as before', off[0] < 70, JSON.stringify([on, off]));
}
const TRIP = `(() => { C.ships.forEach(u => { if (u.team === 'alien') { u.hp = 0; u.gone = true; } }); const to = { x: c.x + 3000, y: c.y }; const q = rock(c.x + 1300, c.y + 10, 90); campWpSet(C, to.x, to.y); campNavGo(C, campWpRow(C), false); const m = near(c, q, 2400); return [m, Math.round(c.r || 0)]; })()`;
{ const on = mk().J(TRIP), off = mk('?preview=1&rocksteer=0').J(TRIP);
  check('5 the cruiser on a trip passes the rock clear of her hull; off: through it', on[0] >= 90 + on[1] && off[0] < 60, JSON.stringify([on, off]));
}
{ const a = mk('', 'CAMP.cockpit.fleetq = 0;').J(`[campRockSteerOn(C), campFleetQOn(C)]`);
  check('6 off the play page (no fleet orders) nothing steers: the node suites and the bots fly as they were measured', a.join() === 'false,false', a.join());
}
console.log('C. a cluster of rocks (night fix 3: in the nest\'s rocks Hale looped and wove, each rock choosing its own side)');
{ // eight rocks as the nest's stand (42 to 92 px, 90 px and more between them, in a field of 580 by 585); Hale at rest 260 px behind the biggest, the far side from the cruiser, as the clip had him; then "fly to the cruiser"
  const RUN = seed => `(() => { C.rocks.length = 0; C.ships.forEach(u => { if (u.team === 'alien') { u.hp = 0; u.gone = true; } }); __tick(2);
    let s = ${seed} * 9301 + 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, R = [];
    for (let i = 0, t = 0; i < 8 && t < 400; t++) { const p = { x: c.x + 1100 + (rnd() - 0.5) * 580, y: c.y + 300 + (rnd() - 0.5) * 585, r: Math.round(42 + rnd() * 50) }; if (R.some(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r + 90)) continue; R.push(rock(p.x, p.y, p.r)); i++; }
    const r = R.slice().sort((a, b) => b.r - a.r)[0], d = Math.hypot(r.x - c.x, r.y - c.y); F.x = r.x + (r.x - c.x) / d * (r.r + 260); F.y = r.y + (r.y - c.y) / d * (r.r + 260); F.vx = F.vy = 0; F.rot = Math.atan2(c.y - F.y, c.x - F.x); __tick(30); campFleetQHaleTo(C, 'cruiser');
    let t = 0, turn = 0, ph = null, px = F.x, py = F.y, back = 0, last = campDist(F, c);
    for (; t < 1500 && campDist(F, c) > 400; t++) { __tick(1); const dx = F.x - px, dy = F.y - py; if (Math.hypot(dx, dy) > 0.5) { const h = Math.atan2(dy, dx); if (ph != null) turn += Math.abs(Math.atan2(Math.sin(h - ph), Math.cos(h - ph))); ph = h; } px = F.x; py = F.y; const dd = campDist(F, c); if (dd > last) back += dd - last; last = dd; }
    return [t, Math.round(turn * 57.3), Math.round(back)]; })()`;
  const rows = []; for (let seed = 1; seed <= 8; seed++) { const on = mk().J(RUN(seed)), off = mk('?preview=1&rocksteer=0').J(RUN(seed)); rows.push({ seed, on, off, extra: on[0] - off[0] }); }
  const worst = Math.max(...rows.map(r => r.extra)), mean = rows.reduce((a, r) => a + r.extra, 0) / rows.length, turn = Math.max(...rows.map(r => r.on[1])), back = Math.max(...rows.map(r => r.on[2])), detail = rows.map(r => r.seed + ':' + r.on.join('/') + ' straight ' + r.off[0]).join('  ');
  check('1 out of a cluster and home he arrives in every one of eight, never more than 2 s behind the straight line (it was up to 3.9 s), 1 s on average', rows.every(r => r.on[0] < 1500) && worst <= 120 && mean <= 60, 'worst ' + worst + ' mean ' + mean + '  ' + detail);
  check('2 he does not loop or weave: all his turning in a run is under a full circle (it was up to two), and he is never flying away from her for more than a ship\'s length or two', turn <= 340 && back <= 60, 'turn ' + turn + ' back ' + back + '  ' + detail);
  const side = mk().J(`(() => { const R = [{ x: 400, y: 30, r: 60 }, { x: 560, y: -150, r: 60 }], u = { x: 0, y: 0, r: 12, vx: 0, vy: 0 }, mem = { q: null, sg: 0, at: 0, now: 0 }, out = []; for (let i = 0; i < 40; i++) { mem.now = i * 16; const w = campRockWay(R, u, 1200, 0, null, mem); out.push(mem.sg); u.x += 6; u.y += (i % 2 ? 5 : -5); } return out; })()`);
  check('3 the side turned to is kept while the rocks are in the way: a ship jostled from side to side between two rocks does not change its mind', side.length === 40 && side.every(v => v === side[0]) && side[0] !== 0, side.join(''));
  const gap = mk().J(`(() => { const R = [{ x: 500, y: 190, r: 60 }, { x: 500, y: -190, r: 60 }, { x: 500, y: 0, r: 20 }], a = campRockWay([R[0], R[1]], { x: 0, y: 0, r: 12 }, 1000, 0), f = campRockFree(R, { x: 0, y: 0 }, 0, 700, 1000, 0, 12, CAMPROCKSTEER), g = campRockFree([R[0], R[1]], { x: 0, y: 0 }, 0, 700, 1000, 0, 12, CAMPROCKSTEER); return [a.round, Math.round(f), g]; })()`);
  check('4 a gap a ship fits through is flown straight through; a heading is measured as far as the first rock\'s room', gap[0] === false && gap[1] > 380 && gap[1] < 440 && gap[2] === 700, gap.join());
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
