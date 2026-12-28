// ---------- Alerts and pointers in the comic look: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lookalerts (on), the row "Alerts and pointers in the comic look" of the N panel (group view), ?lookalerts=0 or ?lookalerts=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('lookalerts'). With it off the game must be exactly the game without this file.
const FEAT_LOOKALERTS = {
  id: 'lookalerts',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lookalerts: 'table' }) asks for the table's
  flags: {
    lookalerts: true,                    // Alerts and pointers in the comic look
  },
  rows: [{ id: 'lookalerts' }],
  text: {
    'camp.ui.tune.row.lookalerts': 'Alerts and pointers in the comic look',
  },
  families: [],
};
campFeature(FEAT_LOOKALERTS);
