// ---------- Radio sound on the characters' voices (card space-game-chatter-radio-fx, then space-game-chatter-radio-protocol; Troy, 29 Nov 2026) ----------
// A character's line is heard as radio, live in Web Audio (no files), only under ?chatter=1, only the exchanges' lines (src/campxchatvoice.js passes meta.radio = the speaker). Every line OPENS with the marine VHF snap
// (high-passed static hard-gated on for 90 ms, then a 40 ms gap), then the speaker's own channel cue; the voice goes through the radio chain (high-pass, low-pass, a crunch curve, a compressor, a quiet hiss under it); every line CLOSES with the
// speaker's cue. THE CUE is one for everybody since 2 Dec (Troy, picking from the options page): style L, click and tone, see radiofxStyleL (before that each speaker had a cue of their own: Morse initials, the carrier's blips). N panel (systems): the switch CAMP.flags.radiofx (on) and CAMP.radio.strength, k, 0 to 1 (0.6; 0 is no effect). The ship computer and every other voice are exactly as they were.
//   radiofxKind(who)             'ship' for Arjun, else 'fighter'
//   radiofxOn()                  the switch and a strength above 0, under ?chatter=1
//   radiofxCues(who)             { open: [cue...], close: [cue...] }, each cue a list: ['static', s] ['tail', s] ['gap', s] ['click', hz] ['beep', hz, s, gain, type] ['tone', hz1, hz2, s, gain] ['morse', '..-.', hz]
//   radiofxCueLen(list)          the seconds a cue list takes
//   radiofxPlan(who, k)          the numbers of one line, pure: { band: [hp, lp], crunch, hiss, open (the whole opening list with the snap), close, lead }; k 0 is { off: true }
//   radiofxCurve(c, n)           the crunch curve (1 + c) x / (1 + c |x|)
//   radiofxPlay(AC, dest, buf, who, k)  builds it on the context and starts it: { src, stop(), plan, dur }; src is the voice's source (its onended ends the line)
const RADIOFX = {
  snap: [['tail', 0.09], ['gap', 0.04]],   // every line opens with it: static high-passed at 900 Hz, hard-gated on for 90 ms at 0.42 k, then 40 ms of nothing
  pre: 0.03, closeGap: 0.02,               // s between the opening and the voice, and between the voice and the close
  tailHz: 900, burstHz: 2200, hissHz: 3000,
  voice: { hpLow: 60, hp: 300, lpTop: 7000, hi: [3200, 4100], crunch: 12, hiss: 0.045, ship: 0.45 },   // the radio chain: the high-pass slides from 60 to 300 Hz and the low-pass from 7000 to 3200 Hz (4100 for the cruiser) with k; the cruiser's crunch and hiss are 0.45 of a fighter's
  toneDrop: 7,                             // semitones the tone of the click-and-tone cue is pitched below the options page's L (Troy, 2 Dec 2026: "l for all pilots.. lower pitch though"); 0 is L as it was; Troy picked the 7 version on the page (L7) on 2 Dec
  cues: {}                                 // filled below: every speaker has the same cue (style L), see radiofxStyleL
};
// THE CUE (card space-game-radio-voices-too-loud; Troy, 2 Dec 2026, picking from the options page: "im thinking l for all pilots.. lower pitch though"): style L, CLICK AND TONE, for every pilot and the carrier alike. It opens with two clicks and a tone, and closes with a click and a lower tone;
// the tones are pitched RADIOFX.toneDrop semitones below the options page's L (1500 Hz open and 1000 Hz close there; 1001 and 667 at the 7 now). Every line still opens with the marine VHF snap first. A different drop or style changes this one function.
const radiofxToneHz = hz => Math.round(hz * Math.pow(2, -RADIOFX.toneDrop / 12));
function radiofxStyleL() {
  return { open: [['click', 1400], ['gap', 0.05], ['click', 1400], ['gap', 0.03], ['beep', radiofxToneHz(1500), 0.08, 0.14, 'sine']], close: [['click', 1400], ['gap', 0.03], ['beep', radiofxToneHz(1000), 0.1, 0.13, 'sine']] };
}
['hale', 'noor', 'pim', 'arjun'].forEach(w => { RADIOFX.cues[w] = radiofxStyleL(); });
// THE LEVELS (card space-game-radio-voices-too-loud; Troy, 2 Dec 2026, on headphones: "the voices are too loud.. especially the radio chatter, and the initial beeps"). Two settings, each 0 to 10 notches, kept in this
// browser: the radio VOICES (the characters' lines and the walk-in's traffic-control lines) and the radio BEEPS (the snap, the clicks, the blips and the Morse before and after a line). 10 is exactly how loud it was before
// this card; each notch down is 2 dB for the voices and 3 dB for the beeps; 0 is silent. The defaults are 7 for the voices (-6 dB) and 6 for the beeps (-12 dB). Applied at the next line; a different cue style needs no new numbers.
//   radiofxLevel(kind) / radiofxSetLevel(kind, n)   kind 'voice' or 'beep'; the notch, 0 to 10      radiofxGain(kind, n)   the multiplier of a notch (the current one when n is left out), 0 to 1
const RADIOLV = { store: { voice: 'longhaul.radio.voice', beep: 'longhaul.radio.beep' }, def: { voice: 7, beep: 6 }, db: { voice: 2, beep: 3 }, now: {}, loaded: false };
function radiofxLevelLoad() {
  if (RADIOLV.loaded) return; RADIOLV.loaded = true;
  ['voice', 'beep'].forEach(k => { let n = RADIOLV.def[k]; try { const v = localStorage.getItem(RADIOLV.store[k]); if (v !== null && v !== '' && Number.isFinite(Number(v))) n = Math.min(10, Math.max(0, Math.round(Number(v)))); } catch (e) { /* storage is optional */ } RADIOLV.now[k] = n; });
}
function radiofxLevel(kind) { radiofxLevelLoad(); return RADIOLV.now[kind] == null ? 10 : RADIOLV.now[kind]; }
function radiofxSetLevel(kind, n) {
  if (!RADIOLV.store[kind] || !Number.isFinite(Number(n))) return false;
  radiofxLevelLoad(); const v = Math.min(10, Math.max(0, Math.round(Number(n)))); RADIOLV.now[kind] = v;
  try { localStorage.setItem(RADIOLV.store[kind], String(v)); } catch (e) { /* storage is optional */ }
  return true;
}
function radiofxGain(kind, n) { const v = n == null ? radiofxLevel(kind) : Math.min(10, Math.max(0, Math.round(Number(n)) || 0)); return v <= 0 ? 0 : Math.pow(10, -(10 - v) * RADIOLV.db[kind] / 20); }
const radiofxKind = who => (who === 'arjun' ? 'ship' : 'fighter');
const radiofxClamp = s => Math.max(0, Math.min(1, Number(s) || 0));
function radiofxOn() {
  if (typeof chatxOn !== 'function' || !chatxOn()) return false;
  if (typeof CAMP !== 'object' || !CAMP.flags || !CAMP.flags.radiofx) return false;
  return radiofxClamp(CAMP.radio && CAMP.radio.strength) > 0;
}
const radiofxCues = who => RADIOFX.cues[who] || RADIOFX.cues.hale;
function radiofxCueLen(list) {
  return list.reduce((a, c) => a + (c[0] === 'static' || c[0] === 'tail' || c[0] === 'gap' ? c[1] : c[0] === 'click' ? 0.04 : c[0] === 'beep' ? c[2] + 0.01 : c[0] === 'tone' ? c[3] + 0.02 : c[0] === 'morse' ? c[1].split('').reduce((m, d) => m + (d === '.' ? 0.06 : 0.18) + 0.06, 0) : 0), 0);
}
function radiofxPlan(who, strength) {
  const k = radiofxClamp(strength); if (k <= 0) return { off: true };
  const V = RADIOFX.voice, ship = radiofxKind(who) === 'ship', cl = ship ? V.ship : 1, c = radiofxCues(who), open = RADIOFX.snap.concat(c.open);
  return { off: false, k, band: [Math.round(V.hpLow + (V.hp - V.hpLow) * k), Math.round(V.lpTop - (V.lpTop - V.hi[ship ? 1 : 0]) * k)], crunch: V.crunch * cl * k, hiss: V.hiss * cl * k, open, close: c.close, lead: radiofxCueLen(open) + RADIOFX.pre, gain: { voice: radiofxGain('voice'), beep: radiofxGain('beep') } };
}
function radiofxCurve(crunch, n) {
  n = n || 1024; const c = Math.max(0, Number(crunch) || 0), out = new Array(n);
  for (let i = 0; i < n; i++) { const x = i * 2 / (n - 1) - 1; out[i] = (1 + c) * x / (1 + c * Math.abs(x)); }
  return out;
}
function radiofxNoise(AC) { // one second of static from a fixed generator (the same every time, nothing random), kept on the context
  if (AC.__radioNoise) return AC.__radioNoise;
  const n = Math.max(1, Math.round(AC.sampleRate)), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let z = 12345;
  for (let i = 0; i < n; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; d[i] = z / 2147483648 - 1; }
  AC.__radioNoise = b; return b;
}
function radiofxPlay(AC, dest, buf, who, strength) {
  const plan = radiofxPlan(who, strength), t0 = AC.currentTime, nodes = [], ends = [], GV = radiofxGain('voice'), GB = radiofxGain('beep');
  const src = AC.createBufferSource(); src.buffer = buf;
  if (plan.off) { const og = AC.createGain(); og.gain.value = GV; og.connect(dest); src.connect(og); src.start(t0); return { src, plan, dur: buf.duration, stop() { try { src.stop(); } catch (e) { /* over */ } } }; }
  const k = plan.k, startAt = t0 + plan.lead, endAt = startAt + buf.duration;
  const gain = (v, to) => { const g = AC.createGain(); g.gain.value = v; if (to) g.connect(to); nodes.push(g); return g; };
  const filt = (type, f, q, to) => { const b = AC.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (to) b.connect(to); return b; };
  const out = gain(1, dest), vg = gain(1.1 * GV, out), comp = AC.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; comp.connect(vg);
  const sat = AC.createWaveShaper(); sat.curve = new Float32Array(radiofxCurve(plan.crunch)); sat.connect(comp);
  const lp = filt('lowpass', plan.band[1], 0.7, sat), hp = filt('highpass', plan.band[0], 0.7, lp); src.connect(hp);
  const noise = (from, to, loop) => { const n = AC.createBufferSource(); n.buffer = radiofxNoise(AC); n.loop = !!loop; n.connect(to); n.start(from); ends.push(n); return n; };
  const osc = (type, f, at, dur) => { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; o.start(at); o.stop(at + dur + 0.02); ends.push(o); return o; };
  const beep = (at, f, dur, level, type) => { const o = osc(type || 'sine', f, at, dur), g = gain(0, out); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + 0.005); g.gain.setValueAtTime(level, at + dur - 0.008); g.gain.linearRampToValueAtTime(0, at + dur); o.connect(g); };
  const cue = (list, t) => { // plays a cue list in sequence from t, the way the preview page does
    let at = t;
    list.forEach(c => {
      if (c[0] === 'gap') at += c[1];
      else if (c[0] === 'static') { const b = filt('bandpass', RADIOFX.burstHz, 0.7), g = gain(0, out); b.connect(g); noise(at, b).stop(at + c[1] + 0.05); g.gain.setValueAtTime(0.35 * k * GB, at); g.gain.exponentialRampToValueAtTime(0.001, at + c[1]); at += c[1]; }
      else if (c[0] === 'tail') { const h = filt('highpass', RADIOFX.tailHz, 0, null), g = gain(0, out); h.connect(g); noise(at, h).stop(at + c[1] + 0.02); g.gain.setValueAtTime(0, at); g.gain.setValueAtTime(0.42 * k * GB, at + 0.002); g.gain.setValueAtTime(0.42 * k * GB, at + c[1]); g.gain.setValueAtTime(0, at + c[1] + 0.003); at += c[1]; }
      else if (c[0] === 'click') { const o = osc('square', c[1], at, 0.05), g = gain(0, out); g.gain.setValueAtTime(0.12 * k * GB, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.035); o.connect(g); at += 0.04; }
      else if (c[0] === 'beep') { beep(at, c[1], c[2], c[3] * GB, c[4]); at += c[2] + 0.01; }
      else if (c[0] === 'tone') { const o = osc('sine', c[1], at, c[3]), g = gain(0, out); o.frequency.setValueAtTime(c[1], at); o.frequency.setValueAtTime(c[2], at + c[3] / 2); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(c[4] * GB, at + 0.008); g.gain.setValueAtTime(c[4] * GB, at + c[3] - 0.015); g.gain.linearRampToValueAtTime(0, at + c[3]); o.connect(g); at += c[3] + 0.02; }
      else if (c[0] === 'morse') c[1].split('').forEach(m => { const d = m === '.' ? 0.06 : 0.18; beep(at, c[2], d, 0.15 * GB, 'sine'); at += d + 0.06; });
    });
  };
  cue(plan.open, t0);
  const hb = filt('bandpass', RADIOFX.hissHz, 0.5), hg = gain(plan.hiss * GV, out); hb.connect(hg); noise(startAt, hb, true).stop(endAt + 0.05);
  cue(plan.close, endAt + RADIOFX.closeGap);
  src.start(startAt);
  return { src, plan, dur: buf.duration + plan.lead, stop() { [src].concat(ends).forEach(n => { try { n.stop(); } catch (e) { /* over */ } }); nodes.forEach(g => { try { g.gain.cancelScheduledValues(0); g.gain.value = 0; } catch (e) { /* over */ } }); } };
}
// the Settings meter for the beeps: one opening of Hale's radio (the snap and the Morse H) on its own at the level now set, no voice. Nothing when sound is off or the audio is not up.
function radiofxPreview() {
  try {
    if (typeof audioReady !== 'function' || !audioReady() || (typeof G === 'object' && (G.muted || G.volume <= 0))) return false;
    const b = AC.createBuffer(1, Math.round(AC.sampleRate * 0.3), AC.sampleRate);
    radiofxPlay(AC, AUD.master || AC.destination, b, 'hale', typeof CAMP === 'object' && CAMP.radio ? CAMP.radio.strength : 0.6); return true;
  } catch (e) { return false; }
}
