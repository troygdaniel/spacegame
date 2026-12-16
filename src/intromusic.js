// ---------- THE INTRO FILM'S MUSIC (Troy, 16 Dec 2026: "love the intro.. is there free music we can add?"; he picked the track; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// 'Legionnaire' by Scott Buckley, released under CC BY 4.0, www.scottbuckley.com.au. THE CREDIT IS THE PRICE: it is drawn under the first picture (intro.music.credit) and written in music/README.md; keep both.
// The file is a cut of the track (from 1:14.8, on a bar, to its end): its last chord lands about when the peace does, so the music ENDS by itself and "nineteen years later" begins in the quiet.
// It plays under the whole newsreel (the beats with tone 'reel') and fades at "now", wherever a key has jumped to; Left from there brings it back where it was. It goes well under the narrator while he speaks, comes
// up slowly between his lines, and stands a little taller at the war. While it plays the film's own notes and drums are left out; the sounds under the pictures stay (introMusicKeeps).
// Honoured: the game's volume and mute (the master gain), the effects' level, ?introsound=0. ?intromusic=0: no track, the film's own notes as before. A file that does not load: the same.
const INTROMUSIC = {
  addr: 'intromusic', on: true,
  file: 'music/legionnaire-cut.mp3', credit: 'intro.music.credit',
  level: 0.5, lift: { war: 1.2, ceres: 1.25, stenton: 1.2 }, duck: 0.36,     // of the track as it is; duck: while the narrator speaks
  up: 0.9, down: 0.12, fade: 1.1,                                            // s (time constants) to come up between lines, to go under him, and to go at "now"
  bad: false
};
function introMusicOn() {
  if (INTROMUSIC.bad || typeof Audio !== 'function' || (typeof introFilmSoundOn === 'function' && !introFilmSoundOn())) return false;
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + INTROMUSIC.addr + '=([^&#]*)').exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address */ }
  return !!INTROMUSIC.on;
}
// how loud the track should be now, 0 to 1 (pure): nothing outside the newsreel
function introMusicLevel(st) {
  const L = st && st.phase === 'cards' ? introFilmCard(st) : null; if (!L || L.tone !== 'reel') return 0;
  return INTROMUSIC.level * (INTROMUSIC.lift[L.id] || 1) * (st.ducked ? INTROMUSIC.duck : 1);
}
// which of a beat's own notes still sound under the track: the sounds of the pictures, and the slip-drive's crack
const introMusicKeeps = (id, n) => !!(n.nz || n.fx || (n.hit && id === 'slip'));
const introMusicCovers = L => !!L && L.tone === 'reel' && introMusicOn();
function introMusicFrame(st) { // every frame of the film
  const M = INTROMUSIC; let m = st.mus; const want = introMusicLevel(st);
  if (!m) {
    if (!(want > 0) || !introMusicOn() || typeof audioReady !== 'function' || !audioReady()) return false;
    const el = new Audio(M.file), g = AC.createGain(); el.preload = 'auto'; g.gain.value = 0.0001; AC.createMediaElementSource(el).connect(g); g.connect(AUD.master);
    el.onerror = () => { M.bad = true; };   // (no file: the next beat has its own notes again)
    m = st.mus = { el, g, to: -1, off: 0 };
  }
  const k = typeof fxScale === 'function' ? fxScale() : 1, to = want * k;
  if (Math.abs(to - m.to) > 1e-4) {
    const now = AC.currentTime; m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(Math.max(0.0001, to), now, to > m.to ? (m.to < 0 ? 0.25 : M.up) : want > 0 ? M.down : M.fade); m.to = to;
    if (to > 0) { clearTimeout(m.off); m.off = 0; if (m.el.paused && !m.el.ended) { const p = m.el.play(); if (p && p.catch) p.catch(() => {}); } }
    else { clearTimeout(m.off); m.off = setTimeout(() => { try { m.el.pause(); } catch (e) { /* gone */ } }, M.fade * 5000); }
  }
  return true;
}
function introMusicEnd(st) { // the film is over, or could not be drawn: the track goes quickly and lets go of its file
  const m = st && st.mus; if (!m) return; st.mus = null; clearTimeout(m.off);
  try { const now = AC.currentTime; m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(0.0001, now, 0.12); } catch (e) { /* gone */ }
  setTimeout(() => { try { m.el.pause(); m.el.onerror = null; m.el.removeAttribute('src'); m.el.load(); m.g.disconnect(); } catch (e) { /* gone */ } }, 700);
}
if (typeof window !== 'undefined') window.INTROMUSIC = INTROMUSIC;
