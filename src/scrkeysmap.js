// ---------- THE KEYS PAGE AS A SHOW AND TELL: the keyboard, a line from each key to what it does, and a made-up demo (Troy, 22 Dec 2026) ----------
// Troy saw the mock of this page and said: "looks good.. roll it into the game. the mapping, this layout.etc". The page H opens in flight is the drawn keyboard in the middle, every key of the
// game lit in its group's colour, a line from each key to a few words, and under it a card and a small demo: click a key or its words, or press the key, and the card says in a sentence what it
// does and which keys it works with, while the demo plays it in a made-up battle ("made up .. nothing real, just demo", "show and tell"). The game waits while the page is open ("game pauses").
// THE PURE HALF (no page): the model. EVERY KEY IS READ FROM THE KEY TABLES, never written here: the items are the rows of the keys page (SCRKEYS in src/scrkeys.js, as the installs of the page
// left them: CAMP_KEYS in src/data_controls.js), the row of the wing's orders is opened into one item a digit (CAMPNUMKEYS.orders, src/campnumkeys.js) and the row of the picks into one a pilot
// (CAMPNUMKEYS.picks), so a key that moves moves here, and tests/scrkeysmap.mjs holds every lit key to a binding and to one item only. What is written here is only WHERE an item's words stand
// around the keyboard (SCRKEYSMAP.place, the mock's layout A) and which other items its card names (SCRKEYSMAP.works).
// The drawing is src/scrkeysmapdraw.js, the demo src/scrkeysdemo.js, the style src/scrkeysmap.css, the words content/text/scrkeysmap.md.
// Switch: CAMP.flags.keysmap (ON; set here), ?keysmap=0 in the address: the page of three columns (src/scrkeys.js), as before. That page is also what opens where an item has no place here
// (a page without the night's keys, the tune kit's fourth group) and in the ready room, whose keys are its own.
//   scrKeysMapOn()             the switch
//   scrKeysMapItems()          PURE: the items in the page's order: [{ id, g (the group), tone, codes (KeyboardEvent.code, on the drawn board), k (the caps), t (the words), spec (whose sentence and
//                              place it has: its id, or 'pil' for a pilot), who (a pilot's item), what (an order's) }]
//   scrKeysMapModel()          PURE: { ok (every item has a place and a sentence), title, close, closeWord, paused, pair, groups: [{ id, title, tone, note }], items: [item + { say, works: [{ id, k, t }],
//                              place }], byCode: { code: item id } }
//   scrKeysMapByCode(M, code)  the id of the item a key is ('' none; the keypad's Enter is Enter)
const SCRKEYSMAP = {
  addr: 'keysmap',
  // where an item's words stand (the mock's layout A; px of the keyboard's own box, a key 60 wide): side top | bot | left | right; lx or ly the place along that side; over: straight above its key;
  // street: the gap above this key row that a side line runs out along; lane [y past row 4's top, x in keys]: the gap a line from the bottom letter row runs to before it drops; ex: the x (in keys) a line drops at
  place: {
    fly: { side: 'bot', lx: 1020 }, fire: { side: 'bot', lx: 412 }, boost: { side: 'left', ly: 214 }, missile: { side: 'bot', lx: 95, ex: 2.5 }, reload: { side: 'top', lx: 400 }, zoom: { side: 'top', lx: 720 },
    cockpit: { side: 'bot', lx: 232, lane: [6, 3.75] }, medock: { side: 'bot', lx: 172, lane: [2, 3.7] }, megoal: { side: 'left', ly: 42, street: 1 }, mecruiser: { side: 'left', ly: 126, street: 2 }, metarget: { side: 'top', lx: 296 },
    ordgoal: { side: 'top', lx: -22 }, ordcruiser: { side: 'top', lx: 84 }, ordme: { side: 'top', lx: 190 }, pil: { side: 'top', over: 1 },
    frienemy: { side: 'left', ly: 84 }, frikeys: { side: 'right', ly: 84 }, order: { side: 'right', ly: 150 }, look: { side: 'left', ly: 172, street: 3 },
    map: { side: 'bot', lx: 706, lane: [2, 11.25] }, esc: { side: 'left', ly: 0 }, tune: { side: 'bot', lx: 574, lane: [11, 10] }
  },
  // the keys an item's card names under "Works with": [the item, the role whose cap the chip shows ('' the item's own caps)]; its words are scr.keys.w.<spec>.<n>
  works: {
    fly: [['boost', '']], fire: [['frienemy', '']], boost: [['fly', 'up'], ['frienemy', '']], missile: [['frienemy', ''], ['reload', '']], reload: [['missile', '']], zoom: [['look', '']], cockpit: [['fly', ''], ['fire', '']],
    megoal: [['ordgoal', ''], ['fly', '']], mecruiser: [['fly', 'down'], ['ordcruiser', '']], metarget: [['frienemy', ''], ['fly', '']],
    ordgoal: [['pil', 'numpick'], ['ordme', '']], ordcruiser: [['pil', 'numpick'], ['ordme', '']], ordme: [['pil', 'numpick'], ['ordgoal', '']], pil: [['ordgoal', 'numord'], ['order', '']],
    frienemy: [['order', ''], ['missile', ''], ['metarget', '']], frikeys: [['order', ''], ['look', '']], order: [['frienemy', ''], ['frikeys', ''], ['pil', 'numpick']], look: [['frienemy', ''], ['zoom', '']],
    map: [['order', ''], ['esc', '']], esc: [['map', '']], tune: [['esc', '']]
  },
  // WHERE D DOCKS HIM (src/campdockkey.js; Troy, 22 Dec 2026): D's line runs down the gap under it beside C's, so the three words at the bottom left make room; W's card names D, not Down. An item's
  // sentence and its "works with" words are then scr.keys.say.<spec>.dock and scr.keys.w.<spec>.<n>.dock where the content has them (else the plain ones)
  dock: { place: { missile: { side: 'bot', lx: 80, ex: 2.5 }, cockpit: { side: 'bot', lx: 290, lane: [6, 3.8] } }, works: { mecruiser: [['medock', ''], ['ordcruiser', '']], medock: [['mecruiser', ''], ['fly', '']] } },
  notes: { cruiser: 'scr.keys.note.cruiser' }   // a group's own note beside its name: the cruiser has no key, she is ordered by a click
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.keysmap === undefined) CAMP.flags.keysmap = true;
function scrKeysMapAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]keysmap=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const scrKeysMapOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.keysmap && !scrKeysMapAddrOff();
const scrKeysMapBoard = code => (typeof scrKeyboardHas === 'function' ? scrKeyboardHas(code) : true);
function scrKeysMapItems() {
  if (typeof SCRKEYS !== 'object' || !SCRKEYS || typeof scrKeysChip !== 'function' || typeof scrKeyboardCodes !== 'function') return [];
  const out = [], tone = id => (typeof scrKeyboardTone === 'function' ? scrKeyboardTone(id) : ''), N = typeof CAMPNUMKEYS === 'object' && CAMPNUMKEYS ? CAMPNUMKEYS : null;
  const digit = d => 'Digit' + d, name = who => (typeof campNumName === 'function' ? campNumName(null, who) : who.charAt(0).toUpperCase() + who.slice(1));
  SCRKEYS.groups.forEach(g => {
    const rows = g.rows.slice(); if (g.id === 'fly' && typeof campCockpitOn === 'function' && campCockpitOn()) rows.splice(Math.min(rows.length, 6), 0, ['cockpit', ['cockpit']]); // C takes a pilot's stick: on the page only while its switch is on, as on the page of three columns
    rows.forEach(([w, roles]) => {
      const chip = scrKeysChip(roles), codes = roles.reduce((l, r) => l.concat(scrKeyboardCodes(r, true)), []); if (!chip || !codes.length) return; // a key the table has not: no item
      const base = { g: g.id, tone: tone(g.id) };
      if (w === 'numord' && N) { Object.keys(N.orders).forEach(d => { if (codes.indexOf(digit(d)) >= 0) out.push(Object.assign({ id: 'ord' + N.orders[d], spec: 'ord' + N.orders[d], what: N.orders[d], codes: [digit(d)], k: String(d), t: uiText('scr.keys.i.ord' + N.orders[d]) }, base)); }); return; } // 1 2 3: an item each
      if (w === 'numpick' && N) { Object.keys(N.picks).sort((a, b) => ((+a || 10) - (+b || 10))).forEach(d => { if (scrKeysMapBoard(digit(d))) out.push(Object.assign({ id: 'pil' + N.picks[d], spec: 'pil', who: N.picks[d], codes: [digit(d)], k: String(d), t: name(N.picks[d]) }, base)); }); return; } // the pilots: an item each, in the keys' order along the row (0 is at its right end)
      out.push(Object.assign({ id: w, spec: w, codes, k: chip.k, t: uiText('scr.keys.r.' + w, typeof campPanelDigits === 'function' ? campPanelDigits() : {}) }, base));
    });
  });
  return out;
}
function scrKeysMapModel() {
  const items = scrKeysMapItems(), by = {}, byCode = {}, K = SCRKEYSMAP; let ok = items.length > 0;
  items.forEach(it => { by[it.id] = it; it.codes.forEach(c => { if (byCode[c]) ok = false; else byCode[c] = it.id; }); }); // a key under two items: not this page's to draw
  const first = spec => items.find(x => x.spec === spec) || null, cap = id => (by[id] ? by[id].k : ''), capOf = role => (typeof scrKeysCap === 'function' ? scrKeysCap(role) : '');
  const dk = by.medock ? by.medock.k : '', DK = dk && K.dock ? K.dock : { place: {}, works: {} }, alt = k => (dk && has(k + '.dock') ? k + '.dock' : k); // D docks him (src/campdockkey.js): its own places and words
  const vars = it => ({ name: it.who ? it.t : '', enemy: cap('frienemy'), friend: cap('frikeys'), down: capOf('down'), up: capOf('up'), dock: dk, orders: capOf('numord'), picks: capOf('numpick') });
  function has(k) { const t = uiText(k); return !!t && t !== k; }
  items.forEach(it => {
    it.place = DK.place[it.spec] || K.place[it.spec] || null; if (!it.place) ok = false;
    const sk = alt('scr.keys.say.' + it.spec); it.say = has(sk) ? uiText(sk, vars(it)) : ''; if (!it.say) ok = false;
    it.works = (DK.works[it.spec] || K.works[it.spec] || []).map((w, i) => { const to = by[w[0]] || first(w[0]); return to && to !== it ? { id: to.id, tone: to.tone, k: (w[1] && capOf(w[1])) || to.k, t: uiText(alt('scr.keys.w.' + it.spec + '.' + (i + 1)), vars(it)) } : null; }).filter(Boolean);
  });
  const groups = []; items.forEach(it => { if (!groups.some(g => g.id === it.g)) groups.push({ id: it.g, title: uiText('scr.keys.g.' + it.g), tone: it.tone, note: K.notes[it.g] ? uiText(K.notes[it.g]) : '' }); });
  const ord = items.filter(x => x.what).map(x => x.k).join(' '), me = (typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS && CAMP_MEKEYS.on ? Object.keys(CAMP_MEKEYS.keys) : []).map(cap).filter(Boolean).join(' ');
  return { ok, title: uiText('scr.keys.title'), close: typeof scrChip === 'function' ? scrChip('help') : null, closeWord: uiText('scr.keys.close'), paused: uiText('scr.keys.paused'), pair: ord && me ? uiText('scr.keys.pair', { orders: ord, me }) : '', groups, items, byCode };
}
const scrKeysMapByCode = (M, code) => (M && M.byCode ? M.byCode[code === 'NumpadEnter' ? 'Enter' : code] || '' : '');
