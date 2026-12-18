// ---------- THE SHORT KEY ROW: Tab and Esc, and what is his to do now (Troy, 18 Dec 2026) ----------
// Troy, of the row at the bottom right of the flight ("ARROWS FLY . SPACE FIRE . SHIFT BOOST . Z MISSILE . ENTER DO IT . C NEXT NOOR"): "the below keys.. too many. tab, and esc to get more options".
//   ALWAYS     two chips: TAB Map (the whole level's map, src/campmap.js) and ESC More (the pause card: its lines name the map, the pickers and the fire keys, and its H opens the page of every key, src/campkeys.js).
//   FOR NOW    a chip that tells him to act NOW stands left of them while it applies and then goes: a teaching chip while its moment lasts (src/campteach.js: the added ones, and a chip of the full row while it
//              is LIT, "Shift Boost: catch up"), and Enter while a target is picked (attack, guard, mine: the order waits for that one press). Enter with nothing picked (form up, always there) is not shown.
//   NOT SHOWN  fly, fire, boost, missile and C at rest: they are on the pause card's page of keys.
// The full row is the model's own (src/camppagehud.js campPageHudFirst): this file only chooses from it, so every cap is the key table's and every word a text key. Picture only.
// THE SWITCH: CAMP.flags.keysshort (ON), ?keysshort=0 in the address is the full row. Pure: tests/keysshort.mjs.
//   campKeysShortOn()          the switch
//   campKeysShortRow(items)    PURE: the short row from the full row's items [{ id, key, word, lit, note, verb }]: the ones for now, then Tab and Esc
const CAMPKEYSSHORT = { addr: 'keysshort', memo: { s: null, v: null }, always: [['map', 'map', 'camp.corner.chip.map'], ['more', 'pause', 'camp.corner.chip.more']], quiet: ['formup'] }; // always: [chip id, the key table's id, the word]; quiet: Enter's verbs that are no prompt
function campKeysShortAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPKEYSSHORT.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]keysshort=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const campKeysShortOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.keysshort && !campKeysShortAddrOff();
function campKeysShortRow(items) {
  const K = CAMPKEYSSHORT, now = (items || []).filter(x => x && (x.lit || (x.id === 'enter' && x.verb && K.quiet.indexOf(x.verb) < 0)));
  const cap = id => (typeof campCornerCap === 'function' ? campCornerCap(id) : ''), word = k => (typeof uiText === 'function' ? uiText(k) : k);
  K.always.forEach(a => { const key = cap(a[1]); if (key && !now.some(x => x.key === key)) now.push({ id: a[0], key, word: word(a[2]) }); }); // (a key with no cap in the table has no chip; the teaching row's own lit Tab chip is the map's chip while it lasts)
  return now;
}
