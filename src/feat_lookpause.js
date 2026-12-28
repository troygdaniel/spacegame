// ---------- The pause page in the comic look: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lookpause (on), the row "The pause page in the comic look" of the N panel (group view), ?lookpause=0 or ?lookpause=1 in the address; it counts only while 'cinema' is on too.
// Read it with campFeatureOn('lookpause'). With it off the game must be exactly the game without this file.
const FEAT_LOOKPAUSE = {
  id: 'lookpause',
  group: 'view',
  master: 'cinema',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lookpause: 'table' }) asks for the table's
  flags: {
    lookpause: true,                     // The pause page in the comic look
  },
  rows: [{ id: 'lookpause' }],
  text: {
    'camp.ui.tune.row.lookpause': 'The pause page in the comic look',
  },
  families: [],
};
campFeature(FEAT_LOOKPAUSE);
