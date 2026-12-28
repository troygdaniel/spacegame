// ---------- Mission 1.1: opens with a slip jump: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.m11slip (on), the row "Mission 1.1: opens with a slip jump" of the N panel (group view), ?m11slip=0 or ?m11slip=1 in the address.
// Read it with campFeatureOn('m11slip'). With it off the game must be exactly the game without this file.
const FEAT_M11SLIP = {
  id: 'm11slip',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ m11slip: 'table' }) asks for the table's
  flags: {
    m11slip: true,                       // Mission 1.1: opens with a slip jump
  },
  rows: [{ id: 'm11slip' }],
  text: {
    'camp.ui.tune.row.m11slip': 'Mission 1.1: opens with a slip jump',
  },
  families: [],
};
campFeature(FEAT_M11SLIP);
