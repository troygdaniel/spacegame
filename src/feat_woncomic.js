// ---------- Mission won as a comic page: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.woncomic (on), the row "Mission won as a comic page" of the N panel (group view), ?woncomic=0 or ?woncomic=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('woncomic'). With it off the game must be exactly the game without this file.
const FEAT_WONCOMIC = {
  id: 'woncomic',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ woncomic: 'table' }) asks for the table's
  flags: {
    woncomic: true,                      // Mission won as a comic page
  },
  rows: [{ id: 'woncomic' }],
  text: {
    'camp.ui.tune.row.woncomic': 'Mission won as a comic page',
  },
  families: [],
};
campFeature(FEAT_WONCOMIC);
