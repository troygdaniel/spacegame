// ---------- Cinematic backdrop: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cinebg (on), the row "Cinematic backdrop" of the N panel (group view), ?cinebg=0 or ?cinebg=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cinebg'). With it off the game must be exactly the game without this file.
const FEAT_CINEBG = {
  id: 'cinebg',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cinebg: 'table' }) asks for the table's
  flags: {
    cinebg: true,                        // Cinematic backdrop
  },
  rows: [{ id: 'cinebg' }],
  text: {
    'camp.ui.tune.row.cinebg': 'Cinematic backdrop',
  },
  families: [],
};
campFeature(FEAT_CINEBG);
