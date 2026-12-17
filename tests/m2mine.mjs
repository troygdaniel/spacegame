// smoke: in mission 1.2 a Mine order is obeyed: given to Hale and to Pim as the raid comes in, both cut rock and ore comes aboard, and the story's line "Noor, left. Pim, with me." takes neither off it, while a pilot with no order of the player's still obeys the line (Troy, 16 Dec 2026, playing: "when asking the fighters pim + hale to mine.. it doesn't work")
// Run: node tests/m2mine.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { g, check, J, done } = m2Lane();
g.run(`window.__mine = function (q) {
  const C = __m2(3); __t(C, 120); campFleetQDo(C, q, 'key'); for (let i = 0; i < 60 * 200 && C.cues.m2raid == null; i++) __t(C, 1); __t(C, 60);
  const red = C.by[C.cockpit.id], pim = m1storyUnit(C, 'Pim'), noor = m1storyUnit(C, 'Noor'), rk = campNearest(C.rocks.filter(r => r.hp > 0), C.carrier), o = { cutH: 0, cutP: 0, broke: 0, ore: 0 };
  campSelPick(C, 'pilot:red', 'key'); o.hale = campRClickClick(C, rk.x, rk.y, 0.43, 'right').ok;
  campSelPick(C, 'pilot:yellow', 'key'); o.pim = campRClickClick(C, rk.x, rk.y, 0.43, 'right').used || campClickAct({}, C, campClickHit(C, rk.x, rk.y, 0.43), 'right', C.t).ok;
  const ord = pim.order; o.given = ord && ord.type;
  for (let i = 0; i < 60 * 40; i++) { __t(C, 1, e => { if (e.type === 'rockbreak') o.broke++; if (e.type === 'ore' && /^chunk/.test(e.id)) o.ore += e.n; }); if (C.m1.wing) { if (!o.noor) o.noor = JSON.stringify(noor.order); C.laserNow.forEach(l => { if (l.from === red.id) o.cutH++; if (l.from === pim.id) o.cutP++; }); } }
  o.line = !!C.m1.wing; o.kept = pim.order === ord; o.haleOrd = C.clickord.hale && C.clickord.hale.kind; return o; }`);
for (const q of ['go', 'with']) {
  const r = J(`__mine('${q}')`); console.log(`Q ${q === 'go' ? 1 : 2}, then Mine to Hale and to Pim by a right click on a rock`);
  check('both orders are taken', r.hale && r.pim && r.given === 'mine', JSON.stringify(r));
  check('the line was said after them, and both are still mining forty seconds on', r.line && r.kept && r.haleOrd === 'mine', JSON.stringify(r));
  check('both cut rock after the line (5 s or more each), rocks break and their ore comes aboard', r.cutH > 300 && r.cutP > 300 && r.broke >= 2 && r.ore >= 40, JSON.stringify(r));
  check('Noor, who had no order of his, obeys the line: the left flank', /"kind":"point"/.test(r.noor || ''), r.noor);
}
done();
