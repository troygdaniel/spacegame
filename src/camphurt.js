// ---------- Getting hurt matters: a hurt fighter's gun fails, and there are only so many spare fighters (Troy, 20 Dec 2026, playing Mission 1: the fight was "an endless hold the space bar game") ----------
// His words: "if im injured .. i need to be back near the cruiser to repair.. otherwise.. my guns may not work.. show smoke coming from me.. so its obvious", "only one.. for now.. guns", and
// "there is real chance of getting podded. and there is a counter before a new ship is ready.. and maybe .. lives? ... make it something safe for now.. but possible"; out of fighters: "fight from cruiser.. good idea."
// ONLY THE FIGHTER HE FLIES (C.cockpit): the wing's pilots, the cruiser and every hostile are exactly as they were.
//   THE GUN     under CAMP.hurt.low (60 percent) of his hull the gap between two shots is CAMP.hurt.slowK times as long (1.5: a third fewer shots); under CAMP.hurt.bad (30 percent) the gun also cuts out in
//               bursts: CAMP.hurt.burst[0] ms firing, then burst[1] ms dead, by the battle clock C.t (no random number: the same every run). The hull mends only at the cruiser (src/campcockpitmend.js: within
//               CAMP.mend.range of her; docked: whole), so a hurt pilot flies home. Switch: CAMP.flags.hurtguns (ON), ?hurtguns=0 in the address: the gun never fails.
//   THE SPARES  CAMP.cockpit.spares (3) fighters a mission: every pod (src/campcockpit.js campCockpitEject) uses one and a new fighter is out CAMP.repair.pod s later, as before. Shot down with none left, no
//               fighter comes back for him: C.grounded, C takes no stick (campCockpitTake refuses), and he flies the cruiser by hand for the rest of the mission (with the fleet orders on too:
//               src/campfleetq.js). The mission is NOT lost by it. A new battle (a retry, the next mission) starts with all of them. The Flight Lab has no limit. Switch: CAMP.flags.spares (ON), ?spares=0.
// Pure: no Phaser. The smoke is src/campjuicehurt.js, the words on the screen src/camphurthud.js. tests/hurtguns.mjs.
//   campHurtOn()              is the hurt gun on (the flag, and no ?hurtguns=0)
//   campHurtStage(C, u)       0 whole enough or not his, 1 under `low`, 2 under `bad` (u: a ship; only the fighter he flies is ever over 0)
//   campHurtGunK(C, u)        times the gap between two shots of u's gun now (1: as ever)
//   campHurtGunDead(C, u)     true while u's gun is in the dead part of a burst
//   campSparesOn(C)           are the spares counted in this battle
//   campSparesLeft(C)         how many spare fighters are left (-1: not counted)
//   campSparesUse(C)          a pod takes one: true when a fighter will come back (one was left, or they are not counted), false when none was
//   campGrounded(C)           no fighter is left for him: he flies the cruiser
function campHurtAddrOff(name) { try { return typeof location !== 'undefined' && !!location && new RegExp('[?&]' + name + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || '')); } catch (e) { return false; } }
const campHurtOn = () => typeof campFlag === 'function' && campFlag('hurtguns') && typeof CAMP.hurt === 'object' && !!CAMP.hurt && !campHurtAddrOff('hurtguns');
function campHurtStage(C, u) {
  const S = C && C.cockpit; if (!S || !u || S.id !== u.id || !(u.hp > 0) || !(u.maxHp > 0) || !campHurtOn()) return 0;
  const K = CAMP.hurt, f = u.hp / u.maxHp; // (S.id, not u.cockpit: while a click order flies him the wing's own flying has the ship for that call, src/campclickord.js, and it is still his)
  return f < K.bad ? 2 : f < K.low ? 1 : 0;
}
const campHurtGunK = (C, u) => (campHurtStage(C, u) > 0 ? Math.max(1, +CAMP.hurt.slowK || 1) : 1);
function campHurtGunDead(C, u) {
  if (campHurtStage(C, u) < 2) return false;
  const B = CAMP.hurt.burst || [], on = Math.max(0, +B[0] || 0), off = Math.max(0, +B[1] || 0); if (!(off > 0)) return false;
  const t = ((C.t % (on + off)) + (on + off)) % (on + off);
  return t >= on;
}
const campSparesOn = C => !!C && !C.lab && typeof campFlag === 'function' && campFlag('spares') && Number.isFinite(+CAMP.cockpit.spares) && +CAMP.cockpit.spares >= 0 && !campHurtAddrOff('spares');
const campSparesLeft = C => (campSparesOn(C) ? (C.spares == null ? Math.floor(+CAMP.cockpit.spares) : Math.max(0, C.spares | 0)) : -1);
function campSparesUse(C) {
  const n = campSparesLeft(C); if (n < 0) return true;
  if (n < 1) { C.spares = 0; return false; }
  C.spares = n - 1; return true;
}
const campGrounded = C => !!C && C.grounded === true;
