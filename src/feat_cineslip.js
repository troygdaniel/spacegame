// ---------- Cinematic slip drive: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cineslip (on), the row "Cinematic slip drive" of the N panel (group view), ?cineslip=0 or ?cineslip=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cineslip'). With it off the game must be exactly the game without this file.
const FEAT_CINESLIP = {
  id: 'cineslip',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cineslip: 'table' }) asks for the table's
  flags: {
    cineslip: true,                      // Cinematic slip drive
  },
  rows: [{ id: 'cineslip' }],
  text: {
    'camp.ui.tune.row.cineslip': 'Cinematic slip drive',
  },
  families: [],
};
campFeature(FEAT_CINESLIP);
