// ---------- Hits you can read: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.readhits (on), the row "Hits you can read" of the N panel (group view), ?readhits=0 or ?readhits=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('readhits'). With it off the game must be exactly the game without this file.
const FEAT_READHITS = {
  id: 'readhits',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ readhits: 'table' }) asks for the table's
  flags: {
    readhits: true,                      // Hits you can read
  },
  rows: [{ id: 'readhits' }],
  text: {
    'camp.ui.tune.row.readhits': 'Hits you can read',
  },
  families: [],
};
campFeature(FEAT_READHITS);
