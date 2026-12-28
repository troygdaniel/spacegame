// ---------- The flown fighter's AUTO-TARGET and its lead marker (card space-game-fly-fighter-aim-help; Troy, 26 Nov 2026 evening: "flying the small ship is fun, firing is tough") ----------
// While a fighter is flown (src/campcockpit.js, behind CAMP.flags.cockpit) its gun finds a hostile for itself: one within CAMP.cockpit.aimCone degrees (20) either side of the nose and in the guns' reach, the one the ] key
// picked if it is in the cone, else the one the guns already track while it stays in the cone, else the nearest. Each shot then leaves along the LEAD POINT to it: where shot and ship meet, from the fighter's own place and
// speed and the shot's own (the maths of the turrets' campLead, src/campaign.js, written again here because the turrets' read the cruiser's numbers). A shot the help sent does CAMP.cockpit.aimK of the damage (it hits
// more of its shots); a shot with no help (the cone 0, nothing in the cone) is the plain damageK, so the cone 0 is exactly the gun of before. Outside the cone the shot goes straight along the nose.
// The same rule serves the player's keys and the ace bot (tools/campaign-bot.mjs): the bot gets no help a human would not. The pilots' guns, the cruiser's turrets and the Long Haul's autotarget (src/autotarget.js) are not touched.
//   campCockpitAimReach(C)         px the guns look out to: the shot's flight (speed times its life) times CAMP.cockpit.aimReach
//   campCockpitLead(C, f, u)       { rot, t, x, y }: the angle to shoot a ship u from the fighter f so the shot and it meet, the time that takes (s), and where (world); where u is now if no shot gets there
//   campCockpitAimPick(C, f, cone, hold)   { u, d, off } or null: the hostile in the cone (radians) and in reach: the picked one, else `hold` (the id the guns had), else the nearest
//   campCockpitAim(C)              once a tick from campCockpitStep: sets C.cockpit.aim = { id, rot (the shot's angle), x, y (the lead point), off (the nose off the bearing), steer (the help sends the shot), on (the nose is on the lead point) } or null
//   campCockpitAimSync(scene)      the scene half: the thin mint ring at the lead point, lit while the nose is on it; called by campaignscene every frame
const campAimRad = d => Math.max(0, +d || 0) * Math.PI / 180;
const campAimLeadSize = () => { const v = typeof CAMP === 'object' && CAMP && CAMP.cockpit ? Number(CAMP.cockpit.leadSize) : NaN; return v > 0 ? v : 1; }; // the lead circle's size row: the drawn ring and the lit angle share it
const campAimWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const CAMP_COCKPIT_AIMDRAW = { show: false, r: 10, line: 1.5, dim: 0.6, depth: 9 }; // the ring's radius and line on the SCREEN (px), its alpha while the nose is off the lead point, the depth over the ships (4 and 5), the wing tag (6) and the target's square (8)

// the speed of a shot the help sends (card space-game-fighter-turret-aim; Troy, 4 Dec 2026): the cruiser turrets' (CAMP.carrier.pdSpeed) times CAMP.cockpit.aimSpeed, with the fighter's own shot upgrades (C.shot); `fly` is true only from the Campaign's own flown fighter (campCockpitStep): the Long Haul's bridge asks without it and keeps the plain shot's speed
const campCockpitAimSpeed = (C, fly) => { const K = CAMP.cockpit, k = +K.aimSpeed; return fly && k > 0 && +CAMP.cockpit.aimCone > 0 && CAMP.carrier && +CAMP.carrier.pdSpeed > 0 ? CAMP.carrier.pdSpeed * k * (C.shot || 1) : CAMP.fighter.bullet * (C.shot || 1); };
const campCockpitAimReach = (C, fly) => campCockpitAimSpeed(C, fly) * (CAMP_COCKPIT_LIFE / 1000) * (+CAMP.cockpit.aimReach || 0);

// where to point so the shot and a moving ship meet: in the frame of the shot, which keeps campDrift of the fighter's own speed, the ship is at p and moves at v; the shot, at speed s, reaches it at the time t where |p + v t| = s t
// (the smaller positive root). No such time, or one too far for the shot's flight: where the ship is now.
function campCockpitLead(C, f, u, fly) {
  const s = campCockpitAimSpeed(C, fly), px = u.x - f.x, py = u.y - f.y, out = { rot: Math.atan2(py, px), t: 0, x: u.x, y: u.y }, k = +CAMP.cockpit.aimAhead;
  if (!(k > 0)) return out;
  const vx = (u.vx || 0) - (f.vx || 0) * campDrift, vy = (u.vy || 0) - (f.vy || 0) * campDrift;
  const a = vx * vx + vy * vy - s * s, b = 2 * (px * vx + py * vy), cc = px * px + py * py;
  let t = -1;
  if (Math.abs(a) < 1e-6) t = b < 0 ? -cc / b : -1;
  else { const d = b * b - 4 * a * cc; if (d >= 0) { const q = Math.sqrt(d), t1 = (-b - q) / (2 * a), t2 = (-b + q) / (2 * a), lo = Math.min(t1, t2), hi = Math.max(t1, t2); t = lo > 0 ? lo : hi; } }
  if (!(t > 0) || t * s > s * CAMP_COCKPIT_LIFE / 1000 + (u.r || 0) + 200) return out; // it is gone before the shot gets there
  t *= k;
  out.rot = Math.atan2(py + vy * t, px + vx * t); out.t = t; out.x = u.x + (u.vx || 0) * t; out.y = u.y + (u.vy || 0) * t;
  return out;
}

function campCockpitAimPick(C, f, cone, hold, fly) {
  const reach = campCockpitAimReach(C, fly), seen = typeof campSeen === 'function', list = [];
  const mine = typeof campTgtNow === 'function' ? campTgtNow(C) : null; // the hostile he picked ([ ] \ or a click), if any
  campAliens(C).forEach(u => {
    if (u.docked || (seen && !campSeen(C, u))) return; // a hostile the sensors have not seen is not one the guns can know
    const d = campDist(f, u); if (d - (u.r || 0) > reach) return;
    const off = Math.abs(campAimWrap(Math.atan2(u.y - f.y, u.x - f.x) - f.rot)); if (off > cone && u !== mine) return; // the ship he PICKED is tracked wherever it is (card space-game-target-stays-selected: it fell outside the cone and the circle jumped to another enemy); the guns steer to it only inside the cone
    list.push({ u, d, off });
  });
  if (!list.length) return null;
  const picked = mine || (typeof campCockpitAutoUnit === 'function' ? campCockpitAutoUnit(C) : null);
  return list.find(e => picked && e.u === picked) || list.find(e => hold && e.u.id === hold) || list.sort((p, q) => p.d - q.d)[0];
}

// THE AUTO TARGET (card space-game-fighter-auto-target; Troy, 4 Dec 2026: "it just auto targets. i still need to press space to fire"): with no target of HIS held (C.tgt a [ ] pick or a click, C.fsel a friendly), the nearest hostile in
// CAMP.cockpit.autoRange (100000: anywhere; the NEAREST seen hostile, front or behind: card space-game-fighter-auto-target-2) is the auto target, S.autoId. It is NOT C.tgt: the wing's orders, the missiles and the order line read C.tgt, and a pick the player never made must not send them anywhere.
// The bracket and the name in the target corner read it through campCockpitAutoUnit (src/camptargetdraw.js, src/camptdisp.js); the gun's aim prefers it. When it dies or leaves the range the next pick waits CAMP.cockpit.autoHold s
// (S.autoLost), so the bracket does not flicker between two ships. Off (the cockpitauto switch), or his own pick held: no auto target.
function campCockpitAutoUnit(C) {
  const S = C && C.cockpit, u = S && S.autoId && C.by ? C.by[S.autoId] : null;
  return u && u.hp > 0 && !u.docked && typeof campTgtNow === 'function' && !campTgtNow(C) && !(typeof campFriNow === 'function' && campFriNow(C)) ? u : null;
}
function campCockpitAutoPick(C, f) {
  const S = C.cockpit, K = CAMP.cockpit, on = !!(CAMP.flags && CAMP.flags.cockpitauto), seen = typeof campSeen === 'function';
  if (!on || campTgtNow(C) || (typeof campFriNow === 'function' && campFriNow(C))) { S.autoId = ''; return null; } // off, or his own pick wins
  const range = +K.autoRange || 0, inR = u => u && u.hp > 0 && !u.docked && u.team === 'alien' && !(seen && !campSeen(C, u)) && campDist(f, u) - (u.r || 0) <= range;
  if (S.autoId) { const u = C.by[S.autoId]; if (inR(u)) return u; S.autoId = ''; S.autoLost = C.t; } // ours, and still there: kept (no flicker)
  if (S.autoLost && C.t - S.autoLost < (+K.autoHold || 0) * 1000) return null;
  const list = campAliens(C).filter(inR).map(u => ({ u, d: campDist(f, u) }));
  if (!list.length) return null;
  list.sort((p, q) => p.d - q.d);                                                // the nearest wins, front or not
  S.autoId = list[0].u.id; S.autoLost = 0;
  return list[0].u;
}

function campCockpitAim(C, fly) {
  const S = C && C.cockpit; if (!S) return null;
  const f = C.by && C.by[S.id], K = CAMP.cockpit;
  if (!f || f.hp <= 0) { S.aim = null; return null; }
  campCockpitAutoPick(C, f);
  const arc = +K.turretArc > 0 ? +K.turretArc : 0, cone0 = arc > 0 ? campAimRad(arc / 2) : campAimRad(K.aimCone), cone = typeof rvbAimCone === 'function' ? rvbAimCone(cone0) : cone0 /* (review B5, src/rvbaim.js: the gun looks for a hostile, and aims by itself, only inside a forward cone; the hostile he picked himself is still tracked wherever it is, and shot at only inside it) */, e = campCockpitAimPick(C, f, cone > 0 ? cone : campAimRad(K.aimMark), S.aim && S.aim.id, fly); // with the cone 0 the marker still looks about (aimMark) but nothing steers
  if (!e) { S.aim = null; return null; }
  const L = campCockpitLead(C, f, e.u, fly);
  const as = arc > 0 ? 1 : Math.max(0, Math.min(1, K.assist === undefined ? 1 : +K.assist || 0)); // the strength: the share of the correction the shot takes (card space-game-fighter-auto-target)
  S.aim = { id: e.u.id, speed: campCockpitAimSpeed(C, fly), rot: L.rot, shot: f.rot + as * campAimWrap(L.rot - f.rot), x: L.x, y: L.y, off: e.off, steer: cone > 0 && as > 0 && e.off <= cone, turret: arc > 0 && e.off <= cone, on: arc > 0 ? e.off <= cone : Math.abs(campAimWrap(L.rot - f.rot)) <= campAimRad(K.aimOn) * campAimLeadSize() };
  return S.aim;
}

// WHO THE NEXT SHOT IS SENT AT (Troy, 22 Dec 2026: the ghost brackets must be the truth): the ONE answer, read by the gun itself (campCockpitStep, src/campcockpit.js: a shot is `helped` when this says so)
// and by the ghost brackets (src/campghostaim.js). It is the aim of this tick (C.cockpit.aim, written by campCockpitAim above whether he fires or not) when the guns will really send the shot at its ship.
const campCockpitShotAim = A => (A && A.steer ? A : null);
function campCockpitShotUnit(C) { const A = C && C.cockpit ? campCockpitShotAim(C.cockpit.aim) : null, u = A && C.by ? C.by[A.id] : null; return u && u.hp > 0 && u.team === 'alien' && !u.docked ? u : null; }

// the scene's half: one thin mint ring at the lead point of the hostile the guns track, in the colour of the player's fire (never gold, amber or pink), dim until the nose is within aimOn degrees of it, then bright. Only while a fighter is flown.
function campCockpitAimSync(scene) {
  const C = scene.camp, cam = scene.cameras && scene.cameras.main, V = scene.hud; if (!C || !cam || !V) return;
  const A = CAMP_COCKPIT_AIMDRAW.show !== false && scene.mode === 'play' && !scene.mp && C.cockpit && C.cockpit.aim ? C.cockpit.aim : null; // Troy 20 Dec: the ring that shows where to shoot is not wanted (show: false); the aim help on the shots is kept
  let g = V.aimMark; if (!A) { if (g && g.visible) { g.clear(); g.setVisible(false); } return; }
  if (!g || (g.active === false && !g.scene)) g = V.aimMark = scene.add.graphics().setDepth(CAMP_COCKPIT_AIMDRAW.depth);
  const K = CAMP_COCKPIT_AIMDRAW, z = cam.zoom > 0 ? cam.zoom : 1, col = typeof campMomentsFireColor === 'function' ? campMomentsFireColor('own') : 0x7df0c0;
  g.clear(); g.setVisible(true);
  g.lineStyle(K.line / z, col, A.on ? 1 : K.dim).strokeCircle(A.x, A.y, K.r * campAimLeadSize() / z);
  if (A.on) g.fillStyle(col, 1).fillCircle(A.x, A.y, 1.5 / z); // lit: the ring has a dot in it
}
