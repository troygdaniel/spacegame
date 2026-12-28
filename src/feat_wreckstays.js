// ---------- The wreckage stays: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.wreckstays (on), the row "The wreckage stays" of the N panel (group view), ?wreckstays=0 or ?wreckstays=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('wreckstays'). With it off the game must be exactly the game without this file.
const FEAT_WRECKSTAYS = {
  id: 'wreckstays',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ wreckstays: 'table' }) asks for the table's
  flags: {
    wreckstays: true,                    // The wreckage stays
  },
  rows: [{ id: 'wreckstays' }],
  text: {
    'camp.ui.tune.row.wreckstays': 'The wreckage stays',
  },
  families: [],
};
campFeature(FEAT_WRECKSTAYS);
