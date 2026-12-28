// ---------- Earth and the Moon at the start: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.homesky (on), the row "Earth and the Moon at the start" of the N panel (group view), ?homesky=0 or ?homesky=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('homesky'). With it off the game must be exactly the game without this file.
const FEAT_HOMESKY = {
  id: 'homesky',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ homesky: 'table' }) asks for the table's
  flags: {
    homesky: true,                       // Earth and the Moon at the start
  },
  rows: [{ id: 'homesky' }],
  text: {
    'camp.ui.tune.row.homesky': 'Earth and the Moon at the start',
  },
  families: [],
};
campFeature(FEAT_HOMESKY);
