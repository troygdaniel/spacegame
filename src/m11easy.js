// ---------- MISSION 1.1, EASY KILLS (Troy, 26 Dec 2026, flying it: "mission 1.1 .. the enemies are too hard to kill.. make it easier") ----------
// WHY: the fight feel (src/camponefight.js, campOneFightHits) gives an enemy fighter 12 of his hits times its hull against a raider's, and the sparks (src/campsparks.js, spweak) halve that. So in 1.1 a skiff
// took 5 hits from the side (2 up the tail, 13 head-on), but a CUTTER 11 (4, 28) and a BRUTE 27 (9, 68): the later fight of the first mission was the hard one, most of all against a ship that had turned to face him.
// WHAT, while the switch is on (CAMP.flags.m11easy, on; the address ?m11easy=0 is the mission as it was, to the letter), IN THE STORY'S MISSION 1.1 ONLY, while he flies a fighter with the fight feel on:
//   EVERY ENEMY FIGHTER (campOneFightFighter: a skiff, a cutter, a brute, the three of the duel, a second one that came with the sparks, a bomber) dies to M11EASY.rear of his gun hits up its tail,
//   M11EASY.side from the side and M11EASY.nose head-on, whatever its hull. A big ship (a torpedo boat, a gunship) is as it was.
//   NO LEADER AND NO ACE are made (src/campsix.js campSixSeen): it is the first mission. (A bomber may still come; its hull is the easy one, its gun its own.)
// NOT TOUCHED: the enemies' own guns and flying, his gun, the wingmen's hits, the volley, the cruiser's guns, every other mission, the one-fight test page. Pure: no Phaser.
//   m11easyOn()        the switch                      m11easyIs(C)       this battle is the story's Mission 1.1 with the switch on
//   m11easyHit(C, u)   null, or the shares of u's hull one of his hits takes: { side, rear, nose }
const M11EASY = { side: 4, rear: 2, nose: 8 };   // his hits to kill an enemy fighter of Mission 1.1: from the side, up its tail, head-on
function m11easyOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m11easy === true;
  try { if (on && typeof location === 'object' && location && /[?&]m11easy=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const m11easyIs = C => !!(C && C.m1 && !C.m1.m2 && !C.m1.m3 && !C.m1.m4 && !C.m1.m5 && C.onefight && C.onefight.game) && m11easyOn();
function m11easyHit(C, u) {
  if (!m11easyIs(C) || !u || !campOneFightFighter(u)) return null;
  const K = M11EASY, h = u.maxHp || u.hp; return { side: h / K.side, rear: h / K.rear, nose: h / K.nose };
}
