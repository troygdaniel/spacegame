// ---------- MISSION 2 OF THE NEW STORY: The Envoy (card space-game-m2-envoy, 7-GEN; Troy, 8 Dec 2026; the script is mission-2-script.md in the story notes). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// It REPLACES mission 1.2 "Mine and defend" (behind CAMP.flags.m2story): the cruiser starts at Ceres, Hale flies the ship Vance gave him (the escort-looking fighter, with the Z volley that costs ore), and the whole mission is a timeline of eight beats that I own: every wave and every move is
// started by a LINE of the story or the END of one (a cue the scene table fires), and nothing begins while a scene is on stage or a fight is not over (learned on Mission 1, src/m1flow.js). The scene engine, its pause, its skip, its recordings (none yet: the lines are shown as text) and its bars are Mission 1's
// (src/m1scene.js, src/m1flow.js, src/m1acts.js); this file is the mission's data, its scene table, its raiders and its ambushers, and the slip burn to the President.
//   1 CERES       the cruiser at the docks, the wing out; the first scene (radio)
//   2 THE RAID    raiders from the east hit the miners' claim: they do not shoot the miners, they LOAD ORE and RUN; the new guns' warm-up (the first Z volley is answered by Pim)
//   3 THE CLUE    one raider has no cockpit ("like the wreck")
//   4 SHE LEAVES  the President's ship pulls out of Ceres with two escorts (Vance and Sato: the convoy `p1`, the bodyguards' kind)
//   5 THE MAYDAY  at 62 percent of her road the ambush falls on her; Hale asks Ceres for a guard on the claim and spools the slip drive
//   6 THE SWOOP   the burn: a fast visible run across the belt to her (src/m1acts.js: the same run as Mission 1's slip, here to a ship and with the fight kept where it is), then the fight on the stick; Sato is hit, Pim covers her
//   7 SAFE        the last of them breaks; the President speaks
//   8 THE RUNNER  one ship with no cockpit runs deep into the belt; the mission ends (the envoy is delivered the way Mission 1's transport is: by the story)
//   m2storyOn()   the switch      m2storyMissions(level, ms)   the level's missions with 1.2 replaced      m2storyApply(C)   at campNew: the overlay      m2storyStep(C, dt)   each tick (campTick, through m1storyStep)      m2storyHold(C, u, dt)   a ship the story flies
//   m2storyDo(C, line)   a line's order      m2storyUnit(C, who)   the ship that speaks as `who`      m2storyBeats()   the beats of the quick loop (?lab=1&quick=1&beat=m2raid ...)      m2storyQuick(C, beat)   the game put at a beat
const m2storyOn = () => typeof campFlag === 'function' && !!campFlag('m2story');
const M2STORY = {
  post: [150, 520],                                      // where the cruiser stands for the claim, px from it: clear of its rocks (in among them Hale could not get to his place beside her), the miners in her turrets' reach
  claim: [3300, -300],                                   // the east claim, px from Ceres: the miners work it, the raiders come for its ore
  rdv: { x: 9800, y: -2000, name: 'Rendezvous', hidden: true, kind: 'rock', seed: 17, r: 24 },   // where her friends wait (a place the level has only while this mission runs): the road is about 10,000 px; she flies it at 105 px a second
  road: { speed: 105, ambushLane: 0.62, ambushAhead: 1400 },
  raid: { from: [6100, 500], near: 230, load: 11, stagger: 2.2, timeout: 30, flee: [12500, 5200], gone: 7500, ore: 20 },   // where they come from (px from Ceres), how near a miner they hover, the seconds they load (each a little longer than the one before), how long the way in may take, where they run to, how far from the claim they are gone, the ore they take each
  burn: { stop: 700, ore: 120 },                          // the burn stops this far from the President's ship; the cruiser's ore at the start (a Z volley recharges for ore)
  sato: 0.22,                                             // Sato's hull as a share when she is hit
  runner: { speed: 1.3, gone: 6500, flee: [4800, 9000] }, // the runner's speed over its own top, how far from the wing it is gone, where it runs (deep into the belt: away from everything)
  names: ['Vance', 'Sato']
};
// the row: the mission that stands where 1.2 stood. The raid and the ambush are waves that start on CUES the scene table fires; nothing here comes by the road or by the clock.
M2STORY.row = {
  id: 'envoy', kind: 'escort', par: 420, hpScale: 1, dmgScale: 1, place: 'ceres', dock: 'ceres', start: 'ceres', startAt: [130, 30], m2: true,
  rocks: [{ at: [3000, -150], n: 8, spread: 300, hp: 200 }, { at: [3600, -520], n: 7, spread: 260, hp: 200 }, { at: [900, 700], n: 10, spread: 330, hp: 200 }],
  convoys: [{ id: 'p1', name: 'Envoy', say: 'camp.say.transport', at: 1e9, from: 'ceres', to: 'rdv', speed: M2STORY.road.speed }],   // (she leaves when the story says: the scene's first line sets her `at`)
  objectives: [{ type: 'deliver', n: 1, word: 'envoy' }],
  bonus: [{ id: 'hull', type: 'hull', pct: 60 }, { id: 'miners', type: 'neutrals', n: 0 }, { id: 'swift', type: 'time', secs: 420 }],
  traffic: [{ id: 'cm', kind: 'miner', at: [M2STORY.claim[0] - 140, M2STORY.claim[1] + 90], n: 3, name: 'Miner', home: 'ceres', field: [M2STORY.claim[0], M2STORY.claim[1]] },
            { id: 'eg', kind: 'bodyguard', place: 'ceres', off: [170, -130], n: 2, names: M2STORY.names.slice(), deathless: true, escort: { convoy: 'p1' } }],
  cues: [],
  waves: [{ on: { cue: 'm2raid' }, from: M2STORY.raid.from.slice(), ships: { skiff: 3, cutter: 1 }, prey: 'miners' },   // THE RAID (held by the story: they load and run)
          { on: { cue: 'm2ambush' }, ahead: M2STORY.road.ambushAhead, along: 'p1', ships: { skiff: 3, cutter: 2, brute: 1 }, goal: 'convoy:p1' }]   // THE AMBUSH on the President's road
};
// ---------- the scene table: the script's scenes as data (who, text, gap, shot, do), and WHEN each is due (the flow's conditions, src/m1flow.js: after, secs, cue, kills, clear, lane + of, test). A line's `do` is an order (m2storyDo). No recordings yet: the lines show as text ----------
M2STORY.flow = {
  silence: ['camp.say.transport', 'camp.say.convoy', 'camp.say.thanks', 'camp.say.sight', 'camp.say.pirate.run', 'camp.say.shiparrived', 'camp.say.delivered'],   // the one-line radio events the scenes replace
  fires: [],
  hostiles: C => C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !(u.m2 && u.m2.runner)),   // "no hostile" for the scenes: the runner is the story's own
  tests: {
    volley: C => (C.kills || 0) >= 1 || !!(C.cockpit && C.cockpit.lock && C.cockpit.lock.vol) || m2storyClock(C) - (C.m1.m2t.raid || 0) >= 16,   // the first kill, a volley in the air, or sixteen seconds of the raid
    loading: C => C.ships.some(u => u.m2hold && u.m2hold.kind === 'loot' && u.m2hold.st === 'load') || m2storyClock(C) - (C.m1.m2t.raid || 0) >= 24,   // a raider is loading (or the raid has gone on too long)
    arrived: C => C.m1.burn === 'done'
  },
  scenes: [
    { id: 'ceres', when: { t: 3 }, lines: [{ who: 'Vance', text: 'Admiral. I ran this past the President.', offer: true }, { who: 'Vance', text: 'My ship is yours. She is the new mark of the one you flew in the war.', gap: 0.5, offer: true }, { who: 'Hale', text: "It's been a long time since I flew one of these.", gap: 0.9 }, { who: 'Pim', text: 'You fly every single day.', gap: 0.4 }, { who: 'Vance', text: 'Not like this one, sir. She can lock six at once.', gap: 0.6 }, { who: 'Hale', text: 'Does she still rattle at high Gs?', gap: 1.4 }, { who: 'Vance', text: 'No, sir. They fixed it. Because of your reports.', gap: 0.9 }, { who: 'Pim', text: 'So? Does she rattle?', gap: 1.2 }, { who: 'Hale', text: 'Give her time.', gap: 0.3 }, { who: 'Vance', text: 'Hold the trigger and she locks six. Every shot you reload costs ore.', gap: 0.3 }, { who: 'Noor', text: "So we're looking after the miners now.", gap: 0.4 }, { who: 'Hale', text: 'We were always looking after the miners.', gap: 0.3 }, { who: 'Hale', text: "You're not flying with us?", gap: 0.8 }, { who: 'Vance', text: 'I stay with her. She moves when her friends are ready.', gap: 0.4 }] },
    { id: 'raid', when: { after: 'ceres', secs: 14 }, go: 'm2raid', lines: [{ who: 'Foreman', text: "Raiders on the east claim! They're all over us!" }, { who: 'Hale', text: 'Noor, left. Pim, with me.', gap: 0.5, do: 'wing' }, { who: 'Pim', text: 'Show us the six, old man.', gap: 0.4 }] },
    { id: 'volley', when: { after: 'raid', test: 'volley', secs: 1 }, lines: [{ who: 'Pim', text: 'Okay. That was rude.' }] },
    { id: 'clue1', when: { after: 'volley', test: 'loading', secs: 1 }, lines: [{ who: 'Noor', text: "They're not shooting at the miners. They're loading up." }] },
    { id: 'clue2', when: { after: 'clue1', clear: true, secs: 1.5 }, lines: [{ who: 'Foreman', text: 'Took the whole haul and never touched a soul.' }, { who: 'Noor', text: 'Hale, that last one had no cockpit.', gap: 0.6 }, { who: 'Arjun', text: "Same metal as the wreck. I'm logging it.", gap: 0.5 }] },
    { id: 'leaves', when: { after: 'clue2', secs: 5 }, lines: [{ who: 'President', text: 'Admiral. My friends are waiting for me. Thank you for getting me this far.', do: 'leave' }, { who: 'Hale', text: 'Take more than two escorts.', gap: 0.6 }, { who: 'President', text: 'More than two looks like an army.', gap: 0.5 }, { who: 'Vance', text: 'Look after my ship.', gap: 0.5 }, { who: 'Pim', text: 'What are you flying now?', gap: 0.4 }, { who: 'Vance', text: 'Something that rattles.', gap: 0.4 }] },
    { id: 'mayday', when: { after: 'leaves', lane: M2STORY.road.ambushLane, of: 'p1', secs: 2 }, go: 'm2ambush', lines: [{ who: 'Vance', text: 'Admiral! Ambush! They were waiting for us!', do: 'ambush' }, { who: 'Hale', text: 'Ceres, I need a guard on the east claim. Now.', gap: 0.5 }, { who: 'Ceres', text: 'Twelve minutes out.', gap: 0.5 }, { who: 'Foreman', text: "You're leaving us?", gap: 0.5 }, { who: 'Hale', text: "I'm leaving you Ceres. Hold tight.", gap: 0.5 }, { who: 'Arjun', text: 'Slip drive hot. We can be on her in twenty seconds.', gap: 0.6, do: 'burn' }] },
    { id: 'swoop1', when: { test: 'arrived', secs: 0.4 }, lines: [{ who: 'Vance', text: 'About time.' }, { who: 'Raider', text: 'For the free moons!', gap: 0.5 }, { who: 'Noor', text: 'Nobody from the moons talks like that.', gap: 0.5 }, { who: 'Vance', text: 'Your people, and you know their accent?', gap: 0.5 }, { who: 'Hale', text: "She's with me. Shoot the ones shooting.", gap: 0.5 }] },
    { id: 'swoop2', when: { after: 'swoop1', secs: 6 }, lines: [{ who: 'Pim', text: "Sato's hit! I've got the escort, cover her!", do: 'sato' }] },
    { id: 'safe', when: { after: 'swoop2', clear: true, secs: 2 }, lines: [{ who: 'President', text: 'They wanted me to believe the moons did that.' }, { who: 'Noor', text: 'Did you?', gap: 0.5 }, { who: 'President', text: 'For about a minute.', gap: 0.6 }, { who: 'Hale', text: 'Somebody wants this war, Madam President.', gap: 0.6 }, { who: 'Vance', text: 'Noor. I spoke out of turn.', gap: 0.5 }, { who: 'Noor', text: 'Yes, you did.', gap: 0.5 },
      // (Troy, 16 Dec 2026: "the envoy.. we should continue on.. no? and take her to her destinaton?": Mission 3 is that trip, and this says so)
      { who: 'Arjun', text: "Her ship won't make it to Saturn. Not on that engine.", gap: 1.2 }, { who: 'Vance', text: 'Then we turn back.', gap: 0.5 }, { who: 'President', text: "No. I'm expected.", gap: 0.6 }, { who: 'Hale', text: "Then you're riding with us.", gap: 0.9 }, { who: 'Pim', text: 'I should clean up.', gap: 0.5 }] },
    { id: 'runner', when: { after: 'safe', secs: 3 }, lines: [{ who: 'Arjun', text: 'One still running. No cockpit. Heading deep into the belt.', do: 'runner' }, { who: 'Hale', text: "What's out there?", gap: 0.6 }, { who: 'Arjun', text: 'Nothing. There is nothing out there.', gap: 0.6 }, { who: 'Hale', text: 'Then why is it in such a hurry?', gap: 0.8, do: 'end' }] }
  ]
};
// the burn: the cinematic act (bars, the stick given away, fire held) that carries the cruiser and the wing to the President in a fast visible run; its length is the run's (the long pause ends when she has stopped)
M2STORY.act = { shot: 'spool', lines: [{ pause: 2.6, do: 'spool', shot: 'spool' }, { pause: 0.3, do: 'slip', shot: 'rush' }, { pause: 60, shot: 'arrive' }] };
const m2storyClock = C => typeof campMissionClock === 'function' ? campMissionClock(C) : C.t / 1000;
// ---------- the level's missions with 1.2 replaced; the hidden place the road ends at; the overlay at campNew ----------
// THE WORDS of the mission that stands where 1.2 stood (Troy via ORCH, 8 Dec: title "The Envoy", brief "Guard the miners at Ceres. The President leaves on a quiet errand."): the keys of 1.2 are given these words while the switch is on, and their own back when it is off; the shipped content files are not touched (the story is private). A key with null is taken away (1.2 had five steps of walk-through and the Envoy has two)
M2STORY.text = {
  'camp.m.1.2.title': 'The Envoy', 'camp.m.1.2.b1': 'Guard the miners at Ceres.', 'camp.m.1.2.b2': 'The President leaves on a quiet errand.',
  'scr.m.1.2.goal': 'Guard the miners at Ceres.',
  'camp.bf.1.2.w1': 'Guard the miners at Ceres.', 'camp.bf.1.2.w2': 'The President leaves on a quiet errand.', 'camp.bf.1.2.w3': null, 'camp.bf.1.2.w4': null, 'camp.bf.1.2.w5': null,
  'scr.bf.1.2.m1': 'The east claim', 'scr.bf.1.2.m2': 'Raiders come', 'scr.bf.1.2.m3': 'The President leaves', 'scr.bf.1.2.m4': 'Stay ready',
  'camp.o.deliver.envoy': 'The envoy is safe: {got} of {need}.'
};
function m2storyText(on) {
  if (typeof UI_TEXT !== 'object' || !UI_TEXT) return; on = !!on; if (!!M2STORY.textOn === on && M2STORY.was) return;
  if (on) { M2STORY.was = M2STORY.was || {}; Object.keys(M2STORY.text).forEach(k => { if (!(k in M2STORY.was)) M2STORY.was[k] = Object.prototype.hasOwnProperty.call(UI_TEXT, k) ? UI_TEXT[k] : undefined; if (M2STORY.text[k] == null) delete UI_TEXT[k]; else UI_TEXT[k] = M2STORY.text[k]; }); }
  else if (M2STORY.was) { Object.keys(M2STORY.was).forEach(k => { if (M2STORY.was[k] === undefined) delete UI_TEXT[k]; else UI_TEXT[k] = M2STORY.was[k]; }); }
  M2STORY.textOn = on;
}
function m2storyMissions(level, ms) { const on = m2storyOn(); m2storyText(on); if (typeof storyfixText === 'function') storyfixText();   // (THE STORY FIXES, src/storyfix.js fix 12: the words of 1.1's line on the board, put on and taken off as this file's own are)
  if (level !== 1 || !on || !ms || !ms[1] || ms[1].m2) return ms; const out = ms.slice(); out[1] = M2STORY.row; return out; }
// THE SHIP WITH NO COCKPIT (Troy via ORCH, 8 Dec: "draw the cockpit-less ship so it is seen: it is the key clue"): a variant of a pirate kind's flat picture whose canopy facet is a pale blank plate (src/shiplookdraw.js `bare`). The variant kinds are put in the look's table (and a size row that follows the kind's) when the story starts; the ship wears one through u.m2look
M2STORY.bare = ['skiff', 'cutter', 'brute'];
function m2storyLook() {
  if (typeof SLOOK !== 'object' || !SLOOK.K || typeof CAMP !== 'object') return;
  M2STORY.bare.forEach(k => {
    const v = k + '0'; if (SLOOK.K[k] && !SLOOK.K[v]) SLOOK.K[v] = Object.assign({}, SLOOK.K[k], { bare: true });
    if (CAMP.size && CAMP.size[k] && !Object.prototype.hasOwnProperty.call(CAMP.size, v)) Object.defineProperty(CAMP.size, v, { get: () => CAMP.size[k], enumerable: false, configurable: true });   // (the same size as its kind, whatever the size panel says)
  });
}
function m2storyKind() {
  if (typeof CAMP !== 'object' || !CAMP.levels[1]) return;
  m2storyLook();
  const pl = CAMP.levels[1].places; if (pl && !pl.rdv) pl.rdv = Object.assign({}, M2STORY.rdv);
  if (typeof m1storyKind === 'function') m1storyKind();   // (the bodyguard kind: Vance and Sato are the escort ships of Mission 1)
  if (M2STORY.flow && typeof M1ACTS === 'object' && !M1ACTS.acts.m2burn) { M1ACTS.acts.m2burn = M2STORY.act; }   // (the burn is an act of the engine of src/m1acts.js)
}
// THE HAND-OVER IN THE CORRIDOR (card space-game-corridor-scenes-every-mission; Troy, 12 Dec 2026: Vance gives Hale the ship in person, in the corridor scene before this mission, src/corrscripts.js): when that scene has been
// played (corrHanded, src/corrscene.js) Vance's two radio lines of offer at Ceres (marked `offer`) would say it twice, so they become ONE short line of a man watching someone else fly his ship. A DRAFT, text only until Troy records it;
// the two old lines and their recordings are untouched and play exactly as before with the corridor switch off, or while the hand-over scene has not been shown.
M2STORY.handed = [{ who: 'Vance', text: 'She is fuelled and warm, Admiral. Take your time with her.' }];
function m2storyTable() { const T = m2storyTable0(), F = typeof storyfixM2Table === 'function' ? storyfixM2Table(T) : T; return typeof m2refuseTable === 'function' ? m2refuseTable(F) : F; }   // (HALE SAYS NO TO VANCE'S SHIP, src/m2refuse.js: the old ship until the ambush; off, the table as it was)
function m2storyTable0() {
  if (typeof corrHanded !== 'function' || !corrHanded('m2ship')) return M2STORY.flow;
  return Object.assign({}, M2STORY.flow, { scenes: M2STORY.flow.scenes.map(s => (s.id === 'ceres' ? Object.assign({}, s, { lines: M2STORY.handed.concat(s.lines.filter(l => !l.offer)) }) : s)) });
}
function m2storyApply(C) {
  if (!m2storyOn() || !C || !C.L || !C.L.m2) return false;
  m2storyKind();
  C.L = Object.assign({}, C.L, { convoys: C.L.convoys.map(c => Object.assign({}, c)), waves: C.L.waves.slice() }); C.waves = C.L.waves.map(() => ({ started: false, at: 0 }));   // (a copy: the story starts her road by changing her `at`)
  C.m1 = { m2: true, table: m2storyTable(), hail: 'off', t: 0, m2t: {}, burn: '', raiders: 0, loaded: 0, act: '' };
  if (typeof m2refuseApply === 'function') m2refuseApply(C);   // (src/m2refuse.js: he starts in his old ship)
  if (typeof m12leanOn === 'function' && m12leanOn()) { C.L = m12leanLevel(C.L); C.m1.lean = true; C.m1.table = m12leanTable(C.m1.table); }   // MISSION 1.2, LEAN (src/m12lean.js, CAMP.flags.m12lean): no escort ships; Vance is aboard with her
  C.ore = Math.max(C.ore || 0, M2STORY.burn.ore);
  return true;
}
// ---------- the goal (Q then 1, the goal's arrow and its distance) ----------
// Troy, 16 Dec 2026, playing: "q1 .. follows the pres.. even though we're not assigned her esort yet. that should only happen after they call in for help". Until the mayday the job is the MINERS: the goal is their claim, and the cruiser, whose
// turrets reach 500 px, stands where the raid comes. From the mayday on it is the President's ship, as the objective says.
function m2storyGoal(C) {
  if (!C || !C.m1 || !C.m1.m2 || (C.cues && C.cues.m2ambush != null)) return null; const p = M2STORY.claimAt(C);
  return { id: 'place:claim', kind: 'place', name: typeof uiText === 'function' ? uiText('scr.bf.1.2.m1') : 'The east claim', x: p.x, y: p.y, r: p.r };
}
M2STORY.claimAt = C => { const b = (typeof campPlaces === 'function' ? campPlaces(C.level) : {})[C.L.place] || { x: 0, y: 0 }; return { x: b.x + M2STORY.claim[0] + M2STORY.post[0], y: b.y + M2STORY.claim[1] + M2STORY.post[1], r: 60 }; };   // (where the autopilot flies to: src/campnav.js campNavTarget)
// ---------- the units ----------
const m2storyPresident = C => C.by['freighter-p1'] && C.by['freighter-p1'].hp > 0 ? C.by['freighter-p1'] : null;
const m2storyEscort = (C, who) => C.ships.find(u => u.kind === 'bodyguard' && u.cname === who && u.hp > 0) || null;
function m2storyUnit(C, who) { // the ship that speaks as `who`; null: a voice with no ship on the screen (the Foreman, Ceres, the raider); undefined: the engine's own rule (Hale, Noor, Pim, the cruiser for Arjun)
  if (who === 'President') return m2storyPresident(C);
  if (who === 'Vance' && typeof m12leanVance === 'function') { const v = m12leanVance(C); if (v !== undefined) return v; }   // (the lean 1.2: he has no ship: he speaks from hers)
  if (who === 'Vance' || who === 'Sato') return m2storyEscort(C, who);
  if (who === 'Foreman' || who === 'Ceres') return null;
  if (who === 'Raider') { const all = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2), f = all.filter(u => !u.m2.runner), p = m2storyPresident(C) || C.carrier; return (f.length ? campNearest(f, p) : all[0]) || null; }   // ("For the free moons!" is said by one that is in the fight, the nearest to her, not by the runner: Troy, 16 Dec 2026)
  return undefined;
}
// ---------- the orders a line gives ----------
function m2storyDo(C, line) {
  const M = C.m1, d = line && line.do; if (!M || !d) return;
  if (d === 'leave') { const cv = C.L.convoys.find(c => c.id === 'p1'); if (cv) cv.at = 0; M.m2t.leave = m2storyClock(C); }                 // the President pulls out: her convoy starts at once
  else if (d === 'ambush') m2storyAmbushHold(C);
  else if (d === 'burn') { M.burn = 'queued'; }                                                                                          // the act begins when the scene is over
  else if (d === 'sato') m2storySato(C);
  else if (d === 'runner') m2storyRunner(C);
  else if (d === 'end') { M.endAt = C.t; }
  else if (d === 'sfguard') { if (typeof storyfixGuard === 'function') storyfixGuard(C); }                                              // (THE STORY FIXES, src/storyfix.js fix 9: Hale's call to Ceres brings a guard for the claim)
  else if (d === 'wing') m2storyWing(C);                                                                                                 // "Noor, left. Pim, with me.": the wing goes to the raid (below)
}
// ---------- "NOOR, LEFT. PIM, WITH ME." IS AN ORDER (Troy's status page, 12 Dec 2026 evening). It was only words: nobody moved, and with no hand on the stick the raid, 3,000 px east, played out off the screen and the mission
// was won with no shot fired. Now the line does what it says, with the orders the wing already has (nothing new is flown):
//   Noor   guards a POINT on the LEFT FLANK of the raid (M2STORY.wing.flank px to the left of the miners' claim as Hale looks at it): the pilots' own Guard, so she flies there, fights what is within its reach and holds there
//   Pim    guards HALE (the order "With me" gives a pilot): in formation on him, meeting what comes near him
//   Hale   ONLY while the fleet code is flying him (a Q order holds him in his place: his hand is off the stick; not while a click order of the player's flies him): he flies to the claim and attacks the raiders there one
//          after another, by the CLICK ORDERS' own go and attack (src/campclickord.js campClickOrdHaleGive: the pilots' own Hold and Attack fly him, with their dashed line and their red one). A raider that has run more than
//          M2STORY.wing.chase px from the claim is let go. With the stick in the player's hand Hale is the player's: only Noor and Pim obey. A flight key at any moment ends it for good, as it ends any click order.
// When no raider is left at the claim (dead, gone, or running and out of reach) the wing FORMS UP again: Noor and Pim guard the cruiser (if the order they have is still the line's: an order the player gave since stands),
// and Hale goes back to the Q order that had him (if the line's orders are still what flies him).
// Only where the fleet orders are on (the lab and the lane pages, which is where the story is played): the story run bare (tests/m2story.mjs) flies as it did, and no pinned fight moves.
// Switch: CAMP.flags.m2wing (on), the address ?m2wing=0. Off: the line is only words, as before.
M2STORY.wing = { flank: 420, after: 4, chase: 1600, short: 260 };   // flank: px from the claim to Noor's point; after: s after the line before the raid can be called over (the raiders are on their way in); chase: px from the claim past which a raider that runs is let go; short: px short of the claim Hale's go stops (he arrives facing it)
function m2storyWingOn(C) {
  let on = typeof campFlag === 'function' && campFlag('m2wing') && typeof campFleetQOn === 'function' && campFleetQOn(C);
  try { if (on && typeof location === 'object' && location && /[?&]m2wing=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const m2storyRaiders = (C, cl) => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2 && u.m2.raider && (!cl || !(u.m2hold && u.m2hold.st === 'run') || Math.hypot(u.x - cl.x, u.y - cl.y) <= M2STORY.wing.chase));   // (with cl: those still AT the claim: on their way in, loading, or running but not yet out of reach)
const m2storyWingLift = C => { const S = C.fq, I = C.cockpit && C.cockpit.input; if (S && I && S.wrote !== '') { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; } if (S) S.wrote = ''; };   // (the hand the autopilot had on his stick is lifted, as campFleetQDo lifts it)
function m2storyWingHale(C, W) {   // the next order of Hale's part: attack the nearest raider at the claim, else fly to the claim; false when it could not be given
  const f = typeof campFleetQHale === 'function' ? campFleetQHale(C) : null; if (!f || typeof campClickOrdHaleGive !== 'function') return false;
  const t = campNearest(m2storyRaiders(C, W.cl).filter(u => Math.hypot(u.x - W.cl.x, u.y - W.cl.y) <= M2STORY.wing.chase), f);
  const a = Math.atan2(W.cl.y - f.y, W.cl.x - f.x), d = Math.hypot(W.cl.x - f.x, W.cl.y - f.y), k = Math.max(0, d - M2STORY.wing.short);
  if (!t && W.went) return false;   // (he is at the claim and none is in reach yet: he holds, and the pilots' Hold fires at what comes into range)
  const r = t ? campClickOrdHaleGive(C, { kind: 'hostile', id: t.id, unit: t, x: t.x, y: t.y, name: typeof campClickOrdUnitName === 'function' ? campClickOrdUnitName(t) : t.id })
    : campClickOrdHaleGive(C, { kind: 'point', id: '', unit: null, x: Math.round(f.x + Math.cos(a) * k), y: Math.round(f.y + Math.sin(a) * k), name: '' });
  if (!r || !r.ok) return false;
  if (!t) W.went = true; W.ord = C.clickord.hale; W.tg = t ? t.id : ''; return true;
}
// AN ORDER THE PLAYER GAVE BEFORE THE LINE STANDS (Troy, 16 Dec 2026, playing: "selecting attack in the mission with the miners didn't engage them", "when asking the fighters to mine.. it doesn't work"): the line came about five seconds into the
// raid and put its own Guard over an Attack or a Mine given before it, without a word, and the pilot flew back to Hale. Now the line moves only a pilot who rests (guarding the cruiser, an order that is over, or the Guard the upkeep of Q 2 itself wrote).
function m2storyOwnOrder(C, u) {
  const o = u && u.order; if (!o || JSON.stringify(o) === u.fqWrote || typeof campWingBusy !== 'function') return false;
  return campWingBusy(C, o) || (o.type === 'attack' && campFoes(C).length > 0);   // (an Attack whose named target is dead goes on to the next hostile: it is still his order)
}
function m2storyWing(C) {
  const M = C.m1; if (!M || M.wing || !m2storyWingOn(C)) return false;
  const hale = typeof campFleetQHale === 'function' ? campFleetQHale(C) : null, noor = typeof m1storyUnit === 'function' ? m1storyUnit(C, 'Noor') : null, pim = m2storyPim(C), ref = hale || C.carrier;
  const ms = C.ships.filter(x => x.kind === 'miner' && x.hp > 0), cl = ms.length ? { x: ms.reduce((a, u) => a + u.x, 0) / ms.length, y: ms.reduce((a, u) => a + u.y, 0) / ms.length } : { x: M2STORY.claim[0], y: M2STORY.claim[1] };
  const a = Math.atan2(cl.y - ref.y, cl.x - ref.x), W = M.wing = { t: C.t, noor: '', pim: '', hale: false, was: '', done: false, cl, at: { x: Math.round(cl.x + Math.sin(a) * M2STORY.wing.flank), y: Math.round(cl.y - Math.cos(a) * M2STORY.wing.flank) } };   // (left of the way there: the port side, the screen's y runs down)
  const give = (u, o) => { if (!u || u === hale || u.cockpit || !(u.hp > 0) || u.docked || m2storyOwnOrder(C, u)) return ''; u.order = o; u.move = null; return JSON.stringify(o); };
  W.noor = give(noor, { type: 'guard', at: { kind: 'point', x: W.at.x, y: W.at.y } });
  if (hale) W.pim = give(pim, { type: 'guard', at: { kind: 'ship', id: hale.id } });
  const S = C.fq;
  if (hale && S && S.home && !S.docked && !(C.clickord && C.clickord.hale) && typeof campClickOrdOn === 'function' && campClickOrdOn(C)) {   // the fleet code is flying him: he goes too
    const was = S.home, I = C.cockpit && C.cockpit.input; m2storyWingLift(C);
    if (!(I && typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I)) && m2storyWingHale(C, W)) { W.hale = true; W.was = was; } else S.home = S.home || was;
  }
  C.cues.m2wing = C.t; C.events.push({ type: 'm2wing', stage: 'go', hale: W.hale });
  return true;
}
function m2storyWingStep(C) {   // each tick: Hale's next raider; the raid is over, the wing forms up
  const M = C.m1, W = M && M.wing; if (!W || W.done) return;
  const I = C.cockpit && C.cockpit.input, S = C.fq, O = C.clickord ? C.clickord.hale : null;
  if (W.hale && ((I && typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I)) || !C.cockpit || (S && (S.home || S.docked)) || (O && O !== W.ord))) W.hale = false;   // HIS HAND (a flight key), or another order of the player's (a Q order, a click): Hale is the player's from here on
  const left = m2storyRaiders(C, W.cl), over = (C.t - W.t) / 1000 >= M2STORY.wing.after && M.raiders > 0 && !left.length;
  if (W.hale && !over) {
    const t = W.tg ? C.by[W.tg] : null, lost = W.tg && O === W.ord && (!t || left.indexOf(t) < 0);   // the raider he was sent at has run out of reach: it is let go
    if (lost && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'hale', 'done');
    if (!C.clickord.hale || (!W.tg && left.some(u => Math.hypot(u.x - W.cl.x, u.y - W.cl.y) <= M2STORY.wing.chase))) m2storyWingHale(C, W);   // the order is done (or he was only on his way and one is at the claim now): the next
  }
  if (!over) return;
  W.done = true;
  const back = (u, was) => { if (u && was && u.hp > 0 && !u.docked && JSON.stringify(u.order || null) === was) { u.order = { type: 'guard', at: { kind: 'carrier' } }; u.move = null; } };
  back(typeof m1storyUnit === 'function' ? m1storyUnit(C, 'Noor') : null, W.noor); back(m2storyPim(C), W.pim);
  if (W.hale && S) { if (C.clickord.hale && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'hale', 'done'); m2storyWingLift(C); S.home = W.was || 'go'; }   // back to the Q order that had him
  C.events.push({ type: 'm2wing', stage: 'back' });
}
function m2storyAmbushHold(C) { // the ambush has come: her ship stops (it does not fly on down the road into the fight, nor out of it)
  const f = m2storyPresident(C); if (f) { if (f.m2v == null) f.m2v = f.vmax; f.vmax = 0.5; }
}
function m2storySato(C) { // Sato is hit; Pim covers her
  const s = m2storyEscort(C, 'Sato'), M = C.m1; if (s) { s.hp = Math.max(1, s.maxHp * M2STORY.sato); s.hurtAt = C.t; }
  const pim = m2storyPim(C); if (pim && s && !m2storyOwnOrder(C, pim)) { pim.order = { type: 'escort', target: s.id, slot: 0 }; pim.move = null; }
}
function m2storyPim(C) { return typeof m1storyUnit === 'function' ? m1storyUnit(C, 'Pim') : null; }
function m2storyRunner(C) { const r = C.ships.find(u => u.m2 && u.m2.runner && u.hp > 0); if (r) { r.m2hold = { kind: 'flee', slot: 0 }; r.deathless = true; if (typeof storyfixRunnerTo === 'function') { const to = storyfixRunnerTo(C, r); if (to) r.m2hold.to = to; } } }   // (THE STORY FIXES, src/storyfix.js fix 10: it runs OUTWARD, straight away from the Sun; off, to the table's point)
// ---------- the raiders and the ambushers: ships of the waves the story marks as its own ----------
function m2storyMark(C) {
  const M = C.m1, ri = C.L.waves.findIndex(w => w.on && w.on.cue === 'm2raid'), ai = C.L.waves.findIndex(w => w.on && w.on.cue === 'm2ambush');
  C.ships.forEach(u => {
    if (u.team !== 'alien' || u.hp <= 0 || u.m2) return;
    if (u.wave === ri && ri >= 0) { u.m2 = { raider: true, slot: M.raiders++ }; u.m2hold = { kind: 'loot', st: 'in', t: 0, slot: u.m2.slot }; if (u.m2.slot === 3) { u.m2.nocockpit = true; u.m2look = u.kind + '0'; } }   // (the last of them, which loads longest and runs last, is the one with no cockpit: Noor sees it go)
    else if (u.wave === ai && ai >= 0) { u.m2 = { ambusher: true, slot: M.amb = (M.amb || 0) + 1 }; if (u.m2.slot === 1) { u.m2.runner = true; u.m2.nocockpit = true; u.m2look = u.kind + '0'; if (typeof storyfixRunnerMark === 'function') storyfixRunnerMark(C, u); } }   // (the first of them is the runner)
  });
}
function m2storyClaimPoint(C, u) { const ms = C.ships.filter(x => x.kind === 'miner' && x.hp > 0), m = ms.length ? campNearest(ms, u) : null; return m ? { x: m.x, y: m.y } : { x: M2STORY.claim[0], y: M2STORY.claim[1] }; }
function m2storyHold(C, u, dt) {
  const h = u.m2hold, M = C.m1; if (!h || !M || !M.m2 || u.hp <= 0) { u.m2hold = null; return false; }
  const R = M2STORY.raid;
  if (h.kind === 'loot') {
    h.t += dt;
    if (h.st === 'in') { const t = m2storyClaimPoint(C, u), a = h.slot * 2.1; campSeek(u, t.x + Math.cos(a) * R.near, t.y + Math.sin(a) * R.near, dt); if (Math.hypot(t.x - u.x, t.y - u.y) < R.near * 1.5 || h.t > R.timeout) { h.st = 'load'; h.t = 0; M.m2t.loading = M.m2t.loading || C.t; } }
    else if (h.st === 'load') { campSeek(u, u.x, u.y, dt); if (h.t >= R.load + h.slot * R.stagger) { h.st = 'run'; h.t = 0; u.m2.loaded = true; M.loaded++; C.cues.m2loaded = C.cues.m2loaded || C.t; } }
    else { campSeek(u, R.flee[0], R.flee[1], dt); if (Math.hypot(u.x - M2STORY.claim[0], u.y - M2STORY.claim[1]) > R.gone && typeof campPirateGone === 'function') campPirateGone(C, u); }
    return true;
  }
  if (h.kind === 'grp') return typeof m2groupsHold === 'function' && m2groupsHold(C, u, dt);   // (THE THREE GROUPS, src/m2groups.js: a group that waits)
  if (h.kind === 'sfrun') return typeof storyfixRunnerHold === 'function' && storyfixRunnerHold(C, u, dt);   // (THE STORY FIXES, src/storyfix.js fix 10: the runner lives to run)
  if (h.kind === 'flee') {
    const w = typeof m1storyWing === 'function' ? m1storyWing(C)[0] : null, K = M2STORY.runner, to = h.to || K.flee; campSeek(u, to[0], to[1], dt);
    if (w && Math.hypot(u.x - w.x, u.y - w.y) > K.gone && typeof campPirateGone === 'function') { u.deathless = false; campPirateGone(C, u); }
    return true;
  }
  return false;
}
// ---------- the burn: a cinematic act that carries the cruiser and the wing to the President ----------
function m2storyBurnBegin(C) {
  const M = C.m1, f = m2storyPresident(C); if (!f) { M.burn = 'done'; return; }
  M.slipOpts = { anchor: C => C.carrier, dest: C => m2storyPresident(C) || C.carrier, stop: M2STORY.burn.stop, keep: true, party: C => [C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked)) };
  M.act = 'm2burn'; M.burn = 'run'; M.hail = 'scene'; m1actBegin(C, 'm2burn');
  if (typeof m2refuseAct === 'function') m2refuseAct(C);   // (src/m2refuse.js: the hangar beat, before the engines spool)
}
function m2storyBurnStep(C, dt) {
  const M = C.m1, now = C.m1scene && C.m1scene.now;
  if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } m1actDo(C, now); }
  if (typeof m1storyShotView === 'function') { const v = m1storyShotView(C); if (v) C.m1cam = v; }
  const S = M.slip, d = C.m1scene;
  if (S && S.phase === 'done' && d && !d.done) d.done = true;                      // (she has stopped: the long pause of the act is over)
  if (d && d.done) { if (d.skipped || (M.dock && !(S && S.phase === 'done'))) m1actSlipSnap(C); m2storyBurnEnd(C); }   // (M.dock: nobody is left aboard because the order to go was stepped over, src/slipdock.js)
}
function m2storyBurnEnd(C) { // the bars lift, the stick comes back, the fight is the player's again
  const M = C.m1; M.act = ''; M.burn = 'done'; M.hail = 'off'; M.m2t.arrived = m2storyClock(C);
  C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; C.m1fx = null;
  if (M.dock && M.stick) slipdockFree(C, M.stick);   // (Hale is out of the hull, in his place, before the stick is his: the others are half a second behind him)
  if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);
  if (M.kept) slipdockPulses(C);
  const f = m2storyPresident(C); if (f && f.m2v != null) f.vmax = 0.5;          // (she stays where she is until it is over)
}
// ---------- the step ----------
// THE ONES WHO SHOUT ARE THERE TO BE SHOT (Troy, 16 Dec 2026: "for the free moons" the ship is no where to be seen): the escorts and the wing shot the ambush to pieces while everybody talked, so the raider's line, and Hale's order after it, came with
// nobody left but the runner. Now none of the ambushers goes under half its hull (so none dies, and none breaks off and runs) until Hale says "Shoot the ones shooting."; from that line on they are ships like any other
M2STORY.stand = 0.5;
function m2storyStand(C) {
  const M = C.m1; if (M.amb === undefined || M.stood) return; const now = C.m1scene && !C.m1scene.done && C.m1scene.id === 'swoop1' ? C.m1scene.now : null, F = M.flow;
  const over = !!(now && now.who === 'Hale') || !!(F && F.endAt && F.endAt.swoop1 != null); if (over) M.stood = true;
  C.ships.forEach(u => { if (!u.m2 || !u.m2.ambusher || u.m2.runner || !(u.hp > 0)) return; if (over) { if (u.m2.stood) { u.deathless = false; u.m2.stood = false; } return; } u.m2.stood = true; u.deathless = true; u.hp = Math.max(u.hp, Math.ceil(u.maxHp * M2STORY.stand)); });
}
function m2storyStep(C, dt) {
  const M = C.m1; if (!M || !M.m2 || C.result) return;
  if (C.arrivedAt == null) return;
  m2storyMark(C);
  { const P = m2storyPresident(C); if (typeof m2loseStep === 'function') m2loseStep(C, P); else if (P && !P.deathless) P.deathless = true; }   // (the envoy cannot be lost: she is hit and shown hit, and the scenes and the fight go on round her)
  if (M.m2t.raid == null && C.cues.m2raid != null) M.m2t.raid = m2storyClock(C);
  if (typeof m1flowStep === 'function') m1flowStep(C, dt);
  m2storyStand(C);      // (the ambushers stay to be shot until Hale says so)
  if (typeof m2groupsStep === 'function') m2groupsStep(C);   // (THE THREE GROUPS, src/m2groups.js, CAMP.flags.m2groups: eight more in two groups that wait; off, the six as they were)
  m2storyWingStep(C);   // (the raid over: the wing the line sent forms up again)
  if (M.burn === 'queued' && !(C.m1scene && !C.m1scene.done)) m2storyBurnBegin(C);   // (the scene's last line is said: now the burn)
  if (M.act === 'm2burn') m2storyBurnStep(C, dt);
  if (typeof m2refuseStep === 'function') m2refuseStep(C, dt);   // (src/m2refuse.js: the hangar beat's clock, and the moment he takes Vance's ship)
  if (typeof m2hintsStep === 'function') m2hintsStep(C);   // (THE NIGHT'S KEYS AT THE MOMENT EACH MATTERS, src/m2hints.js, CAMP.flags.m2hints: reads only)
  if (M.endAt != null && !M.over && (C.t - M.endAt) / 1000 >= 3 && !(C.m1scene && !C.m1scene.done)) m2storyWin(C);
}
function m2storyWin(C) { // the envoy is delivered the way Mission 1's transport is: by the story (her ship is taken off the screen, the mission is won)
  const M = C.m1, f = m2storyPresident(C); M.over = true;
  if (f) { f.hp = 0; f.arrived = true; if (f.cid != null) C.lane[f.cid] = 1; }
  C.delivered = Math.max(C.delivered || 0, 1);
}
// ---------- the beats: a game put at a part of the mission (for the quick loop's links, ?lab=1&quick=1, and the tests): the scenes before it are marked said, the waves behind it are passed, the ships are where they would be ----------
M2STORY.beats = [
  { id: 'm2raid', name: 'Mission 2, the raid on the east claim', mission: 1, scenes: ['ceres'] },
  { id: 'm2leaves', name: 'Mission 2, the President leaves Ceres', mission: 1, scenes: ['ceres', 'raid', 'volley', 'clue1', 'clue2'] },
  { id: 'm2mayday', name: 'Mission 2, the mayday (on her road)', mission: 1, scenes: ['ceres', 'raid', 'volley', 'clue1', 'clue2', 'leaves'] },
  { id: 'm2swoop', name: 'Mission 2, the swoop (the burn is done, the fight is on)', mission: 1, scenes: ['ceres', 'raid', 'volley', 'clue1', 'clue2', 'leaves', 'mayday'] },
  { id: 'm2safe', name: 'Mission 2, safe (the last of them breaks)', mission: 1, scenes: ['ceres', 'raid', 'volley', 'clue1', 'clue2', 'leaves', 'mayday', 'swoop1', 'swoop2'] },
  { id: 'm2runner', name: 'Mission 2, the runner', mission: 1, scenes: ['ceres', 'raid', 'volley', 'clue1', 'clue2', 'leaves', 'mayday', 'swoop1', 'swoop2', 'safe'] }
];
function m2storyBeats() { if (typeof CAMPQUICK === 'object' && m2storyOn()) M2STORY.beats.forEach(b => { if (!CAMPQUICK.beats.some(x => x.id === b.id)) CAMPQUICK.beats.push(Object.assign({ lane: 0 }, b)); }); }
function m2storyJump(C, id) { // the game put at the beat: false when the game is not Mission 2 or the beat is not one of ours
  const M = C && C.m1, B = M2STORY.beats.find(b => b.id === id); if (!M || !M.m2 || !B) return false;
  const clock = () => m2storyClock(C), step = n => { for (let i = 0; i < n; i++) campStep(C, 1 / 30); };
  if (C.arrivedAt == null) C.arrivedAt = C.t; C.arrivedAt = Math.min(C.arrivedAt, C.t - 40000);   // (the mission has been on for forty seconds: the first scene is past)
  const F = M.flow || (M.flow = { done: {}, endAt: {}, fired: {}, q: [], cur: '', def: null, last: 0 }), sec = clock();
  const scs = typeof storyfixBeatScenes === 'function' ? storyfixBeatScenes(id, B.scenes) : B.scenes;   // (THE STORY FIXES, src/storyfix.js fix 10b: with the runner first, the scenes behind the last two beats are not the same)
  scs.forEach(sc => { F.done[sc] = true; F.endAt[sc] = sec - 30; }); F.last = sec; F.q.length = 0; F.cur = ''; C.m1scene = { id: 'x', lines: [], done: true };
  const last = scs[scs.length - 1];
  if (id === 'm2raid') { F.endAt.ceres = sec - M2STORY.flow.scenes[1].when.secs - 1; return true; }   // (the raid is due at once)
  if (B.scenes.indexOf('raid') >= 0) { C.cues.m2raid = C.t; if (C.waves[0]) { C.waves[0].started = true; C.waves[0].at = sec; } M.m2t.raid = sec - 40; M.raiders = 4; M.loaded = 4; }   // (the raid is behind: no raider is left)
  F.endAt[last] = sec - (id === 'm2leaves' ? M2STORY.flow.scenes.find(s => s.id === 'leaves').when.secs + 1 : 30);
  if (id === 'm2leaves') return true;
  const cv = C.L.convoys.find(c => c.id === 'p1'); cv.at = 0; M.m2t.leave = sec - 30; step(2);   // (her road has begun: the convoy is made at the dock)
  const P = m2storyPresident(C), pl = campPlaces(C.level), a = pl.ceres, b = pl.rdv; if (!P) return false;
  const lane = id === 'm2mayday' ? M2STORY.road.ambushLane - 0.012 : M2STORY.road.ambushLane + 0.002, ux = b.x - a.x, uy = b.y - a.y, d = Math.hypot(ux, uy), nx = ux / d, ny = uy / d, from = P.from || { x: a.x, y: a.y }, len = P.lane || d;
  P.x = from.x + nx * len * lane; P.y = from.y + ny * len * lane; P.vx = nx * P.vmax; P.vy = ny * P.vmax; P.rot = Math.atan2(uy, ux);
  m2storyEscort(C, 'Vance') && [['Vance', 1], ['Sato', -1]].forEach(([who, side]) => { const u = m2storyEscort(C, who); if (u) { u.x = P.x - nx * 120 - ny * 150 * side; u.y = P.y - ny * 120 + nx * 150 * side; u.vx = P.vx; u.vy = P.vy; u.rot = P.rot; } });
  C.lane[P.cid] = Math.max(C.lane[P.cid] || 0, lane);
  if (id === 'm2mayday') return true;
  // the ambush has come and the burn is done: the party is where the burn leaves it
  C.cues.m2ambush = C.t; if (C.waves[1]) { C.waves[1].started = false; } m2storyAmbushHold(C); step(3); if (C.waves[1]) C.waves[1].at = clock();
  const c = C.carrier, ang = Math.atan2(c.y - P.y, c.x - P.x) || Math.PI; c.x = P.x + Math.cos(ang) * M2STORY.burn.stop; c.y = P.y + Math.sin(ang) * M2STORY.burn.stop; c.vx = 0; c.vy = 0; c.rot = ang + Math.PI; C.nav = null;
  m1storyWing(C).forEach((u, i) => { const a2 = ang + (i - 1) * 0.5; u.x = c.x + Math.cos(a2) * 150; u.y = c.y + Math.sin(a2) * 150; u.vx = 0; u.vy = 0; });
  M.burn = 'done'; M.m2t.arrived = clock(); M.hail = 'off'; M.act = '';
  if (id === 'm2swoop') { F.done.swoop1 = false; delete F.endAt.swoop1; return true; }
  m2storySato(C);   // (Sato is hit, Pim covers her) and the fight is nearly over: all but the runner are dead
  C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && u.m2 && !u.m2.runner) { u.hp = 0; } });
  F.done.swoop1 = true; F.done.swoop2 = true; F.endAt.swoop1 = F.endAt.swoop2 = sec - 30; if (typeof m2refuseJump === 'function') m2refuseJump(C, id, F, sec); step(1);
  if (id === 'm2runner' && scs.indexOf('safe') >= 0) { F.done.safe = true; F.endAt.safe = sec - 30; }
  return true;
}
function m2storyQuick(C, beat) { const B = typeof CAMPQUICK === 'object' ? CAMPQUICK.beats[beat | 0] : null; return !!B && !!C && !!C.m1 && C.m1.m2 && m2storyJump(C, B.id); }
