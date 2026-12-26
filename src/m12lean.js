// ---------- MISSION 1.2, LEAN (Troy, 26 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m2story.js) ----------
// Troy said yes to cutting Vance's ship and Blake from Mission 1.2 "the same way as lean 1.1, so the two missions agree" (src/m11lean.js: in 1.1 Vance is a bodyguard aboard the transport, with no ship, and Blake is not in it).
// WHAT IS DIFFERENT while the switch is on (CAMP.flags.m12lean, on; the address ?m12lean=0 is the mission as it was, to the letter):
//   NO ESCORT SHIP  the President's ship leaves Ceres alone: no Vance ship, no Sato. Vance is aboard with her and speaks by radio from her (m2storyUnit gives her ship as his, so the camera and the speech
//                   pointer go to her). Sato is not in the mission: the scene in which she is hit and Pim covers her (swoop2) is not said, and the runner's scene that waited for it waits for the swoop instead.
//   THE LINES       four lines of the scene in which she leaves (M12LEAN.reword, M12LEAN.lines): two reworded (they spoke of two escorts), two not said (the ship Vance flew instead of his own).
//   THE BRIEFING    "Her two bodyguards stay with her." is one bodyguard; the story fixes' pair about Sato flying Blake's slot is not said.
//   NO BLAKE        the lull talk about Blake (camp.lull.m2-blake) and the corridor's version D (Blake, and the boat Pim pulled off him) are never picked.
//   KEPT            everything about the fighter Vance gives Hale (the corridor's version A, the offer at Ceres, "Look after my ship.", src/m2refuse.js) is as it was.
// Nothing here writes a number of a fight. Pure: no Phaser.
//   m12leanOn()            the switch                               m12leanIs(C)            this battle is the lean 1.2
//   m12leanLevel(L)        the row without the escorts              m12leanTable(T)         the scene table
//   m12leanVance(C)        the ship Vance speaks from               m12leanBrief(lines)     the briefing's lines
//   m12leanLull(r)         a lull row that is not said              m12leanCorr(s)          a corridor scene that is not played
const M12LEAN = {
  escort: 'bodyguard',   // the kind of the traffic row that is not made (Vance and Sato)
  cut: ['swoop2'],   // scenes not said: Pim "Sato's hit! I've got the escort, cover her!"
  when: { runner: { after: 'swoop1', clear: true, secs: 8 } },   // the runner's scene came 2 s after swoop2 with no hostile left (swoop2 was 6 s after swoop1): now 8 s after swoop1
  lines: ['What are you flying now?', 'Something that rattles.'],   // Pim and Vance, as she leaves: he flies nothing now
  reword: [   // the old words -> the new (TEXT ONLY until recorded)
    ['Take more than two escorts.', 'Take an escort.'],
    ['More than two looks like an army.', 'An escort looks like an army.']],
  brief: [['Her two bodyguards stay with her. When she goes, she goes quietly.', 'Her bodyguard stays with her. When she goes, she goes quietly.']],
  briefCut: ['q21.sato', 'q21.slot'],   // the story fixes' pair (src/storyfix.js fix 6): "Vance has a new wingmate. Sato flies Blake's slot." / "Big slot to fill."
  lull: ['m2-blake'],   // the lull beat of src/camplulldata.js that is about Blake
  corr: ['1.1-d']   // the corridor scene of src/corrscripts.js that looks back at Blake
};
function m12leanOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m12lean === true;
  try { if (on && typeof location === 'object' && location && /[?&]m12lean=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on && (typeof m2storyOn !== 'function' || m2storyOn());
}
const m12leanIs = C => !!(C && C.m1 && C.m1.m2 && C.m1.lean);
function m12leanLevel(L) { return L ? Object.assign({}, L, { traffic: (L.traffic || []).filter(t => t.kind !== M12LEAN.escort) }) : L; }
function m12leanTable(T) {
  if (!T || !T.scenes) return T; const K = M12LEAN;
  const fix = a => (a ? a.filter(l => !l || K.lines.indexOf(l.text) < 0).map(l => { const r = l && K.reword.find(b => b[0] === l.text); return r ? Object.assign({}, l, { text: r[1] }) : l; }) : a);
  return Object.assign({}, T, { scenes: T.scenes.filter(sc => K.cut.indexOf(sc.id) < 0).map(sc => Object.assign({}, sc, K.when[sc.id] ? { when: Object.assign({}, K.when[sc.id]) } : {}, { lines: fix(sc.lines) })) });
}
const m12leanVance = C => (m12leanIs(C) && C.by ? (C.by['freighter-p1'] && C.by['freighter-p1'].hp > 0 ? C.by['freighter-p1'] : null) : undefined);
function m12leanBrief(lines) {
  if (!m12leanOn() || !Array.isArray(lines)) return lines; const K = M12LEAN;
  return lines.filter(l => !(l && l.sf && K.briefCut.indexOf(l.sf) >= 0)).map(l => { const r = K.brief.find(b => b[0] === l.text); return r ? Object.assign({}, l, { text: r[1], lean: true }) : l; });
}
const m12leanLull = r => !!r && M12LEAN.lull.indexOf(r.id) >= 0 && m12leanOn();
const m12leanCorr = s => !!s && M12LEAN.corr.indexOf(s.id) >= 0 && m12leanOn();
