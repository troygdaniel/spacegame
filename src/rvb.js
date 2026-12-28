// ---------- REVIEW, BATCH B: THE SCREEN AND THE VIEW (Troy said yes to each, 26 Dec 2026; docs/night/review-b-26dec.md) ----------
// The master and the numbers of the seven changes; each change is a file of its own (src/rvb*.js), a switch of its own in CAMP.flags and a row of the N panel under ONE master row, "Review: screen and view":
//   rvbmark   B1  his own fighter wears one steady white-cyan bracket pair that never shrinks under 14 px          src/rvbmark.js
//   rvbfly    B2  the first empty road of Mission 1.1 teaches turn, thrust and boost, brake: once a save          src/rvbfly.js
//   rvbtext   B3  no flight text under 11 px, and a Text size choice (Normal, Large, Larger)                      src/rvbtext.js, src/rvbtext.css
//   rvbhull   B4  a clear hull and shield bar near the bottom centre while he is under fire or under 60 percent   src/rvbhull.js
//   aimcone   B5  his gun aims by itself only inside a forward cone, 70 degrees each side (THE ONE SIM CHANGE)     src/rvbaim.js
//   rvbview   B7  every zoom change is eased, and a flown fighter's view is no further out than 0.9               src/rvbview.js
//   rvbfix    B8  small screen bugs                                                                               src/rvbfix.js
// (B6, a sense of speed, was there already: src/campspeeddust.js. Nothing was added.)
// With the master off (CAMP.flags.rvb, or ?rvb=0 in the address) every one of them is off and the game is the one before this batch. A node suite that has no word of it runs with it off (tests/nodegame.mjs).
// Only `aimcone` touches the sim; the rest read the battle and write nothing to it.
//   rvbOn(id)        the master and that row (no id: the master alone)
//   RVB              the numbers
const RVB = {
  rows: ['rvbmark', 'rvbfly', 'rvbtext', 'rvbhull', 'aimcone', 'rvbview', 'rvbfix'],
  memo: { s: null, v: null }
};
function rvbAddr() { // ?rvb=0 (off) or ?rvb=1 (on): false or true; null when the address says nothing
  try {
    const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = RVB.memo; if (M.s === s) return M.v;
    const m = /[?&]rvb=([^&#]*)/i.exec(s), v = m ? String(m[1]).toLowerCase() : null;
    M.s = s; M.v = v === null ? null : ['0', 'off', 'false', 'no'].indexOf(v) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(v) >= 0 ? true : null;
    return M.v;
  } catch (e) { return null; }
}
function rvbOn(id) {
  if (typeof campFlag !== 'function') return false;
  const a = rvbAddr(); if (!(a === null ? campFlag('rvb') : a)) return false;
  return id ? campFlag(id) : true;
}
const rvbStill = () => (typeof campMomentsStill === 'function' ? !!campMomentsStill() : false); // the player wants no motion
const rvbText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : plain; };
const rvbFlown = C => (C && typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null) || null; // the fighter he flies (null in the cruiser)
