// smoke: fleet orders, Hale's own flying is smooth (card space-game-q1-smooth-follow): on the lane's mission 1.1, Q then 1 holds him at the point of the V with no thrust tapped on and off, at the cruiser's speed; the way there is one burn, one brake, one coast
// Run: node tests/campfleetqsmooth.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "hale.. when hitting q1.. it isnt a smooth follow like his fighters.. its bursts.. like he is hitting the gas.. waiting.. then hitting it again". Measured on the base (night-polish-12dec f65dcaf5), 30 s of Q 1 from
// beside the cruiser: the thrust key went on or off 167 times and his speed sawed 47 to 62 px/s against the cruiser's 54; after: once, and 53.9 to 54.0. The numbers below are those, with room.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };

// one flight: mission 1.1 as the lane page plays it (the new story, the fleet orders, the effort, the build-up and the coast: a page whose address says ?preview=1), Hale just launched; six seconds in, the order; then `secs` seconds with no key
function fly(order, far, secs, tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); window.__rec = [];
    window.__tick = (k, rec) => { for (let i = 0; i < k && !(C.fq && C.fq.docked) && campDock0State(C) !== 'deck'; i++) { campStep(C, 1 / 60); if (rec && C.cockpit) { const f = C.by[C.cockpit.id], I = C.cockpit.input, c = C.carrier, q = campFleetQSlotAt(C, 'hale', 0), p = campFleetQPilots(C)[0];
      __rec.push({ t: C.t, sp: Math.hypot(f.vx, f.vy), th: +I.thrust || 0, br: I.brake ? 1 : 0, bo: I.boost ? 1 : 0, fl: C.cockpit.boost.th, d: q ? Math.hypot(q.x - f.x, q.y - f.y) : -1, dc: Math.hypot(c.x - f.x, c.y - f.y), csp: Math.hypot(c.vx, c.vy), wsp: p ? Math.hypot(p.vx, p.vy) : -1 }); } } };
    __tick(360);
    ${far ? `{ const f = C.by[C.cockpit.id], c = C.carrier; f.x = c.x - Math.cos(c.rot) * ${far}; f.y = c.y - Math.sin(c.rot) * ${far} + ${far} * 0.3; f.vx = 0; f.vy = 0; }` : ''}
    window.__on = [campFleetQOn(C), campEffortOn(C), C.L.id, !!C.cockpit];
    window.__did = ${order === 'near' ? "campFleetQHaleTo(C, 'cruiser')" : `campFleetQDo(C, '${order}', 'key').ok`};
    __tick(${secs} * 60, true);
  }`);
  const R = J('__rec'), t0 = R[0].t, flips = (key, on) => { let c = 0; for (let i = 1; i < R.length; i++) if (on(R[i][key]) !== on(R[i - 1][key])) c++; return c; };
  const last = R.filter(r => r.t >= R[R.length - 1].t - 10000), band = key => [Math.min(...last.map(r => r[key])), Math.max(...last.map(r => r[key]))], arr = R.find(r => r.d >= 0 && r.d < 40);
  return { on: J('__on'), did: J('__did'), secs: (R[R.length - 1].t - t0) / 1000, thrust: flips('th', v => v > 0.02), brake: flips('br', v => v > 0), boost: flips('bo', v => v > 0), flame: flips('fl', v => v > 0.04), arrive: arr ? (arr.t - t0) / 1000 : Infinity,
    sp: band('sp'), csp: band('csp'), wsp: band('wsp'), d: band('d'), gap: Math.max(...last.map(r => Math.abs(r.sp - r.csp))), docked: J('C.fq.docked || campDock0State(C) === "deck"'), home: J('C.fq.home'), errors: g.errors, g, J };
}
const show = r => JSON.stringify({ thrust: r.thrust, brake: r.brake, boost: r.boost, flame: r.flame, arrive: +r.arrive.toFixed(2), sp: r.sp.map(x => +x.toFixed(1)), csp: r.csp.map(x => +x.toFixed(1)), d: r.d.map(x => +x.toFixed(1)), gap: +r.gap.toFixed(1), secs: r.secs });

console.log('A. Q 1 from beside the cruiser, 20 s (the flight Troy saw)');
const a = fly('go', 0, 20);
check('it is the lane: the fleet orders and the effort are on, mission 1.1, Hale is flown', a.on[0] === true && a.on[1] === true && a.on[2] === 'escort' && a.on[3] === true && a.did === true, JSON.stringify(a.on));
check('the thrust goes on or off at most 4 times in 20 s (it was 109 in the first 20 s, 167 in 30)', a.thrust <= 4, show(a));
check('the brake and the boost at most twice each', a.brake <= 2 && a.boost <= 2, show(a));
check('the flame shows and hides at most twice (it was 150 times in 30 s)', a.flame <= 2, show(a));
check('he is in his place in under 3.5 s (it was 2.2 s; now 2.3 s)', a.arrive < 3.5, show(a));
check('the last ten seconds: his speed is the cruiser\'s within 3 px/s (it sawed 47 to 62 against 54)', a.gap < 3 && a.sp[1] - a.sp[0] < 3, show(a));
check('and he holds his place within 15 px (the slot is 30 px wide; since 12 Dec his place in 1.1 is beside the transport, on her left: tests/campfleetqbeside.mjs)', a.d[1] < 15, show(a));
check('the wingmen fly as they did: at the cruiser\'s speed', Math.abs(a.wsp[0] - a.csp[0]) < 1 && Math.abs(a.wsp[1] - a.csp[1]) < 1, JSON.stringify([a.wsp, a.csp]));
check('he is still on the order (it holds him there until a key)', a.home === 'go' && a.errors.length === 0, a.home + ' ' + a.errors.join(' | '));
a.g.run('C.cockpit.input.turn = 1; __tick(2);');
check('a key of the stick takes it back at once, as before', a.J('C.fq.home') === '');

console.log('B. Q 1 from three kilometres off, 30 s');
const b = fly('go', 3000, 30);
check('one burn, one brake, one coast: the thrust changes at most 6 times, the brake 4, the boost 2 (they were 151, 20 and 7)', b.thrust <= 6 && b.brake <= 4 && b.boost <= 2, show(b));
check('he is in his place in under 9 s (it was 7.3 s; now 7.8 s)', b.arrive < 9, show(b));
check('then he holds it: the cruiser\'s speed within 3 px/s, the slot within 15 px', b.gap < 3 && b.d[1] < 15, show(b));

console.log('C. the other rows that fly him use the same hand');
const c3 = fly('defend', 3000, 30);
check('3 (defend): he flies home, the thrust changes at most 10 times (27), and the stick is his again', c3.thrust <= 10 && c3.brake <= 4 && c3.home === '' && c3.arrive < 9, show(c3) + ' ' + c3.home);
const c4 = fly('dock', 3000, 30);
check('4 (dock): he docks (on the flight deck, the landing too: src/campdock0.js) in under 9.5 s (it was 7.0 s; 7.8 s into the bay), the thrust and the brake no longer turn about (164 each): at most 14 and 4', c4.docked === true && c4.secs < 9.5 && c4.thrust <= 14 && c4.brake <= 4, show(c4) + ' ' + c4.docked);
const cc = fly('near', 3000, 30);
check('C (fly to the cruiser): the thrust changes at most 20 times and the brake 4 (they were 271 and 230)', cc.did === true && cc.thrust <= 20 && cc.brake <= 4 && cc.home === 'near', show(cc));

console.log('D. with the coast off (the N panel) he still gets there and holds');
const d0 = fly('go', 3000, 30, 'CAMP.coast.on = 0;');
check('no coast: he arrives in under 9 s and holds the slot at the cruiser\'s speed', d0.arrive < 9 && d0.gap < 3 && d0.d[1] < 15, show(d0));
check('no coast: the thrust still eases (at most 12 changes)', d0.thrust <= 12, show(d0));

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
