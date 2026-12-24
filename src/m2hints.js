// ---------- MISSION 2: THE NIGHT'S KEYS, EACH AT THE MOMENT IT MATTERS (Troy, 19 Dec 2026, night change 22c). PRIVATE: PLAY LANE ONLY, like the story (src/m2story.js) ----------
// Troy wants to try Mission 2 with the keys of the night (1 2 3 orders, 7 8 9 0 picks, [ ] friendlies, \ enemies, Enter to order a guard) "so they matter". Mission 1 shows a key hint at the moment each key
// matters (src/m1deploy.js rule 7; the chips in the corner, src/hintchip.js); Mission 2 had none. This file is Mission 2's four, said with the night's keys, each once a battle:
//   m2raid      the raid on the claim has come:                    Tab nearest raider      Enter wing attacks it
//   m2guard     the fight on her road is the player's:             0 Noor      ] to the Envoy      Enter guard her
//   m2cruiser   after it:                                          click the cruiser      1 to the Envoy          (her guns reach 500 px: the burn stops her 700 px short)
//   m2group     a group that waited has come (src/m2groups.js):    9 Pim      Tab nearest enemy      Enter attack it
// A hint goes when an order or a pick has been given since it came (the count of the click orders, C.clickord.n), or after M2HINTS.secs s; the next comes M2HINTS.gap s later. None while a scene or an act of
// the story is on the stage. It is shown by Mission 1's own two pictures (the chips, or the row with ?hintchip=0): m1deployHint asks this file first. The words: content/text/m2night.md (camp.dep.chip.m2*).
// It only reads the battle: no number of the fight changes with it (the bots win and lose the same with it off).
// Switch: CAMP.flags.m2hints (ON; set here), ?m2hints=0 in the address. Off: no hint in Mission 2, as before. Pure (no Phaser).
//   m2hintsOn(C)   is it on for this battle      m2hintsStep(C)   each tick (from m2storyStep): which hint is up      m2hintsHint(C)   { id, chips: [{ k, t }] } or null (m1deployHint's shape)
const M2HINTS = {
  secs: 12, gap: 1.5,
  list: { m2raid: [['Tab', 'm2raider'], ['Enter', 'm2wing']], m2guard: [['@noor', 'm2noor'], [']', 'm2envoy'], ['Enter', 'm2guard']], m2cruiser: [['tab', 'm2cruiser'], ['1', 'm2envoy']], m2group: [['@pim', 'm2pim'], ['Tab', 'm2near'], ['Enter', 'm2attack']] } // (Troy, 21 Dec 2026, one pick key a side: Tab is the enemy's; 23 Dec 2026: ] is the friendly's cap here, the backslash still works)
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m2hints === undefined) CAMP.flags.m2hints = true;
function m2hintsAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m2hints=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m2hintsOn = C => !!C && !!C.m1 && !!C.m1.m2 && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m2hints === true && !m2hintsAddrOff() && typeof campFriKeysOn === 'function' && campFriKeysOn(C) && typeof campNumKeysOn === 'function' && campNumKeysOn(C);
function m2hintsWant(C, H) {   // the hint this moment asks for ('' none)
  const M = C.m1, foe = u => u.team === 'alien' && u.hp > 0 && !u.farContact && !u.sfQuiet && !(u.m2 && u.m2.runner);
  if ((C.m1scene && !C.m1scene.done) || (C.m1cine && C.m1cine.on) || (M.act && M.act !== 'done') || !C.cockpit || (C.fq && C.fq.docked)) return '';
  if (!M.stood) return !H.done.m2raid && C.ships.some(u => foe(u) && u.m2 && u.m2.raider && !(u.m2hold && u.m2hold.st === 'run')) ? 'm2raid' : '';
  if (M.endAt != null || !C.ships.some(foe) || !(C.by['freighter-p1'] && C.by['freighter-p1'].hp > 0)) return '';
  if (!H.done.m2guard) return 'm2guard';
  if (!H.done.m2cruiser) return 'm2cruiser';
  const B = M.grp2; if (!H.done.m2group && B && [1, 2].some(i => B.came[i] != null && B.ids[i].some(id => C.by[id] && C.by[id].hp > 0))) return 'm2group';
  return '';
}
function m2hintsStep(C) {
  const M = C.m1; if (!m2hintsOn(C) || C.result) { if (M && M.hint2) M.hint2.cur = null; return; }
  const H = M.hint2 || (M.hint2 = { cur: null, done: {}, endAt: null }), n = (C.clickord && C.clickord.n) | 0, N = H.cur, want = m2hintsWant(C, H);
  if (N) { if (N.id !== want || n !== N.n0 || (C.t - N.at) / 1000 >= M2HINTS.secs) { if (want === N.id || n !== N.n0) H.done[N.id] = true; H.cur = null; H.endAt = C.t; } return; }   // (cut short by a scene, it comes back after it; used or timed out, it is done)
  if (want && !H.done[want] && (H.endAt == null || (C.t - H.endAt) / 1000 >= M2HINTS.gap)) H.cur = { id: want, at: C.t, n0: n };
}
// the rows with the pilots' keys as the number keys have them now ('@noor': the digit that picks Noor, src/campnumkeys.js CAMPNUMKEYS.picks; Troy, 22 Dec 2026: 8 9 0 are Hale, Pim, Noor, and the cruiser is picked by a click: 'tab')
function m2hintsRows() {
  const P = typeof CAMPNUMKEYS === 'object' && CAMPNUMKEYS ? CAMPNUMKEYS.picks : {}, key = who => Object.keys(P).find(d => P[d] === who) || '', out = {};
  Object.keys(M2HINTS.list).forEach(id => { out[id] = M2HINTS.list[id].map(c => (c[0].charAt(0) === '@' ? [key(c[0].slice(1)), c[1]] : c)); });
  return out;
}
function m2hintsHint(C) {
  const N = C && C.m1 && C.m1.hint2 && C.m1.hint2.cur; if (!N || C.result || !m2hintsOn(C) || typeof uiText !== 'function') return null;
  const rows = m2hintsRows();
  if (typeof HINTCHIP === 'object' && HINTCHIP.list && !HINTCHIP.list.m2raid) Object.assign(HINTCHIP.list, rows);   // (the chips' own table reads the same rows; 'tab' is its word for a click)
  return { id: N.id, chips: (rows[N.id] || []).map(c => ({ k: c[0] === 'tab' ? uiText('camp.dep.cap.tab') : c[0], t: uiText('camp.dep.chip.' + c[1]) })) };
}
