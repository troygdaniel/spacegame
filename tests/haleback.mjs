// smoke: Hale shot down comes back to the player: his pod goes home, and 20 s later the stick of his mended fighter is in the player's hand again by itself (the fleet orders have no key that takes it), whatever Q order stands, and not in the middle of a cinematic
// Run: node tests/haleback.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { check, J, done } = m2Lane();
const fly = (mi, q, act) => J(`(() => { const C = window.C = campNew(1, [], { seed: 3, mission: ${mi} }); campCockpitStartPilot(C); const red = C.by[C.cockpit.id], o = { pod: 0, take: 0, early: 0 }; __t(C, 600); if ('${q}') campFleetQDo(C, '${q}', 'key'); __t(C, 30);
  const on = e => { if (e.type === 'pod') o.pod++; if (e.type === 'cockpit' && e.stage === 'take') o.take++; }; campHurt(C, red, 9999); __t(C, 60 * 19, on); o.early = o.take; if (${!!act}) { C.m1.act = 'x'; const s = m2storyStep; m2storyStep = () => {}; __t(C, 60 * 5, on); o.inact = o.take; C.m1.act = ''; m2storyStep = s; }
  __t(C, 60 * 4, on); const f = campCockpitFlown(C); o.name = f ? campPilotName(f) : ''; o.n = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && campPilotName(u) === 'Hale').length; o.home = C.fq.home; return o; })()`);
for (const mi of [0, 1]) for (const q of ['', 'go', 'with', 'defend', 'dock']) { const r = fly(mi, q); check(`mission ${mi + 1}, shot down under ${q ? 'Q ' + q : 'no order'}: 20 s later he has Hale again, one Hale`, r.pod === 1 && r.early === 0 && r.take === 1 && r.name === 'Hale' && r.n === 1, JSON.stringify(r)); }
const a = fly(1, '', true); check('his fighter out again during a cinematic: the stick comes when it is over', a.pod === 1 && a.inact === 0 && a.take === 1 && a.name === 'Hale', JSON.stringify(a));
done();
