// ---------- MISSION 1: ARJUN COUNTS THE MERCENARIES RIGHT (Troy's batch of 19 Dec 2026, night change 12b). PRIVATE: PLAY LANE ONLY, like the story (src/m1story.js) ----------
// At the hail Arjun says "Too far to touch. Eight more behind him." That was true of nine mercenaries (the leader and eight). Night change 12 (src/m1groups.js) made them 18, standing there all through the
// hail, so the line was short by nine. Now the number in the line is counted from the tables: the ships of the hail's own fleet (M1STORY.hail.fleet) and, where the three groups are on for the battle,
// the ones they add (M1GROUPS.merc.wedge and .flank), less the leader who speaks. Today that is "Seventeen more behind him."; with ?m1groups=0 it is "Eight" again, and the line is the table's own, to the letter.
// THE RECORDING: a clip is found by its exact words (who|text), so the clip of "Eight more behind him." is NOT played with the new words: the line is TEXT ONLY, held as long as it takes to read, until Troy
// records "Too far to touch. Seventeen more behind him." (Arjun). His recording tool was not run.
// Switch: CAMP.flags.m1hailcount (ON; set here), ?m1hailcount=0 in the address. Off: the old words and their recording, whatever the count. Pure (no Phaser).
//   m1hailCount(C)             the mercenaries that stand there at the hail          m1hailCountLines(lines, C)   the hail's lines with the number put right (the same array when nothing changes)
const M1HAILCOUNT = { was: 'Eight more behind him.', words: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five', 'Twenty-six', 'Twenty-seven', 'Twenty-eight', 'Twenty-nine', 'Thirty'] };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1hailcount === undefined) CAMP.flags.m1hailcount = true;
function m1hailCountAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1hailcount=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1hailCountOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m1hailcount === true && !m1hailCountAddrOff();
function m1hailCount(C) {
  if (typeof m11wavesHailCount === 'function') { const n = m11wavesHailCount(C); if (n > 0) return n; }   /* THE MERCENARIES COME IN WAVES (src/m11waves.js): the first wave is all that stands there */
  const base = typeof M1STORY === 'object' && M1STORY.hail && M1STORY.hail.fleet ? M1STORY.hail.fleet.length : 0;
  const more = typeof m1groupsOn === 'function' && m1groupsOn(C) && typeof M1GROUPS === 'object' ? M1GROUPS.merc.wedge.length + M1GROUPS.merc.flank.length : 0;
  return base + more;
}
function m1hailCountLines(lines, C) {
  const K = M1HAILCOUNT, n = m1hailCount(C) - 1, w = K.words[n]; if (!m1hailCountOn() || !lines || !w || n < 1) return lines;
  const now = w + ' more behind him.'; if (now === K.was) return lines;
  return lines.map(l => (l && typeof l.text === 'string' && l.text.indexOf(K.was) >= 0 ? Object.assign({}, l, { text: l.text.replace(K.was, now) }) : l));
}
