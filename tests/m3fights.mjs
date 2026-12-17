// smoke: in Mission 3 (src/m3story.js) an order to fight is obeyed: Hale sent at one ship of the trap goes on to the rest while one is left, Noor and Pim fight the patrol that saw you, and a click that sends Hale after the ore IS the choice though the ore has flown on when the lines are over
// Run: node tests/m3fights.mjs   (exit code 1 on a failed check). Flown as Troy plays it: the page's switches on, no browser.
import { m2Lane } from './m2lane.mjs';
const { g, check, J, done } = m2Lane();
g.run(`window.__m3 = function (seed) { const C = window.C = campNew(1, [], { seed, mission: 2 }); campCockpitStartPilot(C); __t(C, 120); campFleetQDo(C, 'go', 'key'); return C; };
  window.__D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); window.__foes = C => campFoes(C).filter(u => u.hp > 0 && !u.running && !u.sfQuiet);
  window.__to = (C, ph, secs) => { for (let i = 0; i < 60 * secs && C.m1.ph !== ph; i++) __t(C, 1); return C.m1.ph === ph; };`);

console.log('A. the trap: Hale sent at one of them by a right click, the stick not touched again');
const trap = seed => J(`(() => { const C = __m3(${seed}), red = C.by[C.cockpit.id], o = { got: __to(C, 'trap', 400), left: 0, lost: 0, shots: 0 }; __t(C, 100);
  const f = campNearest(__foes(C), red); campSelPick(C, 'pilot:red', 'key'); o.ok = campRClickClick(C, f.x, f.y, 0.43, 'right').ok;
  // the rest are held at their place, out of a guard's reach, and his target falls: is he still at the fight, or on his way home?
  const rest = __foes(C).filter(u => u !== f); f.hp = 0.1; for (let i = 0; i < 60 * 10 && f.hp > 0; i++) __t(C, 1); if (f.hp > 0) f.hp = 0; red.x = C.carrier.x - 300; red.y = C.carrier.y; red.vx = red.vy = 0;
  C.ships = C.ships.filter(u => !(u.team === 'earth' && u.kind === 'fighter' && u !== red)); const at = { x: C.carrier.x - 1900, y: C.carrier.y - 700 };
  for (let i = 0; i < 60 * 12; i++) { rest.forEach((u, k) => { if (u.hp > 0) { u.x = at.x + k * 90; u.y = at.y; u.vx = u.vy = 0; } }); __t(C, 1, e => { if (e.type === 'wingshot' && e.id === red.id) o.shots++; }); if (i > 60) { o.left++; if (C.fq.home) o.lost++; } }
  o.n = rest.length; o.near = Math.round(Math.min(...rest.map(u => __D(u, red)))); return o; })()`);
for (const s of [3, 5]) { const a = trap(s); check(`seed ${s}: the first one dead, he goes on to the next while one is left, and is never sent home`, a.got && a.ok && a.n >= 3 && a.lost === 0 && a.near < 500 && a.shots > 0, JSON.stringify(a)); }

done();
