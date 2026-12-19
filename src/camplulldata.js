// ---------- RADIO CHATTER IN THE DEAD AIR: THE ROWS (Troy, 18 Dec 2026; the rules are src/camplull.js). PRIVATE: PLAY LANE ONLY ----------
// *** DRAFTS FOR TROY TO APPROVE OR REWRITE. Text only: nothing here is recorded. The words are content/text/camplull.md, a line's key is camp.lull.<row id>.<its number>. ***
// A row: { id, mission: 'm1' | 'm2' | 'm3', kind, lines: [[who, key], ...], light?, needs? }
//   kind 'beat'   a character moment in a long lull, said in the part of the mission it belongs to: phase (src/camplull.js campLullPhase). In a part, the rows are said in the order they stand here, each when all of it fits
//                 before the story's next scene. They are drawn from the corridor scenes (src/corrscripts.js) and the briefings: nothing here says more of anyone's past than those already do.
//   kind 'react'  what just happened: on { ev, who? }. ev: hurt (who: that pilot's hull was hit; hale: his is under 60 percent), kill (who made it), runcaught / rungone (the runner), rockpass / rockhit (the rocks),
//                 exposed (the cruiser left the transport), mend (he was mended beside the cruiser), freighter (the transport is under 60 percent), clear (the last mercenary is down)
//   phases        (a react row) the parts of the mission it may be said in; none: any. A joke is kept out of the parts where it would be wrong (the President ambushed, the way out of Mission 3)
//   light: true   a joke: not said for a minute after one of ours is lost          needs   'pimaway' | 'pimhere' | 'guarding' (the cruiser is back on the transport) | 'nearcruiser' (he is still beside her)
//   who           hale, noor, pim, arjun (the cruiser), vance (escort lead), deck (Deck Control)
// No line over 14 words, no row over 4 lines (campLullCheck; tests/camplull.mjs).
const CAMPLULL_ROWS = [
  // ===== MISSION 1 =====
  // the flight out, before the road's talk (12 s): corridor scene 1.1-e (Pim, Ceres ahead)
  { id: 'm1-ceres', mission: 'm1', kind: 'beat', phase: 'out', light: true, lines: [['pim', 'camp.lull.m1-ceres.1'], ['hale', 'camp.lull.m1-ceres.2'], ['pim', 'camp.lull.m1-ceres.3'], ['noor', 'camp.lull.m1-ceres.4']] },
  // between the road's talk and the miner's call (6 s): corridor scene 1.1-b (Noor and the Moon)
  { id: 'm1-moon', mission: 'm1', kind: 'beat', phase: 'out', lines: [['pim', 'camp.lull.m1-moon.1'], ['noor', 'camp.lull.m1-moon.2']] },
  // Pim has gone to the miner, before the ambush (5 s)
  { id: 'm1-solo', mission: 'm1', kind: 'beat', phase: 'pimaway', needs: 'pimaway', lines: [['noor', 'camp.lull.m1-solo.1'], ['hale', 'camp.lull.m1-solo.2']] },
  // what just happened
  { id: 'm1-hurt-hale', mission: 'm1', kind: 'react', on: { ev: 'hurt', who: 'hale' }, lines: [['noor', 'camp.lull.m1-hurt-hale.1'], ['hale', 'camp.lull.m1-hurt-hale.2'], ['arjun', 'camp.lull.m1-hurt-hale.3']] },
  { id: 'm1-hurt-noor', mission: 'm1', kind: 'react', on: { ev: 'hurt', who: 'noor' }, lines: [['hale', 'camp.lull.m1-hurt-noor.1'], ['noor', 'camp.lull.m1-hurt-noor.2']] },
  { id: 'm1-hurt-pim', mission: 'm1', kind: 'react', on: { ev: 'hurt', who: 'pim' }, light: true, lines: [['pim', 'camp.lull.m1-hurt-pim.1'], ['noor', 'camp.lull.m1-hurt-pim.2']] },
  { id: 'm1-runcaught', mission: 'm1', kind: 'react', on: { ev: 'runcaught' }, lines: [['noor', 'camp.lull.m1-runcaught.1'], ['hale', 'camp.lull.m1-runcaught.2']] },
  { id: 'm1-rungone', mission: 'm1', kind: 'react', on: { ev: 'rungone' }, lines: [['hale', 'camp.lull.m1-rungone.1'], ['noor', 'camp.lull.m1-rungone.2']] },
  { id: 'm1-exposed', mission: 'm1', kind: 'react', on: { ev: 'exposed' }, needs: 'guarding', lines: [['vance', 'camp.lull.m1-exposed.1'], ['arjun', 'camp.lull.m1-exposed.2']] },
  { id: 'm1-freighter', mission: 'm1', kind: 'react', on: { ev: 'freighter' }, lines: [['vance', 'camp.lull.m1-freighter.1'], ['hale', 'camp.lull.m1-freighter.2']] },
  { id: 'm1-mend', mission: 'm1', kind: 'react', on: { ev: 'mend' }, needs: 'nearcruiser', lines: [['deck', 'camp.lull.m1-mend.1'], ['hale', 'camp.lull.m1-mend.2']] },
  { id: 'm1-rockhit', mission: 'm1', kind: 'react', on: { ev: 'rockhit' }, light: true, lines: [['arjun', 'camp.lull.m1-rockhit.1'], ['hale', 'camp.lull.m1-rockhit.2']] },
  { id: 'm1-rockpass', mission: 'm1', kind: 'react', on: { ev: 'rockpass' }, light: true, lines: [['noor', 'camp.lull.m1-rockpass.1'], ['hale', 'camp.lull.m1-rockpass.2']] },
  { id: 'm1-kill-hale', mission: 'm1', kind: 'react', on: { ev: 'kill', who: 'hale' }, light: true, lines: [['noor', 'camp.lull.m1-kill-hale.1'], ['hale', 'camp.lull.m1-kill-hale.2']] },
  { id: 'm1-kill-noor', mission: 'm1', kind: 'react', on: { ev: 'kill', who: 'noor' }, light: true, lines: [['hale', 'camp.lull.m1-kill-noor.1'], ['noor', 'camp.lull.m1-kill-noor.2']] },
  { id: 'm1-kill-pim', mission: 'm1', kind: 'react', on: { ev: 'kill', who: 'pim' }, light: true, lines: [['pim', 'camp.lull.m1-kill-pim.1'], ['noor', 'camp.lull.m1-kill-pim.2']] },
  { id: 'm1-clear', mission: 'm1', kind: 'react', on: { ev: 'clear' }, lines: [['noor', 'camp.lull.m1-clear.1']] },
  // ===== MISSION 2 =====
  // at Ceres, after Vance's talk and before the raid (14 s): the ready room after 1.1 ("Do we salute you now?")
  { id: 'm2-admiral', mission: 'm2', kind: 'beat', phase: 'ceres', light: true, lines: [['pim', 'camp.lull.m2-admiral.1'], ['hale', 'camp.lull.m2-admiral.2'], ['pim', 'camp.lull.m2-admiral.3'], ['noor', 'camp.lull.m2-admiral.4']] },
  // the President has left with her two escorts, before the mayday (about 29 s): corridor scene 1.1-d (Vance, and what just happened), then 1.1-e (Pim and the claim crews)
  { id: 'm2-blake', mission: 'm2', kind: 'beat', phase: 'leaves', lines: [['pim', 'camp.lull.m2-blake.1'], ['noor', 'camp.lull.m2-blake.2'], ['pim', 'camp.lull.m2-blake.3']] },
  { id: 'm2-claims', mission: 'm2', kind: 'beat', phase: 'leaves', light: true, lines: [['noor', 'camp.lull.m2-claims.1'], ['pim', 'camp.lull.m2-claims.2']] },
  // what just happened
  { id: 'm2-hurt-hale', mission: 'm2', kind: 'react', on: { ev: 'hurt', who: 'hale' }, lines: [['arjun', 'camp.lull.m2-hurt-hale.1'], ['hale', 'camp.lull.m2-hurt-hale.2']] },
  { id: 'm2-hurt-noor', mission: 'm2', kind: 'react', phases: ['ceres', 'raid', 'volley', 'clue1', 'clue2'], on: { ev: 'hurt', who: 'noor' }, light: true, lines: [['pim', 'camp.lull.m2-hurt-noor.1'], ['noor', 'camp.lull.m2-hurt-noor.2']] },
  { id: 'm2-hurt-pim', mission: 'm2', kind: 'react', phases: ['ceres', 'raid', 'volley', 'clue1', 'clue2'], on: { ev: 'hurt', who: 'pim' }, light: true, lines: [['noor', 'camp.lull.m2-hurt-pim.1'], ['pim', 'camp.lull.m2-hurt-pim.2']] },
  { id: 'm2-kill-hale', mission: 'm2', kind: 'react', phases: ['ceres', 'raid', 'volley', 'clue1', 'clue2'], on: { ev: 'kill', who: 'hale' }, light: true, lines: [['pim', 'camp.lull.m2-kill-hale.1'], ['hale', 'camp.lull.m2-kill-hale.2']] },
  // ===== MISSION 3 =====
  // in the rings behind Noor, after the first talk (9 s) and after "I read." (about 19 s)
  { id: 'm3-saturn', mission: 'm3', kind: 'beat', phase: 'ring1', lines: [['pim', 'camp.lull.m3-saturn.1'], ['hale', 'camp.lull.m3-saturn.2']] },
  { id: 'm3-book', mission: 'm3', kind: 'beat', phase: 'ring1', light: true, lines: [['pim', 'camp.lull.m3-book.1'], ['noor', 'camp.lull.m3-book.2'], ['pim', 'camp.lull.m3-book.3'], ['hale', 'camp.lull.m3-book.4']] },
  // on to the station, the patrol gone (about 29 s): corridor scene 1.1-d ("Quiet meant we were fine.")
  { id: 'm3-quiet', mission: 'm3', kind: 'beat', phase: 'ring2', lines: [['pim', 'camp.lull.m3-quiet.1'], ['noor', 'camp.lull.m3-quiet.2'], ['vance', 'camp.lull.m3-quiet.3']] },
  // what just happened
  { id: 'm3-hurt-noor', mission: 'm3', kind: 'react', on: { ev: 'hurt', who: 'noor' }, lines: [['pim', 'camp.lull.m3-hurt-noor.1'], ['noor', 'camp.lull.m3-hurt-noor.2']] },
  { id: 'm3-hurt-pim', mission: 'm3', kind: 'react', on: { ev: 'hurt', who: 'pim' }, lines: [['noor', 'camp.lull.m3-hurt-pim.1'], ['pim', 'camp.lull.m3-hurt-pim.2']] },
  { id: 'm3-kill-hale', mission: 'm3', kind: 'react', phases: ['ring1', 'hide', 'ring2'], on: { ev: 'kill', who: 'hale' }, light: true, lines: [['pim', 'camp.lull.m3-kill-hale.1'], ['hale', 'camp.lull.m3-kill-hale.2']] }
];
