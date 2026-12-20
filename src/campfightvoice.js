// ---------- THE FIGHT RADIO, HEARD (card run-fight-voices; Troy, 16 Dec 2026, playing the quick calls of a dogfight: "i hear engines yes.. just not the chatter") ----------
// The quick calls of src/campfightradio.js are SPOKEN, each the moment its words come up, in the voice its pilot has in the exchanges (CHATXV.cast, src/campxchatvoice.js: the same ElevenLabs voices and models). Only a RECORDING is ever played, a file of the
// voice pack: Troy records them once with his own key (tools/voicepack.mjs --only campaign.fightradio; an agent never runs it). No recording: the words are shown as before, nothing is fetched, nothing waits, and no other voice speaks in its place.
//   THE SOUND     a light radio: a short squelch, the voice in a narrow band with a little grit and a faint hiss, a tick of static after it. No beeps and no long opening as the exchanges have (src/radiofx.js): the call must come with its words. The clips are cut to the speech
//                 (the recordings have up to 0.16 s of silence before it) and brought to about one loudness. Softer than an exchange. It goes into the game's master, so the volume and mute are honoured; so are the voice switch, the radio voices' and the radio beeps' levels (Settings, Sound),
//                 the N panel's Radio sound (off: a plain voice) and Chatter (fewer calls in Quiet, none in Off). The music and the effects are not turned down for it.
//   ONE AT A TIME while one is heard the radio (R.talk) starts no other call; what waits too long in that time is dropped, as ever, and an answer comes right after, if it is still true. A clip that is not there within CAMPFRV.lag ms of its words is not played late.
//   WHO GIVES WAY this does, to everything: it does not start while a voice, a radio scene, an exchange or the computer speaks, or while the microphone is open for Troy, and it is gone in CAMPFRV.fade s when one of them starts. The pause, a card, the hangar and the mute cut it.
//   THE FILES     are fetched one by one in the back of a battle, the calls that are likeliest and most urgent first, and kept as they are (about 20 kB each); one is decoded when it is first heard. A file that cannot be read is not asked for again.
// It only READS the radio and the sim. Its clock is the page's; nothing of the fight hangs on it, so a fight is the same with it on and off.
// The switch: CAMP.flags.fightvoice: false in the table, ON where Troy plays (campLanePage), the N panel's row 'Hear the quick radio calls'; ?fightvoice=0 or 1 in the address. It needs the calls themselves (campFrOn).
//   campFrVoiceOn()               the switch          campFrVoiceGoes()  and may a voice be heard now (Settings, the mute, Chatter)
//   campFrVoiceWho(key)           PURE: the pilot of a line: the third part of its key          campFrVoiceLines()  every line for the pack's catalogue: [{ key, text, voice, eleven: { id, model, say } }]
//   campFrVoiceHit(key)           the recording of a line, or null          campFrVoicePlan(k)  PURE: the numbers of the radio at strength k (0: a plain voice)
//   campFrVoiceFrame(scene, now)  once a frame of the battle: starts, cuts, and fetches ahead          campFrVoiceStop(how)  what is heard goes: 'fade' or 'cut'
const CAMPFRV = {
  source: 'campaign.fightradio',
  say: { tail: '[focused] ', onme: '[panicked] ', brk: '[urgent] ', brkl: '[urgent] ', brkr: '[urgent] ', shook: '[relieved] ', over: '[excited] ', near: '[shaky] ', kill: '[excited] ', got: '[urgent] ', last: '[focused] ', clear: '[relieved] ', warn: '[urgent] ', good: '[excited] ', thanks: '[relieved] ', ackminer: '[focused] ', acktransport: '[focused] ', ackcruiser: '[focused] ', ackhale: '[focused] ', ackfriend: '[focused] ', ackattack: '[excited] ', ackgo: '[focused] ' }, // (ack...: his answer to an order, src/campordack.js, 19 Dec 2026) // how a voice on eleven_v3 (Pim's, the only one that takes tags) says each kind of call: tags his exchanges use; never shown
  lag: 260,                              // ms after its words within which a clip not yet at hand may still start
  fade: 0.07, cut: 0.015,                // s it takes to go: when another voice starts; for the pause and the mute
  breath: 120,                           // ms of quiet after a call before the next may start
  level: 0.8, loud: 0.075, even: [0.6, 2.4], // against the radio voices' level (an exchange has 1.1); the loudness (rms) a clip is brought to, and by how much at the most
  radio: { hp: [80, 340], lp: [8000, 3300], crunch: 5, hiss: 0.03, hissHz: 2600, open: [0.028, 0.34], close: [0.05, 0.22], tickHz: 1300 }, // the band at strength 0 and 1 (Hz), the grit, the hiss; the squelch before and after: s, level (under the beeps' level)
  warm: { after: 1200, gap: 110 }, keep: 32, // ms into a battle before the first file is fetched, and between two; decoded clips kept
  file: new Map(), clips: new Map(), busy: 0, warmAt: 0, list: null, listFor: '', R: null, n: 0, now: null, count: { said: 0, faded: 0, late: 0 }
};
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.fightvoice = true; // ON on the page Troy plays, as the calls themselves are
const CAMPFRV_ADDR = { s: null, v: null, forced: null };
function campFrVoiceSet(on) { CAMPFRV_ADDR.forced = on === null || on === undefined ? null : !!on; return campFrVoiceOn(); } // the tests' way
function campFrVoiceOn() {
  if (typeof campFrOn !== 'function' || !campFrOn()) return false; if (CAMPFRV_ADDR.forced !== null) return CAMPFRV_ADDR.forced;
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''; if (s !== CAMPFRV_ADDR.s) { const m = /[?&]fightvoice=([^&#]*)/i.exec(s); CAMPFRV_ADDR.s = s; CAMPFRV_ADDR.v = m ? addrSwitch(m[1]) : null; } } catch (e) { CAMPFRV_ADDR.v = null; }
  return CAMPFRV_ADDR.v !== null ? CAMPFRV_ADDR.v : CAMP.flags.fightvoice === true;
}
const campFrVoiceGoes = () => campFrVoiceOn() && typeof voicePlayable === 'function' && !!voicePlayable() && radiofxGain('voice') > 0 && (typeof chatterMode !== 'function' || chatterMode() !== 'off');
// somebody else is heard, or Troy is speaking into the microphone
const campFrVoiceOther = s => (typeof voiceSpeaking === 'function' && voiceSpeaking()) || !!(s && s.m1s) || (typeof LISTEN === 'object' && !!LISTEN.s && (LISTEN.s.state === 'opening' || LISTEN.s.state === 'listening'));

// ---- the lines: who says each, and what the recorder is told ----
const campFrVoiceWho = key => { const p = String(key).split('.'); return p[0] === 'camp' && p[1] === 'fr' && CAMPFR.who.indexOf(p[2]) >= 0 ? p[2] : ''; };
const campFrVoiceCast = key => CHATXV.cast[campFrVoiceWho(key)] || null;
const campFrVoiceKeys = () => (typeof UI_TEXT === 'object' ? Object.keys(UI_TEXT) : []).filter(k => campFrVoiceWho(k));
function campFrVoiceLines() {
  return campFrVoiceKeys().map(key => { const c = campFrVoiceCast(key), text = UI_TEXT[key]; if (!c || typeof text !== 'string' || !text) return null; const tag = c.model === 'eleven_v3' ? CAMPFRV.say[key.split('.')[3]] || '' : ''; return { key, text, voice: c.voice, eleven: { id: c.id, model: c.model, say: tag ? tag + text : '' } }; }).filter(Boolean);
}
if (typeof voicePackSource === 'function') voicePackSource({ id: CAMPFRV.source, voice: 'cast', lines: campFrVoiceLines });
const campFrVoiceHit = key => { const c = campFrVoiceCast(key); return c && typeof voicePackFind === 'function' ? voicePackFind(uiText(key), c.voice) : null; };

// ---- the files ----
function campFrVoiceFile(id) { // a line's file as it is, asked for once
  const V = CAMPFRV; let f = V.file.get(id); if (f) return f; f = { state: 'wait', ab: null, p: null }; V.file.set(id, f); V.busy++;
  f.p = (async () => { try { const res = await fetch(VOICEPACK.dir + '/' + voicePackFile(id)); if (!res || !res.ok) throw new Error('no file'); f.ab = await res.arrayBuffer(); f.state = 'ok'; } catch (e) { f.state = 'bad'; } V.busy--; return f.state === 'ok'; })();
  return f;
}
function campFrVoiceTrim(buf) { // where the speech starts, how long it is (s), and what brings it to one loudness
  const all = { buf, from: 0, dur: buf.duration, gain: 1 }; if (typeof buf.getChannelData !== 'function') return all;
  const d = buf.getChannelData(0), sr = buf.sampleRate || d.length / buf.duration, V = CAMPFRV; let pk = 0; for (let i = 0; i < d.length; i++) { const x = Math.abs(d[i]); if (x > pk) pk = x; } if (!(pk > 0.002)) return all;
  const th = Math.max(0.004, pk * 0.03); let a = 0, b = d.length - 1; while (a < b && Math.abs(d[a]) < th) a++; while (b > a && Math.abs(d[b]) < th) b--; let e = 0; for (let i = a; i <= b; i++) e += d[i] * d[i]; const rms = Math.sqrt(e / (b - a + 1));
  const from = Math.max(0, a / sr - 0.012), to = Math.min(buf.duration, b / sr + 0.06); return { buf, from, dur: to - from, gain: Math.max(V.even[0], Math.min(V.even[1], V.loud / rms)) };
}
async function campFrVoiceClip(id) { // a line ready to play, or null
  const V = CAMPFRV, f = campFrVoiceFile(id); if (f.state === 'wait') await f.p; if (V.clips.has(id)) return V.clips.get(id); if (f.state !== 'ok') return null;
  try { const c = campFrVoiceTrim(await AC.decodeAudioData(f.ab.slice(0))); V.clips.set(id, c); if (V.clips.size > V.keep) V.clips.delete(V.clips.keys().next().value); return c; } catch (e) { f.state = 'bad'; f.ab = null; return null; }
}
function campFrVoiceList(C) { // the files this battle may need: of the pilots who are out (a line to one who is not is no use), the first line of every kind of call before the second of any, the urgent kinds first; his own ship's last (it says nothing while he flies it)
  const on = {}, hand = {}; (C.ships || []).forEach(u => { if (u.team !== 'earth' || u.kind !== 'fighter' || !(u.hp > 0)) return; const w = chatxRoleOf(u.squad); if (!w) return; on[w] = true; if (campFrHand(u)) hand[w] = true; });
  const seen = {}, rank = call => { const c = call.replace(/^(brk|order)[lr]$/, '$1'); return CAMPFR.prio[c === 'order' ? 'brk' : c] || 9; };
  return campFrVoiceKeys().map(k => { const p = k.split('.'); return { k, who: p[2], to: p.length > 5 ? p[4] : '', n: +p[p.length - 1], prio: rank(p[3]) }; }).filter(q => on[q.who] && (!q.to || on[q.to]))
    .sort((a, b) => (hand[a.who] ? 1 : 0) - (hand[b.who] ? 1 : 0) || a.n - b.n || b.prio - a.prio).map(q => campFrVoiceHit(q.k)).filter(h => h && !seen[h.id] && (seen[h.id] = true)).map(h => h.id);
}
function campFrVoiceWarm(C, now) { // one file at a time
  const V = CAMPFRV; if (!VOICEPACK.index || V.busy > 0 || now - V.warmAt < V.warm.gap || typeof fetch !== 'function') return false;
  if (!V.list || V.list.ix !== VOICEPACK.index) { V.list = { ix: VOICEPACK.index, ids: campFrVoiceList(C) }; } // (no recording at all: an empty list, and nothing is ever asked for)
  while (V.list.ids.length) { const id = V.list.ids.shift(); if (V.file.has(id)) continue; V.warmAt = now; campFrVoiceFile(id); return true; }
  return false;
}

// ---- the sound ----
function campFrVoicePlan(k) {
  const X = CAMPFRV.radio, mix = p => Math.round(p[0] + (p[1] - p[0]) * k); if (!(k > 0)) return { off: true, lead: 0, tail: 0 };
  return { off: false, k, band: [mix(X.hp), mix(X.lp)], crunch: X.crunch * k, hiss: X.hiss * k, open: X.open[1] * k, close: X.close[1] * k, lead: X.open[0] + 0.012, tail: X.close[0] + 0.01 };
}
function campFrVoiceSound(clip) { // builds it and starts it: { secs, stop(s) }
  const V = CAMPFRV, X = V.radio, P = campFrVoicePlan(typeof radiofxOn === 'function' && radiofxOn() ? radiofxClamp(CAMP.radio.strength) : 0), t0 = AC.currentTime, at = t0 + P.lead, end = at + clip.dur, GV = radiofxGain('voice'), GB = radiofxGain('beep'), list = [];
  const gain = (v, to) => { const g = AC.createGain(); g.gain.value = v; g.connect(to); return g; }, flt = (type, hz, to) => { const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = 0.7; f.connect(to); return f; };
  const out = gain(1, AUD.master || AC.destination), vg = gain(V.level * GV, out), src = AC.createBufferSource(), even = AC.createGain(); src.buffer = clip.buf; even.gain.value = clip.gain; src.connect(even); list.push(src);
  if (P.off) even.connect(vg);
  else {
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.12; comp.connect(vg);
    const sat = AC.createWaveShaper(); sat.curve = new Float32Array(radiofxCurve(P.crunch)); sat.connect(comp); even.connect(flt('highpass', P.band[0], flt('lowpass', P.band[1], sat)));
    const noise = (from, to, node) => { const n = AC.createBufferSource(); n.buffer = radiofxNoise(AC); n.loop = true; n.connect(node); n.start(from); n.stop(to); list.push(n); };
    const puff = (from, secs, level, dies) => { const g = gain(0, out); g.gain.setValueAtTime(0, from); g.gain.linearRampToValueAtTime(level * GB, from + 0.003); if (dies) g.gain.exponentialRampToValueAtTime(0.0005, from + secs); else { g.gain.setValueAtTime(level * GB, from + secs - 0.004); g.gain.linearRampToValueAtTime(0, from + secs); } noise(from, from + secs + 0.01, flt('highpass', X.tickHz, g)); };
    if (GB > 0) { puff(t0, X.open[0], P.open, false); puff(end, X.close[0], P.close, true); }
    noise(at, end, flt('bandpass', X.hissHz, gain(P.hiss * GV, out)));
  }
  src.onended = () => { setTimeout(() => { try { out.disconnect(); } catch (e) { /* gone */ } }, 400); }; src.start(at, clip.from, clip.dur);
  return { secs: P.lead + clip.dur + P.tail, plan: P, stop(s) { try { const now = AC.currentTime; out.gain.cancelScheduledValues(now); out.gain.setValueAtTime(1, now); out.gain.linearRampToValueAtTime(0, now + s); list.forEach(n => { try { n.stop(now + s + 0.02); } catch (e) { /* over */ } }); } catch (e) { /* the sound must never break the game */ } } };
}

// ---- one call ----
function campFrVoiceOver(c) { const V = CAMPFRV; if (c.off) { c.off(); c.off = null; } if (V.now === c) V.now = null; c.R.talk = !!V.now; }
function campFrVoiceStop(how) { const V = CAMPFRV, c = V.now; if (!c) return false; if (c.snd) { c.snd.stop(how === 'cut' ? V.cut : V.fade); V.count.faded++; } campFrVoiceOver(c); return true; }
function campFrVoiceStart(c, clip, now) { try { c.snd = campFrVoiceSound(clip); c.endAt = now + c.snd.secs * 1000 + CAMPFRV.breath; CAMPFRV.count.said++; return true; } catch (e) { campFrVoiceOver(c); return false; } }
function campFrVoiceSay(s, R, key, now) { // true when the call has a recording and it is started or on its way
  const V = CAMPFRV, hit = campFrVoiceHit(key); if (!hit || V.now || campFrVoiceOther(s)) return false; const f = V.file.get(hit.id); if (f && f.state === 'bad') return false;
  if (typeof audioReady !== 'function' || !audioReady() || (typeof AC.state === 'string' && AC.state !== 'running')) return false; // (a held context would play it late)
  const c = V.now = { key, id: hit.id, R, at: now, endAt: 0, snd: null, hush: R.hush | 0, off: null }; R.talk = true;
  if (s.events && typeof s.events.on === 'function') { const cut = () => { if (V.now === c) campFrVoiceStop('cut'); }; s.events.on('pause', cut); s.events.on('shutdown', cut); c.off = () => { s.events.off('pause', cut); s.events.off('shutdown', cut); }; }
  const clip = V.clips.get(hit.id); if (clip) return campFrVoiceStart(c, clip, now);
  campFrVoiceClip(hit.id).then(k => { if (V.now !== c) return; const t = performance.now(); if (!k || t - c.at > V.lag || !campFrVoiceGoes() || campFrVoiceOther(s)) { V.count.late++; campFrVoiceOver(c); return; } campFrVoiceStart(c, k, t); });
  return true;
}
function campFrVoiceFrame(s, now) {
  const V = CAMPFRV, R = s && s.chx && s.chx.fr; if (!R) { campFrVoiceStop('cut'); return false; }
  if (V.R !== R) { campFrVoiceStop('cut'); V.R = R; V.n = R.n; V.list = null; V.warmAt = now + V.warm.after; } // a new battle
  const goes = campFrVoiceGoes(), play = s.mode === 'play', c = V.now;
  if (c) {
    if (!goes || !play) campFrVoiceStop('cut');
    else if ((R.hush | 0) !== c.hush || campFrVoiceOther(s)) campFrVoiceStop('fade');          // the radio has given way to somebody: so does the voice
    else if (c.snd ? now >= c.endAt : now - c.at > V.lag) { if (!c.snd) V.count.late++; campFrVoiceOver(c); }
  }
  if (R.n !== V.n) { V.n = R.n; const row = R.rows[R.rows.length - 1]; if (row && row.key && goes && campFrShowing(s)) campFrVoiceSay(s, R, row.key, now); } // a call has just come up: heard with its words, or not at all
  if (goes && play && s.camp && !s.camp.result) campFrVoiceWarm(s.camp, now);
  return !!V.now;
}
