// ---------- THE PIRATES PRESS THE FIGHTER HE FLIES: near him and away from the cruiser's guns, somebody is always coming at him (Troy, 22 Dec 2026; the numbers are CAMP.press) ----------
// Troy, from a play session: "they arent engaging me sometimes, but just waiting".
// THE CAUSES, measured (tools/pressure-stat.mjs, the mission bots on the page's configuration, seeds 1 to 8: with his fighter outside her guns' reach and a pirate fighter within 650 px, nobody had shot at
// him in the last 2.5 s for 27 to 40 percent of Mission 1's such seconds and 35 to 94 percent of Mission 2's, 17 to 24 s at the worst). What the near pirates were doing then, biggest first:
//   1 A GROUP THAT WAITS ITS TURN (src/m1groups.js, src/m2groups.js, the back of the mercenaries' wedge): it comes only when the group before is down, or he flies within 300 or 420 px of it or hits it.
//     From 301 to 650 px it turned its nose on him (src/camprestless.js) and did nothing more. By far the most of it.
//   2 THE DUEL'S OTHERS (src/campduel.js): one fights him at a time; while that one flies out after its pass, or breaks, the others circle 700 px out and do not shoot.
//   3 THE EDGE OF HER REACH (src/campwary.js): a pirate that waits at the edge fights a fighter of his that is outside her reach only within 600 px.
//   4 THE TRANSPORT'S (src/camppirates.js campPirateBait): a pirate of a wave that goes for a named ship shoots at him only within 500 px.
// THE RULE: all of it only while the fighter HE flies is OUTSIDE the cruiser's danger zone (the zone of src/campwary.js: her turrets' reach and its margin; inside it everything is as it was, and the pirates
// still weigh her guns) and no cease-fire or film of the story is on:
//   THE PASS     a ship of a waiting group with him within `wake` px comes at him and shoots, with the pirates' own flying; at most `most` of the waiting ships do at once (the nearest that asked first).
//                It keeps at him while he is within `keep` px of it and it is within `leash` px of its place, then goes back to its place and its slow loop. THE GROUP STILL WAITS ITS TURN: its cue, its
//                wake at 300 or 420 px and his hit that brings all of it are not changed, and the cruiser's guns and the wing still leave the waiting ships alone.
//   THE DUEL     `duel` of them fight him at a time, not one: the lead, and the nearest of the others; the rest circle as before.
//   THE EDGE     a pirate that waits at the edge of her reach comes out to him within `bite` px (the rule's own 600 for the wing's fighters).
//   THE BAIT     a pirate that goes for a named ship turns on him within `bait` px (500 as before inside her reach).
// It draws no number of the battle's own (C.rng is not asked): what a pirate does when it comes is campPirateAI and campDuelAI, unchanged.
// Switch: CAMP.flags.press (ON), the address ?press=0: every pirate waits and picks as before, ship for ship. Pure: no Phaser. tests/press.mjs.
//   campPressOn()                    the switch (the flag, and no ?press=0)
//   campPressHale(C)                 the fighter he flies when the rule holds for it now (alive, flying, outside her zone, no cease-fire, no film), or null
//   campPressPass(C, u, x, y, dt)    asked by a waiting ship's hold (its place is x, y) before it flies its loop: true when the ship flew a pass at him this tick
//   campPressPassing(C)              the waiting ships that are on a pass now
//   campPressDuel(C, u, F, lead)     asked by campDuelAI for a ship that is not the lead: does it fight him too
//   campPressBite(C, u)              asked by campWaryPick when no fighter of his is within the edge's own bite: him, when he is within `bite` px, or null
//   campPressBait(C, R)              asked by campPirateBait: the px within which a pirate turns on him (R as it was, or `bait`)
function campPressAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]press=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campPressOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.press === true && typeof CAMP.press === 'object' && !!CAMP.press && !campPressAddrOff();
function campPressHale(C) {
  if (!campPressOn() || !C || !C.cockpit || !C.by || C.ceasefire || C.result || (C.m1cine && C.m1cine.on)) return null;
  const F = C.by[C.cockpit.id]; if (!F || !(F.hp > 0) || F.docked || F.kind !== 'fighter') return null;
  const c = C.carrier; if (c && c.hp > 0 && campDist(F, c) <= campReach(C) + (CAMP.wary ? +CAMP.wary.margin || 0 : 0)) return null;   // under her guns: nothing of this
  return F;
}
const campPressIs = (C, u) => !!u && !!u.pressing && u.hp > 0 && C.t - (u.pressAt || 0) < 250;   // on a pass NOW (a ship whose wait ended in the middle of a pass keeps the mark: the clock says it is old)
const campPressPassing = C => C.ships.filter(s => campPressIs(C, s));
function campPressPass(C, u, x, y, dt) {
  const F = campPressHale(C), K = CAMP.press;
  if (!F || u.boat || u.rival || u.unmanned || u.farContact || u.untargetable || u.faction !== 'pirate' || (K.kinds || []).indexOf(u.kind) < 0) { u.pressing = false; return false; }
  const d = campDist(u, F), home = Math.hypot(u.x - x, u.y - y);
  const was = campPressIs(C, u);
  if (!(d < (was ? K.keep : K.wake)) || !(home < K.leash) || (!was && campPressPassing(C).length >= K.most)) { u.pressing = false; return false; }
  u.pressing = true; u.pressAt = C.t; u.pressTgt = F.id;   // (campPirateTarget gives him back for this one call: the pirates' own flying and guns)
  campPirateAI(C, u, dt); if (!campAceFlew(C, u)) campFoeNose(u, dt);
  u.pressTgt = '';
  if (u.running) u.pressing = false;   // (hurt, it ran: it is out of the wait for good, as any pirate that runs)
  return true;
}
function campPressDuel(C, u, F, lead) {
  const K = CAMP.press; if (!(K && K.duel > 1) || !lead || lead === u || campPressHale(C) !== F) return false;
  const L = C.ships.filter(s => s.duel && s.hp > 0 && s !== lead).sort((a, b) => campDist(a, F) - campDist(b, F) || (a.id < b.id ? -1 : 1));
  return L.indexOf(u) >= 0 && L.indexOf(u) < K.duel - 1;
}
function campPressBite(C, u) { const F = campPressHale(C); return F && campDist(u, F) < (+CAMP.press.bite || 0) ? F : null; }
function campPressBait(C, R) { return campPressHale(C) ? Math.max(R, +CAMP.press.bait || 0) : R; }
