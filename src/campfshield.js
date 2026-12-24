// ---------- FIGHTER SHIELDS (card space-game-thrust-builds-speed-bar; Troy, 7 Dec 2026: "yes to fighter shields: small, absorbs first, recharges after a few seconds unhit; his 3 fighters only; lab only") ----------
// The wing's fighters (the earth fighters of the squadron: u.squad) carry a small shield in the lab and on a lab or preview page (campEffortOn: src/campeffort.js). A hit takes the shield first; with no hit for CAMP.fshield.delay seconds
// it fills again at CAMP.fshield.rate a second. The fighter's hull is as before. Pure rule: campFShieldOn(C, u), campFShieldHurt(C, u, dmg) -> the damage left, campFShieldStep(C, dt), campFShieldFrac(u).
// THE SHIELD COMES BACK MORE SLOWLY (Troy, 22 Dec 2026: "slow it to wait 5 seconds, fill in 6"). A SIM NUMBER, not a look. In flight the shield waited CAMP.fshield.delay (4 s) after the last hit and filled at
// CAMP.fshield.rate (5 a second: empty to full in 3 s). With this on it waits CAMP.slowshield.delay (5 s) and fills from empty in CAMP.slowshield.fill (6 s: 2.5 a second at 15 points). ONE NUMBER FOR THE
// WHOLE WING: the fighter he flies and the pilots' fighters share this one rule (they always did), so it is slower for Noor and Pim as well. The same wait is used beside the cruiser in Mission 1
// (src/m1deploy.js: the flown fighter's shield waits "its own delay" there). NOT changed: the shield's size; the top-up on the flight deck (src/campdock0.js campDock0DeckBenefit: 5 times the table's rate,
// no wait: a stop on the deck is still a quick top-up). While it is on, the tuning panel's row for the delay (CAMP.fshield.delay) moves the number the switch-off game uses, not this one.
// Switch: CAMP.flags.slowshield (ON; set here), ?slowshield=0 in the address: 4 s and 5 a second, as before. tests/slowshield.mjs.
//   campFShieldSlowOn()     the switch        campFShieldDelay()   s without a hit before it fills        campFShieldRate()   points a second it fills at
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.slowshield === undefined) CAMP.flags.slowshield = true;
if (typeof CAMP === 'object' && CAMP && CAMP.slowshield === undefined) CAMP.slowshield = { delay: 5, fill: 6 };   // s without a hit before the shield fills; s it takes from empty to full
function campFShieldSlowAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]slowshield=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campFShieldSlowOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.slowshield === true && typeof CAMP.slowshield === 'object' && !!CAMP.slowshield && +CAMP.slowshield.fill > 0 && !campFShieldSlowAddrOff();
const campFShieldDelay = () => (campFShieldSlowOn() ? +CAMP.slowshield.delay : +CAMP.fshield.delay);
// THE FIGHTER HE FLIES HAS A BIGGER SHIELD (Troy, 23 Dec 2026, playing: "the sheild goes down to 0 way to fast"). A SIM NUMBER, not a look. A skiff's hit is 6.5, so 15 points were gone in 2 to 3 hits. His hull was
// already CAMP.cockpit.hpK times the pilot's; now his shield is CAMP.fshield.flownK (3) times the table's size: 45 points. The pilots' (Noor, Pim) stay at the table's 15. The wait is the same for all. His shield
// fills at flownK times the pilots' rate, so empty to full takes him the same seconds as a pilot (slow switch on: CAMP.slowshield.fill; off: max / rate). At the take and the give the shield he has is scaled by the
// same number (src/campcockpit.js: a full 15 becomes a full 45, 45 goes back as 15), as the hull is. NOT changed: the points a second the flight deck and the cruiser give (src/campdock0.js, src/m1deploy.js).
//   campFShieldFlown(C, u)  is u the fighter he flies (no C: the ship's own mark)    campFShieldK(C, u)  1, or flownK for his    campFShieldMax(C, u)  the size of u's shield    campFShieldSwap(C, u, give)  the take / the give
const campFShieldFlown = (C, u) => !!u && (C ? !!C.cockpit && C.cockpit.id === u.id : u.cockpit === true);
const campFShieldK = (C, u) => (campFShieldFlown(C, u) && typeof CAMP === 'object' && CAMP.fshield && +CAMP.fshield.flownK > 0 ? +CAMP.fshield.flownK : 1);
const campFShieldMax = (C, u) => +CAMP.fshield.max * campFShieldK(C, u);
function campFShieldSwap(C, u, give) { if (!u || u.fsh === undefined) return; const k = campFShieldK(C, u); u.fsh = give ? u.fsh / k : u.fsh * k; }   // called with the stick his (C.cockpit set): after it is taken, before it is given back. No shield yet (undefined) is a full one, of whoever flies it
const campFShieldRate = (C, u) => (campFShieldSlowOn() ? +CAMP.fshield.max / +CAMP.slowshield.fill : +CAMP.fshield.rate) * (u ? campFShieldK(C, u) : 1);
const campFShieldOn = (C, u) => !!(u && u.team === 'earth' && u.kind === 'fighter' && u.squad != null && typeof campEffortOn === 'function' && campEffortOn(C) && typeof CAMP === 'object' && CAMP.fshield && +CAMP.fshield.max > 0);
function campFShieldHurt(C, u, dmg) {
  if (!(dmg > 0) || !campFShieldOn(C, u)) return dmg;
  if (u.fsh === undefined) u.fsh = campFShieldMax(C, u);
  const take = Math.min(u.fsh, dmg); u.fsh -= take; u.fshHitAt = C.t; return dmg - take;
}
function campFShieldStep(C, dt) {
  if (!C || !C.ships || typeof campEffortOn !== 'function' || !campEffortOn(C)) return;
  const K = CAMP.fshield; if (!K || !(+K.max > 0)) return;
  C.ships.forEach(u => { if (!(u.hp > 0) || u.fsh === undefined || !campFShieldOn(C, u)) return; const mx = campFShieldMax(C, u);
    if (u.fsh > mx) u.fsh = mx;   // (never more than its size: a pilot's is the table's, whatever it was carried in with)
    else if (u.fsh < mx && C.t - (u.fshHitAt === undefined ? -1e9 : u.fshHitAt) >= campFShieldDelay() * 1000) u.fsh = Math.min(mx, u.fsh + campFShieldRate(C, u) * dt); });
}
const campFShieldFrac = (u, C) => !(u && typeof CAMP === 'object' && CAMP.fshield && +CAMP.fshield.max > 0) ? 0 : u.fsh === undefined ? 1 : Math.max(0, Math.min(1, u.fsh / campFShieldMax(C, u)));   // (C is optional: without it the ship's own mark says whether he flies it)
