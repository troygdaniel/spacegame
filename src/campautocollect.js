// ---------- Campaign: idle fighters pick up wreck ore by themselves (card space-game-fighters-auto-collect-ore; Troy, 5 Dec 2026: "make the collecting of the ore that remains from the ships automatic for fighters to do.. when im not flying them.. so long as they arent under fire") ----------
// A fighter on its own (guard, the default: no attack, escort, come-here or fetch order) that is NOT under fire flies to ore a destroyed ship left, takes it (the same ore total as when Troy collects it: campPickups), and goes back to its slot.
//   Not under fire = no hostile within CAMP.autoCollect.threat of it, and its hull has not fallen in the last CAMP.autoCollect.calm seconds (a shot that landed). Fire starting on the trip ends it: the next tick it is a guard again (campWingAI fights or holds its slot).
//   The trip is limited: the ore must be within CAMP.autoCollect.range px of the fighter AND of what it guards (the cruiser), so no one wanders far from her or the fight. 0 turns it off (the N panel's row Auto-collect range).
//   The fighter Troy flies is never taken over (Hale on auto after his click attack is nobody's: he goes, and the first flight key ends it); a full ore bay sends no one; ore a hostile sits near (CAMP.ore.danger or the threat range) is left alone; each wreck is claimed by one fighter at a time.
//   campAutoCollectWatch(C, u)                   once a tick from campWingAI: remember when this fighter's hull fell
//   campAutoCollect(C, u, aliens, anchor)        the wreck to fly to, or null (pure: no Phaser). tests/autocollect.mjs.
function campAutoCollectWatch(C, u) {
  if (u.acHp != null && u.hp < u.acHp - 1e-9) u.acHurt = C.t;
  u.acHp = u.hp;
}
function campAutoCollect(C, u, aliens, anchor) {
  const K = CAMP.autoCollect;
  if (!K || !(K.range > 0) || !u || u.hp <= 0 || (C.cockpit && C.cockpit.id === u.id && !(typeof campClickOrdAuto === 'function' && campClickOrdAuto(C, u)))) return null; // (Hale on auto after a click attack, src/campclickord.js: nobody has his stick)
  if (u.acHurt != null && C.t - u.acHurt < K.calm * 1000) return null; // it was hit a moment ago
  if (C.ore >= CAMP.ore.cap) return null; // the bay is full: nothing to fetch for
  const near = (a, p, r) => Math.hypot(a.x - p.x, a.y - p.y) < r;
  if (aliens.some(a => near(a, u, K.threat))) return null; // an enemy is close: fight or hold, no errands
  const safe = Math.max(K.threat, CAMP.ore.danger), a0 = anchor || C.carrier;
  const mine = p => p.acBy === u.id || p.acBy == null || !C.by[p.acBy] || C.by[p.acBy].hp <= 0 || C.t - (p.acAt || 0) > 1500; // not held by a living fighter that is on its way
  let best = null, bd = 1e12;
  for (const p of C.pickups) {
    if (p.kind !== 'wreck' || !mine(p) || !near(p, u, K.range) || !near(p, a0, K.range) || aliens.some(a => near(a, p, safe))) continue;
    const d = Math.hypot(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p; }
  }
  if (best) { best.acBy = u.id; best.acAt = C.t; }
  return best;
}
