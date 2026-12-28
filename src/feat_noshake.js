// ---------- No screen shake: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.noshake (on), the row "No screen shake" of the N panel (group view), ?noshake=0 or ?noshake=1 in the address.
// Read it with campFeatureOn('noshake'). With it off the game must be exactly the game without this file.
const FEAT_NOSHAKE = {
  id: 'noshake',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ noshake: 'table' }) asks for the table's
  flags: {
    noshake: true,                       // No screen shake
  },
  rows: [{ id: 'noshake' }],
  text: {
    'camp.ui.tune.row.noshake': 'No screen shake',
  },
  families: [],
};
campFeature(FEAT_NOSHAKE);
