// ---------- Radio sound on the characters' voices (card space-game-chatter-radio-fx; Troy, 29 Nov 2026: "likes the voices; wants them to sound like radio") ----------
// All three, subtle, made live with Web Audio (no new files): an OPEN (a click and about 120 ms of static just before the line), a radio FILTER over the voice (a high-pass and low-pass band (about 300 to 4300 Hz at the default), a saturation "crunch" and a compressor,
// a quiet hiss bed while it speaks), and a CLOSE (a short burst of static and a click after it: the roger-beep feel, not a loud chirp). The cruiser's voice (Arjun) is cleaner than the fighters'. ONLY the characters' exchanges
// (src/campxchatvoice.js passes meta.radio = the speaker), only under ?chatter=1, and the N panel's switch (CAMP.flags.radiofx, default on) and strength (CAMP.radio.strength, 0 to 1, default 0.6; 0 is no effect at all).
// The ship computer, the wing's short calls and everything else are exactly as they were. The voice stays understandable: the band keeps the speech, the hiss sits well under it, the bursts are short.
//   radiofxKind(who)             'ship' for Arjun, else 'fighter'
//   radiofxOn()                  the switch and a strength above 0, under ?chatter=1
//   radiofxPlan(who, k)          the numbers of one line, pure: { lead, band: [hp, lp], crunch, hiss, open: {click, burst}, close: {burst, click} }; strength 0 is { off: true }
//   radiofxCurve(crunch, n)      the saturation curve: (1 + c) x / (1 + c |x|), an array of numbers (c 0 is a straight line)
//   radiofxPlay(AC, dest, buf, who, strength)  builds the chain on the context, starts it, and returns { src, stop(), plan, dur }: src is the voice's source (its onended ends the line), stop() silences everything at once
const RADIOFX = {
  lead: 0.16,                              // s from the click to the voice: the open's static runs 130 ms of it
  open: { click: 1600, clickGain: 0.12, burst: 0.13, burstGain: 0.35 },       // each times k
  close: { gap: 0.02, burst: 0.16, burstGain: 0.30, clickAt: 0.17, click: 1200, clickGain: 0.10 },
  band: { hp: [180, 220], lp: [6000, 2800], lpShip: 1800 },                    // the high-pass is a + b k, the low-pass a - b k
  crunch: [14, 5], hiss: [0.05, 0.025], hissHz: 3000, burstHz: 2200            // [fighter, cruiser], each times k
};
const radiofxKind = who => (who === 'arjun' ? 'ship' : 'fighter');
const radiofxClamp = s => Math.max(0, Math.min(1, Number(s) || 0));
function radiofxOn() {
  if (typeof chatxOn !== 'function' || !chatxOn()) return false;
  if (typeof CAMP !== 'object' || !CAMP.flags || !CAMP.flags.radiofx) return false;
  return radiofxClamp(CAMP.radio && CAMP.radio.strength) > 0;
}
function radiofxPlan(who, strength) {
  const k = radiofxClamp(strength); if (k <= 0) return { off: true };
  const ship = radiofxKind(who) === 'ship', R = RADIOFX, i = ship ? 1 : 0;
  return {
    off: false, k, lead: R.lead,
    band: [Math.round(R.band.hp[0] + R.band.hp[1] * k), Math.round(R.band.lp[0] - (ship ? R.band.lpShip : R.band.lp[1]) * k)],
    crunch: R.crunch[i] * k, hiss: R.hiss[i] * k, hissHz: R.hissHz,
    open: { click: R.open.click, clickGain: R.open.clickGain * k, burst: R.open.burst, burstGain: R.open.burstGain * k },
    close: { gap: R.close.gap, burst: R.close.burst, burstGain: R.close.burstGain * k, clickAt: R.close.clickAt, click: R.close.click, clickGain: R.close.clickGain * k }
  };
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
  const plan = radiofxPlan(who, strength), t0 = AC.currentTime, nodes = [], ends = [];
  const src = AC.createBufferSource(); src.buffer = buf;
  if (plan.off) { src.connect(dest); src.start(t0); return { src, plan, dur: buf.duration, stop() { try { src.stop(); } catch (e) { /* over */ } } }; }
  const gain = (v, to) => { const g = AC.createGain(); g.gain.value = v; if (to) g.connect(to); nodes.push(g); return g; };
  const filt = (type, f, q, to) => { const b = AC.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (to) b.connect(to); return b; };
  const startAt = t0 + plan.lead, endAt = startAt + buf.duration, out = gain(1, dest);
  const vg = gain(1.1, out), comp = AC.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; comp.connect(vg);
  const sat = AC.createWaveShaper(); sat.curve = new Float32Array(radiofxCurve(plan.crunch)); sat.connect(comp);
  const lp = filt('lowpass', plan.band[1], 0.7, sat), hp = filt('highpass', plan.band[0], 0.7, lp); src.connect(hp);
  const noise = (from, to, f, q, loop) => { const n = AC.createBufferSource(); n.buffer = radiofxNoise(AC); n.loop = !!loop; const b = filt('bandpass', f, q); n.connect(b); const g = gain(0, to); b.connect(g); n.start(from); ends.push(n); return { n, g }; };
  const burst = (at, dur, level) => { const b = noise(at, out, RADIOFX.burstHz, 0.7, false); b.g.gain.setValueAtTime(level, at); b.g.gain.exponentialRampToValueAtTime(0.001, at + dur); b.n.stop(at + dur + 0.05); };
  const click = (at, f, level) => { const o = AC.createOscillator(); o.type = 'square'; o.frequency.value = f; const g = gain(0, out); g.gain.setValueAtTime(level, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.035); o.connect(g); o.start(at); o.stop(at + 0.05); ends.push(o); };
  click(t0, plan.open.click, plan.open.clickGain); burst(t0, plan.open.burst, plan.open.burstGain);
  const hiss = noise(startAt, out, plan.hissHz, 0.5, true); hiss.g.gain.value = plan.hiss; hiss.n.stop(endAt + 0.05);
  burst(endAt + plan.close.gap, plan.close.burst, plan.close.burstGain); click(endAt + plan.close.clickAt, plan.close.click, plan.close.clickGain);
  src.start(startAt);
  return { src, plan, dur: buf.duration + plan.lead, stop() { [src].concat(ends).forEach(n => { try { n.stop(); } catch (e) { /* over */ } }); nodes.forEach(g => { try { g.gain.cancelScheduledValues(0); g.gain.value = 0; } catch (e) { /* over */ } }); } };
}
