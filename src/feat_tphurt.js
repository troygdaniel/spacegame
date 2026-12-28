// ---------- The transport shows its hurt: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.tphurt (on), the row "The transport shows its hurt" of the N panel (group view), ?tphurt=0 or ?tphurt=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('tphurt'). With it off the game must be exactly the game without this file.
const FEAT_TPHURT = {
  id: 'tphurt',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ tphurt: 'table' }) asks for the table's
  flags: {
    tphurt: true,                        // The transport shows its hurt
  },
  rows: [{ id: 'tphurt' }],
  text: {
    'camp.ui.tune.row.tphurt': 'The transport shows its hurt',
  },
  families: [],
};
campFeature(FEAT_TPHURT);
