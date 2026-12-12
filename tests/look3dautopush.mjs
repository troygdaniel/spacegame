// smoke: Hale's exhaust while a fleet order flies him (src/look3dpaint.js look3dPush, night card space-game-night-critic2-12dec): his own key is all or nothing as before; on the way home the exhaust shows the share of thrust the order writes, in his place it follows his speed as a wingman's does; the real Q 1 flight has no half-lit trembling flame; nothing of the stick written (plain Node, no Chrome)
// Run: node tests/look3dautopush.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the rule');
check('1 not the ship he flies: from the speed (null)', J('look3dPush({ fq: { home: "go", wrote: "x" } }, null)') === null);
check('2 his own key, no order flying him: all or nothing, as before', J('[look3dPush({}, { thrust: 1 }), look3dPush({}, { thrust: 0.2 }), look3dPush({}, { thrust: 0 }), look3dPush({ fq: { home: "", wrote: "" } }, { thrust: 0.2 }), look3dPush({ fq: { home: "go", wrote: "" } }, { thrust: 0.2 })]').join() === '1,1,0,1,1');
check('3 an order flies him, on the way: the share itself, never outside 0 to 1', J('[0.004, 0.3, 1, 7, -2, undefined].map(th => look3dPush({ fq: { home: "go", wrote: "[1]", fly: { hold: false } } }, { thrust: th }))').join() === '0.004,0.3,1,1,0,0');
check('4 an order flies him, in his place: from the speed, as a wingman', J('look3dPush({ fq: { home: "go", wrote: "[0]", fly: { hold: true } } }, { thrust: 0 })') === null);
check('5 L3DAUTO.on false is the old rule', (g.run('L3DAUTO.on = false;'), J('look3dPush({ fq: { home: "go", wrote: "[1]", fly: { hold: false } } }, { thrust: 0.004 })') === 1 && (g.run('L3DAUTO.on = true;'), true)));
const src = readFileSync(ROOT + '/src/look3dpaint.js', 'utf8');
check('6 the look asks the rule for the ship he flies, and the rule writes nothing', /push: look3dPush\(C, fly\)/.test(src) && !/fly\.thrust\s*=[^=]|S\.(home|wrote|fly)\s*=[^=]/.test(src.slice(src.indexOf('function look3dPush'), src.indexOf('function look3dSync'))));

console.log('B. the real Q 1 flight of mission 1.1 as the lane page plays it, the exhaust the look would show, frame by frame');
function fly(on) { // Hale 3 km off, Q 1, forty seconds with no key; the look's own step for his exhaust each frame
  const h = nodeGame({ m1story: 'table', store: new Map() });
  const R = JSON.parse(h.run(`{ (() => { location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; L3DAUTO.on = ${on};
    const C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const f0 = C.by[C.cockpit.id], c = C.carrier; f0.x = c.x - Math.cos(c.rot) * 3000; f0.y = c.y - Math.sin(c.rot) * 3000 + 900; f0.vx = 0; f0.vy = 0;
    const ok = campFleetQOn(C) && campFleetQDo(C, 'go', 'key').ok, st = {}; let relit = 0, up = false, half = 0, held = 0, lo = 9, hi = -9;
    for (let i = 0; i < 60 * 40; i++) { campStep(C, 1 / 60); C.events.length = 0; const f = C.by[C.cockpit.id], I = C.cockpit.input, hold = !!(C.fq.fly && C.fq.fly.hold);
      look3dStep(st, { rot: f.rot, turnMax: f.turn, speed: Math.hypot(f.vx, f.vy), vmax: f.vmax, push: look3dPush(C, I), steer: I.turn, boost: !!I.boost }, 1000 / 60);
      if (!up && st.thrust > 0.5) { up = true; relit++; } else if (up && st.thrust < 0.3) up = false;
      if (!hold && !(I.thrust > 0.3) && st.thrust > 0.3 && st.thrust < 0.6) half++; // the engine all but off, the flame half lit
      if (hold) { held++; if (held > 300) { lo = Math.min(lo, st.thrust); hi = Math.max(hi, st.thrust); } } }
    return JSON.stringify({ ok, home: C.fq.home, relit, half, held, lo, hi, wing: L3D.idle + (1 - L3D.idle) * 0.85 * Math.min(1, 54 / (f0.vmax || 1)) }); })() }`));
  R.errors = h.errors.length; return R;
}
const A = fly(true), B = fly(false);
check('7 the fleet orders are on, the order holds him at the end, in his place', A.ok === true && A.home === 'go' && A.held > 300 && B.ok === true, JSON.stringify(A));
check('8 on the way the flame is lit once, and is not left half lit with the engine all but off (the old rule: for a second or more)', A.relit <= 1 && A.half <= 25 && B.half >= 60, JSON.stringify({ A, B }));
check('9 in his place the exhaust is steady and as long as a wingman\'s at that speed (the old rule: the idle stub, shorter)', A.hi - A.lo < 0.03 && Math.abs(A.lo - A.wing) < 0.05 && B.hi < A.lo - 0.05, JSON.stringify({ A, B }));
check('9b no error in either flight', A.errors === 0 && B.errors === 0);
check('10 no error was logged', g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
