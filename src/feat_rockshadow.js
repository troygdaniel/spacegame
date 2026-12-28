// ---------- Ships throw shadows on rocks: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.rockshadow (on), the row "Ships throw shadows on rocks" of the N panel (group view), ?rockshadow=0 or ?rockshadow=1 in the address; it counts only while 'touchrocks' is on too.
// Read it with campFeatureOn('rockshadow'). With it off the game must be exactly the game without this file.
const FEAT_ROCKSHADOW = {
  id: 'rockshadow',
  group: 'view',
  master: 'touchrocks',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ rockshadow: 'table' }) asks for the table's
  flags: {
    rockshadow: true,                    // Ships throw shadows on rocks
  },
  rows: [{ id: 'rockshadow' }],
  text: {
    'camp.ui.tune.row.rockshadow': 'Ships throw shadows on rocks',
  },
  families: [],
};
campFeature(FEAT_ROCKSHADOW);
