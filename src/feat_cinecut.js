// ---------- Comic cuts between screens: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cinecut (on), the row "Comic cuts between screens" of the N panel (group view), ?cinecut=0 or ?cinecut=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cinecut'). With it off the game must be exactly the game without this file.
const FEAT_CINECUT = {
  id: 'cinecut',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cinecut: 'table' }) asks for the table's
  flags: {
    cinecut: true,                       // Comic cuts between screens
  },
  rows: [{ id: 'cinecut' }],
  text: {
    'camp.ui.tune.row.cinecut': 'Comic cuts between screens',
  },
  families: [],
};
campFeature(FEAT_CINECUT);
