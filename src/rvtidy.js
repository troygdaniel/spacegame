// ---------- TIDY THE WORDS (review A9; Troy said yes, 26 Dec 2026) ----------
// ONE SHIP, ONE NAME. The ship he guards in Mission 1.1 was "the transport" in the map briefing, the goal and the story's lines, "the freighter" on the crew's cards, the cruiser's hint and two lines of
// the quiet radio, and "the Meridian" once. She is THE TRANSPORT: the word the lean mission's own lines use (src/m11lean.js, src/rvwords.js). The shown-only lines that said freighter say transport.
// THE PILOTS' NAMES. The Tab map's legend and the briefing's ready line still said Wedge, Kara, Apollo: they say the names the game shows everywhere else (chatxNameOf: Hale, Noor, Pim).
// How: the old rows are left as they are (a row is a pin of many tests, and a mod may hold it); uiText is asked for the new row in its place while the switch is on. Nothing here is spoken or recorded.
// NOT CHANGED, and why (docs/night/review-a-26dec.md): the briefing's first line "One freighter, the Meridian, ..." and the ready room's "Haulers are fuelled." have recordings of those exact words.
// Switch: CAMP.flags.tidywords (on), the address ?tidywords=0, the N panel's row.
//   rvtidyOn()            the switch            rvtidyKey(key)      the row shown in the place of `key`            rvtidyText(key, vars)   the words built here (the pilots' names), or null
const RVTIDY = {
  swap: {
    'camp.dep.job.freighter': 'rv.dep.job.transport', 'camp.dep.job.exposed': 'rv.dep.job.exposed', 'camp.dep.hint.cruisergo': 'rv.dep.hint.cruisergo',
    'camp.lull.m1-hurt-noor.2': 'rv.lull.m1-hurt-noor.2', 'camp.lull.m1-clear.1': 'rv.lull.m1-clear.1'
  },
  squad: { 'camp.map.red': 'red', 'camp.map.green': 'green', 'camp.map.yellow': 'yellow' },
  bay: 'camp.bf.ready.bay', bayNew: 'rv.bf.ready.bay', squads: ['red', 'green', 'yellow']
};
function rvtidyOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.tidywords === true;
  try { if (on && typeof location === 'object' && location && /[?&]tidywords=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const rvtidyKey = key => (rvtidyOn() && Object.prototype.hasOwnProperty.call(RVTIDY.swap, key) ? RVTIDY.swap[key] : key);
function rvtidyText(key, vars, ask) {
  if (!rvtidyOn() || typeof chatxNameOf !== 'function') return null;
  if (Object.prototype.hasOwnProperty.call(RVTIDY.squad, key)) return chatxNameOf(RVTIDY.squad[key]) || null;
  if (key === RVTIDY.bay) { const n = RVTIDY.squads.map(s => chatxNameOf(s)); return n.every(Boolean) ? ask(RVTIDY.bayNew, Object.assign({}, vars || {}, { a: n[0], b: n[1], c: n[2] })) : null; }
  return null;
}
if (typeof uiText === 'function') { const ask = uiText; uiText = function (key, vars) { const t = rvtidyText(key, vars, ask); return t !== null ? t : ask(rvtidyKey(key), vars); }; }   // (after src/contenttables.js: every caller asks through this)
