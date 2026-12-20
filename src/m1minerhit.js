// ---------- MISSION 1: THE MINER CALLS OUT WHEN IT IS HIT, AND ITS MARK BLINKS (Troy, 19 Dec 2026, night change 19). PRIVATE: PLAY LANE ONLY, like the story (src/m1story.js) ----------
// A reason to use the guard order: when the miner the pirates fell on takes a hit on its hull, it says so on the radio, one short line ("Miner: ..."), and a ring blinks round it for a few seconds so
// the eye finds it. Not every hit: once, then not again for M1MINERHIT.again s, and never over a line of the story (a scene on stage, the hail). The line changes when its hull is low.
// The words are content/text/m1deploy.md (camp.dep.miner.*); shown on the radio panel as a pilot's bark is, never recorded, never spoken.
// The rule is pure: m1minerHitStep(C), each tick from m1deployStep, reads the miner's own hurtAt and sends { type: 'm1miner', id, key, low, x, y }; C.m1.minerhit = { at (ms of the last call), n, seen }.
// The picture is a piece of the feel hook (src/campjuice.js), so the scene's code is not changed: the line goes to the game's toast, and the ring is drawn round the miner while m1minerHitBlink says so.
// Switch: CAMP.flags.m1minerhit (ON; set here), ?m1minerhit=0 in the address; ?juice=0 takes the picture with the other feel pieces. Only in the battle the game's page makes (Mission 1's deploying on, a pace mode: C.fightOn).
//   m1minerHitOn(C)      is it on for this battle        m1minerHitStep(C)   the rule        m1minerHitBlink(C, now)   PURE: the ring's strength at the sim clock `now`, 0 (none) to 1
const M1MINERHIT = { again: 14, blink: 3200, beat: 320, low: 0.4, color: 0xffb454, text: '#ffb454', r: [12, 20], pip: { f: [520, 390], gap: 0.1, dur: 0.08, vol: 0.04 } };   // s before it calls again; ms the ring blinks after a call; ms of one blink; the share of its hull under which the line is the urgent one; the ring's colour, the line's; px beyond the hull, from and to (on the screen); two falling notes
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1minerhit === undefined) CAMP.flags.m1minerhit = true;
function m1minerHitAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1minerhit=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1minerHitOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1minerhit === true && !m1minerHitAddrOff() && typeof m1deployOn === 'function' && m1deployOn(C) && typeof m1storyMinerOf === 'function';
function m1minerHitStep(C) {
  if (!m1minerHitOn(C) || C.result) return;
  const mn = m1storyMinerOf(C), S = C.m1.minerhit || (C.m1.minerhit = { at: null, n: 0, seen: -1, id: '' }), K = M1MINERHIT; if (!mn) return;
  if (mn.hurtAt === undefined || mn.hurtAt <= S.seen) return;   // no new hit
  S.seen = mn.hurtAt; S.id = mn.id;
  if (S.at != null && (C.t - S.at) / 1000 < K.again) return;   // it has just said so
  if ((typeof m1flowBusy === 'function' && m1flowBusy(C)) || (typeof m1deployStory === 'function' && m1deployStory(C))) return;   // never over a line of the story (the next hit after it calls)
  const low = mn.hp < (mn.maxHp || mn.hp) * K.low; S.at = C.t; S.n++;
  C.events.push({ type: 'm1miner', id: mn.id, key: low ? 'camp.dep.miner.low' : 'camp.dep.miner.hit', low, x: mn.x, y: mn.y });
}
function m1minerHitBlink(C, now) {
  const S = C && C.m1 && C.m1.minerhit, K = M1MINERHIT; if (!S || S.at == null) return 0;
  const age = now - S.at; if (!(age >= 0) || age > K.blink) return 0;
  return (age % K.beat) < K.beat / 2 ? 1 : 0.2;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'm1minerhit', flag: 'm1minerhit',
  event(s, e) {
    if (!e || e.type !== 'm1miner' || typeof toast !== 'function' || typeof uiText !== 'function') return; const K = M1MINERHIT;
    toast(s, uiText(e.key), K.text);
    if (typeof campJuiceSound === 'function' && typeof tone === 'function') campJuiceSound(t => { K.pip.f.forEach((f, i) => tone(t + i * K.pip.gap, 'triangle', f, f, K.pip.dur, K.pip.vol)); });
  },
  frame(s) {
    const C = s.camp, S = C && C.m1 && C.m1.minerhit; if (!S || !S.id || s.mode !== 'play' || !m1minerHitOn(C)) return;
    const u = C.by[S.id], a = u && u.hp > 0 ? m1minerHitBlink(C, C.t) : 0; if (!(a > 0)) return; const g = campJuiceG(s); if (!g) return;
    const K = M1MINERHIT, un = campJuiceUnit(s), k = campJuiceStill() ? 1 : a;
    g.lineStyle(2.5 * un, K.color, 0.95 * k).strokeCircle(u.x, u.y, (u.r || 14) + K.r[0] * un); g.lineStyle(1.2 * un, K.color, 0.6 * k).strokeCircle(u.x, u.y, (u.r || 14) + K.r[1] * un);
  }
});
