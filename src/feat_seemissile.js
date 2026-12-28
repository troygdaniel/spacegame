// ---------- Missiles you can follow: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.seemissile (on), the row "Missiles you can follow" of the N panel (group view), ?seemissile=0 or ?seemissile=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('seemissile'). With it off the game must be exactly the game without this file.
const FEAT_SEEMISSILE = {
  id: 'seemissile',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ seemissile: 'table' }) asks for the table's
  flags: {
    seemissile: true,                    // Missiles you can follow
  },
  rows: [{ id: 'seemissile' }],
  text: {
    'camp.ui.tune.row.seemissile': 'Missiles you can follow',
  },
  families: [],
};
campFeature(FEAT_SEEMISSILE);
