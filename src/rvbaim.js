// ---------- REVIEW B5: THE GUN AIMS FORWARD (Troy said yes, 26 Dec 2026). THE ONE SIM CHANGE OF THE BATCH ----------
// His gun aimed by itself over CAMP.cockpit.turretArc degrees (315: 157.5 each side of the nose), so a shot could leave the ship backwards at a hostile behind him.
// Now the gun aims by itself only inside a forward cone, CAMP.rvb.aimCone degrees each side of the nose (70). Outside it the shot flies straight ahead and gets no help, as a shot outside the old arc did.
// The hostile he picked is still tracked and marked wherever it is: only the shot changes. The cone never widens what the arc (or the older aim cone) allowed.
// Pure. Switch: CAMP.flags.aimcone under the master CAMP.flags.rvb (src/rvb.js); off, the answer is the cone it was given. src/campcockpitaim.js asks once a tick.
//   rvbAimCone(cone)     the half angle (rad) inside which the gun aims by itself now, given the one the table has
function rvbAimCone(cone) {
  if (!(cone > 0) || typeof rvbOn !== 'function' || !rvbOn('aimcone')) return cone;
  const deg = typeof CAMP === 'object' && CAMP && CAMP.rvb ? +CAMP.rvb.aimCone : 0; if (!(deg > 0)) return cone;
  return Math.min(cone, deg * Math.PI / 180);
}
