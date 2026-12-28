// ---------- REVIEW B5: THE GUN AIMS FORWARD (Troy said yes, 26 Dec 2026). THE ONE SIM CHANGE OF THE BATCH ----------
// His gun aimed by itself over CAMP.cockpit.turretArc degrees (315: 157.5 each side of the nose), so a shot could leave the ship backwards at a hostile behind him.
// Now the gun aims by itself only inside a forward cone, CAMP.rvb.aimCone degrees each side of the nose (70). Outside it the shot flies straight ahead and gets no help, as a shot outside the old arc did.
// The gun also LOOKS for a hostile only inside the cone, so it shoots at the one in front of his nose and not at a nearer one beside him (the first try kept the old look-out: the bots' shots at a hostile
// dead ahead then flew unhelped whenever the game had picked one at his side). A hostile he PICKED himself is still tracked and marked wherever it is, and shot at only inside the cone.
// The cone never widens what the arc (or the older aim cone) allowed.
// Pure. Switch: CAMP.flags.aimcone under the master CAMP.flags.rvb (src/rvb.js); off, the answer is the cone it was given. src/campcockpitaim.js asks once a tick.
//   rvbAimCone(cone)     the half angle (rad) inside which the gun aims by itself now, given the one the table has
function rvbAimCone(cone) {
  if (!(cone > 0) || typeof rvbOn !== 'function' || !rvbOn('aimcone')) return cone;
  const deg = typeof CAMP === 'object' && CAMP && CAMP.rvb ? +CAMP.rvb.aimCone : 0; if (!(deg > 0)) return cone;
  return Math.min(cone, deg * Math.PI / 180);
}
