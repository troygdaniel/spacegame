// ---------- One next mission: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.onenext (on), the row "One next mission" of the N panel (group view), ?onenext=0 or ?onenext=1 in the address.
// Read it with campFeatureOn('onenext'). With it off the game must be exactly the game without this file.
// WHAT IT IS (Troy, 27 Dec 2026, after 1.2: "i cant get to 1.3 using the mission board. clicking space - just shows the next mission, not sure if its the right one"). Two rules, one answer to "what do I fly next":
//   1. THE SAVE STANDS ON THE FIRST MISSION NEVER FLOWN (src/campaign.js campProgressFirst, at every load): a save that stood past a mission with no result (missions joined on under it, a level won when it was
//      shorter, the tune kit's skip) goes back to that mission. It is NEXT, not SKIPPED behind a later level. Results, ore, techs and credits are kept.
//   2. ONE NEXT ON EVERY SCREEN (src/camphub.js campHubOffer): what Space or Enter opens when he has chosen nothing is called NEXT on the room's card, the wall's tiles, the briefing's heading and the Missions
//      list: the mission after the one just flown, else the first never flown. Before, the mission after the one just flown was headed REPLAY when it had been flown before, while the list said NEXT elsewhere.
// Off in a node suite that does not ask for it: the suites' hand-made saves (level 2 with nothing flown in level 1) load as they were written.
const FEAT_ONENEXT = {
  id: 'onenext',
  group: 'view',
  master: null,
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ onenext: 'table' }) asks for the table's
  flags: {
    onenext: true,                       // One next mission
  },
  rows: [{ id: 'onenext' }],
  text: {
    'camp.ui.tune.row.onenext': 'One next mission',
    'scr.hub.notflown': 'Not flown',     // the Missions list: the first mission never flown, when the room's NEXT is another (src/scrhub.js scrHubPickModel)
  },
  families: [],
};
campFeature(FEAT_ONENEXT);
