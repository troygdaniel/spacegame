// ---------- THE TWO FIGHTS OF MISSION 1.1 LAST A BIT LONGER (Troy, 12 Dec 2026 evening, after playing 1.1: "the fights are too quick in mission 1. the miner one.. keep.. the other 2.. make them a bit longer"). PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Mission 1.1 has three fights: the MINER's pirates (Pim's errand: two skiffs; kept exactly as it is, nothing here reads or writes it), the AMBUSH in the rocks (four skiffs and two torpedo boats) and the MERCENARIES after the hail (nine).
// The last two were over too fast. Each is made longer by the gentlest means, a wave that comes in TWO PARTS, so the fight has a second act and no ship is any harder to kill: no ship has more hull and none hits harder.
//   the ambush:       the row's own six come as before; when `left` of them is left, M1LONG.ambush.ships (three skiffs, the weakest kind) come out of the dark `ahead` px up the road in front of the transport. They are ships of the
//                     ambush's wave, so the hail and Pim's report wait for them as they wait for the first six
//   the mercenaries:  the same nine, no more. When the hail ends only the FRONT of the wedge charges (the leader and the four behind him: `front`); the back four hold where they stood in the hail, out of reach (as all nine were while
//                     they talked), and charge as a second wedge when the front is down to `left`. Fewer are on the transport at once, for longer.
//                     The torpedo only Blake can stop (the cost, src/m1acts.js) came 55 s into the fight (M1ACTS.costAt) whatever was left; now it waits for the back four: it comes `lull` s after the last mercenary is down, and
//                     `costAt` s into the fight at the latest (never before the old 55 s)
// Only where the FLEET ORDERS are on (src/campfleetq.js: the lab and the lane pages, which is where the story is played), as src/m1room.js: the story run bare (tests/m1timing.mjs, tests/m1acts.mjs) is as it was.
// The switch: CAMP.flags.m1longfights (on), and the address ?m1longfights=0. Off: both fights are today's, to the number.
//   m1longOn(C)          the switch              m1longStep(C)        each tick of the story (from m1storyStep): the second groups              m1longCost(C, sec)   is the cost due (asked by m1actsStep in place of its own clock)
const M1LONG = {
  ambush: { ships: { skiff: 3 }, left: 1, ahead: 2300, spread: 220 },   // the second part: three skiffs (the weakest kind), when one ship of the six is left, from this far up the road
  mercs: { front: 5, left: 4, ships: {}, spread: 200, costAt: 80, lull: 4 }   // the first five of the nine charge; the back four when four of the five are left (one is down); ships: any more that come with the back (none); the cost: `lull` s after the last is down, `costAt` s into the fight at the latest
};
function m1longOn(C) {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m1longfights === true;
  try { if (on && typeof location === 'object' && location && /[?&]m1longfights=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on && typeof campFleetQOn === 'function' && campFleetQOn(C);
}
function m1longSpawn(C, ships, at, spread, each) { // the second group: its ships about a point, noses to the transport
  const f = C.by['freighter-t1'], out = [];
  Object.keys(ships).forEach(kind => { for (let k = 0; k < ships[kind]; k++) { const u = campSpawn(C, kind, at.x + campBetween(C, -spread, spread), at.y + campBetween(C, -spread, spread)); if (!u) continue; u.rot = f ? Math.atan2(f.y - u.y, f.x - u.x) : 0; u.m1long = true; each(u); out.push(u); } });
  return out;
}
function m1longStep(C) {
  const M = C && C.m1; if (!M || M.m2 || M.m3 || C.result || !m1longOn(C)) return;
  const L = M.long || (M.long = { amb0: 0, amb: null, split: null, front0: 0, merc: null, clearAt: null }), f = C.by['freighter-t1']; if (!f || f.hp <= 0) return;
  // the ambush: its second part, when the first is nearly down
  if (L.amb == null && !(typeof m1deployOn === 'function' && m1deployOn(C)) && M.hail === 'wait' && M.amb >= 0 && C.waves[M.amb] && C.waves[M.amb].started) {
    const K = M1LONG.ambush, alive = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb).length; L.amb0 = Math.max(L.amb0, alive);
    if (L.amb0 > K.left && alive <= K.left) {   // (a game put on past the ambush has none of its ships: nothing comes)
      const at = (typeof campAhead === 'function' && campAhead(C, { ahead: K.ahead })) || { x: f.x, y: f.y }, w = C.L.waves[M.amb] || {};
      L.amb = C.t; m1longSpawn(C, K.ships, at, K.spread, u => { u.goal = w.goal || 'convoy:t1'; u.wave = M.amb; if (u.faction === 'pirate' || u.boat) u.prey = w.prey || 'any'; });
      C.events.push({ type: 'wave', i: M.amb, x: at.x, y: at.y });   // (the picture glows the edge they come from; no rule reads it)
    }
  }
  // the mercenaries: the charge is the front of the wedge only; the back holds where it was, out of reach, and charges when the front has lost a ship (not once the cost has begun)
  if ((M.hail !== 'charge' && M.hail !== 'fight') || M.act) return;
  if (typeof m11wavesStep === 'function' && m11wavesStep(C, L)) return;   /* THE MERCENARIES COME IN WAVES (src/m11waves.js, the switch m11waves): the waves of its table, one after the other, in place of the three groups below */
  if (typeof m1groupsMercs === 'function' && m1groupsMercs(C, L)) return;   // (src/m1groups.js: eighteen, in three groups, in place of the two parts below)
  const K0 = M1LONG.mercs, K = typeof m1deployFront === 'function' ? Object.assign({}, K0, { front: m1deployFront(C, K0.front) }) : K0, fl = (M.fleet || []).map(id => C.by[id]).filter(u => u && u.hp > 0);   // (src/m1deploy.js: the runner got away, so all nine charge at once; and its group from astern stands for the second part of the ambush above)
  if (!L.split) {   // (the tick after the scene let them go, m1storyRelease: the back is put back in its place)
    L.split = { front: fl.slice(0, K.front).map(u => u.id), back: fl.slice(K.front).map(u => u.id) }; L.front0 = L.split.front.length;
    fl.slice(K.front).forEach((u, k) => { if (u.m1hold && u.m1hold.v0) u.vmax = u.m1hold.v0; u.m1hold = { kind: 'merc', slot: K.front + k }; u.farContact = true; u.untargetable = true; u.vx = 0; u.vy = 0; });
  }
  const front = L.split.front.map(id => C.by[id]).filter(u => u && u.hp > 0).length;
  if (L.merc == null && front <= Math.min(K.left, L.front0 - 1)) {
    const back = L.split.back.map(id => C.by[id]).filter(u => u && u.hp > 0), p = typeof m1storyMerc === 'function' ? m1storyMerc(C, 0) : null, tough = M1STORY.night.tough;
    L.merc = C.t; back.forEach(u => { u.m1hold = null; u.farContact = false; u.untargetable = false; });
    if (p) m1longSpawn(C, K.ships, p, K.spread, u => { u.hp = u.maxHp = (u.maxHp || u.hp) * tough; u.goal = M1STORY.hail.goal; if (u.faction === 'pirate' || u.boat) u.prey = 'any'; M.fleet.push(u.id); back.push(u); });
    m1storyFormSet(C, back, M1STORY.night.mercBreak, 'freighter-t1');   // they charge her as a second wedge
    if (back.length) C.events.push({ type: 'wave', i: -1, x: back[0].x, y: back[0].y });   // (the picture glows the edge they come from; no rule reads it)
  }
  if (C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact)) L.clearAt = null; else if (L.clearAt == null) L.clearAt = C.t;   // since when no hostile is alive
}
function m1longCost(C, sec) { // is the cost (the torpedo only Blake can stop) due: by the old clock with the switch off; with it on, after the second group, `lull` s after the last hostile is down, `costAt` s into the fight at the latest
  const M = C.m1, old = sec >= M.fightAt + M1ACTS.costAt; if (!old || M.m2 || M.m3 || !m1longOn(C)) return old;   // (Mission 2 has no cost of its own to wait)
  const L = M.long, K = M1LONG.mercs; if (sec >= M.fightAt + K.costAt) return true;
  return !!L && L.merc != null && L.clearAt != null && (C.t - L.clearAt) / 1000 >= K.lull;
}
