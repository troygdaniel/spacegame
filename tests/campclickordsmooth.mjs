// smoke: click orders fly smoothly (card space-game-hale-click-orders): under a click order Hale's stick is never written and his fighter moves as a wing pilot's does under the same order; the cruiser's trip is one eased burn, no thrust or brake key tapped
// Run: node tests/campclickordsmooth.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026, of Q 1 the night before: "its bursts.. like he is hitting the gas.. waiting.. then hitting it again". The click orders must not do that. Measured on the lane's mission 1.1, the real rules at 60 a second:
// Hale's stick: 0 key changes in every flight (nothing writes it). His pushes (his acceleration going over or under 40 px/s per second) in 20 s: guard 2 to 4, go there 4, as Noor's under the same order (4, 4).
// The cruiser, 3 km: her thrust goes on or off 2 times (the old autopilot's trip to a point: 770, with 50 of the brake; its trip to Hale, "come to me": 568).
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
function fly(setup, who, secs) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ CAMP.flags.m1deploy = false; }`);   // THIS SUITE PINS THE CRUISER'S TRIPS AS THEY ARE WITH THE SWITCH OF 18 DEC 2026 OFF (?m1deploy=0, src/m1deploy.js): in Mission 1 with it on she flies an order at 150 px/s (tests/m1deploy-guard.mjs)
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.click = (x, y) => campClickOrdClick(C, x, y, 1, C.clickord && C.clickord.sel ? 'right' : 'left'); // (left selects, the right click is the order: src/camprclick.js)
    __tick(360); window.F = C.by[C.cockpit.id]; window.T = C.by['freighter-t1']; window.N = C.by['fighter-6']; window.c = C.carrier;
    ${setup}
    const u = ${who}; window.__rec = [];
    for (let i = 0; i < ${secs} * 60; i++) { __tick(1); const I = C.cockpit ? C.cockpit.input : {}; __rec.push([u.vx, u.vy, +I.thrust || 0, (I.brake ? 1 : 0) + (I.boost ? 2 : 0) + (I.fire ? 4 : 0) + (I.turn ? 8 : 0) + (I.strafe ? 16 : 0), +C.input.thrust || 0, C.input.brake ? 1 : 0, +C.input.strafe || 0]); }
  }`);
  const R = J('__rec'); let push = 0, on = false, step = 0, keys = 0, cth = 0, cbr = 0, cst = 0;
  for (let i = 1; i < R.length; i++) {
    const a = Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]) * 60, o = a > 40; if (o !== on) { push++; on = o; }
    step = Math.max(step, Math.abs(Math.hypot(R[i][0], R[i][1]) - Math.hypot(R[i - 1][0], R[i - 1][1])));
    if ((R[i][2] > 0.02) !== (R[i - 1][2] > 0.02) || R[i][3] !== R[i - 1][3]) keys++;
    if ((R[i][4] > 0.02) !== (R[i - 1][4] > 0.02)) cth++; if (R[i][5] !== R[i - 1][5]) cbr++; if ((Math.abs(R[i][6]) > 0.02) !== (Math.abs(R[i - 1][6]) > 0.02)) cst++;
  }
  const last = R.slice(-600).map(r => Math.hypot(r[0], r[1]));
  return { push, step, keys, cth, cbr, cst, lo: Math.min(...last), hi: Math.max(...last), J, errors: g.errors };
}
const show = r => JSON.stringify({ push: r.push, step: +r.step.toFixed(2), keys: r.keys, cth: r.cth, cbr: r.cbr, cst: r.cst, band: [+r.lo.toFixed(1), +r.hi.toFixed(1)] });

console.log('A. Hale guards the transport, 20 s (from beside it, and from three kilometres off)');
const a = fly('click(F.x, F.y); click(T.x, T.y);', 'F', 20), an = fly("campWingOrder(C, 'green', 'guard', 'freighter-t1', 'key');", 'N', 20);
check('no key of his stick is written, ever (0 changes; Q 1 wrote 109 in its first 20 s before its fix)', a.keys === 0 && a.J('C.clickord.hale.kind') === 'guard', show(a));
check('his pushes are few: at most 6 in 20 s, and no more than Noor makes under the same order (plus 2)', a.push <= 6 && a.push <= an.push + 2, show(a) + ' noor ' + show(an));
check('the last ten seconds he holds the transport\'s speed within 1 px/s (54)', a.hi - a.lo < 1 && Math.abs(a.hi - 54) < 1.5, show(a));
check('no step of his speed in one frame is bigger than a wing pilot\'s own (their engine: under 10 px/s)', a.step < 10 && a.step <= an.step + 0.5, show(a) + ' noor ' + show(an));
const b = fly('F.x = T.x - 3000; F.y = T.y + 900; F.vx = F.vy = 0; click(F.x, F.y); click(T.x, T.y);', 'F', 20), bn = fly("N.x = T.x - 3000; N.y = T.y + 900; N.vx = N.vy = 0; campWingOrder(C, 'green', 'guard', 'freighter-t1', 'key');", 'N', 20);
check('from 3 km: no key written, at most 6 pushes (one run up, one slowing), as Noor', b.keys === 0 && b.push <= 6 && b.push <= bn.push + 2 && b.step <= bn.step + 0.5, show(b) + ' noor ' + show(bn));
check('and he is with the transport at the end (its speed within 2 px/s, inside 400 px)', b.hi - b.lo < 2 && b.J('Math.hypot(F.x - T.x, F.y - T.y)') < 400, show(b));

console.log('B. Hale flies to a point three kilometres off and holds, 20 s');
const c = fly('click(F.x, F.y); click(F.x + 3000, F.y - 800); window.P = { x: C.clickord.hale.to.x, y: C.clickord.hale.to.y };', 'F', 20), cn = fly("campWingOrder(C, 'green', 'hold', { x: N.x + 3000, y: N.y - 800 }, 'key');", 'N', 20);
check('no key written; at most 6 pushes (Noor: 4); he is there and still', c.keys === 0 && c.push <= 6 && c.push <= cn.push + 2 && c.hi < 1 && c.J('Math.hypot(F.x - P.x, F.y - P.y)') < 60, show(c) + ' noor ' + show(cn));

console.log('C. Hale attacks: the pilots\' own attack, so its pushes are theirs');
const d = fly("window.R = campSpawn(C, 'gunship', F.x + 1200, F.y + 200); R.hp = R.maxHp = 1e6; click(F.x, F.y); click(R.x, R.y);", 'F', 20), dn = fly("window.R = campSpawn(C, 'gunship', N.x + 1200, N.y + 200); R.hp = R.maxHp = 1e6; campWingOrder(C, 'green', 'attack', R.id, 'key');", 'N', 20);
check('no key written in 20 s of runs at a gunship, and it is hit', d.keys === 0 && d.J('R.hp') < 1e6 && d.J('C.clickord.hale.kind') === 'attack', show(d));
check('his pushes are a strafing pilot\'s (runs in, peels, turns): within half as many again as Noor\'s on the same ship, and no bigger a step', d.push <= dn.push * 1.5 + 4 && d.step <= dn.step + 0.5, show(d) + ' noor ' + show(dn));

console.log('D. the cruiser: guard Hale from three kilometres, 30 s');
const e = fly('F.x += 3000; click(c.x, c.y); click(F.x, F.y);', 'c', 30), eo = fly("F.x += 3000; campCockpitCome(C, 'key');", 'c', 30);
check('her thrust goes on or off at most 4 times and the brake and the side jets are never written (the old trip to him: hundreds)', e.cth <= 4 && e.cbr === 0 && e.cst === 0 && eo.cth > 100, show(e) + ' old ' + show(eo));
check('at most 10 pushes in 30 s; no step of her speed bigger than her engine\'s one frame (5.7 px/s)', e.push <= 10 && e.step < 5.8, show(e));
check('she is alongside him at the end (inside 450 px), slow, the order standing', e.J('Math.hypot(F.x - c.x, F.y - c.y)') < 450 && e.hi < 30 && e.J('C.clickord.cruiser.kind') === 'guard', show(e));

console.log('E. the cruiser: a point three kilometres off, 20 s');
const f = fly('click(c.x, c.y); click(c.x + 3000, c.y + 1000);', 'c', 20), fo = fly('campWpSet(C, c.x + 3000, c.y + 1000); campNavGo(C, campWpRow(C), false);', 'c', 20);
check('one burn out and an eased slowing: her thrust changes at most 6 times, the brake never (the old trip: hundreds, and the brake dozens)', f.cth <= 6 && f.cbr === 0 && fo.cth > 100 && fo.cbr > 10, show(f) + ' old ' + show(fo));
check('she has arrived inside 20 s, as the old trip does (the trip is over)', f.J('!!C.nav') === false && fo.J('!!C.nav') === false && f.J('C.clickord.cruiser') === null);

console.log('F. the cruiser: guard the transport, and chase a hostile');
const h = fly('click(c.x, c.y); click(T.x, T.y);', 'c', 30);
check('beside the transport her engine is still and her speed is the transport\'s within 1 px/s', h.cth <= 2 && h.cbr === 0 && h.hi - h.lo < 1 && Math.abs(h.hi - 54) < 1.5, show(h));
const k = fly("window.R = campSpawn(C, 'gunship', c.x + 2500, c.y + 300); R.hp = R.maxHp = 1e6; R.hold = true; click(c.x, c.y); click(R.x, R.y);", 'c', 30);
check('to a hostile 2.5 km off: at most 4 changes of her thrust, none of the brake, and she is in turret range of it (inside 700 px)', k.cth <= 4 && k.cbr === 0 && k.J('Math.hypot(R.x - c.x, R.y - c.y)') < 700, show(k));
check('nothing was thrown in any flight', [a, an, b, bn, c, cn, d, dn, e, eo, f, fo, h, k].every(r => r.errors.length === 0));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
