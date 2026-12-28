// ---------- Cinematic ships: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cineships (on), the row "Cinematic ships" of the N panel (group view), ?cineships=0 or ?cineships=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cineships'). With it off the game must be exactly the game without this file.
const FEAT_CINESHIPS = {
  id: 'cineships',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cineships: 'table' }) asks for the table's
  flags: {
    cineships: true,                     // Cinematic ships
  },
  rows: [{ id: 'cineships' }],
  text: {
    'camp.ui.tune.row.cineships': 'Cinematic ships',
  },
  families: [],
};
campFeature(FEAT_CINESHIPS);
