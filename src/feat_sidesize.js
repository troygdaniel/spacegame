// ---------- Side sizes: ours bigger, enemies smaller: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.sidesize (on), the row "Side sizes: ours bigger, enemies smaller" of the N panel (group view), ?sidesize=0 or ?sidesize=1 in the address.
// Read it with campFeatureOn('sidesize'). With it off the game must be exactly the game without this file.
const FEAT_SIDESIZE = {
  id: 'sidesize',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ sidesize: 'table' }) asks for the table's
  flags: {
    sidesize: true,                      // Side sizes: ours bigger, enemies smaller
  },
  rows: [{ id: 'sidesize' }],
  text: {
    'camp.ui.tune.row.sidesize': 'Side sizes: ours bigger, enemies smaller',
  },
  families: [],
};
campFeature(FEAT_SIDESIZE);
