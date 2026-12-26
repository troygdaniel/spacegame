// ---------- THE INTRO FILM (Troy, 15 Dec 2026; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy watched the first film (eight title cards over the map) and said "its wrong": it went against his own backstory. He gave the true timeline and asked for an opening that feels EPIC:
// a WARTIME NEWSREEL that tells the official legend, proud and loud, from 2060 to 2200, then quiet for "nineteen years later"; pictures LIKE HIS COMIC (a full drawn scene in a comic panel: a bold
// black border, a yellow caption box for the narrator, halftone dots; a slow push-in on each); a card with a portrait for each of the four aboard; then the cruiser off the Moon and her name, LONG HAUL.
// A new story campaign starts with it, BEFORE the opening's shot (the airlock). Left alone it runs about two minutes (introFilmSecs()).
// THE WORDS are content (content/text/intro.md, keys intro.*): a year (.y), a heading (.h) and two or three lines (.a .b .c) a beat. The lines are THE NARRATOR'S (INTROFILM.narr): written to be read
//         aloud, and READ ALOUD by one narrator through a wartime radio once Troy has recorded them (src/introvoice.js; text only, at the written times, until then). The timeline, the sides and the four cards are Troy's; the wording is ORCH's DRAFT (docs/INTRO.md).
// WHAT IT MAY NOT SAY (tests/introfilm.mjs): anything but the OFFICIAL story of Ceres (Stenton won it); that Hale has anything to do with Stenton; an alien, a gate, the Free Guard; "the Up".
// THE PICTURES are drawn here, in code, on the opening's own canvas (INTROART.scenes): nothing is loaded. Reused from the game: Pim's poster (openHookPosterPaint, src/openhook.js), the crew's
//         portraits (CREWLOOK.portrait, src/crewlook.js, the same faces the comic used), and for the last shot the opening's own cruiser, sky and limb (the stage's layers), so the film ends on the
//         picture the opening begins with.
// THE MUSIC is recorded, two pieces with a credit (src/intromusic.js); the notes below are what plays without it.
// THE SOUND is a few soft synthesised notes a beat on the game's own audio (src/audio.js; no file): a slow build that swells at the war and drops to one bell for "now"; and sounds under the pictures made the
//         same way (a launch, the slip-drive's crack, guns, a crowd, a hum). The notes go under the narrator while he speaks. ?introsound=0: none of it, and no voice.
// THE PACE is the narrator's: a line with a recording holds until its clip has ended (introFilmPlan); with none, the written times. Left alone and unrecorded it runs introFilmSecs() seconds.
// THE END is one move: the last picture is the opening's own first frame, so the panel opens to the whole frame and the veil only dims (introFilmOpen, INTROFILM.dip). Esc is the quick dip to dark.
// THE NIGHT PASS (Troy, 17 Dec 2026, of "nineteen years later": "that crossover doesn't feel right.. too sudden perhaps?"; docs/night/2026-12-17-intro.md): INTROFILM.night, behind its own switch
//         CAMP.flags.intronight, ON. The address ?intronight=0 is the film exactly as it was before that night: every number below is read only while the switch is on.
// TROY'S CUT (26 Dec 2026): he rewrote the newsreel's lines to 2200 and took four out (1.c, 2.c, 5.c, 8.a), and asked for a faster, shorter film: INTROFILM.fast, behind its own switch
//         CAMP.flags.introfast, ON. The address ?introfast=0 is the film at the times it had (with his new words). A line he changed has no recording until he records it again: it is shown, not said.
// SWITCH  CAMP.flags.intro, ON. The address ?intro=0 turns it off: the start is then exactly as before (the map intro and the opening). ?intro=1 plays it again at the next Campaign door, seen or not.
// WHEN    only where the opening's shot plays (the title's Campaign door; not Esc on the title, not Single Mission), while the save has no mission won, and once: when it has ended or been skipped it is marked seen in
//         a key of its own beside the save (introfilm.seen). The mark is forgotten when a save with a mission won is met, so a campaign begun again after that sees the film again.
//         While the switch is on the film takes the place of the 15 s map intro (CAMP.flags.openmap).
// KEYS    Enter, NumpadEnter, Space or Right: the next beat at once (the last one: the dip to dark; in the dip: over at once). Left: the beat before. Esc: the whole film is over and the opening begins
//         (it does not skip the shot, which has its own Esc). Any of them cuts what the narrator is saying.
// This file is the rules (pure: introFilmNew, introFilmPlan, introFilmStep, introFilmKey, introFilmCam, introFilmVeil, introFilmOpen, introFilmLineA, introFilmScore), the pictures (INTROART, introFilmDraw) and the sound (introFilmSound);
// the scene (src/walkopening.js) asks it in three lines: introFilmStart in enter, introFilmKey in its keys, introFilmFrame in update. While the film is up the stage's clock does not run.
const INTROFILM = {
  addr: 'intro',
  store: 'introfilm.seen',                     // the key beside the save: '1' once the film has been seen (or skipped)
  rise: 0.8,                                   // s the first picture comes up from dark
  out: 0.9, back: 0.6, dip: 0.5,               // s the dip after the last beat, and the opening coming up out of it; dip: how dark the veil gets when the film ran to its end (Esc: all the way)
  quick: 0.25,                                 // s of the dip after Esc
  guard: 0.25,                                 // s at the start in which a key is not taken (the press that took the Campaign door)
  cut: 0.35,                                   // s of the white flash a new picture comes up out of (a beat with trans 'flash': the war's hard cuts)
  mix: 1.1,                                    // s of the dissolve every other picture comes up through (a beat's own mix: slower into the peace and into now)
  title: { key: 'intro.title', sub: 'intro.title.sub' },   // the newsreel's own title, over the first picture for the first beat's `opener` seconds (DRAFT words)
  voice: { gap: 0.45, tail: 1.2, min: 1.2 },   // with a recording: s of breath after a clip before the next line, s the beat stays after its last clip, and the least s between two lines
  lead: 0.7,                                   // s into a beat before its first line
  gap: { reel: 2.3, quiet: 1.5 },              // s between a beat's lines: the narrator's pace
  wordIn: 0.4, wordOut: 0.35,                  // s a caption takes to come up, and to go at the beat's end
  next: ['Enter', 'NumpadEnter', 'Space', 'ArrowRight'], prev: ['ArrowLeft'], all: ['Escape'],
  // the beats. n: its number in the content keys (intro.N.y .h .a .b .c); kind: era (a year, the newsreel), now, card (one of the four aboard), title; tone: reel (loud: yellow captions) or quiet (dark ones);
  // s: seconds it stays; lines: how many (its own .a .b .c), or the keys themselves without 'intro.' where Troy's cut of 26 Dec 2026 took a line out or moved one; scene: its picture (INTROART.scenes); cam: the slow push-in, from [x, y, zoom] to [x, y, zoom] on the 1280 by 720 picture
  cards: [
    { n: 1, id: 'drones', kind: 'era', tone: 'reel', s: 14, lines: ['1.a', '1.b', '2.a'], scene: 'earth', cam: [[470, 420, 1.34], [640, 338, 1]], opener: 3, at: [3.7, 6.2, 9.5],   // THE FIRST PICTURE IS EARTH (Troy, 15 Dec: "we need to start at earth.. sending out the ai drones"): the newsreel's title for 3 s, the year, two lines over the drones leaving in waves as the camera pulls back;
      then: { scene: 'drones', at: 8.9, line: 2, mix: 1.4, cam: [[660, 345, 1], [610, 330, 1.12]] } },                                                              // then the second picture, with the third line: the drones at work on a colony
    { n: 2, id: 'republic', kind: 'era', tone: 'reel', s: 9, lines: ['2.b'], scene: 'jupiter', cam: [[760, 360, 1.16], [640, 338, 1]] },   // (Troy's cut, 26 Dec 2026: beats 1 and 2 are one sentence, so its first half, intro.2.a, is said under 2060 over the drones at work, and 2099 has the Republic's line alone)
    { n: 3, id: 'lost', kind: 'era', tone: 'reel', s: 7.5, lines: 2, scene: 'lost', cam: [[600, 340, 1], [720, 330, 1.12]] },
    { n: 4, id: 'slip', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'slip', trans: 'flash', cam: [[700, 335, 1.14], [680, 338, 1]] },
    { n: 5, id: 'newrim', kind: 'era', tone: 'reel', s: 9, lines: 2, scene: 'saturn', cam: [[600, 330, 1], [690, 350, 1.1]] },
    { n: 6, id: 'war', kind: 'era', tone: 'reel', s: 9.5, lines: 3, scene: 'war', trans: 'flash', cam: [[640, 338, 1], [640, 320, 1.06]] },
    { n: 7, id: 'ceres', kind: 'era', tone: 'reel', s: 9.5, lines: 3, scene: 'ceres', trans: 'flash', cam: [[600, 330, 1], [680, 310, 1.16]] },
    { n: 8, id: 'stenton', kind: 'era', tone: 'reel', s: 9, lines: ['8.b', '8.c'], scene: 'poster', trans: 'flash', cam: [[640, 338, 1], [700, 326, 1.1]] },
    { n: 9, id: 'peace', kind: 'era', tone: 'reel', s: 9, lines: 3, scene: 'peace', mix: 1.8, cam: [[640, 338, 1.1], [640, 338, 1]] },
    { n: 10, id: 'now', kind: 'now', tone: 'quiet', s: 8.5, lines: 3, scene: 'now', mix: 2.2, cam: [[640, 338, 1], [620, 334, 1.05]] },
    { n: 11, id: 'hale', kind: 'card', tone: 'quiet', s: 6, lines: 2, scene: 'card', who: 'hale', mix: 0.7, cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 12, id: 'arjun', kind: 'card', tone: 'quiet', s: 6, lines: 2, scene: 'card', who: 'arjun', mix: 0.7, cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 13, id: 'pim', kind: 'card', tone: 'quiet', s: 7, lines: 3, scene: 'card', who: 'pim', mix: 0.7, cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 14, id: 'noor', kind: 'card', tone: 'quiet', s: 7, lines: 3, scene: 'card', who: 'noor', mix: 0.7, cam: [[640, 338, 1], [625, 334, 1.04]] },
    { n: 15, id: 'longhaul', kind: 'title', tone: 'quiet', s: 8.4, lines: 2, scene: 'title', mix: 1.6, cam: [[330, 344, 1.5], [640, 338, 1]] }   // (it ends where the opening's own picture begins: the same cruiser, in the same place)
  ],
  owner: ['2060', '2099', '2129', '2139', '2149', '2195', '2200', '2219'],   // Troy's own: the years (and the order of things, the sides, the four cards, STENTON STANDS FOR US, the name LONG HAUL). Every line's wording is a DRAFT
  names: { inners: 'intro.map.inners', ceres: 'intro.map.ceres', republic: 'intro.map.republic', newrim: 'intro.map.newrim', united: 'intro.name.united' },   // the words on the war's map and on the peace's banner
  hull: 'scr.title.name',                      // her name on the hull in the last shot: the game's own name
  page: '#e8dfc6', ink: '#0d0d10',             // the comic's page (old paper) and its ink
  panel: { x: 28, y: 22, w: 1224, h: 632, lw: 7 },   // the one panel a beat is: nearly the whole frame, a bold black border; the gutter under it has the marks and the key hint
  cap: { h: 44, gap: 8, pad: 17, font: 'italic 700 23px "Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive', reel: { bg: '#ffe45c', fg: '#111111', line: '#111111' }, quiet: { bg: '#0b0b0e', fg: '#e8e6dc', line: '#77756c' }, cardX: 610, cardY: 236 },
  year: { x: 30, y: 24, font: '900 96px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', col: '#ffe45c', slam: 0.3 },
  head: { font: '800 18px system-ui,-apple-system,"Segoe UI",sans-serif', sp: 3 },
  name: { font: '900 96px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', big: '900 150px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif' },
  pips: { x: 34, y: 678, w: 22, h: 5, gap: 6 },
  hint: { key: 'intro.hint', font: '600 13px ui-monospace,Menlo,monospace' },
  sound: { addr: 'introsound', on: true, level: 1, fade: 0.35, send: 0.5, duck: 0.42 },   // the film's few notes: on; ?introsound=0 none. level: against the effects' volume; fade: s a beat's notes take to go when the beat changes
  slam: 0.35, ignite: 1.1,                     // the last shot: s after its last line comes up that her name SLAMS on, and s into the beat that her engines light
  bg: '#02040b',
  // THE NIGHT PASS (17 Dec 2026): what changes while CAMP.flags.intronight is on (introNightOn; ?intronight=0: none of it). cards: a beat's own numbers in the place of the ones above, by its id
  //   s, at, cam, mix   in the place of the beat's own;   tail: s the beat stays after its last clip (in the place of voice.tail)
  //   fadeOut           s at the beat's end in which its whole panel goes to dark (the picture, the year, the captions)
  //   black             { hold, rise }: the beat begins in the dark, stays there `hold` s, and its picture comes up out of it over `rise` s (no dissolve from the picture before)
  //   yearAt, yearSoft  s into the beat that its year comes up, and the s it takes to fade up quietly (no slam)
  // THE CROSSING INTO NOW: the peace holds after its last word while the music comes up, goes to dark, the dark is held for a breath, 2219 comes up slowly out of it, and only then "Nineteen years later."
  night: { addr: 'intronight', flag: 'intronight', dark: '#02040b',
    cards: {
      stenton: { tail: 2.2 }, pim: { tail: 2 },   // (a moment after STENTON STANDS FOR US, and after "Stenton is his hero.": each was cut 1.2 s after its last word)
      peace: { s: 10.5, tail: 3.6, fadeOut: 1.7 },
      now: { s: 11.2, at: [3.4, 4.9, 6.4], mix: 0, black: { hold: 0.9, rise: 2.6 }, yearAt: 3.0, yearSoft: 0.9, cam: [[640, 338, 1], [556, 322, 1.22]] }   // cam: a slow push in on the cruiser (it was 1 to 1.05: a still)
    },
    now: { ship: 8, stars: 2.6, earth: 0.7 },
    duck: { hold: 2, more: 0.4 } },   // THE MUSIC STAYS UNDER HIM BETWEEN HIS LINES: when a clip ends and the beat's next line is due within `hold` s, the music does not come up for that gap (it pumped up and was pushed down again every line); it comes up after the beat's last line. more: s past the line's time before the hold lets go by itself (a line with no clip)   // THE QUIET PICTURE MOVES: px a second the cruiser crosses toward the Moon (it was 4), the stars drift behind her, and Earth, slower
  // THE QUICK CUT (Troy, 26 Dec 2026: "the goal is to speed up the intro. make sure its shorter as well"): the film's pace while CAMP.flags.introfast is on (introFastOn; ?introfast=0: the times above, as they were).
  // EVERY NUMBER OF IT IS HERE. A beat is no longer a written time: its lines follow one another (introFilmPlanFast) and it ends a short hold after its last
  //   read              a caption with no recording stays up for reading: `word` s a word (never under `min`) and `beat` more, before the next line or the hold
  //   gap, tail         with a recording: s after a clip before the next line, and s the beat stays after its last clip
  //   hold              s the beat stays after its last line has been read (no recording)
  //   lead              s into a beat before its first line: flash (a hard cut) or mix (a dissolve); mix: the longest a dissolve may be
  //   opener            s the newsreel's own title is over the first picture;   then: s the first beat's second picture comes up before its line
  //   cards             a beat's own, by its id: lead, hold (after its last line, said or read)
  //   night             the night pass's numbers these replace while both switches are on (the dark between the peace and 2219, and when the year comes up)
  fast: { addr: 'introfast', flag: 'introfast',
    read: { word: 0.3, beat: 0.2, min: 0.9 },
    gap: 0.12, tail: 0.4, hold: 0.3,
    lead: { flash: 0.2, mix: 0.35 }, mix: 0.5,
    opener: 2, then: 0.4,
    cards: {
      drones: { hold: 0.15 }, ceres: { hold: 0.2 },   // (each runs straight on into the next beat: one sentence over two pictures)
      stenton: { hold: 0.9 }, pim: { hold: 0.7 },    // (a moment after STENTON STANDS FOR US and after Pim's last line: the night pass had 2.2 s and 2 s)
      peace: { hold: 1.2 },                          // (the last word, then the dark)
      now: { lead: 1 },                              // ("Nineteen years later." waits for the picture)
      longhaul: { hold: 1.6 }                        // (her name stays)
    },
    night: { peace: { fadeOut: 0.8 }, now: { black: { hold: 0.15, rise: 0.95 }, yearAt: 0.45, yearSoft: 0.5 } } }
};
INTROFILM.cards.forEach(c => { const k = 'intro.' + c.n + '.'; c.head = k + 'h'; c.year = c.kind === 'era' || c.kind === 'now' ? k + 'y' : null; c.lines = typeof c.lines === 'number' ? Array.from({ length: c.lines }, (_, j) => k + 'abc'[j]) : c.lines.map(x => 'intro.' + x); });
Object.keys(INTROFILM.fast.night).forEach(id => { INTROFILM.fast.night[id] = Object.assign({}, INTROFILM.night.cards[id], INTROFILM.fast.night[id]); });   // (a beat's night numbers with the quick cut's in the place of its own)
INTROFILM.narr = INTROFILM.cards.flatMap(c => c.lines);   // THE NARRATOR'S LINES, in order: what is read aloud once a voice is chosen (text only until then)
// the address: true, false, or null when it says nothing
function introFilmAddr() {
  try { const m = typeof location !== 'undefined' && location && /[?&]intro=([^&#]*)/.exec(String(location.search || '')); if (m) return typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; } catch (e) { /* no address: the table's */ }
  return null;
}
// the night pass: its switch (the address wins: ?intronight=0 is the film as it was), and a beat's night numbers (null when it has none, or the switch is off)
function introNightOn() {
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROFILM.night.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(INTROFILM.night.flag);
}
// the quick cut: its switch (the address wins: ?introfast=0 is the film at the times it had), the seconds a caption with no recording stays up to be read, and how long the title is over the first picture
function introFastOn() {
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROFILM.fast.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(INTROFILM.fast.flag);
}
const introFilmRead = k => { const R = INTROFILM.fast.read, n = String(typeof uiText === 'function' ? uiText(k) : '').split(/\s+/).filter(w => /\w/.test(w)).length; return Math.max(R.min, n * R.word) + R.beat; };
const introFilmOpener = L => (L && L.opener ? (introFastOn() ? INTROFILM.fast.opener : L.opener) : 0);
const introNightOf = L => { const N = L && INTROFILM.night.cards[L.id] && introNightOn() ? INTROFILM.night.cards[L.id] : null; return N && INTROFILM.fast.night[L.id] && introFastOn() ? INTROFILM.fast.night[L.id] : N; };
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
// dur: key -> the seconds of that line's RECORDING (0: none). Left out, the narrator's own (src/introvoice.js: the voice pack's clips, when the sound is on); with no clip the film keeps its written times
const introFilmNew = dur => ({ i: 0, t: 0, T: 0, phase: 'cards', o: 0, out: INTROFILM.out, how: null, over: false, dur: typeof dur === 'function' ? dur : null });
const introFilmCard = st => { const L = INTROFILM.cards[Math.max(0, Math.min(st.i, INTROFILM.cards.length - 1))]; return typeof cardFlavourCard === 'function' ? cardFlavourCard(L) : L; };   // (the crew's cards with more flavour, src/cardflavour.js, CAMP.flags.cardflavour: three cards' captions; off, the beat itself)
// THE NARRATOR SETS THE PACE (pure). A beat's plan: when each line comes up and how long the beat stays. A line with a recording holds until its clip has ended and a breath more (INTROFILM.voice.gap) before the next
// comes up; the beat stays until its last clip has ended and voice.tail more. A beat with no clip is exactly its written times (at, s). then: when the beat's second picture comes up (it moves with its line)
function introFilmPlan(L, dur) {
  if (introFastOn()) return introFilmPlanFast(L, dur);
  const V = INTROFILM.voice, d = k => Math.max(0, +(typeof dur === 'function' ? dur(k) : 0) || 0), at = []; let end = 0, voiced = false;
  L.lines.forEach((k, j) => { const a = introFilmLineAt(L, j), t = j ? Math.max(a, at[j - 1] + V.min, end ? end + V.gap : 0) : a, len = d(k); at.push(t); end = len > 0 ? t + len : 0; if (len > 0) voiced = true; });
  const N = introNightOf(L), n = at.length - 1, s = Math.max(((N && N.s) || L.s) + (at[n] - introFilmLineAt(L, n)), end ? end + ((N && N.tail) || V.tail) : 0);
  return { at, s, then: L.then ? L.then.at + (at[L.then.line] - introFilmLineAt(L, L.then.line)) : null, voiced };
}
// THE QUICK CUT's plan (pure; INTROFILM.fast): the first line comes up after a short lead, each line after the one before has been said (its clip and a breath) or read (introFilmRead), and the beat ends a
// short hold after the last. A line whose words changed has no clip (the pack finds a clip by its words), so it is shown, for reading, and nothing waits for a recording that is not there
function introFilmPlanFast(L, dur) {
  const X = INTROFILM.fast, C = X.cards[L.id] || {}, d = k => Math.max(0, +(typeof dur === 'function' ? dur(k) : 0) || 0), at = []; let t = C.lead != null ? C.lead : introFilmOpener(L) + (L.trans === 'flash' ? X.lead.flash : X.lead.mix), voiced = false, said = false;
  L.lines.forEach(k => { const len = d(k); at.push(t); said = len > 0; if (said) voiced = true; t += said ? len + X.gap : introFilmRead(k); });
  const s = t - (said ? X.gap : 0) + (C.hold != null ? C.hold : said ? X.tail : X.hold);
  return { at, s, then: L.then ? at[L.then.line] - X.then : null, voiced };
}
function introFilmP(st) { // the plan of the beat the film is on (made when the beat comes up, so a clip that arrives during a beat never moves that beat's lines)
  if (st.pi !== st.i || !st.plan) { st.pi = st.i; st.plan = introFilmPlan(introFilmCard(st), st.dur || (typeof introVoiceDur === 'function' ? introVoiceDur : null)); }
  return st.plan;
}
const introFilmSecond = st => { const L = introFilmCard(st); return !!L.then && (st.phase !== 'cards' || st.t >= introFilmP(st).then); };   // is the beat's second picture up (only the first beat has one)
function introFilmCam(st) { // where the camera is now: a slow, even move from the picture's first framing to its last, over the picture's whole time
  const L = introFilmCard(st), Q = introFilmP(st), two = introFilmSecond(st), t0 = two ? Q.then : 0, t1 = L.then && !two ? Q.then : Q.s, p = Math.max(0, Math.min(1, st.phase === 'cards' ? (st.t - t0) / (t1 - t0) : 1)), N = introNightOf(L), C = two ? L.then.cam : (N && N.cam) || L.cam, a = C[0], b = C[1];
  return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, z: a[2] + (b[2] - a[2]) * p };
}
function introFilmGo(st, d) { // the next beat (d 1) or the one before (d -1); after the last, the dip to dark
  const n = INTROFILM.cards.length;
  st.duckHold = 0;   // (a hold of the music under the narrator is the beat's own)
  if (d < 0) { if (st.i > 0) { st.i--; st.t = 0; } return; }
  if (st.i < n - 1) { st.i++; st.t = 0; return; }
  st.phase = 'out'; st.o = 0;
}
function introFilmStep(st, dt) { // dt in SECONDS
  if (!st || st.over) return st;
  const d = Math.max(0, +dt || 0); st.T += d;
  if (st.phase === 'cards') { st.t += d; if (st.t >= introFilmP(st).s) introFilmGo(st, 1); }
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
// THE HAND-OFF IS ONE MOVE: when the film runs to its end (not Esc) its last picture is the opening's own first frame, so the panel opens to the whole frame (introFilmOpen) and the veil only DIMS (INTROFILM.dip)
// across the change, never black. Esc is the quick dip to dark it was
const introFilmDeep = st => (st.how === 'skip' ? 1 : INTROFILM.dip);
const introFilmOpen = st => (st.how === 'skip' ? 0 : st.phase === 'out' ? Math.max(0, Math.min(1, st.o / st.out)) : st.phase === 'back' ? 1 : 0);   // how far the panel has opened to the whole frame (0 to 1)
function introFilmVeil(st) {
  if (st.phase === 'cards') return { under: 'film', a: Math.max(0, 1 - st.T / INTROFILM.rise) };
  if (st.phase === 'out') return { under: 'film', a: introFilmDeep(st) * Math.min(1, st.o / st.out) };
  return { under: 'stage', a: st.over ? 0 : introFilmDeep(st) * Math.max(0, 1 - st.o / INTROFILM.back) };
}
const introFilmLineAt = (L, j) => { const N = introNightOf(L); return N && N.at ? N.at[+j || 0] : introFilmLineAt0(L, j); };
const introFilmLineAt0 = (L, j) => (L.at ? L.at[+j || 0] : INTROFILM.lead + (+j || 0) * (L.gap || INTROFILM.gap[L.tone] || 2));   // when line j of a beat comes up (s into the beat): one after another, at the narrator's pace
// how much of line j of the beat is up (0 to 1): up in its turn, all out together at the beat's end
function introFilmLineA(st, j) {
  if (st.phase !== 'cards') return 0;
  const F = INTROFILM, Q = introFilmP(st), up = Math.max(0, Math.min(1, (st.t - Q.at[j]) / F.wordIn)), down = Math.max(0, Math.min(1, (Q.s - st.t) / F.wordOut));
  return up * down;
}
const introFilmFlash = st => (st.phase === 'cards' && st.i > 0 && introFilmCard(st).trans === 'flash' ? Math.max(0, 1 - st.t / INTROFILM.cut) : 0);   // the white of a hard cut, going
const introFilmMixLen0 = st => { const L = introFilmCard(st), N = introNightOf(L); if (N && N.mix != null && !introFilmSecond(st)) return N.mix; return introFilmSecond(st) ? L.then.mix : L.trans === 'flash' ? 0 : L.mix || INTROFILM.mix; };
const introFilmMixLen = st => { const v = introFilmMixLen0(st); return introFastOn() ? Math.min(v, INTROFILM.fast.mix) : v; };   // (the quick cut: no dissolve is longer than fast.mix)   // s of the dissolve this picture comes up through (0: a hard cut)
function introFilmMix(st) { // how much of the picture before is still over this one (1 to 0)
  const L = introFilmCard(st), len = introFilmMixLen(st); if (st.phase !== 'cards' || !(len > 0)) return 0;
  const p = Math.max(0, Math.min(1, (st.t - (introFilmSecond(st) ? introFilmP(st).then : 0)) / len)); return 1 - p * p * (3 - 2 * p);
}
// THE DARK BETWEEN TWO ERAS (the night pass; pure): how dark the whole panel is, 0 to 1. A beat with fadeOut goes to dark over its last seconds; a beat with black begins there, holds, and comes up out of it
function introFilmDark(st) {
  if (!st || st.phase !== 'cards') return 0; const N = introNightOf(introFilmCard(st)); if (!N) return 0;
  const sm = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }; let d = 0;
  if (N.black) d = Math.max(d, st.t <= N.black.hold ? 1 : 1 - sm((st.t - N.black.hold) / N.black.rise));
  if (N.fadeOut) d = Math.max(d, sm((st.t - (introFilmP(st).s - N.fadeOut)) / N.fadeOut));
  return d;
}
const introFilmSecs = dur => INTROFILM.cards.reduce((a, c) => a + introFilmPlan(c, dur).s, 0) + INTROFILM.out + INTROFILM.back; // left alone, start to the opening's own picture (dur: the clips' seconds; none: the written times)

// ---- the sound (the plan is pure: introFilmScore; the playing is introFilmSound) ----
// a beat's notes: { f: Hz, at: s into the beat, dur, vol, a: s of its rise, type } and drum hits { hit: true, at, dur, vol, f: its low-pass }. A slow build over the years (a drone on E, then its fifth, then
// its octave), the war louder and tense with a march of drum hits, a bright chord for Stenton, a warm one for the peace; then nearly nothing: one bell for "now", a single soft bell a card, a low swell for her name
// plan: the beat's plan (introFilmPlan) when the narrator has stretched it: the notes that are held to the beat's end are held to its new end, a march goes on to it, and the last shot's slam lands with its line.
// UNDER THE PICTURES (the third pass): sounds made the same way, no file. { nz: true, f, f1, q, bp }: noise through a filter (low-pass, or band-pass with bp) that may slide from f to f1, wob [Hz, depth]: it swells and
// falls (a crowd); { fx: true }: a tone that is a sound, not music (a ping, a zap, a hum). The drones' launch rumbles, the slip-drive cracks, the war's engines and Ceres's guns, a crowd for Stenton, a ship's hum for now,
// and her engines lighting under her name
function introFilmScore(id, plan) {
  const C = INTROFILM.cards.find(c => c.id === id), S0 = C ? C.s : 0, S = plan && plan.s > S0 ? plan.s : S0, more = S - S0;
  const pad = (f, vol, at, dur, a, type) => ({ f, vol, at: at || 0, dur, a: a == null ? 1.6 : a, type: type || 'sine' }), hit = (at, vol, f, dur) => ({ hit: true, at, vol, f: f || 140, dur: dur || 0.3 });
  const march = (n, every, vol, from) => Array.from({ length: Math.floor((S - (from || 0.4) - 0.65) / every) + 1 }, (_, i) => hit((from || 0.4) + i * every, vol * (i % 4 === 0 ? 1.3 : 0.8)));
  const bell = (f, at, vol) => [pad(f, vol, at, 4.5, 0.02), pad(f * 2, vol * 0.3, at, 2.5, 0.02)];
  const nz = (f, vol, at, dur, a, o) => Object.assign({ nz: true, f, vol, at: at || 0, dur, a: a == null ? 1 : a }, o || {}), fx = (f, vol, at, dur, a, type, f1) => ({ fx: true, f, f1: f1 || 0, vol, at, dur, a: a == null ? 0.01 : a, type: type || 'sine' });
  const R = i => { const v = Math.sin(i * 91.733 + 13.17) * 43758.5453; return v - Math.floor(v); };
  let out;
  switch (id) {
    case 'drones': out = [pad(82.41, 0.026, 0, 14, 3), pad(164.81, 0.008, 0.2, 3.2, 1.2, 'triangle'), pad(123.47, 0.016, 3.5, 10.5, 3), pad(246.94, 0.006, 6, 6, 3),
      nz(70, 0.06, 2.6, 6.6, 2.6, { f1: 230 }), nz(500, 0.012, 4.1, 1.5, 0.9, { f1: 1900, bp: true, q: 1.2 }), nz(420, 0.012, 5.7, 1.6, 1, { f1: 1700, bp: true, q: 1.2 }), nz(460, 0.01, 7.2, 1.7, 1.1, { f1: 1800, bp: true, q: 1.2 })]; break;   // the launch: a rumble that climbs, and three waves going by
    case 'republic': out = [pad(82.41, 0.032, 0, 9), pad(123.47, 0.022, 0, 9), pad(164.81, 0.016, 2.5, 6.5, 2.5, 'triangle')].concat([0, 1, 2, 3].map(k => fx(1318.5 * Math.pow(1.122, k), 0.006, 1 + k * 1.3, 1.4, 0.01))); break;   // (a small light for each moon as it lights up)
    case 'lost': out = [pad(82.41, 0.03, 0, 7.5), pad(65.41, 0.026, 1.5, 6, 2.5), pad(155.56, 0.01, 3, 4.5, 2)].concat([0, 1, 2, 3, 4, 5].map(k => fx(1568, 0.012 * Math.pow(0.62, k), 0.8 + k * 0.8, 0.16, 0.005))); break;   // their signal: a ping, fainter each time, then none
    case 'slip': out = [{ f: 220, f1: 1760, vol: 0.022, at: 0, dur: 1.4, a: 1.2, type: 'sine' }, hit(1.2, 0.07, 900, 0.9), pad(110, 0.034, 1.2, 7.8, 0.4), pad(164.81, 0.024, 1.2, 7.8, 0.6), pad(277.18, 0.016, 1.4, 7.6, 0.8, 'triangle'), pad(440, 0.008, 1.8, 6, 1.2),
      nz(5200, 0.085, 1.2, 0.4, 0.003, { bp: true, q: 0.5 }), nz(2600, 0.04, 1.22, 2.6, 0.01, { f1: 160, bp: true, q: 0.8 }), hit(1.22, 0.09, 110, 1.6)]; break;   // THE CRACK: a snap of white, its roll going away, a thump under it
    case 'newrim': out = [pad(82.41, 0.034, 0, 9), pad(98, 0.022, 0, 9, 2), pad(146.83, 0.016, 2.5, 6.5, 2.5, 'triangle'), nz(520, 0.014, 0, 9, 3, { f1: 760, bp: true, q: 2.5, wob: [0.23, 0.6] })]; break;   // (a thin wind)
    case 'war': out = [pad(41.2, 0.05, 0, 9.5, 1, 'triangle'), pad(82.41, 0.04, 0, 9.5, 1), pad(116.54, 0.022, 1, 8.5, 2, 'triangle'), nz(60, 0.07, 0, 9.5, 2.5, { f1: 150 })].concat(march(12, 0.75, 0.055)); break;   // (the fleet's engines under the drums)
    case 'ceres': out = [pad(41.2, 0.055, 0, 9.5, 0.6, 'triangle'), pad(82.41, 0.045, 0, 9.5, 0.6), pad(123.47, 0.03, 0, 9.5, 1), pad(174.61, 0.02, 1, 8.5, 2, 'triangle'), nz(90, 0.07, 0, 9.5, 0.8)].concat(march(17, 0.5, 0.06), [hit(2.2, 0.08, 500, 0.7), hit(5.1, 0.08, 420, 0.8), hit(7.4, 0.09, 380, 0.9)],
      Array.from({ length: 14 }, (_, k) => fx(1300 + R(k + 3) * 900, 0.011, 0.5 + k * 0.62 + R(k) * 0.3, 0.2, 0.004, 'sawtooth', 220)), [2.2, 5.1, 7.4].map(t => nz(900, 0.06, t, 1.3, 0.005, { f1: 120 }))); break;   // the guns: quick falling zaps, and the roll after each big one
    case 'stenton': out = [hit(0.1, 0.09, 300, 0.8), pad(82.41, 0.04, 0, 9, 0.3), pad(164.81, 0.035, 0.2, 8.8, 0.25, 'triangle'), pad(246.94, 0.03, 0.45, 8.5, 0.25, 'triangle'), pad(329.63, 0.026, 0.7, 8.3, 0.25, 'triangle'), pad(415.3, 0.02, 0.95, 8, 0.25, 'triangle'), pad(493.88, 0.014, 1.2, 7.8, 0.3),
      nz(850, 0.05, 0.2, 8.8, 0.9, { bp: true, q: 0.6, wob: [0.31, 0.35] }), nz(1700, 0.026, 0.4, 8.6, 1.4, { bp: true, q: 0.9, wob: [0.47, 0.5] }), nz(2900, 0.012, 1, 8, 2, { bp: true, q: 1.2, wob: [0.7, 0.6] })]; break;   // A CROWD: three bands of noise that swell and fall, each in its own time
    case 'peace': out = [pad(110, 0.034, 0, 9, 1.5), pad(164.81, 0.026, 0.4, 8.6, 2), pad(220, 0.02, 0.8, 8.2, 2), pad(277.18, 0.014, 1.2, 7.8, 2.5), pad(329.63, 0.01, 1.6, 7.4, 3), nz(900, 0.012, 0, 9, 3, { bp: true, q: 0.7, wob: [0.2, 0.4] })]; break;   // (the crowd, far off now)
    case 'now': out = [pad(82.41, 0.01, 0, 8.5, 3), fx(55, 0.012, 0, 8.5, 2.5), fx(110.4, 0.004, 0, 8.5, 2.5), nz(240, 0.012, 0, 8.5, 2.5)].concat(bell(659.26, 0.9, 0.016)); break;   // the quiet: a ship's hum and its air
    case 'hale': out = bell(493.88, 0.3, 0.01); break;
    case 'arjun': out = bell(440, 0.3, 0.01); break;
    case 'pim': out = bell(392, 0.3, 0.01); break;
    case 'noor': out = bell(329.63, 0.3, 0.01); break;
    case 'longhaul': { const slam = plan && plan.at && plan.at.length ? plan.at[plan.at.length - 1] + INTROFILM.slam : 2.2 + INTROFILM.slam, lit = INTROFILM.ignite;
      out = [pad(82.41, 0.03, 0, 8.4, 3), pad(123.47, 0.024, 0.5, 7.9, 3), pad(164.81, 0.02, 1, 7.4, 3, 'triangle'), pad(196, 0.014, 1.5, 6.9, 3), pad(246.94, 0.012, 2, 6.4, 3),
        nz(60, 0.07, lit, 8.4 - lit, 1.1, { f1: 190 }), nz(700, 0.02, lit, 1.4, 0.05, { f1: 2400, bp: true, q: 0.9 }), hit(slam, 0.09, 240, 1.3), hit(slam, 0.07, 1400, 0.25), pad(329.63, 0.02, slam, Math.max(1, 8.4 - slam), 0.05, 'triangle')]; break; }   // her engines light; her name lands with a blow and a held note
    default: out = [];
  }
  if (more > 0) out.forEach(n => { if (!n.hit && n.dur > 1.5 && n.at + n.dur >= S0 - 0.75) n.dur += more; });   // (held to the beat's new end)
  return out;
}
const introFilmLoud = id => introFilmScore(id).reduce((a, n) => a + (n.hit || n.nz || n.fx ? 0 : n.vol), 0);   // how loud a beat's held NOTES are together (the test's measure of the build and the drop; the sounds under the pictures are not music)
function introFilmSoundOn() {
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROFILM.sound.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address */ }
  return !!INTROFILM.sound.on;
}
function introFilmSoundEnd(st) { // the notes that are sounding go, softly
  const b = st && st.bus; if (!b) return; st.bus = null;
  try { const now = AC.currentTime; b.out.gain.cancelScheduledValues(now); b.out.gain.setTargetAtTime(0, now, INTROFILM.sound.fade / 3); } catch (e) { /* gone */ }
  setTimeout(() => { b.list.forEach(o => { try { o.stop(); } catch (e) { /* stopped */ } }); try { b.out.disconnect(); } catch (e) { /* gone */ } if (b.send) { try { b.send.disconnect(); } catch (e) { /* gone */ } } }, INTROFILM.sound.fade * 1000 + 200);
}
// THE MUSIC GOES UNDER THE VOICE: while the narrator speaks (src/introvoice.js) the beat's notes are at sound.duck of themselves, and come back when he stops
const introFilmDucked = st => !!st && (!!st.ducked || st.duckHold > st.T);   // is the music under the narrator now: he is speaking, or (the night pass) his next line is nearly due
function introFilmDuck(st, on) {
  if (!st) return false; st.ducked = !!on; st.duckHold = 0;
  if (!on && st.phase === 'cards' && introNightOn()) { const D = INTROFILM.night.duck, next = introFilmP(st).at.find(a => a > st.t - 0.05); if (next != null && next - st.t < D.hold) { st.duckHold = st.T + (next - st.t) + D.more; return false; } }   // (held: the bus stays down too)
  const b = st.bus; if (!b) return false;
  try { const now = AC.currentTime; b.out.gain.cancelScheduledValues(now); b.out.gain.setTargetAtTime(on ? INTROFILM.sound.duck : 1, now, on ? 0.08 : 0.3); return true; } catch (e) { return false; }
}
// every frame: when the beat has changed, the last beat's notes go and this beat's are set on the audio clock, on a small bus of their own into the game's master gain (so the volume and the mute apply)
function introFilmSound(st) {
  const tag = st.phase === 'cards' ? st.i : -1; if (st.snd === tag) return false; st.snd = tag;
  introFilmSoundEnd(st);
  if (tag < 0 || !introFilmSoundOn() || typeof audioReady !== 'function' || typeof G !== 'object' || !G || G.muted || G.volume <= 0 || (typeof FX === 'object' && FX.vol <= 0) || !audioReady()) return false;
  try {
    if (typeof resumeAudio === 'function') resumeAudio(); if (typeof syncMaster === 'function') syncMaster();
    const k = INTROFILM.sound.level * (typeof fxScale === 'function' ? fxScale() : 1), now = AC.currentTime + 0.03, out = AC.createGain(), list = []; out.gain.value = st.ducked ? INTROFILM.sound.duck : 1; out.connect(AUD.master);
    const bus = { out, list, send: typeof revSend === 'function' ? revSend(out, INTROFILM.sound.send) : null };
    const track = typeof introMusicCovers === 'function' && introMusicCovers(introFilmCard(st)), id = introFilmCard(st).id;   // (the recorded music plays: only the pictures' own sounds are made here)
    introFilmScore(id, introFilmP(st)).filter(n => !track || introMusicKeeps(id, n)).forEach(n => {
      const g = AC.createGain(), t0 = now + n.at, t1 = t0 + n.dur; g.gain.setValueAtTime(0.0001, t0); g.connect(out);
      if (n.hit) { // a drum: a short thump of low noise
        const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = typeof noiseBuf === 'function' ? noiseBuf() : null; if (!s.buffer) return; f.type = 'lowpass'; f.frequency.value = n.f; s.connect(f); f.connect(g);
        g.gain.linearRampToValueAtTime(n.vol * k, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t1); s.start(t0); s.stop(t1 + 0.05); list.push(s);
      } else {
        const up = Math.min(n.a, n.dur * 0.6), hold = Math.max(t0 + up, t1 - Math.min(1.4, n.dur * 0.4)); let o;
        if (n.nz) { // a sound: noise through a filter that may slide, and may swell and fall
          o = AC.createBufferSource(); const f = AC.createBiquadFilter(); o.buffer = typeof noiseBuf === 'function' ? noiseBuf() : null; if (!o.buffer) return; o.loop = true; f.type = n.bp ? 'bandpass' : 'lowpass'; if (n.q) f.Q.value = n.q; f.frequency.setValueAtTime(n.f, t0); if (n.f1) f.frequency.exponentialRampToValueAtTime(n.f1, t1); o.connect(f);
          if (n.wob) { const w = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(); w.gain.value = 1 - n.wob[1] / 2; l.frequency.value = n.wob[0]; lg.gain.value = n.wob[1] / 2; l.connect(lg); lg.connect(w.gain); f.connect(w); w.connect(g); l.start(t0); l.stop(t1 + 0.05); list.push(l); } else f.connect(g);
        } else { o = AC.createOscillator(); o.type = n.type; o.frequency.setValueAtTime(n.f, t0); if (n.f1) o.frequency.exponentialRampToValueAtTime(n.f1, t1); o.connect(g); }
        g.gain.linearRampToValueAtTime(n.vol * k, t0 + up); g.gain.setValueAtTime(n.vol * k, hold); g.gain.linearRampToValueAtTime(0.0001, t1); o.start(t0); o.stop(t1 + 0.05); list.push(o);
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
INTROART.stars = (ctx, n, seed, t, a) => { const R = INTROART.rnd, c = INTROART.camNow, ox = c ? (c.x - 640) * 0.6 : 0, oy = c ? (c.y - 338) * 0.6 : 0; ctx.save(); ctx.translate(ox, oy); /* (far: they move less than the picture under the push-in) */ ctx.fillStyle = '#f4f1e4'; for (let i = 0; i < n; i++) { const s = R(i + seed + 0.5); ctx.globalAlpha = (a == null ? 1 : a) * (0.35 + 0.65 * s) * (0.7 + 0.3 * Math.sin(t * (1 + s * 2) + i)); ctx.beginPath(); ctx.arc(-200 + R(i + seed) * 1680, -150 + R(i + seed + 7.3) * 1020, s > 0.92 ? 2.6 : 0.8 + s * 1.1, 0, 7); ctx.fill(); } ctx.restore(); };
// halftone: a field of dots in a box, in one path; f(u, v) (0 to 1 across and down the box) is each dot's size, 0 to 1 (left out: all full)
INTROART.dots = (ctx, x, y, w, h, step, col, f) => {
  ctx.fillStyle = col; ctx.beginPath(); let j = 0;
  for (let yy = y; yy < y + h; yy += step * 0.866, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) { const k = f ? f((xx - x) / w, (yy - y) / h) : 1; if (k > 0.05) { const r = step * 0.46 * Math.min(1, k); ctx.moveTo(xx + r, yy); ctx.arc(xx, yy, r, 0, 6.3); } }
  ctx.fill();
};
INTROART.disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (lw !== 0) { ctx.lineWidth = lw || 3; ctx.strokeStyle = INTROART.ink; ctx.stroke(); } };
// a world: a disc, its bands or marks, one hard shadow on the side away from the light (lx, ly: where the light comes from, -1 to 1) with dots in it (or its night, o.night), an ink line round it; o.glow ('r,g,b'): its air, a thin light round it
INTROART.planet = (ctx, o) => {
  const I = INTROART, x = o.x, y = o.y, r = o.r, lx = o.lx == null ? -0.5 : o.lx, ly = o.ly == null ? -0.4 : o.ly;
  if (o.glow) { const g = ctx.createRadialGradient(x, y, r * 0.97, x, y, r * 1.13); g.addColorStop(0, 'rgba(' + o.glow + ',0.75)'); g.addColorStop(0.35, 'rgba(' + o.glow + ',0.3)'); g.addColorStop(1, 'rgba(' + o.glow + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.13, 0, 7); ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = o.base; ctx.fill(); ctx.clip();
  if (o.bands) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); const n = o.bands.length, h = 2 * r / n; o.bands.forEach((c, i) => { const y0 = -r + i * h; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-r - 10, y0); for (let k = 0; k <= 8; k++) ctx.lineTo(-r + k * r / 4, y0 + Math.sin(k * 1.7 + i * 2.3) * h * 0.14); ctx.lineTo(r + 10, y0 + h + 2); ctx.lineTo(-r - 10, y0 + h + 2); ctx.closePath(); ctx.fill(); }); ctx.restore(); }
  if (o.marks) o.marks(ctx);
  const sx = x + lx * r * 0.44, sy = y + ly * r * 0.44, sr = r * 0.99, sh = () => { ctx.beginPath(); ctx.rect(x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8); ctx.moveTo(sx + sr, sy); ctx.arc(sx, sy, sr, 0, 6.3); };
  sh(); ctx.fillStyle = o.dark || 'rgba(8,10,26,0.5)'; ctx.fill('evenodd');
  sh(); ctx.clip('evenodd'); if (o.night) o.night(ctx); else I.dots(ctx, x - r, y - r, 2 * r, 2 * r, o.step || Math.max(7, r / 13), 'rgba(6,8,20,0.45)');
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = o.lw || Math.max(3, r / 42); ctx.strokeStyle = I.ink; ctx.stroke();
  if (o.glow) { const a = Math.atan2(ly, lx); ctx.beginPath(); ctx.arc(x, y, r - (o.lw || 3) * 0.5, a - 1.25, a + 1.25); ctx.lineWidth = Math.max(1.5, r * 0.012); ctx.strokeStyle = 'rgba(' + o.glow + ',0.9)'; ctx.stroke(); }
};
// A WORLD IS PAINTED ONCE: its picture is kept (twice the size, for the push-in) and drawn as an image every frame after; where there is no canvas to keep it on (a node test) it is painted in place
INTROART.cache = {};
INTROART.sprite = (key, w, h, paint) => { const I = INTROART; if (key in I.cache) return I.cache[key]; let c = null; try { if (typeof HTMLCanvasElement !== 'undefined' && typeof document !== 'undefined') { const k = Math.max(w, h) > 700 ? 1.5 : 2; c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; paint(x); } } catch (e) { c = null; } I.cache[key] = c; return c; };
INTROART.world = (ctx, key, x, y, r, pad, paint) => { const m = r * pad, c = INTROART.sprite(key + ':' + r, 2 * m, 2 * m, q => { q.translate(m, m); paint(q); }); if (c) ctx.drawImage(c, x - m, y - m, 2 * m, 2 * m); else { ctx.save(); ctx.translate(x, y); paint(ctx); ctx.restore(); } };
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
// THE DRONE, the same machine wherever it is seen: a faceted body lit from above, one glowing eye, two solar vanes, two working arms, an aerial, a thruster with a thin trail. lit false: dark, drifting.
// scar: the one that came home (2139): burnt, scratched, a vane torn, its eye gone amber. The thruster is under it: turn the canvas to fly it another way
INTROART.drone = (ctx, x, y, k, t, i, lit, load, scar, fold) => {   // fold: under power (leaving Earth): the vanes swept back and shorter, so it reads as a craft and not a satellite
  const I = INTROART, on = lit !== false, eye = scar ? '#ffc46a' : '#7fe9ff'; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + i * 1.7) * 0.07 + (scar ? -0.1 : 0)); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = I.ink;
  if (on) { const f = 0.7 + 0.3 * Math.sin(t * 17 + i * 3), g = ctx.createLinearGradient(0, 22, 0, 160); g.addColorStop(0, 'rgba(255,224,150,0.65)'); g.addColorStop(1, 'rgba(255,224,150,0)'); ctx.fillStyle = g; ctx.fillRect(-1.6, 22, 3.2, 138);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-8, 23); ctx.lineTo(0, 23 + 30 * f); ctx.lineTo(8, 23); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(-4, 23); ctx.lineTo(0, 23 + 15 * f); ctx.lineTo(4, 23); ctx.closePath(); ctx.fill(); }
  [-1, 1].forEach(d => { const torn = !!scar && d < 0, w = torn ? 24 : 46; ctx.save(); ctx.scale(d, 1); if (torn) ctx.rotate(0.3); if (fold) { ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.moveTo(22, -12); ctx.lineTo(50, 6); ctx.lineTo(56, 30); ctx.lineTo(40, 22); ctx.lineTo(21, 8); ctx.closePath(); ctx.fillStyle = '#5f6b7c'; ctx.fill(); ctx.lineWidth = 2.8; ctx.stroke(); ctx.beginPath(); ctx.moveTo(23, -9); ctx.lineTo(48, 7); ctx.lineTo(51, 16); ctx.lineTo(24, -2); ctx.closePath(); ctx.fillStyle = '#aab6c6'; ctx.fill(); ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(46, 14); ctx.lineTo(54, 26); ctx.lineTo(49, 24); ctx.lineTo(42, 16); ctx.closePath(); ctx.fill(); ctx.restore(); return; }   // (a swept fin: metal, lit on its leading edge, a yellow tip)
    ctx.strokeStyle = I.ink; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(35, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -16); ctx.lineTo(34 + w, -20); if (torn) { ctx.lineTo(34 + w - 8, -9); ctx.lineTo(34 + w + 3, -3); ctx.lineTo(34 + w - 6, 5); } ctx.lineTo(34 + w, 12); ctx.lineTo(34, 8); ctx.closePath(); ctx.fillStyle = scar ? '#22395f' : '#27508f'; ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = 'rgba(150,205,255,0.5)'; ctx.beginPath(); ctx.moveTo(35.5, -14.5); ctx.lineTo(33 + w, -18.3); ctx.lineTo(33 + w, -10); ctx.lineTo(35.5, -8); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(8,16,36,0.75)'; for (let q = 1; q * 11.5 < w - 3; q++) { ctx.beginPath(); ctx.moveTo(34 + q * 11.5, -16 - q); ctx.lineTo(34 + q * 11.5, 8 + q); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(34, -4); ctx.lineTo(34 + w - (torn ? 8 : 0), -4); ctx.stroke(); ctx.restore(); });
  ctx.strokeStyle = I.ink; [-1, 1].forEach(d => { const sw = Math.sin(t * 1.4 + i + d) * 3, ex = d * (20 + sw); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(d * 14, 15); ctx.lineTo(d * 25, 27); ctx.lineTo(ex, 39); ctx.stroke(); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ex - 4.5, 45); ctx.lineTo(ex, 39); ctx.lineTo(ex + 4.5, 45); ctx.stroke(); });
  if (load) { ctx.fillStyle = '#d9d2bd'; ctx.fillRect(-52, 43, 104, 8); ctx.lineWidth = 2.6; ctx.strokeRect(-52, 43, 104, 8); }
  const hull = () => { ctx.beginPath(); ctx.moveTo(-25, -5); ctx.lineTo(-13, -20); ctx.lineTo(14, -20); ctx.lineTo(26, -5); ctx.lineTo(19, 17); ctx.lineTo(-18, 17); ctx.closePath(); };
  hull(); ctx.fillStyle = scar ? '#70757f' : '#8a96a8'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-25, -5); ctx.lineTo(-13, -20); ctx.lineTo(14, -20); ctx.lineTo(26, -5); ctx.closePath(); ctx.fillStyle = scar ? '#a1a6ae' : '#c8d2de'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(5, -5); ctx.lineTo(26, -5); ctx.lineTo(19, 17); ctx.lineTo(1, 17); ctx.closePath(); ctx.fillStyle = 'rgba(18,24,44,0.36)'; ctx.fill();
  ctx.fillStyle = '#f2b632'; ctx.fillRect(-17, 10.5, 35, 3.6); ctx.fillStyle = '#3a4150'; ctx.fillRect(-6, 17, 12, 6.5); ctx.lineWidth = 2; ctx.strokeRect(-6, 17, 12, 6.5);
  hull(); ctx.lineWidth = 3.2; ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-25, -5); ctx.lineTo(26, -5); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, -20); ctx.lineTo(13, -33); ctx.stroke(); I.disc(ctx, 13, -34, 2.3, on ? '#ff6a5a' : '#30343c', 0);
  if (scar) { ctx.strokeStyle = 'rgba(238,238,228,0.8)'; ctx.lineWidth = 1.3; [[-20, -2, -8, 9], [-10, -16, 3, -9], [9, 1, 18, 12], [-2, 9, 7, 13]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }); ctx.fillStyle = 'rgba(14,11,9,0.55)'; [[-16, 8, 6, 4.5], [16, -12, 6, 4], [8, 13, 7, 3]].forEach(([a, b, w, h]) => { ctx.beginPath(); ctx.ellipse(a, b, w, h, 0.4, 0, 7); ctx.fill(); }); ctx.strokeStyle = I.ink; }
  if (on) { ctx.fillStyle = scar ? 'rgba(255,196,106,0.32)' : 'rgba(127,233,255,0.32)'; ctx.beginPath(); ctx.arc(-3, 3, 13.5, 0, 7); ctx.fill(); }
  I.disc(ctx, -3, 3, 8.2, '#1a2030', 2.2); I.disc(ctx, -3, 3, 5.2, on ? eye : '#2a2f3a', 0); if (on) I.disc(ctx, -1.2, 1.2, 1.8, '#ffffff', 0);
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
// EARTH: oceans lit from the upper left, the Americas in the light and Europe and Africa going into the night, ice at both ends, cloud in bands and two storms, a thin blue air; on its night side the lights of its cities
INTROART.land = (q, r, pts, col) => { const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2 * r, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2 * r]; q.beginPath(); const s = m(0); q.moveTo(s[0], s[1]); for (let i = 1; i <= n; i++) { const e = m(i); q.quadraticCurveTo(pts[i % n][0] * r, pts[i % n][1] * r, e[0], e[1]); } q.closePath(); q.fillStyle = col; q.fill(); };
INTROART.LANDS = [
  ['#4a9e52', [[-0.66, -0.56], [-0.5, -0.7], [-0.3, -0.76], [-0.1, -0.72], [0.02, -0.62], [0.06, -0.5], [-0.04, -0.46], [-0.02, -0.36], [-0.12, -0.3], [-0.14, -0.2], [-0.11, -0.1], [-0.17, -0.17], [-0.26, -0.18], [-0.33, -0.12], [-0.31, -0.02], [-0.22, 0.03], [-0.17, 0.1], [-0.25, 0.07], [-0.36, -0.04], [-0.44, -0.18], [-0.5, -0.32], [-0.6, -0.42], [-0.72, -0.46]]],   // North America, down to the isthmus
  ['#4fa858', [[-0.18, 0.1], [-0.06, 0.08], [0.06, 0.16], [0.16, 0.26], [0.14, 0.38], [0.06, 0.48], [0.02, 0.62], [-0.04, 0.76], [-0.1, 0.84], [-0.13, 0.7], [-0.16, 0.52], [-0.22, 0.36], [-0.24, 0.2]]],   // South America
  ['#c7b06a', [[-0.44, -0.3], [-0.34, -0.36], [-0.26, -0.28], [-0.3, -0.18], [-0.4, -0.2]]],   // (the dry west)
  ['#2f7a45', [[-0.14, 0.16], [0, 0.18], [0.08, 0.28], [0.02, 0.4], [-0.1, 0.38], [-0.16, 0.28]]],   // (the forest)
  ['#eef5f6', [[0.1, -0.86], [0.26, -0.84], [0.3, -0.7], [0.2, -0.6], [0.1, -0.7]]],   // Greenland
  ['#6fae5a', [[0.46, -0.52], [0.56, -0.64], [0.7, -0.66], [0.82, -0.52], [0.74, -0.42], [0.62, -0.4], [0.54, -0.34], [0.46, -0.4]]],   // Europe
  ['#c9b46a', [[0.48, -0.28], [0.62, -0.32], [0.78, -0.28], [0.9, -0.12], [0.88, 0.06], [0.8, 0.22], [0.76, 0.42], [0.68, 0.5], [0.62, 0.34], [0.6, 0.14], [0.5, 0.04], [0.44, -0.12]]],   // Africa
  ['#58a45a', [[0.6, 0.02], [0.74, 0.02], [0.8, 0.18], [0.72, 0.36], [0.64, 0.24]]]   // (its green middle)
];
INTROART.earthPaint = (c, r) => { const I = INTROART, R = I.rnd;
  I.planet(c, { x: 0, y: 0, r, base: '#1f6fd0', lx: -0.8, ly: -0.3, dark: 'rgba(3,6,22,0.88)', glow: '111,210,255', lw: Math.max(2, r / 90),
    marks: q => { const g = q.createRadialGradient(-r * 0.4, -r * 0.35, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#5ab8f4'); g.addColorStop(0.6, '#1f6fd0'); g.addColorStop(1, '#123f95'); q.fillStyle = g; q.fillRect(-r, -r, 2 * r, 2 * r);
      q.save(); q.globalAlpha = 0.35; I.LANDS.slice(0, 2).concat([I.LANDS[5], I.LANDS[6]]).forEach(([col, pts]) => { q.save(); q.translate(r * 0.012, r * 0.016); I.land(q, r * 1.03, pts, '#8fd8f6'); q.restore(); }); q.restore();   // (the shallows round the coasts)
      I.LANDS.forEach(([col, pts]) => I.land(q, r, pts, col));
      [[0.02, -0.97, 0.5, 0.1], [0, 0.98, 0.5, 0.09]].forEach(([a, b, w, h]) => { q.beginPath(); q.ellipse(a * r, b * r, w * r, h * r, 0, 0, 7); q.fillStyle = '#eef5f6'; q.fill(); });
      if (r > 60) { q.save(); q.strokeStyle = 'rgba(20,60,40,0.35)'; q.lineWidth = Math.max(1, r * 0.006); [[-0.52, -0.5, -0.4, -0.24], [-0.47, -0.52, -0.36, -0.3], [-0.2, 0.2, -0.14, 0.62], [-0.17, 0.2, -0.1, 0.5]].forEach(([a, b, x, y]) => { q.beginPath(); q.moveTo(a * r, b * r); q.quadraticCurveTo((a + x) / 2 * r - r * 0.03, (b + y) / 2 * r, x * r, y * r); q.stroke(); }); q.restore(); }   // (the mountains down the west of both)
      q.save(); q.lineCap = 'round'; for (let i = 0; i < 34; i++) { const lat = (R(i + 40) * 1.7 - 0.85), w = Math.sqrt(1 - lat * lat), x0 = (R(i + 47) * 1.6 - 0.8) * w * r, len = r * (0.16 + R(i + 66) * 0.42) * w; q.strokeStyle = 'rgba(255,255,255,' + (0.5 + R(i + 51) * 0.4).toFixed(2) + ')'; q.lineWidth = r * (0.012 + R(i + 60) * 0.03); q.beginPath(); q.moveTo(x0, lat * r); q.bezierCurveTo(x0 + len * 0.3, lat * r - r * 0.05 * R(i + 70), x0 + len * 0.7, lat * r + r * 0.05 * R(i + 72), x0 + len, lat * r - r * 0.02); q.stroke(); }
      [[-0.5, 0.3, 0.11], [0.3, -0.12, 0.09]].forEach(([a, b, s]) => { q.strokeStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 3; k++) { q.lineWidth = r * 0.022 * (1 - k * 0.25); q.beginPath(); q.arc(a * r, b * r, s * r * (1 - k * 0.3), k * 2.1, k * 2.1 + 4.2); q.stroke(); } }); q.restore(); },
    night: q => { const C = [[0.58, -0.56], [0.66, -0.5], [0.74, -0.46], [0.56, -0.44], [0.54, -0.2], [0.66, -0.22], [0.8, -0.16], [0.84, 0.02], [0.72, 0.1], [0.74, 0.34], [0.66, 0.4], [0.1, 0.3], [0.08, 0.42], [0.02, 0.56], [0.86, -0.3]]; for (let i = 0; i < 190; i++) { const cl = C[Math.floor(R(i + 90) * C.length)], px = (cl[0] + (R(i + 220) - 0.5) * 0.14 * R(i + 240)) * r, py = (cl[1] + (R(i + 230) - 0.5) * 0.14 * R(i + 250)) * r; q.fillStyle = 'rgba(255,214,120,0.2)'; q.beginPath(); q.arc(px, py, r * 0.02, 0, 7); q.fill(); q.fillStyle = '#ffe9a8'; q.beginPath(); q.arc(px, py, Math.max(0.8, r * 0.0065), 0, 7); q.fill(); } } });
};
INTROART.earth = (ctx, x, y, r) => INTROART.world(ctx, 'earth', x, y, r, 1.16, q => INTROART.earthPaint(q, r));
INTROART.mars = (ctx, x, y, r) => INTROART.world(ctx, 'mars', x, y, r, 1.1, q => INTROART.planet(q, { x: 0, y: 0, r, base: '#c8553a', marks: c => { c.fillStyle = '#a23f2b'; [[-0.2, 0.1, 0.4, 0.2], [0.35, -0.25, 0.25, 0.14], [0.1, 0.5, 0.3, 0.1]].forEach(([a, b, w, h]) => { c.beginPath(); c.ellipse(a * r, b * r, w * r, h * r, 0.3, 0, 7); c.fill(); }); c.fillStyle = '#f3ead8'; c.beginPath(); c.ellipse(0, -r * 0.92, r * 0.42, r * 0.16, 0, 0, 7); c.fill(); } }));
INTROART.JUP = ['#c9a26a', '#e3c594', '#b5814f', '#ead7ae', '#c08a55', '#e0bd86', '#a8754a', '#d9b77f', '#b98a58'];
INTROART.jupiter = (ctx, x, y, r) => INTROART.world(ctx, 'jupiter', x, y, r, 1.08, q => INTROART.planet(q, { x: 0, y: 0, r, base: '#d9b77f', bands: INTROART.JUP, tilt: -0.16, marks: c => { const R = INTROART.rnd; c.save(); c.rotate(-0.16);
  c.strokeStyle = 'rgba(120,70,40,0.3)'; for (let i = 0; i < 9; i++) { c.lineWidth = Math.max(1, r * (0.006 + R(i + 300) * 0.012)); const yy = (-0.85 + i * 0.2 + R(i + 310) * 0.08) * r; c.beginPath(); c.moveTo(-r, yy); for (let k = 1; k <= 10; k++) c.lineTo(-r + k * r / 5, yy + Math.sin(k * 1.3 + i) * r * 0.012); c.stroke(); }
  if (r > 60) { c.fillStyle = 'rgba(250,244,226,0.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse((R(i + 320) * 1.5 - 0.75) * r, (R(i + 330) * 1.3 - 0.65) * r, r * (0.03 + R(i + 340) * 0.03), r * 0.016, 0, 0, 7); c.fill(); } }
  c.beginPath(); c.ellipse(r * 0.3, r * 0.26, r * 0.2, r * 0.1, 0, 0, 7); c.fillStyle = '#c2553a'; c.fill(); c.lineWidth = Math.max(1.5, r / 80); c.strokeStyle = '#7a2f1e'; c.stroke(); c.beginPath(); c.ellipse(r * 0.3, r * 0.26, r * 0.11, r * 0.05, 0, 0, 7); c.fillStyle = '#d97a52'; c.fill(); c.restore(); } }));
INTROART.saturn = (ctx, x, y, r, tilt) => INTROART.world(ctx, 'saturn' + tilt, x, y, r, 2.5, q => { const I = INTROART; I.rings(q, 0, 0, r, tilt, false); I.planet(q, { x: 0, y: 0, r, base: '#d9c79a', bands: ['#d9c79a', '#c9b584', '#e4d6ae', '#bfa878', '#d6c391', '#c4ad7c'], tilt, marks: c => { c.save(); c.rotate(tilt); c.fillStyle = 'rgba(40,28,12,0.34)'; c.beginPath(); c.ellipse(0, r * 0.2, r * 1.2, r * 0.12, 0, 0, 7); c.fill(); c.restore(); } }); I.rings(q, 0, 0, r, tilt, true); });
INTROART.moon = (ctx, x, y, r, base, lx, ly) => INTROART.world(ctx, 'moon' + [base, lx, ly].join(), x, y, r, 1.06, q => INTROART.planet(q, { x: 0, y: 0, r, base: base || '#b9b6ae', lx, ly, marks: c => { for (let i = 0; i < 13; i++) { const a = INTROART.rnd(i + r) * 6.3, d = Math.sqrt(INTROART.rnd(i + 3.3 + r)) * r * 0.8, k = r * (0.04 + 0.11 * INTROART.rnd(i + 9.1)); c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, k, k * 0.8, 0, 0, 7); c.fillStyle = 'rgba(40,40,48,0.28)'; c.fill(); c.lineWidth = Math.max(1, r / 90); c.strokeStyle = 'rgba(20,20,26,0.5)'; c.stroke(); c.beginPath(); c.ellipse(Math.cos(a) * d - k * 0.12, Math.sin(a) * d - k * 0.14, k * 0.8, k * 0.62, 0, 0, 7); c.fillStyle = 'rgba(255,255,250,0.12)'; c.fill(); } } }));
INTROART.titan = (ctx, x, y, r) => INTROART.world(ctx, 'titan', x, y, r, 1.16, q => INTROART.planet(q, { x: 0, y: 0, r, base: '#c9853a', glow: '236,170,90', bands: ['#c9853a', '#d4944a', '#b97632', '#cf8c40', '#b06c2c', '#c58038'], tilt: 0.1, lx: -0.6, ly: -0.5, marks: c => { const g = c.createRadialGradient(0, 0, r * 0.55, 0, 0, r); g.addColorStop(0, 'rgba(255,205,130,0)'); g.addColorStop(1, 'rgba(255,205,130,0.5)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); } }));

// 2060, the first picture: EARTH, and the drones leaving it in waves: streams of lights rising off the day side and fanning out toward the dark; the near ones are seen for what they are
INTROART.scenes.earth = (ctx, t) => {
  const I = INTROART, R = I.rnd, ex = 430, ey = 470, er = 320; I.bg(ctx, '#03050f', '#0a1230'); I.stars(ctx, 130, 211, t);
  I.moon(ctx, 1096, 128, 34, '#c9c6bc', -0.6, -0.3);
  I.earth(ctx, ex, ey, er);
  [[-0.95, 1500, -260], [-0.62, 1640, 40], [-0.32, 1660, 330], [-0.02, 1560, 650], [-1.25, 1150, -380], [0.26, 1300, 900]].forEach(([a, tx, ty], s) => {
    const x0 = ex + Math.cos(a) * er * 1.02, y0 = ey + Math.sin(a) * er * 1.02, mx = x0 + Math.cos(a) * 260 + 120, my = y0 + Math.sin(a) * 260, n = 15;
    ctx.save(); ctx.strokeStyle = 'rgba(160,225,255,0.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
    // the launch site under each stream: a fire on the edge of the world, and the column the drones climb
    { const f = 0.7 + 0.3 * Math.sin(t * 13 + s * 2), g = ctx.createLinearGradient(x0, y0, x0 + Math.cos(a) * 120, y0 + Math.sin(a) * 120); g.addColorStop(0, 'rgba(255,236,190,0.9)'); g.addColorStop(1, 'rgba(255,180,90,0)'); ctx.strokeStyle = g; ctx.lineWidth = 7 * f; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * 120, y0 + Math.sin(a) * 120); ctx.stroke(); ctx.fillStyle = 'rgba(255,214,140,' + (0.35 * f).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x0, y0, 26, 0, 7); ctx.fill(); I.disc(ctx, x0, y0, 4.5, '#fff6d0', 0); } ctx.restore();
    for (let j = 0; j < n; j++) { const u = (t * 0.05 + j / n + s * 0.13) % 1; if (u * 8 > t - s * 0.35 + 1.2) continue; // (the first wave has only just left)
      const e = u * u * 0.6 + u * 0.4, q = 1 - e, x = q * q * x0 + 2 * e * q * mx + e * e * tx + (R(j + s * 20) - 0.5) * 46 * e, y = q * q * y0 + 2 * e * q * my + e * e * ty + (R(j + s * 20 + 5) - 0.5) * 46 * e, ang = Math.atan2(2 * q * (my - y0) + 2 * e * (ty - my), 2 * q * (mx - x0) + 2 * e * (tx - mx));
      if (e < 0.2) { ctx.save(); ctx.globalAlpha = Math.min(1, 0.4 + e) * (0.6 + 0.4 * Math.sin(j * 1.3 + s * 2 - t * 0.9)); ctx.strokeStyle = 'rgba(255,226,150,0.7)'; ctx.lineWidth = 1 + e * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * (14 + 44 * e), y - Math.sin(ang) * (14 + 44 * e)); ctx.stroke(); I.disc(ctx, x, y, 1.6 + e * 3, '#eafcff', 0); ctx.restore(); }
      else { ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); I.drone(ctx, 0, 0, 0.3 + e * 1.35, t, j + s * 7, true, false, false, true); ctx.restore(); } } });
  // near us: three of them going by, big enough to see what they are: machines under power, vanes swept back, an eye that looks ahead
  [[620, 560, 2.0, -0.5, 0], [1020, 250, 1.25, -0.36, 1.1], [270, 130, 0.9, -0.9, 2]].forEach(([x, y, k, a, at], i) => { const u = t - at; if (u < 0) return; const d = 34 * k * (u - 4); ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); ctx.rotate(a + Math.PI / 2); I.drone(ctx, 0, 0, k, t, i + 40, true, false, false, true); ctx.restore(); });
};

// 2060, the second picture: the drones build a colony before anyone arrives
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
  [[650, 150, 0.45, 0], [968, 240, 0.62, 0], [150, 350, 0.55, 0], [520, 270, 0.8, 0], [742, 296, 0.95, 1], [1120, 320, 0.9, 1], [300, 226, 1.15, 1]].forEach(([x, y, k, load], i) => I.drone(ctx, x + Math.sin(t * 0.4 + i * 2) * 16, y + Math.sin(t * 1.1 + i) * 8, k, t, i, true, !!load));
  // near us, a dark rock: the ground we stand on
  ctx.beginPath(); ctx.moveTo(1010, 760); ctx.lineTo(1040, 640); ctx.lineTo(1120, 600); ctx.lineTo(1200, 540); ctx.lineTo(1300, 520); ctx.lineTo(1420, 560); ctx.lineTo(1420, 760); ctx.closePath(); ctx.fillStyle = '#15131a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.stroke();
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
  const I = INTROART; I.bg(ctx, '#080b1c', '#0d1228'); I.stars(ctx, 90, 53, t, 0.8);
  I.saturn(ctx, 330, 320, 150, -0.3);
  const g = ctx.createLinearGradient(640, 0, 1400, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.96)'); ctx.fillStyle = g; ctx.fillRect(640, -400, 1200, 1520);
  for (let i = 0; i < 7; i++) { const u = i / 6, x = 560 + u * 560 + t * 12, y = 420 - u * 150 - t * 3, k = 0.95 - u * 0.62, gone = t - (3.4 + (6 - i) * 0.5), a = gone < 0 ? 1 : Math.max(0, 0.5 - gone * 0.3); if (a <= 0.01) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + Math.sin(t * 1.2 + i) * 4); ctx.rotate(1.25); I.drone(ctx, 0, 0, k, t, i, gone < 0, false); ctx.restore(); }
};
// 2139: one drone comes home, scarred, close, the light of the slip-drive behind it
INTROART.scenes.slip = (ctx, t) => {
  const I = INTROART, cx = 720, cy = 330, f = t < 1.2 ? Math.pow(t / 1.2, 3) : Math.max(0.45, 1 - (t - 1.2) / 7); I.bg(ctx, '#070a1c', '#101a3c'); I.stars(ctx, 90, 71, t);
  I.rays(ctx, cx, cy, 1200, 26, t * 0.06, '#7fe9ff', 0.5 * f); I.rays(ctx, cx, cy, 1200, 26, t * 0.06 + Math.PI / 52, '#fff6c8', 0.26 * f);
  ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = I.rnd(i) * 6.3, r0 = 260 + I.rnd(i + 5) * 260 + ((t * 120 + i * 37) % 160), r1 = r0 + 60 + I.rnd(i + 9) * 150; ctx.globalAlpha = 0.5 * f * (0.4 + 0.6 * I.rnd(i + 2)); ctx.lineWidth = 1.5 + I.rnd(i + 4) * 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); } ctx.restore();
  if (t > 1.2) { const rr = (t - 1.2) * 210; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - (t - 1.2) / 3.2); ctx.lineWidth = 16; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#bff6ff'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); ctx.restore(); }
  I.burst(ctx, cx, cy, 190 + 150 * f + 8 * Math.sin(t * 11), 16, t * 0.3, '#fff6c8', '#ffffff');
  { const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 250, 0, 7); ctx.fill(); }
  const k = t < 1.2 ? 0.2 + 2.6 * Math.pow(t / 1.2, 2) : 2.8 + (t - 1.2) * 0.03; I.drone(ctx, cx + 6, cy + 10 + Math.sin(t * 1.1) * 5, k, t * 0.6, 1, true, false, true);   // (it comes out of the flash at us, and hangs there)
  const P = [[850, 96, 17, 'earth'], [950, 132, 12, 'mars'], [1060, 92, 26, 'jupiter'], [1176, 136, 18, 'saturn']], p = I.c01((t - 4.6) / 2.2);
  if (p > 0) { ctx.save(); ctx.lineJoin = 'miter'; const n = Math.max(1, Math.floor(p * 3.999)), path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(P[i][0], P[i][1]); }; path(); ctx.lineWidth = 10; ctx.strokeStyle = I.ink; ctx.stroke(); path(); ctx.lineWidth = 5; ctx.strokeStyle = '#7fe9ff'; ctx.stroke(); ctx.restore(); }
  if (t > 4) { ctx.save(); ctx.globalAlpha = I.c01((t - 4) / 0.6); P.forEach(([x, y, r, w]) => { if (w === 'saturn') I.saturn(ctx, x, y, r * 0.7, -0.3); else I[w](ctx, x, y, r); }); ctx.restore(); }
};
// 2149: Saturn's moons are settled: Titan in its haze, a few poor lights
INTROART.scenes.saturn = (ctx, t) => {
  const I = INTROART; I.bg(ctx, '#06121f', '#14303f'); I.stars(ctx, 90, 97, t, 0.9);
  I.saturn(ctx, 420, 250, 190, -0.34);
  I.moon(ctx, 800, 150, 16, '#9aa3a8'); I.moon(ctx, 120, 470, 22, '#c9c2b0');
  const x = 960, y = 640, r = 300; I.titan(ctx, x, y, r);
  for (let i = 0; i < 11; i++) { const a = -2.12 + i * 0.115, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r, h = 10 + I.rnd(i + 3) * 26; ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#3a2c22'; ctx.strokeStyle = I.ink; ctx.lineWidth = 2.5;
    if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); } else if (i % 3 === 1) { ctx.fillRect(-9, -h, 18, h); ctx.strokeRect(-9, -h, 18, h); } else { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h - 16); ctx.moveTo(-8, -h - 6); ctx.lineTo(8, -h - 6); ctx.stroke(); }
    if (i % 2 === 0) { const f = Math.sin(t * (2 + i) + i * 5) > -0.7 ? 1 : 0.2; ctx.fillStyle = 'rgba(255,200,110,' + (0.3 * f) + ')'; ctx.beginPath(); ctx.arc(0, -8, 9, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,226,160,' + f + ')'; ctx.fillRect(-2.5, -11, 5, 5); } ctx.restore(); }
  // a hauler coming down to it: one small, tired ship
  ctx.save(); ctx.translate(640 + t * 10, 430 + t * 5); ctx.rotate(0.45); I.warship(ctx, 0, 0, 0.34, 1, '#8a7a66', '#5a4c3e', t, 3); ctx.restore();
};
// 2195: THE WAR BEGINS. Not a map: the New Rim's fleet leaves Saturn in columns and comes on; the Rim tears in two between Saturn and Jupiter; the Republic's ships hold the line at Jupiter, and (with the third line)
// the ships of Earth and Mars come up beside them. Far off, small: the sun, the inner worlds and Ceres, where it will end
INTROART.scenes.war = (ctx, t, L, st, Q) => {
  const I = INTROART, W = I.word, N = INTROFILM.names, R = I.rnd, red = '#d2402e', blue = '#3f8fe0', T3 = Q && Q.at && Q.at.length > 2 ? Q.at[2] : 5.3, side = I.c01((t - T3) / 1.4);
  { const g = ctx.createLinearGradient(0, 0, 1280, 0); g.addColorStop(0, '#0b1830'); g.addColorStop(0.5, '#150d20'); g.addColorStop(1, '#3d1418'); ctx.fillStyle = g; ctx.fillRect(-500, -400, 2280, 1520); } I.stars(ctx, 110, 251, t, 0.85);
  // far off: the sun and the inner worlds
  I.rays(ctx, 600, 84, 120, 12, t * 0.05, '#fff3b8', 0.22); I.disc(ctx, 600, 84, 9, '#fff6d0', 2); I.disc(ctx, 566, 100, 4, '#5ab8f4', 1.5); I.disc(ctx, 640, 104, 3.2, '#c8553a', 1.5); I.disc(ctx, 706, 124, 2.6, '#a5a29c', 1.2);
  I.label(ctx, W(N.inners), 566, 138, 10, blue, '#ffffff'); I.label(ctx, W(N.ceres), 722, 150, 9, '#e8dfc6', I.ink);
  I.saturn(ctx, 1040, 220, 150, -0.3); [[-150, 130, 9], [170, -110, 7], [210, 110, 11]].forEach(([a, b, r]) => I.disc(ctx, 1040 + a, 220 + b, r, '#c9853a', 2));
  I.jupiter(ctx, 110, 470, 250); I.moon(ctx, 420, 250, 30, '#d6d0be'); I.moon(ctx, 396, 650, 22, '#d8c25a');
  // THE RIM SPLITS: a tear down the picture, between the two
  { const p = I.c01((t - 0.5) / 1.6), pts = [[640, 190], [612, 262], [668, 318], [626, 392], [690, 452], [650, 528], [712, 600], [676, 690], [730, 780]], n = Math.max(1, Math.floor(p * (pts.length - 1) + 0.001)), path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
    if (p > 0.02) { const fl = 0.75 + 0.25 * Math.sin(t * 21); ctx.save(); ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; ctx.globalAlpha = 0.22 * fl; path(); ctx.lineWidth = 90; ctx.strokeStyle = '#ff5a3a'; ctx.stroke(); ctx.globalAlpha = 1; path(); ctx.lineWidth = 22; ctx.strokeStyle = I.ink; ctx.stroke(); path(); ctx.lineWidth = 13; ctx.strokeStyle = red; ctx.stroke(); path(); ctx.lineWidth = 4.5; ctx.strokeStyle = '#fff3c8'; ctx.stroke();
      for (let i = 1; i < n; i += 2) { const b = pts[i], d = i % 4 === 1 ? -1 : 1; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + d * 46, b[1] + 22); ctx.lineTo(b[0] + d * 70, b[1] + 6); ctx.lineWidth = 9; ctx.strokeStyle = I.ink; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = red; ctx.stroke(); } ctx.restore(); } }
  // the Republic's line at Jupiter, bows to the enemy
  const rep = [[330, 300, 0.5], [420, 388, 0.66], [350, 470, 0.56], [470, 250, 0.42], [300, 392, 0.44]];
  if (side > 0) { ctx.save(); ctx.globalAlpha = 0.13 * side; ctx.fillStyle = blue; ctx.beginPath(); ctx.ellipse(380, 370, 230, 180, 0, 0, 7); ctx.fill(); ctx.restore(); }
  rep.forEach(([x, y, k], i) => I.warship(ctx, x, y + Math.sin(t * 0.7 + i * 2) * 3, k, 1, '#e9dfc2', '#a8997a', t, i + 20));
  // Earth's and Mars's, coming up beside them
  if (side > 0) { const e = 1 - Math.pow(1 - I.c01((t - T3) / 2.4), 3); [[150, 330, 0.8], [250, 520, 1.0], [70, 440, 0.7], [180, 210, 0.55]].forEach(([x, y, k], i) => I.warship(ctx, x - (1 - e) * (520 + i * 60), y + Math.sin(t * 0.6 + i) * 3, k, 1, i % 2 ? '#c96a4a' : '#6f95c4', i % 2 ? '#8a3f2a' : '#3d5f8e', t, i + 30)); }
  // the New Rim's fleet: out of Saturn's shadow in three columns, small and far, then large and on us
  { const list = []; for (let i = 0; i < 18; i++) { const u = ((i / 18 + t * 0.014) % 1), col = i % 3 - 1; list.push([u, col, i]); } list.sort((a, b) => a[0] - b[0]);
    list.forEach(([u, col, i]) => { const e = u * u, x = 1010 - u * 250 - e * 110 + col * (14 + 90 * e), y = 236 + u * 60 + e * 250 + col * (6 + 50 * e) * -0.5, k = 0.09 + e * 1.15, a = Math.min(1, u * 9) * Math.min(1, (1 - u) * 7); if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.16 - e * 0.12); I.warship(ctx, 0, 0, k, -1, '#b9573a', '#7c3524', t, i); ctx.restore(); }); }
  // the first shots across the tear
  if (t > 3.2) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { if (Math.sin(t * (2.3 + i * 0.9) + i * 2.1) <= 0.55) continue; const a = rep[i % 5], x1 = 760 + R(i + 800) * 180, y1 = 380 + R(i + 810) * 200, back = i % 2 === 0; ctx.lineWidth = 6; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.moveTo(a[0] + 50, a[1]); ctx.lineTo(x1, y1); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = back ? '#ffb04a' : '#8ff0ff'; ctx.beginPath(); ctx.moveTo(a[0] + 50, a[1]); ctx.lineTo(x1, y1); ctx.stroke(); if (back) I.burst(ctx, a[0] + 56, a[1], 13, 7, t * 3 + i, '#ffd35a', '#ffffff'); else I.burst(ctx, x1, y1, 15, 7, t * 3 + i, '#ff7a3a', '#ffd35a'); } ctx.restore(); }
  I.label(ctx, W(N.republic), 404, 170, 14, side > 0.5 ? blue : '#e8dfc6', side > 0.5 ? '#ffffff' : I.ink); I.label(ctx, W(N.newrim), 1066, 420, 14, red, '#ffffff');
};
// a fighter: a dart and its trail, flying the way ang points
INTROART.fighter = (ctx, x, y, k, ang, col) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k); const g = ctx.createLinearGradient(-64, 0, -8, 0); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,0.75)'); ctx.fillStyle = g; ctx.fillRect(-64, -1.3, 56, 2.6); ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-8, -7.5); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7.5); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.7; ctx.strokeStyle = INTROART.ink; ctx.stroke(); ctx.restore(); };
// 2200: the Battle of Ceres. Two fleets, front to back: far lines of ships, the big ones trading fire, fighters turning through tracer and wreckage, a ship burning
INTROART.scenes.ceres = (ctx, t) => {
  const I = INTROART, R = I.rnd, blue = ['#6f95c4', '#3d5f8e'], rust = ['#b9573a', '#7c3524']; I.bg(ctx, '#170a20', '#4a1a22'); I.stars(ctx, 70, 131, t, 0.8);
  I.rays(ctx, 640, 300, 1100, 18, 0.2 + t * 0.02, '#ff8a4a', 0.1);
  const B = [[640, 210, 0], [560, 330, 1.3], [730, 300, 2.1], [610, 120, 3.2], [690, 400, 0.7], [500, 200, 2.6], [800, 170, 1.7], [450, 380, 0.3]], pop = o => { const u = ((t + o) % 2.4) / 2.4; return u > 0.62 ? 0 : Math.sin(u / 0.62 * Math.PI); };
  B.forEach(([x, y, o]) => { const k = pop(o); if (k > 0) { ctx.save(); ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#ffb060'; ctx.beginPath(); ctx.arc(x, y, 170, 0, 7); ctx.fill(); ctx.restore(); } });
  // far off: the lines of both fleets
  ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 22; i++) { const left = i % 2 === 0, x = left ? 20 + R(i + 400) * 430 + t * 3 : 1260 - R(i + 400) * 430 - t * 3, y = 56 + R(i + 410) * 360; I.warship(ctx, x, y, 0.14 + R(i + 420) * 0.14, left ? 1 : -1, left ? '#4d6a8e' : '#84412e', left ? '#31496a' : '#57291c', t, i); } ctx.restore();
  I.moon(ctx, 640, 930, 470, '#85817d', -0.2, -0.9);
  const Lf = [[170, 150, 0.9], [300, 262, 1.25], [120, 356, 0.8], [40, 228, 0.6], [330, 420, 0.7]], Rf = [[1120, 142, 0.85], [1000, 270, 1.2], [1170, 372, 0.9], [1260, 250, 0.6]];
  ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { if (Math.sin(t * (3.1 + i * 0.7) + i * 2.2) <= 0.35) continue; const a = Lf[i % 5], b = Rf[(i * 3 + 1) % 4], x0 = a[0] + t * 7 + 90 * a[2], x1 = b[0] - t * 7 - 90 * b[2]; ctx.lineWidth = 7; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.moveTo(x0, a[1]); ctx.lineTo(x1, b[1]); ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = i % 2 ? '#ffb04a' : '#8ff0ff'; ctx.beginPath(); ctx.moveTo(x0, a[1]); ctx.lineTo(x1, b[1]); ctx.stroke(); }
  // tracer: short bright dashes, both ways
  for (let i = 0; i < 46; i++) { const d = i % 2 ? 1 : -1, sp = 520 + R(i + 500) * 420, u = (t * sp + R(i + 510) * 1700) % 1700, x = d > 0 ? -200 + u : 1480 - u, sl = (R(i + 520) - 0.5) * 0.3, y = 90 + R(i + 530) * 380 + (x - 640) * sl; ctx.lineWidth = 2.6; ctx.strokeStyle = d > 0 ? '#c8f8ff' : '#ffc46a'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d * 30, y - d * 30 * sl); ctx.stroke(); } ctx.restore();
  Lf.forEach(([x, y, k], i) => I.warship(ctx, x + t * 7, y + Math.sin(t * 0.7 + i) * 4, k, 1, blue[0], blue[1], t, i));
  Rf.forEach(([x, y, k], i) => I.warship(ctx, x - t * 7, y + Math.sin(t * 0.6 + i * 2) * 4, k, -1, rust[0], rust[1], t, i + 4));
  // one of the New Rim's is finished: listing, burning, trailing smoke
  { const x = 900 - t * 5, y = 430 + t * 6; for (let i = 0; i < 7; i++) { const u = ((t * 0.5 + i / 7) % 1); ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); I.disc(ctx, x + 30 + u * 150 + Math.sin(i * 3) * 12, y - 20 - u * 110, 14 + u * 34, '#2a2228', 2.5); ctx.restore(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.5); I.warship(ctx, 0, 0, 0.95, -1, '#6a3a2c', '#3f2018', t, 9); ctx.restore(); I.burst(ctx, x + 20, y - 8, 26 + 8 * Math.sin(t * 19), 9, t, '#ff7a3a', '#ffd35a'); }
  // wreckage, turning
  for (let i = 0; i < 16; i++) { const x = 380 + R(i + 600) * 520 + Math.sin(i) * t * 6, y = 110 + R(i + 610) * 340 + t * (2 + R(i + 620) * 5), s = 5 + R(i + 630) * 11; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (R(i + 640) - 0.5) * 3 + i); ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s * 0.7, -s * 0.8); ctx.lineTo(s, s * 0.4); ctx.lineTo(-s * 0.5, s * 0.7); ctx.closePath(); ctx.fillStyle = i % 3 ? '#4a4650' : '#7c3524'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = I.ink; ctx.stroke(); ctx.restore(); }
  // the fighters, turning through it
  for (let i = 0; i < 28; i++) { const cx = 640 + (R(i + 700) - 0.5) * 900, cy = 250 + (R(i + 710) - 0.5) * 300, a = 120 + R(i + 720) * 240, b = 40 + R(i + 730) * 90, w = (0.5 + R(i + 740)) * (i % 2 ? 1 : -1), ph = w * t + R(i + 750) * 6.3; I.fighter(ctx, cx + Math.cos(ph) * a, cy + Math.sin(ph) * b, 0.8 + R(i + 760) * 0.9, Math.atan2(Math.cos(ph) * b * w, -Math.sin(ph) * a * w), i % 4 < 2 ? '#a9c8ec' : '#e07a58'); }
  B.forEach(([x, y, o], i) => { const k = pop(o); if (k > 0) I.burst(ctx, x, y, 22 + 60 * k, 10, i + t * 0.4, i % 2 ? '#ff7a3a' : '#ffd35a', '#fff6c8'); });
  // near us, in the dark: a piece of somebody's hull
  ctx.beginPath(); ctx.moveTo(1010, 760); ctx.lineTo(1050, 600 - t * 2); ctx.lineTo(1150, 560 - t * 2); ctx.lineTo(1210, 500 - t * 2); ctx.lineTo(1420, 470); ctx.lineTo(1420, 760); ctx.closePath(); ctx.fillStyle = '#0c0a12'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.stroke(); ctx.fillStyle = 'rgba(255,150,80,0.5)'; [[1120, 640], [1180, 610], [1230, 650]].forEach(([x, y]) => ctx.fillRect(x, y - t * 2, 14, 5));
  // the big guns light the whole sky
  [2.2, 5.1, 7.4].forEach(T => { const k = Math.max(0, 1 - Math.abs(t - T) / 0.22); if (k > 0) { ctx.fillStyle = 'rgba(255,244,214,' + (0.55 * k).toFixed(3) + ')'; ctx.fillRect(-500, -400, 2280, 1520); } });
};
// 2200: STENTON. The poster goes up everywhere: a square at night under searchlights, the big one on the hall and more on every wall, one after another; a crowd, hats in the air, paper coming down.
// The poster is the game's own: Pim's poster on the lockers (src/openhook.js), painted once and hung many times. Legend only: no face in the crowd is anyone
INTROART.posterAt = (ctx, x, y, h, rot, a, direct) => {   // direct: painted in place (the great one: sharp at any size); the others are the one kept picture
  const I = INTROART, P = typeof OPENHOOK === 'object' && OPENHOOK.poster ? OPENHOOK.poster : { w: 94, h: 70 }, k = h / P.h, w = P.w * k, paint = c => { if (typeof openHookPosterPaint === 'function') openHookPosterPaint(c, P.w, P.h); else { c.fillStyle = '#e4d2a2'; c.fillRect(0, 0, P.w, P.h); } };
  const sp = direct ? null : I.sprite('poster', P.w * 5, P.h * 5, q => { q.scale(5, 5); paint(q); });
  ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-w / 2 + h * 0.03, -h / 2 + h * 0.035, w, h);
  if (sp) ctx.drawImage(sp, -w / 2, -h / 2, w, h); else { ctx.save(); ctx.translate(-w / 2, -h / 2); ctx.scale(k, k); openHookPosterPaint(ctx, P.w, P.h); ctx.restore(); }
  ctx.lineWidth = Math.max(2.5, h / 80); ctx.strokeStyle = I.ink; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore();
};
INTROART.scenes.poster = (ctx, t) => {
  const I = INTROART, R = I.rnd; I.bg(ctx, '#16264a', '#3a2a4a');
  // searchlights, crossing
  [[250, 0.5, 0.33], [1050, -0.42, 0.27], [660, 0.1, 0.21]].forEach(([x, a0, sp], i) => { const a = -Math.PI / 2 + a0 + Math.sin(t * sp + i * 2) * 0.3; ctx.save(); ctx.translate(x, 700); ctx.rotate(a); const g = ctx.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, 'rgba(255,244,200,0.34)'); g.addColorStop(1, 'rgba(255,244,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(1000, -90); ctx.lineTo(1000, 90); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.restore(); });
  I.rays(ctx, 850, 300, 1300, 20, t * 0.04, '#c2553a', 0.3);
  // the square's buildings, their windows lit
  [[-120, 250, 330], [200, 330, 190], [380, 210, 150], [1150, 240, 260], [1400, 320, 300]].forEach(([x, y, w], i) => { ctx.fillStyle = i % 2 ? '#141a30' : '#1b2340'; ctx.fillRect(x, y, w, 600); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.strokeRect(x, y, w, 600); for (let c = 0; c < Math.floor(w / 46); c++) for (let r = 0; r < 6; r++) { if (R(i * 50 + c * 7 + r) < 0.42) continue; ctx.fillStyle = Math.sin(t * (0.6 + R(c + r + i)) + c * r) > -0.85 ? '#ffd98a' : '#3a3550'; ctx.fillRect(x + 16 + c * 46, y + 22 + r * 50, 16, 24); } });
  ctx.fillStyle = '#222b4c'; ctx.fillRect(520, 40, 660, 760); ctx.lineWidth = 6; ctx.strokeStyle = I.ink; ctx.strokeRect(520, 40, 660, 760); ctx.fillStyle = '#2d3860'; ctx.beginPath(); ctx.moveTo(500, 44); ctx.lineTo(850, -40); ctx.lineTo(1200, 44); ctx.closePath(); ctx.fill(); ctx.stroke();
  I.dots(ctx, -200, -100, 1700, 900, 15, 'rgba(0,0,0,0.2)', (u, v) => Math.abs(u - 0.55) * 1.5);
  // the posters: the great one on the hall, and the others going up one after another, each slapped on
  I.posterAt(ctx, 850, 306, 440, -0.02, 1, true);
  [[300, 470, 150, 0.05, 0.9], [84, 420, 170, -0.06, 1.7], [1262, 400, 170, 0.04, 2.5], [450, 330, 110, -0.04, 3.3], [1300, 180, 110, 0.07, 4.1], [222, 220, 90, 0.03, 4.9]].forEach(([x, y, h, rot, at]) => { const u = (t - at) / 0.22; if (u <= 0) return; const k = u < 1 ? 1.5 - 0.5 * u : 1; I.posterAt(ctx, x, y, h * k, rot, Math.min(1, u * 2)); if (u < 2.2) I.burst(ctx, x, y - h * 0.5, 16 + u * 10, 8, at, 'rgba(255,243,184,' + Math.max(0, 0.8 - u * 0.36).toFixed(2) + ')'); });
  [[330, 120, 34], [1220, 590, 30]].forEach(([x, y, r], i) => I.burst(ctx, x, y, r * (0.9 + 0.1 * Math.sin(t * 3 + i)), 5, -Math.PI / 2, '#ecdcae'));
  // the crowd: three rows of heads, arms up, hats in the air
  for (let row = 0; row < 3; row++) { const y0 = 560 + row * 44, n = 30 - row * 4, sz = 17 + row * 7; ctx.fillStyle = ['#262a44', '#191c30', '#0d0e18'][row]; ctx.strokeStyle = I.ink; ctx.lineWidth = 2.5;
    for (let i = 0; i < n; i++) { const x = -60 + (i + R(i + row * 40) * 0.6) * (1420 / n), b = Math.sin(t * (3 + R(i + row * 9) * 3) + i * 1.7) * (3 + row), y = y0 + R(i * 3 + row) * 14 + b; ctx.beginPath(); ctx.ellipse(x, y + sz * 2.1, sz * 1.5, sz * 1.6, 0, Math.PI, 2 * Math.PI); ctx.lineTo(x + sz * 1.5, y + 200); ctx.lineTo(x - sz * 1.5, y + 200); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, sz, 0, 7); ctx.fill(); ctx.stroke();
      if ((i + row) % 3 === 0) { const up = Math.sin(t * 2.2 + i) * 0.25; ctx.lineWidth = sz * 0.5; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath(); ctx.moveTo(x + sz, y + sz * 1.2); ctx.lineTo(x + sz * 1.9 + up * 20, y - sz * 1.5); ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = I.ink; }
      if ((i * 7 + row) % 11 === 0) { const u = ((t * 0.7 + R(i + row * 5)) % 1), hy = y - sz * 2 - Math.sin(u * Math.PI) * 120; ctx.save(); ctx.translate(x + 20, hy); ctx.rotate(u * 7); ctx.fillStyle = '#ecdcae'; ctx.beginPath(); ctx.ellipse(0, 0, sz * 0.9, sz * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(-sz * 0.45, -sz * 0.5, sz * 0.9, sz * 0.5); ctx.strokeRect(-sz * 0.45, -sz * 0.5, sz * 0.9, sz * 0.5); ctx.restore(); ctx.fillStyle = ['#262a44', '#191c30', '#0d0e18'][row]; } } }
  // ticker tape
  for (let i = 0; i < 110; i++) { const sp = 60 + R(i + 900) * 90, y = ((t * sp + R(i + 910) * 900) % 900) - 120, x = -100 + R(i + 920) * 1480 + Math.sin(t * (1 + R(i + 930)) + i) * 26; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + R(i + 940) * 3) + i); ctx.fillStyle = ['#f3ecd8', '#c2553a', '#ffe45c', '#f3ecd8'][i % 4]; ctx.fillRect(-7, -2.2, 14, 4.4 * Math.abs(Math.cos(t * 3 + i)) + 1); ctx.restore(); }
};
// 2200: PEACE, at dawn. The sun comes up over Earth's edge; the ships of three peoples (Earth's blue, Mars's red, the Republic's cream) come in from three sides and form up as one fleet under one banner
INTROART.scenes.peace = (ctx, t) => {
  const I = INTROART, sx = 960, sy = 520;
  { const g = ctx.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#081232'); g.addColorStop(0.5, '#27508f'); g.addColorStop(0.78, '#f0a35a'); g.addColorStop(1, '#ffe2a0'); ctx.fillStyle = g; ctx.fillRect(-500, -400, 2280, 1520); } I.stars(ctx, 70, 151, t, 0.55);
  I.jupiter(ctx, 1120, 150, 44); I.mars(ctx, 300, 250, 24); I.moon(ctx, 560, 190, 15, '#c9c6bc', 0.6, 0.6);
  // the dawn
  I.rays(ctx, sx, sy, 1500, 24, -Math.PI / 2 + t * 0.02, '#fff3b8', 0.2 + 0.05 * Math.min(1, t / 4));
  { const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 420); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(0.25, 'rgba(255,214,130,0.5)'); g.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 420, 0, 7); ctx.fill(); }
  I.disc(ctx, sx, sy - Math.min(26, t * 4), 46, '#fffbe6', 4);
  // Earth's edge, its air alight
  { const cy = 2150, r = 1640; const g = ctx.createRadialGradient(640, cy, r - 6, 640, cy, r + 46); g.addColorStop(0, 'rgba(150,225,255,0.95)'); g.addColorStop(0.3, 'rgba(120,200,255,0.45)'); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(640, cy, r + 46, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(640, cy, r, 0, 7); const e = ctx.createLinearGradient(0, 500, 1280, 500); e.addColorStop(0, '#0b2a66'); e.addColorStop(0.6, '#1f6fd0'); e.addColorStop(0.8, '#6ec2f2'); e.addColorStop(1, '#1f6fd0'); ctx.fillStyle = e; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#3f9a52'; [[820, 560, 210, 26], [1130, 600, 150, 30], [420, 590, 180, 22]].forEach(([x, y, w, h]) => { ctx.beginPath(); ctx.ellipse(x, y, w, h, -0.04, 0, 7); ctx.fill(); });
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { ctx.lineWidth = 4 + I.rnd(i + 980) * 9; const x = -100 + I.rnd(i + 990) * 1400, y = 540 + I.rnd(i + 995) * 150; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 90, y - 10, x + 160 + I.rnd(i) * 120, y + 4); ctx.stroke(); }
    I.dots(ctx, -200, 500, 760, 260, 11, 'rgba(4,8,30,0.4)', (u, v) => (1 - u) * 1.1); ctx.restore(); ctx.beginPath(); ctx.arc(640, cy, r, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.stroke(); }
  // one fleet out of three: each ship flies from its own people's side to its place in the V
  const cols = [['#6f95c4', '#3d5f8e'], ['#c96a4a', '#8a3f2a'], ['#f1e8cc', '#b0a384']], from = [[-320, 620], [-360, 300], [-160, -80]], slots = [[0, 0], [-96, -40], [-96, 40], [-192, -80], [-192, 80], [-288, -120], [-288, 120], [-384, -160], [-384, 160]];
  slots.forEach(([a, b], i) => { const c = i % 3, p = I.c01((t - 0.3 - i * 0.22) / 3.6), e = 1 - Math.pow(1 - p, 3), tx = 760 + a + t * 7, ty = 318 + b * 0.8, x = from[c][0] - i * 30 + (tx - from[c][0] + i * 30) * e, y = from[c][1] + (ty - from[c][1]) * e;
    ctx.save(); ctx.globalAlpha = 0.55 * e; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 40 - 260 * e, y + (from[c][1] - ty) * 0.12); ctx.stroke(); ctx.restore();
    I.warship(ctx, x, y + Math.sin(t + i) * 2, i === 0 ? 0.6 : 0.46, 1, cols[c][0], cols[c][1], t, i); });
  // the banner, flying
  const s = I.word(INTROFILM.names.united), bx = 800, by = 86, up = I.c01((t - 1.2) / 0.5), k = 1 + 0.4 * (1 - up) * (1 - up); if (up <= 0) return; ctx.save(); ctx.globalAlpha = up; ctx.translate(bx, by); ctx.rotate(-0.02 + Math.sin(t * 0.8) * 0.006); ctx.scale(k, k); ctx.font = '900 44px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = '3px'; } catch (e) { /* older canvas */ } const w = ctx.measureText(s).width + 76;
  [[-1, 1], [1, 1]].forEach(([d]) => { ctx.beginPath(); ctx.moveTo(d * (w / 2 - 6), -20); ctx.lineTo(d * (w / 2 + 50), -20 + Math.sin(t * 2 + d) * 3); ctx.lineTo(d * (w / 2 + 30), 9); ctx.lineTo(d * (w / 2 + 50), 38 + Math.sin(t * 2 + d) * 3); ctx.lineTo(d * (w / 2 - 6), 38); ctx.closePath(); ctx.fillStyle = '#b89a3a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = I.ink; ctx.stroke(); });
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 6, -33 + 6, w, 66); ctx.fillStyle = '#ecdcae'; ctx.fillRect(-w / 2, -33, w, 66); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.strokeRect(-w / 2, -33, w, 66); ctx.lineWidth = 2; ctx.strokeStyle = '#b89a3a'; ctx.strokeRect(-w / 2 + 7, -26, w - 14, 52);
  ctx.fillStyle = '#27406a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 1, 3); ctx.restore();
};
// the cruiser as the opening draws her (the stage's own layer), w wide with her nose at the right; a plain shape where that picture is not made yet
INTROART.cruiser = (ctx, x, y, w, t, burn) => {
  const A = typeof OPENART === 'object' ? OPENART : null, S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null, SH = A && A.SHIP, img = S && S.L ? S.L.ship : null;
  if (SH && img) { const k = w / SH.w; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.drawImage(img, 0, 0, SH.w, SH.h); const b = burn == null ? 1 : Math.max(0, Math.min(1, burn)); if (b > 0 && typeof A.shipBurn === 'function') { if (b < 1) { const c = INTROART.burnCan || (INTROART.burnCan = typeof document !== 'undefined' ? document.createElement('canvas') : null); if (c) { if (c.width !== SH.w + 200) { c.width = SH.w + 200; c.height = SH.h; } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.translate(200, 0); A.shipBurn(q, t); ctx.save(); ctx.globalAlpha = b; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(c, -200, 0); ctx.restore(); } } else A.shipBurn(ctx, t); }
    if (SH.win && typeof A.rr === 'function') { const v = SH.win, lg = ctx.createLinearGradient(0, v.y, 0, v.y + v.h); lg.addColorStop(0, '#d9fffa'); lg.addColorStop(1, '#58d8cc'); ctx.fillStyle = lg; A.rr(ctx, v.x, v.y, v.w, v.h, v.r); ctx.fill(); } ctx.restore(); return true; }
  const h = w * 0.2; ctx.save(); ctx.translate(x, y + w * 0.1); ctx.beginPath(); ctx.moveTo(0, h * 0.2); ctx.lineTo(w * 0.8, 0); ctx.lineTo(w, h * 0.5); ctx.lineTo(w * 0.8, h); ctx.lineTo(0, h * 0.8); ctx.closePath(); ctx.fillStyle = '#5b6672'; ctx.fill(); ctx.lineWidth = Math.max(1.5, w / 120); ctx.strokeStyle = INTROART.ink; ctx.stroke(); ctx.restore(); return false;
};
// 2219: nineteen years later. A cruiser alone off the Moon. Quiet: no rays, no bursts
INTROART.scenes.now = (ctx, t) => {
  const I = INTROART, M = typeof introNightOn === 'function' && introNightOn() ? INTROFILM.night.now : null; I.bg(ctx, '#04060c', '#0b1422');
  if (M) { ctx.save(); ctx.translate(-t * M.stars, 0); I.stars(ctx, 110, 173, t, 0.75); ctx.restore(); } else I.stars(ctx, 110, 173, t, 0.75);   // (the night pass: nothing in the picture stands still)
  I.earth(ctx, 236 - (M ? t * M.earth : 0), 190, 30);
  I.moon(ctx, 980, 520, 330, '#b4b1a9', -0.7, -0.45);
  I.cruiser(ctx, M ? 262 + t * M.ship : 300 + t * 4, 286 + Math.sin(t * 0.5) * 3, 300, t);
};
// one of the four aboard, a splash card: the crew look's own portrait (src/crewlook.js), large, in a panel of its own; a colour that is theirs (the card, and the plate their name is on); and behind them what they fly:
// a fighter for the three pilots, the cruiser for Arjun, who keeps her
INTROART.CARD = { hale: ['#27406a', '#16263f', '#f2b632'], arjun: ['#1f6b66', '#103c3a', '#7ff0dc'], pim: ['#c2702a', '#7c4212', '#ffe45c'], noor: ['#6a3f7c', '#3a2146', '#f0a0e0'] };
INTROART.bigFighter = (ctx, x, y, k, ang, col, dark, t) => { const I = INTROART; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k); ctx.lineJoin = 'round';
  const f = 0.8 + 0.2 * Math.sin(t * 15), g = ctx.createLinearGradient(-330, 0, -60, 0); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,0.8)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-60, -9); ctx.lineTo(-330 * f, 0); ctx.lineTo(-60, 9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = I.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-58, -78); ctx.lineTo(-84, -78); ctx.lineTo(-62, -12); ctx.closePath(); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();   // the far wing
  ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(40, -17); ctx.lineTo(-56, -20); ctx.lineTo(-76, -8); ctx.lineTo(-76, 8); ctx.lineTo(-56, 20); ctx.lineTo(40, 17); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(40, 17); ctx.lineTo(-56, 20); ctx.lineTo(-76, 8); ctx.lineTo(-76, 2); ctx.lineTo(50, 2); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(-64, 96); ctx.lineTo(-96, 96); ctx.lineTo(-58, 14); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();   // the near wing
  ctx.beginPath(); ctx.moveTo(58, -5); ctx.quadraticCurveTo(34, -24, 4, -15); ctx.lineTo(10, -5); ctx.closePath(); ctx.fillStyle = '#bff6ff'; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#f3ecd8'; ctx.fillRect(-48, -4, 30, 6); ctx.fillStyle = '#3a4150'; ctx.fillRect(-84, -9, 10, 18); ctx.strokeRect(-84, -9, 10, 18);
  ctx.restore(); };
INTROART.scenes.card = (ctx, t, L) => {
  const I = INTROART, C = I.CARD[L.who] || I.CARD.hale, CL = typeof CREWLOOK === 'object' ? CREWLOOK : null; I.bg(ctx, C[0], C[0]);
  I.rays(ctx, 330, 330, 1700, 18, 0.1 + t * 0.02, C[1], 0.75);
  ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(-500, 1200); ctx.lineTo(-500, 560); ctx.lineTo(1780, 330); ctx.lineTo(1780, 1200); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.beginPath(); ctx.moveTo(-500, 560); ctx.lineTo(1780, 330); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C[2]; ctx.beginPath(); ctx.moveTo(-500, 572); ctx.lineTo(1780, 342); ctx.stroke();
  I.dots(ctx, 380, -60, 1100, 820, 17, 'rgba(0,0,0,0.2)', (u, v) => u * 1.1); I.dots(ctx, -100, -60, 520, 400, 17, 'rgba(255,255,255,0.1)', (u, v) => (1 - u) * (1 - v));
  // what they fly, behind them: going by
  if (L.who === 'arjun') { ctx.save(); ctx.translate(Math.sin(t * 0.3) * 4, 0); I.cruiser(ctx, 520 - t * 3, 366, 800, t, 1); ctx.restore(); }
  else { const d = t * 9; ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 420 + i * 26 + I.rnd(i + 60) * 14, x = 560 + ((I.rnd(i + 70) * 700 - t * (160 + i * 30)) % 700 + 700) % 700; ctx.lineWidth = 2 + I.rnd(i + 80) * 3; ctx.beginPath(); ctx.moveTo(x, y - (x - 900) * 0.3); ctx.lineTo(x + 70 + I.rnd(i) * 90, y - (x + 100 - 900) * 0.3); ctx.stroke(); } ctx.restore();
    I.bigFighter(ctx, 930 + d, 520 - d * 0.3 + Math.sin(t * 1.3) * 4, 1.9, -0.29, C[2], C[0], t); }
  const k = 2.1, w = 220 * k, h = 270 * k, x = 96, y = 52; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.025); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(14, 16, w, h); ctx.fillStyle = C[2]; ctx.fillRect(-10, -10, w + 20, h + 20); ctx.lineWidth = 5; ctx.strokeStyle = I.ink; ctx.strokeRect(-10, -10, w + 20, h + 20); ctx.fillStyle = '#efe6cf'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); I.rays(ctx, w / 2, h * 0.45, 700, 14, 0.2 + t * 0.03, C[0], 0.3);
  try { const st = CL && (typeof crewLookStyle === 'function' && crewLookStyle() || (CL.TOONS9 && CL.TOONS9[1])), p = CL && CL.BYID ? CL.BYID[L.who] : null; const fl = st && p && typeof cardFlavourFace === 'function' ? cardFlavourFace(L, st, p) : null; /* (src/cardflavour.js: Pim's and Noor's own face) */ if (fl) CL.portrait(ctx, fl.st, fl.p, 0, 0, k); else if (st && p) CL.portrait(ctx, st, p, 0, 0, k); } catch (e) { /* no face: the name and the lines stand alone */ }
  ctx.restore(); ctx.lineWidth = 7; ctx.strokeStyle = I.ink; ctx.strokeRect(0, 0, w, h); ctx.restore();
};
// the last shot: the opening's own picture (its sky, its stars, the limb under her, its far patrol, the cruiser where the opening has her), the Moon beyond her, and her name on a plate on her hull. HER ENGINES LIGHT
// (INTROFILM.ignite): dark, then a flare that settles into the opening's own burn, and her ports come on. As the film ends (out: 0 to 1) what is only the film's (the Moon, the plate) goes, so the picture that is
// left is the opening's own first frame: the hand-off is one move
INTROART.scenes.title = (ctx, t, L, st, Q) => {
  const I = INTROART, S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null, A = typeof OPENART === 'object' ? OPENART : null, Ls = S && S.L ? S.L : {}, P = S ? S.SHIPAT : { x: 104, y: 146 }, OX = S ? S.OX : 320, F = INTROFILM, out = st ? introFilmOpen(st) : 0, tt = t - (Q ? Q.s : 0);
  I.bg(ctx, '#02040b', '#071626'); if (Ls.sky) ctx.drawImage(Ls.sky, -OX, 0, 1280 + 2 * OX, 720);
  if (Ls.st1) { for (let i = -1; i < 3; i++) for (let j = -1; j < 1; j++) { ctx.drawImage(Ls.st1, i * 1024, j * 1024, 1024, 1024); if (Ls.st2) ctx.drawImage(Ls.st2, i * 1024, j * 1024, 1024, 1024); } } else I.stars(ctx, 100, 191, t);
  if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; I.moon(ctx, 1076, 132, 92, '#b4b1a9', -0.7, -0.3); ctx.restore(); }
  if (A && typeof A.craft === 'function') { const VL = -OX, VW = 1280 + 2 * OX; [[26, 168, 0.9, 1, 0], [19, 226, 0.65, 1, 520], [15, 468, 0.55, -1, 900]].forEach(([v, y, k, dir, off], i) => { const span = VW + 500, u = ((tt * v + off) % span + span) % span, x = dir > 0 ? VL - 250 + u : VL + VW + 250 - u; try { A.craft(ctx, x, y + Math.sin(tt * 0.3 + i) * 6, k, dir, 0.85); } catch (e) { /* (the opening's far patrol: a nicety) */ } }); }
  if (Ls.planet) ctx.drawImage(Ls.planet, -580, 330, 1500, 520);
  const lit = I.c01((t - F.ignite) / 0.5), flare = t > F.ignite ? Math.exp(-(t - F.ignite) * 0.9) : 0;
  I.cruiser(ctx, P.x, P.y, A && A.SHIP ? A.SHIP.w : 1160, t, lit);
  if (flare > 0.01 && A && A.SHIP && typeof A.glow === 'function') A.SHIP.noz.forEach(([x, y, r]) => { const mx = P.x + x - 18, my = P.y + y, len = 520 * flare; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(mx, 0, mx - len, 0); g.addColorStop(0, 'rgba(255,250,230,' + (0.95 * flare).toFixed(3) + ')'); g.addColorStop(0.3, 'rgba(255,190,100,' + (0.6 * flare).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,110,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx, my - r * 1.2); ctx.quadraticCurveTo(mx - len * 0.5, my - r * 0.6, mx - len, my); ctx.quadraticCurveTo(mx - len * 0.5, my + r * 0.6, mx, my + r * 1.2); ctx.fill(); ctx.restore(); A.glow(ctx, mx, my, r * 9 * flare + 1, r * 6 * flare + 1, '#ffd9a0', 0.8 * flare); });
  if (out < 1) { const H = F.hullAt, s = I.word(F.hull); ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(P.x + H.x, P.y + H.y); ctx.rotate(H.rot); ctx.font = H.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = H.sp + 'px'; } catch (e) { /* older canvas */ } const w = ctx.measureText(s).width + 34;
    ctx.fillStyle = 'rgba(10,14,22,0.72)'; ctx.fillRect(-w / 2, -17, w, 34); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(236,240,238,0.7)'; ctx.strokeRect(-w / 2 + 3, -14, w - 6, 28); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.fillStyle = 'rgba(236,240,238,0.8)'; ctx.beginPath(); ctx.arc(a * (w / 2 - 8), b * 9, 1.6, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(s, 1.5, 1.5); ctx.fillStyle = H.col; ctx.fillText(s, 0, 0); ctx.restore(); }
};
INTROFILM.hullAt = { x: 420, y: 246, rot: 0, font: '800 20px system-ui,-apple-system,"Segoe UI",sans-serif', sp: 7, col: 'rgba(236,240,238,0.86)' };   // where her name is painted, on the cruiser's own picture (1160 by 420)

// a caption box at (x, y): the narrator's yellow box in the newsreel, a dark one in the quiet beats. a: how much of it is up
function introFilmCap(ctx, s, x, y, a, tone) {
  if (!(a > 0.002)) return; const F = INTROFILM, C = F.cap, T = C[tone] || C.reel;
  ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.font = C.font; const w = ctx.measureText(s).width + 2 * C.pad, dx = -(1 - Math.min(1, a)) * 22;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + dx + 5, y + 5, w, C.h); ctx.fillStyle = T.bg; ctx.fillRect(x + dx, y, w, C.h); ctx.lineWidth = 3; ctx.strokeStyle = T.line; ctx.strokeRect(x + dx, y, w, C.h);
  ctx.fillStyle = T.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + dx + C.pad, y + C.h / 2 + 1); ctx.restore();
}
// the picture that was on the canvas, kept for a dissolve (one copy a picture, into a canvas made once); false where there is no real canvas (a node test): then a picture simply cuts
INTROART.snapTake = ctx => { try { const c = ctx && ctx.canvas; if (!c || typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement)) return false; const s = INTROART.snap || (INTROART.snap = document.createElement('canvas')); if (s.width !== c.width || s.height !== c.height) { s.width = c.width; s.height = c.height; } const x = s.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(c, 0, 0); return true; } catch (e) { return false; } };
// the whole frame: the page, the panel with the beat's picture under its camera, the dissolve or the flash it comes up through, the newsreel's print (grain, flicker, a scratch), the year slammed on, the captions, the marks and the hint.
// vx: how much wider than the 1280 frame the window shows on each side
function introFilmDraw(ctx, st, vx) {
  const F = INTROFILM, S = OPENSTAGE, A = OPENART, I = INTROART, word = I.word, L = introFilmCard(st), VL = -S.OX, VW = 1280 + 2 * S.OX, on = st.phase === 'cards', Q = introFilmP(st), t = on ? st.t : Q.s, c = introFilmCam(st), two = introFilmSecond(st), pic = st.i + (two ? 0.5 : 0), reel = L.tone === 'reel', open = introFilmOpen(st), P0 = F.panel, lerp = (a, b) => a + (b - a) * open * open * (3 - 2 * open),
    P = open > 0 ? { x: lerp(P0.x, VL), y: lerp(P0.y, 0), w: lerp(P0.w, VW), h: lerp(P0.h, 720), lw: P0.lw } : P0, slamAt = L.kind === 'title' ? Q.at[Q.at.length - 1] + F.slam : -1, sl = slamAt >= 0 && on ? t - slamAt : -1, shake = sl >= 0 && sl < 0.35 ? (1 - sl / 0.35) * 7 : 0;
  if (st.pic !== pic) { st.snapOk = st.pic != null && on && introFilmMixLen(st) > 0 && I.snapTake(ctx); st.pic = pic; }   // a new picture: the one before is kept for the dissolve
  S.tf(ctx, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = F.page; ctx.fillRect(VL, 0, VW, 720);   // (the page; as the panel opens at the end it is covered)
  // the panel: the picture, under the camera
  ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip(); ctx.fillStyle = '#05060c'; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.save(); ctx.translate(P0.x + P0.w / 2 + (shake ? Math.sin(sl * 90) * shake : 0), P0.y + P0.h / 2 + (shake ? Math.cos(sl * 70) * shake * 0.7 : 0)); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); ctx.lineJoin = 'round'; I.camNow = c;
  try { const fn = I.scenes[two ? L.then.scene : L.scene]; if (fn) fn(ctx, two ? t - Q.then : t, L, st, Q); } catch (e) { /* a picture that fails is a dark panel: the words go on */ }
  ctx.restore(); ctx.globalAlpha = 1;
  const mix = st.snapOk && I.snap ? introFilmMix(st) : 0; if (mix > 0.002) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = mix; ctx.drawImage(I.snap, 0, 0); ctx.restore(); }   // (the panel's clip holds: only the picture dissolves)
  // the print. The newsreel: dots in two corners, a flicker, now and then a scratch, the grain (the stage's own, once it is made). Every picture: darker toward its corners
  if (reel) { const fr = Math.floor(st.T * 24), G = S.L ? S.L.grain : null;
    I.dots(ctx, P.x + P.w - 380, P.y, 380, 250, 12, 'rgba(0,0,0,0.3)', (u, v) => u * (1 - v) * 1.1); I.dots(ctx, P.x + P.w - 330, P.y + P.h - 220, 330, 220, 12, 'rgba(0,0,0,0.28)', (u, v) => u * v * 1.1);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.015 + 0.05 * I.rnd(fr)).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h);
    if (I.rnd(fr + 0.31) > 0.82) { ctx.fillStyle = 'rgba(255,250,235,0.2)'; ctx.fillRect(P.x + I.rnd(fr + 0.7) * P.w, P.y, 1.5, P.h); }
    if (G && typeof ctx.createPattern === 'function') { try { ctx.save(); ctx.globalAlpha = 0.13; ctx.globalCompositeOperation = 'overlay'; ctx.translate(Math.floor(I.rnd(fr + 2) * 160), Math.floor(I.rnd(fr + 5) * 160)); ctx.fillStyle = ctx.createPattern(G, 'repeat'); ctx.fillRect(P.x - 170, P.y - 170, P.w + 180, P.h + 180); ctx.restore(); } catch (e) { /* no grain */ } } }
  { const v = ctx.createRadialGradient(640, 338, 380, 640, 338, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,6,' + ((reel ? 0.4 : 0.5) * (1 - open)).toFixed(3) + ')'); ctx.fillStyle = v; ctx.fillRect(P.x, P.y, P.w, P.h); }
  const fl = introFilmFlash(st); if (fl > 0.002) { ctx.fillStyle = 'rgba(255,252,240,' + (0.92 * fl).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  if (sl >= 0 && sl < 0.3) { ctx.fillStyle = 'rgba(255,252,240,' + (0.5 * (1 - sl / 0.3)).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }   // (her name lands: a blink of white)
  ctx.restore();
  if (open < 1) { ctx.save(); ctx.globalAlpha = 1 - open; ctx.lineWidth = P.lw; ctx.strokeStyle = F.ink; ctx.lineJoin = 'miter'; ctx.strokeRect(P.x, P.y, P.w, P.h); ctx.restore(); }
  if (on) {
    // the newsreel's own title, over the first picture
    const op = introFilmOpener(L); if (op) { const a = Math.max(0, Math.min(1, (t - 0.3) / 0.4) * Math.min(1, (op - t) / 0.4)); if (a > 0.002) { const u = Math.min(1, Math.max(0, (t - 0.3) / 0.35)), k = 1 + 0.25 * (1 - u) * (1 - u); ctx.save(); ctx.globalAlpha = a; ctx.translate(640, 318); ctx.rotate(-0.02); ctx.scale(k, k);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-470 + 9, -96 + 9, 940, 192); ctx.fillStyle = F.ink; ctx.fillRect(-470, -96, 940, 192); ctx.lineWidth = 3; ctx.strokeStyle = F.year.col; ctx.strokeRect(-460, -86, 920, 172); ctx.strokeRect(-452, -78, 904, 156);
      A.text(ctx, word(F.title.key), 0, -16, '900 78px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', F.year.col, 4); A.text(ctx, word(F.title.sub), 0, 46, '800 19px system-ui,-apple-system,"Segoe UI",sans-serif', '#f3ecd8', 7); ctx.restore(); } }
    // the year, slammed on at the top left over its red shadow, and the heading under it
    const NQ = introNightOf(L), soft = NQ && NQ.yearSoft ? NQ.yearSoft : 0, ty = t - op - ((NQ && NQ.yearAt) || 0);   // (the night pass: a year that comes up late and quietly)
    if (L.year && ty > 0) { const Y = F.year, y = word(L.year), u = Math.min(1, ty / (soft || Y.slam)), k = soft ? 1 : 1 + 0.7 * (1 - u) * (1 - u), a = Math.min(1, ty / (soft || 0.1)) * Math.min(1, (Q.s - t) / F.wordOut); ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = Y.font; const w = ctx.measureText(y).width + 50, h = 110, x0 = P.x + Y.x, y0 = P.y + Y.y;
      ctx.translate(x0 + w / 2, y0 + h / 2); ctx.rotate(-0.03); ctx.scale(k, k); ctx.fillStyle = '#c2402e'; ctx.fillRect(-w / 2 + 9, -h / 2 + 9, w, h); ctx.fillStyle = F.ink; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = Y.col; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
      A.text(ctx, y, 0, 6, Y.font, Y.col, 2); ctx.restore();
      const hd = word(L.head).toUpperCase(), ha = Math.max(0, Math.min(1, (ty - 0.25) / 0.3) * Math.min(1, (Q.s - t) / F.wordOut)); if (ha > 0.002) { ctx.save(); ctx.globalAlpha = ha; ctx.font = F.head.font; try { if ('letterSpacing' in ctx) ctx.letterSpacing = F.head.sp + 'px'; } catch (e) { /* older canvas */ } const hw = ctx.measureText(hd).width + 30, hx = x0 + 4, hy = y0 + h + 16;
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(hx + 4, hy + 4, hw, 34); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(hx, hy, hw, 34); ctx.lineWidth = 3; ctx.strokeStyle = F.ink; ctx.strokeRect(hx, hy, hw, 34); ctx.fillStyle = F.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(hd, hx + 15, hy + 18); ctx.restore(); } }
    // a card's name, and the cruiser's
    if (L.kind === 'card' || L.kind === 'title') { const big = L.kind === 'title', s = word(L.head).toUpperCase(), t0 = big ? slamAt - 0.16 : 0.3, u = Math.max(0, Math.min(1, (t - t0) / (big ? 0.16 : 0.25))), a = u * Math.min(1, (Q.s - t) / F.wordOut); if (a > 0.002) { const k = big ? 1 + 2.2 * (1 - u) * (1 - u) * (1 - u) : 1 + 0.5 * (1 - u) * (1 - u), col = big ? '#ffe45c' : (I.CARD[L.who] || I.CARD.hale)[2]; ctx.save(); ctx.globalAlpha = Math.min(1, a * (big ? 1.6 : 1)); ctx.translate(big ? 640 : F.cap.cardX, big ? 548 : 150); ctx.rotate(big ? -0.015 : -0.02); ctx.scale(k, k); ctx.font = big ? F.name.big : F.name.font; ctx.textAlign = big ? 'center' : 'left'; ctx.textBaseline = 'middle'; try { if ('letterSpacing' in ctx) ctx.letterSpacing = (big ? 10 : 3) + 'px'; } catch (e) { /* older canvas */ }
      if (!big) { const w = ctx.measureText(s).width + 64; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(-22, -52); ctx.lineTo(w - 4, -52); ctx.lineTo(w - 34, 68); ctx.lineTo(-52, 68); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-32, -62); ctx.lineTo(w - 14, -62); ctx.lineTo(w - 44, 58); ctx.lineTo(-62, 58); ctx.closePath(); ctx.fillStyle = F.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.lineJoin = 'miter'; ctx.stroke(); }   // (the name plate: black, edged in their colour)
      ctx.lineJoin = 'round'; ctx.fillStyle = F.ink; ctx.fillText(s, 7, 8); ctx.lineWidth = big ? 16 : 11; ctx.strokeStyle = F.ink; ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore(); } }
    // the narrator's lines, each in its box, in its turn
    const n = L.lines.length, C = F.cap; L.lines.forEach((key, j) => { const a = introFilmLineA(st, j), x = L.kind === 'card' ? C.cardX : P.x + 30, y = L.kind === 'card' ? C.cardY + j * (C.h + C.gap + 4) : L.kind === 'title' ? P.y + 28 + j * (C.h + C.gap) : P.y + P.h - 26 - (n - j) * (C.h + C.gap) + C.gap; introFilmCap(ctx, word(key), x, y, a, L.tone); });
  }
  { const dk = introFilmDark(st); if (dk > 0.002) { ctx.save(); ctx.globalAlpha = dk; ctx.fillStyle = F.night.dark; ctx.fillRect(P.x + P.lw / 2, P.y + P.lw / 2, P.w - P.lw, P.h - P.lw); ctx.restore(); } }   // (the night pass: the dark between two eras, over the picture and its words, inside the panel's border)
  // the gutter: which beat of the fifteen, and the keys (gone as the panel opens)
  if (open >= 1) return true; ctx.save(); ctx.globalAlpha = 1 - open;
  const left = VL + Math.max(0, S.OX - Math.max(0, Math.min(S.OX, +vx || 0))) + F.pips.x, right = 1280 + Math.max(0, Math.min(S.OX, +vx || 0)) - 34;
  F.cards.forEach((q, j) => { ctx.fillStyle = j === st.i && on ? '#c2402e' : 'rgba(13,13,16,' + (j < st.i || !on ? 0.8 : 0.22) + ')'; ctx.fillRect(left + j * (F.pips.w + F.pips.gap), F.pips.y, F.pips.w, F.pips.h); });
  ctx.save(); ctx.font = F.hint.font; ctx.fillStyle = 'rgba(13,13,16,0.72)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(word(F.hint.key), right, 720 - 30);
  if (on && typeof introMusicOn === 'function' && introMusicOn() && INTROMUSIC.creditOn.includes(L.id)) { ctx.textAlign = 'left'; ctx.fillText(word(INTROMUSIC.credit), left, 720 - 14); }   // (the music's credit: the condition of its licence)
  ctx.restore(); ctx.restore();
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
  const due = introFilmDue(ctx, P); if (due && typeof introVoiceLoad === 'function') { try { introVoiceLoad(); } catch (e) { /* the pack is optional */ } }   // (the narrator's clips, if any are recorded)
  return due ? introFilmNew() : null;
}
// update: true while the film has the frame (the scene does nothing else: the stage's clock stands still until the opening's own picture comes up out of the dark). dt in ms
function introFilmFrame(O, dt) {
  const st = O && O.film; if (!st) return false;
  introFilmStep(st, Math.max(0, Math.min(100, +dt || 0)) / 1000);
  try { introFilmSound(st); if (typeof introVoiceFrame === 'function') introVoiceFrame(st); if (typeof introMusicFrame === 'function') introMusicFrame(st); } catch (e) { /* audio is optional */ }
  if (st.phase !== 'cards' && !st.marked) { st.marked = true; introFilmMark(); } // seen: it ran to its end, or Esc ended it
  if (st.over) { introFilmSoundEnd(st); if (typeof introVoiceEnd === 'function') introVoiceEnd(st); if (typeof introMusicEnd === 'function') introMusicEnd(st); O.film = null; return false; }
  const S = OPENSTAGE, m = O.m, v = introFilmVeil(st);
  try {
    if (v.under === 'stage') { if (!st.bare && S.st) { st.bare = true; S.st.ui = 0; } /* (the title's name and doors do not come back for a moment: the cruiser alone comes up out of the dark) */ if (typeof openingPaint === 'function') openingPaint(m, dt); introFilmVeilDraw(m.ctx, v.a); }
    else { S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0; S.build(1); introFilmDraw(m.ctx, st, S.vx); introFilmVeilDraw(m.ctx, v.a); }
    if (m.tex && typeof m.tex.refresh === 'function') m.tex.refresh();
  } catch (e) { introFilmSoundEnd(st); if (typeof introVoiceEnd === 'function') introVoiceEnd(st); if (typeof introMusicEnd === 'function') introMusicEnd(st); O.film = null; return false; } // (a picture that cannot be drawn: no film, the opening goes on)
  return true;
}
if (typeof window !== 'undefined') { window.INTROFILM = INTROFILM; window.INTROART = INTROART; }
