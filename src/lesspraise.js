// ---------- LESS PRAISE: a compliment is rare enough to mean something (Troy, playing Mission 1.1, 28 Dec 2026: "too many compliments .. 'nice shot hale' .. etc"; then, of four a mission: "fewer") ----------
// Before: every kill he made with his own hand had a wingman say "Good kill, Hale." / "Nice one, Hale!" / "Great shot, Hale!" (src/campfightradio.js), two kills in five by a pilot on his own were answered the same way,
// one kill call in four of the older radio was "Good kill." (src/campchatter.js), and the calm after a kill had "Clean shooting, Hale." (src/camplull.js). With the 26 mercenaries of the waves (src/m11waves.js) that is a
// compliment every few seconds of the fight.
// THE RULE, with the switch on: a line of PRAISE is said at most LESSPRAISE.max times in a mission (1), never within LESSPRAISE.gap ms of the one before (it matters once max is over 1), and only for a moment that
// earned it (LESSPRAISE.earned): a SAVE (the pilot whose tail was cleared thanks the one who did it) or the CLEAR (the fight is won). An ordinary kill gets none. Some missions have none at all.
// What is praise is the table LESSPRAISE.lines: a pattern of content keys and its kind. Every line it does not name is said as before: the warnings, the kill calls ("Splash one."), "one left", the orders and their
// answers, the wave counter, and every line of the story (Blake's "Nice shot, kid. I owe you." is src/m1flow.js's own, said once: this file never sees it).
// It changes only WHICH LINES ARE SAID. It reads the battle's clock (C.t) and writes nothing in the battle: its count is kept beside it (a WeakMap by the battle), so no fight number, timing or bot result can move.
// The switch: CAMP.flags.lesspraise (src/feat_lesspraise.js; ON, off in the node harness), ?lesspraise=0 is the radio as it was.
//   lessPraiseOn()               the switch
//   lessPraiseKind(key)          PURE: the kind of praise a content key is ('kill', 'plain', 'hard', 'save', 'clear'), or '' for a line that is no praise
//   lessPraiseNew()              a fresh count: { n, lastAt, said }
//   lessPraiseAllows(P, kind, t) PURE: may a line of this kind be said at t (ms), by the table and the count P alone (the switch is not asked)
//   lessPraiseMay(C, key)        may this line be said now in battle C: always true with the switch off, and for a line that is no praise
//   lessPraiseNever(key)         a line that is never said with the switch on, whatever the count (for a radio that has no battle at hand: src/campchatter.js)
//   lessPraiseSaid(C, key)       a line was said: counted when it is praise and the switch is on
//   lessPraiseLull(C, row)       is a row of the dead air's chatter (src/camplulldata.js) held back: one of its lines may not be said
//   lessPraiseState(C)           the count of battle C
const LESSPRAISE = {
  max: 1,                        // lines of praise in one mission, at the most
  gap: 40000,                    // ms between two of them (with max 1 there is never a second)
  earned: ['save', 'clear'],     // the kinds that may be said at all; add 'hard' or 'kill' here to let those back in under the same count
  lines: [                       // what is praise: the keys, and the kind of moment each is for
    { re: /^camp\.fr\.[a-z]+\.good\./, kind: 'kill' },                    // the fight radio: "Good kill, Hale."  "Nice one, Hale!"  "Great shot, Noor!" (a friend's word for a kill)
    { re: /^camp\.fr\.[a-z]+\.thanks\./, kind: 'save' },                  // the fight radio: "Thanks, Hale!"  "You saved me, Hale!" (it was on the speaker's tail)
    { re: /^camp\.fr\.hale\.clear\.4$/, kind: 'clear' },                  // "Clear. Good work." (the other three clear lines are plain calls)
    { re: /^camp\.bark\.[a-z]+\.(troykill|multi)\./, kind: 'kill' },      // the wingmen's lines: "Nice one, Captain!"  "Two at once?! Okay, you're my hero."
    { re: /^camp\.bark\.hale\.give\.1$/, kind: 'plain' },                 // "Stick's back with us, Captain. Good flying."
    { re: /^camp\.bark\.(noor|hale)\.won\.1$/, kind: 'clear' },           // "That's all of them. Tidy work, everyone."  "Good flying, Captain. Bring us home."
    { re: /^camp\.chat\.splash\.4$/, kind: 'kill' },                      // the older radio's "Good kill." (its other three kill calls stay)
    { re: /^camp\.lull\.(m1-kill-hale|m1-kill-noor|m2-kill-hale)\.1$/, kind: 'kill' }, // the calm after a kill: "Clean shooting, Hale."  "Good kill, Noor."  "The old man still has it."
    { re: /^camp\.lull\.m1-runcaught\.1$/, kind: 'hard' }                 // "You flew those rocks like you had done it before." (the runner caught)
  ]
};
const LESSPRAISE_BY = typeof WeakMap === 'function' ? new WeakMap() : null;
const lessPraiseOn = () => typeof campFeatureOn === 'function' && campFeatureOn('lesspraise');
function lessPraiseKind(key) { const k = String(key || ''), row = LESSPRAISE.lines.find(r => r.re.test(k)); return row ? row.kind : ''; }
const lessPraiseNew = () => ({ n: 0, lastAt: -1e9, said: [] });
function lessPraiseAllows(P, kind, t) {
  if (!kind) return true; const K = LESSPRAISE; if (K.earned.indexOf(kind) < 0) return false;
  return !P || (P.n < K.max && t - P.lastAt >= K.gap);
}
function lessPraiseState(C) { if (!C || typeof C !== 'object' || !LESSPRAISE_BY) return null; let P = LESSPRAISE_BY.get(C); if (!P) { P = lessPraiseNew(); LESSPRAISE_BY.set(C, P); } return P; }
function lessPraiseMay(C, key) { if (!lessPraiseOn()) return true; const kind = lessPraiseKind(key); return !kind || lessPraiseAllows(lessPraiseState(C), kind, C && typeof C.t === 'number' ? C.t : 0); }
function lessPraiseNever(key) { if (!lessPraiseOn()) return false; const kind = lessPraiseKind(key); return !!kind && LESSPRAISE.earned.indexOf(kind) < 0; }
function lessPraiseSaid(C, key) {
  if (!lessPraiseOn()) return false; const kind = lessPraiseKind(key), P = kind ? lessPraiseState(C) : null; if (!P) return false;
  const t = C && typeof C.t === 'number' ? C.t : 0; P.n++; P.lastAt = t; P.said.push({ t, key, kind }); return true;
}
function lessPraiseLull(C, row) { return lessPraiseOn() && !!row && (row.lines || []).some(l => !lessPraiseMay(C, l[1])); }
