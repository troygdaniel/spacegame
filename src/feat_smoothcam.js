// ---------- Smooth camera (no pixel snapping): a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.smoothcam (on), the row "Smooth camera (no pixel snapping)" of the N panel (group view), ?smoothcam=0 or ?smoothcam=1 in the address.
// Read it with campFeatureOn('smoothcam'). With it off the game must be exactly the game without this file.
const FEAT_SMOOTHCAM = {
  id: 'smoothcam',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ smoothcam: 'table' }) asks for the table's
  flags: {
    smoothcam: true,                     // Smooth camera (no pixel snapping)
  },
  rows: [{ id: 'smoothcam' }],
  text: {
    'camp.ui.tune.row.smoothcam': 'Smooth camera (no pixel snapping)',
  },
  families: [],
};
campFeature(FEAT_SMOOTHCAM);
