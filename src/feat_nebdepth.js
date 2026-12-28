// ---------- A nebula you fly through: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.nebdepth (on), the row "A nebula you fly through" of the N panel (group view), ?nebdepth=0 or ?nebdepth=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('nebdepth'). With it off the game must be exactly the game without this file.
const FEAT_NEBDEPTH = {
  id: 'nebdepth',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ nebdepth: 'table' }) asks for the table's
  flags: {
    nebdepth: true,                      // A nebula you fly through
  },
  rows: [{ id: 'nebdepth' }],
  text: {
    'camp.ui.tune.row.nebdepth': 'A nebula you fly through',
  },
  families: [],
};
campFeature(FEAT_NEBDEPTH);
