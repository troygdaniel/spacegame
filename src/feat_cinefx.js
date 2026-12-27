// ---------- Cinematic blasts and shots: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cinefx (on), the row "Cinematic blasts and shots" of the N panel (group view), ?cinefx=0 or ?cinefx=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cinefx'). With it off the game must be exactly the game without this file.
const FEAT_CINEFX = {
  id: 'cinefx',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cinefx: 'table' }) asks for the table's
  flags: {
    cinefx: true,                        // Cinematic blasts and shots
  },
  rows: [{ id: 'cinefx' }],
  text: {
    'camp.ui.tune.row.cinefx': 'Cinematic blasts and shots',
  },
  families: [],
};
campFeature(FEAT_CINEFX);
