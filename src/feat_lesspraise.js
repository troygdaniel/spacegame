// ---------- Less praise: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.lesspraise (on), the row "Less praise" of the N panel (group view), ?lesspraise=0 or ?lesspraise=1 in the address.
// Read it with campFeatureOn('lesspraise'). With it off the game must be exactly the game without this file. The rule and its numbers: src/lesspraise.js (Troy, playing 1.1, 28 Dec 2026: "too many compliments .. 'nice shot hale' .. etc").
const FEAT_LESSPRAISE = {
  id: 'lesspraise',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ lesspraise: 'table' }) asks for the table's
  flags: {
    lesspraise: true,                    // a compliment on the radio is rare: at most one a mission, for a save or the won fight, none for an ordinary kill (src/lesspraise.js, LESSPRAISE; Troy, 28 Dec 2026)
  },
  rows: [{ id: 'lesspraise' }],
  text: {
    'camp.ui.tune.row.lesspraise': 'Less praise',
  },
  families: [],
};
campFeature(FEAT_LESSPRAISE);
