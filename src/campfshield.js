// ---------- FIGHTER SHIELDS (card space-game-thrust-builds-speed-bar; Troy, 7 Dec 2026: "yes to fighter shields: small, absorbs first, recharges after a few seconds unhit; his 3 fighters only; lab only") ----------
// The wing's fighters (the earth fighters of the squadron: u.squad) carry a small shield in the lab and on a lab or preview page (campEffortOn: src/campeffort.js). A hit takes the shield first; with no hit for CAMP.fshield.delay seconds
// it fills again at CAMP.fshield.rate a second. The fighter's hull is as before. Pure rule: campFShieldOn(C, u), campFShieldHurt(C, u, dmg) -> the damage left, campFShieldStep(C, dt), campFShieldFrac(u).
const campFShieldOn = (C, u) => !!(u && u.team === 'earth' && u.kind === 'fighter' && u.squad != null && typeof campEffortOn === 'function' && campEffortOn(C) && typeof CAMP === 'object' && CAMP.fshield && +CAMP.fshield.max > 0);
function campFShieldHurt(C, u, dmg) {
  if (!(dmg > 0) || !campFShieldOn(C, u)) return dmg;
  if (u.fsh === undefined) u.fsh = +CAMP.fshield.max;
  const take = Math.min(u.fsh, dmg); u.fsh -= take; u.fshHitAt = C.t; return dmg - take;
}
function campFShieldStep(C, dt) {
  if (!C || !C.ships || typeof campEffortOn !== 'function' || !campEffortOn(C)) return;
  const K = CAMP.fshield; if (!K || !(+K.max > 0)) return;
  C.ships.forEach(u => { if (u.hp > 0 && u.fsh !== undefined && u.fsh < K.max && campFShieldOn(C, u) && C.t - (u.fshHitAt === undefined ? -1e9 : u.fshHitAt) >= K.delay * 1000) u.fsh = Math.min(K.max, u.fsh + K.rate * dt); });
}
const campFShieldFrac = u => !(u && typeof CAMP === 'object' && CAMP.fshield && +CAMP.fshield.max > 0) ? 0 : Math.max(0, Math.min(1, (u.fsh === undefined ? +CAMP.fshield.max : u.fsh) / CAMP.fshield.max));
