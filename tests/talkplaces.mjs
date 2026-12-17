// smoke: nobody flown (the story's scenes after the slip): Hale, Noor and Pim each have a place of their own beside the cruiser, so whoever speaks can be seen
// Run: node tests/talkplaces.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { check, J, done } = m2Lane();
const gaps = `(C => { const w = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked), o = []; w.forEach((a, i) => w.slice(i + 1).forEach(b => o.push(Math.round(Math.hypot(a.x - b.x, a.y - b.y))))); return { n: w.length, least: Math.min(...o), o }; })`;
for (const seed of [3, 5]) {
  const r = J(`(() => { const C = window.C = campNew(1, [], { seed: ${seed}, mission: 0 }); campCockpitStartPilot(C); let n = 0; for (let i = 0; i < 36000 && !C.result && n < 1200; i++) { if (i === 200) campFleetQDo(C, 'go', 'key'); campStep(C, 1 / 60); C.events.length = 0; if (C.m1.act === 'president') n++; } return Object.assign({ at: n }, ${gaps}(C)); })()`);
  check(`seed ${seed}, Mission 1, the President's talk: the three do not fly on top of one another`, r.at === 1200 && r.n === 3 && r.least > 60, JSON.stringify(r));
}
for (const q of ['go', 'defend']) {
  const r = J(`(() => { const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); __t(C, 300); campFleetQDo(C, '${q}', 'key'); const f = C.cockpit && C.by[C.cockpit.id]; const held = campFleetQPilots(C).map(u => campFleetQSlotFor(C, u, C.carrier)); C.cockpit = null; C.ships.forEach(u => { u.cockpit = false; }); if (C.ships.indexOf(f) < 0) C.ships.push(f); const p = campFleetQPilots(C).map(u => campFleetQSlotFor(C, u, C.carrier)), d = (a, b) => Math.round(Math.hypot(a.x - b.x, a.y - b.y)); return { held: held.length, n: p.length, o: p.length === 3 ? [d(p[0], p[1]), d(p[0], p[2]), d(p[1], p[2])] : [] }; })()`);
  check(`order ${q}, nobody flown: three places, none of them shared`, r.held === 2 && r.n === 3 && Math.min(...r.o) > 60, JSON.stringify(r));
}
done();
