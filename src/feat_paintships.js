// ---------- Painted ships: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.paintships (on), the row "Painted ships" of the N panel (group view), ?paintships=0 or ?paintships=1 in the address.
// Read it with campFeatureOn('paintships'). With it off the game must be exactly the game without this file.
const FEAT_PAINTSHIPS = {
  id: 'paintships',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ paintships: 'table' }) asks for the table's
  flags: {
    paintships: true,                    // Painted ships
  },
  rows: [{ id: 'paintships' }],
  text: {
    'camp.ui.tune.row.paintships': 'Painted ships',
  },
  families: [],
};
campFeature(FEAT_PAINTSHIPS);
