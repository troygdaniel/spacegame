// ---------- THE INTRO FILM (Troy, 15 Dec 2026; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "the scenes don't connect without the universe making sense.. we need an intro movie that explains the timeline... things that took place to get where we are", and "explain the factions... the first war was
// with the New Rim against the Up". A new story campaign starts with about 45 seconds of title cards over a slow pan across the game's own map of the solar system (the map intro's picture, src/openmap.js), BEFORE
// the opening's shot (the airlock): eight cards, one at a time, a small heading and two or three short lines each, coming up and going out in calm fades. Text only: no voice, no sound of its own.
// THE WORDS are content (content/text/intro.md, keys intro.*): cards 1 and 4 to 8 are Troy's six approved beats; the headings, the two faction cards and the line that says whom the cruiser serves are DRAFTS.
// SWITCH  CAMP.flags.intro, ON. The address ?intro=0 turns it off: the start is then exactly as before (the map intro and the opening). ?intro=1 plays it again at the next Campaign door, seen or not.
// WHEN    only where the opening's shot plays (the title's Campaign door; not Esc on the title, not Single Mission), while the save has no mission won, and once: when it has ended or been skipped it is marked seen in
//         a key of its own beside the save (introfilm.seen). The mark is forgotten when a save with a mission won is met, so a campaign begun again after that sees the film again.
//         While the switch is on the film takes the place of the 15 s map intro (CAMP.flags.openmap): the two tell the same ground, and the film's names are the newer ones.
// KEYS    Enter, NumpadEnter, Space or Right: the next card at once (the last one: the dip to dark; in the dip: over at once). Left: the card before. Esc: the whole film is over and the opening begins
//         (it does not skip the shot, which has its own Esc). Mashing Enter clears it in about a second.
// This file is the rules (pure: introFilmNew, introFilmStep, introFilmKey, introFilmCam, introFilmLit, introFilmVeil, introFilmLineA) and the picture (introFilmDraw, on the opening's own canvas); the scene
// (src/walkopening.js) asks it in three lines: introFilmStart in enter, introFilmKey in its keys, introFilmFrame in update. While the film is up the stage's clock does not run, so the shot starts from its first frame.
const INTROFILM = {
  addr: 'intro',
  store: 'introfilm.seen',                     // the key beside the save: '1' once the film has been seen (or skipped)
  rise: 0.8,                                   // s the map comes up from dark at the start
  out: 0.6, back: 0.5,                         // s the dip to dark after the last card, and the opening coming up out of it
  quick: 0.25,                                 // s of the dip after Esc
  guard: 0.25,                                 // s at the start in which a key is not taken (the press that took the Campaign door)
  wordIn: 0.6, wordOut: 0.45, stagger: 0.4,    // s a line takes to come up, to go out at the card's end, and each line after the one above it
  tau: 0.5,                                    // s: how fast a band lights
  next: ['Enter', 'NumpadEnter', 'Space', 'ArrowRight'], prev: ['ArrowLeft'], all: ['Escape'],
  names: { inners: 'intro.name.up', belt: 'intro.name.newrim', rim: null }, // the names over the map's bands in the film: the Up, the New Rim; the far band has none
  cam0: { x: 300, y: 316, z: 1.6 },            // the first frame: on Earth and the Moon
  // the cards: the beat of Troy's it tells (0: a draft card of ORCH's), its heading and lines (keys), how long it stays (s), what is lit while it is up (a region may light later: [id, seconds]) and where the
  // camera has got to by its end ({ x, y, z } on the map intro's map: Earth is at x 250, Mars 372, Ceres 525, Jupiter 716, Neptune 1166)
  cards: [
    { id: 'spread', beat: 1, head: 'intro.1.h', lines: ['intro.1.a', 'intro.1.b'], s: 6, lit: [['inners', 0], ['belt', 3]], cam: { x: 440, y: 322, z: 1.3 } },
    { id: 'up', beat: 0, head: 'intro.2.h', lines: ['intro.2.a', 'intro.2.b'], s: 6, lit: [['inners', 0]], cam: { x: 315, y: 320, z: 1.5 } },
    { id: 'newrim', beat: 0, head: 'intro.3.h', lines: ['intro.3.a', 'intro.3.b'], s: 4.5, lit: [['belt', 0]], cam: { x: 535, y: 322, z: 1.5 } },
    { id: 'war', beat: 2, head: 'intro.4.h', lines: ['intro.4.a', 'intro.4.b', 'intro.4.c'], s: 6, lit: [['inners', 0], ['belt', 0]], cam: { x: 410, y: 332, z: 1.15 } },
    { id: 'stenton', beat: 3, head: 'intro.5.h', lines: ['intro.5.a', 'intro.5.b'], s: 6, lit: [['inners', 0], ['belt', 0]], cam: { x: 380, y: 336, z: 1.22 } },
    { id: 'peace', beat: 4, head: 'intro.6.h', lines: ['intro.6.a', 'intro.6.b', 'intro.6.c'], s: 6, lit: [['belt', 0]], cam: { x: 520, y: 324, z: 1.5 } },
    { id: 'lately', beat: 5, head: 'intro.7.h', lines: ['intro.7.a', 'intro.7.b', 'intro.7.c'], s: 5, lit: [['belt', 0], ['rim', 1.6]], cam: { x: 850, y: 350, z: 1 } },
    { id: 'today', beat: 6, head: 'intro.8.h', lines: ['intro.8.a', 'intro.8.b', 'intro.8.c'], s: 7, lit: [['inners', 0], ['belt', 0]], cam: { x: 390, y: 324, z: 1.35 } }
  ],
  draft: ['intro.name.up', 'intro.name.newrim', 'intro.1.h', 'intro.2.h', 'intro.2.a', 'intro.2.b', 'intro.3.h', 'intro.3.a', 'intro.3.b', 'intro.4.h', 'intro.5.h', 'intro.6.h', 'intro.6.b', 'intro.7.h', 'intro.8.h'], // ORCH's words, not Troy's (docs/INTRO.md)
  head: { y: 548, font: '600 13px ui-monospace,Menlo,monospace', col: '233,184,114', sp: 4 },
  text: { y: 606, gap: 34, font: '500 24px system-ui,-apple-system,"Segoe UI",sans-serif', col: '#e8f6ff' },
  pips: { x: 24, y: 698, w: 14, gap: 6 },      // the small marks at the foot: which card of the eight
  hint: { key: 'intro.hint', font: '12px monospace', col: '#5b7a92' },
  bg: '#02040b'
};
// the address: true, false, or null when it says nothing
function introFilmAddr() {
  try { const m = typeof location !== 'undefined' && location && /[?&]intro=([^&#]*)/.exec(String(location.search || '')); if (m) return typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; } catch (e) { /* no address: the table's */ }
  return null;
}
function introFilmOn() { const a = introFilmAddr(); return a !== null ? a : typeof campFlag === 'function' && !!campFlag(INTROFILM.addr); }
function introFilmSeen() { try { return typeof localStorage !== 'undefined' && localStorage.getItem(INTROFILM.store) === '1'; } catch (e) { return false; } }
function introFilmMark() { try { localStorage.setItem(INTROFILM.store, '1'); return true; } catch (e) { return false; } }
function introFilmForget() { try { if (typeof localStorage !== 'undefined' && localStorage.getItem(INTROFILM.store) !== null) localStorage.removeItem(INTROFILM.store); } catch (e) { /* storage is optional */ } }
// is it due for this walk: the switch, the opening's own shot (not Esc on the title, not Single Mission), then: asked for by the address (?intro=1), or a save with no mission won that has not seen it
function introFilmDue(ctx, P) {
  if (!introFilmOn() || (ctx && (ctx.openSkip || ctx.openCut))) return false;
  if (introFilmAddr() === true) return true;
  const won = P && P.results && typeof P.results === 'object' ? Object.keys(P.results).length : 0;
  if (won > 0) { introFilmForget(); return false; } // (a campaign begun again after this one sees the film again)
  return !introFilmSeen();
}
// ---- the clock (pure) ----
const introFilmNew = () => ({ i: 0, t: 0, T: 0, phase: 'cards', o: 0, out: INTROFILM.out, how: null, over: false, from: Object.assign({}, INTROFILM.cam0), lit: { inners: 0, belt: 0, rim: 0 } });
const introFilmCard = st => INTROFILM.cards[Math.max(0, Math.min(st.i, INTROFILM.cards.length - 1))];
function introFilmCam(st) { // where the camera is now: from where it was when the card came up, eased to the card's own place over the card's whole time (a slow pan)
  const L = introFilmCard(st), p = Math.max(0, Math.min(1, st.phase === 'cards' ? st.t / L.s : 1)), k = p * p * (3 - 2 * p), f = st.from, c = L.cam;
  return { x: f.x + (c.x - f.x) * k, y: f.y + (c.y - f.y) * k, z: f.z + (c.z - f.z) * k };
}
function introFilmLit(st) { // what is lit now: { inners, belt, rim } true or false
  const L = introFilmCard(st), out = { inners: false, belt: false, rim: false };
  L.lit.forEach(([id, at]) => { if (st.phase !== 'cards' || st.t >= at) out[id] = true; });
  return out;
}
function introFilmGo(st, d) { // the next card (d 1) or the one before (d -1); after the last, the dip to dark
  const c = introFilmCam(st), n = INTROFILM.cards.length;
  if (d < 0) { if (st.i > 0) { st.from = c; st.i--; st.t = 0; } return; }
  st.from = c;
  if (st.i < n - 1) { st.i++; st.t = 0; return; }
  st.phase = 'out'; st.o = 0;
}
function introFilmStep(st, dt) { // dt in SECONDS
  if (!st || st.over) return st;
  const d = Math.max(0, +dt || 0); st.T += d;
  if (st.phase === 'cards') { st.t += d; if (st.t >= introFilmCard(st).s) introFilmGo(st, 1); }
  else if (st.phase === 'out') { st.o += d; if (st.o >= st.out) { st.phase = 'back'; st.o = 0; } }
  else if (st.phase === 'back') { st.o += d; if (st.o >= INTROFILM.back) { st.over = true; if (!st.how) st.how = 'done'; } }
  const want = introFilmLit(st), k = 1 - Math.exp(-d / INTROFILM.tau); Object.keys(st.lit).forEach(id => { st.lit[id] += ((want[id] ? 1 : 0) - st.lit[id]) * k; });
  return st;
}
function introFilmKey(st, code) { // true when the key was the film's (every key is, while it is up: nothing under it moves)
  if (!st || st.over) return false;
  if (st.T < INTROFILM.guard) return true;
  const F = INTROFILM, has = (a, c) => a.indexOf(c) >= 0;
  if (has(F.all, code)) { st.how = 'skip'; if (st.phase === 'cards') { st.from = introFilmCam(st); st.phase = 'out'; st.o = 0; st.out = F.quick; } else if (st.phase === 'out') st.out = Math.min(st.out, F.quick); return true; } // Esc: the whole film, a quick dip
  if (has(F.next, code)) { if (st.phase === 'cards') introFilmGo(st, 1); else if (st.phase === 'out') { st.phase = 'back'; st.o = 0; } else { st.over = true; if (!st.how) st.how = 'done'; } return true; }
  if (has(F.prev, code) && st.phase === 'cards') introFilmGo(st, -1);
  return true;
}
// how dark the veil is (0 to 1) and what is under it: the map, or the opening's own picture coming up
function introFilmVeil(st) {
  if (st.phase === 'cards') return { under: 'map', a: Math.max(0, 1 - st.T / INTROFILM.rise) };
  if (st.phase === 'out') return { under: 'map', a: Math.min(1, st.o / st.out) };
  return { under: 'stage', a: st.over ? 0 : Math.max(0, 1 - st.o / INTROFILM.back) };
}
// how much of line j of the card is up (0 to 1; j 0 is the heading's and the first line's): up one after another, out together at the card's end
function introFilmLineA(st, j) {
  if (st.phase !== 'cards') return 0;
  const F = INTROFILM, L = introFilmCard(st), up = Math.max(0, Math.min(1, (st.t - (+j || 0) * F.stagger) / F.wordIn)), down = Math.max(0, Math.min(1, (L.s - st.t) / F.wordOut));
  return up * down;
}
const introFilmSecs = () => INTROFILM.cards.reduce((a, c) => a + c.s, 0) + INTROFILM.out + INTROFILM.back; // left alone, start to the opening's own picture
// ---- the picture ----
// the map (the map intro's own picture, with the film's camera and names), then the card: on the opening's canvas. vx: how much wider than the 1280 frame the window shows on each side
function introFilmDraw(ctx, st, vx) {
  const F = INTROFILM, S = OPENSTAGE, A = OPENART, word = k => String(typeof uiText === 'function' ? uiText(k) : k), L = introFilmCard(st), VL = -S.OX, VW = 1280 + 2 * S.OX;
  openMapDraw(ctx, { T: st.T, lit: st.lit }, vx, { cam: introFilmCam(st), names: F.names, bare: true });
  S.tf(ctx, 1, 0, 0);
  { const sh = ctx.createLinearGradient(0, 440, 0, 720); sh.addColorStop(0, 'rgba(2,4,11,0)'); sh.addColorStop(0.4, 'rgba(2,4,11,0.8)'); sh.addColorStop(1, 'rgba(2,4,11,0.96)'); ctx.fillStyle = sh; ctx.fillRect(VL, 440, VW, 280); } // the foot is dark under the card whatever the camera shows there
  if (st.phase === 'cards') {
    const a0 = introFilmLineA(st, 0), n = L.lines.length, y0 = F.text.y - (n - 1) * F.text.gap / 2 + 8;
    A.text(ctx, word(L.head).toUpperCase(), 640, F.head.y, F.head.font, 'rgba(' + F.head.col + ',' + (0.9 * a0).toFixed(3) + ')', F.head.sp);
    ctx.fillStyle = 'rgba(' + F.head.col + ',' + (0.5 * a0).toFixed(3) + ')'; ctx.fillRect(640 - 18, F.head.y + 14, 36, 1.5);
    L.lines.forEach((k, j) => { const a = introFilmLineA(st, j); if (!(a > 0.002)) return; ctx.save(); ctx.globalAlpha = a; A.text(ctx, word(k), 640, y0 + j * F.text.gap + (1 - Math.min(1, a * 1.4)) * 6, F.text.font, F.text.col, 0.3); ctx.restore(); });
  }
  const left = VL + Math.max(0, S.OX - Math.max(0, Math.min(S.OX, +vx || 0))) + F.pips.x, right = 1280 + Math.max(0, Math.min(S.OX, +vx || 0)) - 24;
  F.cards.forEach((c, j) => { ctx.fillStyle = 'rgba(' + F.head.col + ',' + (j === st.i && st.phase === 'cards' ? 0.9 : j < st.i || st.phase !== 'cards' ? 0.4 : 0.14) + ')'; ctx.fillRect(left + j * (F.pips.w + F.pips.gap), F.pips.y, F.pips.w, 2.5); });
  ctx.save(); ctx.font = F.hint.font; ctx.fillStyle = F.hint.col; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(word(F.hint.key), right, 720 - 22); ctx.restore();
  return true;
}
function introFilmVeilDraw(ctx, a) { if (!(a > 0.002)) return; const S = OPENSTAGE; S.tf(ctx, 1, 0, 0); ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = INTROFILM.bg; ctx.fillRect(-S.OX, 0, 1280 + 2 * S.OX, 720); ctx.restore(); }
// ---- the scene's three lines (src/walkopening.js) ----
// enter: the film's state when it is due, or null. While the switch is on the film stands in for the map intro (O.map), due or not; with the switch off nothing of O is touched: the start is as before
function introFilmStart(w, O) {
  const ctx = Object.assign({ openSkip: !!(O && O.skip) }, w && w.ctx ? { openCut: !!w.ctx.openCut } : {});
  if (!introFilmOn()) return null;
  if (O) O.map = null;
  let P = null; try { P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; } catch (e) { P = null; }
  return introFilmDue(ctx, P) ? introFilmNew() : null;
}
// update: true while the film has the frame (the scene does nothing else: the stage's clock stands still until the opening's own picture comes up out of the dark). dt in ms
function introFilmFrame(O, dt) {
  const st = O && O.film; if (!st) return false;
  introFilmStep(st, Math.max(0, Math.min(100, +dt || 0)) / 1000);
  if (st.phase !== 'cards' && !st.marked) { st.marked = true; introFilmMark(); } // seen: it ran to its end, or Esc ended it
  if (st.over) { O.film = null; return false; }
  const S = OPENSTAGE, m = O.m, v = introFilmVeil(st);
  try {
    if (v.under === 'stage') { if (!st.bare && S.st) { st.bare = true; S.st.ui = 0; } /* (the title's name and doors do not come back for a moment: the cruiser alone comes up out of the dark) */ if (typeof openingPaint === 'function') openingPaint(m, dt); introFilmVeilDraw(m.ctx, v.a); }
    else { S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0; S.build(1); introFilmDraw(m.ctx, st, S.vx); introFilmVeilDraw(m.ctx, v.a); }
    if (m.tex && typeof m.tex.refresh === 'function') m.tex.refresh();
  } catch (e) { O.film = null; return false; } // (a picture that cannot be drawn: no film, the opening goes on)
  return true;
}
if (typeof window !== 'undefined') window.INTROFILM = INTROFILM;
