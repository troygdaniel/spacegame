// ---------- THE OPENING'S VOICES (card space-game-opening-voices-and-esc; Troy, 11 Dec 2026: "the opening should be voiced, and Esc should skip it"; 9-GEN). PLAY LANE ONLY, NOT FOR MAIN ----------
// Each line of the opening's talk (src/opentalk.js) is said as its box comes up, in the speaker's own recorded voice, and the box waits for the voice to end before the next line.
// Only a RECORDING is ever played (a file of the voice pack, voicepack/, for these exact words in this voice): a line with no file is simply shown for its own time, as before, so the opening works silent.
// Nothing is fetched live and no key is needed. One job: who says a line, start it, say whether the box must wait, stop it (Esc, Enter to the next line, the scene's end).
//   openVoiceOf(who)             the pack's voice name of a speaker: the talk's own table (OPENTALK_VOICE, 7-GEN's) first, else the cast's (src/campxchatvoice.js), the ship's own voice for the ship
//   openVoiceStep(line, dt, now) every frame of a beat that talks; line = OPENTALK.now() ({ beat, i, who, key, text, t, read }) or null. Starts the voice of a new line, and returns the dt the talk's clock may have:
//                                dt as given, or 0 while the voice is still on this line and its time to be read is over (the box waits)
//   openVoiceStop()              cut what the opening is saying, at once; true when there was something
const OPENVOICE = { late: 2500, tail: 350, edge: 0.03, cur: null, at: null, said: 0, says: { 'open.hook.fix.found': ['ship', 'open.airlock.record'] } }; // tail: ms the box stays after the voice ends; edge: s before the line's end where the clock is held
function openVoiceOf(who) {
  const T = typeof OPENTALK_VOICE === 'object' && OPENTALK_VOICE ? OPENTALK_VOICE[who] : null;
  if (typeof T === 'string' && T) return T;
  if (who === 'ship') return typeof voiceShip === 'function' ? voiceShip() : null;
  const c = typeof CHATXV === 'object' && CHATXV && CHATXV.cast ? CHATXV.cast[who] : null;
  return c && c.voice ? c.voice : null;
}
// THE STORY'S OWN RECORDINGS (Troy, 16 Dec 2026, of Vance's talk by the ship: "no audio"): a line of the corridor's talks is looked for first in the untracked folder m1voices/ (window.M1AUDIO, 'Speaker|words'; src/m1scene.js loads and decodes it),
// and played plain (they are in the room). Not decoded yet: it is waited for, up to OPENVOICE.late ms, then the line is only read. None: the voice pack, as before
function openVoiceStoryFile(line) {
  if (!line || !line.who || typeof line.text !== 'string' || typeof m1sceneIndex !== 'function' || typeof AC === 'undefined' || !AC || AC.state !== 'running') return null;
  const A = m1sceneIndex(); return (A && A[line.who[0].toUpperCase() + line.who.slice(1) + '|' + line.text]) || null;
}
function openVoiceStoryLive(c) { // is the recording on (or on its way); started here, once, when it is decoded
  if (c.h) return Date.now() < c.h.until;
  const b = M1SCENE.bufs[c.m1]; if (!b) { if (M1SCENE.bad[c.m1] || Date.now() - c.asked > OPENVOICE.late) return false; m1sceneLoad(c.m1); return true; }
  try { const fx = radiofxPlay(AC, (typeof AUD === 'object' && AUD.master) || AC.destination, b, c.who, 0); c.h = { stop: () => fx.stop(), until: Date.now() + b.duration * 1000 }; return true; } catch (e) { c.h = { stop() {}, until: 0 }; return false; }
}
function openVoiceLive() { const c = OPENVOICE.cur; if (c && c.m1) return openVoiceStoryLive(c); return !!(c && typeof VOICE === 'object' && VOICE.playing && VOICE.cur && VOICE.cur.text === c.text && VOICE.cur.meta && VOICE.cur.meta.kind === 'opening'); }
function openVoiceStop() {
  const own = OPENVOICE.cur; if (own && own.m1) { OPENVOICE.cur = null; const on = !!own.h && Date.now() < own.h.until; if (on) { try { own.h.stop(); } catch (e) { /* over */ } } return on; }
  const live = openVoiceLive(); OPENVOICE.cur = null;
  if (live && typeof voiceStop === 'function') { try { voiceStop('opening'); } catch (e) { /* the voice must never break the opening */ } }
  return live;
}
// says: a line of the SCREEN that the ship says aloud in words of their own (Troy, 16 Dec 2026, of "Welcome aboard, Admiral Hale" on the panel: "no voice. add it"; on 13 Dec it was to be on the screen only): key -> [who says it, the key of the words]
function openVoiceSay(line) { // true when a recording of the line has been started
  openVoiceStop(); const own = line && OPENVOICE.says[line.key]; if (own && typeof uiText === 'function') line = { key: line.key, who: own[0], text: String(uiText(own[1])) };
  try {
    const file = openVoiceStoryFile(line); if (file) { OPENVOICE.cur = { key: line.key, text: line.text, who: line.who, m1: file, asked: Date.now(), h: null, endAt: 0 }; OPENVOICE.said++; openVoiceLive(); return true; }
    const voice = line && openVoiceOf(line.who), text = line && line.text;
    if (!voice || typeof text !== 'string' || !text || typeof voiceSay !== 'function' || typeof voicePackPick !== 'function' || typeof VOICE !== 'object') return false;
    if (!voicePackPick(text, voice, typeof voiceShip === 'function' ? voiceShip() : voice, !!VOICE.key)) return false; // no recording: shown only (never a live call)
    if (VOICE.playing && typeof voiceStop === 'function') voiceStop('opening'); // (another line must not hold the opening's)
    if (VOICE.said) delete VOICE.said[voice + '|' + text]; // (Left goes back a line: it is said again)
    OPENVOICE.cur = { key: line.key, text, voice, endAt: 0 };
    if (!voiceSay(text, 0, voice, null, { kind: 'opening' })) { OPENVOICE.cur = null; return false; }
    OPENVOICE.said++; return true;
  } catch (e) { OPENVOICE.cur = null; return false; }
}
function openVoiceBusy(now) { // the box must wait: the voice is on this line, or has only just ended
  const c = OPENVOICE.cur; if (!c) return false;
  if (openVoiceLive()) { c.endAt = 0; return true; }
  if (!c.endAt) c.endAt = now;
  if (now - c.endAt < OPENVOICE.tail) return true;
  OPENVOICE.cur = null; return false;
}
function openVoiceStep(line, dt, now) {
  if (!line) { if (OPENVOICE.at !== null) { OPENVOICE.at = null; openVoiceStop(); } return dt; }
  const id = line.beat + ':' + line.i;
  if (OPENVOICE.at !== id) { OPENVOICE.at = id; openVoiceSay(line); }
  if (openVoiceBusy(now) && line.t + dt / 1000 >= line.read - OPENVOICE.edge) return 0;
  return dt;
}
function openVoiceEnd() { OPENVOICE.at = null; return openVoiceStop(); } // the scene is over, or skipped

// ---------- THE READY ROOM'S ONE LINE, SAID (Troy, 16 Dec 2026, of Hale's "Clean run. That's how it's done.": "not audible") ----------
// The line a pilot says as you come in or after a win (src/walkinroom.js WROOM, and the story's own after 1.1, src/storyfix.js) is said as its words come up (src/readyroomlook.js rrlTick), by the same player and in the same voices as the
// opening's talk. No recording: the words are shown, as before. Troy records them: the recording tool, run by Troy only, with --only walkin.room
//   roomVoiceLines()   every such line for the voice pack's list: [{ key, text, voice, eleven }]
function roomVoiceLines() {
  const rows = [], add = l => { if (l && rows.findIndex(r => r[1] === l[1]) < 0) rows.push(l); };
  if (typeof WROOM === 'object') { WROOM.hello.forEach(add); Object.keys(WROOM.after).forEach(k => WROOM.after[k].forEach(add)); }
  if (typeof STORYFIX === 'object') (STORYFIX.room11 || []).forEach(add);
  return rows.map(([who, key]) => { const text = typeof UI_TEXT === 'object' ? UI_TEXT[key] : '', c = OPENTALK_ELEVEN[who], voice = OPENTALK_VOICE[who]; return c && voice && typeof text === 'string' && text ? { key, text, voice, eleven: { id: c.id, model: c.model, say: '' } } : null; }).filter(Boolean);
}
if (typeof voicePackSource === 'function') voicePackSource({ id: 'walkin.room', voice: 'cast', lines: roomVoiceLines });
