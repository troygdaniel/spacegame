// smoke: fleet orders, Q 1 puts Hale beside the transport, on her left (card space-game-q1-slot-left-of-transport): on the lane's mission 1.1 he holds a place abreast of her off her port side, clear of her, at her speed; the pilots keep the V on the cruiser
// Run: node tests/campfleetqbeside.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "Q1 slot beside the transport, LEFT side". Before, his place was the point of the V on the cruiser, which in 1.1 is where the transport flies: in the real scene he sat on the middle of her (docs/night/critic2-12dec.md, row 4).
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };

// mission 1.1 as the lane page plays it, Hale just launched; six seconds in, Q 1; then `secs` seconds with no key. What comes back is measured in the TRANSPORT's own frame: fw px ahead of her, rt px to her right (so her left is rt under 0)
function fly(seed, secs, tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C);
    for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    window.__did = campFleetQDo(C, 'go', 'key').ok;
    for (let i = 0; i < ${secs} * 60; i++) campStep(C, 1 / 60);
    window.__snap = () => { const t = C.ships.find(u => u.kind === 'freighter' && u.hp > 0), f = C.cockpit ? C.by[C.cockpit.id] : null, c = C.carrier, h = Math.atan2(t.vy, t.vx);
      const rel = (u, o, a) => { const dx = u.x - o.x, dy = u.y - o.y; return { fw: dx * Math.cos(a) + dy * Math.sin(a), rt: -dx * Math.sin(a) + dy * Math.cos(a) }; };
      return { hale: f ? rel(f, t, h) : null, d: f ? Math.hypot(f.x - t.x, f.y - t.y) : -1, clear: f ? t.r + f.r : 0, sp: f ? Math.hypot(f.vx - t.vx, f.vy - t.vy) : -1, nose: f ? Math.abs(campAimWrap(f.rot - h)) : 9, home: C.fq.home, nav: !!(C.nav && C.nav.on && C.nav.moving),
        point: f ? Math.hypot(c.x + Math.cos(c.rot) * (c.r + CAMPFLEETQFORM.point) - f.x, c.y + Math.sin(c.rot) * (c.r + CAMPFLEETQFORM.point) - f.y) : -1,
        pilots: campFleetQPilots(C).sort((a, b) => (a.id < b.id ? -1 : 1)).map(u => rel(u, c, c.rot)), gap: Math.hypot(c.x - t.x, c.y - t.y) }; };
  }`);
  return { did: J('__did'), s: J('__snap()'), errors: g.errors, g, J };
}
const show = r => JSON.stringify(r.s, (k, v) => (typeof v === 'number' ? +v.toFixed(1) : v));

console.log('A. Q 1 in mission 1.1, 20 s with no key');
for (const seed of [3, 7]) {
  const a = fly(seed, 20), s = a.s;
  check(`seed ${seed}: the order stands and the cruiser keeps with the transport`, a.did === true && s.home === 'go' && s.nav === true && a.errors.length === 0, show(a) + ' ' + a.errors.join(' | '));
  check(`seed ${seed}: Hale is on her LEFT, 70 to 120 px off her middle`, s.hale.rt < -70 && s.hale.rt > -120, show(a));
  check(`seed ${seed}: abreast of her (within 25 px ahead or behind)`, Math.abs(s.hale.fw) < 25, show(a));
  check(`seed ${seed}: clear of her: further from her middle than her radius and his, by 25 px or more (he sat ON her)`, s.d > s.clear + 25, show(a));
  check(`seed ${seed}: at her speed (within 3 px/s), his nose on her heading`, s.sp < 3 && s.nose < 0.15, show(a));
  check(`seed ${seed}: he is no longer at the point of the V`, s.point > 40, show(a));
  check(`seed ${seed}: the pilots keep the V on the cruiser: ahead of her, one each side`, s.pilots.length === 2 && s.pilots.every(p => p.fw > 100) && s.pilots[0].rt < -60 && s.pilots[1].rt > 60, show(a));
}
const a = fly(3, 20);
a.g.run('C.cockpit.input.turn = 1; for (let i = 0; i < 2; i++) campStep(C, 1 / 60);');
check('a key of the stick takes it back at once, as before', a.J('C.fq.home') === '');

console.log('B. the old place is one number away, and stays where there is no transport to fly beside');
const b = fly(3, 20, 'CAMPFLEETQFORM.beside = 0;');
check('beside 0: he holds the point of the V on the cruiser, as he did', b.s.point < 15 && b.s.home === 'go', show(b));
const c = fly(3, 0);
c.g.run(`{ const c = C.carrier, t = C.ships.find(u => u.kind === 'freighter' && u.hp > 0); window.__q = [];
  __q.push(!!campFleetQBeside(C));
  const x = c.x, y = c.y; c.x = t.x - 5000; c.y = t.y; __q.push(!!campFleetQBeside(C)); c.x = x; c.y = y; // the cruiser still far from her: the V
  const on = C.nav.moving; C.nav.moving = false; __q.push(!!campFleetQBeside(C)); C.nav.moving = on;       // a goal that does not move: the V
  C.fq.mode = 'defend'; const q = campFleetQSlotAt(C, 'hale', 0), b2 = campFleetQBeside(C); __q.push(Math.hypot(q.x - b2.x, q.y - b2.y) > 30); C.fq.mode = 'go'; // order 3 keeps its own screen round the cruiser
}`);
check('beside her only while the cruiser keeps with a moving ship of yours: far off, or a goal that stands still, he leads the V; order 3 keeps its ring', JSON.stringify(c.J('__q')) === '[true,false,false,true]', JSON.stringify(c.J('__q')));

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
