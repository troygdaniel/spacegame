// ---------- Radio sound on the characters' voices (card space-game-chatter-radio-fx; Troy, 29 Nov 2026: "likes the voices; wants them to sound like radio") ----------
// All three, subtle, made live with Web Audio (no new files): an OPEN (a click and about 120 ms of static just before the line), a radio FILTER over the voice (a band-pass of about 300 to 3400 Hz, light saturation,
// a quiet hiss bed while it speaks), and a CLOSE (a short burst of static and a click after it: the roger-beep feel, not a loud chirp). The cruiser's voice (Arjun) is cleaner than the fighters'. ONLY the characters' exchanges
// (src/campxchatvoice.js passes meta.radio = the speaker), only under ?chatter=1, and the N panel's switch (CAMP.flags.radiofx, default on) and strength (CAMP.radio.strength, 0 to 1, default 0.5; 0 is no effect at all).
// The ship computer, the wing's short calls and everything else are exactly as they were. The voice stays understandable: the band keeps the speech, the hiss sits well under it, the bursts are short.
//   radiofxKind(who)             'ship' for Arjun, else 'fighter'
//   radiofxOn()                  the switch and a strength above 0, under ?chatter=1
//   radiofxPlan(who, strength)   the numbers of one line, pure: { lead, band: [hp, lp], drive, hiss, burst, click, openMs, closeMs, tail }; strength 0 is { off: true }
//   radiofxCurve(drive, n)       the soft-clip curve of the saturation (an array of numbers: tanh, scaled so a quiet voice passes almost untouched)
//   radiofxPlay(AC, dest, buf, who, strength)  builds the chain on the context, starts it, and returns { src, stop(), plan, dur }: src is the voice's source (its onended ends the line), stop() silences everything at once
const RADIOFX = {
  lead: 0.13,                              // s the open takes before the voice begins (the click, then the static burst)
  openMs: 120, closeMs: 90, clickMs: 7,    // the static before and after, and a click's length
  tail: 0.04,                              // s the close waits after the voice's last sample
  kinds: {                                 // per speaker: the band, the saturation, the hiss and the bursts, each at full strength 1
    fighter: { hp: 300, lp: 3400, drive: 0.7, hiss: 0.014, burst: 0.11, click: 0.13 },
    ship: { hp: 200, lp: 5200, drive: 0.25, hiss: 0.006, burst: 0.06, click: 0.07 }   // the cruiser's comms: cleaner
  },
  clean: { hp: 40, lp: 12000 }             // the band at strength 0: wide open
};
const radiofxKind = who => (who === 'arjun' ? 'ship' : 'fighter');
const radiofxClamp = s => Math.max(0, Math.min(1, Number(s) || 0));
function radiofxOn() {
  if (typeof chatxOn !== 'function' || !chatxOn()) return false;
  if (typeof CAMP !== 'object' || !CAMP.flags || !CAMP.flags.radiofx) return false;
  return radiofxClamp(CAMP.radio && CAMP.radio.strength) > 0;
}
function radiofxPlan(who, strength) {
  const s = radiofxClamp(strength); if (s <= 0) return { off: true };
  const k = RADIOFX.kinds[radiofxKind(who)], lerp = (a, b, t) => a + (b - a) * t, S = s * 2; // 0.5 is the strength the card is tuned at: S = 1 there; 1 is twice as much
  return {
    off: false, lead: RADIOFX.lead, tail: RADIOFX.tail, openMs: RADIOFX.openMs, closeMs: RADIOFX.closeMs, clickMs: RADIOFX.clickMs,
    band: [Math.round(lerp(RADIOFX.clean.hp, k.hp, Math.min(1, S))), Math.round(lerp(RADIOFX.clean.lp, k.lp, Math.min(1, S)))],
    drive: Math.min(1, k.drive * S), hiss: k.hiss * S, burst: Math.min(0.3, k.burst * S), click: Math.min(0.3, k.click * S)
  };
}
function radiofxCurve(drive, n) {
  n = n || 257; const k = 1 + Math.max(0, drive) * 5, out = new Array(n), m = Math.tanh(k);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; out[i] = Math.tanh(k * x) / m; }
  return out;
}
function radiofxNoise(AC) { // one second of static from a fixed generator (the same every time, nothing random), kept on the context
  if (AC.__radioNoise) return AC.__radioNoise;
  const n = Math.max(1, Math.round(AC.sampleRate)), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let z = 12345;
  for (let i = 0; i < n; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; d[i] = z / 2147483648 - 1; }
  AC.__radioNoise = b; return b;
}
function radiofxPlay(AC, dest, buf, who, strength) {
  const plan = radiofxPlan(who, strength), t0 = AC.currentTime, nodes = [];
  const gain = (v, to) => { const g = AC.createGain(); g.gain.value = v; if (to) g.connect(to); nodes.push(g); return g; };
  const filt = (type, f, q, to) => { const b = AC.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (to) b.connect(to); return b; };
  const src = AC.createBufferSource(); src.buffer = buf;
  if (plan.off) { src.connect(dest); const at = t0; src.start(at); return { src, plan, dur: buf.duration, stop() { try { src.stop(); } catch (e) { /* over */ } } }; }
  const startAt = t0 + plan.lead, endAt = startAt + buf.duration, out = gain(1.15, dest);
  const sat = AC.createWaveShaper(); sat.curve = new Float32Array(radiofxCurve(plan.drive)); sat.connect(out);
  const lp = filt('lowpass', plan.band[1], 0.7, sat), hp = filt('highpass', plan.band[0], 0.7, lp); src.connect(hp);
  const noise = (from, to, f, loop) => { const n = AC.createBufferSource(); n.buffer = radiofxNoise(AC); n.loop = !!loop; const b = filt('bandpass', f, 0.8); n.connect(b); const g = gain(0, to); b.connect(g); n.start(from); nodes.push(n); return { n, g }; };
  const burst = (at, ms, level) => { // static that dies away, with the click at its head
    const b = noise(at, dest, 2400, false), len = ms / 1000; b.g.gain.setValueAtTime(0, at); b.g.gain.linearRampToValueAtTime(level, at + 0.004); b.g.gain.exponentialRampToValueAtTime(0.0008, at + len); b.n.stop(at + len + 0.02);
    const c = noise(at, dest, 1200, false), cl = plan.clickMs / 1000; c.g.gain.setValueAtTime(plan.click, at); c.g.gain.exponentialRampToValueAtTime(0.0008, at + cl); c.n.stop(at + cl + 0.01);
  };
  burst(t0, plan.openMs, plan.burst);
  const hiss = noise(startAt - 0.03, dest, 1800, true); hiss.g.gain.setValueAtTime(0, startAt - 0.03); hiss.g.gain.linearRampToValueAtTime(plan.hiss, startAt); hiss.g.gain.setValueAtTime(plan.hiss, endAt); hiss.g.gain.linearRampToValueAtTime(0, endAt + 0.03); hiss.n.stop(endAt + 0.05);
  burst(endAt + plan.tail, plan.closeMs, plan.burst * 0.8);
  src.start(startAt);
  return { src, plan, dur: buf.duration + plan.lead, stop() { [src, hiss.n].forEach(n => { try { n.stop(); } catch (e) { /* over */ } }); nodes.forEach(g => { if (g.gain) { try { g.gain.cancelScheduledValues(0); g.gain.value = 0; } catch (e) { /* over */ } } }); } };
}
