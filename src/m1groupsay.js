// ---------- MISSION 1: "GROUP 2 DOWN, 1 LEFT" (Troy, 19 Dec 2026, night change 17). PRIVATE: PLAY LANE ONLY, like the three groups it counts (src/m1groups.js) ----------
// When the last ship of one of a fight's three groups is dead (or gone: the spotter that runs is one of group 3), one short line says which group is down and how many groups are left, for about a second.
// The last group of a fight says "All groups down". The words are content/text/m1deploy.md (camp.dep.grp.*); shown, never said.
// The rule is pure: m1groupSayStep(C), each tick from m1deployStep, sends one event a group, { type: 'm1group', fight, n, left, key, vars }. The picture is a piece of the feel hook (src/campjuice.js), so
// the scene's code is not changed: the line goes to the game's own toast (the radio panel of the page HUD), kept up M1GROUPSAY.ms instead of the toast's own 2.8 s, with two soft notes.
// Switch: CAMP.flags.m1groupsay (ON; set here), ?m1groupsay=0 in the address, and ?juice=0 for the picture with the rest of the feel pieces.
//   m1groupSayOn(C)     is it on for this battle (the three groups must be)        m1groupSayStep(C)   the rule        m1groupSayText(e)   the words of an event
const M1GROUPSAY = { ms: 1300, color: '#7df0c0', note: { f: [660, 880], gap: 0.08, dur: 0.09, vol: 0.035 } };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1groupsay === undefined) CAMP.flags.m1groupsay = true;
function m1groupSayAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1groupsay=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1groupSayOn = C => !!C && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1groupsay === true && !m1groupSayAddrOff() && typeof m1groupsOn === 'function' && m1groupsOn(C) && typeof m1groupsList === 'function';
function m1groupSayStep(C) {
  if (!m1groupSayOn(C) || C.result || !C.m1) return;
  const S = C.m1.gsay || (C.m1.gsay = {}), L = m1groupsList(C);
  L.forEach(g => {
    const k = g.fight + g.n; if (S[k] != null || g.alive > 0 || !g.ids.length) return;
    const left = L.filter(x => x.fight === g.fight && x.alive > 0).length; S[k] = C.t;
    C.events.push({ type: 'm1group', fight: g.fight, n: g.n, left, key: left ? 'camp.dep.grp.down' : 'camp.dep.grp.clear', vars: { n: g.n, left } });
  });
}
const m1groupSayText = e => (typeof uiText === 'function' ? uiText(e.key, e.vars) : '');
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'm1groupsay', flag: 'm1groupsay',
  event(s, e) {
    if (!e || e.type !== 'm1group' || typeof toast !== 'function') return;
    const msg = m1groupSayText(e), K = M1GROUPSAY; if (!msg) return;
    toast(s, msg, K.color);
    const R = s.radioToast, now = s.time && typeof s.time.now === 'number' ? s.time.now : 0; if (R && R.msg === msg) R.until = now + K.ms;   // (the page HUD's radio panel: about a second, not the toast's own 2.8 s)
    if (typeof campJuiceSound === 'function' && typeof tone === 'function') campJuiceSound(t => { K.note.f.forEach((f, i) => tone(t + i * K.note.gap, 'triangle', f, f, K.note.dur, K.note.vol)); });
  }
});
