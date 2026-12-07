// ---------- The characters' exchanges: the rows (card space-game-chatter-engine; the design is docs/characters.html; the engine is src/campxchat.js) ----------
// One row a moment. Shown only: the words are the keys of content/text/campxchat*.md, never recorded and never spoken. The row's shape and the moments it can wait for are in the header of src/campxchat.js:
//   { id, mission: '1.1' to '3.3' or '*', surface: 'flight' (the default) | 'won' | 'lost' | 'ending' | 'ready' | 'title', on: { ev, ... }, lines: [[who, key], ...] }   who: 'hale' | 'noor' | 'pim' | 'arjun'
// Each row is used once a mission; no line is over 12 words, no row over 3 lines (tests/campxchat.mjs holds every row to it, and to its keys having words). The 38 exchanges of the page (35 of them one for each mission's moments, the won card, the ending and the two losses), the title's nine lines and the ready room's four exchanges (card space-game-chatter-content; the title and ready-room lines are written for the card, in the characters' voices).
const CHATX_EXCHANGES = [
  { id: 'c11-quiet', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c11-quiet.1'], ['hale', 'camp.xc.c11-quiet.2']] },   // A long quiet stretch (the first 30 s)
  { id: 'c11-noor-kill', mission: '1.1', on: { ev: 'kill', who: 'noor', nth: 1 }, lines: [['noor', 'camp.xc.c11-noor-kill.1'], ['hale', 'camp.xc.c11-noor-kill.2']] },   // Noor's first kill
  { id: 'c11-take-pim', mission: '1.1', on: { ev: 'take', who: 'pim', nth: 1 }, lines: [['pim', 'camp.xc.c11-take-pim.1'], ['arjun', 'camp.xc.c11-take-pim.2']] },   // You take Pim's stick
  { id: 'c11-won', mission: '1.1', surface: 'won', lines: [['hale', 'camp.xc.c11-won.1'], ['arjun', 'camp.xc.c11-won.2']] },   // Won
  { id: 'c12-distress', mission: '1.2', on: { ev: 'say', key: 'camp.say.distress' }, lines: [['pim', 'camp.xc.c12-distress.1'], ['hale', 'camp.xc.c12-distress.2']] },   // A miner calls for help
  { id: 'c12-pim-hit', mission: '1.2', on: { ev: 'hit', who: 'pim', nth: 1 }, lines: [['pim', 'camp.xc.c12-pim-hit.1'], ['noor', 'camp.xc.c12-pim-hit.2']] },   // Pim is hit
  { id: 'c12-quiet', mission: '1.2', on: { ev: 'quiet' }, lines: [['noor', 'camp.xc.c12-quiet.1'], ['arjun', 'camp.xc.c12-quiet.2']] },   // A long quiet stretch
  { id: 'c12-won', mission: '1.2', surface: 'won', lines: [['pim', 'camp.xc.c12-won.1'], ['hale', 'camp.xc.c12-won.2']] },   // Won
  { id: 'c13-aliens', mission: '1.3', on: { ev: 'wave', i: 5 }, lines: [['noor', 'camp.xc.c13-aliens.1'], ['arjun', 'camp.xc.c13-aliens.2'], ['hale', 'camp.xc.c13-aliens.3']] },   // The first aliens arrive
  { id: 'c13-near-noor', mission: '1.3', on: { ev: 'near', who: 'noor' }, lines: [['noor', 'camp.xc.c13-near-noor.1'], ['hale', 'camp.xc.c13-near-noor.2']] },   // A near miss on Noor
  { id: 'c13-take-noor', mission: '1.3', on: { ev: 'take', who: 'noor', nth: 1 }, lines: [['noor', 'camp.xc.c13-take-noor.1']] },   // You take Noor's stick
  { id: 'c13-won', mission: '1.3', surface: 'won', lines: [['hale', 'camp.xc.c13-won.1'], ['noor', 'camp.xc.c13-won.2']] },   // Won
  { id: 'c21-quiet', mission: '2.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c21-quiet.1'], ['arjun', 'camp.xc.c21-quiet.2']] },   // A long quiet stretch after arriving
  { id: 'c21-cache', mission: '2.1', on: { ev: 'guardseen' }, lines: [['noor', 'camp.xc.c21-cache.1']] },   // The guarded cache is seen
  { id: 'c21-pim-kill', mission: '2.1', on: { ev: 'kill', who: 'pim', nth: 1 }, lines: [['pim', 'camp.xc.c21-pim-kill.1'], ['noor', 'camp.xc.c21-pim-kill.2']] },   // Pim's first kill here
  { id: 'c21-won', mission: '2.1', surface: 'won', lines: [['hale', 'camp.xc.c21-won.1'], ['pim', 'camp.xc.c21-won.2'], ['noor', 'camp.xc.c21-won.3']] },   // Won
  { id: 'c22-runner', mission: '2.2', on: { ev: 'runner' }, lines: [['arjun', 'camp.xc.c22-runner.1'], ['noor', 'camp.xc.c22-runner.2'], ['hale', 'camp.xc.c22-runner.3']] },   // The last guard runs
  { id: 'c22-hull60', mission: '2.2', on: { ev: 'hull', below: 0.6 }, lines: [['arjun', 'camp.xc.c22-hull60.1'], ['hale', 'camp.xc.c22-hull60.2']] },   // The cruiser's hull drops under 60 percent
  { id: 'c22-take-hale', mission: '2.2', on: { ev: 'take', who: 'hale', nth: 1 }, lines: [['hale', 'camp.xc.c22-take-hale.1']] },   // You take Hale's stick
  { id: 'c22-won', mission: '2.2', surface: 'won', lines: [['noor', 'camp.xc.c22-won.1'], ['pim', 'camp.xc.c22-won.2'], ['noor', 'camp.xc.c22-won.3']] },   // Won
  { id: 'c23-hold', mission: '2.3', on: { ev: 'say', key: 'camp.say.relicon' }, lines: [['arjun', 'camp.xc.c23-hold.1'], ['hale', 'camp.xc.c23-hold.2']] },   // The hold begins
  { id: 'c23-quiet', mission: '2.3', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c23-quiet.1'], ['arjun', 'camp.xc.c23-quiet.2']] },   // A quiet moment in the hold
  { id: 'c23-near-pim', mission: '2.3', on: { ev: 'near', who: 'pim' }, lines: [['pim', 'camp.xc.c23-near-pim.1'], ['hale', 'camp.xc.c23-near-pim.2']] },   // A near miss on Pim
  { id: 'c23-won', mission: '2.3', surface: 'won', lines: [['arjun', 'camp.xc.c23-won.1'], ['noor', 'camp.xc.c23-won.2'], ['arjun', 'camp.xc.c23-won.3']] },   // Won
  { id: 'c31-arrive', mission: '3.1', on: { ev: 'arrive' }, lines: [['hale', 'camp.xc.c31-arrive.1'], ['noor', 'camp.xc.c31-arrive.2']] },   // Arriving
  { id: 'c31-scout', mission: '3.1', on: { ev: 'scout', k: 1 }, lines: [['pim', 'camp.xc.c31-scout.1'], ['hale', 'camp.xc.c31-scout.2']] },   // A fighter scouts a ring
  { id: 'c31-quiet', mission: '3.1', on: { ev: 'quiet' }, lines: [['noor', 'camp.xc.c31-quiet.1'], ['hale', 'camp.xc.c31-quiet.2']] },   // A long quiet stretch
  { id: 'c31-won', mission: '3.1', surface: 'won', lines: [['arjun', 'camp.xc.c31-won.1'], ['pim', 'camp.xc.c31-won.2'], ['arjun', 'camp.xc.c31-won.3']] },   // Won
  { id: 'c32-tower-noor', mission: '3.2', on: { ev: 'towerlock', who: 'noor' }, lines: [['noor', 'camp.xc.c32-tower-noor.1'], ['hale', 'camp.xc.c32-tower-noor.2']] },   // A tower turns on Noor
  { id: 'c32-noor-hit', mission: '3.2', on: { ev: 'hit', who: 'noor', nth: 1 }, lines: [['noor', 'camp.xc.c32-noor-hit.1'], ['pim', 'camp.xc.c32-noor-hit.2']] },   // Noor is hit
  { id: 'c32-won', mission: '3.2', surface: 'won', lines: [['hale', 'camp.xc.c32-won.1'], ['noor', 'camp.xc.c32-won.2']] },   // Won
  { id: 'c33-start', mission: '3.3', on: { ev: 'arrive' }, lines: [['hale', 'camp.xc.c33-start.1'], ['pim', 'camp.xc.c33-start.2']] },   // The start
  { id: 'c33-tower-pim', mission: '3.3', on: { ev: 'towerdown', who: 'pim' }, lines: [['noor', 'camp.xc.c33-tower-pim.1'], ['pim', 'camp.xc.c33-tower-pim.2'], ['noor', 'camp.xc.c33-tower-pim.3']] },   // A tower falls to Pim
  { id: 'c33-hull30', mission: '3.3', on: { ev: 'hull', below: 0.3 }, lines: [['arjun', 'camp.xc.c33-hull30.1'], ['hale', 'camp.xc.c33-hull30.2']] },   // The cruiser's hull drops under 30 percent
  { id: 'c33-won', mission: '3.3', surface: 'won', lines: [['arjun', 'camp.xc.c33-won.1'], ['hale', 'camp.xc.c33-won.2'], ['arjun', 'camp.xc.c33-won.3']] },   // Won
  { id: 'ending', mission: '3.3', surface: 'ending', lines: [['noor', 'camp.xc.ending.1'], ['pim', 'camp.xc.ending.2']] },   // The ending is shown
  { id: 'lost', mission: '*', surface: 'lost', on: { ev: 'lost', cruiser: false }, lines: [['hale', 'camp.xc.lost.1']] },   // Lost
  { id: 'lost-cruiser', mission: '*', surface: 'lost', on: { ev: 'lost', cruiser: true }, lines: [['arjun', 'camp.xc.lost-cruiser.1']] },   // Lost, the cruiser gone
  { id: 't11', mission: '1.1', surface: 'title', lines: [['hale', 'camp.xc.t11.1']] },   // the title line
  { id: 't12', mission: '1.2', surface: 'title', lines: [['pim', 'camp.xc.t12.1']] },   // the title line
  { id: 't13', mission: '1.3', surface: 'title', lines: [['noor', 'camp.xc.t13.1']] },   // the title line
  { id: 't21', mission: '2.1', surface: 'title', lines: [['arjun', 'camp.xc.t21.1']] },   // the title line
  { id: 't22', mission: '2.2', surface: 'title', lines: [['noor', 'camp.xc.t22.1']] },   // the title line
  { id: 't23', mission: '2.3', surface: 'title', lines: [['arjun', 'camp.xc.t23.1']] },   // the title line
  { id: 't31', mission: '3.1', surface: 'title', lines: [['hale', 'camp.xc.t31.1']] },   // the title line
  { id: 't32', mission: '3.2', surface: 'title', lines: [['noor', 'camp.xc.t32.1']] },   // the title line
  { id: 't33', mission: '3.3', surface: 'title', lines: [['pim', 'camp.xc.t33.1']] },   // the title line
  { id: 'ready-perfect', mission: '*', surface: 'ready', on: { ev: 'ready', last: 'perfect' }, lines: [['hale', 'camp.xc.ready-perfect.1'], ['noor', 'camp.xc.ready-perfect.2']] },   // the ready room
  { id: 'ready-lostpilot', mission: '*', surface: 'ready', on: { ev: 'ready', last: 'lostpilot' }, lines: [['hale', 'camp.xc.ready-lostpilot.1'], ['arjun', 'camp.xc.ready-lostpilot.2']] },   // the ready room
  { id: 'ready-loss', mission: '*', surface: 'ready', on: { ev: 'ready', last: 'loss' }, lines: [['hale', 'camp.xc.ready-loss.1'], ['pim', 'camp.xc.ready-loss.2']] },   // the ready room
  { id: 'ready-win', mission: '*', surface: 'ready', on: { ev: 'ready', last: 'win' }, lines: [['noor', 'camp.xc.ready-win.1'], ['pim', 'camp.xc.ready-win.2']] },   // the ready room
  // the wingmen's banter (card space-game-wingmen-talk-back, src/campbarks.js, docs/WINGMEN.md): wing: true, so each exists only while Wingman chatter is on; the briefing, each other, the last mission
  { id: 'wing-ready-snacks', mission: '*', surface: 'ready', wing: true, on: { ev: 'ready', last: 'win' }, lines: [['pim', 'camp.bark.ready.snacks.1'], ['noor', 'camp.bark.ready.snacks.2'], ['pim', 'camp.bark.ready.snacks.3']] },
  { id: 'wing-ready-suit', mission: '*', surface: 'ready', wing: true, on: { ev: 'ready', last: 'perfect' }, lines: [['noor', 'camp.bark.ready.suit.1'], ['pim', 'camp.bark.ready.suit.2']] },
  { id: 'wing-ready-mostly', mission: '*', surface: 'ready', wing: true, on: { ev: 'ready', last: 'win' }, lines: [['noor', 'camp.bark.ready.mostly.1'], ['pim', 'camp.bark.ready.mostly.2'], ['noor', 'camp.bark.ready.mostly.3']] },
  { id: 'wing-ready-again', mission: '*', surface: 'ready', wing: true, on: { ev: 'ready', last: 'loss' }, lines: [['pim', 'camp.bark.ready.again.1'], ['noor', 'camp.bark.ready.again.2']] }
];
