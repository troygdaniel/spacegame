// ---------- Fly it again: one key on the won card starts the mission you just won, straight into the flight (Troy, 19 Dec 2026, before a nap: "even if it was repetition, I would love to be able to play it over and over") ----------
// Before: the lost card flew the mission again on Enter; the WON card could only go on (Enter: the next briefing; Esc: the ready room). To fly a mission he had just won he went to the ready room, opened
// the list, found it and launched it.
// Now the won card's foot has one more key: BACKSPACE, "Fly it again" (the pause card's restart key, CAMP_KEYS.restart: it means nothing else on a card). It starts the same mission as a replay, the way
// the lost card's Enter starts it again: straight to the flight (with the walk-in on, through the short launch), no story, no briefing. The win is kept first, as ever: this run's score, rank and bests
// are saved before the card is shown, and a replay keeps the better of the two (src/campaign.js campReplayDone). Not offered on the card of a level's LAST mission (the level card, the refit and the pick
// come next and must not be skipped).
// Nothing of the sim. Switch: CAMP.flags.flyagain (ON; set here, so the sim's table is not touched), ?flyagain=0 in the address. Off: the card and its keys exactly as before.
//   campFlyAgainOn(scene)          is the key offered on this scene's won card now
//   campFlyAgainKey(scene, code)   a key on the won card: true when it was the fly-again key and the mission is starting again (src/campaignscene.js asks before its own keys)
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.flyagain === undefined) CAMP.flags.flyagain = true;
const campFlyAgainStatic = () => typeof campFlag === 'function' && campFlag('flyagain') && !campWonAddrOff('flyagain');
const campFlyAgainOn = scene => campFlyAgainStatic() && !!scene && scene.mdone !== true && !!(scene.camp && scene.camp.L && scene.camp.L.objectives) && typeof scene.retryMission === 'function';
function campFlyAgainKey(scene, code) {
  if (!scene || scene.mode !== 'debrief' || !campFlyAgainOn(scene) || typeof campKeyIs !== 'function' || !campKeyIs('restart', code)) return false;
  scene.replay = true; // the mission is won and kept: flown again it is a replay (the best of the two is kept, the level stays where it is)
  scene.retryMission();
  return true;
}
(function campFlyAgainInstall() { // the key table's row for the screens' key lists: Backspace is a key of the won card too (set once, at load, as the page is made)
  try { if (campFlyAgainStatic() && typeof CAMP_SCREEN_KEYS === 'object' && CAMP_SCREEN_KEYS && CAMP_SCREEN_KEYS.restart && Array.isArray(CAMP_SCREEN_KEYS.restart.on) && CAMP_SCREEN_KEYS.restart.on.indexOf('won') < 0) CAMP_SCREEN_KEYS.restart.on = CAMP_SCREEN_KEYS.restart.on.concat(['won']); } catch (e) { /* no table: no row */ }
})();
campWonExtraPart({ id: 'flyagain', on: campFlyAgainStatic, card: scene => (campFlyAgainOn(scene) ? { keys: [scrKeyWordN('restart', uiText('scr.card.run.again'))], lines: [uiText('scr.card.run.againline', { key: (typeof CAMP_KEYS === 'object' && CAMP_KEYS.restart ? CAMP_KEYS.restart.k : 'Backspace') })] } : null) });
