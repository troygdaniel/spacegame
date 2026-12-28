// ---------- Your ship wears the damage: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.wearhull (on), the row "Your ship wears the damage" of the N panel (group view), ?wearhull=0 or ?wearhull=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('wearhull'). With it off the game must be exactly the game without this file.
const FEAT_WEARHULL = {
  id: 'wearhull',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ wearhull: 'table' }) asks for the table's
  flags: {
    wearhull: true,                      // Your ship wears the damage
  },
  rows: [{ id: 'wearhull' }],
  text: {
    'camp.ui.tune.row.wearhull': 'Your ship wears the damage',
  },
  families: [],
};
campFeature(FEAT_WEARHULL);
