// ---------- Ceres as a place: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.ceresplace (on), the row "Ceres as a place" of the N panel (group view), ?ceresplace=0 or ?ceresplace=1 in the address; it counts only while 'cinebg' is on too.
// Read it with campFeatureOn('ceresplace'). With it off the game must be exactly the game without this file.
const FEAT_CERESPLACE = {
  id: 'ceresplace',
  group: 'view',
  master: 'cinebg',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ ceresplace: 'table' }) asks for the table's
  flags: {
    ceresplace: true,                    // Ceres as a place
  },
  rows: [{ id: 'ceresplace' }],
  text: {
    'camp.ui.tune.row.ceresplace': 'Ceres as a place',
  },
  families: [],
};
campFeature(FEAT_CERESPLACE);
