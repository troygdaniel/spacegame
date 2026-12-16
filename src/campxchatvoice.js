// ---------- The characters' exchanges, SPOKEN (card space-game-chatter-voices-elevenlabs; Troy, 28 Nov 2026: "I want to hear them, not just read") ----------
// Hale, Noor, Pim and Arjun each have an ElevenLabs voice. Troy records the lines once with his own key (tools/voicepack.mjs --only campaign.chatterx; an agent never runs it); the recordings are files of the voice pack
// (voicepack/), so a player needs no key. A line plays when it shows in the strip, under ?chatter=1, through the voice the game already has (src/voice.js: one voice at a time, the volume and mute settings, nothing else ducked).
// No recording for a line = it is shown only, as before: nothing is fetched live, never a Deepgram voice in its place.
//   CHATXV.cast         who -> { voice: the pack's name for the voice, id: ElevenLabs voice id, model }. Voice ids are public, the key is never in the repository.
//   chatxStrip(say)     a line with its direction tags ([panicked] ...) taken out: the words that are shown
//   chatxSayOf(who,key) what the voice is sent: the line with its tags, when the voice takes tags (eleven_v3) and content/text/campxchatsay.md has a row for the line; else null (the shown words, plain)
//   chatxVoiceLines()   every line of every exchange for the pack's catalogue: [{ key, text, voice, eleven: { id, model, say } }]
//   chatxSpeak(who, text)  plays the line's recording if there is one
//   chatxVoiceWatch(S, view)  once a line when it comes up in the strip: says it
const CHATXV = {
  cast: {
    hale: { voice: 'eleven-brian', id: 'nPczCjzI2devNBz1zQrb', model: 'eleven_v4' },   // Troy, 16 Dec 2026, having heard both: Brian, as in the opening (src/opentalk.js). His fight calls follow this (src/campfightvoice.js)
    noor: { voice: 'eleven-jessica', id: 'cgSgspJ2msm6clMCkdW9', model: 'eleven_v4' },
    pim: { voice: 'eleven-liam', id: 'TX3LPaxmHKxFdv7VOQHJ', model: 'eleven_v3' }, // directed: the only voice that takes tags
    arjun: { voice: 'eleven-alice', id: 'Xb7hH8MSUJpSbSDYk0k2', model: 'eleven_v4' }
  }
};
const chatxStrip = say => String(say).replace(/\s*\[[^\]]*\]\s*/g, ' ').replace(/\s+/g, ' ').trim();
function chatxSayOf(who, key) {
  const c = CHATXV.cast[who]; if (!c || c.model !== 'eleven_v3' || typeof UI_TEXT !== 'object') return null;
  const k = 'camp.xc.say.' + String(key).replace(/^camp\.xc\./, ''); return typeof UI_TEXT[k] === 'string' ? UI_TEXT[k] : null;
}
function chatxVoiceLines() {
  const out = [], rows = typeof chatxRows === 'function' ? chatxRows() : [];
  rows.forEach(r => (r.lines || []).forEach(l => {
    const c = CHATXV.cast[l[0]], text = typeof UI_TEXT === 'object' ? UI_TEXT[l[1]] : ''; if (!c || typeof text !== 'string' || !text) return;
    const say = chatxSayOf(l[0], l[1]); out.push({ key: l[1], text, voice: c.voice, eleven: { id: c.id, model: c.model, say: say || '' } });
  }));
  return out;
}
if (typeof voicePackSource === 'function') voicePackSource({ id: 'campaign.chatterx', voice: 'cast', lines: chatxVoiceLines });
function chatxSpeak(who, text) {
  const c = CHATXV.cast[who]; if (!c || typeof voiceSay !== 'function' || typeof chatxOn !== 'function' || !chatxOn()) return false;
  return voiceSay(text, 1, c.voice, null, { kind: 'chatter', radio: who }); // meta.radio: src/radiofx.js puts the line through the radio // priority 1: the next line of an exchange waits (up to 6 s) for this one to end, not dropped
}
function chatxVoiceWatch(S, view) {
  if (!S || !view || view.bark === true) return false; // a wingman's own line (src/campbarks.js) is shown only: text first, no recording yet
  const id = view.id + ':' + view.i; if (S.saidId === id) return false; S.saidId = id;
  return chatxSpeak(view.who, view.text);
}
