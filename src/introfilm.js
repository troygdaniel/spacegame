// ---------- THE INTRO FILM (Troy, 15 Dec 2026; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy watched the first film (eight title cards over the map) and said "its wrong": it went against his own backstory. He gave the true timeline and asked for an opening that feels EPIC:
// a WARTIME NEWSREEL that tells the official legend, proud and loud, from 2060 to 2200, then quiet for "nineteen years later"; pictures LIKE HIS COMIC (a full drawn scene in a comic panel: a bold
// black border, a yellow caption box for the narrator, halftone dots; a slow push-in on each); a card with a portrait for each of the four aboard; then the cruiser off the Moon and her name, LONG HAUL.
// A new story campaign starts with it, BEFORE the opening's shot (the airlock). Left alone it runs about two minutes (introFilmSecs()).
// THE WORDS are content (content/text/intro.md, keys intro.*): a year (.y), a heading (.h) and two or three lines (.a .b .c) a beat. The lines are THE NARRATOR'S (INTROFILM.narr): written to be read
//         aloud, shown as text until a voice is chosen (src/voicepack.js says how to switch it on). The timeline, the sides and the four cards are Troy's; the wording is ORCH's DRAFT (docs/INTRO.md).
// WHAT IT MAY NOT SAY (tests/introfilm.mjs): anything but the OFFICIAL story of Ceres (Stenton won it); that Hale has anything to do with Stenton; an alien, a gate, the Free Guard; "the Up".
// THE PICTURES are drawn here, in code, on the opening's own canvas (INTROART.scenes): nothing is loaded. Reused from the game: Pim's poster (openHookPosterPaint, src/openhook.js), the crew's
//         portraits (CREWLOOK.portrait, src/crewlook.js, the same faces the comic used), and for the last shot the opening's own cruiser, sky and limb (the stage's layers), so the film ends on the
//         picture the opening begins with.
// THE SOUND is a few soft synthesised notes a beat on the game's own audio (src/audio.js; no file): a slow build that swells at the war and drops to one bell for "now". ?introsound=0: none.
// SWITCH  CAMP.flags.intro, ON. The address ?intro=0 turns it off: the start is then exactly as before (the map intro and the opening). ?intro=1 plays it again at the next Campaign door, seen or not.
// WHEN    only where the opening's shot plays (the title's Campaign door; not Esc on the title, not Single Mission), while the save has no mission won, and once: when it has ended or been skipped it is marked seen in
//         a key of its own beside the save (introfilm.seen). The mark is forgotten when a save with a mission won is met, so a campaign begun again after that sees the film again.
//         While the switch is on the film takes the place of the 15 s map intro (CAMP.flags.openmap).
// KEYS    Enter, NumpadEnter, Space or Right: the next beat at once (the last one: the dip to dark; in the dip: over at once). Left: the beat before. Esc: the whole film is over and the opening begins
//         (it does not skip the shot, which has its own Esc).
// This file is the rules (pure: introFilmNew, introFilmStep, introFilmKey, introFilmCam, introFilmVeil, introFilmLineA, introFilmScore), the pictures (INTROART, introFilmDraw) and the sound (introFilmSound);
// the scene (src/walkopening.js) asks it in three lines: introFilmStart in enter, introFilmKey in its keys, introFilmFrame in update. While the film is up the stage's clock does not run.
const INTROFILM = {
  addr: 'intro',
  store: 'introfilm.seen',                     // the key beside the save: '1' once the film has been seen (or skipped)
  rise: 0.8,                                   // s the first picture comes up from dark
  out: 0.9, back: 0.6,                         // s the dip to dark after the last beat, and the opening coming up out of it
  quick: 0.25,                                 // s of the dip after Esc
  guard: 0.25,                                 // s at the start in which a key is not taken (the press that took the Campaign door)
  cut: 0.35,                                   // s of the white flash a new picture comes up out of (a newsreel's cut)
  lead: 0.7,                                   // s into a beat before its first line
  gap: { reel: 2.3, quiet: 1.5 },              // s between a beat's lines: the narrator's pace
  wordIn: 0.4, wordOut: 0.35,                  // s a caption takes to come up, and to go at the beat's end
  next: ['Enter', 'NumpadEnter', 'Space', 'ArrowRight'], prev: ['ArrowLeft'], all: ['Escape'],
  // the beats. n: its number in the content keys (intro.N.y .h .a .b .c); kind: era (a year, the newsreel), now, card (one of the four aboard), title; tone: reel (loud: yellow captions) or quiet (dark ones);
  // s: seconds it stays; lines: how many; scene: its picture (INTROART.scenes); cam: the slow push-in, from [x, y, zoom] to [x, y, zoom] on the 1280 by 720 picture
  cards: [
    { n: 1, id: 'drones', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'drones', cam: [[640, 340, 1], [600, 330, 1.12]] },
    { n: 2, id: 'republic', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'jupiter', cam: [[700, 350, 1], [640, 340, 1.1]] },
    { n: 3, id: 'lost', kind: 'era', tone: 'reel', s: 7.5, lines: 2, scene: 'lost', cam: [[600, 340, 1], [720, 330, 1.12]] },
    { n: 4, id: 'slip', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'slip', cam: [[700, 335, 1.14], [680, 338, 1]] },
    { n: 5, id: 'newrim', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'saturn', cam: [[600, 330, 1], [690, 350, 1.1]] },
    { n: 6, id: 'war', kind: 'era', tone: 'reel', s: 9.5, lines: 3, scene: 'war', cam: [[640, 338, 1], [640, 320, 1.06]] },
    { n: 7, id: 'ceres', kind: 'era', tone: 'reel', s: 9.5, lines: 3, scene: 'ceres', cam: [[640, 338, 1], [640, 320, 1.12]] },
    { n: 8, id: 'stenton', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'poster', cam: [[640, 338, 1], [700, 326, 1.1]] },
    { n: 9, id: 'peace', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'peace', cam: [[640, 338, 1.1], [640, 338, 1]] },
    { n: 10, id: 'now', kind: 'now', tone: 'quiet', s: 8.5, lines: 3, scene: 'now', cam: [[640, 338, 1], [600, 330, 1.08]] },
    { n: 11, id: 'hale', kind: 'card', tone: 'quiet', s: 6, lines: 2, scene: 'card', who: 'hale', cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 12, id: 'arjun', kind: 'card', tone: 'quiet', s: 6, lines: 2, scene: 'card', who: 'arjun', cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 13, id: 'pim', kind: 'card', tone: 'quiet', s: 7, lines: 3, scene: 'card', who: 'pim', cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 14, id: 'noor', kind: 'card', tone: 'quiet', s: 7, lines: 3, scene: 'card', who: 'noor', cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 15, id: 'longhaul', kind: 'title', tone: 'quiet', s: 7.5, lines: 2, scene: 'title', cam: [[700, 330, 1.22], [640, 338, 1]] }   // (it ends where the opening's own picture begins: the same cruiser, in the same place)
  ],
  owner: ['2060', '2099', '2129', '2139', '2149', '2195', '2200', '2219'],   // Troy's own: the years (and the order of things, the sides, the four cards, STENTON STANDS FOR US, the name LONG HAUL). Every line's wording is a DRAFT
  names: { inners: 'intro.map.inners', ceres: 'intro.map.ceres', republic: 'intro.map.republic', newrim: 'intro.map.newrim', united: 'intro.name.united' },   // the words on the war's map and on the peace's banner
  hull: 'scr.title.name',                      // her name on the hull in the last shot: the game's own name
  page: '#e8dfc6', ink: '#0d0d10',             // the comic's page (old paper) and its ink
  panel: { x: 28, y: 22, w: 1224, h: 632, lw: 7 },   // the one panel a beat is: nearly the whole frame, a bold black border; the gutter under it has the marks and the key hint
  cap: { h: 44, gap: 8, pad: 17, font: 'italic 700 23px "Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive', reel: { bg: '#ffe45c', fg: '#111111', line: '#111111' }, quiet: { bg: '#0b0b0e', fg: '#e8e6dc', line: '#77756c' }, cardX: 610, cardY: 236 },
  year: { x: 30, y: 24, font: '900 84px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', col: '#ffe45c', slam: 0.3 },
  head: { font: '800 18px system-ui,-apple-system,"Segoe UI",sans-serif', sp: 3 },
  name: { font: '900 96px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', big: '900 150px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif' },
  pips: { x: 34, y: 678, w: 22, h: 5, gap: 6 },
  hint: { key: 'intro.hint', font: '600 13px ui-monospace,Menlo,monospace' },
  sound: { addr: 'introsound', on: true, level: 1, fade: 0.35, send: 0.5 },   // the film's few notes: on; ?introsound=0 none. level: against the effects' volume; fade: s a beat's notes take to go when the beat changes
  bg: '#02040b'
};
INTROFILM.cards.forEach(c => { const k = 'intro.' + c.n + '.'; c.head = k + 'h'; c.year = c.kind === 'era' || c.kind === 'now' ? k + 'y' : null; c.lines = Array.from({ length: c.lines }, (_, j) => k + 'abc'[j]); });
INTROFILM.narr = INTROFILM.cards.flatMap(c => c.lines);   // THE NARRATOR'S LINES, in order: what is read aloud once a voice is chosen (text only until then)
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
const introFilmNew = () => ({ i: 0, t: 0, T: 0, phase: 'cards', o: 0, out: INTROFILM.out, how: null, over: false });
const introFilmCard = st => INTROFILM.cards[Math.max(0, Math.min(st.i, INTROFILM.cards.length - 1))];
function introFilmCam(st) { // where the camera is now: a slow, even push from the beat's first framing to its last, over the beat's whole time
  const L = introFilmCard(st), p = Math.max(0, Math.min(1, st.phase === 'cards' ? st.t / L.s : 1)), a = L.cam[0], b = L.cam[1];
  return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, z: a[2] + (b[2] - a[2]) * p };
}
function introFilmGo(st, d) { // the next beat (d 1) or the one before (d -1); after the last, the dip to dark
  const n = INTROFILM.cards.length;
  if (d < 0) { if (st.i > 0) { st.i--; st.t = 0; } return; }
  if (st.i < n - 1) { st.i++; st.t = 0; return; }
  st.phase = 'out'; st.o = 0;
}
function introFilmStep(st, dt) { // dt in SECONDS
  if (!st || st.over) return st;
  const d = Math.max(0, +dt || 0); st.T += d;
  if (st.phase === 'cards') { st.t += d; if (st.t >= introFilmCard(st).s) introFilmGo(st, 1); }
  else if (st.phase === 'out') { st.o += d; if (st.o >= st.out) { st.phase = 'back'; st.o = 0; } }
  else if (st.phase === 'back') { st.o += d; if (st.o >= INTROFILM.back) { st.over = true; if (!st.how) st.how = 'done'; } }
  return st;
}
function introFilmKey(st, code) { // true when the key was the film's (every key is, while it is up: nothing under it moves)
  if (!st || st.over) return false;
  if (st.T < INTROFILM.guard) return true;
  const F = INTROFILM, has = (a, c) => a.indexOf(c) >= 0;
  if (has(F.all, code)) { st.how = 'skip'; if (st.phase === 'cards') { st.phase = 'out'; st.o = 0; st.out = F.quick; } else if (st.phase === 'out') st.out = Math.min(st.out, F.quick); return true; } // Esc: the whole film, a quick dip
  if (has(F.next, code)) { if (st.phase === 'cards') introFilmGo(st, 1); else if (st.phase === 'out') { st.phase = 'back'; st.o = 0; } else { st.over = true; if (!st.how) st.how = 'done'; } return true; }
  if (has(F.prev, code) && st.phase === 'cards') introFilmGo(st, -1);
  return true;
}
// how dark the veil is (0 to 1) and what is under it: the film's picture, or the opening's own picture coming up
function introFilmVeil(st) {
  if (st.phase === 'cards') return { under: 'film', a: Math.max(0, 1 - st.T / INTROFILM.rise) };
  if (st.phase === 'out') return { under: 'film', a: Math.min(1, st.o / st.out) };
  return { under: 'stage', a: st.over ? 0 : Math.max(0, 1 - st.o / INTROFILM.back) };
}
const introFilmLineAt = (L, j) => INTROFILM.lead + (+j || 0) * (L.gap || INTROFILM.gap[L.tone] || 2);   // when line j of a beat comes up (s into the beat): one after another, at the narrator's pace
// how much of line j of the beat is up (0 to 1): up in its turn, all out together at the beat's end
function introFilmLineA(st, j) {
  if (st.phase !== 'cards') return 0;
  const F = INTROFILM, L = introFilmCard(st), up = Math.max(0, Math.min(1, (st.t - introFilmLineAt(L, j)) / F.wordIn)), down = Math.max(0, Math.min(1, (L.s - st.t) / F.wordOut));
  return up * down;
}
const introFilmFlash = st => (st.phase === 'cards' && st.i > 0 ? Math.max(0, 1 - st.t / INTROFILM.cut) : 0);   // the white of a cut, going (the first picture comes up from dark instead)
const introFilmSecs = () => INTROFILM.cards.reduce((a, c) => a + c.s, 0) + INTROFILM.out + INTROFILM.back; // left alone, start to the opening's own picture

// ---- the sound (the plan is pure: introFilmScore; the playing is introFilmSound) ----
// a beat's notes: { f: Hz, at: s into the beat, dur, vol, a: s of its rise, type } and drum hits { hit: true, at, dur, vol, f: its low-pass }. A slow build over the years (a drone on E, then its fifth, then
// its octave), the war louder and tense with a march of drum hits, a bright chord for Stenton, a warm one for the peace; then nearly nothing: one bell for "now", a single soft bell a card, a low swell for her name
function introFilmScore(id) {
  const pad = (f, vol, at, dur, a, type) => ({ f, vol, at: at || 0, dur, a: a == null ? 1.6 : a, type: type || 'sine' }), hit = (at, vol, f, dur) => ({ hit: true, at, vol, f: f || 140, dur: dur || 0.3 });
  const march = (n, every, vol, from) => Array.from({ length: n }, (_, i) => hit((from || 0.4) + i * every, vol * (i % 4 === 0 ? 1.3 : 0.8)));
  const bell = (f, at, vol) => [pad(f, vol, at, 4.5, 0.02), pad(f * 2, vol * 0.3, at, 2.5, 0.02)];
  switch (id) {
    case 'drones': return [pad(82.41, 0.03, 0, 9), pad(123.47, 0.016, 2, 7, 2.5)];
    case 'republic': return [pad(82.41, 0.032, 0, 9), pad(123.47, 0.022, 0, 9), pad(164.81, 0.016, 2.5, 6.5, 2.5, 'triangle')];
    case 'lost': return [pad(82.41, 0.03, 0, 7.5), pad(65.41, 0.026, 1.5, 6, 2.5), pad(155.56, 0.01, 3, 4.5, 2)];
    case 'slip': return [{ f: 220, f1: 1760, vol: 0.022, at: 0, dur: 1.4, a: 1.2, type: 'sine' }, hit(1.2, 0.07, 900, 0.9), pad(110, 0.034, 1.2, 7.8, 0.4), pad(164.81, 0.024, 1.2, 7.8, 0.6), pad(277.18, 0.016, 1.4, 7.6, 0.8, 'triangle'), pad(440, 0.008, 1.8, 6, 1.2)];
    case 'newrim': return [pad(82.41, 0.034, 0, 9), pad(98, 0.022, 0, 9, 2), pad(146.83, 0.016, 2.5, 6.5, 2.5, 'triangle')];
    case 'war': return [pad(41.2, 0.05, 0, 9.5, 1, 'triangle'), pad(82.41, 0.04, 0, 9.5, 1), pad(116.54, 0.022, 1, 8.5, 2, 'triangle')].concat(march(12, 0.75, 0.055));
    case 'ceres': return [pad(41.2, 0.055, 0, 9.5, 0.6, 'triangle'), pad(82.41, 0.045, 0, 9.5, 0.6), pad(123.47, 0.03, 0, 9.5, 1), pad(174.61, 0.02, 1, 8.5, 2, 'triangle')].concat(march(17, 0.5, 0.06), [hit(2.2, 0.08, 500, 0.7), hit(5.1, 0.08, 420, 0.8), hit(7.4, 0.09, 380, 0.9)]);
    case 'stenton': return [hit(0.1, 0.09, 300, 0.8), pad(82.41, 0.04, 0, 9, 0.3), pad(164.81, 0.035, 0.2, 8.8, 0.25, 'triangle'), pad(246.94, 0.03, 0.45, 8.5, 0.25, 'triangle'), pad(329.63, 0.026, 0.7, 8.3, 0.25, 'triangle'), pad(415.3, 0.02, 0.95, 8, 0.25, 'triangle'), pad(493.88, 0.014, 1.2, 7.8, 0.3)];
    case 'peace': return [pad(110, 0.034, 0, 9, 1.5), pad(164.81, 0.026, 0.4, 8.6, 2), pad(220, 0.02, 0.8, 8.2, 2), pad(277.18, 0.014, 1.2, 7.8, 2.5), pad(329.63, 0.01, 1.6, 7.4, 3)];
    case 'now': return [pad(82.41, 0.01, 0, 8.5, 3)].concat(bell(659.26, 0.9, 0.016));
    case 'hale': return bell(493.88, 0.3, 0.01);
    case 'arjun': return bell(440, 0.3, 0.01);
    case 'pim': return bell(392, 0.3, 0.01);
    case 'noor': return bell(329.63, 0.3, 0.01);
    case 'longhaul': return [pad(82.41, 0.03, 0, 7.5, 3), pad(123.47, 0.024, 0.5, 7, 3), pad(164.81, 0.02, 1, 6.5, 3, 'triangle'), pad(196, 0.014, 1.5, 6, 3), pad(246.94, 0.012, 2, 5.5, 3)];
    default: return [];
  }
}
const introFilmLoud = id => introFilmScore(id).reduce((a, n) => a + (n.hit ? 0 : n.vol), 0);   // how loud a beat's held notes are together (the test's measure of the build and the drop)
function introFilmSoundOn() {
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROFILM.sound.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address */ }
  return !!INTROFILM.sound.on;
}
function introFilmSoundEnd(st) { // the notes that are sounding go, softly
  const b = st && st.bus; if (!b) return; st.bus = null;
  try { const now = AC.currentTime; b.out.gain.cancelScheduledValues(now); b.out.gain.setTargetAtTime(0, now, INTROFILM.sound.fade / 3); } catch (e) { /* gone */ }
  setTimeout(() => { b.list.forEach(o => { try { o.stop(); } catch (e) { /* stopped */ } }); try { b.out.disconnect(); } catch (e) { /* gone */ } if (b.send) { try { b.send.disconnect(); } catch (e) { /* gone */ } } }, INTROFILM.sound.fade * 1000 + 200);
}
// every frame: when the beat has changed, the last beat's notes go and this beat's are set on the audio clock, on a small bus of their own into the game's master gain (so the volume and the mute apply)
function introFilmSound(st) {
  const tag = st.phase === 'cards' ? st.i : -1; if (st.snd === tag) return false; st.snd = tag;
  introFilmSoundEnd(st);
  if (tag < 0 || !introFilmSoundOn() || typeof audioReady !== 'function' || typeof G !== 'object' || !G || G.muted || G.volume <= 0 || (typeof FX === 'object' && FX.vol <= 0) || !audioReady()) return false;
  try {
    if (typeof resumeAudio === 'function') resumeAudio(); if (typeof syncMaster === 'function') syncMaster();
    const k = INTROFILM.sound.level * (typeof fxScale === 'function' ? fxScale() : 1), now = AC.currentTime + 0.03, out = AC.createGain(), list = []; out.gain.value = 1; out.connect(AUD.master);
    const bus = { out, list, send: typeof revSend === 'function' ? revSend(out, INTROFILM.sound.send) : null };
    introFilmScore(introFilmCard(st).id).forEach(n => {
      const g = AC.createGain(), t0 = now + n.at, t1 = t0 + n.dur; g.gain.setValueAtTime(0.0001, t0); g.connect(out);
      if (n.hit) { // a drum: a short thump of low noise
        const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = typeof noiseBuf === 'function' ? noiseBuf() : null; if (!s.buffer) return; f.type = 'lowpass'; f.frequency.value = n.f; s.connect(f); f.connect(g);
        g.gain.linearRampToValueAtTime(n.vol * k, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t1); s.start(t0); s.stop(t1 + 0.05); list.push(s);
      } else {
        const o = AC.createOscillator(); o.type = n.type; o.frequency.setValueAtTime(n.f, t0); if (n.f1) o.frequency.exponentialRampToValueAtTime(n.f1, t1); o.connect(g);
        g.gain.linearRampToValueAtTime(n.vol * k, t0 + Math.min(n.a, n.dur * 0.6)); g.gain.setValueAtTime(n.vol * k, Math.max(t0 + Math.min(n.a, n.dur * 0.6), t1 - Math.min(1.4, n.dur * 0.4))); g.gain.linearRampToValueAtTime(0.0001, t1); o.start(t0); o.stop(t1 + 0.05); list.push(o);
      }
    });
    st.bus = bus; return true;
  } catch (e) { return false; } // (audio is optional)
}

// ---- the pictures ----
// Drawn in code in the comic's look: flat colour, a black ink line, one hard shadow with halftone dots. Every scene paints the 1280 by 720 picture (and a margin round it, for the push-in) at t seconds into its beat.
const INTROART = { ink: '#0d0d10', scenes: {} };
INTROART.rnd = i => { const v = Math.sin(i * 91.733 + 13.17) * 43758.5453; return v - Math.floor(v); };
INTROART.c01 = v => Math.max(0, Math.min(1, v));
INTROART.bg = (ctx, top, bot) => { const g = ctx.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-500, -400, 2280, 1520); };
INTROART.stars = (ctx, n, seed, t, a) => { const R = INTROART.rnd; ctx.save(); ctx.fillStyle = '#f4f1e4'; for (let i = 0; i < n; i++) { const s = R(i + seed + 0.5); ctx.globalAlpha = (a == null ? 1 : a) * (0.35 + 0.65 * s) * (0.7 + 0.3 * Math.sin(t * (1 + s * 2) + i)); ctx.beginPath(); ctx.arc(-200 + R(i + seed) * 1680, -150 + R(i + seed + 7.3) * 1020, s > 0.92 ? 2.6 : 0.8 + s * 1.1, 0, 7); ctx.fill(); } ctx.restore(); };
// halftone: a field of dots in a box, in one path; f(u, v) (0 to 1 across and down the box) is each dot's size, 0 to 1 (left out: all full)
INTROART.dots = (ctx, x, y, w, h, step, col, f) => {
  ctx.fillStyle = col; ctx.beginPath(); let j = 0;
  for (let yy = y; yy < y + h; yy += step * 0.866, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) { const k = f ? f((xx - x) / w, (yy - y) / h) : 1; if (k > 0.05) { const r = step * 0.46 * Math.min(1, k); ctx.moveTo(xx + r, yy); ctx.arc(xx, yy, r, 0, 6.3); } }
  ctx.fill();
};
INTROART.disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (lw !== 0) { ctx.lineWidth = lw || 3; ctx.strokeStyle = INTROART.ink; ctx.stroke(); } };
// a world: a flat disc, its bands or marks, one hard shadow on the side away from the light (lx, ly: where the light comes from, -1 to 1) with dots in it, an ink line round it
INTROART.planet = (ctx, o) => {
  const I = INTROART, x = o.x, y = o.y, r = o.r, lx = o.lx == null ? -0.5 : o.lx, ly = o.ly == null ? -0.4 : o.ly;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = o.base; ctx.fill(); ctx.clip();
  if (o.bands) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); const n = o.bands.length, h = 2 * r / n; o.bands.forEach((c, i) => { const y0 = -r + i * h; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-r - 10, y0); for (let k = 0; k <= 8; k++) ctx.lineTo(-r + k * r / 4, y0 + Math.sin(k * 1.7 + i * 2.3) * h * 0.14); ctx.lineTo(r + 10, y0 + h + 2); ctx.lineTo(-r - 10, y0 + h + 2); ctx.closePath(); ctx.fill(); }); ctx.restore(); }
  if (o.marks) o.marks(ctx);
  const sx = x + lx * r * 0.44, sy = y + ly * r * 0.44, sr = r * 0.99, sh = () => { ctx.beginPath(); ctx.rect(x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8); ctx.moveTo(sx + sr, sy); ctx.arc(sx, sy, sr, 0, 6.3); };
  sh(); ctx.fillStyle = o.dark || 'rgba(8,10,26,0.5)'; ctx.fill('evenodd');
  sh(); ctx.clip('evenodd'); I.dots(ctx, x - r, y - r, 2 * r, 2 * r, o.step || Math.max(7, r / 13), 'rgba(6,8,20,0.45)');
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = o.lw || Math.max(3, r / 42); ctx.strokeStyle = I.ink; ctx.stroke();
};
// Saturn's rings: the half behind the world (front false) is drawn before it, the half in front after it
INTROART.rings = (ctx, x, y, r, tilt, front) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : 2 * Math.PI;
  [[2.2, 0.17, '#d8c9a0'], [1.72, 0.2, '#b39c6c'], [1.36, 0.08, '#e6dab6']].forEach(([k, w, col]) => { ctx.beginPath(); ctx.ellipse(0, 0, r * k, r * k * 0.2, 0, a0, a1); ctx.lineWidth = r * w + 5; ctx.strokeStyle = INTROART.ink; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, r * k, r * k * 0.2, 0, a0, a1); ctx.lineWidth = r * w; ctx.strokeStyle = col; ctx.stroke(); });
  ctx.restore();
};
// a comic's burst: a spiked star, inked, with a smaller one inside
INTROART.burst = (ctx, x, y, r, n, rot, fill, fill2) => {
  const star = (R, k) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? R * k : R * (0.86 + 0.14 * INTROART.rnd(i + n)); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); };
  star(r, 0.5); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(2, r / 14); ctx.strokeStyle = INTROART.ink; ctx.lineJoin = 'miter'; ctx.stroke();
  if (fill2) { star(r * 0.55, 0.5); ctx.fillStyle = fill2; ctx.fill(); }
};
// rays from a point: wedges, every other one filled
INTROART.rays = (ctx, x, y, len, n, rot, col, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a0 = rot + i * 2 * Math.PI / n, a1 = a0 + Math.PI / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a0) * len, y + Math.sin(a0) * len); ctx.lineTo(x + Math.cos(a1) * len, y + Math.sin(a1) * len); ctx.closePath(); ctx.fill(); } ctx.restore(); };
// a work drone: a squat body with one lamp, two rotor arms, a thruster under it; lit false: its lamp is out
INTROART.drone = (ctx, x, y, k, t, i, lit, load) => {
  const I = INTROART; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
  if (lit !== false) { const f = 0.7 + 0.3 * Math.sin(t * 17 + i * 3); ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.moveTo(-9, 15); ctx.lineTo(0, 15 + 26 * f); ctx.lineTo(9, 15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(-4, 15); ctx.lineTo(0, 15 + 13 * f); ctx.lineTo(4, 15); ctx.closePath(); ctx.fill(); }
  if (load) { ctx.strokeStyle = I.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-22, 40); ctx.moveTo(14, 12); ctx.lineTo(22, 40); ctx.stroke(); ctx.fillStyle = '#d9d2bd'; ctx.fillRect(-52, 38, 104, 9); ctx.lineWidth = 3; ctx.strokeRect(-52, 38, 104, 9); }
  ctx.strokeStyle = I.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(-42, -22); ctx.moveTo(22, -8); ctx.lineTo(42, -22); ctx.stroke();
  [-42, 42].forEach(rx => { ctx.fillStyle = 'rgba(220,235,245,0.55)'; ctx.beginPath(); ctx.ellipse(rx, -24, 20, 4.5, 0, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); });
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-27, -15, 54, 30, 8); else ctx.rect(-27, -15, 54, 30); ctx.fillStyle = '#4a5364'; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#f2b632'; ctx.fillRect(-25, 4, 50, 6); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-22, -12, 44, 5);
  I.disc(ctx, 10, -3, 7.5, lit === false ? '#20242c' : '#7fe9ff', 2.5); if (lit !== false) I.disc(ctx, 12, -5, 2.4, '#ffffff', 0);
  ctx.restore();
};
// a warship: a long wedge with a bridge and an engine block, heading right when dir is 1
INTROART.warship = (ctx, x, y, k, dir, col, dark, t, i) => {
  const I = INTROART; ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k); ctx.lineJoin = 'round';
  const f = 0.75 + 0.25 * Math.sin(t * 13 + i * 2); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(-88, -10); ctx.lineTo(-88 - 46 * f, 0); ctx.lineTo(-88, 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(30, -17); ctx.lineTo(-64, -24); ctx.lineTo(-90, -13); ctx.lineTo(-90, 13); ctx.lineTo(-64, 24); ctx.lineTo(30, 17); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = I.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(30, 17); ctx.lineTo(-64, 24); ctx.lineTo(-90, 13); ctx.lineTo(-90, 2); ctx.lineTo(40, 2); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(-40, -34, 34, 14); ctx.lineWidth = 2.5; ctx.strokeRect(-40, -34, 34, 14); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-34, -30, 6, 4); ctx.fillRect(-24, -30, 6, 4);
  ctx.strokeStyle = I.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke();
  ctx.restore();
};
// a bold arrow along a curve from p0 by p1 to p2, grown to the share p; w: its width
INTROART.arrow = (ctx, p0, p1, p2, p, w, col) => {
  p = INTROART.c01(p); if (p < 0.03) return; const N = 22, pts = [], at = u => [(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
  for (let i = 0; i <= N; i++) pts.push(at(p * i / N));
  const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; }, cut = N - 4, L = [], Rr = [];
  for (let i = 0; i <= cut; i++) { const n = nrm(i), ww = w * (0.45 + 0.55 * i / cut) / 2; L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); Rr.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
  const n = nrm(cut), c = pts[cut], tip = pts[N];
  ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.lineTo(c[0] + n[0] * w * 1.05, c[1] + n[1] * w * 1.05); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(c[0] - n[0] * w * 1.05, c[1] - n[1] * w * 1.05); for (let i = cut; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeStyle = INTROART.ink; ctx.stroke();
};
// a small boxed word on a picture (the map's names, the banner)
INTROART.label = (ctx, s, x, y, px, bg, fg) => {
  ctx.save(); ctx.font = '800 ' + px + 'px system-ui,-apple-system,"Segoe UI",sans-serif'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = '2px'; } catch (e) { /* older canvas */ } const w = ctx.measureText(s).width + px * 1.3, h = px * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - w / 2 + 4, y - h / 2 + 4, w, h); ctx.fillStyle = bg; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = INTROART.ink; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 1, y + 1); ctx.restore();
};
INTROART.word = k => String(typeof uiText === 'function' ? uiText(k) : k);
INTROART.earth = (ctx, x, y, r) => INTROART.planet(ctx, { x, y, r, base: '#2f7fd0', marks: c => { c.fillStyle = '#4fae5a'; [[-0.35, -0.3, 0.42, 0.3], [0.3, 0.1, 0.36, 0.44], [-0.2, 0.5, 0.3, 0.2]].forEach(([a, b, w, h]) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, w * r, h * r, 0.5, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,0.75)'; [[0.1, -0.55, 0.5, 0.08], [-0.4, 0.15, 0.4, 0.07], [0.3, 0.6, 0.36, 0.06]].forEach(([a, b, w, h]) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, w * r, h * r, -0.2, 0, 7); c.fill(); }); } });
INTROART.mars = (ctx, x, y, r) => INTROART.planet(ctx, { x, y, r, base: '#c8553a', marks: c => { c.fillStyle = '#a23f2b'; [[-0.2, 0.1, 0.4, 0.2], [0.35, -0.25, 0.25, 0.14]].forEach(([a, b, w, h]) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, w * r, h * r, 0.3, 0, 7); c.fill(); }); c.fillStyle = '#f3ead8'; c.beginPath(); c.ellipse(x, y - r * 0.92, r * 0.42, r * 0.16, 0, 0, 7); c.fill(); } });
INTROART.JUP = ['#c9a26a', '#e3c594', '#b5814f', '#ead7ae', '#c08a55', '#e0bd86', '#a8754a', '#d9b77f', '#b98a58'];
INTROART.jupiter = (ctx, x, y, r) => INTROART.planet(ctx, { x, y, r, base: '#d9b77f', bands: INTROART.JUP, tilt: -0.16, marks: c => { c.save(); c.translate(x + r * 0.3, y + r * 0.22); c.rotate(-0.16); c.beginPath(); c.ellipse(0, 0, r * 0.2, r * 0.1, 0, 0, 7); c.fillStyle = '#c2553a'; c.fill(); c.lineWidth = Math.max(1.5, r / 80); c.strokeStyle = '#7a2f1e'; c.stroke(); c.restore(); } });
INTROART.saturn = (ctx, x, y, r, tilt) => { const I = INTROART; I.rings(ctx, x, y, r, tilt, false); I.planet(ctx, { x, y, r, base: '#d9c79a', bands: ['#d9c79a', '#c9b584', '#e4d6ae', '#bfa878', '#d6c391', '#c4ad7c'], tilt }); I.rings(ctx, x, y, r, tilt, true); };
INTROART.moon = (ctx, x, y, r, base, lx, ly) => INTROART.planet(ctx, { x, y, r, base: base || '#b9b6ae', lx, ly, marks: c => { for (let i = 0; i < 11; i++) { const a = INTROART.rnd(i + r) * 6.3, d = Math.sqrt(INTROART.rnd(i + 3.3 + r)) * r * 0.8, q = r * (0.05 + 0.11 * INTROART.rnd(i + 9.1)); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, q, q * 0.8, 0, 0, 7); c.fillStyle = 'rgba(40,40,48,0.28)'; c.fill(); c.lineWidth = Math.max(1, r / 90); c.strokeStyle = 'rgba(20,20,26,0.5)'; c.stroke(); } } });

// 2060: the drones build a colony before anyone arrives
INTROART.scenes.drones = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#0a1030', '#24386e'); I.stars(ctx, 90, 11, t);
  I.rays(ctx, 1060, 120, 240, 16, t * 0.05, '#fff3b8', 0.16); I.disc(ctx, 1060, 120, 20, '#fff6d0', 3);
  // the ground of a moon, and the two domes: one half skinned, one still ribs
  const dome = (x, y, r, p) => { ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, Math.PI, Math.PI + Math.PI * I.c01(p)); ctx.closePath(); ctx.fillStyle = '#cfe3ea'; ctx.fill(); ctx.clip(); I.dots(ctx, x - r, y - r, 2 * r, r, 9, 'rgba(20,40,70,0.3)', (u, v) => u * 0.9); ctx.restore();
    ctx.strokeStyle = I.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.lineWidth = 3; [0.35, 0.7].forEach(k => { ctx.beginPath(); ctx.ellipse(x, y, r * k, r, 0, Math.PI, 2 * Math.PI); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r); ctx.stroke(); [0.5, 0.8].forEach(k => { const w = Math.sqrt(1 - k * k) * r; ctx.beginPath(); ctx.moveTo(x - w, y - r * k); ctx.lineTo(x + w, y - r * k); ctx.stroke(); }); };
  dome(900, 474, 118, 0.12 + t * 0.012);
  ctx.beginPath(); ctx.moveTo(-500, 500); ctx.quadraticCurveTo(640, 400, 1780, 500); ctx.lineTo(1780, 1200); ctx.lineTo(-500, 1200); ctx.closePath(); ctx.fillStyle = '#8f8878'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.stroke();
  ctx.save(); ctx.clip(); I.dots(ctx, -200, 440, 1700, 320, 11, 'rgba(20,18,14,0.3)', (u, v) => v * v * 1.3); [[180, 560, 70, 16], [520, 610, 110, 22], [1010, 580, 80, 16], [760, 520, 40, 9], [330, 500, 34, 7]].forEach(([x, y, w, h]) => { ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 7); ctx.fillStyle = '#6f695b'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }); ctx.restore();
  dome(430, 462, 160, 0.3 + t * 0.03);
  [[560, 432, 86, 40], [650, 446, 54, 26]].forEach(([x, y, w, h]) => { ctx.fillStyle = '#b9b3a2'; ctx.fillRect(x, y, w, h); ctx.lineWidth = 4; ctx.strokeStyle = I.ink; ctx.strokeRect(x, y, w, h); ctx.fillStyle = '#ffd35a'; for (let i = 0; i < Math.floor(w / 22); i++) ctx.fillRect(x + 9 + i * 22, y + 10, 10, 8); });
  ctx.strokeStyle = I.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(250, 470); ctx.lineTo(250, 300); ctx.lineTo(340, 300); ctx.moveTo(250, 330); ctx.lineTo(290, 300); ctx.stroke();
  // the weld's spark on the big dome, and the drones at work
  if (Math.sin(t * 9) > -0.2) I.burst(ctx, 508, 322, 22 + 6 * Math.sin(t * 23), 8, t * 2, '#fff3a0', '#ffffff');
  [[300, 236, 1.25, 1], [520, 286, 0.95, 0], [742, 300, 1.1, 1], [968, 250, 0.8, 0], [1120, 330, 1.0, 1], [650, 150, 0.6, 0], [150, 360, 0.7, 0]].forEach(([x, y, k, load], i) => I.drone(ctx, x + Math.sin(t * 0.4 + i * 2) * 16, y + Math.sin(t * 1.1 + i) * 8, k, t, i, true, !!load));
};
// 2099: the moons of Jupiter light up, one after another
INTROART.scenes.jupiter = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#0b0d26', '#2c1a3c'); I.stars(ctx, 100, 31, t);
  I.jupiter(ctx, 960, 380, 330);
  [[190, 210, 76, '#9d8f7f'], [470, 250, 48, '#d6d0be'], [310, 440, 64, '#d8c25a'], [590, 520, 56, '#77726d']].forEach(([x, y, r, col], k) => {
    const lit = I.c01((t - 0.8 - k * 1.3) / 2.4);
    if (lit > 0) { ctx.save(); ctx.globalAlpha = 0.28 * lit; ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, 7); ctx.fill(); ctx.restore(); }
    I.moon(ctx, x, y, r, col);
    for (let i = 0; i < 16; i++) { if (I.rnd(i + k * 20) > lit) continue; const a = I.rnd(i + k * 31 + 2) * 6.3, d = Math.sqrt(I.rnd(i + k * 17 + 5)) * r * 0.78, f = 0.75 + 0.25 * Math.sin(t * 5 + i * 2 + k); ctx.fillStyle = 'rgba(255,224,120,' + (0.3 * f) + ')'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 7, 0, 7); ctx.fill(); I.disc(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 2.8, '#fff3b8', 0); }
  });
  // the lanes between them, once they are lit
  const p = I.c01((t - 4.5) / 2.5); if (p > 0) { ctx.save(); ctx.globalAlpha = 0.8 * p; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 14; ctx.strokeStyle = '#7fe9ff'; ctx.lineWidth = 2.5; [[190, 210, 470, 250], [470, 250, 310, 440], [310, 440, 590, 520], [190, 210, 310, 440]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 40, c, d); ctx.stroke(); }); ctx.restore(); }
};
// 2129: the drones push on past Saturn, and their lamps go out
INTROART.scenes.lost = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#080b1c', '#0d1228'); I.stars(ctx, 80, 53, t, 0.8);
  I.saturn(ctx, 330, 320, 150, -0.3);
  const g = ctx.createLinearGradient(640, 0, 1400, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.96)'); ctx.fillStyle = g; ctx.fillRect(640, -400, 1200, 1520);
  for (let i = 0; i < 6; i++) { const u = i / 5, x = 600 + u * 520 + t * 12, y = 400 - u * 130 - t * 3, k = 0.62 - u * 0.34, gone = t - (3.6 - i * 0.0 + (5 - i) * 0.55), a = gone < 0 ? 1 : Math.max(0, 0.5 - gone * 0.35); if (a <= 0.01) continue; ctx.save(); ctx.globalAlpha = a; I.drone(ctx, x, y + Math.sin(t * 1.2 + i) * 4, k, t, i, gone < 0, false); ctx.restore(); }
};
// 2139: one drone comes home, and the flash of the slip-drive
INTROART.scenes.slip = (ctx, t) => {
  const I = INTROART, cx = 700, cy = 340, f = t < 1.2 ? Math.pow(t / 1.2, 3) : Math.max(0.42, 1 - (t - 1.2) / 7); I.bg(ctx, '#070a1c', '#101a3c'); I.stars(ctx, 90, 71, t);
  I.rays(ctx, cx, cy, 1200, 26, t * 0.06, '#7fe9ff', 0.5 * f); I.rays(ctx, cx, cy, 1200, 26, t * 0.06 + Math.PI / 52, '#fff6c8', 0.26 * f);
  // the speed lines of a comic, in toward the flash
  ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = I.rnd(i) * 6.3, r0 = 230 + I.rnd(i + 5) * 260 + ((t * 120 + i * 37) % 160), r1 = r0 + 60 + I.rnd(i + 9) * 150; ctx.globalAlpha = 0.5 * f * (0.4 + 0.6 * I.rnd(i + 2)); ctx.lineWidth = 1.5 + I.rnd(i + 4) * 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); } ctx.restore();
  if (t > 1.2) { const rr = (t - 1.2) * 210; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - (t - 1.2) / 3.2); ctx.lineWidth = 16; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#bff6ff'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); ctx.restore(); }
  I.burst(ctx, cx, cy, 120 + 150 * f + 8 * Math.sin(t * 11), 14, t * 0.3, '#fff6c8', '#ffffff');
  I.drone(ctx, cx, cy - 4 + Math.sin(t * 1.3) * 3, 1.5, t, 1, true, false);
  // the planets, minutes apart: one bolt through them all
  const P = [[820, 96, 17, 'earth'], [930, 132, 12, 'mars'], [1050, 92, 26, 'jupiter'], [1170, 136, 18, 'saturn']], p = I.c01((t - 4.6) / 2.2);
  if (p > 0) { ctx.save(); ctx.lineJoin = 'miter'; const n = Math.max(1, Math.floor(p * 3.999)), path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(P[i][0], P[i][1]); }; path(); ctx.lineWidth = 10; ctx.strokeStyle = I.ink; ctx.stroke(); path(); ctx.lineWidth = 5; ctx.strokeStyle = '#7fe9ff'; ctx.stroke(); ctx.restore(); }
  if (t > 4) { ctx.save(); ctx.globalAlpha = I.c01((t - 4) / 0.6); P.forEach(([x, y, r, w]) => { if (w === 'saturn') I.saturn(ctx, x, y, r * 0.7, -0.3); else I[w](ctx, x, y, r); }); ctx.restore(); }
};
// 2149: Saturn's moons are settled: Titan, a few poor lights
INTROART.scenes.saturn = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#06121f', '#14303f'); I.stars(ctx, 90, 97, t, 0.9);
  I.saturn(ctx, 420, 250, 190, -0.34);
  I.disc(ctx, 800, 150, 16, '#9aa3a8', 3); I.disc(ctx, 120, 470, 22, '#c9c2b0', 3);
  const x = 960, y = 640, r = 300; ctx.save(); ctx.globalAlpha = 0.35; I.disc(ctx, x, y, r + 16, '#e0a85a', 0); ctx.restore();
  I.planet(ctx, { x, y, r, base: '#c9853a', bands: ['#c9853a', '#d4944a', '#b97632', '#cf8c40', '#b06c2c', '#c58038'], tilt: 0.1, lx: -0.6, ly: -0.5 });
  // a shanty on the limb: low domes, masts, a few dim lamps
  for (let i = 0; i < 9; i++) { const a = -2.05 + i * 0.125, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r, h = 10 + I.rnd(i + 3) * 26; ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#3a2c22'; ctx.strokeStyle = I.ink; ctx.lineWidth = 2.5;
    if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); } else if (i % 3 === 1) { ctx.fillRect(-9, -h, 18, h); ctx.strokeRect(-9, -h, 18, h); } else { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h - 16); ctx.moveTo(-8, -h - 6); ctx.lineTo(8, -h - 6); ctx.stroke(); }
    if (i % 2 === 0) { const f = Math.sin(t * (2 + i) + i * 5) > -0.7 ? 1 : 0.2; ctx.fillStyle = 'rgba(255,200,110,' + (0.3 * f) + ')'; ctx.beginPath(); ctx.arc(0, -8, 9, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,226,160,' + f + ')'; ctx.fillRect(-2.5, -11, 5, 5); } ctx.restore(); }
  I.drone(ctx, 700 + t * 9, 400 - t * 4, 0.5, t, 2, true, true);
};
// 2195: the war, on a newsreel's map: the New Rim's arrows press inward, the Republic stands with Earth and Mars
INTROART.scenes.war = (ctx, t) => {
  const I = INTROART, W = I.word, N = INTROFILM.names, Y = 262; I.bg(ctx, '#0d2a34', '#123a44');
  ctx.save(); ctx.strokeStyle = 'rgba(190,240,235,0.1)'; ctx.lineWidth = 1.5; for (let x = -200; x < 1500; x += 80) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, 1000); ctx.stroke(); } for (let y = -280; y < 1000; y += 80) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(1700, y); ctx.stroke(); }
  ctx.setLineDash([7, 9]); ctx.strokeStyle = 'rgba(230,250,245,0.3)'; ctx.lineWidth = 2; [250, 400, 548, 800, 1090].forEach(x => { ctx.beginPath(); ctx.arc(-900, Y, x + 900, -0.5, 0.5); ctx.stroke(); }); ctx.restore();
  I.dots(ctx, 600, -40, 760, 760, 13, 'rgba(0,0,0,0.2)', (u, v) => u * 0.9);
  I.rays(ctx, 20, Y, 150, 14, t * 0.1, '#ffd35a', 0.5); I.disc(ctx, 20, Y, 58, '#ffd35a', 4);
  for (let i = 0; i < 46; i++) { const a = -0.42 + I.rnd(i) * 0.84, rr = 1448 + (I.rnd(i + 4) - 0.5) * 60; I.disc(ctx, -900 + Math.cos(a) * rr, Y + Math.sin(a) * rr, 2 + I.rnd(i + 8) * 3.5, '#8c8a86', 1.5); }
  I.earth(ctx, 250, Y, 28); I.disc(ctx, 290, Y - 26, 7, '#c9c6bc', 2); I.mars(ctx, 400, Y + 10, 19); I.disc(ctx, 548, Y - 6, 11, '#a5a29c', 3);
  I.jupiter(ctx, 800, Y - 6, 54); [[-78, -30], [-70, 34], [76, -40], [84, 26]].forEach(([a, b]) => I.disc(ctx, 800 + a, Y - 6 + b, 6, '#d6d0be', 2));
  I.saturn(ctx, 1090, Y + 8, 40, -0.3); [[-84, 44], [70, -52], [92, 40]].forEach(([a, b]) => I.disc(ctx, 1090 + a, Y + 8 + b, 5.5, '#c9853a', 2));
  // the arrows: red from the New Rim onto the Republic and on toward the belt; then blue out from Earth and Mars, and the Republic's name turns blue
  const red = '#d2402e', blue = '#3f8fe0', side = I.c01((t - 5.2) / 1.2);
  I.arrow(ctx, [1040, Y - 60], [960, Y - 150], [862, Y - 66], (t - 1.2) / 1.6, 34, red);
  I.arrow(ctx, [1046, Y + 74], [950, Y + 150], [850, Y + 64], (t - 1.8) / 1.6, 30, red);
  I.arrow(ctx, [742, Y - 30], [680, Y - 96], [596, Y - 34], (t - 3.2) / 1.5, 28, red);
  I.arrow(ctx, [290, Y - 52], [380, Y - 150], [506, Y - 50], (t - 5.4) / 1.6, 32, blue);
  I.arrow(ctx, [430, Y + 44], [560, Y + 140], [744, Y + 44], (t - 6) / 1.8, 30, blue);
  if (side > 0) { ctx.save(); ctx.globalAlpha = side; ctx.lineWidth = 7; ctx.strokeStyle = blue; ctx.setLineDash([14, 8]); ctx.lineDashOffset = -t * 20; ctx.beginPath(); ctx.arc(800, Y - 6, 104, 0, 7); ctx.stroke(); ctx.restore(); }
  I.label(ctx, W(N.inners), 322, Y + 84, 15, blue, '#ffffff'); I.label(ctx, W(N.ceres), 548, Y + 36, 12, '#e8dfc6', I.ink);
  I.label(ctx, W(N.republic), 800, Y + 132, 15, side > 0.5 ? blue : '#e8dfc6', side > 0.5 ? '#ffffff' : I.ink); I.label(ctx, W(N.newrim), 1090, Y + 108, 15, red, '#ffffff');
};
// 2200: two fleets meet at Ceres
INTROART.scenes.ceres = (ctx, t) => {
  const I = INTROART, A = typeof OPENART === 'object' ? OPENART : null; I.bg(ctx, '#170a20', '#4a1a22'); I.stars(ctx, 70, 131, t, 0.8);
  I.rays(ctx, 640, 300, 1100, 18, 0.2 + t * 0.02, '#ff8a4a', 0.1);
  I.moon(ctx, 640, 930, 470, '#85817d', -0.2, -0.9);
  const Lf = [[170, 150, 0.9], [300, 262, 1.25], [120, 356, 0.8], [40, 228, 0.6]], Rf = [[1120, 142, 0.85], [1000, 270, 1.2], [1170, 372, 0.9], [1260, 250, 0.6]];
  // the guns: beams across the gap, and the bursts where they land
  ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const on = Math.sin(t * (3.1 + i * 0.7) + i * 2.2) > 0.35; if (!on) continue; const a = Lf[i % 4], b = Rf[(i * 3 + 1) % 4], rev = i % 2, x0 = a[0] + t * 7 + 90 * a[2], x1 = b[0] - t * 7 - 90 * b[2]; ctx.lineWidth = 7; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.moveTo(x0, a[1]); ctx.lineTo(x1, b[1]); ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = rev ? '#ffb04a' : '#8ff0ff'; ctx.beginPath(); ctx.moveTo(x0, a[1]); ctx.lineTo(x1, b[1]); ctx.stroke(); } ctx.restore();
  Lf.forEach(([x, y, k], i) => I.warship(ctx, x + t * 7, y + Math.sin(t * 0.7 + i) * 4, k, 1, '#6f95c4', '#3d5f8e', t, i));
  Rf.forEach(([x, y, k], i) => I.warship(ctx, x - t * 7, y + Math.sin(t * 0.6 + i * 2) * 4, k, -1, '#b9573a', '#7c3524', t, i + 4));
  if (A) for (let i = 0; i < 10; i++) { const dir = i % 2 ? 1 : -1, sp = 90 + I.rnd(i) * 80, span = 1500, u = ((t * sp + I.rnd(i + 3) * span) % span); A.craft(ctx, dir > 0 ? -110 + u : 1390 - u, 110 + I.rnd(i + 6) * 330 + Math.sin(t * 2 + i) * 14, 1.5 + I.rnd(i + 2), dir, 0.95); }
  [[640, 210, 0], [560, 330, 1.3], [730, 300, 2.1], [610, 120, 3.2], [690, 400, 0.7], [500, 200, 2.6]].forEach(([x, y, o], i) => { const u = ((t + o) % 2.4) / 2.4; if (u > 0.62) return; const k = Math.sin(u / 0.62 * Math.PI); I.burst(ctx, x, y, 22 + 58 * k, 10, i + t * 0.4, i % 2 ? '#ff7a3a' : '#ffd35a', '#fff6c8'); });
};
// 2200: the poster. The game's own: Pim's poster on the lockers (src/openhook.js), large
INTROART.scenes.poster = (ctx, t) => {
  const I = INTROART, P = typeof OPENHOOK === 'object' && OPENHOOK.poster ? OPENHOOK.poster : { w: 94, h: 70 }, k = 470 / P.h, w = P.w * k, h = P.h * k; I.bg(ctx, '#27406a', '#16263f');
  I.rays(ctx, 850, 310, 1300, 20, t * 0.04, '#c2553a', 0.55); I.rays(ctx, 850, 310, 1300, 20, t * 0.04 + Math.PI / 20, '#ecdcae', 0.14);
  I.dots(ctx, -200, -100, 1700, 900, 15, 'rgba(0,0,0,0.22)', (u, v) => Math.abs(u - 0.55) * 1.6);
  [[330, 330, 50], [1220, 590, 40], [420, 120, 30]].forEach(([x, y, r], i) => I.burst(ctx, x, y, r * (0.9 + 0.1 * Math.sin(t * 3 + i)), 5, -Math.PI / 2, '#ecdcae'));
  ctx.save(); ctx.translate(850, 310); ctx.rotate(-0.035); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 16, w, h);
  ctx.translate(-w / 2, -h / 2); ctx.scale(k, k); if (typeof openHookPosterPaint === 'function') openHookPosterPaint(ctx, P.w, P.h); else { ctx.fillStyle = '#e4d2a2'; ctx.fillRect(0, 0, P.w, P.h); }
  ctx.lineWidth = 6 / k; ctx.strokeStyle = I.ink; ctx.strokeRect(0, 0, P.w, P.h); ctx.restore();
};
// 2200: peace. Earth, Mars and the Republic's Jupiter under one ring, and one fleet
INTROART.scenes.peace = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#0c1a3a', '#2a63a0'); I.stars(ctx, 70, 151, t, 0.7);
  I.rays(ctx, 640, 760, 1300, 22, -Math.PI / 2 + t * 0.02, '#ffe9a8', 0.14);
  const ring = (a0, a1) => { ctx.beginPath(); ctx.ellipse(650, 300, 520, 128, -0.03, a0, a1); ctx.lineWidth = 15; ctx.strokeStyle = I.ink; ctx.stroke(); ctx.beginPath(); ctx.ellipse(650, 300, 520, 128, -0.03, a0, a1); ctx.lineWidth = 8; ctx.strokeStyle = '#f2b632'; ctx.stroke(); };
  ring(Math.PI, 2 * Math.PI);
  I.earth(ctx, 290, 300, 112); I.mars(ctx, 650, 240, 66); I.jupiter(ctx, 1010, 310, 132);
  ring(0, Math.PI);
  [[0, 0], [-90, -34], [-90, 34], [-180, -68], [-180, 68], [-270, -102], [-270, 102]].forEach(([a, b], i) => I.warship(ctx, 800 + a + t * 10, 494 + b * 0.62 + Math.sin(t + i) * 2, 0.42, 1, '#e6edf2', '#9fb2c2', t, i));
  // the banner
  const s = I.word(INTROFILM.names.united), bx = 800, by = 78; ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.02); ctx.font = '900 40px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = '3px'; } catch (e) { /* older canvas */ } const w = ctx.measureText(s).width + 70;
  ctx.fillStyle = I.ink; [[-1, 1], [1, 1]].forEach(([d]) => { ctx.beginPath(); ctx.moveTo(d * (w / 2 - 6), -18); ctx.lineTo(d * (w / 2 + 44), -18); ctx.lineTo(d * (w / 2 + 26), 8); ctx.lineTo(d * (w / 2 + 44), 34); ctx.lineTo(d * (w / 2 - 6), 34); ctx.closePath(); ctx.fillStyle = '#b89a3a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = I.ink; ctx.stroke(); });
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 6, -30 + 6, w, 60); ctx.fillStyle = '#ecdcae'; ctx.fillRect(-w / 2, -30, w, 60); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.strokeRect(-w / 2, -30, w, 60); ctx.fillStyle = '#27406a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 1, 3); ctx.restore();
};
// the cruiser as the opening draws her (the stage's own layer), w wide with her nose at the right; a plain shape where that picture is not made yet
INTROART.cruiser = (ctx, x, y, w, t) => {
  const A = typeof OPENART === 'object' ? OPENART : null, S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null, SH = A && A.SHIP, img = S && S.L ? S.L.ship : null;
  if (SH && img) { const k = w / SH.w; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.drawImage(img, 0, 0, SH.w, SH.h); if (typeof A.shipBurn === 'function') A.shipBurn(ctx, t); ctx.restore(); return true; }
  const h = w * 0.2; ctx.save(); ctx.translate(x, y + w * 0.1); ctx.beginPath(); ctx.moveTo(0, h * 0.2); ctx.lineTo(w * 0.8, 0); ctx.lineTo(w, h * 0.5); ctx.lineTo(w * 0.8, h); ctx.lineTo(0, h * 0.8); ctx.closePath(); ctx.fillStyle = '#5b6672'; ctx.fill(); ctx.lineWidth = Math.max(1.5, w / 120); ctx.strokeStyle = INTROART.ink; ctx.stroke(); ctx.restore(); return false;
};
// 2219: nineteen years later. A cruiser alone off the Moon. Quiet: no rays, no bursts
INTROART.scenes.now = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#04060c', '#0b1422'); I.stars(ctx, 110, 173, t, 0.75);
  I.earth(ctx, 236, 190, 30);
  I.moon(ctx, 980, 520, 330, '#b4b1a9', -0.7, -0.45);
  I.cruiser(ctx, 300 + t * 4, 286 + Math.sin(t * 0.5) * 3, 300, t);
};
// one of the four aboard: the crew look's own portrait (src/crewlook.js) in a panel of its own, on a flat colour
INTROART.CARD = { hale: ['#27406a', '#16263f'], arjun: ['#1f6b66', '#103c3a'], pim: ['#c2702a', '#7c4212'], noor: ['#6a3f7c', '#3a2146'] };
INTROART.scenes.card = (ctx, t, L) => {
  const I = INTROART, C = I.CARD[L.who] || I.CARD.hale, CL = typeof CREWLOOK === 'object' ? CREWLOOK : null; I.bg(ctx, C[0], C[0]);
  ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(-500, 1200); ctx.lineTo(-500, 470); ctx.lineTo(1780, 250); ctx.lineTo(1780, 1200); ctx.closePath(); ctx.fill();
  I.dots(ctx, 380, -60, 1100, 820, 17, 'rgba(0,0,0,0.2)', (u, v) => u * 1.1); I.dots(ctx, -100, -60, 520, 400, 17, 'rgba(255,255,255,0.1)', (u, v) => (1 - u) * (1 - v));
  const k = 2.0, w = 220 * k, h = 270 * k, x = 110, y = 62; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.025); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(12, 14, w, h); ctx.fillStyle = '#efe6cf'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); I.rays(ctx, w / 2, h * 0.45, 700, 14, 0.2 + t * 0.03, C[0], 0.3);
  try { const st = CL && (typeof crewLookStyle === 'function' && crewLookStyle() || (CL.TOONS9 && CL.TOONS9[1])), p = CL && CL.BYID ? CL.BYID[L.who] : null; if (st && p) CL.portrait(ctx, st, p, 0, 0, k); } catch (e) { /* no face: the name and the lines stand alone */ }
  ctx.restore(); ctx.lineWidth = 7; ctx.strokeStyle = I.ink; ctx.strokeRect(0, 0, w, h); ctx.restore();
};
// the last shot: the opening's own picture (its sky, its stars, the limb under her, the cruiser where the opening has her), the Moon beyond her, and her name on her hull
INTROART.scenes.title = (ctx, t) => {
  const I = INTROART, S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null, A = typeof OPENART === 'object' ? OPENART : null, Ls = S && S.L ? S.L : {}, P = S ? S.SHIPAT : { x: 104, y: 146 }, OX = S ? S.OX : 320;
  I.bg(ctx, '#02040b', '#071626'); if (Ls.sky) ctx.drawImage(Ls.sky, -OX, 0, 1280 + 2 * OX, 720);
  if (Ls.st1) { for (let i = -1; i < 3; i++) for (let j = -1; j < 1; j++) { ctx.drawImage(Ls.st1, i * 1024, j * 1024, 1024, 1024); if (Ls.st2) ctx.drawImage(Ls.st2, i * 1024, j * 1024, 1024, 1024); } } else I.stars(ctx, 100, 191, t);
  I.moon(ctx, 1076, 132, 92, '#b4b1a9', -0.7, -0.3);
  if (Ls.planet) ctx.drawImage(Ls.planet, -580, 330, 1500, 520);
  I.cruiser(ctx, P.x, P.y, A && A.SHIP ? A.SHIP.w : 1160, 0);
  const H = INTROFILM.hullAt; ctx.save(); ctx.translate(P.x + H.x, P.y + H.y); ctx.rotate(H.rot); ctx.font = H.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = H.sp + 'px'; } catch (e) { /* older canvas */ } ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(I.word(INTROFILM.hull), 1.5, 1.5); ctx.fillStyle = H.col; ctx.fillText(I.word(INTROFILM.hull), 0, 0); ctx.restore();
};
INTROFILM.hullAt = { x: 420, y: 246, rot: 0, font: '800 20px system-ui,-apple-system,"Segoe UI",sans-serif', sp: 7, col: 'rgba(236,240,238,0.86)' };   // where her name is painted, on the cruiser's own picture (1160 by 420)

// a caption box at (x, y): the narrator's yellow box in the newsreel, a dark one in the quiet beats. a: how much of it is up
function introFilmCap(ctx, s, x, y, a, tone) {
  if (!(a > 0.002)) return; const F = INTROFILM, C = F.cap, T = C[tone] || C.reel;
  ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.font = C.font; const w = ctx.measureText(s).width + 2 * C.pad, dx = -(1 - Math.min(1, a)) * 22;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + dx + 5, y + 5, w, C.h); ctx.fillStyle = T.bg; ctx.fillRect(x + dx, y, w, C.h); ctx.lineWidth = 3; ctx.strokeStyle = T.line; ctx.strokeRect(x + dx, y, w, C.h);
  ctx.fillStyle = T.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + dx + C.pad, y + C.h / 2 + 1); ctx.restore();
}
// the whole frame: the page, the panel with the beat's picture under its push-in, the year slammed on, the captions, the marks and the hint. vx: how much wider than the 1280 frame the window shows on each side
function introFilmDraw(ctx, st, vx) {
  const F = INTROFILM, S = OPENSTAGE, A = OPENART, I = INTROART, word = I.word, L = introFilmCard(st), VL = -S.OX, VW = 1280 + 2 * S.OX, P = F.panel, on = st.phase === 'cards', t = on ? st.t : L.s, c = introFilmCam(st);
  S.tf(ctx, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = F.page; ctx.fillRect(VL, 0, VW, 720);
  // the panel: the picture, under the camera
  ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip(); ctx.fillStyle = '#05060c'; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.save(); ctx.translate(P.x + P.w / 2, P.y + P.h / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); ctx.lineJoin = 'round';
  try { const fn = I.scenes[L.scene]; if (fn) fn(ctx, t, L, st); } catch (e) { /* a picture that fails is a dark panel: the words go on */ }
  ctx.restore();
  // the print: dots in two corners of the newsreel's pictures, and the white of the cut
  if (L.tone === 'reel') { I.dots(ctx, P.x + P.w - 380, P.y, 380, 250, 12, 'rgba(0,0,0,0.3)', (u, v) => u * (1 - v) * 1.1); I.dots(ctx, P.x + P.w - 330, P.y + P.h - 220, 330, 220, 12, 'rgba(0,0,0,0.28)', (u, v) => u * v * 1.1); }
  const fl = introFilmFlash(st); if (fl > 0.002) { ctx.fillStyle = 'rgba(255,252,240,' + (0.92 * fl).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  ctx.restore();
  ctx.lineWidth = P.lw; ctx.strokeStyle = F.ink; ctx.lineJoin = 'miter'; ctx.strokeRect(P.x, P.y, P.w, P.h);
  if (on) {
    // the year, slammed on at the top left, and the heading under it
    if (L.year) { const Y = F.year, y = word(L.year), u = Math.min(1, t / Y.slam), k = 1 + 0.7 * (1 - u) * (1 - u), a = Math.min(1, t / 0.1) * Math.min(1, (L.s - t) / F.wordOut); ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = Y.font; const w = ctx.measureText(y).width + 46, h = 98, x0 = P.x + Y.x, y0 = P.y + Y.y;
      ctx.translate(x0 + w / 2, y0 + h / 2); ctx.rotate(-0.03); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-w / 2 + 7, -h / 2 + 7, w, h); ctx.fillStyle = F.ink; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = Y.col; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
      A.text(ctx, y, 0, 5, Y.font, Y.col, 2); ctx.restore();
      const hd = word(L.head).toUpperCase(), ha = Math.max(0, Math.min(1, (t - 0.25) / 0.3) * Math.min(1, (L.s - t) / F.wordOut)); if (ha > 0.002) { ctx.save(); ctx.globalAlpha = ha; ctx.font = F.head.font; try { if ('letterSpacing' in ctx) ctx.letterSpacing = F.head.sp + 'px'; } catch (e) { /* older canvas */ } const hw = ctx.measureText(hd).width + 30, hx = x0 + 4, hy = y0 + h + 12;
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(hx + 4, hy + 4, hw, 34); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(hx, hy, hw, 34); ctx.lineWidth = 3; ctx.strokeStyle = F.ink; ctx.strokeRect(hx, hy, hw, 34); ctx.fillStyle = F.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(hd, hx + 15, hy + 18); ctx.restore(); } }
    // a card's name, and the cruiser's
    if (L.kind === 'card' || L.kind === 'title') { const big = L.kind === 'title', s = word(L.head).toUpperCase(), a = Math.max(0, Math.min(1, (t - (big ? 1.2 : 0.15)) / (big ? 0.5 : 0.25)) * Math.min(1, (L.s - t) / F.wordOut)); if (a > 0.002) { const u = Math.min(1, a), k = 1 + 0.5 * (1 - u) * (1 - u); ctx.save(); ctx.globalAlpha = a; ctx.translate(big ? 640 : F.cap.cardX, big ? 548 : 150); ctx.scale(k, k); ctx.font = big ? F.name.big : F.name.font; ctx.textAlign = big ? 'center' : 'left'; ctx.textBaseline = 'middle'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = (big ? 10 : 3) + 'px'; } catch (e) { /* older canvas */ }
      ctx.lineJoin = 'round'; ctx.fillStyle = F.ink; ctx.fillText(s, 7, 8); ctx.lineWidth = big ? 16 : 11; ctx.strokeStyle = F.ink; ctx.strokeText(s, 0, 0); ctx.fillStyle = big ? '#ffe45c' : '#f3ecd8'; ctx.fillText(s, 0, 0); ctx.restore(); } }
    // the narrator's lines, each in its box, in its turn
    const n = L.lines.length, C = F.cap; L.lines.forEach((key, j) => { const a = introFilmLineA(st, j), x = L.kind === 'card' ? C.cardX : P.x + 30, y = L.kind === 'card' ? C.cardY + j * (C.h + C.gap + 4) : L.kind === 'title' ? P.y + 28 + j * (C.h + C.gap) : P.y + P.h - 26 - (n - j) * (C.h + C.gap) + C.gap; introFilmCap(ctx, word(key), x, y, a, L.tone); });
  }
  // the gutter: which beat of the fifteen, and the keys
  const left = VL + Math.max(0, S.OX - Math.max(0, Math.min(S.OX, +vx || 0))) + F.pips.x, right = 1280 + Math.max(0, Math.min(S.OX, +vx || 0)) - 34;
  F.cards.forEach((q, j) => { ctx.fillStyle = j === st.i && on ? '#c2402e' : 'rgba(13,13,16,' + (j < st.i || !on ? 0.8 : 0.22) + ')'; ctx.fillRect(left + j * (F.pips.w + F.pips.gap), F.pips.y, F.pips.w, F.pips.h); });
  ctx.save(); ctx.font = F.hint.font; ctx.fillStyle = 'rgba(13,13,16,0.72)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(word(F.hint.key), right, 720 - 30); ctx.restore();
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
  try { introFilmSound(st); } catch (e) { /* audio is optional */ }
  if (st.phase !== 'cards' && !st.marked) { st.marked = true; introFilmMark(); } // seen: it ran to its end, or Esc ended it
  if (st.over) { introFilmSoundEnd(st); O.film = null; return false; }
  const S = OPENSTAGE, m = O.m, v = introFilmVeil(st);
  try {
    if (v.under === 'stage') { if (!st.bare && S.st) { st.bare = true; S.st.ui = 0; } /* (the title's name and doors do not come back for a moment: the cruiser alone comes up out of the dark) */ if (typeof openingPaint === 'function') openingPaint(m, dt); introFilmVeilDraw(m.ctx, v.a); }
    else { S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0; S.build(1); introFilmDraw(m.ctx, st, S.vx); introFilmVeilDraw(m.ctx, v.a); }
    if (m.tex && typeof m.tex.refresh === 'function') m.tex.refresh();
  } catch (e) { introFilmSoundEnd(st); O.film = null; return false; } // (a picture that cannot be drawn: no film, the opening goes on)
  return true;
}
if (typeof window !== 'undefined') { window.INTROFILM = INTROFILM; window.INTROART = INTROART; }
