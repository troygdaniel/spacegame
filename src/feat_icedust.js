// ---------- Ice and dust that react: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.icedust (on), the row "Ice and dust that react" of the N panel (group view), ?icedust=0 or ?icedust=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('icedust'). With it off the game must be exactly the game without this file.
const FEAT_ICEDUST = {
  id: 'icedust',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ icedust: 'table' }) asks for the table's
  flags: {
    icedust: true,                       // Ice and dust that react
  },
  rows: [{ id: 'icedust' }],
  text: {
    'camp.ui.tune.row.icedust': 'Ice and dust that react',
  },
  families: [],
};
campFeature(FEAT_ICEDUST);
