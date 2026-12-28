// ---------- Enemies go down in stages: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.stagedkill (on), the row "Enemies go down in stages" of the N panel (group view), ?stagedkill=0 or ?stagedkill=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('stagedkill'). With it off the game must be exactly the game without this file.
const FEAT_STAGEDKILL = {
  id: 'stagedkill',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ stagedkill: 'table' }) asks for the table's
  flags: {
    stagedkill: true,                    // Enemies go down in stages
  },
  rows: [{ id: 'stagedkill' }],
  text: {
    'camp.ui.tune.row.stagedkill': 'Enemies go down in stages',
  },
  families: [],
};
campFeature(FEAT_STAGEDKILL);
