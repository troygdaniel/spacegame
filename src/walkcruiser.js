// ---------- The launch and the landing are the CRUISER'S (card space-game-cruiser-from-intro; Troy, 7 Dec 2026: "the intro screen still shows the space station; it should be the cruiser, there and going forward") ----------
// The launch through the slot (src/walkslot.js, walkslotpaint.js, walklaunchtime.js, walklaunchdraw.js) and the landing (src/walkland.js, walklanding.js) were the CRUISER lifting out of, and coming home into, a STATION's bay, the orbital station's own
// model round it. The game now starts with Troy flying Hale just out of the cruiser's bay (src/campcockpit.js campCockpitStartPilot), so the picture is Hale's: the ship in the bay is HALE'S FIGHTER, and the big body it leaves (and returns to) is the
// CRUISER'S OWN HULL, the same Sloop the flight and the title draw. The bay, the pad, the slot, the lane's lights, the clamps and the camera are the launch's, unchanged: the picture's unit is still "the ship's length", now the fighter's (1 L), as it is
// drawn at the flight's start zoom, so the camera's last frame is still the flight's first. The big cruiser (CRUISER.big lengths of the fighter, a made-up size, as the station's was) comes down to her true size as the camera lifts, about the bay's mouth,
// and goes where the flight puts her: the same join the station made (src/walkslot.js wslCruiserFaces). A mid-mission undock at an outpost (the 'dockout' form) is a REAL station of the mission and keeps its own picture.
// Pictures only: no number of the game is changed. Behind CAMP.flags.cruiserlaunch (ON; the N row 'Launch from the cruiser'; off puts the station's picture back) and only while the battle starts as Hale (the flight's own switch).
// Pure, no Phaser, no page: tests/walkcruiser.mjs runs it in Node.
//   walkCruiserOn(form)              the switch: the flag is on, the flight starts as Hale, the designs are there, and the form is a home one (long, short, landing; never dockout)
//   walkCruiserHull(z)               the fighter's drawn length over the cruiser's at the camera zoom z (the sheets' own ratio, src/walklaunchdraw.js): one picture unit in cruiser lengths (0.54 at the flight's start zoom)
//   walkCruiserRest()                the px from the cruiser's middle, along her nose, where a launched fighter that is taken stops (it leaves the mouth at the launch speed and settles: src/campcockpit.js, CAMP.cockpit.settleKeep)
//   walkCruiserBody(geo)             what the hull painter takes: { S, big, psi, mx, my } (src/walkslot.js wslCruiserFaces)
//   walkCruiserGeo(z)                the picture's numbers in L (the fighter's lengths) from where Hale's fighter rests: { hf, S (the cruiser's length), centre, mouth, unitPx (world px a unit is), restPx, mouthPx, lenPx }
const WALKCRUISER = {
  big: 11,                 // the cruiser's length, in fighter lengths, while the camera is in the bay and just outside (a made-up size: the bay is 10 L long, as the station's was; the true size is about 1.8)
  launchSpeed: 140,        // px a second a fighter leaves the mouth at (src/campaign.js campLaunch: the same number; tests/walkcruiser.mjs holds the two together)
  settleBelow: 2,          // px a second under which the launch settle stops the ship (src/campcockpit.js)
  stationReach: 16,        // L: a station picture of the flight further than this from Hale's rest is not part of the launch's sky
  bow: { from: 0.16, to: 0.5, k: 0.35 }, // her profile from the side: full height up to 0.16 of her length forward of her middle, sloping to 0.35 of it at the bow
  zs: 2.2,                 // how much taller than the top-down game she is stood up for her flank (the hull's heights are low in a game seen from above)
  bay: { x: -0.1, w: 0.1, z0: 0.012, h: 0.0186 }, // her SIDE BAY on her starboard flank (card space-game-cruiser-from-intro; Troy: "side bay for now"): where along her length, its width along the wall, its floor and its height (before the stand-up; the height is the slot's, 0.45 L of a fighter at the big size)
  psi: -Math.PI / 2        // the turn she has while the ship is in her bay: her nose to -y, her starboard flank facing the way it goes out; she comes round to the flight's heading as the camera lifts
};
const walkCruiserOn = form => form !== 'dockout' && typeof campFlag === 'function' && campFlag('cruiserlaunch') && campFlag('starthale') && (typeof campCockpitOn !== 'function' || campCockpitOn()) && typeof L3D === 'object' && !!L3D.designs && !!L3D.designs.fighter && !!L3D.designs.carrier;
function walkCruiserHull(z) {
  const S = typeof CAMP === 'object' && CAMP.size ? CAMP.size : null, a = S && S.fighter ? S.fighter.len : 50, b = S && S.carrier ? S.carrier.len : 92;
  const ka = typeof look3dLeastK === 'function' ? look3dLeastK('fighter', z) : 1, kb = typeof look3dLeastK === 'function' ? look3dLeastK('carrier', z) : 1;
  return b > 0 && kb > 0 ? (a / b) * (ka / kb) : 0.54;
}
function walkCruiserMouthPx() { // the bay's mouth in px from the cruiser's middle (the deck's third berth, as the sim launches from it)
  const len = typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier ? CAMP.size.carrier.len : 92, D = typeof L3D === 'object' && L3D.designs && L3D.designs.carrier && L3D.designs.carrier.deck;
  return D && D.spots && D.spots[2] ? D.spots[2][0] * len : (typeof CAMP === 'object' && CAMP.bay && CAMP.bay.mouth ? CAMP.bay.mouth[0] : 10);
}
function walkCruiserRest() { // the mouth, and the way a fighter leaves it: at the launch speed, kept one part in settleKeep a second while it settles, until it is under settleBelow (closed form of the sim's own decay)
  const K = typeof CAMP === 'object' && CAMP.cockpit && CAMP.cockpit.settleKeep > 0 && CAMP.cockpit.settleKeep < 1 ? CAMP.cockpit.settleKeep : 0.02, v0 = WALKCRUISER.launchSpeed, lk = -Math.log(K);
  const T = Math.log(v0 / WALKCRUISER.settleBelow) / lk;                          // when it is slow enough to be stopped
  return walkCruiserMouthPx() + v0 * (1 - Math.exp(-lk * T)) / lk;
}
function walkCruiserGeo(z) {
  const len = typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier ? CAMP.size.carrier.len : 92, hf = walkCruiserHull(z), unitPx = len * hf, rest = walkCruiserRest(), mouth = walkCruiserMouthPx();
  return { hf, S: 1 / hf, unitPx, restPx: rest, mouthPx: mouth, lenPx: len, centre: -rest / unitPx, mouth: (mouth - rest) / unitPx };
}
function walkCruiserBody(g) { // what the painter's wslCruiserFaces takes (src/walkslot.js): her size, where her side bay is from where Hale's fighter rests at the join, and the turn she has in the bay
  const b = typeof wslCruiserBay === 'function' ? wslCruiserBay() : { x: WALKCRUISER.bay.x, y: 0.15 };
  return { S: g.S, big: WALKCRUISER.big, psi: WALKCRUISER.psi, mx: (b.x * g.lenPx - g.restPx) / g.unitPx, my: b.y * g.lenPx / g.unitPx };
}
