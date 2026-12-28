// ---------- An old wreck in the belt: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.oldwreck (on), the row "An old wreck in the belt" of the N panel (group view), ?oldwreck=0 or ?oldwreck=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('oldwreck'). With it off the game must be exactly the game without this file.
const FEAT_OLDWRECK = {
  id: 'oldwreck',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ oldwreck: 'table' }) asks for the table's
  flags: {
    oldwreck: true,                      // An old wreck in the belt
  },
  rows: [{ id: 'oldwreck' }],
  text: {
    'camp.ui.tune.row.oldwreck': 'An old wreck in the belt',
  },
  families: [],
};
campFeature(FEAT_OLDWRECK);
