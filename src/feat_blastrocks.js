// ---------- Blasts light the rocks: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.blastrocks (on), the row "Blasts light the rocks" of the N panel (group view), ?blastrocks=0 or ?blastrocks=1 in the address; it counts only while 'touchrocks' is on too.
// Read it with campFeatureOn('blastrocks'). With it off the game must be exactly the game without this file.
const FEAT_BLASTROCKS = {
  id: 'blastrocks',
  group: 'view',
  master: 'touchrocks',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ blastrocks: 'table' }) asks for the table's
  flags: {
    blastrocks: true,                    // Blasts light the rocks
  },
  rows: [{ id: 'blastrocks' }],
  text: {
    'camp.ui.tune.row.blastrocks': 'Blasts light the rocks',
  },
  families: [],
};
campFeature(FEAT_BLASTROCKS);
