// smoke: in Mission 3 (src/m3story.js) an order to fight is obeyed: Hale sent at one ship of the trap goes on to the rest while one is left, Noor and Pim fight the patrol that saw you, and a click that sends Hale after the ore IS the choice though the ore has flown on when the lines are over; his shots at the ships round her count from the first; under a standing Q 1 Hale goes in with them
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
for (const s of [3, 5]) { const a = trap(s); check(`seed ${s}: the first one dead, he goes on to the next while one is left, and is never sent home`, a.got && a.ok && a.n >= 3 && a.lost === 0 && a.near < 900, JSON.stringify(a)); }

console.log('B. the patrol saw you');
const seen = J(`(() => { const C = __m3(3), red = C.by[C.cockpit.id], o = { got: __to(C, 'hide', 400), shots: {}, held: 0, n: 0 }; C.fq.home = '';
  for (let i = 0; i < 60 * 120 && C.m1.hs !== 'fight'; i++) { const p = (C.m1.pat || []).map(id => C.by[id]).find(u => u && u.hp > 0); red.x = p ? p.x + 300 : C.carrier.x + 600; red.y = p ? p.y - 350 : C.carrier.y - 500; red.vx = red.vy = 0; C.fq.home = ''; C.clickord && (C.clickord.hale = null); C.m1.keyAt = C.t; __t(C, 1); }
  o.seen = C.m1.seen; const W = ['Noor', 'Pim'].map(w => m1storyUnit(C, w)); let j = 0;
  for (; j < 60 * 40 && C.m1.hs === 'fight'; j++) { __t(C, 1, e => { if (e.type === 'wingshot') { const u = C.by[e.id]; if (W.indexOf(u) >= 0) o.shots[u.id] = (o.shots[u.id] || 0) + 1; } }); if (j > 30 && C.m1.hs === 'fight') { o.n++; W.forEach(u => { if (u.m3hold) o.held++; }); } }
  o.secs = j / 60; __t(C, 60); o.back = W.every(u => !(u.order && u.order.m3)); o.hs = C.m1.hs; return o; })()`);
check('Noor and Pim leave their hiding places and fight the ships that saw you', seen.got && seen.seen === 2 && seen.n > 0 && seen.held === 0 && Object.keys(seen.shots).length >= 1, JSON.stringify(seen));
check('the fight over, they have their own orders again', seen.back && seen.hs !== 'fight', JSON.stringify(seen));

console.log('C. the choice, given by a right click with Hale, during the lines');
const pick = (seed, k, then) => J(`(() => { const C = __m3(${seed}), o = { got: __to(C, 'choice', 500) }, t = m3storyAt(C, 'place:m3${k}'); campSelPick(C, 'pilot:red', 'key'); o.ok = campRClickClick(C, t.x, t.y, 0.43, 'right').ok;
  if (${!!then}) { __t(C, 90); C.cockpit.input.thrust = 1; __t(C, 20); C.cockpit.input.thrust = 0; o.stick = !C.clickord.hale; }
  const t0 = C.t; for (let i = 0; i < 60 * 40 && C.m1.ph === 'choice'; i++) __t(C, 1); o.choice = C.m1.choice; o.secs = Math.round((C.t - t0) / 1000); o.noor = !!C.m1.f.noorGoes; return o; })()`);
for (const s of [3, 5]) {
  const ore = pick(s, 'ore'), her = pick(s, 'her');
  check(`seed ${s}: sent to the ore, the ore is what he chose (it was overruled 34 s later: "Noor has gone to her")`, ore.got && ore.ok && ore.choice === 'ore' && !ore.noor && ore.secs < 16, JSON.stringify(ore));
  check(`seed ${s}: sent to her, she is what he chose`, her.got && her.ok && her.choice === 'save' && !her.noor && her.secs < 16, JSON.stringify(her));
}
const st = pick(3, 'ore', true);
check('an order he takes back with the stick does not choose for him', st.stick && st.noor && st.choice === 'save', JSON.stringify(st));

console.log('D. the ships round her: his shots count from the first one');
const shoot = ph => J(`(() => { const C = __m3(3), red = C.by[C.cockpit.id], o = { got: __to(C, '${ph}', 500) }; __t(C, 60 * 2); const H = () => C.ships.filter(u => u.m3h && u.hp > 0), t = H()[0]; o.quiet = !!(t && t.sfQuiet); const t0 = C.t;
  for (let i = 0; i < 60 * 3 && t.sfQuiet; i++) { C.fq.home = ''; if (C.clickord) C.clickord.hale = null; red.x = t.x - 300; red.y = t.y; red.vx = t.vx; red.vy = t.vy; red.rot = 0; C.cockpit.input.fire = true; __t(C, 1); } C.cockpit.input.fire = false;
  o.secs = (C.t - t0) / 1000; o.said = m3storySaid(C, '${ph}', 0); o.real = H().every(u => !u.sfQuiet && !u.untargetable && !u.deathless); __t(C, 60 * 4); o.ph = C.m1.ph; o.shot = C.ships.filter(u => u.m3h).some(u => u.running || u.hp < u.maxHp) || o.real; return o; })()`);
const sp = shoot('plan'), sc = shoot('choice');
check('while Arjun still gives the plan', sp.got && sp.quiet && !sp.said && sp.real && sp.secs < 0.5, JSON.stringify(sp));
check('and in the choice, where it is the choice: to save her', sc.got && sc.quiet && !sc.said && sc.real && sc.secs < 0.5 && sc.ph === 'save', JSON.stringify(sc));
console.log('E. under a standing Q 1 he goes in with Noor and Pim, as in Mission 2, and is back under it afterwards');
const under = (how, seed) => J(`(() => { const C = __m3(${seed}), red = C.by[C.cockpit.id], o = { got: __to(C, 'trap', 500), shots: 0, far: 0, n: 0 }; __t(C, 60 * 2); const was = C.clickord && C.clickord.hale; if (was) campClickOrdEnd(C, 'hale', 'stick'); C.m1.hin = null;
  if ('${how}' === 'stick') { C.fq.home = ''; C.fq.wrote = ''; } else campFleetQDo(C, '${how}', 'key'); if ('${how}' === 'defend') { __t(C, 60); }
  while (C.m1.ph === 'trap' && C.t < 600000) { __t(C, 1, e => { if (e.type === 'wingshot' && e.id === red.id) o.shots++; }); const F = m3storyFoes(C); if (F.length) { o.n++; if (m3D(red, campNearest(F, red)) > 900) o.far++; } } __t(C, 5); o.far = +(o.far / Math.max(1, o.n)).toFixed(2); o.ph = C.m1.ph; o.home = C.fq.home; o.ord = !!(C.clickord && C.clickord.hale); o.mode = C.fq.mode; return o; })()`);
for (const seed of [3, 5]) { const u = under('go', seed); check(`seed ${seed}: Q 1 in the trap: he fires, is seldom out of their reach, and is back under Q 1 when it is over`, u.got && u.shots >= 1 && u.far < 0.4 && u.ph === 'choice' && u.home === 'go' && !u.ord, JSON.stringify(u)); }
const hs = under('stick', 3); check('with the stick in his hand nothing takes it', hs.got && hs.shots === 0 && !hs.ord && hs.home === '', JSON.stringify(hs));
const hw = under('with', 3); check('With me: he is the player\'s', hw.got && hw.shots === 0 && !hw.ord && hw.mode === 'with', JSON.stringify(hw));

console.log('F. the choice: a right click on a ship round her, far off, is an order to save her');
const far = who => J(`(() => { const C = __m3(3), o = { got: __to(C, 'choice', 400) }, red = campCockpitFlown(C); __t(C, 300); const r = C.ships.find(u => u.m3h && u.hp > 0); o.d = Math.round(__D(red, r)); campSelClear(C); if ('${who}' === 'hale') campSelPick(C, 'pilot:red', 'key');
  const a = campRClickClick(C, r.x, r.y, 0.14, 'right'); if (!a.used) campClickAct({}, C, campClickHit(C, r.x, r.y, 0.14), 'right', C.t);
  const W = ['Noor', 'Pim'].map(w => m1storyUnit(C, w)); o.at = '${who}' === 'hale' ? [C.clickord.hale && C.clickord.hale.target === r.id] : W.map(u => !!u.order && u.order.type === 'attack' && u.order.target === r.id); __t(C, 60 * 12); o.choice = C.m1.choice; o.noor = C.m1.f.noorGoes != null; o.real = !r.sfQuiet || !(r.hp > 0); return o; })()`);
for (const who of ['the pilots', 'hale']) { const f = far(who); check(`${who} sent at it: they go for it, and she is what he chose (it was a click on empty space: "guard our fighter")`, f.got && f.d > 1000 && f.at.every(Boolean) && f.choice === 'save' && !f.noor && f.real, JSON.stringify(f)); }
done();
