// ---------- CERES IS FAR FROM EARTH (Troy, 14 Dec 2026, playing the story's first missions: "the distance between ceres and earth.. not far enough away physically. can we fix that?") ----------
// WHY IT LOOKED CLOSE. Level 1 puts all of Sol round Ceres (src/campsol.js, the level's `world` line). The planets sit at their real places for 1 January 2000, but an asteroid's place on its ring is invented
// (docs/SOL.md), and Ceres was put 30 degrees round from Earth: almost the nearest the two rings come (11,600 px). So Earth to Ceres was 16,600 px, while Earth to Mars, a nearer ring, was 31,100 px, because Mars is
// 105 degrees round from Earth. On the map Ceres sat nearer to Earth than Mars did.
// THE FIX, one switch. Ceres sits 120 degrees further back on its own ring (CERESFAR.shift; every other body where it was, the rings as they were): Earth to Ceres is 33,800 px (2.04 times), further than Mars, with
// Mars on the other side of the Sun from Ceres. The whole of Sol is turned round Ceres (CERESFAR.turn) so that the road from the Lunar Base to Ceres runs the way it ran on the screen: it is the same road, 2.05 times as long.
// WHAT THE LONGER ROAD COSTS.
//   the story's 1.1 (CAMP.flags.m1story)   nothing is changed: its fights come by the clock and by cues, not by the road, the transport flies as she flew, and the slip drive flies the rest of the road. The slip's top
//                                          speed is raised by the same 2.05 (ceresfarK, read by src/m1acts.js m1actTransitPlan), so the run is about as long in seconds as it was
//   the classic 1.1 (?m1story=0)           its beats come by the share of the road flown, so they are as they were but 2.05 times as far apart: the road is about 10 minutes, was 5 (the par and the time bonus are longer by the
//                                          same). The transport is NOT quicker: at 1.25 and 1.5 times her speed the plain bot lost her on 3 and 6 of 8 seeds (1 of 8 as shipped, 0 of 8 this way). The points that are offsets
//                                          from Luna (the miner, where his pirates come from) are as far along the road by share, and as far to the side of it in px
//   1.3, the haulers home                  by the share of the road too: the haulers fly 1.25 times as fast (62 to 78 px/s) and the par is longer by the rest (1.64 times): the plain bot's win is 459 s, was 292, all 8 seeds
//                                          won both ways with two haulers home (at 1.5 times, one)
// SWITCH  CAMP.flags.ceresfar (on); the address ?ceresfar=0 is every place and every number as it was. The places are made once, when the page loads (as src/campsol.js makes them): the address is read then.
//   ceresfarOn()            the address, then the table's switch
//   ceresfarSet(on)         puts the level's places and world the far way, or back exactly as they were (the same objects); the foot of this file calls it once; tests/nodegame.mjs calls it with false
//   ceresfarK()             how many times as long the road from Luna to Ceres is now: 1 while the switch is off
//   ceresfarRow(level, i, row)   from campMissionRow (src/campaign.js): the mission's row for the longer road (a copy; the table's own rows are never changed), or the row itself
const CERESFAR = {
  addr: 'ceresfar',
  level: 1, fit: 'ceres', from: 'luna',    // the level, the place its world is fitted to, and the place the road starts at (the switch does nothing to a level that is not this one: a test's fixture, a pack that is missing)
  shift: -120,                             // degrees: Ceres on its own ring, from where the Sol pack has it (the pack's Ceres is 30 degrees ahead of Earth; this is 90 behind)
  turn: 186.54,                            // degrees: all of Sol turned round Ceres, so that the road from Luna to Ceres points the way it pointed (58.4 degrees on the screen)
  rows: {                                  // the missions whose road it is, by id; speed: a convoy's speed on the longer road, times (1 without it)
    escort: { story: 'm1story', stretch: true },   // 1.1: not while the new story plays it (its fights come by the clock: the row is as it was); stretch: the points that are offsets from the place are as far along the road by share
    haulers: { speed: 1.25 }               // 1.3: Ceres to Earth
  },
  state: null                              // while it is on: { L, places, world, worldData, k }: the level as it was, to put back
};
function ceresfarOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]ceresfar=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(CERESFAR.addr);
}
const ceresfarK = () => (CERESFAR.state ? CERESFAR.state.k : 1);
function ceresfarSet(on) {
  const K = CERESFAR, S = K.state;
  if (S) { S.L.places = S.places; S.L.world = S.world; S.L.worldData = S.worldData; K.state = null; } // back: the very objects it had
  const L = typeof CAMP === 'object' && CAMP && CAMP.levels ? CAMP.levels[K.level] : null;
  if (!on || !L || !L.places || !L.world || !L.world.fit || L.world.fit.place !== K.fit || L.start !== K.from || !L.worldData || typeof campWorldBuild !== 'function') return false;
  const was = campPlaces(K.level), a = was[K.from], c = was[K.fit]; if (!a || !c) return false;                // (the level as it was, with its moon)
  const keep = { L, places: L.places, world: L.world, worldData: L.worldData, k: 1 }, own = {};
  Object.keys(was).forEach(id => { if (!was[id].world && !was[id].moon) own[id] = was[id]; });                // the level's own places (Ceres, Vesta, Pallas) stay where they are
  L.places = own; L.world = Object.assign({}, keep.world, { fit: Object.assign({}, keep.world.fit, { shift: K.shift }), turn: K.turn }); delete L.worldData;
  let made = null; try { made = campWorldBuild(L); } catch (e) { made = null; }
  const now = made ? campPlaces(K.level) : null, b = now && now[K.from];
  if (!made || !b) { L.places = keep.places; L.world = keep.world; L.worldData = keep.worldData; return false; }
  L.worldData = made; keep.k = Math.hypot(b.x - now[K.fit].x, b.y - now[K.fit].y) / Math.hypot(a.x - c.x, a.y - c.y); K.state = keep;
  return true;
}
function ceresfarRow(level, i, row) {
  const K = CERESFAR, S = K.state, r = row && K.rows[row.mid];
  if (!S || !r || String(level) !== String(K.level) || CAMP.levels[level] !== S.L) return row;
  if (r.story && typeof campFlag === 'function' && campFlag(r.story)) return row;
  const k = S.k, sp = r.speed || 1, t = k / sp, out = Object.assign({}, row);
  out.convoys = (row.convoys || []).map(c => (c.speed ? Object.assign({}, c, { speed: Math.round(c.speed * sp) }) : c));
  if (row.par) out.par = Math.round(row.par * t);
  if (row.bonus) out.bonus = row.bonus.map(q => (q.type === 'time' ? Object.assign({}, q, { secs: Math.round(q.secs * t) }) : q));
  const pl = campPlaces(level), p = r.stretch && row.place ? pl[row.place] : null, to = p && pl[K.fit], len = to ? Math.hypot(to.x - p.x, to.y - p.y) : 0;
  if (len > 0) { // (campMissionRow has made these points absolute) a point is as far ALONG the road by share as it was, and as far to the side of it in px as it was
    const ux = (to.x - p.x) / len, uy = (to.y - p.y) / len, st = q => { const al = (q[0] - p.x) * ux + (q[1] - p.y) * uy, add = al * (k - 1); return [Math.round(q[0] + ux * add), Math.round(q[1] + uy * add)]; };
    if (row.traffic) out.traffic = row.traffic.map(q => (q.at ? Object.assign({}, q, { at: st(q.at) }) : q));
    out.waves = (row.waves || []).map(w => (w.from ? Object.assign({}, w, { from: st(w.from) }) : w));
  }
  return out;
}
ceresfarSet(ceresfarOn());
