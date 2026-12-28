// ---------- SOUND FROM LEFT AND RIGHT (review A7; Troy said yes, 26 Dec 2026) ----------
// Every sound of a fight came from the middle. A sound of the WORLD (a shot, a hit, a blast: any sound an event of the battle with a place makes) is panned by where that place is on the screen: the left edge
// of the view is RVPAN.width to the left, the right edge as far to the right, off the screen no further. The interface's sounds, the radio, the voices and the music stay in the middle.
// How: each voice of the effects' pool (src/audio.js soundPool: 20 tones, 8 noises, no more) has one StereoPannerNode behind its gain, with a gain of the square root of two after it so a sound in the middle
// is exactly as loud in each ear as it was. A sound takes AUD.panNow at the moment it is scheduled (soundVoice). The share that goes to the reverb is not panned: the room stays wide.
// Only for the game's own master (a test that renders into a context of its own measures as before) and where the browser has a StereoPannerNode.
// Switch: CAMP.flags.stereopan (on), the address ?stereopan=0, the N panel's row.
//   rvpanOn()                      the switch
//   rvpanAt(x, view)               PURE: the pan (-width to width) of a world x in a view { x, width } (the camera's worldView)
//   rvpanSet(scene, x, y)          the next sounds come from there; with no place: from the middle
const RVPAN = { width: 0.8 };
function rvpanOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.stereopan === true;
  try { if (on && typeof location === 'object' && location && /[?&]stereopan=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvpanAt(x, view) {
  if (!view || !(view.width > 0) || typeof x !== 'number' || !isFinite(x)) return 0;
  const k = (x - (view.x + view.width / 2)) / (view.width / 2);
  return Math.max(-1, Math.min(1, k)) * RVPAN.width;
}
function rvpanSet(s, x, y) {
  if (typeof AUD !== 'object' || !AUD) return 0;
  if (x == null || !rvpanOn() || !s || !s.cameras || !s.cameras.main) { AUD.panNow = 0; return 0; }
  return (AUD.panNow = rvpanAt(x, s.cameras.main.worldView));
}
