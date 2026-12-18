// ---------- THE INTRO FILM'S MUSIC (Troy, 16 Dec 2026: "love the intro.. is there free music we can add?"; he picked the track; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// THE CREDIT IS THE PRICE of both pieces: 'Legionnaire' and 'Titan' by Scott Buckley, released under CC BY 4.0, www.scottbuckley.com.au. It is drawn under the first picture and under "nineteen years later"
// (intro.music.credit) and written in music/README.md and THIRD-PARTY.md; keep them all.
// THREE CUTS, each its own file so that a key can jump anywhere:
//   reel   Legionnaire from 1:14.8, on a bar, to its end, under the whole newsreel (2060 to 2200). Its last chord lands about when the peace does, so it ENDS by itself
//   cards  Titan from its start ("2219 .. do we need another piece .. titan perhaps?"): eleven seconds of almost nothing under "nineteen years later", then its cellos come in as Hale's card does, and it grows card by card
//   name   Titan's last great chord, with the swell before it (lead s): it starts in the last shot so that the chord falls exactly where her name SLAMS on, and rings out over the opening
// A track goes well under the narrator while he speaks, comes up slowly between his lines, and fades when its beats are over, wherever a key has jumped to; Left brings it back. While they play the film's own notes and
// drums are left out; the sounds under the pictures stay (introMusicKeeps).
// THE NIGHT PASS (17 Dec 2026, CAMP.flags.intronight; src/introfilm.js INTROFILM.night.duck): a track stays under him across the short gap between two lines of a beat (introFilmDucked), and comes up after the beat's last.
// Honoured: the game's volume and mute (the master gain), the effects' level, ?introsound=0. ?intromusic=0: no tracks, the film's own notes as before. A file that does not load: the same.
const INTROMUSIC = {
  addr: 'intromusic', on: true, credit: 'intro.music.credit', creditOn: ['drones', 'now'],
  tracks: {
    reel: { file: 'music/legionnaire-cut.mp3', level: 0.5, duck: 0.28, lift: { war: 1.2, ceres: 1.25, stenton: 1.2 }, fade: 1.1 },
    cards: { file: 'music/titan-cards.mp3', level: 0.75, duck: 0.2, fade: 0.7 },
    name: { file: 'music/titan-name.mp3', level: 0.5, duck: 0.4, fade: 0.25, lead: 2.5, ring: 2.4 }      // ring: s (time constant) it takes to go once the film has ended by itself
  },
  // (the ducks: Troy, 16 Dec, on 0.36, 0.45 and 0.6: "the music is a bit too loud for the voice over")
  // THE CROSSING INTO NOW (Troy, 17 Dec 2026: the "19 years later" crossover "doesnt feel right.. too sudden" / "not enough of crossfade music?"): Titan comes in softly under the last `pre` s of the peace, so
  // its quiet start is already there when the picture dissolves to 2219, and the newsreel's last chord rings out across that dissolve (`tail` s, a time constant) instead of going in 1.1 s
  cross: { from: 'peace', to: 'now', pre: 5, soft: 0.45, tail: 3 },
  up: 0.9, down: 0.12,                                                       // s (time constants) to come up between lines, and to go under him
  bad: false
};
function introMusicOn() {
  if (INTROMUSIC.bad || typeof Audio !== 'function' || (typeof introFilmSoundOn === 'function' && !introFilmSoundOn())) return false;
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROMUSIC.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address */ }
  return !!INTROMUSIC.on;
}
const introMusicTrack = L => (!L ? null : L.tone === 'reel' ? 'reel' : L.kind === 'title' ? 'name' : 'cards');   // which cut a beat has
// when in the last beat the swell starts: its chord falls on the slam (the second line and INTROFILM.slam more), wherever the voice has put it
const introMusicSwell = st => { const at = introFilmP(st).at; return Math.max(0, at[at.length - 1] + INTROFILM.slam - INTROMUSIC.tracks.name.lead); };
// how loud each cut should be now, 0 to 1 (pure)
function introMusicLevel(st, id) {
  const K = INTROMUSIC.tracks[id], L = st ? introFilmCard(st) : null, X = INTROMUSIC.cross;
  if (L && id === 'cards' && st.phase === 'cards' && L.id === X.from && st.t >= introFilmP(st).s - X.pre) return K.level * X.soft * (introFilmDucked(st) ? K.duck : 1);   // (the crossing: Titan under the peace's last seconds)
  if (!L || introMusicTrack(L) !== id) return 0;
  if (st.phase !== 'cards') return id === 'name' && st.how !== 'skip' ? K.level : 0;     // (the film ended by itself: her chord rings on)
  if (id === 'name' && st.t < introMusicSwell(st)) return 0;
  return K.level * ((K.lift && K.lift[L.id]) || 1) * (introFilmDucked(st) ? K.duck : 1);
}
// which of a beat's own notes still sound under a track: the sounds of the pictures, the slip-drive's crack, and the blow of her name
const introMusicKeeps = (id, n) => !!(n.nz || n.fx || (n.hit && (id === 'slip' || id === 'longhaul')));
const introMusicCovers = L => !!L && introMusicOn();
function introMusicMake(st, id) { // a cut's player, made a beat early so that it starts at once
  const M = INTROMUSIC, el = new Audio(M.tracks[id].file), g = AC.createGain(); el.preload = 'auto'; g.gain.value = 0.0001; AC.createMediaElementSource(el).connect(g); g.connect(AUD.master);
  el.onerror = () => { M.bad = true; };   // (no file: the next beat has its own notes again)
  return (st.mus[id] = { el, g, to: 0, off: 0 });
}
function introMusicDrop(st, id, m, wait) { clearTimeout(m.off); m.off = setTimeout(() => { try { m.el.pause(); m.el.onerror = null; m.el.removeAttribute('src'); m.el.load(); m.g.disconnect(); } catch (e) { /* gone */ } }, wait); delete st.mus[id]; }
function introMusicFrame(st) { // every frame of the film
  const M = INTROMUSIC; if (!introMusicOn() || typeof audioReady !== 'function' || !audioReady()) return false;
  st.mus = st.mus || {}; const k = typeof fxScale === 'function' ? fxScale() : 1, next = INTROFILM.cards[Math.min(st.i + 1, INTROFILM.cards.length - 1)];
  Object.keys(M.tracks).forEach(id => {
    const K = M.tracks[id], to = introMusicLevel(st, id) * k; let m = st.mus[id];
    if (!m) { if (st.phase !== 'cards' || (introMusicTrack(introFilmCard(st)) !== id && introMusicTrack(next) !== id)) return; m = introMusicMake(st, id); }
    if (Math.abs(to - m.to) < 1e-4) return;
    const now = AC.currentTime, first = m.to === 0, go = id === 'reel' && st.phase === 'cards' && introFilmCard(st).id === M.cross.to ? M.cross.tail : K.fade;   // (the crossing: the newsreel rings out slowly)
    m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(Math.max(0.0001, to), now, to > m.to ? (first ? (id === 'cards' && introFilmCard(st).id === M.cross.from ? M.up : 0.12) : M.up) : to > 0 ? M.down : go); m.to = to;
    if (to > 0) { clearTimeout(m.off); m.off = 0; if (m.el.paused && !m.el.ended) { const p = m.el.play(); if (p && p.catch) p.catch(() => {}); } }
    else if (id === 'name') introMusicDrop(st, id, m, K.fade * 5000);                    // (it always starts from its swell: the next time is a new player)
    else { clearTimeout(m.off); m.off = setTimeout(() => { try { m.el.pause(); } catch (e) { /* gone */ } }, go * 5000); }
  });
  return true;
}
function introMusicEnd(st) { // the film is over, or could not be drawn: everything goes and lets go of its file; her chord rings out when the film ended by itself
  if (!st || !st.mus) return;
  Object.keys(st.mus).forEach(id => { const m = st.mus[id], ring = id === 'name' && m.to > 0 && st.how !== 'skip', tc = ring ? INTROMUSIC.tracks.name.ring : 0.12;
    try { const now = AC.currentTime; m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(0.0001, now, tc); } catch (e) { /* gone */ }
    introMusicDrop(st, id, m, tc * 5000); });
  st.mus = null;
}
if (typeof window !== 'undefined') window.INTROMUSIC = INTROMUSIC;
