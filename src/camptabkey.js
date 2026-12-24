// ---------- TAB IS THE NEXT ENEMY (Troy, 20 Dec 2026) ----------
// Tab steps his mark (the enemy held, C.tgt) to the next enemy, Shift+Tab to the one before; ] and [ are the friendlies' keys, the next and the one before (Troy, 23 Dec 2026: "i was thinking of using [ + ] for friendlies only.. since the \ key is near it"), and the backslash still is, the same way (Troy, 21 Dec 2026; src/campfrikeys.js). The walk is src/camptarget.js: campTgtCycle (the next:
// nearest first, the eye is the fighter he flies; after a pause it starts again from the nearest) and campTgtBack (the one before). Enter still sends the wing after the mark; [ and ] never touch the enemy pick where Tab has it.
// Tab is the enemy key only where the key table says so (CAMP_KEYS.hostiles, which campFriKeysInstall sets: the friendly keys' own switch, CAMP.flags.frikeys, ?frikeys=0 in the address: ] is the next enemy again and Tab does nothing).
// TAB NEVER REACHES PHASER: Long Haul's Tab handler (installMap, src/map.js) calls preventDefault on every Tab and Phaser drops a default-prevented key. So the key is read on the window, as the map's key is
// (src/campmapdraw.js campMapInstall): the listener is the scene's, made in create and taken off when the scene shuts down. Only in the battle: not while a word is typed into a box, not over the map, a list, a card or in the dock.
//   campTabKeyOn()                 does the key table give Tab to the enemy walk
//   campTabKeyIs(code)             is that key code the walk's (the scene's onKey leaves it to the listener)
//   campTabKey(C, shift)           PURE: Tab (shift: Shift+Tab). { used: false } where it is not the key, else { used, ok, tgt (the id marked), say (why not: no hostile in sight) }
//   campTabKeyInstall(s, target)   the scene's listener (target: the window; a test passes its own); returns the function that takes it off
const CAMPTABKEY = { code: 'Tab' };
const campTabKeyOn = () => typeof campKeyIs === 'function' && campKeyIs('hostiles', CAMPTABKEY.code);
const campTabKeyIs = code => code === CAMPTABKEY.code && campTabKeyOn(); // the scene's own key code asks: is this key the window listener's
function campTabKey(C, shift) {
  if (!C || !C.carrier || C.result || !campTabKeyOn() || typeof campTgtCycle !== 'function' || typeof campTgtBack !== 'function') return { used: false };
  const u = shift ? campTgtBack(C) : campTgtCycle(C), no = !u && typeof campNo === 'function' ? campNo('nofoe') : null;
  return { used: true, ok: !!u, tgt: C.tgt || '', say: u ? '' : (no && no.say) || '' };
}
function campTabKeyInstall(s, target) {
  const w = target || (typeof window !== 'undefined' ? window : null); if (!s || !w || !w.addEventListener) return null;
  const typing = t => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || !!t.isContentEditable); // the command strip's box: Tab there is the page's
  const on = e => {
    if (!e || e.code !== CAMPTABKEY.code || e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    if (s.mode !== 'play' || s.leaving || s.panel || s.docked || s.mp) return; // only in the battle: not over the story, the pause, the end, the dock's ready room or the map
    if (typeof campPanelOpen === 'function' && s.pn && typeof s.pn === 'object' && campPanelOpen(s.pn)) return; // an open list has the keys
    const r = campTabKey(s.camp, !!e.shiftKey); if (!r.used) return;
    if (typeof campKeyHintUse === 'function') campKeyHintUse('near'); // the badge that teaches the enemy pick fades with its presses (src/campkeyhint.js)
    if (!r.ok && r.say && typeof toast === 'function') toast(s, r.say, '#ffb454');
  };
  w.addEventListener('keydown', on);
  const off = () => { try { w.removeEventListener('keydown', on); } catch (e) { /* gone */ } };
  if (typeof sceneGone === 'function') sceneGone(s, off);
  return off;
}
