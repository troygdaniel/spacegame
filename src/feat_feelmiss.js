// ---------- Near misses you can feel: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.feelmiss (on), the row "Near misses you can feel" of the N panel (group view), ?feelmiss=0 or ?feelmiss=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('feelmiss'). With it off the game must be exactly the game without this file.
const FEAT_FEELMISS = {
  id: 'feelmiss',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ feelmiss: 'table' }) asks for the table's
  flags: {
    feelmiss: true,                      // Near misses you can feel
  },
  rows: [{ id: 'feelmiss' }],
  text: {
    'camp.ui.tune.row.feelmiss': 'Near misses you can feel',
  },
  families: [],
};
campFeature(FEAT_FEELMISS);
