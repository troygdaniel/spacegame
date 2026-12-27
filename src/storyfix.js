// ---------- THE STORY FIXES OF 13 DEC 2026 (card space-game-story-fixes-13dec; Troy read the questions page and marked twelve holes in missions 1.1 and 1.2 "fix it"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// ONE SWITCH for the whole batch: CAMP.flags.storyfix (on), the address ?storyfix=0. Off, every old line and behaviour is back: nothing here is asked.
// *** EVERY LINE IN THIS FILE, AND EVERY sf. KEY OF content/text/storyfix.md, IS AN ORCH DRAFT FOR TROY TO EDIT. The story is his. ***
// No old line that has a recording was reworded: a fix that needs other words has a NEW line here (or a new sf. key) and the code picks the old or the new by the switch. A new line has no recording: it is text only.
// The story's own files (src/m1story.js, src/m1flow.js, src/m1acts.js, src/m2story.js, src/m2brief.js, src/corrscene.js) and the screens each ask this file in one line; the words that are SPOKEN IN THE STORY are in
// STORYFIX.lines below (in the code, as all of the story's are); the words that are SHOWN ON A SCREEN (the debrief card, the ready room, the board) are keys of content/text/storyfix.md (family sf., shown only).
// What may NOT be said by any line here (tests/storyfix.mjs): that Hale is Stenton before the President says it, where Noor is from, the New Rim, the Free Guard, a gate, an alien, a drone, an AI, who pays the mercenaries.
//   storyfixOn()        the address (?storyfix=0 or =1), then the table's switch
//   storyfixM1() / storyfixM2()   the switch AND the new story's mission 1 / mission 2 (a fix of a story mission does nothing while that story is off)
const STORYFIX = {
  addr: 'storyfix',
  lines: {
    'q18.gone': { who: 'Arjun', text: "The miner's beacon just went dark. We lost him." },     // fix 3: said when the miner dies and Pim is not there to say it himself
    'q18.back': { who: 'Hale', text: 'Pim. Nothing left to do out there. Get back here.' },     // fix 3: the hail's call-back when the miner is dead
    'q19.call': { who: 'Pim', text: "Boat's off you, Blake." },                                 // fix 4: Pim's call-out when he has shot the boat off Blake (Blake's recorded "Nice shot, kid. I owe you." answers it)
    'q26.blake': { who: 'Vance', text: 'Blake...', gap: 1.1, shot: 'vance' },                      // Troy, 13 Dec 2026: after the blast, Vance alone, quiet, sad, resigned, before his "...Get her out of here. Please."
    'q19.last': { who: 'Blake', text: 'See you on the other side.' },                           // fix 4: Blake's last line when Pim did NOT save him: the old line without "Pim. Consider us square."
    'q20.moons': { who: 'Pim', text: 'Nobody from the moons talks like that.' },                // fix 5: the old words, in Pim's mouth (it was Noor's line)
    'q20.turn': { who: 'Vance', text: 'Your people, kid. You tell me how they talk.' },         // fix 5: Vance turns on Pim (it was "Your people, and you know their accent?", to Noor)
    'q20.mine': { who: 'Hale', text: "He's with me. Shoot the ones shooting." },                // fix 5: Hale's answer, for Pim (it was "She's with me.")
    'q20.sorry': { who: 'Vance', text: 'Pim. I spoke out of turn.' },                           // fix 5: the apology, to Pim (it was "Noor. I spoke out of turn.")
    'q20.took': { who: 'Pim', text: "You did. I'll live." },                                    // fix 5: Pim takes it (it was Noor's "Yes, you did.")
    'q21.sato': { who: 'Arjun', text: "Vance has a new wingmate. Sato flies Blake's slot." },   // fix 6: Sato is named before the flight (the 1.2 briefing)
    'q21.slot': { who: 'Pim', text: 'Big slot to fill.' },                                      // fix 6: Pim's answer
    'q22.ship': { who: 'Arjun', text: "One change. Hale flies Vance's ship today." },           // fix 7: the new ship, in the 1.2 briefing (when Vance has handed her over in the corridor)
    'q22.room': { who: 'Hale', text: "She's new to me. Give me room on the first pass." },      // fix 7: Hale's answer
    'q22.word': { who: 'Arjun', text: 'Vance wants a word once we launch. About his ship.' },   // fix 7: the same beat when the hand-over has not been seen (Vance makes the offer on the radio at Ceres)
    'q23.ally': { who: 'President', text: 'One ally, out on the Rim. We meet alone, and in secret.' },                     // fix 8: who her "friends" are, as far as she says
    'q23.odd': { who: 'President', text: 'Ships out there keep seeing things nobody can explain. I mean to listen.' },  // fix 8: and why she goes
    'q24.lift': { who: 'Ceres', text: 'Guard is lifting now. Two ships.' },                     // fix 9: Ceres answers Hale's call with ships (it was "Twelve minutes out.", and nobody ever came)
    'q26.gone': { who: 'Vance', text: "Blake. ...He's gone.", gap: 1.1, shot: 'vance' },          // Troy, 19 Dec 2026, of 'q26.blake' above: "its weak", and how it should sound: low energy, like the wind got sucked out of him, not loud or angry. NEW WORDS (CAMP.flags.sf19line, ?sf19line=0; storyfixVanceGone), said in the place of 'q26.blake'; NO RECORDING YET: text only until Troy records it (quiet, flat, the name barely said, then the fact under his breath)
    'q24.go': { who: 'Foreman', text: 'I see them. Go.' },                                      // fix 9: the Foreman's answer in the moment, after Hale's "I'm leaving you Ceres. Hold tight."
    'q25.out': { who: 'Noor', text: "It's not running for the belt. That heading is outward." }   // fix 10: Noor notices where the runner is going: the heading, and nothing else. Nobody answers for a second
  },   // the story's spoken lines, by fix: id -> { who, text } (each fix below adds its own)
  nobye: { pause: 1.6, square: 'Pim. Consider us square.' },   // (square, change 6b, 19 Dec 2026: Troy's words were that Blake should not say it AT ALL, so when Pim DID save him the line is these words only, the old line's shot, hold and 'go' kept. The recording is of the whole old sentence and is found by its exact words, so the short line is TEXT ONLY until Troy records it. The sentence that follows here about that line being as it was is true only with the switch off)
  // nobye, as first written (change 6): BLAKE'S "See you on the other side." IS NOT SAID (Troy, 19 Dec 2026: "when he says 'see you on the other...' cut off on side.. dont say it"; CAMP.flags.sf19bye, ?sf19bye=0; storyfixNoBye): when Pim did not save him, Blake's last words are "No can do. This is a one-way trip."; where the line 'q19.last' was, the camera holds on him this many seconds with nothing said, and he goes (the line's own shot and its 'go' are the beat's). The line when Pim DID save him ("Pim. Consider us square. See you on the other side.", one recording) is as it was
  decoy: "The hold's empty. It was a decoy.",   // FIX 2 (question 17): Pim's line in the middle of the hail, which nobody answers and which says the opposite of his "Miner's safe. I'm walking him back toward Earth.": not said (the line and its recording stay in src/m1story.js)
  // FIX 3 (question 18): the miner can die, and then nothing later said so unless Pim was with him at that moment
  callback: 'Pim. Drop it and get back here.',   // Hale's line of the hail that calls Pim in from the miner: with the miner dead there is nothing to drop, and Hale says 'q18.back' in its place (the old line and its recording stay)
  // FIX 4 (question 19): Blake's "Pim. Consider us square." needs Pim to have pulled a boat off him, and that was only words
  save: { order: 'Pim, go. Get that boat off Blake.', square: 'Pim. Consider us square. See you on the other side.', thanks: 'Nice shot, kid. I owe you.',   // the three old lines the fix hangs on (Hale's order, Blake's last line, Blake's thanks): found by their words, never changed
    hp: 10, tail: 130, limit: 24, again: 1, store: 'longhaul.campaign.storyfix.square',   // the boat's hull when it is marked (one hit of Pim's guns: his first shot that lands takes it), how far behind Blake it sits (px, on his tail), seconds Pim has, how often his order is given again (s), and where the browser remembers whether Blake said "square" (for the corridor's version d)
    ring: { color: 0xff5a4a, w: 1.6, a: 0.85, k: 1.5, pulse: 5 }, line: { a: 0.35, pim: 0x7af0c8 } },   // the cue on the screen while the boat is on him: a red ring that beats on the boat, a faint red line from it to Blake, a faint mint line from Pim to it
  // FIX 5 (question 20): in 1.2 Vance turned on Noor as a moon-dweller, and she is not one (where she is from is not said anywhere). He turns on PIM, whose people the moons are. old words -> the line that is said in their place
  swap5: { 'Nobody from the moons talks like that.': 'q20.moons', 'Your people, and you know their accent?': 'q20.turn', "She's with me. Shoot the ones shooting.": 'q20.mine', 'Noor. I spoke out of turn.': 'q20.sorry', 'Yes, you did.': 'q20.took' },
  beat5: { after: 'q20.turn', pause: 0.8 },   // Noor's silent held beat: after Vance's line nobody speaks for this long (she says nothing; Hale answers for Pim)
  noCorr: ['1.1-b'],                          // the corridor's versions that are not played: b has Noor look for the Moon out of the window and Pim ask "Homesick?"
  // FIX 6 (question 21): Sato was first named in the middle of the ambush ("Sato's hit!"). The 1.2 briefing names Sato: two lines, said after this old line of the talk (found by its words)
  // FIX 7 (question 22): the 1.2 briefing said nothing of the ship Hale is about to fly. Two lines when Vance has handed her over in the corridor (version a of the change after 1.1: corrHanded('m2ship'), as the flight's own radio reads it),
  // and one line that only points at the radio when he has not (then Vance's offer at Ceres is still to come, and the briefing must not say it for him)
  brief: { sato: { after: 'Her two bodyguards stay with her. When she goes, she goes quietly.', ids: ['q21.sato', 'q21.slot'] },
    ship: { after: 'Her two bodyguards stay with her. When she goes, she goes quietly.', ids: ['q22.ship', 'q22.room'], needs: () => typeof corrHanded === 'function' && corrHanded('m2ship') && !(typeof m2refuseOn === 'function' && m2refuseOn()) },   // (src/m2refuse.js: he does not fly her today, so neither line of this fix is said)
    word: { after: 'Her two bodyguards stay with her. When she goes, she goes quietly.', ids: ['q22.word'], needs: () => !(typeof corrHanded === 'function' && corrHanded('m2ship')) && !(typeof m2refuseOn === 'function' && m2refuseOn()) } },
  // FIX 8 (question 23): "My friends are waiting for me" never said who, or why the President of Earth slips away with two escorts. Two lines of hers, said after this old line of the scene in which she leaves (found by its words)
  why: { scene: 'leaves', after: 'More than two looks like an army.', ids: ['q23.ally', 'q23.odd'], gap: 0.6 },
  // FIX 9 (question 24): Hale asked Ceres for a guard on the east claim, Ceres said "Twelve minutes out.", nobody came and the Foreman's "You're leaving us?" was never answered. Now two guard ships lift from Ceres as he asks
  guard: { scene: 'mayday', call: 'Ceres, I need a guard on the east claim. Now.', old: 'Twelve minutes out.', lift: 'q24.lift', after: "I'm leaving you Ceres. Hold tight.", go: 'q24.go', gap: 0.5,   // the old lines the fix hangs on, and the new ones
    kind: 'patrol', n: 2, name: 'Ceres Guard', off: 260, apart: 70, r: 320, tid: 'sfguard' },   // the ships: the traffic table's armed patrol, this many, named so, lifting this far from Ceres on the claim's side and this far apart, ranging this far round the claim
  // FIX 10 (question 25, and Troy on 13 Dec: "the runner heads to the new rim, noor notices"): the end of 1.2. The ship with no cockpit runs OUTWARD: straight away from the Sun (the line from the Sun through the runner, on the flight
  // screen and on the Tab map alike: at Ceres the Sun is far to the upper left, so outward is to the right and a little down). Noor says the heading after Arjun's old line, and nobody speaks for a second. The won card's two lines close it
  runner: { scene: 'runner', after: 'One still running. No cockpit. Heading deep into the belt.', id: 'q25.out', gap: 0.6, hold: 1.0, far: 40000, stand: 2600 },   // the old line Noor's follows, the silence after hers (s), how far out the point it runs for is (px: never reached), and how far from the President it stands off while it waits for its line (px, on her outward side)
  // FIX 10b (Troy, 13 Dec 2026, option B): the RUNNER FIRST. The fight ended, the runner then sat ~40 s through the President's scene before Arjun saw it. Now Arjun's scene comes first, then the President's, opened by her
  // "Ships out there keep seeing things nobody can explain." (moved from her leaving: order only, no word changed). A sub-switch under this one: the address ?sforder=0 is the old order with every other fix on
  order: { addr: 'sforder', first: 'runner', then: 'safe', move: 'q23.odd', from: 'leaves', after: 'Somebody wants this war' },   // the moved line comes as her answer to Hale's line that starts so (ORCH's pick, Troy agreed 13 Dec 2026); not found: it opens her scene
  // FIX 11 (question 26): after 1.2 the board went straight on into the old campaign (1.3 "Haulers home", then Alpha Centauri and the aliens), as if it were the story's next chapter
  story: ['1.1', '1.2'],                      // the missions of the story so far; every other mission is an older one
  section: { room: 28, foot: 642 },           // (Troy, 13 Dec, option A) the older missions' ONE heading: the room it takes above the first older row, and the lowest a tile may reach (px of the 1280x720 picture: the panel ends at 650)
  // FIX 12 (question 27): the board's second line for 1.1 still said "Pirates lie in wait." (the old campaign's ambush, told before the flight). The key of the old line -> the key of the words shown in its place
  text: { 'camp.m.1.1.b2': 'sf.m11.b2' },
  // FIX 1 (question 16): mission 1.1's own debrief and ready-room line. The card said "Transport's in. Three out, three back." / "Three berths filled. Thank you." and the room "Clean run. That's how it's done." after Blake's death.
  won: { '1.1': [['hale', 'sf.won11.1'], ['arjun', 'sf.won11.2'], ['arjun', 'sf.won11.3']], '1.2': [['arjun', 'sf.won12.1'], ['hale', 'sf.won12.2']] },   // (1.2: fix 10)
    // the won card's exchange, in the shape of a row of src/campxchatdata.js (who, key); never in the voice pack's list (the rows of CHATX_EXCHANGES are; these are not rows of it)
  room11: [['hale', 'sf.room11.1'], ['noor', 'sf.room11.2']]           // the line a pilot says in the ready room when 1.1 has just been won (one of them, by the visit's number, as the room's own pools)
};
function storyfixOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]storyfix=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(STORYFIX.addr);
}
const storyfixM1 = () => storyfixOn() && typeof m1storyOn === 'function' && m1storyOn();
const storyfixM2 = () => storyfixOn() && typeof m2storyOn === 'function' && m2storyOn();
function storyfixVanceGone() {   // Vance's line after the blast is the new one, 'q26.gone' (19 Dec 2026): the address (?sf19line=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]sf19line=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('sf19line');
}
const storyfixLine = (id, extra) => Object.assign({}, STORYFIX.lines[id], extra || {});   // a line of the table as a scene's line (its timing and its order are the scene's: extra)

// ---- FIX 1 (question 16): 1.1's sober debrief and ready room ----
// the won card's exchange for a story mission, as chatxLines gives a row's (src/campxchat.js), or null (the switch off, that story off, the characters' exchanges off, any other mission or card): src/campaignscene.js chatCard asks first
function storyfixCard(surface, mission) {
  if (surface !== 'won' || typeof chatxOn !== 'function' || !chatxOn() || typeof chatxLines !== 'function' || (typeof chatterMode === 'function' && chatterMode() === 'off')) return null;
  const rows = STORYFIX.won[mission]; if (!rows) return null;
  if (mission === '1.1' ? !storyfixM1() || (typeof m11leanOn === 'function' && m11leanOn()) : mission === '1.2' ? !storyfixM2() : true) return null;   // (the lean 1.1: the won card's own exchange, not "Blake paid for it")
  return chatxLines({ lines: rows });
}
// has mission 1.1 of the new story just been won? The ready room then has its own sober pool, and no "Clean run" exchange.
// WHICH MISSION WAS JUST WON (Troy, 18 Dec 2026, in the room after flying 1.1 again with 1.1 to 1.3 done, Hale's "Clean run. That's how it's done.": "it wasnt a clean run .. blake died"): the rule was "1.1 has a result and 1.2 is the
// next to fly", which a save that is further on never meets. It is now the mission that was flown last in this visit (src/campaign.js campFlownKey: a first run or a replay), whatever is next; only where the page does not know
// (opened cold in the room) is it the old rule. STORYFIX.dies is the table: the missions in which a named friendly dies by the story, so no line may praise a clean run after them (1.1: Blake). A mission added there needs its own sober pool too.
STORYFIX.dies = { '1.1': 'Blake' };
function storyfixJust(P, key, nextI) {   // was `key` the mission just won: the one flown last in this visit, or with none known the one before the next to fly (nextI: that next one's place in level 1)
  if (!P || !P.results || !P.results[key]) return false;
  const f = typeof campFlownKey === 'function' ? campFlownKey() : ''; if (f) return f === key;
  if (typeof campHubNext !== 'function') return false; const nx = campHubNext(P); return nx.level === 1 && nx.i === nextI;
}
function storyfixAfter11(P) { return storyfixM1() && !!STORYFIX.dies['1.1'] && !(typeof m11leanOn === 'function' && m11leanOn()) && storyfixJust(P, '1.1', 1); }   // (the lean 1.1, src/m11lean.js: Blake is not in it and nobody dies, so the sober lines are not said)
// LEFTOVER (13 Dec 2026, card space-game-play-tweaks-13dec): the ready room after 1.2 was still cheerful ("Clean run. That's how it's done.", "Who flies first?") after the ambush on the President and "Somebody wants this war".
// There is no sober line for it yet (the words are Troy's to write), so while 1.2 is the mission just won the room says NOTHING after the win, and the cheerful exchange is not played: silence. The hello lines (coming in from the title) are as they were
function storyfixAfter12(P) { return storyfixM2() && storyfixJust(P, '1.2', 2); }   // (the mission just won, as storyfixAfter11: a replay of 1.2 from further on is quiet too, and a replay of another mission from here is not)
const storyfixRoomQuiet = (P, how) => !!how && (storyfixAfter12(P) || (typeof storyjoinQuiet === 'function' && storyjoinQuiet(P)));   // (and after Missions 3 and 4 of the joined story: src/storyjoin.js)   // src/walkinroom.js wroomLine asks: no line after that win
const storyfixRoomPool = (P, how) => (how && storyfixAfter11(P) ? STORYFIX.room11 : null);   // src/walkinroom.js wroomLine asks: after a WIN only (how), never as you come in from the title
// THE BEAT AFTER 1.2 (card sg-run-h32-readyroom; Troy, 13 Dec 2026, his words for Pim: "Outward. Who runs outward?", and for Noor: "make the silence clear"). Once, the first time in the ready room after 1.2 is won: Pim asks it,
// a short pause, then Noor's own bubble shows only "..." with her name, held, and she turns away from him. No caption. Then quiet: nothing after it. In place of the room's line on that visit (after the win it has none: the
// LEFTOVER above; from the title, the hello line is not said that once). Never with the bookend after 1.1 due (src/openhook.js): that one goes first, and this waits for the next visit. Remembered in a key of its own beside the save, as the bookend is;
// a campaign begun again (1.2 not won) forgets it. Pim's line is spoken in his recorded voice once Troy records it (the voice pack's source storyfix.room, below); Noor's "..." is text only, never in the pack's list.
// Drawn only in the ready room of the opening's look (src/readyroomlook.js); the old flat room (?readyroom=0) stays quiet as before.
STORYFIX.room12 = { keys: { pim: 'sf.room12.pim', noor: 'sf.room12.noor' }, store: 'longhaul.campaign.storyfix.room12', delay: 1200, pause: 0.9, hold: 2.5, turn: 'noor', from: 'pim' };   // delay: ms in the room before Pim speaks; pause: s after his line is read before Noor's bubble; hold: s her "..." stays; turn: who turns away from whom
const storyfixRoom12Seen = () => { try { return typeof localStorage !== 'undefined' && localStorage.getItem(STORYFIX.room12.store) === '1'; } catch (e) { return false; } };
function storyfixRoom12Mark() { try { localStorage.setItem(STORYFIX.room12.store, '1'); return true; } catch (e) { return false; } }
function storyfixRoom12Due(P) {   // is the beat due for this save (src/readyroomlook.js rrlEnter asks)
  if (!(P && P.results && P.results['1.2'])) { try { if (typeof localStorage !== 'undefined' && localStorage.getItem(STORYFIX.room12.store) !== null) localStorage.removeItem(STORYFIX.room12.store); } catch (e) { /* storage is optional */ } return false; }
  return storyfixAfter12(P) && !storyfixRoom12Seen();
}
function storyfixRoom12Lines() {   // the two lines, as a talk given as data (src/opentalk.js otNew): Pim at the typing's own speed, then the pause; Noor's "..." held
  const K = STORYFIX.room12, tx = k => (typeof uiText === 'function' ? String(uiText(k)) : k);
  return [{ who: 'pim', key: K.keys.pim, text: tx(K.keys.pim), gap: K.pause }, { who: 'noor', key: K.keys.noor, text: tx(K.keys.noor), wait: K.hold }];
}
// every frame of the ready room (src/readyroomlook.js rrlTick): R.sf12 is { t } when the beat is due; a: how much of the room's foot is on show (0 when a page is open or the door is taken). The bookend's own way (src/openhook.js openHookBackTick)
function storyfixRoom12Tick(sc, R, time, a) {
  const X = R && R.sf12, bub = typeof talkBubbleOn === 'function' && talkBubbleOn() && typeof talkBubbleTalk === 'function' && typeof TALKBUBBLE === 'object', T = bub ? talkBubbleTalk() : typeof window !== 'undefined' ? window.OPENTALK : null; if (!X || X.over || !T) return false;
  const dt = X.at == null ? 0 : Math.max(0, Math.min(100, time - X.at)); X.at = time; X.t = (X.t || 0) + dt;
  const end = () => { X.over = true; if (X.on) { try { T.leave(); } catch (e) {} if (typeof openVoiceEnd === 'function') { try { openVoiceEnd(); } catch (e) {} } } X.on = false; };
  if (a < 0.999) { if (X.on || X.t > 0) end(); return false; }   // (he has gone on: a page, the door. Not said over that; said in full another time unless Noor's "..." had come up)
  if (!X.on) {
    if (X.t < STORYFIX.room12.delay) return false;
    const who = R.who || {}, lines = storyfixRoom12Lines(); X.n = lines.length; const talk = { id: 'sfroom12', lines, hint: ' ', at: w => (who[w] ? { x: Math.max(240, Math.min(1040, who[w].x)), y: 540 } : null) };
    if (bub && T === TALKBUBBLE && R.rrl && R.rrl.L && typeof rrlBubble === 'function') { const L = R.rrl.L, ask = w => rrlBubble(L, { who: w, name: '', text: '' }), D = typeof RRLOOK === 'object' ? RRLOOK.depth + 0.3 : 79.7; Object.assign(talk, { head: w => ask(w).head, heads: () => ask('').heads, keep: () => ask('').keep, at: null, make: { depth: D, step: 0.005, free: true, hint: false } }); }   // (each line by its speaker's head, in the room's own layers)
    if (!T.enter({ scene: sc, layer: null }, talk)) { X.over = true; return false; } X.on = true;
  }
  let d = dt; if (typeof openVoiceStep === 'function' && typeof T.now === 'function') { try { d = openVoiceStep(T.now(), dt, typeof performance !== 'undefined' ? performance.now() : time); } catch (e) { d = dt; } }   // (Pim's recording, once there is one; "..." has none)
  T.update(d);
  const now = typeof T.now === 'function' ? T.now() : null;
  if (!X.turned && now && now.key === STORYFIX.room12.keys.noor) { X.turned = true; if (typeof rrlTurn === 'function') X.turn = rrlTurn(R, STORYFIX.room12.turn, STORYFIX.room12.from); }   // Noor turns away from Pim as her silence comes up, and stays so
  if (!X.marked && (T.done() || (now && now.i >= (X.n || 2) - 1))) { X.marked = true; storyfixRoom12Mark(); }   // once her "..." is up it has been said
  if (T.done()) end();
  return true;
}
// the voice pack's list (src/voicepack.js): Pim's line, in his own recorded voice (the opening's ElevenLabs voice of him, src/opentalk.js). Always listed, switch or not: it is what Troy records (node tools/voicepack.mjs --only storyfix.room)
function storyfixVoiceLines() {
  const out = [], K = STORYFIX.room12.keys, who = 'pim', text = typeof UI_TEXT === 'object' ? UI_TEXT[K.pim] : '', c = typeof OPENTALK_ELEVEN === 'object' ? OPENTALK_ELEVEN[who] : null, v = typeof OPENTALK_VOICE === 'object' ? OPENTALK_VOICE[who] : null;
  if (c && v && typeof text === 'string' && text) out.push({ key: K.pim, text, voice: v, eleven: { id: c.id, model: c.model, say: '' } });
  return out;
}
if (typeof voicePackSource === 'function') voicePackSource({ id: 'storyfix.room', voice: 'cast', lines: storyfixVoiceLines });

// ---- FIX 2 (question 17): the decoy line is not said ----
// the hail's lines for this battle (src/m1story.js m1storyBegin asks): the table's own, without Pim's decoy line. Troy: "remove the decoy comment, or fix it". Nothing else of the hail moves: the line before it and the line after it keep their own gaps
function storyfixHail(lines, C) {
  if (!storyfixM1()) return lines;
  const dead = !!(C && C.cues && C.cues.minergone != null);   // (fix 3: the miner is dead: Hale's call-back does not say "Drop it")
  return lines.filter(l => l.text !== STORYFIX.decoy).map(l => (dead && l.text === STORYFIX.callback ? Object.assign({}, l, STORYFIX.lines['q18.back']) : l));
}

// ---- FIX 3 (question 18): the miner's death is told, and the later lines follow it ----
// What was there: Pim says "Hale... the miner didn't make it." when the miner dies WHILE Pim is with him (scene 'minerlost'), and then "Miner's safe" is not said. What was missing: a miner who dies when Pim is lost, or was never
// sent, or is already back, dies in silence; and the hail still calls Pim in with "Drop it". Now the battle fires the cue 'minergone' whenever the miner dies (src/m1story.js m1storyErrand, only with the switch on), and:
//   a scene 'minergone' (Arjun, one line) is said six seconds later UNLESS Pim's own report has begun (the cue 'sfminertold', fired by the first line of 'minerlost')
//   the hail's call-back is Hale's 'q18.back' (storyfixHail, above)
// the scene table of Mission 1 with the fixes' scenes: a copy of the flow's own (src/m1flow.js M1FLOW, untouched), or null with the switch off (src/m1story.js m1storyDo asks once a battle)
function storyfixM1Table() {
  if (!storyfixM1() || typeof M1FLOW !== 'object') return null;
  const scenes = [];
  M1FLOW.scenes.forEach(sc => {
    if (sc.id === 'minerlost') { scenes.push(Object.assign({}, sc, { go: 'sfminertold' })); scenes.push({ id: 'minergone', when: { cue: 'minergone', secs: 6 }, skip: 'sfminertold', noRec: true, sf: true, lines: [storyfixLine('q18.gone')] }); }
    else if (sc.id === 'fight1') scenes.push(Object.assign({}, sc, { lines: sc.lines.map(l => (l.text === STORYFIX.save.order ? Object.assign({}, l, { do: 'sfsave' }) : l)) }));   // (fix 4: Hale's line is an order)
    else if (sc.id === 'fight2') scenes.push(Object.assign({}, sc, { sf4: true, when: { after: 'fight1', test: 'sfsaveover', secs: 1 } }));   // (fix 4: Blake's thanks wait for the boat: said when Pim has shot it off him, or when that is over some other way)
    else scenes.push(sc);
  });
  return Object.assign({}, M1FLOW, { scenes, tests: { sfsaveover: C => !C.m1.sf || C.m1.sf.over } });
}

// ---- FIX 4 (question 19): Pim pulls a boat off Blake, seen and said; "square" only then ----
// What was there: in the fight Blake says "Escort two, I have a boat on me!", Hale says "Pim, go. Get that boat off Blake.", nothing happens on the screen, Blake thanks whoever has a kill, and a minute later his last words are
// "Pim. Consider us square." Now Hale's line is an ORDER (do: 'sfsave'): the hostile nearest Blake is marked as the boat that is on him (it sits on his tail, its hull cut to one hit of Pim's guns, a red ring beating on it and a line to Blake), and Pim
// is given the pilots' own Attack on it (a mint line from him to it). If PIM's shot kills it within STORYFIX.save.limit seconds, he calls it out ('q19.call') and Blake's recorded thanks answers him, and Blake's last line is the old
// one. If anyone else kills it, or the time runs out (the boat is let go), the fight's old lines are said and Blake's last line has no "Pim. Consider us square." ('q19.last'). Whether he said it is remembered beside the save, so
// the corridor's version d (Vance: "You pulled a boat off him.") is played only after a battle in which it happened.
function storyfixSave(C) {
  const M = C && C.m1; if (!M || M.sf || !storyfixM1()) return false;
  const K = STORYFIX.save, blake = typeof m1storyBlakeUnit === 'function' ? m1storyBlakeUnit(C) : null, pim = typeof m1storyUnit === 'function' ? m1storyUnit(C, 'Pim') : null, sec = typeof m1flowClock === 'function' ? m1flowClock(C) : C.t / 1000;
  const S = M.sf = { t0: sec, boat: '', pim: pim ? pim.id : '', last: '', saved: false, over: false, why: '', next: 0 };
  const foes = blake ? C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !u.untargetable && u.kind !== 'torpedo') : [];
  if (!blake || !pim || pim.docked || !foes.length) { S.over = true; S.why = 'none'; return false; }
  const boat = foes.sort((a, b) => Math.hypot(a.x - blake.x, a.y - blake.y) - Math.hypot(b.x - blake.x, b.y - blake.y))[0];
  if (boat.m1hold && boat.m1hold.kind === 'form' && typeof m1storyFormBreak === 'function') m1storyFormBreak(C, boat.m1hold);   // (it leaves the wedge it charged in)
  boat.sfBoat = true; boat.hp = Math.min(boat.hp, K.hp); boat.shield = 0; boat.m1hold = { kind: 'sfboat', tid: blake.id, ph: 0 };
  if (pim.m1hold) pim.m1hold = null;
  S.boat = boat.id; C.cues.sfsave = C.t; C.events.push({ type: 'sfsave', stage: 'go', boat: boat.id, pim: pim.id, blake: blake.id });
  return true;
}
function storyfixBoatHold(C, u, dt) {   // the boat sits on Blake's tail until it is shot or let go (src/m1story.js m1storyHold)
  const h = u.m1hold, b = C.by[h.tid], K = STORYFIX.save; if (!b || b.hp <= 0) { u.m1hold = null; return false; }
  const rot = b.rot || 0, x = b.x - Math.cos(rot) * K.tail, y = b.y - Math.sin(rot) * K.tail;   // (on his tail: a steady place behind him, its nose on him)
  campSeek(u, x, y, dt, Math.atan2(b.y - u.y, b.x - u.x)); return true;
}
function storyfixSaveStep(C, dt) {
  const M = C.m1, S = M.sf, K = STORYFIX.save; if (!S || S.over) return;
  const boat = C.by[S.boat], pim = C.by[S.pim], sec = typeof m1flowClock === 'function' ? m1flowClock(C) : C.t / 1000;
  const end = why => { S.over = true; S.why = why; S.saved = why === 'pim'; const b = C.by[S.boat]; if (b && b.hp > 0) { b.sfBoat = false; if (b.m1hold && b.m1hold.kind === 'sfboat') b.m1hold = null; } C.cues[S.saved ? 'sfsaved' : 'sfnotsaved'] = C.t; C.events.push({ type: 'sfsave', stage: S.saved ? 'saved' : 'over', why }); };
  if (!boat || boat.hp <= 0) return end(S.last === S.pim ? 'pim' : 'other');
  if (!pim || pim.hp <= 0) return end('pimlost');
  if (sec - S.t0 >= K.limit || M.act) return end('time');   // (the time is up, or the cost has begun: the boat is let go)
  S.next -= dt; if (S.next > 0) return; S.next = K.again;
  if (typeof CAMPWING_ORDER === 'object' && typeof campWingById === 'function') { const tg = campWingById(C, boat.id); if (tg) { pim.order = CAMPWING_ORDER.attack(C, pim, tg, 0); pim.order.tg = { kind: tg.kind, id: tg.id, ref: tg.ref, name: tg.name, x: tg.x, y: tg.y }; pim.move = null; } }
}
// a hit on the boat (src/campaign.js campHurt asks): only Pim's shots and the shots of the fighter the player flies get through; the escorts' own guns and the cruiser's turrets glance off it, or it would be dead before Pim had turned
function storyfixBoatHit(C, u, dmg, byId) { const S = C.m1 && C.m1.sf; if (!S || S.over || u.id !== S.boat) return dmg; const ok = !!byId && (byId === S.pim || !!(C.cockpit && byId === C.cockpit.id)); if (ok && dmg > 0) S.last = byId; return ok ? dmg : 0; }   // (S.last: whose shot landed last; the dead leave the battle's list in the same tick, so the killer is read here)
const storyfixSaved = C => !!(C && C.m1 && C.m1.sf && C.m1.sf.saved);
// a scene's lines for what happened in this battle, or null for the scene's own (src/m1flow.js asks as it puts a scene on stage)
function storyfixSceneLines(C, sc) {
  if (!sc || !sc.sf4 || !storyfixSaved(C)) return null;
  return [storyfixLine('q19.call'), { who: 'Blake', text: STORYFIX.save.thanks, gap: 0.5 }];
}
function storyfixNoBye() {   // Blake's "See you on the other side." is not said (19 Dec 2026): the address (?sf19bye=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]sf19bye=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('sf19bye');
}
// an act's lines for this battle (src/m1acts.js m1actBegin asks): the cost, with Blake's last line as it fits; whether he said "square" is remembered beside the save
function storyfixActLines(C, id, lines) {
  if (id !== 'cost' || !storyfixM1()) return lines;
  const sq = storyfixSaved(C); try { localStorage.setItem(STORYFIX.save.store, sq ? '1' : '0'); } catch (e) { /* storage is optional */ }
  const out = sq ? lines.map(l => (l.text === STORYFIX.save.square && storyfixNoBye() ? Object.assign({}, l, { text: STORYFIX.nobye.square }) : l)) : lines.map(l => (l.text !== STORYFIX.save.square ? l : storyfixNoBye() ? { pause: STORYFIX.nobye.pause, shot: l.shot, do: l.do } : Object.assign({}, l, STORYFIX.lines['q19.last'])));   // (19 Dec 2026: the line is not said; a silent beat with its shot and its 'go')
  const at = out.findIndex(l => l && l.shot === 'blast' && l.pause);   // (Vance's quiet "Blake..." goes right after the blast's pause)
  if (at >= 0) out.splice(at + 1, 0, Object.assign({}, STORYFIX.lines[storyfixVanceGone() ? 'q26.gone' : 'q26.blake']));   // ("Blake. ...He's gone." since 19 Dec 2026)
  return out;
}
// may this version of a corridor scene be played (src/corrscene.js corrFor asks)? Version d of the change after 1.1 has Vance say "You pulled a boat off him": not after a battle in which Pim did not
function storyfixCorrOk(s) {
  if (!storyfixOn() || !s) return true;
  if (STORYFIX.noCorr.indexOf(s.id) >= 0) return false;   // (fix 5: a version in which Noor says where she is from)
  if (s.id === '1.1-d') { let v = null; try { v = localStorage.getItem(STORYFIX.save.store); } catch (e) { /* storage is optional */ } return v !== '0'; }
  return true;
}
// the cue on the screen (a piece of the feel pieces' frame, src/campjuice.js: the picture only, nothing is written)
function storyfixSaveMarks(C) {   // PURE: what to draw now: { boat, blake, pim } as points, or null
  const S = C && C.m1 && C.m1.sf; if (!S || S.over || !S.boat) return null;
  const boat = C.by[S.boat], pim = C.by[S.pim], blake = typeof m1storyBlakeUnit === 'function' ? m1storyBlakeUnit(C) : null; if (!boat || boat.hp <= 0) return null;
  return { boat: { x: boat.x, y: boat.y, r: boat.r || 16 }, blake: blake ? { x: blake.x, y: blake.y } : null, pim: pim && pim.hp > 0 ? { x: pim.x, y: pim.y } : null };
}
if (typeof document !== 'undefined' && typeof addEventListener === 'function') addEventListener('load', () => {   // (the feel pieces' file is later in the page than this one)
  if (typeof campJuicePart !== 'function') return;
  campJuicePart({ id: 'sfsave', flag: STORYFIX.addr,
    frame(s, dt, me, g) {
      const C = s.camp, m = C ? storyfixSaveMarks(C) : null, K = STORYFIX.save; if (!m || !g || typeof g.strokeCircle !== 'function' || s.mode !== 'play') return;
      const z = typeof campJuiceUnit === 'function' ? campJuiceUnit(s) : 1, beat = 0.5 + 0.5 * Math.sin(C.t / 1000 * K.ring.pulse * 2);
      g.lineStyle(K.ring.w * z, K.ring.color, K.ring.a * (0.55 + 0.45 * beat)); g.strokeCircle(m.boat.x, m.boat.y, Math.max(m.boat.r * K.ring.k, 15 * z) * (1 + 0.12 * beat));
      if (m.blake && typeof g.lineBetween === 'function') { g.lineStyle(1 * z, K.ring.color, K.line.a); g.lineBetween(m.boat.x, m.boat.y, m.blake.x, m.blake.y); }
      if (m.pim && typeof g.lineBetween === 'function') { g.lineStyle(1 * z, K.line.pim, K.line.a); g.lineBetween(m.pim.x, m.pim.y, m.boat.x, m.boat.y); }
    } });
});

// ---- FIX 5 (question 20) and the other fixes of Mission 1.2's radio: the scene table with the fixes' lines ----
// the table of 1.2 for this battle (src/m2story.js m2storyTable asks): a copy with the lines swapped by their old words, or the table as it was with the switch off. Each fix below adds its own part
function storyfixM2Table(T) {
  if (!storyfixM2() || !T || !T.scenes) return T;
  const K = STORYFIX, fixes = STORYFIX.m2fix || [];
  let scenes = T.scenes.map(sc => {
    const lines = []; let hit = false;
    sc.lines.forEach(l => { const id = l.text != null ? K.swap5[l.text] : null; if (!id) { lines.push(l); return; } hit = true; lines.push(Object.assign({}, l, K.lines[id])); if (id === K.beat5.after) lines.push({ pause: K.beat5.pause, beat: 'noor' }); });
    return hit ? Object.assign({}, sc, { lines }) : sc;
  });
  let out = Object.assign({}, T, { scenes });
  fixes.forEach(f => { out = f(out) || out; });
  return out;
}

// ---- FIX 6 (question 21) and FIX 7 (question 22): the 1.2 briefing names Sato, and says a word about the new ship ----
// the lines of the 1.2 briefing (src/m2brief.js m2briefPlan asks): the talk's own with each fix's lines put in after the old line it follows, or the talk as it was. A new line keeps the map where the line before it had it (no camera move)
function storyfixBriefLines(lines) {
  if (!storyfixM2() || !Array.isArray(lines)) return lines;
  const B = STORYFIX.brief, out = [];
  lines.forEach(l => { if (STORYFIX.salute.indexOf(l.text) >= 0) return; out.push(l); Object.keys(B).forEach(k => { const f = B[k]; if (f.after !== l.text || (f.needs && !f.needs())) return; f.ids.forEach(id => out.push(Object.assign({ tpl: l.tpl, sf: id }, STORYFIX.lines[id]))); }); });
  return out;
}
// SALUTE ONCE (Troy, 13 Dec 2026, "u pick"; ORCH picked): Pim asked about saluting twice. The ready room after 1.1 keeps his "Uh... oh! Admiral Hale!! Do we salute you now??" (open.hook.back.pim2, Troy's own words);
// the 1.2 briefing drops its pair (found by their words; Hale's answer does not stand without the question). Off, both are said as before
STORYFIX.salute = ['Do we salute you now, Admiral?', 'No. You fly where I tell you, same as before.'];

// ---- FIX 8 (question 23): the President says whom she is going to meet, and why ----
// a helper of the 1.2 fixes: the table with `add` lines put into scene `id` after the old line whose words are `after` (or at the scene's end when the line is not found: never dropped)
function storyfixM2Put(T, id, after, add) {
  return Object.assign({}, T, { scenes: T.scenes.map(sc => { if (sc.id !== id) return sc; const i = sc.lines.findIndex(l => l.text === after), lines = sc.lines.slice(); lines.splice(i < 0 ? lines.length : i + 1, 0, ...add); return Object.assign({}, sc, { lines }); }) });
}
STORYFIX.m2fix = [];   // the parts the fixes add to Mission 1.2's table, in order (storyfixM2Table runs them)
STORYFIX.m2fix.push(T => { const W = STORYFIX.why; return storyfixM2Put(T, W.scene, W.after, W.ids.map(id => storyfixLine(id, { gap: W.gap }))); });

// ---- FIX 9 (question 24): the guard Hale asks Ceres for comes, and the Foreman answers ----
// Hale's "Ceres, I need a guard on the east claim. Now." is an order (do: 'sfguard', src/m2story.js m2storyDo): two of the traffic table's armed patrols lift from Ceres on the claim's side and fly to the claim (their post: the
// patrol's own ways fly them there, range round it and shoot a raider that comes near; nothing new is flown). They are neutral ships, named "Ceres Guard 1" and "2", on the screen and on the map as any patrol is.
// Ceres says they are lifting (in place of "Twelve minutes out."), and after Hale's "I'm leaving you Ceres. Hold tight." the Foreman has his answer: he sees them.
function storyfixGuard(C) {
  const M = C && C.m1, K = STORYFIX.guard; if (!M || !M.m2 || M.sfg || !storyfixM2()) return null;
  const pl = typeof campPlaces === 'function' ? campPlaces(C.level) : null, c = pl && pl.ceres, kd = CAMP.traffic.kinds[K.kind]; if (!c || !kd || typeof M2STORY !== 'object') return null;
  const post = { x: c.x + M2STORY.claim[0], y: c.y + M2STORY.claim[1] }, a = Math.atan2(post.y - c.y, post.x - c.x), ids = [];
  for (let i = 0; i < K.n; i++) {
    const side = (i - (K.n - 1) / 2) * K.apart, u = campSpawn(C, K.kind, c.x + Math.cos(a) * ((c.r || 0) + K.off) - Math.sin(a) * side, c.y + Math.sin(a) * ((c.r || 0) + K.off) + Math.cos(a) * side); if (!u) continue;
    u.tid = K.tid; u.cname = K.name + ' ' + (i + 1); u.post = { x: post.x, y: post.y }; u.range = K.r; u.rot = a; u.slot = i; ids.push(u.id);
  }
  M.sfg = { ids, post, t: C.t }; C.cues.sfguard = C.t; C.events.push({ type: 'sfguard', ids: ids.slice(), x: post.x, y: post.y });
  return M.sfg;
}
STORYFIX.m2fix.push(T => { const G = STORYFIX.guard;
  const T2 = Object.assign({}, T, { scenes: T.scenes.map(sc => (sc.id !== G.scene ? sc : Object.assign({}, sc, { lines: sc.lines.map(l => (l.text === G.call ? Object.assign({}, l, { do: 'sfguard' }) : l.text === G.old ? Object.assign({}, l, STORYFIX.lines[G.lift]) : l)) }))) });
  return storyfixM2Put(T2, G.scene, G.after, [storyfixLine(G.go, { gap: G.gap })]); });

// ---- FIX 10b (Troy, 13 Dec 2026, option B): the runner first, then the President ----
// The flow's conditions are swapped, no line is said twice: the runner's scene takes the old President's scene's `when` (after Sato's hit, no hostile but the runner, 2 s), the President's scene comes 3 s after it (the gap
// that stood between them), and the mission's end (`do: 'end'`, Hale's "Then why is it in such a hurry?") moves to her scene's last line, so the debrief still waits on everything. Her "Ships out there..." leaves her
// leaving scene (where fix 8 put it) and opens her scene, right after the player has watched the runner go. Off (?sforder=0, or the switch): the old order.
function storyfixOrderOn() {
  if (!storyfixM2()) return false;
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + STORYFIX.order.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function' && addrSwitch(m[1]) === false) return false; } catch (e) { /* no address */ }
  return true;
}
function storyfixM2Order(T) {
  const O = STORYFIX.order, a = T.scenes.find(s => s.id === O.first), b = T.scenes.find(s => s.id === O.then); if (!storyfixOrderOn() || !a || !b) return T;
  const odd = STORYFIX.lines[O.move], moved = !!odd && T.scenes.some(s => s.id === O.from && s.lines.some(l => l.text === odd.text));
  const endA = a.lines.find(l => l.do === 'end'), noEnd = l => { const c = Object.assign({}, l); delete c.do; return c; };
  const A = Object.assign({}, a, { when: Object.assign({}, b.when), lines: a.lines.map(l => (l === endA ? noEnd(l) : l)) });
  const at = O.after ? b.lines.findIndex(l => typeof l.text === 'string' && l.text.indexOf(O.after) === 0) : -1;
  const bl = !moved ? b.lines.slice() : at >= 0 ? b.lines.slice(0, at + 1).concat([storyfixLine(O.move)], b.lines.slice(at + 1)) : [storyfixLine(O.move)].concat(b.lines), last = bl.length - 1;
  const B = Object.assign({}, b, { when: { after: O.first, clear: true, secs: a.when && a.when.secs != null ? a.when.secs : 3 }, lines: bl.map((l, i) => (i === last && endA ? Object.assign({}, l, { do: 'end' }) : l)) });
  const scenes = [];
  T.scenes.forEach(s => { if (s.id === O.first) return; if (s.id === O.then) { scenes.push(A, B); return; } scenes.push(moved && s.id === O.from ? Object.assign({}, s, { lines: s.lines.filter(l => l.text !== odd.text) }) : s); });
  return Object.assign({}, T, { scenes });
}
STORYFIX.m2fix.push(storyfixM2Order);   // (after fix 8 put her lines in: it moves one of them)
// the quick loop's beats (src/m2story.js m2storyJump asks): the scenes marked said for a beat. With the runner first each beat still lands on its own scene: "the runner" right after Sato's hit (the runner, then the
// President, then the end), "safe" with the runner behind it (her scene, then the end); off, the table's lists
function storyfixBeatScenes(id, scenes) {
  if (!storyfixOrderOn() || !Array.isArray(scenes)) return scenes;
  const O = STORYFIX.order, base = scenes.filter(s => s !== O.first && s !== O.then);
  return id === 'm2runner' ? base : id === 'm2safe' ? base.concat([O.first]) : scenes;
}

// ---- FIX 10 (question 25): the end of 1.2: the runner runs outward, Noor notices, and the won card closes the mission ----
// where the runner runs (src/m2story.js m2storyRunner asks as it turns to flee): a point far out on the line from the Sun through the runner, or null (the switch off, or a level with no Sun: the table's own point)
function storyfixRunnerTo(C, r) {
  if (!storyfixM2() || !C || !r || typeof campWorldFit !== 'function') return null;
  const W = campWorldFit(C.L || CAMP.levels[C.level]), S = W && W.S; if (!S) return null;
  const dx = r.x - S.x, dy = r.y - S.y, d = Math.hypot(dx, dy); if (!(d > 0)) return null;
  r.untargetable = false;   // (running, the player may lock it again; it stays out of the others' lists, as the old runner's hits never counted but the player's own)
  return [r.x + dx / d * STORYFIX.runner.far, r.y + dy / d * STORYFIX.runner.far];
}
// THE RUNNER LIVES TO RUN. Found while testing this fix: the runner is the first ship of the ambush, a small one, and nothing kept it alive: flown headless (and so, as a rule, in play) the President's escorts hurt it in the
// first seconds of the ambush and it ran from the battle (a hurt pirate's own way), long before Arjun's "One still running.", and at the end nothing ran. With the switch on the story does not lose it: it fights as before, but a hit leaves it at its last hit point (the rule the
// bodyguards have), and once it is hurt enough to turn and run (a pirate's own way, which took it out of the battle in seconds), or every other ambusher is down, it makes off to a point well out on the President's outward side, guns quiet, until Arjun's line turns it to run. Off: as before.
function storyfixRunnerMark(C, u) { if (!storyfixM2() || !u) return; u.deathless = true; u.m2hold = { kind: 'sfrun' }; }
function storyfixRunnerHold(C, u, dt) {
  const h = u.m2hold, KP = CAMP.pirate;
  if (u.running) { u.running = null; u.runAng = null; if (KP && KP.run > 0) { u.vmax /= KP.run; u.accel /= KP.run; } h.hurt = true; }   // (hurt, a pirate turns to run and is out of the battle in seconds: this one is taken in hand instead, and waits)
  // Troy, 16 Dec 2026, playing: "that fighter.. is just outside.. not doing anything.. its odd.. no engagement/fight". Hurt, it stood off with its guns quiet until every other one was down. Now it FIGHTS ON as long as the fight does
  // (breakAt 0: it does not turn to run again; nobody of ours spends shots on it, for it cannot be lost), and once it is alone it makes off outward at once, so Arjun's "One still running" is said of a ship that runs.
  if (h.hurt) { u.breakAt = 0; u.untargetable = true; u.sfQuiet = true; }
  if (!h.st && C.ships.some(x => x.team === 'alien' && x.hp > 0 && !x.farContact && x !== u)) return false;   // (the fight is on: it fights, by its own ways)
  h.st = 'stand'; u.untargetable = true; u.sfQuiet = true;   // (while it waits it is nobody's target: not in the player's list (the story's own flag, as the pirates that stand off the miner in 1.1), and the turrets, the pilots, the bodyguards and the patrols do not pick it: src/campaign.js campFoes, src/camppirates.js campHostiles)
  const p = typeof m2storyPresident === 'function' ? m2storyPresident(C) : null, W = typeof campWorldFit === 'function' ? campWorldFit(C.L || CAMP.levels[C.level]) : null, S = W && W.S; if (!p || !S) { campSeek(u, u.x, u.y, dt); return true; }
  const dx = p.x - S.x, dy = p.y - S.y, d = Math.hypot(dx, dy) || 1, K = STORYFIX.runner;
  campSeek(u, p.x + dx / d * K.stand, p.y + dy / d * K.stand, dt, Math.atan2(dy, dx)); return true;
}
STORYFIX.m2fix.push(T => { const R = STORYFIX.runner; return storyfixM2Put(T, R.scene, R.after, [storyfixLine(R.id, { gap: R.gap }), { pause: R.hold, beat: 'held' }]); });

// ---- FIX 11 (question 26): the board says where the story so far ends, and the older missions are a section of their own ----
// On while both stories are on (and the switch). THE BOARD (the mission list on the briefing room's centre screen, src/briefscreen.js): the first row is the story (1.1, 1.2) and, once both are flown, a card that is not a mission:
// "END / The story so far ends here. / More to come." Under it every other mission is in rows under ONE heading "OLDER MISSIONS, FROM BEFORE THE NEW STORY" (each row headed by its level, as before); the older mission that is next to fly carries the
// small words "older mission", not "next". Nothing is deleted and every rule of what can be picked is the hub's own: the older missions are flown exactly as before, from their own section. Enter on a list with nothing lit,
// once the story is flown, lights the mission and says where the story ends (it opened the next mission at once: that fell into 1.3). THE READY ROOM: the wall board shows the story's missions and, when they are flown, the
// END tile in place of the older mission; the next-mission card says the story so far ends here and that the mission on it is an older one.
const storyfixBoardOn = () => storyfixOn() && storyfixM1() && storyfixM2();
const storyfixStory = () => (typeof m3storyOn === 'function' && m3storyOn() ? STORYFIX.story.concat(['1.3'], typeof storyjoinStory === 'function' ? storyjoinStory() : []) : STORYFIX.story);   // (the missions of the story so far: Mission 3 too, where it is joined on, src/m3story.js)
const storyfixIsStory = (level, n) => storyfixStory().indexOf(level + '.' + n) >= 0;
function storyfixEnded(P) { const R = (P && P.results) || {}; return storyfixBoardOn() && storyfixStory().every(id => !!R[id]); }
function storyfixBoard(P) {   // the board's layout (src/briefscreen.js bscrLayout asks first), in bscrLayout's own shape with three things more: a head's `label` and `older`, a tile's `older`, and the tile `end` (never picked: cur -1)
  const st = typeof m3storyBoard === 'function' && storyfixBoardOn() ? m3storyBoard(P) : null; if (st) return st;   // (the story's nine missions, as the storyboard has them: src/m3story.js)
  if (!storyfixBoardOn() || typeof campHubBoard !== 'function') return null;
  const K = BSCR, T = K.tile, word = k => (typeof uiText === 'function' ? uiText(k) : k), board = campHubBoard(P).filter(r => !r.head), sel = typeof campHubSelectable === 'function' ? campHubSelectable(P) : [];
  const groups = [{ level: 1, older: false, rows: board.filter(r => storyfixIsStory(r.level, r.n)) }];
  bscrLevels().forEach(lv => { const rows = board.filter(r => r.level === lv && !storyfixIsStory(r.level, r.n)); if (rows.length) groups.push({ level: lv, older: true, rows }); });
  const S = STORYFIX.section, sec = groups.length > 1 ? S.room : 0;   // (Troy, 13 Dec, option A: the words "older missions, from before the new story" ONCE, a heading of their own above the first older row; each older row's heading is its level and name, as before)
  const pitch = Math.min(K.pitchMax, Math.floor((S.foot - K.top - sec - T.headGap - T.h) / Math.max(1, groups.length - 1))), heads = [], tiles = [], ended = storyfixEnded(P), wide = 3 * T.w + 2 * T.gap, x0 = Math.round((K.W - wide) / 2);
  groups.forEach((G, row) => {
    const y0 = K.top + row * pitch + (G.older ? sec : 0), name = String((CAMP.levels[G.level] && CAMP.levels[G.level].name) || '');
    if (G.older && row === 1) heads.push({ level: 0, name: '', x: x0, y: y0 - sec, older: true, section: true, rule: wide, label: word('sf.board.older') });
    heads.push(G.older ? { level: G.level, name, x: x0, y: y0, older: true } : { level: G.level, name, x: x0, y: y0 });
    G.rows.forEach((r, k) => tiles.push({ level: r.level, i: r.i, n: r.n, id: r.level + '.' + r.n, title: r.title, state: r.state, score: r.score | 0, x: x0 + k * (T.w + T.gap), y: y0 + T.headGap, w: T.w, h: T.h, cur: sel.findIndex(s => s.level === r.level && s.i === r.i), older: G.older }));
    if (!G.older && ended) tiles.push({ level: 0, i: -1, n: 0, id: word('sf.board.endid'), title: word('sf.board.end'), note: word('sf.board.more'), state: 'end', score: 0, x: x0 + G.rows.length * (T.w + T.gap), y: y0 + T.headGap, w: T.w, h: T.h, cur: -1, end: true });
  });
  return { heads, tiles, sf: true };
}
function storyfixWall(P, nx, rows) {   // the ready room's wall board (src/walkinroom.js wroomBoard asks): the story's missions of the level and, when they are flown, the END tile; null: the wall as it was (another level, or the switch off)
  if (!storyfixBoardOn() || !nx || !rows.some(r => storyfixIsStory(r.level, r.n))) return null;
  if (typeof storyjoinWall === 'function') { const sj = storyjoinWall(P, nx, rows); if (sj) return sj; }   // (the story joined past Mission 3, and the next mission in the storyboard's second row: that row. src/storyjoin.js)
  const word = k => (typeof uiText === 'function' ? uiText(k) : k), out = rows.filter(r => storyfixIsStory(r.level, r.n)).map(r => ({ id: r.level + '.' + r.n, n: r.n, title: r.title, state: r.state, score: r.score | 0 }));
  if (typeof m3storyJoined === 'function' && m3storyJoined()) { out.splice(3); out.forEach(r => { r.id = String(r.n); const q = rows.find(x => x.n === r.n && storyfixIsStory(x.level, x.n)); if (q) r.state = m3storyState(q); }); return { level: 1, name: M3STORY.board.rows[0][0], rows: out }; }   // (the storyboard's numbers and its question)
  if (storyfixEnded(P)) out.push({ id: word('sf.board.endid'), n: 0, title: word('sf.board.more'), state: 'end', score: 0 });
  return { level: nx.level, name: String(CAMP.levels[nx.level] ? CAMP.levels[nx.level].name : ''), rows: out };
}
function storyfixReady(P, t) {   // the ready room's next-mission card (src/scrhub.js scrReadyModel asks): its gold line and its goal line when the story is flown and the card is on an older mission that has not been flown; else null
  if (!t || t.replay || t.skipped || !storyfixEnded(P) || storyfixIsStory(t.level, t.i + 1)) return null;
  return { tag: uiText('sf.hub.end'), line: uiText('sf.hub.older') };
}
// the arrows on that board (src/briefscreen.js bscrKey asks): to the nearest mission that can be picked in that direction, by where the tiles are DRAWN (the hub's own grid goes by level, and a level's older missions are now a row
// under the story's); true when the cursor moved, false at an edge, null with the fixes' board off (the hub's own rule then)
function storyfixBoardMove(P, H, dir) {
  const L = storyfixBoard(P); if (!L) return null;
  const can = L.tiles.filter(t => t.cur >= 0), at = can.find(t => t.cur === (H.cur | 0)) || can[0]; if (!at) return false;
  const side = dir === 'left' || dir === 'right', sign = dir === 'right' || dir === 'down' ? 1 : -1;
  const pool = can.filter(t => (side ? t.y === at.y && (t.x - at.x) * sign > 0 : (t.y - at.y) * sign > 0)); if (!pool.length) return false;
  pool.sort((a, b) => (side ? Math.abs(a.x - at.x) - Math.abs(b.x - at.x) : Math.abs(a.y - at.y) - Math.abs(b.y - at.y) || Math.abs(a.x - at.x) - Math.abs(b.x - at.x)));
  H.cur = pool[0].cur; return true;
}

// ---- FIX 12 (question 27): the board's line for 1.1 ----
// the old key is given the new words while the switch and Mission 1's story are on, and its own back when either is off (the way src/m2story.js gives 1.2 its words: the shipped content file is not touched, and every
// screen that shows the line shows the new one). Called whenever the level's missions are read (src/m2story.js m2storyMissions), so a switch that changes is followed at once
function storyfixText() {
  if (typeof UI_TEXT !== 'object' || !UI_TEXT) return; const on = storyfixM1(), S = STORYFIX; if (!!S.textOn === on && S.was) return;
  S.was = S.was || {};
  Object.keys(S.text).forEach(k => { if (!(k in S.was)) S.was[k] = UI_TEXT[k]; if (on && UI_TEXT[S.text[k]] != null) UI_TEXT[k] = UI_TEXT[S.text[k]]; else if (S.was[k] === undefined) delete UI_TEXT[k]; else UI_TEXT[k] = S.was[k]; });
  S.textOn = on;
}

// ---- 1.1's briefing walk without the pirate leader (Troy, 13 Dec 2026): the story's 1.1 has no pirate leader (src/m1story.js takes the row's rival and its bonus out of the battle), so its stop is not shown ----
// The old keys stay (their words and recordings are the old campaign's): a listed key is skipped. The walkthrough lines (camp.bf.1.1.w1 ..., src/campbrief.js campBriefWalk) lose w3, and the stepped map walk (src/campbriefwalk.js campWalkPlan) its stop s5.
// Only with the switch AND Mission 1's story on (storyfixM1): ?storyfix=0, or the old campaign's 1.1 (which has the leader), keeps every stop
// The walk-in's beat b5 (the leader near Ceres, src/walkinbrief.js) is skipped too: the story's own talk (src/m1brief.js) stands in place of every beat and never shows it, but its mark is the rival, which the row no longer has (below)
STORYFIX.walk11 = { '1.1': ['w3', 's5', 'b5'] };   // mission -> the keys of its briefing's stops that are skipped
const storyfixWalkSkip = (level, i, key) => { const id = level + '.' + ((i | 0) + 1), L = STORYFIX.walk11[id]; if (typeof m11leanWalkSkip === 'function' && m11leanWalkSkip(id, key)) return true; return !!L && L.indexOf(key) >= 0 && storyfixM1(); };   // (the lean 1.1, src/m11lean.js: the miner's stop is not shown either)
// EVERY BRIEFING OF THE STORY'S 1.1 AGREES (ORCH, 13 Dec 2026): the mission's row (src/campaign.js campMissionRow, which every briefing reads) has no rival and no bonus for killing one, as src/m1story.js m1storyDo makes the battle's.
// So the one-page briefing has no "Pirate leader" moment (its place is the rival: it is nowhere and left out) and no "Destroy the pirate leader" pill, and the "Expect" list no leader (nor the two skiffs that came with it).
// The battle is as it was (m1storyDo strips the same); an old result's leader bonus is kept (campReplayDone keeps the ids the row does not list)
function storyfixRow(level, i, row) {
  if (level !== 1 || (i | 0) !== 0 || !row || !storyfixM1()) return row;
  row.rivals = []; row.bonus = (row.bonus || []).filter(b => b.type !== 'rival');   // (row is campMissionRow's own copy: the level's table is not changed)
  if (typeof m11leanOn === 'function' && m11leanOn()) Object.assign(row, m11leanLevel(row));
  if (typeof rvwordsRow === 'function') rvwordsRow(row);   // (review A1, src/rvwords.js: the lean 1.1 with the duel on: three fighters, and a bonus that can be missed)
    // (the lean 1.1, src/m11lean.js: no miner, so no "A miner may call" moment, no bonus for him, and his two pirates are not in the Expect list)
  return row;
}
// the words of a stop of the stepped walk: s6 keeps its stop and loses its second sentence ("The pirate leader is a bonus."): the key sf.walk.s6 is its first sentence alone
STORYFIX.walkText = { 'camp.bf.1.1.s6': 'sf.walk.s6' };
const storyfixWalkKey = key => (STORYFIX.walkText[key] && storyfixM1() && typeof UI_TEXT === 'object' && UI_TEXT[STORYFIX.walkText[key]] != null ? STORYFIX.walkText[key] : key);
