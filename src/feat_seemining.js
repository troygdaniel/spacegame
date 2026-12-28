// ---------- Mining you can watch: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.seemining (on), the row "Mining you can watch" of the N panel (group view), ?seemining=0 or ?seemining=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('seemining'). With it off the game must be exactly the game without this file.
const FEAT_SEEMINING = {
  id: 'seemining',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ seemining: 'table' }) asks for the table's
  flags: {
    seemining: true,                     // Mining you can watch
  },
  rows: [{ id: 'seemining' }],
  text: {
    'camp.ui.tune.row.seemining': 'Mining you can watch',
  },
  families: [],
};
campFeature(FEAT_SEEMINING);
