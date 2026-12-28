// ---------- Opening jump leaves Earth behind: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.slipsky (on), the row "Opening jump leaves Earth behind" of the N panel (group view), ?slipsky=0 or ?slipsky=1 in the address.
// Read it with campFeatureOn('slipsky'). With it off the game must be exactly the game without this file.
const FEAT_SLIPSKY = {
  id: 'slipsky',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ slipsky: 'table' }) asks for the table's
  flags: {
    slipsky: true,                       // Opening jump leaves Earth behind
  },
  rows: [{ id: 'slipsky' }],
  text: {
    'camp.ui.tune.row.slipsky': 'Opening jump leaves Earth behind',
  },
  families: [],
};
campFeature(FEAT_SLIPSKY);
