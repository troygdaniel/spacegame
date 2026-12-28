// ---------- Saturn, close and huge: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.saturnsky (on), the row "Saturn, close and huge" of the N panel (group view), ?saturnsky=0 or ?saturnsky=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('saturnsky'). With it off the game must be exactly the game without this file.
const FEAT_SATURNSKY = {
  id: 'saturnsky',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ saturnsky: 'table' }) asks for the table's
  flags: {
    saturnsky: true,                     // Saturn, close and huge
  },
  rows: [{ id: 'saturnsky' }],
  text: {
    'camp.ui.tune.row.saturnsky': 'Saturn, close and huge',
  },
  families: [],
};
campFeature(FEAT_SATURNSKY);
