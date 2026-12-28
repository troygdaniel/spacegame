// ---------- Radio as comic panels: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lookradio (on), the row "Radio as comic panels" of the N panel (group view), ?lookradio=0 or ?lookradio=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('lookradio'). With it off the game must be exactly the game without this file.
const FEAT_LOOKRADIO = {
  id: 'lookradio',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lookradio: 'table' }) asks for the table's
  flags: {
    lookradio: true,                     // Radio as comic panels
  },
  rows: [{ id: 'lookradio' }],
  text: {
    'camp.ui.tune.row.lookradio': 'Radio as comic panels',
  },
  families: [],
};
campFeature(FEAT_LOOKRADIO);
