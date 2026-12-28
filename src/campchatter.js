// ---------- The Campaign's radio chatter (card space-game-campaign-chatter; Troy: yes to the fighters' radio, the X-Wing wingman feel) ----------
// The wing talks: "Splash one.", "Taking fire!", "Copy that.", "Going home.", "Missiles running low." One short fixed line each (content/text/chatter.md: about 6 words, no number and no
// placeholder, so the voice pack can record each line once), said by one of a few pilots, each a callsign and an Aura voice of his own (never the computer's, never a bar character's).
// QUIET by default (Settings > Sound > Chatter: On, Quiet, Off): in Quiet the radio carries one line in 8 seconds and the same kind of call is not made twice in 24 s; On is livelier (3 s,
// 10 s). Nothing is queued: a call that cannot be said when it falls due (the ship's computer spoke in the last 2.5 s, a line is playing, a warning) is dropped. The words are shown
// bottom left, above the key line and growing upward (cards space-game-talk-over-fleet-corner and space-game-keys5-corners), with the callsign, and said with voiceSay at prio 0: it never waits behind the computer and never talks over it or a warning.
// Everything here is plain numbers and strings (no Phaser), so tests/campchatter.mjs runs it in Node:
//   chatterEventOf(C, e)    PURE: which call a sim event is (src/campaign.js events, C.events), or null
//   chatterNew()            a fresh radio state S: { last, hold, at, q, pilot, line }
//   chatterWho(C, e)        PURE: the squad whose pilot a sim event belongs to (the fighter that was hit, the one that made the kill), or null
//   chatterOrderWho(C)      PURE: the squad whose pilot answers the order that was last carried out (C.lastOrder, src/campwing.js): that pilot's, or the leader's for All pilots
//   chatterOrderDiff(seen, orders)  PURE: the calls the orders given since the last look bring (C.orders counters): copy for a launch, attack, escort or guard, home for a recall
//   chatterSpot(C, dx)      PURE: where the line stands, { x, bottom }: its left edge (the frames' margin less the stroke) and the y its last line ends at, CAMP.corner.radio px up from the bottom of the screen (dx: the step right of an open list)
//   chatterHear(sc, e)      the scene's one call for each sim event (the computer's lines hold the radio; the rest may be a call); a scene with no radio hears nothing
//   chatterHold(S, now)     the ship's computer spoke: the radio is quiet for CHATTER.hold ms (the scene calls it for every 'say' event)
//   chatterPush(S, ev, now) a call is made: true when the radio takes it (mode, the 8 s, the same kind of call, one at a time), it is said CHATTER.events[ev].delay ms later
//   chatterTick(S, now, busy) the call that is due and can be said now: { ev, call, voice, text }, else null (nothing due, or it was dropped); busy: a line is playing
//   chatterPlay(line)       one voiceSay of prio 0 in the pilot's own voice; false when there is no voice (the words are still shown)
//   chatterMode() / chatterSetMode(m)  the setting, kept in this browser (longhaul.chatter), Quiet until the player picks another
const CHATTER_MODES = [['on', 'ON'], ['quiet', 'QUIET'], ['off', 'OFF']];
const CHATTER = {
  key: 'longhaul.chatter', mode: 'quiet', loaded: false,
  gap: { on: 3000, quiet: 8000 },       // ms between two lines on the radio
  same: { on: 10000, quiet: 24000 },    // ms before the same kind of call is made again
  hold: 2500,                            // ms of quiet after the ship's computer spoke
  show: 4200,                            // ms a line stays on the screen
  pilots: [['HAWK', 'aura-perseus-en'], ['ROOK', 'aura-angus-en'], ['VEGA', 'aura-orpheus-en'], ['LANCE', 'aura-zeus-en']], // callsign, Aura voice: none is a voice the computer can have or a bar character has
  // THE RADIO SPEAKS AS THE PILOTS (card space-game-b14-c17-radio-names; Troy, 27 Nov 2026: yes, BRIEF 14 chunk 17): the line is shown with the pilot's own name (CAMP.pilots: Wedge, Kara, Apollo), not a callsign. The four rows above are the four RECORDED voices (the voice pack
  // records every chatter line in each of them: nothing is re-recorded), and each of the three pilots keeps ONE of them for good: `voiceOf` pilot id -> the callsign whose voice he has. The fourth (LANCE, aura-zeus-en) is spare: recorded, said by nobody. The callsign itself is never shown or said.
  voiceOf: { wedge: 'HAWK', kara: 'ROOK', apollo: 'VEGA' },
  events: {                              // delay: ms between the call and the line. A call that answers a computer line waits until its hold is over
    splash: { delay: 400 }, hit: { delay: 200 }, ore: { delay: 200 },
    copy: { delay: 1200 }, home: { delay: 1200 },       // an order given: the answer comes a beat later (the computer's own line, if it speaks one, is not a sim event: the radio is busy, not held)
    contact: { delay: 2800 }, mother: { delay: 2800 }, lowmissiles: { delay: 2800 }, relic: { delay: 2800 }, convoy: { delay: 2800 }, cache: { delay: 2800 }, anomaly: { delay: 2800 }, tender: { delay: 2800 }, // anomaly: a cloaked cache noticed (card space-game-campaign-anomalies); tender: the supply ship is on station (card space-game-campaign-supply-ship)
    shields: { delay: 2800 }, engines: { delay: 2800 },   // the ship's systems (card space-game-campaign-systems): the computer's low-shields and low-engines lines
  },
  says: {                                // the computer's own line (a 'say' event of the sim) -> the call it brings
    'camp.say.wave1': 'contact', 'camp.say.wave2': 'contact', 'camp.say.l2wave1': 'contact', 'camp.say.l2wave2': 'contact', 'camp.say.l2wave2b': 'contact',
    'camp.say.l3wave1': 'contact', 'camp.say.l3wave2': 'contact', 'camp.say.l3wave3': 'contact', 'camp.say.wave3': 'mother',
    'camp.say.ambush': 'contact', 'camp.say.bwave2': 'contact', 'camp.say.bwave3': 'mother', // the belt level's (content/text/campaign-belt.md); its ambush2 line is a hint, not a call
    'camp.say.relicon': 'relic', 'camp.say.delivered': 'convoy', 'camp.say.shiparrived': 'convoy', 'camp.say.cache': 'cache', 'camp.say.shieldlow': 'shields', 'camp.say.enginelow': 'engines', 'camp.say.anomalyread': 'anomaly', 'camp.say.tenderon': 'tender',
    'camp.say.anom.sense': 'anomaly', 'camp.say.anom.reveal': 'contact', 'camp.say.anom.done': 'cache' // the cloaked caches: noticed, decloaked (its guards are contacts), looted
  },
  earth: ['carrier', 'fighter', 'freighter'] // the kinds on Earth's side: anything else that blows up is theirs (splash)
};

// the setting: read once (a lazy read, inside try: storage is optional), kept when it is set
function chatterMode() {
  if (!CHATTER.loaded) {
    CHATTER.loaded = true;
    try { const m = localStorage.getItem(CHATTER.key); CHATTER.mode = CHATTER_MODES.some(x => x[0] === m) ? m : 'quiet'; } catch (e) { CHATTER.mode = 'quiet'; }
  }
  return CHATTER.mode;
}
function chatterSetMode(m) {
  if (!CHATTER_MODES.some(x => x[0] === m)) return false;
  CHATTER.mode = m; CHATTER.loaded = true;
  try { localStorage.setItem(CHATTER.key, m); } catch (e) { /* storage is optional */ }
  return true;
}

function chatterNew() { return { last: -1e9, hold: -1e9, at: {}, q: [], pilot: -1, line: {} }; }

// the pilots the radio speaks as, in the wing's order (Wedge, Kara, Apollo): [{ id, name, squad, lead }]
const chatterRoster = () => (typeof CAMP !== 'undefined' && CAMP.pilots) || [];
// the Aura voice of a pilot: the recorded voice of the callsign `voiceOf` gives him (the first recorded voice when a pilot has none: a mod's fourth pilot)
function chatterVoice(id) { const cs = CHATTER.voiceOf[id], row = CHATTER.pilots.find(p => p[0] === cs); return (row || CHATTER.pilots[0])[1]; }
// the squad whose pilot a sim event belongs to: the wing fighter that was hit (a 'hit' event names the ship hurt), the wing fighter that made the kill (a 'boom' event's `by`); null for anything else (the turrets' kills, the computer's lines)
function chatterWho(C, e) {
  if (!C || !e) return null;
  const ship = id => id ? (C.by && C.by[id]) || (C.ships || []).find(s => s.id === id) || null : null;
  const fighter = u => (u && u.team === 'earth' && u.kind === 'fighter' && u.squad && chatterRoster().some(p => p.squad === u.squad)) ? u.squad : null;
  if (e.type === 'hit') return fighter(ship(e.id));
  if (e.type === 'boom') return fighter(ship(e.by));
  return null;
}
// the squad whose pilot answers the order carried out last: the one it was given to, or the leader (Wedge) for All pilots (the whole wing answers through its leader)
function chatterOrderWho(C) {
  const g = C && C.lastOrder ? C.lastOrder.group : '', R = chatterRoster(), p = R.find(q => q.squad === g) || R.find(q => q.lead) || R[0];
  return p ? p.squad : null;
}

// which call a sim event is. The carrier's own hits are the computer's to warn about (hull half, critical), so only the wing's are "taking fire"
function chatterEventOf(C, e) {
  if (!e) return null;
  if (e.type === 'boom') return CHATTER.earth.includes(e.kind) ? null : 'splash';
  if (e.type === 'hit') { const u = ((C && C.ships) || []).find(s => s.id === e.id); return u && u.team === 'earth' && u.kind === 'fighter' ? 'hit' : null; }
  if (e.type === 'say') return CHATTER.says[e.key] || null;
  if (e.type === 'missile') return C && typeof C.missiles === 'number' && C.missiles <= 1 ? 'lowmissiles' : null;
  if (e.type === 'ore') return chatterHostilesSeen(C) ? null : 'ore'; // not while a hostile is in sight: dropped, not held (the radio queues nothing)
  return null;
}
// a hostile is in sight: any of them that is alive and SEEN (campSeen, src/campsight.js: within the cruiser's sensor range or a fighter's that is out, and the kinds always seen, the towers and the mothership: the ones the HOSTILES panel lists). The ore lines ("Ore secured.", "Ore aboard.") stay off the radio then (card space-game-b14-c19-ore-lines-quiet, BRIEF 14 chunk 19; Troy, 27 Nov 2026: yes): in a fight the radio's one line in 8 seconds is for the fight, and mining news is no news with towers on the screen. They said that in 3.3 with seven towers alive, and why they came at all: a call is made for ANY ore a ship of yours takes (src/campaign.js campPickups: a chunk the cruiser's turrets cut from a rock as she flies by, the ore of a wreck a fighter flies over), by a callsign that goes round the wing, not for the pilot sent to mine
const chatterHostilesSeen = C => !!C && Array.isArray(C.ships) && typeof campSeen === 'function' && C.ships.some(u => u && u.team === 'alien' && u.hp > 0 && campSeen(C, u));

// the orders given since the last look (C.orders counts each one that was carried out, from a key, the strip or the map): the wing answers the first, a recall with "going home"
function chatterOrderDiff(seen, orders) {
  const out = [], up = k => seen && orders && (orders[k] | 0) > (seen[k] | 0);
  if (['launch', 'attack', 'escort', 'guard', 'hold'].some(up)) out.push('copy'); // (hold too: Troy, 17 Dec 2026: the wing answers the fly-to that E gives on empty space, src/campwemouse.js; a mine order stays quiet, as it was)
  if (up('recall')) out.push('home');
  return out;
}

// the scene's one call for each sim event: the computer's own lines hold the radio, the rest may be a call. A stand-in scene with no radio (a test's) hears nothing
function chatterHear(sc, e) {
  if (!sc || !sc.radio || !e) return;
  const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  if (e.type === 'say') chatterHold(sc.radio, now);
  const ev = chatterEventOf(sc.camp, e); if (ev) chatterPush(sc.radio, ev, now, chatterWho(sc.camp, e));
}

function chatterHold(S, now) { if (S) S.hold = now + CHATTER.hold; }

// the lines of a call: camp.chat.<call>.1, .2, ... in content/text/chatter.md
function chatterPool(ev) {
  const out = [];
  for (let i = 1; i < 20; i++) { const k = 'camp.chat.' + ev + '.' + i, t = uiText(k); if (t === k) break; if (typeof lessPraiseNever === 'function' && lessPraiseNever(k)) continue; /* less praise (src/lesspraise.js): "Good kill." is not a kill call */ out.push(t); }
  return out;
}

function chatterPush(S, ev, now, who) { // who: the squad whose pilot makes the call (an order's, a hit's, a kill's), or none: the pilots then take turns
  const mode = chatterMode(), def = CHATTER.events[ev];
  if (!S || !def || mode === 'off') return false;
  if (S.q.length) return false;                                          // one at a time: nothing is queued behind a call
  if (now - (S.at[ev] === undefined ? -1e9 : S.at[ev]) < CHATTER.same[mode]) return false;
  const due = now + def.delay;
  if (due - S.last < CHATTER.gap[mode]) return false;                    // one line in 8 s (Quiet)
  S.at[ev] = now; S.q.push({ ev, due, who: who || null });
  return true;
}

function chatterTick(S, now, busy, out) { // out: the squads that have a pilot out now (the scene's), so the turns skip a pilot who is lost or in the bay; none given: all three
  if (!S || !S.q.length || now < S.q[0].due) return null;
  const p = S.q.shift(), mode = chatterMode();
  if (now > p.due + CHATTER.show) return null;                           // stale (the game was paused or held): not worth saying
  if (mode === 'off' || busy || now < S.hold) return null;              // the computer, a warning or any line has the radio: this call is dropped, not kept
  if (now - S.last < CHATTER.gap[mode]) return null;
  const pool = chatterPool(p.ev); if (!pool.length) return null;
  const R = chatterRoster(); if (!R.length) return null;
  let at = p.who ? R.findIndex(q => q.squad === p.who) : -1;              // the pilot the call belongs to speaks it (the one ordered, hit, or who made the kill) ...
  if (at < 0) {                                                          // ... any other call: the pilots take turns, never the same pilot twice in a row, skipping one who is not out
    const here = Array.isArray(out) && out.length ? R.map((q, k) => out.includes(q.squad) ? k : -1).filter(k => k >= 0) : R.map((q, k) => k);
    at = S.pilot; for (let k = 1; k <= R.length; k++) { const j = ((S.pilot < 0 ? -1 : S.pilot) + k) % R.length; if (here.includes(j)) { at = j; break; } }
    if (at < 0) at = 0;
  }
  S.pilot = at;
  let i = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && i === S.line[p.ev]) i = (i + 1) % pool.length; // and the same line is not said twice running
  S.line[p.ev] = i; S.last = now;
  const pl = R[S.pilot];
  return { ev: p.ev, call: (typeof chatxNameOf === 'function' && chatxNameOf(pl.squad)) || pl.name, who: pl.squad, voice: chatterVoice(pl.id), text: pool[i] }; // call: the pilot's own name, shown before the words
}

// where the line stands: at the bottom left, its left edge the corner frames' margin less the stroke (CAMP.corner.edge - CAMP.corner.ink) and its bottom edge CAMP.corner.radio px up from the screen's bottom, above the key line; a longer line grows upward. (Card space-game-talk-over-fleet-corner put it above the FLEET corner at the bottom left;
// card space-game-keys5-corners moved the four corners to the top, and the radio line stayed here.)
function chatterSpot(C, dx) {
  const K = CAMP.corner; // the corners are all at the top now (card space-game-keys5-corners): the radio line has the bottom left to itself, its bottom edge CAMP.corner.radio px from the screen's bottom (above the key line)
  return { x: K.edge - K.ink + (dx || 0), bottom: H - K.radio };
}

// said in the pilot's voice at prio 0: voiceSay drops it when anything is playing, and it is never queued; false when there is no voice (the scene shows the words anyway)
function chatterPlay(line) {
  if (!line || typeof voiceSay !== 'function') return false;
  try { return !!voiceSay(line.text, 0, line.voice); } catch (e) { return false; }
}
