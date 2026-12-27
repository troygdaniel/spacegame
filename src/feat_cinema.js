// ---------- Cinematic look: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cinema (on), the row "Cinematic look" of the N panel (group view), ?cinema=0 or ?cinema=1 in the address.
// Read it with campFeatureOn('cinema'). With it off the game must be exactly the game without this file.
const FEAT_CINEMA = {
  id: 'cinema',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cinema: 'table' }) asks for the table's
  flags: {
    cinema: true,                        // Cinematic look
  },
  rows: [{ id: 'cinema' }],
  text: {
    'camp.ui.tune.row.cinema': 'Cinematic look',
  },
  families: [],
};
campFeature(FEAT_CINEMA);
