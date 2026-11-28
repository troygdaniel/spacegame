// ---------- The characters' exchanges: the rows (card space-game-chatter-engine; the design is docs/characters.html; the engine is src/campxchat.js) ----------
// One row a moment. Shown only: the words are the keys of content/text/campxchat*.md, never recorded and never spoken. The row's shape and the moments it can wait for are in the header of src/campxchat.js:
//   { id, mission: '1.1' to '3.3' or '*', surface: 'flight' (the default) | 'won' | 'lost' | 'ending' | 'ready' | 'title', on: { ev, ... }, lines: [[who, key], ...] }   who: 'hale' | 'noor' | 'pim' | 'arjun'
// Each row is used once a mission; no line is over 12 words, no row over 3 lines (tests/campxchat.mjs holds every row to it, and to its keys having words). The three below are from the page and prove the engine; the content card fills the rest.
const CHATX_EXCHANGES = [
  { id: 'c11-quiet', mission: '1.1', on: { ev: 'quiet' }, lines: [['pim', 'camp.xc.c11-quiet.1'], ['hale', 'camp.xc.c11-quiet.2']] },                  // a long quiet stretch (the first 30 s)
  { id: 'c11-noor-kill', mission: '1.1', on: { ev: 'kill', who: 'noor', nth: 1 }, lines: [['noor', 'camp.xc.c11-noor-kill.1'], ['hale', 'camp.xc.c11-noor-kill.2']] }, // Noor's first kill
  { id: 'c11-take-pim', mission: '1.1', on: { ev: 'take', who: 'pim', nth: 1 }, lines: [['pim', 'camp.xc.c11-take-pim.1'], ['arjun', 'camp.xc.c11-take-pim.2']] }       // you take Pim's stick
];
