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
  lines: {},   // the story's spoken lines, by fix: id -> { who, text } (each fix below adds its own)
  decoy: "The hold's empty. It was a decoy.",   // FIX 2 (question 17): Pim's line in the middle of the hail, which nobody answers and which says the opposite of his "Miner's safe. I'm walking him back toward Earth.": not said (the line and its recording stay in src/m1story.js)
  // FIX 1 (question 16): mission 1.1's own debrief and ready-room line. The card said "Transport's in. Three out, three back." / "Three berths filled. Thank you." and the room "Clean run. That's how it's done." after Blake's death.
  won: { '1.1': [['hale', 'sf.won11.1'], ['arjun', 'sf.won11.2']] },   // the won card's exchange, in the shape of a row of src/campxchatdata.js (who, key); never in the voice pack's list (the rows of CHATX_EXCHANGES are; these are not rows of it)
  room11: [['hale', 'sf.room11.1'], ['noor', 'sf.room11.2']]           // the line a pilot says in the ready room when 1.1 has just been won (one of them, by the visit's number, as the room's own pools)
};
function storyfixOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]storyfix=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(STORYFIX.addr);
}
const storyfixM1 = () => storyfixOn() && typeof m1storyOn === 'function' && m1storyOn();
const storyfixM2 = () => storyfixOn() && typeof m2storyOn === 'function' && m2storyOn();
const storyfixLine = (id, extra) => Object.assign({}, STORYFIX.lines[id], extra || {});   // a line of the table as a scene's line (its timing and its order are the scene's: extra)

// ---- FIX 1 (question 16): 1.1's sober debrief and ready room ----
// the won card's exchange for a story mission, as chatxLines gives a row's (src/campxchat.js), or null (the switch off, that story off, the characters' exchanges off, any other mission or card): src/campaignscene.js chatCard asks first
function storyfixCard(surface, mission) {
  if (surface !== 'won' || typeof chatxOn !== 'function' || !chatxOn() || typeof chatxLines !== 'function' || (typeof chatterMode === 'function' && chatterMode() === 'off')) return null;
  const rows = STORYFIX.won[mission]; if (!rows) return null;
  if (mission === '1.1' ? !storyfixM1() : mission === '1.2' ? !storyfixM2() : true) return null;
  return chatxLines({ lines: rows });
}
// has mission 1.1 of the new story just been won (it has a result and 1.2 is the next to fly)? The ready room then has its own sober pool, and no "Clean run" exchange
function storyfixAfter11(P) {
  if (!storyfixM1() || !P || !P.results || !P.results['1.1'] || typeof campHubNext !== 'function') return false;
  const nx = campHubNext(P); return nx.level === 1 && nx.i === 1;
}
const storyfixRoomPool = (P, how) => (how && storyfixAfter11(P) ? STORYFIX.room11 : null);   // src/walkinroom.js wroomLine asks: after a WIN only (how), never as you come in from the title

// ---- FIX 2 (question 17): the decoy line is not said ----
// the hail's lines for this battle (src/m1story.js m1storyBegin asks): the table's own, without Pim's decoy line. Troy: "remove the decoy comment, or fix it". Nothing else of the hail moves: the line before it and the line after it keep their own gaps
function storyfixHail(lines, C) {
  if (!storyfixM1()) return lines;
  return lines.filter(l => l.text !== STORYFIX.decoy);
}
