// ---------- Video opening (experiment): a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.genieintro (ON; Troy, 28 Dec 2026: "default"), the row "Video opening (experiment)" of the N panel (group view), ?genieintro=0 or ?genieintro=1 in the address.
// Read it with campFeatureOn('genieintro'). With it off the game must be exactly the game without this file.
const FEAT_GENIEINTRO = {
  id: 'genieintro',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ genieintro: 'table' }) asks for the table's
  flags: {
    genieintro: true,                    // Video opening (Troy, 28 Dec 2026: "default")
  },
  rows: [{ id: 'genieintro' }],
  text: {
    'camp.ui.tune.row.genieintro': 'Video opening (experiment)',
  },
  families: [],
};
campFeature(FEAT_GENIEINTRO);
