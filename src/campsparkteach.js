// ---------- SPARKS, THE LESSON (Troy, 26 Dec 2026, after flying the sparks: "the sparks to recharge ..its not obvious that this will happen, what can we do to educate the user? pause the screen the first time> more animated.") ----------
// The four he picked, as ONE N-panel row under the sparks master: CAMP.flags.spteach ("Teach sparks", on). THE PURE HALF: what is kept in the browser, when the lesson starts and ends, when the hint stops for good,
// how the words that pop off his ship merge. No Phaser, and NOTHING HERE WRITES TO THE SIM: the freeze is the scene's (it does not step the rules while the lesson holds: src/campaignscene.js asks campSpTeachHeld),
// so the seeded rules and the bots are the same with the row on or off. The picture and the sound are src/campsparkteachdraw.js. The numbers are CAMPST.
//   1 FIRST TIME: FREEZE AND POINT   the first time ever (this browser) that sparks of HIS kill are in the pull's reach: CAMPST.freeze.delay ms after they were thrown (so they have spread) the fight holds, the view dims
//                                    but for the sparks and his fighter, a dotted arrow runs from the sparks to him, and the words say LET GO OF FIRE with the fire key's cap. It ends the moment he is not holding fire
//                                    (he was not firing: after CAMPST.freeze.beat ms; he was: never before CAMPST.freeze.floor ms), on Esc or Enter, and by itself after CAMPST.freeze.max ms. Not in a story scene, not
//                                    while he is shot down, not in a browser a program drives (unless the address says ?teach=1 or a test sets CAMPST.force).
//   2 AFTER THAT                     the small hint by the sparks, each time sparks wait while he fires, until he has once let go and taken a spark that waited, of a LATER drop than the lesson's (kept: never again)
//   3 WAITING SPARKS                 always: while he fires every spark pulses, and a dotted gold line runs from each one in reach to him; when he lets go the line is drawn tight and bright as they fly
//   4 ON COLLECT                     words pop off his ship: +SHIELD, +HULL, +CHARGE, a wingman's name with what it got, and the new multiplier; a handful of sparks is ONE of each
//   campSpTeachOn(C)                 the row, under the master (?teach=0 turns it off)                campSpTeachSeen()     the two kept flags { froze, done }
//   campSpTeachForget()              the lesson again: both flags cleared (also: ?teach=1 in the address, or the row turned off and on)
//   campSpTeachNew()                 a battle's own state            campSpTeachDrop(T, e, now)   a spdrop event of his kill
//   campSpTeachWants(T, P, st, ok, now), campSpTeachStart(T, P, now, firing, lastId), campSpTeachStep(T, now, firing, key, ok)   the lesson: wanted, begun, and why it ends ('' while it holds)
//   campSpTeachGot(T, P, e)          a spget event: true when it was the collection that ends the hint for good
//   campSpTeachHint(T, P, st, ok)    is the small hint wanted now
//   campSpTeachPop(L, key, text, hex, now), campSpTeachPopsOf(L, M, e, now, name)   the words that pop: one of a kind in CAMPST.pop.merge ms
//   campSpTeachPulse(now, ph)        how much a waiting spark swells (screen px)
const CAMPST = {
  force: null,                                   // a test's word: true: the lesson is given whatever the browser; false: never; null: ask the row, the address and the browser
  store: 'longhaul.sparks.teach',                // localStorage: { v: 1, froze: bool, done: bool } (a preference of this browser, like the key hints: not in the save)
  mem: null, memo: { s: null, v: null }, rowWas: null,
  freeze: { delay: 350, beat: 600, floor: 250, max: 6000, dim: 0.55, fade: 160 }, // 1: ms after his kill's sparks were thrown; ms he must be given to read when he was not firing; the least ms when he was; ms after which it ends by itself; how dark the view goes; ms it takes to go dark
  big: { up: 190, size: 40, up2: 138, size2: 20 }, // the words: px over the middle of the screen and their size; the second line
  hint: { min: 500, up: 34, size: 15 },          // 2: the least ms it stays up, px over the sparks, its size
  wait: { swell: 2.2, rate: 0.011, halo: 0.2, gap: 15, per: 6, a: 0.4, pullA: 0.75, w: 1.6 }, // 3: screen px a waiting spark swells by, how fast, how much brighter its halo; px between two dots of the line; up to this many waiting sparks have a line each (more: one line from their middle); the dots' strength; the tight line's strength and width
  pop: { ms: 1000, rise: 46, merge: 450, most: 5, size: 16, gap: 18, up: 22 } // 4: ms a word lives, px it floats up, ms in which another of its kind joins it, the most at once, its size, px between two, px over his hull it starts
};
function campSpTeachAddr() { // ?teach=0 (off, false, no): no lesson, no hint, no words; ?teach=1 (on, again): the lesson again, in any browser; null when it says nothing
  try {
    const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = CAMPST.memo; if (M.s === s) return M.v;
    const m = /[?&]teach=([^&#]*)/i.exec(s), v = m ? String(m[1]).toLowerCase() : null;
    M.s = s; M.v = v === null ? null : ['0', 'off', 'false', 'no'].indexOf(v) >= 0 ? false : ['', '1', 'on', 'true', 'yes', 'again'].indexOf(v) >= 0 ? true : null;
    return M.v;
  } catch (e) { return null; }
}
const campSpTeachOn = C => CAMPST.force !== false && typeof campSparksFlag === 'function' && campSparksFlag('spteach', C) && campSpTeachAddr() !== false;
function campSpTeachBlocked() { try { return (typeof campTuneBlocked === 'function' && campTuneBlocked()) || typeof localStorage === 'undefined'; } catch (e) { return true; } } // a browser a program drives, or no storage: nothing is read or kept
function campSpTeachSeen() { // the two flags, read once a page. In a driven browser (a boot script, a screenshot tool) the lesson counts as given, so it never freezes there, unless it was asked for
  const K = CAMPST; if (K.mem) return K.mem;
  const asked = K.force === true || campSpTeachAddr() === true, m = { froze: false, done: false };
  if (campSpTeachBlocked()) m.froze = !asked;
  else if (asked) { try { localStorage.removeItem(K.store); } catch (e) { /* storage is optional */ } }
  else { try { const raw = JSON.parse(localStorage.getItem(K.store) || 'null'); if (raw && typeof raw === 'object') { m.froze = raw.froze === true; m.done = raw.done === true; } } catch (e) { /* a broken note is no note */ } }
  return (K.mem = m);
}
function campSpTeachSave() { const K = CAMPST, m = K.mem; if (!m || campSpTeachBlocked()) return false; try { localStorage.setItem(K.store, JSON.stringify({ v: 1, froze: !!m.froze, done: !!m.done })); return true; } catch (e) { return false; } }
function campSpTeachForget() { // THE LESSON AGAIN: both flags cleared, here and in the browser (the console, a test, ?teach=1, the row turned off and on)
  CAMPST.mem = { froze: false, done: false };
  try { if (!campSpTeachBlocked()) localStorage.removeItem(CAMPST.store); } catch (e) { /* storage is optional */ }
  return true;
}
const campSpTeachNew = () => ({ phase: 'idle', dropAt: -1e9, t0: 0, fire0: false, why: '', endAt: -1e9, n: 0, aidId: -1 });
function campSpTeachDrop(T, e, now) { if (T && e && e.type === 'spdrop' && e.his && e.n > 0) { T.dropAt = now; return true; } return false; }
function campSpTeachWants(T, P, st, ok, now) { // should the lesson begin: never given, he is flying and nothing else has the screen, sparks of his kill are in reach and have had a moment to spread
  const F = CAMPST.freeze, life = typeof CAMPSP === 'object' ? CAMPSP.life : 6000;
  return !!T && T.phase === 'idle' && !!P && !P.froze && !!ok && !!st && st.on === true && !!st.core && st.near > 0 && now - T.dropAt >= F.delay && now - T.dropAt < life;
}
function campSpTeachStart(T, P, now, firing, lastId) { // it begins, and is given for good (kept at once: a page closed in mid lesson does not give it again)
  T.phase = 'hold'; T.t0 = now; T.fire0 = !!firing; T.aidId = lastId | 0; T.why = ''; T.n++;
  P.froze = true; campSpTeachSave(); return true;
}
function campSpTeachStep(T, now, firing, key, ok) { // while it holds: '' or why it ends: 'key' (Esc, Enter), 'away' (the flight is not his any more), 'timeout', 'release' (he is not holding fire)
  if (!T || T.phase !== 'hold') return '';
  const F = CAMPST.freeze, dt = now - T.t0;
  const why = key ? 'key' : !ok ? 'away' : dt >= F.max ? 'timeout' : !firing && dt >= (T.fire0 ? F.floor : F.beat) ? 'release' : '';
  if (why) { T.phase = 'idle'; T.why = why; T.endAt = now; }
  return why;
}
function campSpTeachGot(T, P, e) { // a spark taken. The hint ends for good on one that WAITED while he fired (so he let go for it) and came from a later drop than the lesson's own
  if (!T || !P || !e || e.type !== 'spget' || P.done || !P.froze) return false;
  if (!e.held || !(e.sid > T.aidId)) return false;
  P.done = true; campSpTeachSave(); return true;
}
const campSpTeachHint = (T, P, st, ok) => !!T && T.phase === 'idle' && !!P && P.froze && !P.done && !!ok && !!st && st.on === true && !!st.core && !!st.held;
const campSpTeachPulse = (now, ph) => CAMPST.wait.swell * (0.5 + 0.5 * Math.sin(now * CAMPST.wait.rate + (ph || 0)));
function campSpTeachPop(L, key, text, hex, now) { // one word: a live one of its kind, younger than the merge, takes it (its words are the newest); else a new one (the oldest goes when there are too many)
  const P = CAMPST.pop;
  for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.key === key && now - p.t0 < P.merge) { p.text = text; p.n++; return p; } }
  if (L.length >= P.most) L.shift();
  const p = { key, text, hex, t0: now, n: 1 }; L.push(p); return p;
}
function campSpTeachPopsOf(L, M, e, now, name) { // a spget event's words. M: { mult } the multiplier last shown (the scene's). name: the wingman's, for a spark that went to one
  if (!e || e.type !== 'spget') return 0;
  const t = k => (typeof uiText === 'function' ? uiText(k) : k); let n = 0;
  if (e.kind === 'shield' || e.kind === 'over') { campSpTeachPop(L, 'shield', t('camp.of.tcshield'), '#9fe9ff', now); n++; }
  else if (e.kind === 'hull') { campSpTeachPop(L, 'hull', t('camp.of.tchull'), '#b8f7c4', now); n++; }
  else if (e.kind === 'zv') { campSpTeachPop(L, 'zv', t('camp.of.tccharge'), '#ffe9b0', now); n++; }
  else if (e.kind === 'wing') { campSpTeachPop(L, 'wing:' + (e.to || ''), (name ? String(name).toUpperCase() + ' ' : '') + t(e.part === 'shield' ? 'camp.of.tcshield' : 'camp.of.tchull'), '#b8f7c4', now); n++; }
  const m = Math.floor(+e.mult || 1);
  if (M && m > (M.mult || 1)) { campSpTeachPop(L, 'mult', 'x' + m, '#ffd37a', now); n++; }
  if (M) M.mult = m;
  return n;
}
