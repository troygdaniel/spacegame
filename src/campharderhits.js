// ---------- THE PIRATES' SHOTS HURT MORE: on the fighter he flies, on the wing's fighters and on the cruiser (Troy, 22 Dec 2026; the numbers are CAMP.harderhits) ----------
// Troy, after a night with the harder fight (src/camphardfight.js) and the pirates as his equals (src/camptoughpirates.js): "the fights are still too easy .. have the enemies do more damage".
//   WHOSE SHOTS  a pirate fighter's (CAMP.harderhits.kinds: skiff, cutter, brute; a bullet marked fac 'pirate': src/camppirates.js campPirateAI and the duel's, src/campduel.js).
//   ON WHOM      the fighter HE flies takes `hale` times the shot, on top of CAMP.toughpirates.dmg and CAMP.hardfight.dmg; a fighter of the wing that flies itself `wing` times; the cruiser `cruiser` times
//                (her shield first, as ever). One number each, so each can be moved alone.
//   NOT          the transport, the President's ship, the haulers, the miners, the escorts and the patrols take a pirate's shot as before (the ship he guards is not made easier to lose behind his back);
//                the torpedo boats, the pirate leader and the aliens shoot as before. How often a pirate shoots is not changed here. No random number is drawn: the battle stays seeded.
// Switch: CAMP.flags.harderhits (ON), the address ?harderhits=0: every hit exactly as it was. Pure: no Phaser. tests/harderhits.mjs.
//   campHarderOn()               the switch (the flag, and no ?harderhits=0)
//   campHarderDmg(C, b, u)       the times a bullet b does to the ship u it has hit (asked by campBullets; 1 for any other shot and any other ship)
function campHarderAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]harderhits=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campHarderOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.harderhits === true && typeof CAMP.harderhits === 'object' && !!CAMP.harderhits && !campHarderAddrOff();
function campHarderDmg(C, b, u) {
  if (!b || b.fac !== 'pirate' || !u || !campHarderOn()) return 1;
  const K = CAMP.harderhits, s = C && C.by ? C.by[b.from] : null, pos = v => (+v > 0 ? +v : 1);
  if (s && (K.kinds || []).indexOf(s.kind) < 0) return 1;   // (the shooter may be dead by now: only the pirate fighters mark their shots)
  if (u.kind === 'carrier') return pos(K.cruiser);
  if (u.team !== 'earth' || u.kind !== 'fighter') return 1;
  return C && C.cockpit && u.id === C.cockpit.id ? pos(K.hale) : pos(K.wing);
}
