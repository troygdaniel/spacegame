// ---------- MISSION 1: THE TORPEDO BOATS OF THE NEST MOVE WHEN HE COMES FOR THEM (Troy, 19 Dec 2026, night change 1). PRIVATE: PLAY LANE ONLY, like the nest (src/m1deploy.js) ----------
// Troy: "i like that they stay away from the cruisers range .. however, they dont move when i approach.. easy kills.. let them move".
// KEPT: a boat of the nest holds off in the rocks, out of the reach of the cruiser's turrets, nose on the transport, and lobs its torpedoes from there.
// NEW: when a fighter of his (the one he flies, or a pilot he sent) is within `see` px of a boat, the boat MOVES: away from the fighter and across its nose, changing the side it slides to every `jink` s,
// faster than it cruises (`fast` times its speed: still slower than a fighter, so it can be run down, but not shot where it sits). It stays within `leash` px of its place in the nest, so the fight for the
// boats stays in the rocks, and at an edge of that it turns along it and keeps going. The cruiser too: a boat keeps `cruiser` px from her (her turrets reach 500), so sending her at the nest drives the boats
// off their place but does not let her guns have them for nothing.
// A boat that is dodging has its nose on its own way, not on the transport: IT FIRES NOTHING WHILE IT DODGES (the rule of src/m1deploy.js: the nose within 0.3 rad of her). Pressing the boats protects the
// transport even before one is dead. While its tube arms (u.arming, the warning of night change 18) it holds still, as every boat does. Left alone again, it goes back to its place.
// The flying only: no boat has more hull, and no number of the torpedo changes. Deterministic: no random number is drawn (the jink's side is read from the clock and the boat's id).
// Only in the battle the game's page makes (a pace mode: C.fightOn), as the teeth of src/m1deploy.js: the bots and the suites at pace 1 are as they were.
// Switch: CAMP.flags.m1boats (ON; set here, so the sim's table is not touched), ?m1boats=0 in the address. Off: the boats sit still, as before.
//   m1boatsOn(C)                      is it on for this battle
//   m1boatsFly(C, u, h, f, face, dt)  from m1deployHold, in place of its "keep the place": true when it flew the boat (h: the boat's hold, its place; f: the transport; face: the way to her)
//   m1boatsThreat(C, u)               what the boat runs from now: { x, y, d } (a fighter of his within `see`, else the cruiser within `cruiser`), or null
const M1BOATS = { see: 520, calm: 620, leash: 430, fast: 1.7, accel: 2.2, jink: 1.3, side: 0.85, cruiser: 640, rest: 1.2 };   // px a fighter is seen at; px it must be past before the boat goes back (so it does not flutter); px from its place it may go; its speed and its thrust while it dodges, against its own; s between two changes of side; how much of its way is across the fighter's nose (the rest is away from it); px it keeps from the cruiser; s after the last threat before it goes back
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1boats === undefined) CAMP.flags.m1boats = true;
function m1boatsAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1boats=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1boatsOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1boats === true && !m1boatsAddrOff() && typeof m1deployOn === 'function' && m1deployOn(C);
function m1boatsThreat(C, u) {
  const K = M1BOATS, far = u.m1dodge ? K.calm : K.see; let best = null;
  C.ships.forEach(s => { if (s.team !== 'earth' || s.kind !== 'fighter' || !(s.hp > 0) || s.docked) return; const d = campDist(s, u); if (d < far && (!best || d < best.d)) best = { x: s.x, y: s.y, d }; });
  const c = C.carrier; if (!best && c && c.hp > 0) { const d = campDist(c, u); if (d < K.cruiser) best = { x: c.x, y: c.y, d, cruiser: true }; }
  return best;
}
function m1boatsFly(C, u, h, f, face, dt) {
  if (!m1boatsOn(C)) return false;
  const K = M1BOATS;
  const calm = () => { if (u.m1dodge) { u.m1dodge = false; if (u.m1v0) { u.vmax = u.m1v0; u.accel = u.m1a0; } } };   // (its own speed and thrust again)
  if (u.arming > C.t) { calm(); campSeek(u, u.x, u.y, dt, face); return true; }   // its tube is arming: it holds still (a boat's own rule), a plain target for as long as the warning lasts
  const th = m1boatsThreat(C, u);
  if (!th) {
    if (u.m1dodge && (C.t - (u.m1dodgeAt || 0)) / 1000 < K.rest) { campSeek(u, u.x, u.y, dt, face); return true; }   // (a breath where it is, then home)
    calm();
    return false;   // left alone: its place in the nest, nose on the transport (src/m1deploy.js flies it)
  }
  if (!u.m1dodge) { u.m1dodge = true; if (!u.m1v0) { u.m1v0 = u.vmax; u.m1a0 = u.accel; } u.vmax = u.m1v0 * K.fast; u.accel = u.m1a0 * K.accel; }
  u.m1dodgeAt = C.t; if (h.next != null && h.next < C.t + 500) h.next = C.t + 500;   // (it fires nothing while it dodges: its next torpedo waits half a second past the last of the dodging)
  // away from the threat and across its nose; the side changes every `jink` s (a different beat for each boat)
  const ax = u.x - th.x, ay = u.y - th.y, ad = Math.hypot(ax, ay) || 1, n = (String(u.id).split('').reduce((s, ch) => s + ch.charCodeAt(0), 0)) % 7, sg = Math.floor(C.t / 1000 / K.jink + n * 0.37) % 2 ? 1 : -1;
  let dx = ax / ad * (1 - K.side) + -ay / ad * K.side * sg, dy = ay / ad * (1 - K.side) + ax / ad * K.side * sg;
  // the leash: near the edge of its ground the way out is taken from its heading, so it runs along the edge and not out of the rocks
  const ox = u.x - h.x, oy = u.y - h.y, od = Math.hypot(ox, oy);
  if (od > K.leash * 0.75) { const out = (dx * ox + dy * oy) / (od || 1); if (out > 0) { const k = Math.min(1, (od - K.leash * 0.75) / (K.leash * 0.25)) * out; dx -= ox / od * k; dy -= oy / od * k; } }
  if (od > K.leash) { const out = (dx * ox + dy * oy) / od; if (out > 0) { dx -= ox / od * out; dy -= oy / od * out; } dx -= ox / od * 1.2; dy -= oy / od * 1.2; }   // (past it: nothing of its way points out, and it is pulled in)
  { const c = C.carrier, cd = c && c.hp > 0 ? campDist(c, u) : 1e9; if (cd < K.cruiser && !th.cruiser) { const k = 2 * (1 - cd / K.cruiser) + 0.3; dx += (u.x - c.x) / (cd || 1) * k; dy += (u.y - c.y) / (cd || 1) * k; } }   // (dodging a fighter, it still keeps off the cruiser)
  const dd = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy / dd, dx / dd);
  campMove(u, ang, ang, dt);
  return true;
}
