// ---------- 1.1: the mercenaries come in waves: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.m11waves (on), the row "1.1: the mercenaries come in waves" of the N panel (group foes), ?m11waves=0 or ?m11waves=1 in the address.
// Read it with campFeatureOn('m11waves'). With it off the game must be exactly the game without this file. The rule and its numbers: src/m11waves.js (Troy, 28 Dec 2026: "there aren't waves. its all at once").
const FEAT_M11WAVES = {
  id: 'm11waves',
  group: 'foes',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ m11waves: 'table' }) asks for the table's
  flags: {
    m11waves: true,                      // Mission 1.1 (the lean one): the mercenaries after the hail come in four waves with a breath between, not eighteen at once (src/m11waves.js, M11WAVES)
  },
  rows: [{ id: 'm11waves' }],
  text: {
    'camp.ui.tune.row.m11waves': '1.1: the mercenaries come in waves',
  },
  families: [],
};
campFeature(FEAT_M11WAVES);
