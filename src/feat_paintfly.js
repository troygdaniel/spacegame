// ---------- Ships bank and lean: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.paintfly (on), the row "Ships bank and lean" of the N panel (group view), ?paintfly=0 or ?paintfly=1 in the address; it counts only while 'paintships' is on too.
// Read it with campFeatureOn('paintfly'). With it off the game must be exactly the game without this file.
const FEAT_PAINTFLY = {
  id: 'paintfly',
  group: 'view',
  master: 'paintships',
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ paintfly: 'table' }) asks for the table's
  flags: {
    paintfly: true,                      // Ships bank and lean
  },
  rows: [{ id: 'paintfly' }],
  text: {
    'camp.ui.tune.row.paintfly': 'Ships bank and lean',
  },
  families: [],
};
campFeature(FEAT_PAINTFLY);
