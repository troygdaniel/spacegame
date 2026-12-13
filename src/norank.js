// ---------- NO RANK ON THE SCREEN (card space-game-play-tweaks-13dec; Troy, 13 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "this is a private ship.. runs its own jobs.. like the millennium falcon or firefly" and "that ranking from before... remove it. we'll figure it out later perhaps".
// The Campaign's score ladder (CAMP.ranks: Cadet to Commodore, src/campranks.js) is no longer SHOWN anywhere: with the switch on
//   the debrief has no rank ring (new look: src/scrcards.js) and no "Rank: ... next: ... at ..." or "PROMOTED" line (classic card: src/campaignscene.js); the score and the bonuses are as they were
//   the ready room has no Rank row, chip or page (src/camphub.js campHubIds: the row is left out of the room's rows, so Launch is the row after Refit and nothing opens the page)
//   the briefing's ready list has no "Rank: name" line (src/campbrief.js); the old mission list's rows do not end in a rank's name (src/camphub.js campHubBoard)
//   three shown sentences that named the rank are read without it (NORANK.words: the tuned run's line, the Settings' reset hint, the keys page's line for the room's chips, whose digit 3 chip goes too)
// NOTHING UNDERNEATH CHANGES: the points are still the sum of the best scores, the ladder's step still makes the three pilots stronger (campNew's opts.rank), P.promo and a result's rank are still kept in the save.
// The story's words are not touched: the ship calling Hale "Admiral" and the opening's plate (src/halerank.js, src/openhook.js, src/open13.js) are the story, not the ladder. With this switch on, what CAMP.flags.admiral worded
// as the wing's standing (the debrief's ring, the Rank page's heading) is not shown at all; with ?norank=0 it is back exactly as the admiral switch words it.
// SWITCH  CAMP.flags.norank (on); the address ?norank=0 is every screen as it was.
//   norankOn()          the address, then the table's switch
//   norankRows(rows)    a ready room's rows without the Rank row when the switch is on, else the rows themselves
//   norankWord(key)     the key a screen should read: the wording without the rank when the switch is on, else the key itself (content/text/norank.md)
const NORANK = {
  addr: 'norank',
  row: 'rank',
  words: { 'camp.ui.tune.notkept': 'nr.tune.notkept', 'scr.sett.r.campaignhint': 'nr.sett.campaignhint', 'scr.keys.rr.choose': 'nr.keys.choose' },
  chips: { 'rr.jump': ['d3'] }   // the keys page's row -> the key chips that go with the Rank chip (the room has two chips: 1 and 2)
};
function norankOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]norank=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(NORANK.addr);
}
function norankRows(rows) { return norankOn() && Array.isArray(rows) ? rows.filter(r => r !== NORANK.row) : rows; }
function norankWord(key) { const k = NORANK.words[key]; return k && norankOn() ? k : key; }
function norankChips(row, keys) { const cut = NORANK.chips[row]; return cut && norankOn() ? keys.filter(k => cut.indexOf(k) < 0) : keys; }
