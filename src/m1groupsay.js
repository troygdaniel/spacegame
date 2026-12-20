// ---------- MISSION 1: "GROUP 2 DOWN, 1 LEFT" (Troy, 19 Dec 2026, night change 17). PRIVATE: PLAY LANE ONLY, like the three groups it counts (src/m1groups.js) ----------
// When the last ship of one of a fight's three groups is dead (or gone: the spotter that runs is one of group 3), one short line says which group is down and how many groups are left, for about a second.
// The last group of a fight says "All groups down". The words are content/text/m1deploy.md (camp.dep.grp.*); shown, never said.
// The rule is pure: m1groupSayStep(C), each tick from m1deployStep, sends one event a group, { type: 'm1group', fight, n, left, key, vars }. The picture is a piece of the feel hook (src/campjuice.js), so
// the scene's code is not changed: the line goes to the game's own toast (the radio panel of the page HUD), kept up M1GROUPSAY.ms instead of the toast's own 2.8 s, with two soft notes.
// Switch: CAMP.flags.m1groupsay (ON; set here), ?m1groupsay=0 in the address, and ?juice=0 for the picture with the rest of the feel pieces.
//   m1groupSayTrim(R, V, now)   the line leaves a shared radio box when its own time is up (night fix 4)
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
    s.m1groupLine = { msg, until: now + K.ms };   // (night fix 4: and no longer when another radio line comes and shares the box with it: frame, below)
    if (typeof campJuiceSound === 'function' && typeof tone === 'function') campJuiceSound(t => { K.note.f.forEach((f, i) => tone(t + i * K.note.gap, 'triangle', f, f, K.note.dur, K.note.vol)); });
  },
  // NIGHT FIX 4 (19 Dec 2026: a clip showed the line up for about 3 s). A radio line that comes within a second and a half of another shares the box with it, the older on top (toastPlan, src/common.js): so
  // "Torpedo away at Transport." coming just after carried "Group 1 down, 2 left" along for its own 2.8 s. The group's line is taken off the top of such a pair when its own time is up.
  frame(s) { const V = s && s.m1groupLine; if (V && m1groupSayTrim(s.radioToast, V, s.time && typeof s.time.now === 'number' ? s.time.now : 0)) s.m1groupLine = null; }
});
//   m1groupSayTrim(R, V, now)   PURE but for R: the radio panel's message R ({ lines, until }), the group's line V ({ msg, until }): once V's time is up it is taken off a box it shares; true when V is done with
function m1groupSayTrim(R, V, now) {
  if (!V) return true; if (now < V.until) return false;
  if (R && Array.isArray(R.lines) && R.lines.length > 1 && R.lines[0] === V.msg && R.msg !== V.msg) R.lines = R.lines.slice(1);
  return true;
}
