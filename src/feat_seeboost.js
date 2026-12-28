// ---------- A boost you can see: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.seeboost (on), the row "A boost you can see" of the N panel (group view), ?seeboost=0 or ?seeboost=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('seeboost'). With it off the game must be exactly the game without this file.
const FEAT_SEEBOOST = {
  id: 'seeboost',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ seeboost: 'table' }) asks for the table's
  flags: {
    seeboost: true,                      // A boost you can see
  },
  rows: [{ id: 'seeboost' }],
  text: {
    'camp.ui.tune.row.seeboost': 'A boost you can see',
  },
  families: [],
};
campFeature(FEAT_SEEBOOST);
