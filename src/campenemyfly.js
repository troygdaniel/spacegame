// ---------- ENEMY FLIGHT, TOUGHNESS AND COUNT (night card space-game-enemies-fly-like-me; Troy, 6 Dec 2026: "the enemies.. i think they should fly like me.. where thrusters move them forward. making the enemies easier to kill is fun.. so long as there are more enemies") ----------
// Three N panel rows (all lab only; a preview lane's page has them ON, main and the node tests and the bots have them as before):
//   Enemy flight   CAMP.enemyFly.on  0/1: the hostile FIGHTERS (CAMP.alien.foeKinds: raider, drone, skiff, cutter) fly as the player's fighter does: the engine pushes along the nose (they turn to where they mean to go), they carry their speed (the endless
//                  drift), brake by turning round and burning (the flip and burn), and slide sideways only on small jets (CAMP.enemyFly.side of the accel, the player's A and D). The AI still hunts, breaks, flips and jinks.
//   Enemy toughness  CAMP.alien.toughness (the row of the 5 Dec card): the lane's page takes 0.75 (it is 1.25 on main)
//   Enemy count      CAMP.alien.count: the hostile fighters of a wave, times this, rounded, the wave's own count the least, CAMP.alien.countCap more at the most
//   campEnemyFlies(u)         true for a hostile fighter while the row is on
//   campEnemyCount(kind, n)   how many of `kind` a wave of n brings
const campLanePage = () => typeof location === 'object' && !!location && /[?&]preview=1(?:&|$)/.test(String(location.search || ''));
CAMP.enemyFly = { on: campLanePage() ? 1 : 0, side: 0.12, snap: 1.2 }; // side: the share of the accel the small sideways jets have (the dogfight table's 0.35 is a sliding ship); snap: the turn rate times when it turns hard for a break or a flip (the table's 1.7)
CAMP.alien.count = campLanePage() ? 1.5 : 1; // 1.5 keeps the plain bot's wins as on main (88/88/100 percent on 1.1 to 1.3, 8 seeds; at 2 the 1.1 win falls to 63 percent): the row goes to 4
CAMP.alien.countCap = 6;                                                   // at most this many more of one kind in a wave than it has on main (frame rate, and the first levels' fairness)
if (campLanePage()) CAMP.alien.toughness = 0.75;
const campEnemyFlies = u => !!(u && u.team === 'alien' && +CAMP.enemyFly.on >= 1 && CAMP.alien.foeKinds.indexOf(u.kind) >= 0);
function campEnemyCount(kind, n) {
  if (!(n > 0) || CAMP.alien.foeKinds.indexOf(kind) < 0) return n;
  const k = Math.max(0.5, +CAMP.alien.count || 1);
  return Math.max(n, Math.min(n + (+CAMP.alien.countCap || 0), Math.round(n * k)));
}
