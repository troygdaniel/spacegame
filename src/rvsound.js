// ---------- HEAR THE ENEMY (review A6; Troy said yes, 26 Dec 2026) ----------
// A hostile's gun made no sound at all: he was hit by shots he never heard coming. And several moments of a flight were silent. All of it is synthesized the way every effect is (src/audio.js SFX: envelopes
// on the pool's voices, no file), through the effects volume, the master volume, the mute and the pause as ever.
//   A HOSTILE'S SHOT   'foeShot': lower than his own gun. The battle says where it was fired and which way (the event { type: 'foeshot', x, y, rot, id }, pushed by campBullet for the hostile side only while
//                      this switch is on: an event, never a number of the fight). The scene plays it by how near it is to the ship he flies (as the wing's pew is), at RVSOUND.aside of that when it is not
//                      aimed at him, and at full when it is (the shot's line passes within RVSOUND.aim rad of him, inside RVSOUND.reach px); no more often than RVSOUND.gap ms.
//   HIS SHIELD         a hit his shield takes whole already sounds ('shieldHit', src/campjuiceshield.js). Now the shield going DOWN ('shieldDown') and coming BACK ('shieldUp') do too: read from his shield's
//                      share each frame (campFShieldFrac), so nothing is written.
//   HIS SHIP LOST      'meLost' on the event 'pod' (the fighter he flew was shot down): a falling alarm over a sinking sub, not a blast like any other.
//   A TARGET PICKED    'targetPick' when the held enemy (C.tgt) becomes another ship.        PAUSE   'uiOpen' as the pause card comes, 'uiClose' as it goes.
//   OBJECTIVE DONE     'objDone' when the mission is won (the event 'end').                    MISSION START   'missionGo' on the first frame a battle is flown.
// Switch: CAMP.flags.foesound (on), the address ?foesound=0, the N panel's row. The same switch makes the blasts' own path and the faded voice steal of src/audio.js (see soundPool, soundVoice).
//   rvsoundOn()                       the switch
//   rvsoundShot(e, me)                PURE: how loud a hostile's shot is for the ship he flies (0 to 1; 0: not heard)
//   rvsoundShield(prev, frac)         PURE: '' | 'down' | 'up': what his shield's share did since the last frame
//   rvsoundEvent(scene, e) / rvsoundFrame(scene)   the Campaign scene's two lines
const RVSOUND = { far: 1600, min: 0.1, aside: 0.45, aim: 0.2, reach: 1100, gap: 70, pickGap: 120, back: 0.25 };   // far, min: as the wing's pew (CAMP_SND); back: his shield is "back" when it has this share again
function rvsoundOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.foesound === true;
  try { if (on && typeof location === 'object' && location && /[?&]foesound=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvsoundShot(e, me) {
  if (!e || !me) return 0;
  const dx = me.x - e.x, dy = me.y - e.y, d = Math.hypot(dx, dy), near = 1 - d / RVSOUND.far; if (near < RVSOUND.min) return 0;
  let off = Math.atan2(dy, dx) - (e.rot || 0); off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
  const aimed = d <= RVSOUND.reach && off <= RVSOUND.aim;
  return aimed ? 1 : near * RVSOUND.aside;
}
function rvsoundShield(prev, frac) {
  if (prev == null || frac == null) return '';
  if (prev > 0 && frac <= 0) return 'down';
  if (prev < RVSOUND.back && frac >= RVSOUND.back) return 'up';
  return '';
}
function rvsoundEvent(s, e) {
  if (!rvsoundOn() || !s || !e || typeof sfx !== 'function') return;
  const C = s.camp; if (!C) return;
  if (e.type === 'foeshot') {
    const me = typeof campEye === 'function' ? campEye(C) : null, k = rvsoundShot(e, me); if (!(k > 0)) return;
    const R = s.rvSnd || (s.rvSnd = {}); if (C.t - (R.shotAt == null ? -1e9 : R.shotAt) < RVSOUND.gap && !(k >= 1 && !(R.shotK >= 1))) return;   // (a shot aimed at him is not lost behind one that was not)
    R.shotAt = C.t; R.shotK = k; if (typeof rvpanSet === 'function') rvpanSet(s, e.x, e.y); sfx('foeShot', k); if (typeof rvpanSet === 'function') rvpanSet(s);
  } else if (e.type === 'pod') sfx('meLost');
  else if (e.type === 'end' && e.result === 'won') sfx('objDone');
}
function rvsoundFrame(s, T) {   // (T: a test's own ship and shield share, { me, frac })
  if (!s || !s.camp || typeof sfx !== 'function') return;
  const C = s.camp, R = s.rvSnd || (s.rvSnd = {}), on = rvsoundOn();
  if (R.C !== C) { R.C = C; R.sh = null; R.tgt = C.tgt || null; R.mode = s.mode; R.went = false; }   // a new battle (a retry uses the scene again)
  if (!on) { R.mode = s.mode; return; }
  if (!R.went && s.mode === 'play') { R.went = true; if (!C.result) sfx('missionGo'); }
  if (R.mode !== s.mode) { if (s.mode === 'pause') sfx('uiOpen'); else if (R.mode === 'pause') sfx('uiClose'); R.mode = s.mode; }
  if (s.mode !== 'play' || C.result) return;
  const me = T ? T.me : typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null;
  const frac = T ? T.frac : me && typeof campFShieldOn === 'function' && campFShieldOn(C, me) && typeof campFShieldFrac === 'function' ? campFShieldFrac(me) : null;
  if (R.shId !== (me ? me.id : '')) { R.shId = me ? me.id : ''; R.sh = frac; }   // (another ship is flown: no sound for the change of ship)
  else { const w = rvsoundShield(R.sh, frac); if (w === 'down') sfx('shieldDown'); else if (w === 'up') sfx('shieldUp'); if (frac != null && (w || frac <= 0 || frac >= RVSOUND.back || R.sh == null)) R.sh = frac; }
  const tgt = C.tgt || null; if (tgt !== R.tgt) { R.tgt = tgt; if (tgt && C.t - (R.pickAt == null ? -1e9 : R.pickAt) >= RVSOUND.pickGap) { R.pickAt = C.t; sfx('targetPick'); } }
}
