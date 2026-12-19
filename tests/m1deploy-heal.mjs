// smoke: Mission 1's deploying, rule 2 (src/m1deploy.js, switch CAMP.flags.m1deploy; Troy, 18 Dec 2026): Hale and the wing slowly mend hull and shield while they fly near the cruiser, not far from her, not twice for the fighter he flies, far slower than the dock; the switch off is as before
// Run: node tests/m1deploy-heal.mjs   (exit code 1 on a failed check; about 10 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
// 20 s in; Noor and Pim hurt, their shields down and just hit; Noor beside the cruiser, Pim held 2,000 px away; Hale hurt beside her. Five seconds on: what each has gained
const play = flag => mk().J(`(() => { ${LANE} CAMP.flags.m1deploy = ${flag}; const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = s => { for (let i = 0; i < 60 * s && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  run(20); const c = C.carrier, h = campCockpitFlown(C), w = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== h), noor = w[0], pim = w[1];
  campWingOrder(C, pim.squad, 'hold', { x: c.x - 2000, y: c.y + 600 }, 'key'); pim.x = c.x - 2000; pim.y = c.y + 600; pim.vx = pim.vy = 0;
  [noor, pim, h].forEach(u => { u.maxHp = u.maxHp || u.hp; u.hp = u.maxHp * 0.4; u.fsh = 0; u.fshHitAt = C.t; });
  const b = [noor, pim, h].map(u => [u.hp, u.fsh]); run(1); const first = noor.fsh; run(1.5); const one = [noor, pim, h].map(u => u.fsh); run(2.5);
  const o = { d: [noor, pim, h].map(u => +campDist(u, c).toFixed(0)), max: [noor, pim, h].map(u => u.maxHp), hull: [noor, pim, h].map((u, i) => +(u.hp - b[i][0]).toFixed(2)), sh1: one.map(x => +x.toFixed(1)), first, healing: C.m1.dep ? C.m1.dep.healing : null, me: C.m1.dep ? +(C.m1.dep.healedMe || 0).toFixed(1) : null, own: campCockpitMendRate(C), K: M1DEPLOY.heal, refill: CAMP.cockpit.fqRefill };
  CAMP.flags.m1deploy = true; return o; })()`);
const on = play(true), off = play(false);
console.log('   on:  ' + JSON.stringify(on) + '\n   off: ' + JSON.stringify(off));
check('1 the wing pilot beside the cruiser (within 700 px) mends: 3 percent of a whole hull a second, so 15 percent in five seconds', on.d[0] < 700 && Math.abs(on.hull[0] - on.max[0] * 0.15) < on.max[0] * 0.02, [on.d[0], on.hull[0], on.max[0]].join());
check('2 his shield fills there from 1.5 s after the hit (nothing in the first second; 10 points a second after: up at 2.5 s, where by itself it waits four)', on.first === 0 && on.sh1[0] >= 8 && off.sh1[0] === 0, [on.sh1[0], off.sh1[0]].join());
check('3 the pilot held far from her (2,000 px) is not mended: no hull, and no shield 2.5 s after the hit', on.d[1] > 700 && on.hull[1] === 0 && on.sh1[1] === 0, [on.d[1], on.hull[1], on.sh1[1]].join());
check('4 the fighter he flies mends beside her too: his shield as the wing\'s, and his hull by the cruiser\'s own slow mend, NOT twice (the same hull as with the switch off)', on.d[2] < 700 && on.sh1[2] >= 8 && on.hull[2] > 0 && Math.abs(on.hull[2] - off.hull[2]) < 0.5 && on.own > 0, [on.hull[2], off.hull[2], on.sh1[2], on.own].join());
check('5 the battle says who is being mended (two of them here) and for how long the one he flies has been', on.healing === 2 && on.me >= 1, [on.healing, on.me].join());
check('6 it is slow beside the dock: a whole hull takes 33 s here, about ' + on.refill + ' s docked', 100 / on.K.hull >= on.refill * 5, [100 / on.K.hull, on.refill].join());
check('7 the switch off: a wing pilot beside the cruiser gains no hull, and nothing of this file is in the battle', off.hull[0] === 0 && off.healing === null, [off.hull[0], off.healing].join());
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
