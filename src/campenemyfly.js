// ---------- ENEMY FLIGHT, TOUGHNESS AND COUNT (night card space-game-enemies-fly-like-me; Troy, 6 Dec 2026: "the enemies.. i think they should fly like me.. where thrusters move them forward. making the enemies easier to kill is fun.. so long as there are more enemies") ----------
// Three N panel rows (all lab only; a preview lane's page has them ON, main and the node tests and the bots have them as before):
//   Pirate flight   CAMP.enemyFly.on  0/1 (Troy, 6 Dec 2026, scope change: the PIRATES fly with the player's physics, the aliens keep their own flying): the pirate fighters (CAMP.pirate.kinds in CAMP.alien.foeKinds: the skiff and the cutter) fly as the
//                   player's fighter does: the engine pushes along the nose (they turn to where they mean to go), they carry their speed (the endless drift), brake by turning round and burning (the flip and burn), and slide sideways only on small
//                   jets (CAMP.enemyFly.side of the accel, the player's A and D). The AI still hunts, breaks, flips and jinks.
//   Alien toughness CAMP.alien.toughness (the row of the 5 Dec card; the raider and the drone): the lane's page takes 0.75 (1.25 on main). Pirate toughness CAMP.alien.pirateToughness: 0 is the same as the alien row (main, the bots); the lane keeps the pirates at 1.25.
//   Alien count     CAMP.alien.count: the aliens' fighters of a wave, times this, rounded, the wave's own count the least, CAMP.alien.countCap more at the most. Pirate count CAMP.alien.pirateCount stays 1.
//   campEnemyFlies(u)         true for a pirate fighter while the row is on
//   campFoeToughness(kind)    the hull multiplier of a hostile fighter kind (alien or pirate)
//   campEnemyCount(kind, n)   how many of `kind` a wave of n brings
const campIsPirateKind = kind => !!(typeof CAMP === 'object' && CAMP.pirate && CAMP.pirate.kinds && CAMP.pirate.kinds[kind]);
const campLanePage = () => typeof location === 'object' && !!location && /[?&](?:preview|lab)=1(?:&|$)/.test(String(location.search || ''));
CAMP.enemyFly = { on: campLanePage() ? 1 : 0, side: 0.12, snap: 1.2 }; // side: the share of the accel the small sideways jets have (the dogfight table's 0.35 is a sliding ship); snap: the turn rate times when it turns hard for a break or a flip (the table's 1.7)
CAMP.alien.count = campLanePage() ? 2 : 1;      // the aliens' fighters: double in the lane
CAMP.alien.pirateCount = 1; CAMP.alien.pirateToughness = campLanePage() ? 1.25 : 0; // the pirates' fighters: as on main (the lane keeps them at 1.25 while the aliens go to 0.75; 0: the same as the alien row)
CAMP.alien.countCap = 6;                                                   // at most this many more of one kind in a wave than it has on main (frame rate, and the first levels' fairness)
if (campLanePage()) CAMP.alien.toughness = 0.75;
const campEnemyFlies = u => !!(u && u.team === 'alien' && +CAMP.enemyFly.on >= 1 && CAMP.alien.foeKinds.indexOf(u.kind) >= 0 && campIsPirateKind(u.kind));
const campFoeToughness = kind => campIsPirateKind(kind) && +CAMP.alien.pirateToughness > 0 ? +CAMP.alien.pirateToughness : CAMP.alien.toughness;
function campEnemyCount(kind, n) {
  if (!(n > 0) || CAMP.alien.foeKinds.indexOf(kind) < 0) return n;
  const k = Math.max(0.5, (campIsPirateKind(kind) ? +CAMP.alien.pirateCount : +CAMP.alien.count) || 1);
  return Math.max(n, Math.min(n + (+CAMP.alien.countCap || 0), Math.round(n * k)));
}
