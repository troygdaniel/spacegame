// ---------- THE CREW'S CARDS, WITH MORE FLAVOUR (Troy, 18 Dec 2026, by voice). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy, of the intro film (src/introfilm.js): "the ORIGINAL cut scene with the newsreel, and how it then shows the characters: when showing the characters, have a little bit more character, more flavour,
// so we can learn more about them, like the grumpy face picture for Hale, something about Pim and Noor similarly, that's kind of light, easy", and: "just little touches that don't give it away, but just a hint".
// NOTHING ELSE OF THE FILM OR THE OPENING CHANGES: the newsreel, its order, its times, Arjun's card and every other line are as recorded. On three cards (Hale, Pim, Noor) one or two captions have new words,
// and Pim and Noor get the face that is their own (CREWLOOK.EX: his grin with the brows up, her raised brow and sideways look) in place of the tense one every card had; Hale keeps his grumpy one.
// THE WORDS are content (content/text/cardflavour.md), ORCH's DRAFTS for Troy to pick from (the story's notes: opening-night-18dec.md in the story folder has the other wordings).
// TEXT ONLY: a new caption has no recording and is not in the narrator's list (INTROFILM.narr is untouched, so nothing is recorded by accident); the film shows a line with no clip at its written time
// (introFilmPlan). A caption whose words did not change keeps its own key, so the narrator still says it (and the name before a card's first line).
// SWITCH  CAMP.flags.cardflavour, ON in the play lane. The address ?cardflavour=0 is the three cards exactly as they were.
//   cardFlavourOn()            the address, then the table's switch
//   cardFlavourCard(L)         PURE: the beat with the flavour's captions (the same object each time it is asked), or L itself: off, or not one of the three
//   cardFlavourFace(L, st, p)  PURE: { st, p } for CREWLOOK.portrait: the person with the card's own face, or null (the portrait as it was)
const CARDFLAVOUR = {
  addr: 'cardflavour',
  // by the beat's id: lines: its captions' keys, as many as the beat has (an intro. key: the old caption, still said); face: 'own' (CREWLOOK.EX) or null (as it was)
  cards: {
    hale: { lines: ['intro.11.a', 'cardflavour.hale.b'], face: null },
    pim: { lines: ['intro.13.a', 'cardflavour.pim.b', 'cardflavour.pim.c'], face: 'own' },
    noor: { lines: ['intro.14.a', 'cardflavour.noor.b', 'intro.14.c'], face: 'own' }
  },
  memo: {}
};
function cardFlavourOn() {
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + CARDFLAVOUR.addr + '=([^&#]*)').exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(CARDFLAVOUR.addr);
}
function cardFlavourCard(L) {
  const F = L && L.kind === 'card' ? CARDFLAVOUR.cards[L.id] : null;
  if (!F || !Array.isArray(L.lines) || F.lines.length !== L.lines.length || !cardFlavourOn()) return L;   // (the same number of captions: the beat's times are its own)
  const M = CARDFLAVOUR.memo[L.id]; if (M && M.src === L) return M.out;
  const out = Object.assign({}, L, { lines: F.lines.slice(), flavour: F.face || '' }); CARDFLAVOUR.memo[L.id] = { src: L, out }; return out;
}
function cardFlavourFace(L, st, p) {
  if (!L || L.flavour !== 'own' || !st || !p || typeof CREWLOOK !== 'object' || !CREWLOOK.EX || !CREWLOOK.EX[p.id]) return null;
  return { st: Object.assign({}, st, { cast8: false, cast7: false }), p: Object.assign({}, typeof CREWLOOK.who === 'function' ? CREWLOOK.who(st, p) : p, { ex: CREWLOOK.EX[p.id] }) };   // (the cast's own hair and kit, then the face: the style is told not to put the tense one back)
}
if (typeof window !== 'undefined') window.CARDFLAVOUR = CARDFLAVOUR;
