// ---------- Radio SCENES of Mission 1's new story: lines with speakers, played in order with recorded voices, over a camera that shows them (cards space-game-m1-hail, step 2; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// A scene is a list of lines { who, text, gap?, view?, do? } and pauses { pause: s, view?, do? }. The engine shows the speaker's name (in the speaker's colour, with the radio icon by it) and the words over the flight, marks the SHIP that is
// talking (a ring and the radio icon over it, kept on the screen's edge when the ship is out of the picture), plays the line's recording THROUGH THE GAME'S RADIO (src/radiofx.js: the snap and clicks that open a transmission, the
// band and a little grit and hiss on the voice, the click and tone that close it; the merc channel is rougher) and goes on when the line is over: a line's own `gap` (seconds of silence after the one before it ends; NEGATIVE: it breaks in
// over that one, which is stopped dead at the moment the new voice starts, mid-word) or the default; a line with no recording is held as long as it takes to read. The silence at the start and end of every recording is trimmed when it is
// decoded, so a gap is a gap and a cut-in lands in the word, not in a tail of quiet. The flight does not stop. Enter skips the whole scene of a cinematic (over the flight Enter is the order key: a radio scene is only heard). The voices are Troy's recordings in an untracked folder, m1voices/ (never committed): m1voices/index.js says
// window.M1AUDIO = { 'Speaker|line': 'file.mp3' }; they are fetched and decoded in the browser (no new audio file, none generated, nothing sent anywhere); a missing folder, file or a context that is not running yet is never a stall: the line is held
// as long as it takes to read. THE CAMERA (m1camFrame; the wheel and - / = zoom during the scene, paused too: what they change is kept as a share of every shot's zoom): the story (src/m1story.js) sets C.m1cam { on, x, y, z, pan } (the shot of the line that is up) and the camera leaves the ship he flies, glides there at that speed and zooms, then glides home when it is cleared. THE BARS (m1cineFrame): while C.m1cine.on the letterbox bars slide in and the page's HUD fades (the scene's own HUD is hidden by hudHides).
//   m1sceneStart(scene, def)   begins a scene on the flight scene: def { id, lines }; false when one is already playing          m1sceneFrame(scene, ms)   once a frame: the camera, the clock, the lines, the voices, the words, the marks
//   m1sceneSkip(scene)         ends it at once (the recordings stop; def.skipped)                                                m1sceneKey(scene, e)      Enter skips, Space pauses, the arrows step, R replays; true when it used the key
//   m1scenePause(scene, on)    Space: the whole flight is held where it is (the world, the clock, the voices; the words stay up and a label says which line and which shot); again and the line that was speaking is said again from its start
//   m1sceneStep(scene, d)      Left and Right: pauses, and moves to the line before or after, its words and its shot (the camera goes there; the world stays held)        m1sceneReplay(scene)   R: this line again, from the start of its shot, and the scene runs on
//   m1sceneEnd(scene)          takes the words and the voices away and tells the battle (C.m1scene.done)                          m1scenePrep(lines)        asks for the index and decodes the recordings of these lines (once each)
//   m1sceneRead(line)          PURE: seconds a line is held with no recording (a second and a bit, and the time to read it)       m1sceneTrim(d, rate)      PURE: [from, to) of the sound in a channel, with a little air round it
const M1SCENE = { base: 'm1voices/', gap: 0.15, tail: 0.18, waitLoad: 1.5, read: { base: 1.2, perChar: 0.055 }, trim: { rel: 0.05, floor: 0.004, pre: 0.03, post: 0.05 }, merc: 1.5, pan: { out: 1.8, back: 3.2 }, bar: 92, swallow: ['KeyC', 'Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'], keys: ['Enter', 'NumpadEnter'], own: ['Space', 'ArrowLeft', 'ArrowRight', 'KeyR'], bufs: {}, pend: {}, bad: {},
  color: { Hale: '#ffd166', Noor: '#6ee7ff', Pim: '#8ff0a4', Arjun: '#c9a3ff', Vance: '#ff9f6e', Blake: '#ffb4a2', Miner: '#d9b38c', Mercs: '#ff5c7a', President: '#ffffff', Sato: '#f0c987', Foreman: '#d9b38c', Ceres: '#9fe9ff', Raider: '#ff5c7a' } };
const m1sceneRead = line => M1SCENE.read.base + M1SCENE.read.perChar * String((line && line.text) || '').length;
function m1sceneTrim(d, rate) { // the sound in a channel: from the first sample over a share of the loudest to the last, and a little air each side
  const n = d ? d.length : 0; if (!n) return [0, 0];
  let peak = 0; for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
  const T = M1SCENE.trim, th = Math.max(T.floor, peak * T.rel); let a = 0, b = n - 1;
  while (a < b && Math.abs(d[a]) < th) a++;
  while (b > a && Math.abs(d[b]) < th) b--;
  return [Math.max(0, a - Math.round(T.pre * rate)), Math.min(n, b + 1 + Math.round(T.post * rate))];
}
function m1sceneIndex() { // window.M1AUDIO, asked for once (a script tag: the folder is a plain folder of files, and a missing one is only a 404 and no voices)
  if (typeof window === 'undefined') return null;
  if (window.M1AUDIO) return window.M1AUDIO;
  if (!M1SCENE.asked && typeof document !== 'undefined' && document.createElement) { M1SCENE.asked = true; try { const s = document.createElement('script'); s.src = M1SCENE.base + 'index.js'; s.onerror = () => { M1SCENE.bad.index = true; }; document.head.appendChild(s); } catch (e) { M1SCENE.bad.index = true; } }
  return null;
}
async function m1sceneLoad(file) { // one recording: fetched, decoded on the game's audio context, trimmed of its silence, kept
  if (M1SCENE.bufs[file] || M1SCENE.pend[file] || M1SCENE.bad[file] || typeof fetch !== 'function' || typeof audioReady !== 'function' || !audioReady()) return;
  M1SCENE.pend[file] = true;
  try {
    const res = await fetch(M1SCENE.base + file); if (!res.ok) throw new Error('missing');
    const buf = await AC.decodeAudioData(await res.arrayBuffer()), r = m1sceneTrim(buf.getChannelData(0), buf.sampleRate), out = AC.createBuffer(buf.numberOfChannels, Math.max(1, r[1] - r[0]), buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).set(buf.getChannelData(c).subarray(r[0], r[1]));
    M1SCENE.bufs[file] = out;
  } catch (e) { M1SCENE.bad[file] = true; }
  delete M1SCENE.pend[file];
}
function m1scenePrep(lines) { const A = m1sceneIndex(); if (!A || !lines) return false; lines.forEach(l => { const f = l && l.who ? A[l.who + '|' + l.text] : null; if (f) m1sceneLoad(f); }); return true; }
// the radio: the game's own (src/radiofx.js) with two channels of the story's own put in its table when it is first used: the merc channel (a burst of static and a click, rougher) and the break-in (one click, no tone: a voice that cuts in does not wait for a tone)
function m1sceneCues() {
  if (typeof RADIOFX !== 'object' || M1SCENE.cued) return; M1SCENE.cued = true;
  if (!RADIOFX.cues.mercs) RADIOFX.cues.mercs = { open: [['static', 0.1], ['click', 900]], close: [['click', 900], ['static', 0.07]] };
  if (!RADIOFX.cues.cut) RADIOFX.cues.cut = { open: [['click', 1400]], close: typeof radiofxStyleL === 'function' ? radiofxStyleL().close : [['click', 1400]] };
}
function m1sceneStrength(line) { const on = typeof CAMP === 'object' && CAMP.flags && CAMP.flags.radiofx, k = on && CAMP.radio ? +CAMP.radio.strength || 0 : 0; return line && (line.who === 'Mercs' || line.who === 'Raider') ? Math.min(1, k * M1SCENE.merc) : k; }
const m1sceneWho = (line, cut) => cut ? 'cut' : String((line && line.who) || '').toLowerCase();
// the sound, one door (a test puts its own here): ready(file) a recording is decoded; loading(file) it is on its way; lead(line, cut) the seconds of the radio's opening before the voice; play(file, line, cut) starts it -> { stop(), lead, dur } or null
M1SCENE.io = {
  ready: file => !!M1SCENE.bufs[file], loading: file => !!M1SCENE.pend[file],
  lead(line, cut) { if (typeof radiofxPlan !== 'function') return 0; m1sceneCues(); const p = radiofxPlan(m1sceneWho(line, cut), m1sceneStrength(line)); return p && !p.off ? p.lead : 0; },
  play(file, line, cut) {
    const b = M1SCENE.bufs[file]; if (!b || typeof AC === 'undefined' || !AC || AC.state !== 'running' || typeof radiofxPlay !== 'function') return null; // (no sound before the first key or click: the line is held as long as it takes to read)
    m1sceneCues();
    try { const fx = radiofxPlay(AC, (typeof AUD === 'object' && AUD.master) || AC.destination, b, m1sceneWho(line, cut), m1sceneStrength(line)); return { stop: () => fx.stop(), lead: fx.plan && !fx.plan.off ? fx.plan.lead : 0, dur: b.duration }; } catch (e) { return null; }
  }
};
const m1sceneSubY = low => low ? H - M1SCENE.bar - 8 - 48 : 134; // the middle of the words' band: low, its foot is a little over the lower bar; high (a radio scene over the flight and its HUD), under the goal panel
// The box over the flight sits lower when the goal panel has its second line (the hint), so the panel's lower edge is not over it (Troy, 12 Dec 2026; critic row polish-12dec 9): M1SCENE_DROP px. ?talkdrop=0 keeps it where it was.
const M1SCENE_DROP = 38; // (h28, 13 Dec 2026: 26 left the panel's last 6 px over the box at 1280 by 633; the panel with its hint row ends 110 px down, the box's top is now at 116. The box follows the row while a line is up: avbFollow, src/avatarboxdraw.js)
// THE BOX OVER THE FLIGHT STANDS AT THE FOOT OF THE SCREEN (Troy, 17 Dec 2026, playing: "should that be below.. on the bottom?"; yes to: at the bottom, just above Hale's bars, about half as wide, the portrait and the small ship camera kept).
// Its foot is M1SCENE_FOOT.gap px over the top of the bar block of the ship he flies (src/camphealth.js campHealthGeom), or over the docking panel that stands on that block while it is up (src/campdock0draw.js campDock0PanelRect);
// it is as wide as its line (never under `min`, never over `max`: a long line wraps to two or three rows) and stands in the middle. ?talkfoot=0 puts it back at the top, under the goal panel, as it was. Picture only.
//   m1sceneFootOn()             the switch       m1sceneFootY(scene, h)   the middle of a band h px high that stands there       m1sceneTextW(txt, px)   how wide the words that are up are, px
const M1SCENE_FOOT = { gap: 10, h: 96, min: 300, max: 600, top: 110, cam: 120, px: 0.61 }; // top: its top is never over this (the goal panel ends there); cam: the ship camera's width beside it (it was 164); px: a letter's width as a share of the type's size, where the page cannot measure
function m1sceneFootOn() { try { if (typeof location === 'object' && location && /[?&]talkfoot=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) return false; } catch (e) { /* no address */ } return true; }
function m1sceneFootY(scene, h) {
  const K = M1SCENE_FOOT, hh = h > 0 ? h : K.h; let top = H - 120;
  try { if (typeof campHealthGeom === 'function') top = campHealthGeom(typeof campHealthSize === 'function' ? campHealthSize() : 1, 'left').y; } catch (e) { /* no bars */ }
  try { const C = scene && scene.camp; if (C && typeof campSpeechLow === 'function' && campSpeechLow(C)) { // LOW ON THE SCREEN (Troy, 18 Dec 2026, src/campspeechlow.js): his bars are not drawn (the crew tabs have them), and the box stands over the row of the edge pills at the foot of the window; over the target's bars where a battle has them
    top = campSpeechLowTop(scene);
    if (typeof campTBarsOn === 'function' && campTBarsOn(C) && typeof campTBarsGeom === 'function') top = Math.min(top, campTBarsGeom(typeof campHealthSize === 'function' ? campHealthSize() : 1).y);
  } } catch (e) { /* as it was */ }
  try { const D = scene && scene.juice && scene.juice.dock0, M = D && D.on && typeof campDock0Panel === 'function' && typeof campDock0PanelRect === 'function' ? campDock0Panel(scene.camp) : null; if (M && M.rows) top = Math.min(top, campDock0PanelRect(M.rows.length).y); } catch (e) { /* no docking panel */ }
  return Math.max(K.top + hh / 2, top - K.gap - hh / 2);
}
function m1sceneTextW(txt, px) { // the width of the words a text object has up: the page's own measure, or the longest row's letters where there is none (a stand-in in a test)
  const w = txt ? +txt.width : 0; if (w > 0) return Math.ceil(w);
  const rows = String((txt && txt.text) || '').split('\n'); return Math.ceil(Math.max(0, ...rows.map(r => r.length)) * (px > 0 ? px : 21) * M1SCENE_FOOT.px);
}
function m1sceneSubYNow(scene, S, h) {
  if (S && S.low === true && scene && typeof campSpeechLow === 'function' && campSpeechLow(scene.camp)) return campSpeechLowCineY(h); // IN A CINEMATIC (Troy, 18 Dec 2026): its foot a small gap over the lower bar, where the bar is in this window (src/campspeechlow.js)
  const base = S && S.low === false ? m1sceneSubY(false) : (S && S.sy) || m1sceneSubY(true); if (!S || S.low !== false) return base;
  if (m1sceneFootOn()) return m1sceneFootY(scene, h);
  try { if (typeof location === 'object' && location && /[?&]talkdrop=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) return base; } catch (e) { /* no address */ }
  let hint = null; try { hint = scene && scene.camp && typeof campPageHudHint === 'function' ? campPageHudHint(scene.camp) : null; } catch (e) { hint = null; }
  return hint && hint.text ? base + M1SCENE_DROP : base;
}
// THE PLAIN BAND (a speaker with no portrait: the miner, the mercenaries) FOLLOWS ITS PLACE TOO (15 Dec 2026, a screen walk): it stayed at its first height when the goal panel had its hint row, and the panel lay over the speaker's name. Over the flight it now goes down by the same drop as the box
// with a portrait, also when the row comes up while the line is on, and is as wide as the room between the side panels (scene.pageCols: src/camppagehud.js campPageHudCols, null with ?talkroom=0: the band is where it was). fresh: a line has begun. Picture only.
function m1sceneBandRect(sy, room) { const x0 = room ? Math.max(W / 2 - 410, room.l + 8) : W / 2 - 410, w = room ? Math.max(600, Math.min(W / 2 + 410, room.r - 8) - x0) : 820; return { x: x0 + w / 2, y: sy, w, h: 96, nameY: sy - 36, wordsY: sy - 22, wrap: w - 40 }; }
function m1sceneBandFollow(scene, S, fresh) {
  if (!scene || !S || S.low !== false || !S.cur || (S.av && S.av.on) || typeof avbRoom !== 'function') return false;
  if (m1sceneFootOn()) { // at the foot of the screen (17 Dec 2026): as wide as its words, in the middle, over his bars; the side panels at the top are nothing to it
    const K = M1SCENE_FOOT, most = typeof campCapWideOn === 'function' && campCapWideOn() && typeof campSpeechLow === 'function' && campSpeechLow(scene.camp) ? Math.max(K.max, campCapWideMax(scene)) : K.max, wrap = most - 40; if (!S.band || typeof S.band.setPosition !== 'function' || !S.name || typeof S.name.setPosition !== 'function' || !S.txt || typeof S.txt.setPosition !== 'function') return false; // (a stand-in scene in a test)
    if (fresh || !(S.footW > 0)) { if (S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(wrap); S.footW = Math.max(K.min, Math.min(most, Math.max(m1sceneTextW(S.txt, 21), m1sceneTextW(S.name, 13) + 60) + 40)); } // (most: the caption may use the width, Troy, 23 Dec 2026: src/campspeechlow.js campCapWideMax)
    const y = m1sceneSubYNow(scene, S, K.h), B = { x: W / 2, y, w: S.footW, h: K.h, nameY: y - 36, wordsY: y - 22, wrap }, was = fresh ? null : S.bandAt; if (was && was.x === B.x && was.y === B.y && was.w === B.w) return false;
    S.bandAt = B; S.sy = B.y; S.band.setPosition(B.x, B.y); if (S.band.setDisplaySize) S.band.setDisplaySize(B.w, B.h); S.name.setPosition(B.x, B.nameY); S.txt.setPosition(B.x, B.wordsY);
    return true;
  }
  const room = avbRoom(scene.pageCols, fresh ? null : S.room); S.room = room; if (!room) return false;
  const B = m1sceneBandRect(m1sceneSubYNow(scene, S), room), was = fresh ? null : S.bandAt; if (was && was.x === B.x && was.y === B.y && was.w === B.w) return false;
  S.bandAt = B; S.sy = B.y; S.band.setPosition(B.x, B.y); S.band.setDisplaySize(B.w, B.h); S.name.setPosition(B.x, B.nameY); S.txt.setPosition(B.x, B.wordsY); if (S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(B.wrap);
  return true;
}
function m1sceneStart(scene, def) {
  if (!scene || !def || !scene.add || scene.m1s) return false;
  if (scene.camp) scene.camp.m1engine = true; // (the story's watchdog gives a scene that has an engine its own time)
  const S = scene.m1s = { def, lines: def.lines.slice(), i: -1, t: 0, cur: null, cutting: null, nextAt: 0.2, over: false, loaded: false, paused: false, held: false, again: false };
  m1scenePrep(def.lines);
  const low = S.low = !!(scene.camp && scene.camp.m1cine && scene.camp.m1cine.on), sy = S.sy = low ? (typeof campSpeechLow === 'function' && campSpeechLow(scene.camp) ? campSpeechLowCineY(96) : m1sceneSubY(true)) : m1sceneSubYNow(scene, S); // (over the flight it is at the foot of the screen since 17 Dec 2026: m1sceneFootY) in a cinematic the words sit low, just over the lower bar (Troy, 7 Dec 2026: off the ships); over the flight, with its HUD, they sit under the goal panel at the top
  S.band = scene.add.rectangle(W / 2, sy, 820, 96, 0x02060d, 1).setScrollFactor(0).setDepth(59).setAlpha(0);
  S.name = scene.add.text(W / 2, sy - 36, '', uiFont(13, '#ffffff', { stroke: '#02060d', strokeThickness: 3, fontStyle: 'bold' })).setOrigin(0.5).setScrollFactor(0).setDepth(60).setAlpha(0);
  S.txt = scene.add.text(W / 2, sy - 22, '', uiFont(21, '#e8f6ff', { align: 'center', wordWrap: { width: 780 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5, 0).setScrollFactor(0).setDepth(60).setAlpha(0);
  S.hint = scene.add.text(W / 2 + 400, low ? sy - 70 : sy + 50, low ? 'Space pauses   Enter skips' : '', uiFont(13, '#5b7a92')).setOrigin(1, 0).setScrollFactor(0).setDepth(60);
  if (low && typeof rvtalkOn === 'function' && rvtalkOn() && typeof uiText === 'function' && typeof S.hint.setText === 'function') { S.hint.setText(uiText('rv.hint.cine')); if (typeof S.hint.setStyle === 'function') S.hint.setStyle(uiFont(15, '#9fbdd1')); }   // (review A2, src/rvtalk.js: the hint names Esc too, a size larger and brighter)
  if (low && typeof tidyCineHint === 'function' && tidyCineHint(0, false, 0, M1SCENE.bar) && S.hint.setAlpha) S.hint.setAlpha(0); // (it comes in with the lower bar: m1cineFrame)
  S.pband = scene.add.rectangle(W / 2, H - 56, 980, 64, 0x000000, 0.82).setScrollFactor(0).setDepth(151).setAlpha(0); // the pause's label (inside the lower bar): what keys there are, which line, which shot
  S.pl1 = scene.add.text(W / 2, H - 72, '', uiFont(14, '#ffd166', { fontStyle: 'bold' })).setOrigin(0.5).setScrollFactor(0).setDepth(152).setAlpha(0);
  S.pl2 = scene.add.text(W / 2, H - 46, '', uiFont(14, '#e8f6ff')).setOrigin(0.5).setScrollFactor(0).setDepth(152).setAlpha(0);
  S.mark = scene.add.graphics ? scene.add.graphics().setScrollFactor(0).setDepth(58) : null;
  if (typeof avbMake === 'function') avbMake(scene, S); // (the avatar box, src/avatarbox.js and src/avatarboxdraw.js: a portrait beside the words of a speaker who has a face)
  if (typeof voiceStop === 'function') { try { voiceStop('scene'); } catch (e) { /* nothing was speaking */ } }
  return true;
}
function m1sceneBegin(scene, S, line, cut, silent) { // a line starts: its words up, its recording through the radio (silent: only the words, for a line the pause stepped to)
  const A = typeof window !== 'undefined' ? window.M1AUDIO : null, file = A ? A[line.who + '|' + line.text] : null, h = file && !silent ? M1SCENE.io.play(file, line, cut) : null;
  if (!silent && typeof rvlogAdd === 'function' && scene && scene.camp) rvlogAdd(scene.camp, line.who, line.text);   // (review A5, src/rvlog.js: the pause card reads the radio back)
  const lead = h ? h.lead || 0 : 0, dur = h ? h.dur : m1sceneRead(line), speechEnd = S.t + lead + dur;
  S.cur = { line, startT: S.t, h, lead, dur, speechEnd, end: speechEnd + (h ? M1SCENE.tail : 0) }; // speechEnd: the voice's last sound; end: the radio's closing click after it
  const col = M1SCENE.color[line.who] || '#ffffff';
  S.name.setText(String(line.who).toUpperCase()).setColor(col).setAlpha(1); S.txt.setText(line.text).setAlpha(1); S.band.setAlpha(typeof tidyBandAlpha === 'function' ? tidyBandAlpha(S.low !== false) : 0.6); // (over the flight the box is nearly solid: a station showed through the words; src/tidy12.js)
  if (typeof avbShow === 'function') avbShow(scene, S, line, silent); // (the box for a speaker with a face: the words wait to be typed; a line the pause stepped to has them all up)
  S.bandAt = null; m1sceneBandFollow(scene, S, true);
}
function m1sceneNextAt(S, cur) { // when the next line is due: after this one's end and the next one's gap; a break-in is due so that its VOICE starts that much before this one's last sound
  const nx = S.lines[S.i + 1]; if (!nx) return cur.end + 0.4;
  if (nx.pause != null) return cur.end + 0.3;
  if (nx.gap != null && nx.gap < 0) return cur.speechEnd + nx.gap - (cur.h ? M1SCENE.io.lead(nx, true) : 0);
  return cur.end + (nx.gap != null ? nx.gap : M1SCENE.gap);
}
function m1sceneWait(S, nx) { // a recording that is still on its way is waited for a moment (the first line of a scene may come before the first has been decoded)
  const A = typeof window !== 'undefined' ? window.M1AUDIO : null, file = A && nx && nx.who ? A[nx.who + '|' + nx.text] : null;
  return !!file && !M1SCENE.io.ready(file) && M1SCENE.io.loading(file) && S.t - S.nextAt < M1SCENE.waitLoad;
}
function m1sceneFrame(scene, ms) {
  const C = scene && scene.camp; if (!C) return;
  m1camFrame(scene, ms); m1cineFrame(scene, ms); if (typeof m1fxFrame === 'function') m1fxFrame(scene, ms); // (the slip's flash and the wreck's still: src/m1fx.js)
  if (C.m1scene && !C.m1scene.done && !scene.m1s && !C.m1scene.rvFast) m1sceneStart(scene, C.m1scene);   // (rvFast, review A3, src/rvstick.js: a cinematic he has seen is run through fast by the battle's own clock, with no words and no voices)
  let S = scene.m1s; if (S && !S.over && C.m1scene && S.def !== C.m1scene) { m1sceneAbort(scene); S = null; } // (the battle has put another scene on: the one that was on stage is let go, quietly, and the new one starts on the next frame)
  if (!S || S.over) return;
  const dt = Math.max(0, Math.min(100, +ms || 0)) / 1000;
  if (!S.loaded) S.loaded = m1scenePrep(S.def.lines); // (the index may come after the scene starts)
  m1sceneSettle(scene, S);
  if (typeof avbFrame === 'function') avbFrame(scene, S, dt); // (the portrait follows the band; the words are typed at the voice's rate, all up while held)
  m1sceneBandFollow(scene, S, false);
  if (typeof lookRadioFrame === 'function') lookRadioFrame(scene, S, dt); /* the radio as comic panels (src/lookradio.js): the panel and the bubble stand on the band's place, and the band is not drawn */
  if (S.held) { m1sceneMarks(scene, S); m1sceneLabel(scene, S); return; } // held (Space, or the game's own pause): the clock, the lines and the voices stand still; the camera, the bars and the marks go on
  S.t += dt;
  if (S.cutting && S.t >= S.cutting.at) { try { S.cutting.h.stop(); } catch (e) { /* over */ } S.cutting = null; } // the break-in's voice has started: the one it broke in on stops dead
  m1sceneMarks(scene, S);
  const cur = S.cur;
  if (cur) S.nextAt = m1sceneNextAt(S, cur);
  if (S.t < S.nextAt) return;
  const nx = S.lines[S.i + 1]; if (!nx) { m1sceneEnd(scene); return; }
  if (nx.pause == null && m1sceneWait(S, nx)) return;
  S.i++; C.m1scene.now = nx; C.m1scene.i = S.i;
  if (nx.pause != null) { S.cur = null; S.name.setAlpha(0); S.txt.setAlpha(0); S.band.setAlpha(0); S.nextAt = S.t + nx.pause; return; } // a pause: nothing is up
  const cut = nx.gap != null && nx.gap < 0 && !!cur && !!cur.h;
  m1sceneBegin(scene, S, nx, cut);
  if (cut) S.cutting = { h: cur.h, at: S.t + S.cur.lead }; // (a break-in with no sound under it has nothing to stop)
  S.nextAt = m1sceneNextAt(S, S.cur);
}
// THE PAUSE (Troy, 7 Dec 2026: to stop on a shot and explain its zoom): Space holds the whole flight (campaignscene.js does not step the world while m1scenePaused), the clock of the scene and the voices (a line that was speaking is said again from its
// start when it goes on: a recording cannot be held mid-word on a context the game wakes by itself); the words stay up and a label at the foot says which line and which shot. Left and Right move to the line before or after (its words, its shot: the camera
// goes there), R says the line it is on again from the start of its shot and lets the scene run. The game's own pause (Esc) holds the scene the same way.
const m1scenePaused = scene => !!(scene && scene.m1s && scene.m1s.paused === true);
const m1sceneHeldNow = (scene, S) => S.paused === true || (scene && scene.mode === 'pause');
function m1sceneSettle(scene, S) { // held or let go: the voices stop when it is held; when it is let go the line that was speaking is begun again
  const held = !!m1sceneHeldNow(scene, S); if (held === !!S.held) return; S.held = held;
  if (held) {
    const c = S.cur; if (c && c.h && S.t < c.end) S.again = true;
    [c && c.h, S.cutting && S.cutting.h].forEach(h => { if (h) { try { h.stop(); } catch (e) { /* over */ } } }); S.cutting = null;
  } else if (S.again && S.cur) { S.again = false; m1sceneBegin(scene, S, S.cur.line, false); S.nextAt = m1sceneNextAt(S, S.cur); }
  else S.again = false;
  m1sceneLabel(scene, S);
}
function m1sceneShotFor(S, idx) { for (let k = Math.min(idx, S.lines.length - 1); k >= 0; k--) if (S.lines[k] && S.lines[k].shot) return S.lines[k].shot; return ''; } // the shot in force at a line: its own, or the last one before it
function m1sceneGoto(scene, S, idx) { // the scene is put on this line (held): its words, its shot from the start, no voice until it is let go
  const C = scene.camp, ln = S.lines[idx]; if (!ln) return false;
  [S.cur && S.cur.h, S.cutting && S.cutting.h].forEach(h => { if (h) { try { h.stop(); } catch (e) { /* over */ } } }); S.cutting = null; S.cur = null; S.again = false;
  S.i = idx; if (C.m1scene) { C.m1scene.now = ln; C.m1scene.i = idx; }
  if (typeof m1storyJump === 'function') m1storyJump(C, ln, m1sceneShotFor(S, idx));
  if (ln.pause != null) { S.name.setAlpha(0); S.txt.setAlpha(0); S.band.setAlpha(0); S.nextAt = S.t + ln.pause; return true; } // (a silence is waited out whole when it goes on)
  m1sceneBegin(scene, S, ln, false, true); S.again = true; S.nextAt = m1sceneNextAt(S, S.cur); return true;
}
function m1scenePause(scene, on) { const S = scene && scene.m1s; if (!S || S.over) return false; S.paused = !!on; m1sceneSettle(scene, S); return true; }
function m1sceneStep(scene, d) {
  const S = scene && scene.m1s; if (!S || S.over) return false;
  S.paused = true; m1sceneSettle(scene, S);
  const idx = Math.max(0, Math.min(S.lines.length - 1, S.i + (d < 0 ? -1 : 1))); if (idx !== S.i || !S.cur) m1sceneGoto(scene, S, idx);
  m1sceneLabel(scene, S); return true;
}
function m1sceneReplay(scene) {
  const S = scene && scene.m1s; if (!S || S.over) return false;
  S.paused = true; m1sceneSettle(scene, S); m1sceneGoto(scene, S, Math.max(0, S.i)); S.paused = false; m1sceneSettle(scene, S); return true; // (it is held for a moment, put on its line, and let go: the line is begun again)
}
function m1sceneLabel(scene, S) {
  const on = !!S.held && !S.over; [S.pband, S.pl1, S.pl2].forEach(o => { if (o && o.setAlpha) o.setAlpha(on ? 1 : 0); }); if (S.hint && S.hint.setAlpha) S.hint.setAlpha(on ? 0 : 1); if (!on || !S.pl1 || !S.pl1.setText) return;
  const C = scene.camp, n = S.lines.length, ln = S.lines[S.i], who = !ln ? 'before the first line' : ln.pause != null ? 'a silence of ' + ln.pause + ' s' : String(ln.who).toUpperCase();
  const sh = typeof m1storyShotInfo === 'function' ? m1storyShotInfo(C) : null, f2 = v => (+v).toFixed(2);
  S.pl1.setText((S.paused === true ? 'PAUSED' : 'PAUSED (Esc)') + '     Space: play     Left / Right: step a line     R: this line again     Enter: skip');
  S.pl2.setText(Math.max(0, S.i + 1) + ' of ' + n + '   ' + who + (sh ? '   -   shot ' + String(sh.name).toUpperCase() + ' on ' + sh.at + ', zoom ' + f2(sh.z0) + ' to ' + f2(sh.z1) + ' over ' + sh.t + ' s (now ' + f2(sh.z) + ')' : ''));
}
// THE MARKS (a Graphics on the HUD): the ring and the radio icon over the ship that talks (on the edge of the screen, with no ring, when it is out of the picture), and the icon by the name in the strip. The icon is a dot and three arcs that pulse outward.
function m1sceneIcon(g, x, y, col, t, s) {
  g.fillStyle(col, 1).fillCircle(x, y, 2.6 * s);
  for (let k = 0; k < 3; k++) { const ph = ((t * 1.6 - k * 0.28) % 1 + 1) % 1; g.lineStyle(2, col, 0.25 + 0.7 * (1 - ph)); g.beginPath(); g.arc(x, y, (6 + 5 * k) * s, -0.85, 0.85); g.strokePath(); }
}
function m1sceneMarks(scene, S) {
  const g = S.mark; if (!g) return; g.clear();
  const cur = S.cur, line = cur && cur.line; if (!line) return;
  if (typeof lookRadioOwns === 'function' && lookRadioOwns(S)) return; /* the radio as comic panels (src/lookradio.js) draws the speaker's ring and the bubble's tail itself */
  if (typeof tidyScanMarks === 'function' && !tidyScanMarks(scene.camp && scene.camp.m1fx)) return; // (the wreck's scan is the picture: the speaker's ring and arcs were drawn across it, src/tidy12.js)
  const col = parseInt(String(M1SCENE.color[line.who] || '#ffffff').slice(1), 16), t = S.t, C = scene.camp;
  const sy = S.sy || m1sceneSubY(true), atFoot = S.low === false && m1sceneFootOn(), top = atFoot ? M1SCENE_FOOT.top : S.low === false ? sy + 90 : M1SCENE.bar + 24, foot = S.low === false && !atFoot ? H - 70 : sy - 60; // (the picture's room: under the upper bar, over the words)
  const ai = typeof avbIconX === 'function' ? avbIconX(S) : null;
  if (ai) m1sceneIcon(g, ai.x, ai.y, col, t, 1); // (with a portrait the name is at the left: the icon is by it, between the face and the name)
  else if (S.name && S.name.width) m1sceneIcon(g, (S.bandAt ? S.bandAt.x : W / 2) - S.name.width / 2 - 20, sy - 36, col, t, 1); // by the name in the strip
  const u = typeof m1storyUnit === 'function' ? m1storyUnit(C, line.who) : null; if (!u) return;
  let p = typeof camzoomScreen === 'function' && scene._cz ? camzoomScreen(scene, u.x, u.y) : { x: u.x - scene.cameras.main.scrollX, y: u.y - scene.cameras.main.scrollY };
  const z = scene._cz ? scene.cameras.main.zoom : 1, inside = p.x > 40 && p.x < W - 40 && p.y > top && p.y < foot;
  if (inside) {
    const r = Math.max(22, Math.min(46, (u.r || 20) * z + 14)) + 2 * Math.sin(t * 5);
    g.lineStyle(2, col, 0.85).strokeCircle(p.x, p.y, r); m1sceneIcon(g, p.x - 9, p.y - r - 18, col, t, 1.25);
  } else { const x = Math.max(44, Math.min(W - 44, p.x)), y = Math.max(top + 8, Math.min(foot - 8, p.y)); m1sceneIcon(g, x, y, col, t, 1.5); }
}
// the camera's and the bars' own things, kept apart from the scene object (a stand-in scene in a test answers any property of itself, and a camp is saved as data: neither can hold them)
function m1sceneState(scene) { let w = M1SCENE.st; if (!w) w = M1SCENE.st = new WeakMap(); let S = w.get(scene); if (!S) { S = { co: null, bars: null, k: 1, wrote: 0 }; w.set(scene, S); } return S; }
// THE CAMERA: the story's C.m1cam { on, x, y, z, pan } (the shot it wants now); the camera is made to follow a point that glides there (pan: how fast, per second) while the zoom eases to z, and glides back to the ship he flies when it is cleared
function m1camFrame(scene, ms) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main; if (!C || !cam || typeof cam.startFollow !== 'function' || !scene.add || !scene.add.rectangle) return;
  const St = m1sceneState(scene), V = (typeof fastCamView === 'function' && fastCamView(scene, C)) || C.m1cam /* (a seen cinematic run through fast: one soft move with his ship, not its shots, src/fastcam.js) */, dt = Math.max(0, Math.min(100, +ms || 0)) / 1000, zk = typeof CAMZOOM === 'object' ? CAMZOOM : null;
  const e = typeof campEye === 'function' ? campEye(C) : null, sp = e && scene.sp ? scene.sp[e.id] : null;
  if (St.co && e) scene.eyeId = e.id; // (the scene's own eye sync stays out of it while the camera is flown by the story)
  if (V && V.on && V.x != null && sp) {
    let O = St.co;
    if (!O && typeof softBackBegin === 'function') softBackBegin(scene); /* a glide of the cockpit's that still runs is ended as the story takes the camera: one writer (src/softback.js) */
    if (!O) { const mid = cam.midPoint && Number.isFinite(cam.midPoint.x) ? cam.midPoint : sp; O = St.co = { obj: scene.add.rectangle(mid.x, mid.y, 2, 2, 0x000000, 0), x: mid.x, y: mid.y, z: zk ? zk.want : 1, z0: zk ? zk.want : 1, back: 0 }; St.k = 1; St.wrote = zk ? zk.want : 0; cam.startFollow(O.obj, true, 0.2, 0.2); }
    if (cam._follow !== O.obj) cam.startFollow(O.obj, true, 0.2, 0.2);
    if (zk && St.wrote > 0 && Math.abs(zk.want - St.wrote) > 1e-9) St.k = Math.max(0.1, Math.min(10, St.k * zk.want / St.wrote)); // (the wheel or - / = moved the zoom since last frame: that is HIS, kept as a share of every shot's zoom, and the same held or not)
    const k = 1 - Math.exp(-dt * (V.pan > 0 ? V.pan : M1SCENE.pan.out)); O.x += (V.x - O.x) * k; O.y += (V.y - O.y) * k; O.z += (V.z - O.z) * k; O.back = 0; O.obj.setPosition(O.x, O.y);
    if (zk) { const w = Math.min(zk.max > 0 ? zk.max : 1e9, Math.max(zk.min > 0 ? zk.min : 0, O.z * St.k)); St.k = O.z > 0 ? w / O.z : 1; zk.want = St.wrote = w; }
  } else if (St.co) {
    const O = St.co;
    if (sp && typeof softBackTake === 'function' && softBackTake(scene, cam, e, sp)) { St.k = 1; St.wrote = 0; if (zk) zk.want = O.z0; try { O.obj.destroy(); } catch (e2) { /* gone */ } St.co = null; return; } /* the view comes home by the cockpit's glide and lands on the ship: no jump on the frame the story lets go (src/softback.js) */
    if (!sp) { try { O.obj.destroy(); } catch (e2) { /* gone */ } St.co = null; St.k = 1; St.wrote = 0; if (zk) zk.want = O.z0; return; }
    St.k = 1; St.wrote = 0; O.back += dt; const k = 1 - Math.exp(-dt * M1SCENE.pan.back); O.x += (sp.x - O.x) * k; O.y += (sp.y - O.y) * k; O.z += (O.z0 - O.z) * k; O.obj.setPosition(O.x, O.y); if (zk) zk.want = O.z;
    if (Math.hypot(sp.x - O.x, sp.y - O.y) < 140 || O.back > 1.5) { cam.startFollow(sp, true, 0.12, 0.12); if (zk) zk.want = O.z0; try { O.obj.destroy(); } catch (e2) { /* gone */ } St.co = null; }
  }
}
// THE BARS: two black bars slide in from the top and the bottom while the cinematic is on (C.m1cine.on), over everything, and slide out when it is over; the page's HUD (the DOM panels) fades with them
function m1cineFrame(scene, ms) {
  const C = scene && scene.camp; if (!C || !scene.add || !scene.add.rectangle) return;
  const St = m1sceneState(scene), on = !!(C.m1cine && C.m1cine.on), dt = Math.max(0, Math.min(100, +ms || 0)) / 1000; let B = St.bars;
  const fw = typeof fillW === 'function' ? fillW() : W, oy = typeof fillOy === 'function' ? fillOy() : 0; // (a window of another shape: the safe area is in the middle and the bars cover the whole of it, to the glass)
  if (!B) { if (!on) return; B = St.bars = { k: 0, oy, top: scene.add.rectangle(W / 2, 0, fw + 8, M1SCENE.bar + 2 * oy + 8, 0x000000, 1).setOrigin(0.5, 1).setScrollFactor(0).setDepth(150), bot: scene.add.rectangle(W / 2, H, fw + 8, M1SCENE.bar + 2 * oy + 8, 0x000000, 1).setOrigin(0.5, 0).setScrollFactor(0).setDepth(150), dom: null }; }
  if (B.dom !== on) { B.dom = on; if (typeof document !== 'undefined' && document.querySelectorAll) document.querySelectorAll('.ph-root').forEach(el => { el.style.transition = typeof tidyCineFade === 'function' ? tidyCineFade(on) : 'opacity 0.7s'; el.style.opacity = on ? '0' : ''; }); } // (the page HUD's panels: faded by the page's own CSS)
  B.k = Math.max(0, Math.min(1, B.k + dt / 0.7 * (on ? 1 : -1))); const e = B.k * B.k * (3 - 2 * B.k);
  B.top.setY(M1SCENE.bar * e - B.oy); B.bot.setY(H + B.oy - M1SCENE.bar * e);
  const S1 = scene.m1s, hi = S1 && !S1.over && S1.low === true && S1.hint && typeof tidyCineHint === 'function' ? tidyCineHint(e, !!S1.held, B.oy, M1SCENE.bar) : null; // the hint sits in the lower bar and comes in with it (it floated in mid space before the words' box was up: src/tidy12.js)
  if (hi && S1.hint.setAlpha && S1.hint.setY) { S1.hint.setY(hi.y); S1.hint.setAlpha(hi.a); if (S1.hint.setDepth) S1.hint.setDepth(hi.depth); }
  if (!on && B.k <= 0) { [B.top, B.bot].forEach(o => { try { o.destroy(); } catch (e2) { /* gone */ } }); St.bars = null; }
}
function m1sceneEnd(scene) {
  const S = scene && scene.m1s; if (!S) return;
  S.over = true;
  [S.cur && S.cur.h, S.cutting && S.cutting.h].forEach(h => { if (h) { try { h.stop(); } catch (e) { /* gone */ } } });
  if (typeof avbDestroy === 'function') avbDestroy(S);
  [S.band, S.name, S.txt, S.hint, S.mark, S.pband, S.pl1, S.pl2].forEach(o => { if (o && o.destroy) o.destroy(); });
  if (scene.camp && scene.camp.m1scene) scene.camp.m1scene.done = true;
  scene.m1s = null;
}
function m1sceneAbort(scene) { // the scene on stage is taken away without a word to the battle (its def is no longer the battle's)
  const S = scene && scene.m1s; if (!S) return;
  S.over = true; [S.cur && S.cur.h, S.cutting && S.cutting.h].forEach(h => { if (h) { try { h.stop(); } catch (e) { /* gone */ } } });
  if (typeof avbDestroy === 'function') avbDestroy(S);
  [S.band, S.name, S.txt, S.hint, S.mark, S.pband, S.pl1, S.pl2].forEach(o => { if (o && o.destroy) o.destroy(); }); scene.m1s = null;
}
// A NEW FLIGHT DROPS WHAT THE LAST ONE LEFT ON STAGE (card space-game-handoff-orch-to-3-game, 12 Dec 2026; seen in a driven run, docs/night/readyroom-12dec.md): a radio scene still up when a mission ended kept scene.m1s, its voice and its
// destroyed texts into the next flight (the scene object lives on across Phaser's restart), and its frame threw. The campaign scene calls this before it makes the new battle: the voices stop, the pieces go, scene.m1s and the camera/bars state are cleared.
function m1sceneReset(scene) {
  if (!scene) return;
  const S = scene.m1s, tryDo = f => { try { f(); } catch (e) { /* already gone with the last flight */ } }; // (one at a time: a piece Phaser already took must not keep the rest on stage)
  if (S) {
    S.over = true;
    [S.cur && S.cur.h, S.cutting && S.cutting.h].forEach(h => { if (h) tryDo(() => h.stop()); });
    if (typeof avbDestroy === 'function') tryDo(() => avbDestroy(S));
    [S.band, S.name, S.txt, S.hint, S.mark, S.pband, S.pl1, S.pl2].forEach(o => { if (o && o.destroy) tryDo(() => o.destroy()); });
  }
  scene.m1s = null;
  if (M1SCENE.st) M1SCENE.st.delete(scene);
}
const m1sceneSkip = scene => { if (!scene || !scene.m1s) return false; if (scene.camp && scene.camp.m1scene) scene.camp.m1scene.skipped = true; m1sceneEnd(scene); return true; };
function m1sceneKey(scene, e) {
  const C = scene && scene.camp, S = scene && scene.m1s, code = e && e.code;
  if (S && !S.over && code && M1SCENE.own.indexOf(code) >= 0 && scene.mode !== 'pause' && C && C.m1cine && C.m1cine.on) { // (only in a cinematic: in a radio scene over the flight Space is the gun and the arrows are the wheel) // Space pauses, Left and Right step, R replays (a held key does it once; the game's own pause card has the keys while it is up)
    if (!e.repeat) { if (code === 'Space') m1scenePause(scene, !S.paused); else if (code === 'KeyR') m1sceneReplay(scene); else m1sceneStep(scene, code === 'ArrowRight' ? 1 : -1); }
    return true;
  }
  if (S && e && !e.repeat && M1SCENE.keys.indexOf(code) >= 0 && S.t > 0.3 && C && C.m1cine && C.m1cine.on) { m1sceneSkip(scene); return true; } // (Enter skips a CINEMATIC; over the flight Enter is the order key and is never taken: a radio scene is not skipped, it is only heard)
  return !!(C && C.m1cine && C.m1cine.on && e && M1SCENE.swallow.indexOf(code) >= 0); // he does not have the stick while the cinematic is on: the keys that take it, or give orders, do nothing
}
