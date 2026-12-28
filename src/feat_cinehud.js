// ---------- Cinematic HUD: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.cinehud (on), the row "Cinematic HUD" of the N panel (group view), ?cinehud=0 or ?cinehud=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('cinehud'). With it off the game must be exactly the game without this file.
const FEAT_CINEHUD = {
  id: 'cinehud',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ cinehud: 'table' }) asks for the table's
  flags: {
    cinehud: true,                       // Cinematic HUD
  },
  rows: [{ id: 'cinehud' }],
  text: {
    'camp.ui.tune.row.cinehud': 'Cinematic HUD',
  },
  families: [],
};
campFeature(FEAT_CINEHUD);
