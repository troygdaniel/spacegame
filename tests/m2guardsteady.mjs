// smoke: Hale's ship holds still on the autopilot, beside a ship that stands and beside one that cruises (the President's ship, the cruiser under way: the same shiver in mission 1.3's rings): his nose does not swing left and right from tick to tick and no side jet puffs; he still turns to a new heading (Troy, 16 Dec 2026, playing: "hale's ship shivers, not sure why")
// Run: node tests/m2guardsteady.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { g, check, J, done } = m2Lane();
g.run(`window.__still = function (how, seed, beat, wait, sail) {
  const C = __m2(seed); __t(C, 180); m2storyJump(C, beat); __t(C, 60 * wait); const u = campCockpitFlown(C), P = C.by['freighter-p1'], o = { top: campFleetQTurnTop(C, u) };
  if (how === 'x') { C.fsel = P.id; C.tgt = ''; o.ok = campFleetQHaleTo(C, 'target'); } else if (how === 'near') o.ok = campFleetQHaleTo(C, 'cruiser'); else o.ok = campFleetQDo(C, how, 'key').ok;
  if (sail) { const R = campNavRows(C); campNavFly(C, R.find(r => /Ceres/.test(r.name || r.id || '')), false); __t(C, 120); }
  __t(C, 60 * 14); const at = [u, P, C.carrier].map(s => [s.x, s.y]); let prev = u.rot, last = 0, rate = 0; o.flips = 0; o.jet = 0; o.deg = 0; o.home = C.fq.home;
  for (let i = 0; i < 60 * 6; i++) { __t(C, 1); const d = campWrap(u.rot - prev), s = Math.abs(d) > 0.001 ? Math.sign(d) : 0; if (s && last && s !== last) o.flips++; if (s) last = s; rate = campTurnJetsRate(prev, u.rot, 1000 / 60, rate); if (campTurnJetsStrength(rate) > 0) o.jet++; o.deg = Math.max(o.deg, Math.abs(d) * 57.3); prev = u.rot; }
  o.flips = +(o.flips / 6).toFixed(1); o.deg = +o.deg.toFixed(2); [o.hale, o.pres, o.cruiser] = [u, P, C.carrier].map((s, i) => Math.round(Math.hypot(s.x - at[i][0], s.y - at[i][1]) / 6)); /* px a second over the six */ const a = u.rot; u.rot = campWrap(a + 1.2); __t(C, 180); o.back = +Math.abs(campWrap(u.rot - a)).toFixed(3); return o; }`);
for (const [how, name, beat, wait, moves] of [['go', 'Q 1, beside the cruiser, standing', 'm2safe', 2], ['x', 'X, beside the President\'s ship, standing', 'm2safe', 2], ['defend', 'Q 3, beside the cruiser, standing', 'm2safe', 2],
  ['near', 'C, beside the cruiser as she flies a course to Ceres', 'm2safe', 2, 'cruiser'], ['go', 'Q 1, in his place as she flies it', 'm2safe', 2, 'cruiser']]) {
  const r = J(`__still('${how}', 3, '${beat}', ${wait}, ${!!moves})`); console.log(`${name}: ${JSON.stringify(r)}`);
  if (how === 'defend') check('home and still, he is handed back to the stick, as order 3 says (the shiver kept it from him)', r.ok && r.home === '' && r.top > 4, JSON.stringify(r));
  else check('the autopilot has him, in his new ship (4.9 rad/s)', r.ok && r.home !== '' && r.top > 4, JSON.stringify(r));
  check(moves ? 'the ship he guards is under way, and he with her' : 'the ship he guards stands still', moves ? r[moves] > 30 && r.hale > 30 : r.hale < 10, JSON.stringify(r));
  check('his nose does not change its way more than twice a second, nor jump a degree in a tick, and no side jet burns', r.flips <= 2 && r.deg < 1 && r.jet < 18, JSON.stringify(r));
  if (how !== 'defend') check('knocked 69 degrees off, he is back on his heading in three seconds', r.back < 0.15, JSON.stringify(r));
}
done();
