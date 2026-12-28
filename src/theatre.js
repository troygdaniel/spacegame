// ---------- THE THEATRE: the films again, from the title (Troy, 17 Dec 2026: "how do i replay cutscenes? i want to see the new intro.. and in general, id like to see them again"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// A fifth door on the opening's title, CUTSCENES, between Single Mission and Options. It opens a list of every film the game has, in story order: its title, the mission it belongs to and how long it is.
// A film he has not reached yet is a dim row with "?" and nothing else (no spoilers). Enter plays a film with ITS OWN PLAYER, and the film's own keys; when it ends, or is skipped, the list is back.
//
// THE FILMS (THEATRE.films, in story order; a new film is one row here):
//   intro   the intro newsreel (src/introfilm.js). Played by the film's own frame, keys and sound (introFilmFrame, introFilmKey: Enter, Space or Right the next beat, Left the one before, Esc the whole film),
//           with the narrator, the music and the night pass exactly as a new campaign sees them. Always unlocked.
//   pim hale arjun   the memory films (src/memoryfilm.js, src/memorypim.js), which the game does not start yet: their player is their own page (cutscene.html), so the theatre puts that page over
//           the window (&in&play) and takes it away when it says it is over. The keys are that page's own (Space pause, R again, Esc end). Unlocked when the mission before it is won.
// UNLOCKED is read from the save and nothing else: a film after Mission n is unlocked when the save holds a result for that mission (campResultKey(1, n - 1)); the intro always is.
//           The address ?theatre=all unlocks every row (for Troy, who has seen the memory films on their try-out page).
// NOTHING IS SAVED: the theatre reads the save once when it opens and never writes: not the campaign, not the intro film's "seen" mark (the film's state is made already marked), not the story's choices.
// SWITCH  CAMP.flags.theatre, ON. The address ?theatre=0 is the title as it was (four doors). The door is on the opening's title only (src/walkopening.js, CAMP.flags.opening): the films are drawn on its canvas.
// KEYS of the list: Up and Down move between the unlocked rows, Enter or Space plays, Esc goes back to the doors; the pointer lights a row and a click plays it. (src/walkopening.js asks: theatreKey, theatreMove, theatreDown)
//
//   theatreOn() theatreAll()             the switch, and "every row unlocked"
//   theatreDoors()                       the title's doors follow the switch (openingTitleMount asks before the stage is reset)
//   theatreRows(P)                       PURE: what the list shows for a save: [{ id, n, open, title, when, len }]
//   theatreNew(P) theatreStep(T, d)      PURE: the list's state, and the light moved to the next unlocked row
//   theatreOpen(s) theatreKey(s, e) theatreFrame(s, dt) theatreMove(s, x, y) theatreDown(s, x, y)   the Title scene's five lines
const THEATRE = {
  addr: 'theatre', flag: 'theatre',
  door: { id: 'theatre', name: 'scr.theatre.door', sub: 'scr.theatre.door.sub', before: 'options' },   // the door, and the door it stands before
  level: 1,                                    // the level of the save the story's missions are in (Mission n is its slot n - 1)
  page: 'cutscene.html',                       // the memory films' own page
  // after: the mission that must be won (0: none); secs: a memory film's length (the sum of its shots: tests/theatre.mjs holds it to the film's own table)
  films: [
    { id: 'intro', kind: 'intro', name: 'scr.theatre.film.intro', after: 0 },
    { id: 'pim', kind: 'memory', film: 'pim', name: 'scr.theatre.film.pim', after: 1, secs: 98.1 },
    { id: 'hale', kind: 'memory', film: 'hale', name: 'scr.theatre.film.hale', after: 4, secs: 60 },
    { id: 'arjun', kind: 'memory', film: 'arjun', name: 'scr.theatre.film.arjun', after: 5, secs: 70 }
  ],
  keys: { up: ['ArrowUp'], down: ['ArrowDown'], go: ['Enter', 'NumpadEnter', 'Space'], back: ['Escape'] },
  wait: { load: 8, lost: 2 },                  // s a memory film's page may take to load, and s after it loaded that it may take to answer, before the list comes back by itself
  row: { x: 230, y: 150, w: 820, h: 64, gap: 12 },   // the list's rows on the 1280 by 720 frame
  host: null                                   // the memory films' page on the screen (below); a test puts its own here
};
// ---- the switch ----
function theatreAddr() { // what the address says: true, false, 'all', or null when it says nothing
  try { const m = typeof location !== 'undefined' && location && new RegExp('[?&]' + THEATRE.addr + '=([^&#]*)').exec(String(location.search || '')); if (m) return /^all$/i.test(m[1]) ? 'all' : typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; } catch (e) { /* no address: the table's */ }
  return null;
}
function theatreOn() { const a = theatreAddr(); return a !== null ? !!a : typeof campFlag === 'function' && !!campFlag(THEATRE.flag); }
function theatreAll() { return theatreAddr() === 'all'; }
// the title's doors follow the switch: the CUTSCENES door stands before Options while it is on, and is not there while it is off
function theatreDoors() {
  if (typeof OPENSTAGE !== 'object' || !OPENSTAGE || !Array.isArray(OPENSTAGE.DOORS)) return false;
  const D = OPENSTAGE.DOORS, at = D.findIndex(d => d.id === THEATRE.door.id), on = theatreOn();
  if (on && at < 0) { const b = D.findIndex(d => d.id === THEATRE.door.before); D.splice(b < 0 ? D.length : b, 0, { id: THEATRE.door.id, name: THEATRE.door.name, sub: THEATRE.door.sub }); }
  else if (!on && at >= 0) D.splice(at, 1);
  return on;
}
// ---- the list (pure) ----
const theatreWord = (k, v) => (typeof uiText === 'function' ? uiText(k, v) : k);
const theatreWon = (P, n) => !!(P && P.results && typeof P.results === 'object' && P.results[typeof campResultKey === 'function' ? campResultKey(THEATRE.level, n - 1) : THEATRE.level + '.' + n]);
const theatreUnlocked = (F, P) => !(F.after > 0) || theatreAll() || theatreWon(P, F.after);
function theatreSecs(F) { // how long a film is, left alone
  if (F.kind !== 'intro') return +F.secs || 0;
  try { return typeof introFilmSecs === 'function' ? introFilmSecs(typeof introVoiceDur === 'function' ? introVoiceDur : null) : 0; } catch (e) { return 0; }
}
const theatreClock = s => { const n = Math.max(0, Math.round(+s || 0)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
function theatreRows(P) {
  return THEATRE.films.map((F, i) => { const open = theatreUnlocked(F, P);
    return open ? { id: F.id, n: i + 1, open, title: theatreWord(F.name), when: F.after > 0 ? theatreWord('scr.theatre.when.after', { n: F.after }) : theatreWord('scr.theatre.when.start'), len: theatreClock(theatreSecs(F)) }
      : { id: F.id, n: i + 1, open, title: theatreWord('scr.theatre.locked'), when: '', len: '' }; });
}
function theatreNew(P) { const rows = theatreRows(P); return { phase: 'list', rows, sel: Math.max(0, rows.findIndex(r => r.open)), O: null, fr: null, at: null }; }
function theatreStep(T, d) { // the light goes to the next unlocked row that way (none: it stays)
  if (!T || T.phase !== 'list') return T; for (let i = T.sel + d; i >= 0 && i < T.rows.length; i += d) if (T.rows[i].open) { T.sel = i; break; }
  return T;
}
const theatreRowRect = i => { const R = THEATRE.row; return { x: R.x, y: R.y + i * (R.h + R.gap), w: R.w, h: R.h }; };
function theatreRowAt(T, x, y) { for (let i = 0; T && i < T.rows.length; i++) { const r = theatreRowRect(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; } return -1; }
// ---- the memory films' page on the screen: put over the whole window, asked each frame whether it is over, taken away ----
THEATRE.host = {
  open(url) {
    if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function' || !document.body) return null;
    const f = document.createElement('iframe'); if (!f || !f.style) return null;
    f.setAttribute('data-theatre', '1'); f.setAttribute('allow', 'autoplay'); f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;margin:0;z-index:2147483000;background:#0d0d10';
    f.__t0 = Date.now(); f.addEventListener('load', () => { f.__loaded = Date.now(); try { f.contentWindow.focus(); } catch (e) { /* the keys are passed on instead */ } });
    f.src = url; document.body.appendChild(f); return f;
  },
  over(f) { // true: the film has ended (or Esc ended it), or its page never came
    if (!f) return true;
    try { const w = f.contentWindow, st = w && typeof w.__state === 'function' ? w.__state() : null, now = Date.now();
      if (st) return !!st.over; return f.__loaded ? now - f.__loaded > THEATRE.wait.lost * 1000 : now - f.__t0 > THEATRE.wait.load * 1000; } catch (e) { return true; }
  },
  key(f, code) { try { const w = f.contentWindow; w.dispatchEvent(new w.KeyboardEvent('keydown', { code })); } catch (e) { /* its own keys reach it when it has the focus */ } },   // a key pressed while the game's page has the focus is the film's
  close(f) { try { if (f && typeof f.remove === 'function') f.remove(); if (typeof window !== 'undefined' && typeof window.focus === 'function') window.focus(); } catch (e) { /* gone already */ } }
};
// ---- the Title scene's lines ----
const theatreOf = s => (s && Object.prototype.hasOwnProperty.call(s, 'theatre') && s.theatre && Array.isArray(s.theatre.rows) ? s.theatre : null);   // the scene's own list, made by theatreOpen (nothing a scene inherits is taken for it)
const theatreUp = s => !!theatreOf(s);
const theatreQuiet = s => { const T = theatreOf(s); return !!T && T.phase === 'frame'; };   // a memory film is up: the title's far ship hum is not under it (its own page has none; src/audio.js shipBedTitleTick asks)
function theatreOpen(s) { // the CUTSCENES door
  if (!s || theatreOf(s) || !s.openTitle || !theatreOn()) return false;
  let P = null; try { P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; } catch (e) { P = null; }   // (read, never written)
  if (typeof introVoiceLoad === 'function') { try { introVoiceLoad(); } catch (e) { /* the narrator's clips are optional */ } }   // (so the intro's length is the narrator's, and he is ready)
  s.theatre = theatreNew(P);
  if (s.events && typeof s.events.once === 'function') s.events.once('shutdown', () => theatreClose(s));
  return true;
}
function theatreEnd(T) { // whatever is playing stops, at once
  if (!T) return;
  if (T.O && typeof genieIntroLeave === 'function') { try { genieIntroLeave(T.O); } catch (e) { /* the video is optional */ } }
  if (T.O && T.O.film) { const st = T.O.film; try { introFilmSoundEnd(st); if (typeof introVoiceEnd === 'function') introVoiceEnd(st); if (typeof introMusicEnd === 'function') introMusicEnd(st); } catch (e) { /* audio is optional */ } }
  if (T.fr) THEATRE.host.close(T.fr);
  T.O = null; T.fr = null; T.at = null; T.phase = 'list';
}
function theatreClose(s) { if (!theatreOf(s)) return; theatreEnd(s.theatre); s.theatre = null; if (s.input && typeof s.input.setDefaultCursor === 'function') s.input.setDefaultCursor('default'); }
function theatrePlay(s, i) { // the film of row i, with its own player
  const T = theatreOf(s), F = THEATRE.films[i], row = T && T.rows[i]; if (!T || T.phase !== 'list' || !F || !row || !row.open) return false;
  T.sel = i; T.at = F.id;
  if (F.kind === 'intro') {
    if (typeof introFilmNew !== 'function' || typeof introFilmFrame !== 'function') return false;
    T.O = { film: Object.assign(introFilmNew(), { marked: true }), map: null, m: s.openTitle };   // marked: the film's own frame marks it seen once, when it ends; from the list nothing is marked
    if (typeof genieIntroStart === 'function') genieIntroStart(null, T.O);   // the video opening (src/genieintro.js): the list plays the film as a new campaign sees it, video beats and all
    T.phase = 'film'; return true;
  }
  T.fr = THEATRE.host.open(THEATRE.page + '?film=' + encodeURIComponent(F.film) + '&in&play'); if (!T.fr) { T.at = null; return false; }
  T.phase = 'frame'; return true;
}
// a key of the title while the theatre is up: every one is the theatre's (true), so no door under it opens
function theatreKey(s, e) {
  const T = theatreOf(s); if (!T) return false;
  if (!e || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return true;
  const K = THEATRE.keys, has = (a, c) => a.indexOf(c) >= 0, c = e.code;
  if (T.phase === 'film') { if (T.O && T.O.film) introFilmKey(T.O.film, c); return true; }
  if (T.phase === 'frame') { THEATRE.host.key(T.fr, c); return true; }
  if (has(K.back, c)) theatreClose(s); else if (has(K.up, c)) theatreStep(T, -1); else if (has(K.down, c)) theatreStep(T, 1); else if (has(K.go, c)) theatrePlay(s, T.sel);
  return true;
}
// the pointer: true while the theatre is up (the doors under it take nothing). Over an unlocked row it lights it; a click plays it
function theatreMove(s, x, y) {
  const T = theatreOf(s); if (!T) return false;
  const i = T.phase === 'list' ? theatreRowAt(T, x, y) : -1, hot = i >= 0 && T.rows[i].open; if (hot) T.sel = i;
  if (s.input && typeof s.input.setDefaultCursor === 'function') s.input.setDefaultCursor(hot ? 'pointer' : 'default');
  return true;
}
function theatreDown(s, x, y) {
  const T = theatreOf(s); if (!T) return false;
  if (T.phase === 'list') { const i = theatreRowAt(T, x, y); if (i >= 0 && T.rows[i].open) theatrePlay(s, i); }
  return true;
}
// the frame: true while the theatre has the title's picture (the list, or a film). dt in ms
function theatreFrame(s, dt) {
  const T = theatreOf(s); if (!T) return false;
  if (!s.openTitle || !theatreOn()) { theatreClose(s); return false; }
  if (T.phase === 'film') { if (T.O && T.O.film && (T.O.film.genie && typeof genieIntroFrame === 'function' ? genieIntroFrame(T.O, dt) : introFilmFrame(T.O, dt))) return true; theatreEnd(T); }   // the film's own frame: its clock, its picture, its sound; over (or Esc): the list
  if (T.phase === 'frame' && THEATRE.host.over(T.fr)) theatreEnd(T);
  theatrePaint(s.openTitle, T, dt);
  return true;
}
// ---- the picture: the title's own sky and cruiser, dimmed, with the list over them (the name and the doors are not drawn while it is up) ----
function theatrePaint(m, T, dt) {
  const S = OPENSTAGE; if (!m || !m.ctx || !S.st) return;
  S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0;
  S.build(1); S.tick(dt); S.st.ui = 0; S.draw(m.ctx); theatreDraw(m.ctx, T);
  if (m.tex && typeof m.tex.refresh === 'function') m.tex.refresh();
}
function theatreDraw(ctx, T) {
  const S = OPENSTAGE, A = OPENART, W = theatreWord, mono = 'ui-monospace,Menlo,monospace', sans = 'system-ui,-apple-system,Segoe UI,sans-serif';
  const put = (s, x, y, font, col, align, sp) => { ctx.save(); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; try { if (sp != null && 'letterSpacing' in ctx) ctx.letterSpacing = sp + 'px'; } catch (e) { /* an older canvas: no spacing */ } ctx.fillText(s, x, y); ctx.restore(); };
  S.tf(ctx, 1, 0, 0); ctx.save();
  ctx.fillStyle = 'rgba(2,5,11,0.74)'; ctx.fillRect(-S.OX, 0, 1280 + 2 * S.OX, 720);
  // the heading, where the title's name is
  ctx.fillStyle = 'rgba(56,225,255,0.6)'; ctx.fillRect(440, 24, 400, 1.5); ctx.fillRect(440, 92, 400, 1.5); ctx.fillStyle = '#ffb454'; ctx.fillRect(440, 23.5, 22, 2.5); ctx.fillRect(818, 91.5, 22, 2.5);
  A.text(ctx, W('scr.theatre.head').split('').join(' '), 640, 52, '600 30px ' + mono, '#9fefff', 5);
  A.text(ctx, W('scr.theatre.sub').toUpperCase(), 640, 78, '600 11.5px ' + mono, '#ffb454', 3);
  T.rows.forEach((r, i) => {
    const b = theatreRowRect(i), lit = r.open && i === T.sel, my = b.y + b.h / 2;
    if (lit) A.glow(ctx, b.x + b.w / 2, b.y + b.h + 6, 420, 26, '#ff9a3a', 0.4);
    A.rr(ctx, b.x, b.y, b.w, b.h, 11);
    if (lit) { const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#ffd690'); g.addColorStop(0.6, '#f7a244'); g.addColorStop(1, '#b8601e'); ctx.fillStyle = g; } else ctx.fillStyle = r.open ? 'rgba(26,74,88,0.94)' : 'rgba(14,34,42,0.55)';
    ctx.fill();
    if (r.open) { ctx.fillStyle = lit ? 'rgba(255,250,230,0.55)' : 'rgba(190,255,248,0.35)'; ctx.fillRect(b.x + 12, b.y + 1, b.w - 24, 2); }
    const ink = lit ? '#2a1202' : r.open ? '#d8f6ff' : 'rgba(150,190,200,0.4)', soft = lit ? '#4a2606' : r.open ? '#8fc4d2' : 'rgba(150,190,200,0.3)';
    put(String(r.n), b.x + 34, my + 1, '700 20px ' + mono, soft, 'center');
    put(r.title, b.x + 72, my + 1, '700 19px ' + mono, ink, 'left', r.open ? 1.5 : 0);
    if (r.open) { put(r.when, b.x + b.w - 110, my + 1, '600 14px ' + sans, soft, 'right', 0.5); put(r.len, b.x + b.w - 28, my + 1, '700 17px ' + mono, ink, 'right'); }
  });
  const foot = theatreRowRect(T.rows.length).y + 14;
  if (T.rows.some(r => !r.open)) A.text(ctx, W('scr.theatre.more'), 640, foot, '600 13px ' + sans, '#8fc4d2', 0.5);
  A.text(ctx, W('scr.theatre.hint'), 640, 690, '600 12.5px ' + sans, '#cfe6f4', 1.5);
  ctx.restore();
}
if (typeof window !== 'undefined') window.THEATRE = THEATRE;
