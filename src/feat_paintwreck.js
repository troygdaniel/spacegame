// ---------- Wreckage in the ship's own paint: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.paintwreck (on), the row "Wreckage in the ship's own paint" of the N panel (group view), ?paintwreck=0 or ?paintwreck=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('paintwreck'). With it off the game must be exactly the game without this file.
const FEAT_PAINTWRECK = {
  id: 'paintwreck',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ paintwreck: 'table' }) asks for the table's
  flags: {
    paintwreck: true,                    // Wreckage in the ship's own paint
  },
  rows: [{ id: 'paintwreck' }],
  text: {
    'camp.ui.tune.row.paintwreck': 'Wreckage in the ship\'s own paint',
  },
  families: [],
};
campFeature(FEAT_PAINTWRECK);
