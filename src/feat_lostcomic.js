// ---------- Mission lost as a comic page: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lostcomic (on), the row "Mission lost as a comic page" of the N panel (group view), ?lostcomic=0 or ?lostcomic=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('lostcomic'). With it off the game must be exactly the game without this file.
const FEAT_LOSTCOMIC = {
  id: 'lostcomic',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lostcomic: 'table' }) asks for the table's
  flags: {
    lostcomic: true,                     // Mission lost as a comic page
  },
  rows: [{ id: 'lostcomic' }],
  text: {
    'camp.ui.tune.row.lostcomic': 'Mission lost as a comic page',
    'lostcomic.stamp': 'Try again',          // the red stamp on the page (src/lostcomic.js)
  },
  families: [{ re: /^lostcomic\./, why: 'the mission lost comic page (src/lostcomic.js): the words of its red stamp, drawn on the page, never said' }],
};
campFeature(FEAT_LOSTCOMIC);
