// ---------- Cleaner marks round your ship: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lookmarks (on), the row "Cleaner marks round your ship" of the N panel (group view), ?lookmarks=0 or ?lookmarks=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('lookmarks'). With it off the game must be exactly the game without this file.
const FEAT_LOOKMARKS = {
  id: 'lookmarks',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lookmarks: 'table' }) asks for the table's
  flags: {
    lookmarks: true,                     // Cleaner marks round your ship
  },
  rows: [{ id: 'lookmarks' }],
  text: {
    'camp.ui.tune.row.lookmarks': 'Cleaner marks round your ship',
  },
  families: [],
};
campFeature(FEAT_LOOKMARKS);
