// ---------- THE INTRO FILM'S NARRATOR (Troy, 15 Dec 2026: "add in voices... war time radio style"; docs/INTRO.md). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The film's lines (src/introfilm.js INTROFILM.narr, the keys intro.N.a .b .c: 36 since the 2099 beat went, 27 Dec 2026) are READ ALOUD by one narrator. Troy records them once with his own key
// (node tools/voicepack.mjs --only intro.narr; an agent never runs it); the recordings are files of the voice pack (voicepack/), so a player needs no key and nothing is fetched live.
// A line's clip plays when its caption comes up, and THE FILM FOLLOWS THE AUDIO: a line holds until its clip has ended and a breath more (introFilmPlan, src/introfilm.js). A line with no clip keeps the film's
// written time, so the film is whole before anything is recorded. Enter, Left and Esc cut the clip at once; the film's music goes under the voice while he speaks.
// THE RADIO is made here, live, in the game's own audio (nothing is baked into a file): for the newsreel (2060 to 2200) the voice goes through a narrow band (INTROVOICE.radio.band, about 300 Hz to 3.4 kHz), a
// nasal lift in the middle, a little drive, a compressor; and under the whole newsreel there is a bed: soft static, a crackle like an old record, a faint mains hum. From "now" (2219) on, the cards and her name,
// THE SAME NARRATOR IS CLEAN AND CLOSE: no band, no bed, a little lower: the newsreel is over, and he is in the room.
// Honoured: the game's volume and mute (everything goes into the master gain), the voice switch (Settings > Sound), the radio voices' level (src/radiofx.js) and ?introsound=0 (no voice, no bed, no notes).
//   INTROVOICE.voice / id / model   the narrator: the pack's name for the voice (eleven-daniel), the ElevenLabs voice id (a public id, never a key) and the model
//   INTROVOICE.say                  the direction the recorder sends before a line's words (the model takes tags): the newsreel's, and the quiet beats'
//   introVoiceLines()               every line for the pack's catalogue: [{ key, text, voice, eleven: { id, model, say } }] (source intro.narr)
//   introVoiceOn()                  will he be heard: the film's sound is on and a recorded line may play
//   introVoiceDur(key)              the seconds of a line's clip, 0 when it has none (or he will not be heard): from the decoded clip, or before that from the file's size (128 kbit/s)
//   introVoiceLoad()                the clips of the lines that are in the pack are fetched and decoded (at the film's start, and again at each beat for what is still missing)
//   introVoicePlan(tone)            the numbers of the voice's chain, pure: { radio: true, band: [hp, lp], mid, drive, comp, gain } or { radio: false, gain }
//   introVoiceFrame(st)             every frame: the bed, and the line that has just come up is said (what was being said is cut)
//   introVoiceEnd(st)               everything of his stops (the film is over)
const INTROVOICE = {
  source: 'intro.narr',
  voice: 'eleven-daniel', id: 'onwK4e9ZLuTAKqWW03F9', model: 'eleven_v3',   // "Daniel", ElevenLabs' stock British news presenter: the mid-century announcer. v3: the model that takes direction tags
  say: { reel: '[1940s newsreel announcer, proud, brisk, clipped] ', quiet: '[quiet, close, unhurried] ' },
  rate: 16000,                                   // bytes a second of the pack's mp3 (128 kbit/s): a clip's length before it is decoded
  level: { reel: 1.25, quiet: 0.95 },            // the voice against the radio voices' level
  radio: { band: [300, 3400], mid: [1750, 0.9, 5], drive: 5, comp: [-26, 8], hiss: 0.011, crackle: 0.05, hum: 0.0055, humHz: 60, fade: 0.8 },
  cut: 0.02,                                     // s a clip takes to go when a key cuts it
  buf: {}, len: {}, want: {}
};
const introVoiceTone = key => { const m = /^intro\.(\d+)\./.exec(String(key)), c = m && (INTROFILM.cards.find(x => x.lines.indexOf(String(key)) >= 0) || INTROFILM.cards.find(x => x.n === +m[1])); return c ? c.tone : 'reel'; };   // (the beat that has the line, or the beat of that number: since the 2099 beat went, 27 Dec 2026, a beat's number is not its place in the list)
const introVoiceCaption = key => String(typeof uiText === 'function' ? uiText(key) : '');
// WHAT HE SAYS is the caption; on the first line of a character's card he says the NAME first (Troy, 16 Dec 2026: "the character intros .. say their names"): the card's heading, "Captain Hale. Flies for hire." The caption is as it was, under the heading.
const introVoiceText = key => { const t = introVoiceCaption(key), c = INTROFILM.cards.find(x => x.kind === 'card' && x.lines[0] === key); return t && c ? introVoiceCaption(c.head).toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()) + '. ' + t : t; };
function introVoiceLines() {
  const V = INTROVOICE;
  return INTROFILM.narr.map(key => { const text = introVoiceText(key); return text ? { key, text, voice: V.voice, eleven: { id: V.id, model: V.model, say: (V.say[introVoiceTone(key)] || '') + text } } : null; }).filter(Boolean);
}
if (typeof voicePackSource === 'function') voicePackSource({ id: INTROVOICE.source, voice: 'cast', lines: introVoiceLines });
const introVoiceHit = key => (typeof voicePackFind === 'function' ? voicePackFind(introVoiceText(key), INTROVOICE.voice) || voicePackFind(introVoiceCaption(key), INTROVOICE.voice) : null);   // (until the line with the name is recorded: the one without)
function introVoiceOn() {
  try { return (typeof introFilmSoundOn !== 'function' || introFilmSoundOn()) && typeof voicePlayable === 'function' && !!voicePlayable() && (typeof radiofxGain !== 'function' || radiofxGain('voice') > 0); } catch (e) { return false; }
}
function introVoiceDur(key) {
  if (!introVoiceOn()) return 0;
  if (INTROVOICE.len[key] > 0) return INTROVOICE.len[key];
  const hit = introVoiceHit(key); return hit && hit.entry.bytes > 0 ? hit.entry.bytes / INTROVOICE.rate : 0;
}
function introVoiceLoad() {
  const V = INTROVOICE; if (typeof voicePackBuffer !== 'function' || !introVoiceOn()) return 0; let n = 0;
  INTROFILM.narr.forEach(key => {
    const hit = introVoiceHit(key); if (!hit || V.want[key] === hit.id) return; V.want[key] = hit.id; n++; delete V.buf[key]; delete V.len[key];   // (a line recorded again is a new name: its new clip)
    try { voicePackBuffer(hit).then(b => { if (b && V.want[key] === hit.id) { V.buf[key] = b; V.len[key] = b.duration; } else if (!b && V.want[key] === hit.id) delete V.want[key]; }, () => { delete V.want[key]; }); } catch (e) { delete V.want[key]; }
  });
  return n;
}
function introVoicePlan(tone) {
  const V = INTROVOICE, R = V.radio, lv = typeof radiofxGain === 'function' ? radiofxGain('voice') : 1;
  return tone === 'reel' ? { radio: true, band: R.band.slice(), mid: R.mid.slice(), drive: R.drive, comp: R.comp.slice(), gain: V.level.reel * lv } : { radio: false, gain: V.level.quiet * lv };
}
const introVoiceCurve = (c, n) => { const out = new Float32Array(n || 1024); for (let i = 0; i < out.length; i++) { const x = i * 2 / (out.length - 1) - 1; out[i] = (1 + c) * x / (1 + c * Math.abs(x)); } return out; };
// the crackle: three seconds of an old record, made once from a fixed generator (the same every time): a few sharp pops, each dying in a millisecond or two
function introVoiceCrackle() {
  if (AC.__introCrackle) return AC.__introCrackle;
  const sr = AC.sampleRate, n = Math.round(sr * 3), b = AC.createBuffer(1, n, sr), d = b.getChannelData(0); let z = 24601; const r = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; };
  for (let p = 0; p < 54; p++) { const at = Math.floor(r() * (n - 400)), amp = (0.15 + 0.85 * r() * r()) * (r() > 0.5 ? 1 : -1), len = 20 + Math.floor(r() * 90); for (let i = 0; i < len; i++) d[at + i] += amp * Math.exp(-i / (len * 0.22)) * (i % 2 ? -0.6 : 1); }
  AC.__introCrackle = b; return b;
}
const introVoiceAudio = () => typeof audioReady === 'function' && typeof G === 'object' && !!G && !G.muted && G.volume > 0 && audioReady();
// THE BED under the newsreel: static, crackle and hum, up while a newsreel beat is on and the film's sound is, softly gone at "now"
function introVoiceBed(st, on) {
  const R = INTROVOICE.radio, want = !!on && (typeof introFilmSoundOn !== 'function' || introFilmSoundOn());
  if (!want) { const b = st.bed; if (b) { st.bed = null; try { const now = AC.currentTime; b.out.gain.cancelScheduledValues(now); b.out.gain.setTargetAtTime(0, now, R.fade / 3); } catch (e) { /* gone */ } setTimeout(() => { b.list.forEach(o => { try { o.stop(); } catch (e) { /* stopped */ } }); try { b.out.disconnect(); } catch (e) { /* gone */ } }, R.fade * 1000 + 300); } return false; }
  if (st.bed || st.bedTried === st.i) return !!st.bed; st.bedTried = st.i;
  try {
    if (!introVoiceAudio() || typeof noiseBuf !== 'function') return false;
    const k = typeof fxScale === 'function' ? fxScale() : 1, now = AC.currentTime, out = AC.createGain(), list = []; out.gain.setValueAtTime(0.0001, now); out.gain.linearRampToValueAtTime(1, now + R.fade); out.connect(AUD.master);
    const g = v => { const x = AC.createGain(); x.gain.value = v * k; x.connect(out); return x; }, flt = (type, f, q, to) => { const x = AC.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; x.connect(to); return x; };
    const h = AC.createBufferSource(); h.buffer = noiseBuf(); h.loop = true; h.connect(flt('bandpass', 2400, 0.45, g(R.hiss))); h.start(now); list.push(h);
    const c = AC.createBufferSource(); c.buffer = introVoiceCrackle(); c.loop = true; c.connect(flt('highpass', 900, 0, g(R.crackle))); c.start(now); list.push(c);
    [[R.humHz, 1], [R.humHz * 2, 0.5], [R.humHz * 3, 0.18]].forEach(([f, a]) => { const o = AC.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g(R.hum * a)); o.start(now); list.push(o); });
    st.bed = { out, list }; return true;
  } catch (e) { return false; }
}
function introVoiceStop(st) { // what he was saying is cut, cleanly (a very short fade, no click), and the music comes back up
  const v = st && st.vo; if (!v) return false; st.vo = null;
  try { const now = AC.currentTime; v.src.onended = null; v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, INTROVOICE.cut / 3); v.src.stop(now + INTROVOICE.cut * 4); } catch (e) { /* over */ }
  setTimeout(() => { try { v.g.disconnect(); } catch (e) { /* gone */ } }, 400);
  if (typeof introFilmDuck === 'function') introFilmDuck(st, false);
  return true;
}
function introVoicePlay(st, key) {
  const buf = INTROVOICE.buf[key]; if (!buf || !introVoiceOn() || !introVoiceAudio()) return false;
  try {
    if (typeof resumeAudio === 'function') resumeAudio(); if (typeof syncMaster === 'function') syncMaster();
    const P = introVoicePlan(introVoiceTone(key)), src = AC.createBufferSource(), g = AC.createGain(); src.buffer = buf; g.gain.value = P.gain; g.connect(AUD.master);
    if (P.radio) { // the wartime set: band-pass (two poles each side), the middle lifted, driven a little, pressed flat
      const f = (type, hz, q, to, db) => { const x = AC.createBiquadFilter(); x.type = type; x.frequency.value = hz; if (q) x.Q.value = q; if (db) x.gain.value = db; x.connect(to); return x; };
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = P.comp[0]; comp.ratio.value = P.comp[1]; comp.attack.value = 0.004; comp.release.value = 0.12; comp.connect(g);
      const sat = AC.createWaveShaper(); sat.curve = introVoiceCurve(P.drive); sat.connect(comp);
      const mid = f('peaking', P.mid[0], P.mid[1], sat, P.mid[2]), lp = f('lowpass', P.band[1], 0.7, f('lowpass', P.band[1], 0.7, mid)), hp = f('highpass', P.band[0], 0.7, f('highpass', P.band[0], 0.7, lp)); src.connect(hp);
    } else src.connect(g);
    const v = { src, g, key }; src.onended = () => { if (st.vo === v) { st.vo = null; if (typeof introFilmDuck === 'function') introFilmDuck(st, false); try { g.disconnect(); } catch (e) { /* gone */ } } };
    st.vo = v; if (typeof introFilmDuck === 'function') introFilmDuck(st, true); src.start(); return true;
  } catch (e) { st.vo = null; return false; }
}
// which line has just come up: 'beat:line' ('beat:-' before a beat's first line, null when the cards are over)
function introVoiceTag(st) {
  if (!st || st.phase !== 'cards') return null;
  const L = introFilmCard(st), Q = introFilmP(st); for (let j = L.lines.length - 1; j >= 0; j--) if (st.t >= Q.at[j]) return st.i + ':' + j;
  return st.i + ':-';
}
function introVoiceFrame(st) {
  if (!st) return false;
  const on = st.phase === 'cards', L = on ? introFilmCard(st) : null;
  try { introVoiceBed(st, !!L && L.tone === 'reel'); } catch (e) { /* audio is optional */ }
  const tag = introVoiceTag(st); if (st.vtag === tag) return false;
  const beat = tag === null ? -1 : st.i, newBeat = st.vbeat !== beat; st.vtag = tag; st.vbeat = beat;
  introVoiceStop(st);
  if (tag === null) return false;
  if (newBeat) { try { introVoiceLoad(); } catch (e) { /* the pack is optional */ } }
  const j = +tag.split(':')[1]; if (!(j >= 0)) return false;
  return introVoicePlay(st, L.lines[j]);
}
function introVoiceEnd(st) { if (!st) return; try { introVoiceStop(st); introVoiceBed(st, false); } catch (e) { /* audio is optional */ } }
if (typeof window !== 'undefined') window.INTROVOICE = INTROVOICE;
