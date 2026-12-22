// ---------- THE PIRATES ARE HIS EQUALS: drawn as big as the fighter he flies, and harder on it (Troy, 21 Dec 2026; the numbers are CAMP.toughpirates) ----------
// Troy: "im finding it too easy to kill the pirates. 2 things.. make them bigger.. so it looks like im fighting an equal.. and make them do more damage to me faster".
//   BIGGER   the pirate fighters (CAMP.toughpirates.kinds: skiff, cutter, brute) are drawn so the first of them, the skiff, is `match` times as long as the fighter he flies (CAMP.size.fighter.len), and the
//            others keep their share over it. src/campsizes.js campSizeApply asks campToughSizeK and writes CAMP.size (and the flat look's SLOOK.K px), which is what every picture reads. The hit circle
//            takes `hitShare` of that growth and no more (a picture three times as long with the old circle would let his shots pass through the hull he sees).
//   HARDER   a pirate's shot (a bullet marked fac 'pirate': src/camppirates.js campPirateAI, src/campduel.js) that hits the fighter HE FLIES takes `dmg` times as much (campToughDmg, asked by campBullets),
//            and while the ship a pirate shoots at is the fighter he flies its next shot comes in `gap` times the wait (campToughGap). No random number is drawn for it: the battle stays seeded.
//   NOT      the cruiser, the wing's pilots, the haulers, the miners and the patrols take a pirate's shot as before, at the old rate. The torpedo boats, the pirate leader and the aliens are not touched.
// Switch: CAMP.flags.toughpirates (ON), the address ?toughpirates=0: the sizes, the circles, the damage and the waits exactly as they were. Pure: no Phaser. tests/toughpirates.mjs.
//   campToughOn()                 the switch (the flag, and no ?toughpirates=0)
//   campToughSizeK(S, kf, kn)     for campSizeApply: { kinds, len, hit }, the times the kinds' drawn length and hit circle take over their size with the enemies' share; null with the switch off
//   campToughDmg(C, b, u)         the times a bullet b does to the ship u it has hit (1 for any ship but the fighter he flies)
//   campToughGap(C, u, tgt)       the times the wait before the pirate u's next shot is, when it has just shot at tgt (1 for any target but the fighter he flies)
function campToughAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]toughpirates=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campToughOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.toughpirates === true && typeof CAMP.toughpirates === 'object' && !!CAMP.toughpirates && !campToughAddrOff();
const campToughKind = kind => (CAMP.toughpirates.kinds || []).indexOf(kind) >= 0;
// the fighter he flies, and no other ship
const campToughHis = (C, u) => !!C && !!C.cockpit && !!u && u.id === C.cockpit.id && u.kind === 'fighter';

// S: campSizeSnap()'s tables (the sizes of 2 Dec 2026); kf, kn: the fighter's and the enemies' shares over them now
function campToughSizeK(S, kf, kn) {
  if (!campToughOn()) return null;
  const T = CAMP.toughpirates, kinds = (T.kinds || []).filter(k => S.size[k]), ref = kinds.length ? S.size[kinds[0]] : null, me = S.size.fighter;
  if (!ref || !me || !(ref.len * kn > 0) || !(+T.match > 0)) return null;
  const len = +T.match * me.len * kf / (ref.len * kn);
  return { kinds, len, hit: 1 + (len - 1) * Math.max(0, Math.min(1, +T.hitShare || 0)) };
}

function campToughDmg(C, b, u) {
  if (!b || b.fac !== 'pirate' || !campToughHis(C, u) || !campToughOn()) return 1;
  const s = C.by ? C.by[b.from] : null; if (s && !campToughKind(s.kind)) return 1;   // (the shooter may be dead by now: the shot is still a pirate fighter's, only they mark it)
  return +CAMP.toughpirates.dmg > 0 ? +CAMP.toughpirates.dmg : 1;
}
function campToughGap(C, u, tgt) {
  if (!u || u.faction !== 'pirate' || !campToughKind(u.kind) || !campToughHis(C, tgt) || !campToughOn()) return 1;
  return +CAMP.toughpirates.gap > 0 ? +CAMP.toughpirates.gap : 1;
}
