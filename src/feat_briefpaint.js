// ---------- Painted briefing map: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.briefpaint (on), the row "Painted briefing map" of the N panel (group view), ?briefpaint=0 or ?briefpaint=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('briefpaint'). With it off the game must be exactly the game without this file.
const FEAT_BRIEFPAINT = {
  id: 'briefpaint',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ briefpaint: 'table' }) asks for the table's
  flags: {
    briefpaint: true,                    // Painted briefing map
  },
  rows: [{ id: 'briefpaint' }],
  text: {
    'camp.ui.tune.row.briefpaint': 'Painted briefing map',
  },
  families: [],
};
campFeature(FEAT_BRIEFPAINT);
