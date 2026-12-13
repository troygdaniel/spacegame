// ---------- HALE IS AN ADMIRAL ON THE SCREEN, AND NOBODY PROMOTES HIM TO ENSIGN (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The story calls the man the player flies an admiral (Vance: "Admiral. I ran this past the President."; the President in 1.1: "Admiral Stenton"; he stepped away after the war and does not use the rank), but the opening's name plate
// said COMMANDER HALE and the debrief after a good mission said PROMOTED: Ensign, because the Campaign's score ladder (CAMP.ranks: Cadet to Commodore, src/campranks.js) was worded as HIS rank. The ladder's number is the wing's strength
// (the Rank page's own foot note says so), so with the switch on the ladder is worded as THE WING'S STANDING: the plate is ADMIRAL HALE, the debrief's ring says "Wing standing" (or "Wing standing up") and the step as "2 of 6" with no
// rank's name beside his, and the Rank page's heading says "Wing standing 2 of 6". The six steps keep their names on the Rank page (new names are Troy's to give), no score, step or wing number changes, and NO SPOKEN LINE CHANGES:
// the crew's "Commander" lines are Troy's words and several are recorded (the list is on the card).
// SWITCH  CAMP.flags.admiral (on); the address ?admiral=0 is the plate, the debrief and the Rank page exactly as they were.
//   haleAdmiralOn()            the address, then the table's switch
//   haleWord(key)              the key a screen should read: the admiral's wording of it when the switch is on, else the key itself
//   haleRankShown(name, s)     the words beside the debrief's ring: the step as "n of of" when the switch is on, else the ladder's name (s: campRankStatus's { n, of })
const HALERANK = {
  addr: 'admiral',
  words: {                                  // a screen's key -> the admiral's wording of it (content/text/scradmiral.md)
    'scr.open.hale': 'scr.adm.plate',       // the opening's name plate over him (src/openstage.js drawTag)
    'scr.card.rank': 'scr.adm.wing',        // the debrief's ring label (src/scrcards.js scrRankGroup)
    'scr.card.promoted': 'scr.adm.wingup',  // ... when this mission took the ladder up a step
    'scr.hub.rankof': 'scr.adm.wingof',     // the Rank page's heading over the step's name (src/scrhub.js scrHubRankModel)
    'scr.hub.top': 'scr.adm.top',
    'camp.ui.promoted': 'scr.adm.ui.up'     // the classic debrief card's line (src/campranks.js campRankLine)
  }
};
function haleAdmiralOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]admiral=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(HALERANK.addr);
}
function haleWord(key) { if (key === 'scr.open.hale' && typeof openHookOn === 'function' && openHookOn()) return OPENHOOK.keys.plate; /* THE HOOK (src/openhook.js) wins: the plate has no rank, the ship has just been told to forget it */ const k = HALERANK.words[key]; return k && haleAdmiralOn() ? k : key; }
function haleRankShown(name, s) { return haleAdmiralOn() && s && typeof uiText === 'function' ? uiText('scr.adm.step', { n: s.n, of: s.of }) : name; }
