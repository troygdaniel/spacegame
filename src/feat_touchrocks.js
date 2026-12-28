// ---------- Rocks you could touch: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.touchrocks (on), the row "Rocks you could touch" of the N panel (group view), ?touchrocks=0 or ?touchrocks=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('touchrocks'). With it off the game must be exactly the game without this file.
const FEAT_TOUCHROCKS = {
  id: 'touchrocks',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ touchrocks: 'table' }) asks for the table's
  flags: {
    touchrocks: true,                    // Rocks you could touch
  },
  rows: [{ id: 'touchrocks' }],
  text: {
    'camp.ui.tune.row.touchrocks': 'Rocks you could touch',
  },
  families: [],
};
campFeature(FEAT_TOUCHROCKS);
