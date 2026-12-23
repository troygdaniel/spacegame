// ---------- WINNING TAKES THE PLAYER: the pirate fighters take more killing, and the cruiser and the wing fight well only while he fights (Troy, 21 Dec 2026; the numbers are CAMP.hardfight) ----------
// Troy, after the pirates were made his equals (src/camptoughpirates.js): "still easy to win". Measured: a player who pressed nothing won Mission 1 and Mission 2 on every seed; the cruiser's guns and the
// pilots did the killing, and nothing he did or did not do changed the end.
//   TOUGHER      a pirate fighter (CAMP.hardfight.kinds: skiff, cutter, brute) takes `hull` times the hits to kill, whoever shoots it: every hit on it is worth 1 / hull (campHardHurt, asked by campHurt).
//                Its hull number is not changed, so its bar, the duel's "seconds of his gun" and every pinned hull read as before; it empties more slowly.
//   HIS FIGHT    he is IN THE FIGHT while a shot of the fighter HE FLIES has hit a pirate fighter in the last `withMs` (C.hardAt). A hit on a pirate fighter from any ship of his side that he does not fly
//                (the cruiser's guns, the wing's pilots, the bodyguards, a patrol) is then worth `with` of the above, and `alone` of it while he is not: the escort fights well beside him and poorly
//                without him. Shot down, docked, mending or just watching, he is out of it `withMs` after his last hit, and the pirates reach what he guards.
//   NOT A PRACTICE DRONE  a drone of Flight School's First Flight (a unit with u.school in a battle with C.school: src/campschool.js) is no part of this: a hit on it is worth what it was (campHardNot).
//   NOT          the torpedo boats, the pirate leader, the runner, the aliens: as they were. What a pirate's shot does to anyone is not changed here (that is CAMP.toughpirates). No ship is added, no hit is hidden
//                on the ship he guards, and his repair and his spare fighters are as they were.
// Switch: CAMP.flags.hardfight (ON), the address ?hardfight=0: every hit exactly as it was. No random number is drawn: the battle stays seeded. Pure: no Phaser. tests/hardfight.mjs.
//   HARDER ON HIM  `dmg` times the damage of a pirate fighter's shot on the fighter he flies, on top of CAMP.toughpirates.dmg (campHardDmg, asked by campBullets). It is 1: at 1.5 the good player lost more than half.
// HOW HARD (21 Dec 2026; tools/m1deploy-bot.mjs `all page duel tough hard`, tools/m2bot.mjs `all tough hard`; the three players of those files: pressing nothing / flies and shoots, orders nobody / the good player):
//   Mission 1   before (seeds 1 to 8): 8, 8, 8 of 8      now (seeds 1 to 16): 1, 13, 14 of 16   (the first eight: 0, 6, 8)
//   Mission 2   before (seeds 1 to 8): 8, 6, 8 of 8      now (seeds 1 to 16): 1, 8, 13 of 16    (the first eight: 0, 3, 7)
//   WITH THE RESTLESS PIRATES ON TOO (CAMP.flags.restless, landed the same night) and `with` raised from 1.5 to 2 for them, seeds 1 to 8, bots with `restless` added: Mission 1 0, 4, 7 of 8; Mission 2 0, 7, 7 of 8.
//   Pressing nothing, the transport (Mission 1) or the President's ship (Mission 2) is shot to nothing by the pirates the escort no longer kills in time.
//   campHardOn()                    the switch (the flag, and no ?hardfight=0)
//   campHardWith(C)                 is he in the fight now
//   campHardK(C, u, byId)           the share of a hit that a hit on u from the ship byId is worth (1: as ever)
//   campHardHurt(C, u, dmg, byId)   dmg times that; a hit of his on a pirate fighter also puts him in the fight
//   campHardDmg(C, b, u)            the times a pirate fighter's shot b does to the ship u it has hit (1 for any ship but the fighter he flies)
function campHardAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hardfight=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campHardOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.hardfight === true && typeof CAMP.hardfight === 'object' && !!CAMP.hardfight && !campHardAddrOff();
const campHardKind = kind => (CAMP.hardfight.kinds || []).indexOf(kind) >= 0;
const campHardHis = (C, s) => !!s && !!C && !!C.cockpit && s.id === C.cockpit.id;
// is he in the fight: a shot of the fighter he flies has hit a pirate fighter in the last `withMs`
const campHardWith = C => !!C && C.hardAt != null && C.t - C.hardAt <= (+CAMP.hardfight.withMs || 0);
const campHardNot = (C, u) => !!u && !!u.school && !!C && !!C.school;   // a practice drone of First Flight (src/campschool.js): every hit on it is whole, whoever fires it
function campHardK(C, u, byId) {
  if (!u || u.faction !== 'pirate' || !campHardOn() || !campHardKind(u.kind) || campHardNot(C, u)) return 1;
  const T = CAMP.hardfight, pos = v => (+v > 0 ? +v : 1), s = byId && C && C.by ? C.by[byId] : null;
  let k = 1 / pos(T.hull);
  if (s && s.team !== 'alien' && !campHardHis(C, s)) k *= campHardWith(C) ? pos(T.with) : pos(T.alone);
  return k;
}
function campHardHurt(C, u, dmg, byId) {
  if (!u || u.faction !== 'pirate' || !campHardOn() || !campHardKind(u.kind) || campHardNot(C, u)) return dmg;
  if (campHardHis(C, byId && C && C.by ? C.by[byId] : null)) C.hardAt = C.t;   // (his hit: he is in the fight, and the cruiser and the wing fight it with him)
  return dmg * campHardK(C, u, byId);
}
// a pirate fighter's shot b that has hit the fighter he flies: `dmg` times as much, on top of src/camptoughpirates.js (asked by campBullets)
function campHardDmg(C, b, u) {
  if (!b || b.fac !== 'pirate' || !u || u.kind !== 'fighter' || !campHardHis(C, u) || !campHardOn()) return 1;
  const s = C.by ? C.by[b.from] : null; if (s && !campHardKind(s.kind)) return 1;   // (the shooter may be dead by now: only the pirate fighters mark their shots)
  return +CAMP.hardfight.dmg > 0 ? +CAMP.hardfight.dmg : 1;
}
