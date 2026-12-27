// ---------- THE RIGHT WORDS IN THE FIRST FIGHT (review A1; Troy said yes, 26 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it belongs to ----------
// The first fight of the lean Mission 1.1 (src/m11lean.js) with the duel on (src/campduel.js) is THREE FIGHTERS that fight the ship he flies, one at a time: no torpedo boat, no formation, and the
// cruiser and the pilots leave the three to him. The words still spoke of the wave it replaced:
//   THE RADIO      the duel takes the lines about boats and a formation out of the ambush scene; in the lean mission that was all three of them, so the scene fell back to the old ones
//                  ("Torpedo boats among them." / "Boats first." against three skiffs). The scene has three lines of its own now (RVWORDS.ambush). TEXT ONLY until Troy records them.
//   THE BRIEFING   three lines told him to shoot the torpedo boats first (RVWORDS.swap: the old key -> the key with the new words; content/text/review.md).
//   THE BONUS      "No torpedo hits" cannot be missed where no torpedo is fired: it is "No ships lost" (type 'lost', n 0: the game's own bonus and words), which a dogfight can lose him.
//   THE EXPECT     the briefing's list counts the three fighters, not the wave's four skiffs and two torpedo boats.
// Only while BOTH the lean 1.1 and the duel are on, and this switch (CAMP.flags.rightwords, on; the address ?rightwords=0; the N panel's row): else every word is as it was. Pure: no Phaser.
//   rvwordsOn()          the switch                                     rvwordsDuel11()       the switch, the duel and the lean 1.1 are all on
//   rvwordsAmbush()      the ambush scene's three lines, or null        rvwordsKey(key)       a briefing key, or the key of its new words
//   rvwordsLevel(L)      the level's row with the bonus that fits       rvwordsRow(row)       the briefing's own copy of the row: the bonus, and the ambush as three fighters
const RVWORDS = {
  ambush: [   // the ambush scene, said as the three come out of the rocks
    { who: 'Arjun', text: 'Contacts in the rocks. Three fighters, coming fast.' },
    { who: 'Hale', text: 'They are mine. Noor, Pim, hold on the transport.', gap: 0.4 },
    { who: 'Noor', text: 'Holding. Go get them.', gap: 0.5 }],
  swap: { 'camp.bf.1.1.w2': 'rv.bf.1.1.w2', 'camp.bf.1.1.n2': 'rv.bf.1.1.n2', 'walkin.brief.1.1.b4': 'rv.walkin.1.1.b4' },
  bonus: { drop: 'torp', add: { id: 'wing', type: 'lost', n: 0 } }
};
function rvwordsOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.rightwords === true;
  try { if (on && typeof location === 'object' && location && /[?&]rightwords=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const rvwordsDuel11 = () => rvwordsOn() && typeof campDuelOn === 'function' && campDuelOn() && typeof m11leanOn === 'function' && m11leanOn();
const rvwordsAmbush = () => (rvwordsDuel11() ? RVWORDS.ambush.map(l => Object.assign({}, l)) : null);
const rvwordsKey = key => (RVWORDS.swap[key] && rvwordsDuel11() && typeof UI_TEXT === 'object' && UI_TEXT[RVWORDS.swap[key]] != null ? RVWORDS.swap[key] : key);
function rvwordsLevel(L) {   // a copy of the row; the level's table is not written
  if (!L || !rvwordsDuel11() || !(L.bonus || []).some(b => b.id === RVWORDS.bonus.drop)) return L;
  return Object.assign({}, L, { bonus: L.bonus.map(b => (b.id === RVWORDS.bonus.drop ? Object.assign({}, RVWORDS.bonus.add) : b)) });
}
function rvwordsRow(row) {   // the briefing's row (campMissionRow's own copy, src/storyfix.js storyfixRow)
  if (!row || !rvwordsDuel11()) return row;
  Object.assign(row, rvwordsLevel(row));
  const n = typeof CAMP === 'object' && CAMP.duel && CAMP.duel.n > 0 ? CAMP.duel.n : 3;
  row.waves = (row.waves || []).filter(w => w && w.ambush).map(w => Object.assign({}, w, { ships: { skiff: n } }));   // (the story's battle has the ambush and no other wave of the old road, src/m1story.js m1storyDo: the row listed the old road's torpedo boats too)
  return row;
}
