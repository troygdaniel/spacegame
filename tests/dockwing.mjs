// smoke: after Dock (Q 4) the next order brings Noor and Pim out again as themselves, beside Hale, in Missions 1 and 2, twice in a row: never a second Hale in Pim's place
// Run: node tests/dockwing.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { check, J, done } = m2Lane();
for (const mi of [0, 1]) for (const q of ['with', 'go', 'defend']) {
  const r = J(`(() => { const q = '${q}'; const C = window.C = campNew(1, [], { seed: 3, mission: ${mi} }); campCockpitStartPilot(C); const who = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0).map(u => campPilotName(u)).sort().join(), o = { was: who(), out: [], home: [] }; __t(C, 600);
    for (let k = 0; k < (q === 'go' ? 1 : 2); k++) { campFleetQDo(C, 'dock', 'key'); __t(C, 60 * 20); o.home.push(C.bay.fighters); campFleetQDo(C, '${q}', 'key'); __t(C, 60 * 8); o.out.push(who()); } o.bay = C.bay.fighters; o.flown = !!campCockpitFlown(C); return o; })()`);
  check(`mission ${mi + 1}, Dock and then Q ${q}, twice: Hale, Noor and Pim are out`, r.home.every(n => n === 2) && r.out.every(w => w === r.was) && r.was === 'Hale,Noor,Pim' && r.bay === 0 && r.flown, JSON.stringify(r));
}
done();
