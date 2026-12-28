// ---------- Camera glides back after a cinematic: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.softback (on), the row "Camera glides back after a cinematic" of the N panel (group view), ?softback=0 or ?softback=1 in the address.
// Read it with campFeatureOn('softback'). With it off the game must be exactly the game without this file.
const FEAT_SOFTBACK = {
  id: 'softback',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ softback: 'table' }) asks for the table's
  flags: {
    softback: true,                      // Camera glides back after a cinematic
  },
  rows: [{ id: 'softback' }],
  text: {
    'camp.ui.tune.row.softback': 'Camera glides back after a cinematic',
  },
  families: [],
};
campFeature(FEAT_SOFTBACK);
