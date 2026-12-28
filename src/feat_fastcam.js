// ---------- Seen cinematic: one smooth camera move: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.fastcam (on), the row "Seen cinematic: one smooth camera move" of the N panel (group view), ?fastcam=0 or ?fastcam=1 in the address.
// Read it with campFeatureOn('fastcam'). With it off the game must be exactly the game without this file.
const FEAT_FASTCAM = {
  id: 'fastcam',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ fastcam: 'table' }) asks for the table's
  flags: {
    fastcam: true,                       // Seen cinematic: one smooth camera move
  },
  rows: [{ id: 'fastcam' }],
  text: {
    'camp.ui.tune.row.fastcam': 'Seen cinematic: one smooth camera move',
  },
  families: [],
};
campFeature(FEAT_FASTCAM);
