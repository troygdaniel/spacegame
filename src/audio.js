// ---------- Audio: synthesized ambient pads, engine hum and one-shot effects ----------
// Everything is Web Audio, no files. It shares the one AudioContext (AC) that beep() in common.js uses.
// One shared reverb gives it room and a fixed pool of voices plays every effect: see "weight" below.
// Volume and mute come from G.volume and G.muted (set in the pause menu, meta.js) through one master gain.
// installAudio(game) hooks each scene's create, update, pause, resume and shutdown events,
// so the scenes need no code for loops; only sfx('name') calls replace beep() at a few spots.

const AUD = { master: null, noise: null, amb: null, eng: null, cru: null, beam: null, lvl: undefined, ducked: false, gesture: false, rev: null, pool: null, sendNow: undefined };
// Each pad has its own level on top of the master volume (G.volume and mute), so a pad that is only noise can sit low
// without turning the others down. The planet wind is hiss with no pitch, so it reads much louder than a tone of the same
// size: it sits about 8 dB under the quietest effect (it was 16 dB over a laser shot at level 1) (tests/surface.mjs measures it against laser, tick, hit and boom).
// The ship's bed (kind 'ship', SHIPBED below) is written in the board's own small numbers and brought up here: 8 puts its steady part about 3 dB under the
// station pad as the ear weighs them (A-weighted, after the master's compressor), so it sits under speech and under the text scenes.
const AMB_LEVEL = { station: 1, space: 1, wind: 0.06, ship: 8 };
const ambLevel = kind => AMB_LEVEL[kind] === undefined ? 1 : AMB_LEVEL[kind];

// ---------- the effects volume, and the mix under the music (card space-game-music) ----------
// FX.vol is Settings > Sound > Effects: one scale (0 to 1, tenths) for every game sound except the ship's voice and the music: each effect, the
// beeps and clicks, the engine hum, the thrusters, the cruise hum and the scene pads. It sits under the master volume and M, which still apply to
// everything. It scales the level a sound is given when it is scheduled, so the share an effect sends to the reverb follows it. At 1, with no music
// playing, nothing changes: every level in tests/sfxlevels.mjs and tests/audiolevels.mjs is as it was.
// While the music plays (MUS.bus, src/music.js) the effects are eased to FX.under.effects and the pads (the space drone sits in the music's own low
// band and was masking it) to FX.under.pad, on top of FX.vol; both come back when the music stops (syncMaster follows it).
const FX = { vol: 1, store: 'longhaul.fx.vol', under: { effects: 0.75, pad: 0.45 } };
function fxLoad() { try { const v = parseFloat(localStorage.getItem(FX.store)); if (Number.isFinite(v)) FX.vol = Math.min(1, Math.max(0, Math.round(v * 10) / 10)); } catch (e) { /* storage is optional */ } }
function fxSetVol(v) { FX.vol = Math.min(1, Math.max(0, Math.round(v * 10) / 10)); try { localStorage.setItem(FX.store, String(FX.vol)); } catch (e) { /* storage is optional */ } }
const fxMusic = () => typeof MUS !== 'undefined' && !!MUS.bus; // the music is playing now
const fxScale = () => FX.vol * (fxMusic() ? FX.under.effects : 1);                       // what an effect, a click or the engine is multiplied by
const padScale = kind => ambLevel(kind) * FX.vol * (fxMusic() ? FX.under.pad : 1);     // a pad's own level, before the pause duck
fxLoad();

function audioReady() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (!AUD.master) {
      const comp = AC.createDynamicsCompressor(); // keeps stacked effects from clipping
      AUD.master = AC.createGain();
      AUD.master.connect(comp); comp.connect(AC.destination); AUD.own = AUD.master;   // (AUD.own: the game's own master, behind the compressor: the blasts' own path is made only for it, see soundPool)
      AUD.master.gain.value = G.muted ? 0 : G.volume;
      AC.onstatechange = () => resumeAudio(); // the system took the output, or the browser held the context: it is woken at once, not at the next tick
    }
    return true;
  } catch (e) { return false; }
}

function syncMaster() {
  if (!AUD.master) return;
  AUD.master.gain.setTargetAtTime(G.muted ? 0 : G.volume * (AUD.pauseK > 0 && AUD.pauseK < 1 ? AUD.pauseK : 1), AC.currentTime, 0.05);
  if (AUD.pool && AUD.pool.blast && AUD.pool.ac === AC) AUD.pool.blast.in.gain.setTargetAtTime(G.muted ? 0 : G.volume * (AUD.pauseK > 0 && AUD.pauseK < 1 ? AUD.pauseK : 1), AC.currentTime, 0.05);   // (the blasts' own path follows the same volume, mute and pause)   // (AUD.pauseK: the Campaign's pause card is up, src/rvpause.js: what is left of the volume)
  fxSync();
  resumeAudio(); // after M unmutes, wake a suspended context
}
// the pad follows the Effects volume and the music coming and going (the effects and the engine read them when they are scheduled)
function fxSync() {
  const a = AUD.amb; if (!a || !AC) return;
  const want = padWant(a);
  if (a.want !== undefined && Math.abs(want - a.want) < 1e-6) return;
  a.want = want; a.out.gain.setTargetAtTime(want, AC.currentTime, 0.8);
}
// the level a pad is eased to: its own level, the pause duck, and for the ship's bed how near the ship is (a.rise: 1 aboard; SHIPBED.rise)
const padWant = a => padScale(a.kind) * (AUD.ducked ? 0.3 : 1) * (a.rise === undefined ? 1 : a.rise);

// A context that is not running is woken: 'suspended' (the browser held it, the output went away) and 'interrupted' (the system took the output); a closed one cannot be. The browser may refuse (no key or click yet, which AUD.gesture covers, or the device is gone): that is tried again at the next tick, and is never an error
function resumeAudio() {
  if (!AC || !AUD.gesture || G.muted || AC.state === 'running' || AC.state === 'closed') return;
  try { const p = AC.resume(); if (p && typeof p.catch === 'function') p.catch(() => { /* the next tick asks again */ }); } catch (e) { /* the next tick asks again */ }
}

// brown-ish noise (each sample leans on the one before): the ship bed's rumble and air, as Troy's board makes them. Four seconds, made once
function brownBuf() {
  if (!AUD.brown) {
    const n = AC.sampleRate * 4, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    AUD.brown = b;
  }
  return AUD.brown;
}
function noiseBuf() {
  if (!AUD.noise) {
    const n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AUD.noise = b;
  }
  return AUD.noise;
}

// ---------- building blocks (each returns the started source so a loop can stop it) ----------
function aOsc(list, type, f, dest, gain) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = f; g.gain.value = gain;
  o.connect(g); g.connect(dest); o.start(); list.push(o);
  return o;
}
function aNoise(list, dest, ftype, f, q, gain) {
  const s = AC.createBufferSource(), flt = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf(); s.loop = true;
  flt.type = ftype; flt.frequency.value = f; flt.Q.value = q; g.gain.value = gain;
  s.connect(flt); flt.connect(g); g.connect(dest); s.start(); list.push(s);
  return flt;
}
function aLfo(list, param, rate, depth) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.frequency.value = rate; g.gain.value = depth;
  o.connect(g); g.connect(param); o.start(); list.push(o);
}

// ---------- looping pads: one per scene ----------
const PADS = {
  station(list, out) { // warm mains hum, beating pair plus a soft air bed
    aOsc(list, 'sine', 55, out, 0.5); aOsc(list, 'sine', 55.7, out, 0.5); aOsc(list, 'triangle', 110.4, out, 0.12);
    aNoise(list, out, 'lowpass', 260, 0.7, 0.35);
    aLfo(list, out.gain, 0.11, 0.12);
  },
  space(list, out) { // deep drone: a low fifth through a slowly breathing filter
    const flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 220; flt.Q.value = 2;
    flt.connect(out);
    aOsc(list, 'sawtooth', 41, flt, 0.28); aOsc(list, 'sawtooth', 61.7, flt, 0.18); aOsc(list, 'sine', 82.4, out, 0.2);
    aLfo(list, flt.frequency, 0.07, 70);
  },
  wind(list, out) { // gusting noise over a low rumble
    const flt = aNoise(list, out, 'bandpass', 600, 0.7, 0.55);
    aNoise(list, out, 'lowpass', 120, 0.5, 0.5);
    aLfo(list, flt.frequency, 0.17, 260);
    aLfo(list, out.gain, 0.09, 0.2);
  },
  ship(list, out) { // aboard the cruiser: Troy's board bed (SHIPBED): an engine rumble that breathes, a faint high air, a slow throb (a beating pair); the console blips ride on it (shipBlip)
    const B = SHIPBED, part = (r, type) => {
      const s = AC.createBufferSource(), flt = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = brownBuf(); s.loop = true; flt.type = type; flt.frequency.value = r.f; flt.Q.value = r.q; g.gain.value = r.gain;
      s.connect(flt); flt.connect(g); g.connect(out); s.start(); list.push(s);
      return g;
    };
    aLfo(list, part(B.rumble, 'lowpass').gain, B.rumble.breath, B.rumble.depth);
    part(B.air, 'bandpass');
    B.throb.f.forEach(f => aOsc(list, 'sine', f, out, B.throb.gain));
  }
};

// ---------- the ship's bed: what you hear aboard the cruiser (Troy, 12 Dec 2026: "the agentboard sound effects for background.. that would be good to hear when we get into the ship") ----------
// The recipe is the ambient bed of Troy's agentboard page, part for part and in its own numbers: brown noise through a 140 Hz low-pass whose level breathes every 14 s (the engine),
// the same noise through a band at 2.6 kHz (air), two sines at 55 and 55.6 Hz that beat every 1.7 s (the throb), and now and then one or two short high sine notes far off (idle consoles).
// It is a pad like the others (startAmbient('ship')): one at a time, through AUD.master, so the volume, M, the Effects volume, the dip under the music and the pause duck all apply, and it
// fades out when the scene is left. AMB_LEVEL.ship is its level. It plays in the walk's scenes aboard the ship (SHIPBED.steps; the opening from the moment the camera is inside), not in flight.
// THE SWITCH: CAMP.flags.shipbed (on), the address ?shipbed=0 = no bed there, as before (those scenes had no pad at all).
const SHIPBED = {
  addr: 'shipbed',
  steps: ['readyroom', 'corridor', 'briefing', 'briefroom', 'crew'],   // the walk's scenes aboard the cruiser (src/walkin.js ids); 'opening' joins once its camera is inside the ship (shipBedInside)
  rumble: { f: 140, q: 0.4, gain: 0.02, breath: 0.07, depth: 0.007 },   // the engine: low-pass Hz and Q, level, how fast it breathes (Hz) and by how much
  air: { f: 2600, q: 0.8, gain: 0.0035 },                               // the air: band Hz and Q, level
  throb: { f: [55, 55.6], gain: 0.008 },                                // the throb: the two sines and the level of each
  blip: { notes: [880, 988, 1109, 1319, 1480], dur: 0.05, vol: 0.016, vol2: 0.012, gap2: 0.09, again: 0.6, wait: [4000, 7000], send: 0.5 }, // the consoles: the notes, a note's length, the first and the second note's level (before the Effects volume; a UI tick is 0.03), the second's delay and chance, the wait between (ms: at least, plus up to), the reverb share
  retry: 1000, memo: { s: null, v: null },
  // THE RISE (Troy, 13 Dec 2026, playing: "the ship sound .. it should slowly come up.. as we approach the ship", "from title"): the bed is already there on the title, far away, holds there through
  // the map intro, and comes up with the opening's push in to its full level at the moment the camera is inside. One pad all the way: only its fade gain is eased, nothing is started again.
  // faint: the share of the full level on the title; tau: how fast the gain follows the camera (s); jump, tauJump: a change bigger than jump in one frame (Esc cuts the shot) is eased slower, so it never steps.
  // THE SWITCH: CAMP.flags.shipbedrise (on), the address ?shipbedrise=0 = as before (the bed starts only once the camera is inside). Under shipbed: with that off there is no bed at all.
  rise: { addr: 'shipbedrise', faint: 0.1, tau: 0.12, jump: 0.2, tauJump: 0.5, memo: { s: null, v: null } }
};
function shipBedSwitch(addr, M) { // the address (?name=0 or =1; the last one counts), then the table's switch
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '';
    if (M.s !== s) { let v = null; s.replace(/^[?#]/, '').split('&').forEach(q => { const eq = q.indexOf('='), k = (eq < 0 ? q : q.slice(0, eq)).trim().toLowerCase(); if (k === addr) v = typeof addrSwitch === 'function' ? addrSwitch(eq < 0 ? '' : q.slice(eq + 1)) : null; }); M.s = s; M.v = v; }
    if (M.v !== null) return M.v;
  } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(addr);
}
const shipBedOn = () => shipBedSwitch(SHIPBED.addr, SHIPBED.memo);
const shipBedRiseOn = () => shipBedOn() && shipBedSwitch(SHIPBED.rise.addr, SHIPBED.rise.memo);
// THE RISE'S NUMBER (pure): the share of the bed's full level. place: 'title' (and the map intro, where the shot's clock stands still), 'zoom' (zp: 0 to 1 of the push in), anything else = aboard.
// Through the zoom it goes from faint to 1 along the stage's own ease, evenly as the ear hears it (in dB, not in gain), so it never steps and never falls. Off: 1 (the bed is only ever aboard).
function shipBedRise(place, zp) {
  const R = SHIPBED.rise; if (!shipBedRiseOn()) return 1;
  if (place === 'title') return R.faint;
  if (place !== 'zoom') return 1;
  const p = Math.max(0, Math.min(1, +zp || 0)), e = p * p * p * (p * (p * 6 - 15) + 10);
  return Math.min(1, Math.pow(R.faint, 1 - e));
}
// where the opening's camera is now, as the rise reads it (the stage's own state: the title picture, the push in and how far along it is, inside)
function shipBedRiseNow(step) {
  if (step !== 'opening') return shipBedRise('in');
  const st = typeof OPENSTAGE === 'object' && OPENSTAGE ? OPENSTAGE.st : null; if (!st) return shipBedRise('title');
  return st.phase === 'in' ? shipBedRise('in') : st.phase === 'zoom' ? shipBedRise('zoom', st.zdur > 0 ? st.zt / st.zdur : 1) : shipBedRise('title');
}
// the bed's fade gain is eased to its share (never set at once, never a new pad); the hook's dips (src/openhook.js) multiply the same a.want, which is the full level aboard
function shipBedLevel(f) {
  const a = AUD.amb, R = SHIPBED.rise; if (!a || a.kind !== 'ship' || !AC) return;
  const was = a.rise === undefined ? 1 : a.rise; if (Math.abs(f - was) < 1e-4 && !(f === 1 && was !== 1)) return;
  a.rise = f; a.want = padWant(a);
  try { a.out.gain.setTargetAtTime(a.want, AC.currentTime, Math.abs(f - was) > R.jump ? R.tauJump : R.tau); } catch (e) { /* sound is optional */ }
}
const shipBedInside = () => typeof OPENSTAGE === 'object' && !!OPENSTAGE && !!OPENSTAGE.st && OPENSTAGE.st.phase === 'in'; // the opening's camera has come through the hull
// THE CHOOSER: the pad a walk scene asks for. step: the walk's scene on screen (walkId); inside: for the opening, is the camera in the ship. 'ship', or null: no pad (what every walk scene had)
function shipBedKind(step, inside) {
  if (!shipBedOn() || !step) return null;
  return SHIPBED.steps.indexOf(step) >= 0 || (step === 'opening' && !!inside) ? 'ship' : null;
}
// the WalkIn scene's frame: the bed follows the walk's scene (started once, never two; let go when the walk moves on to the launch)
function shipBedTick(sc, time) {
  const w = sc && sc.w, step = w && typeof walkId === 'function' ? walkId(w) : '', kind = sc && sc.leaving ? null : shipBedKind(step, step === 'opening' && (shipBedInside() || shipBedRiseOn())), on = !!AUD.amb && AUD.amb.kind === 'ship'; // (with the rise the opening has the bed from its first frame, faint)
  if (kind === 'ship' && !on) { const now = typeof time === 'number' ? time : Date.now(); if (AUD.shipTry === undefined || now < AUD.shipTry || now - AUD.shipTry >= SHIPBED.retry) { AUD.shipTry = now; startAmbient('ship', shipBedRiseNow(step)); } } // (no audio at all: asked again a second later, not every frame)
  else if (kind === 'ship') shipBedLevel(shipBedRiseNow(step));
  else if (on) { stopAmbient(); AUD.shipTry = undefined; }
  return kind;
}
// the Title scene's frame (the rise only): on the opening's title, where the cruiser is shown, the bed plays far away. It waits for the first key or click (the browser gives no sound before it),
// then fades in to the faint level; the title's own sounds are untouched (it has no pad). A title that is leaving keeps it: the opening takes it over, any other scene lets it go (installAudio).
function shipBedTitleTick(sc, time) {
  const want = !!sc && !!sc.openTitle && shipBedRiseOn() && !(typeof theatreQuiet === 'function' && theatreQuiet(sc)), on = !!AUD.amb && AUD.amb.kind === 'ship';
  if (want && !on) { if (sc.leaving || !AUD.gesture) return null; const now = typeof time === 'number' ? time : Date.now(); if (AUD.shipTry === undefined || now < AUD.shipTry || now - AUD.shipTry >= SHIPBED.retry) { AUD.shipTry = now; startAmbient('ship', shipBedRise('title')); } }
  else if (want) shipBedLevel(shipBedRise('title'));
  else if (on) { stopAmbient(); AUD.shipTry = undefined; }
  return want ? 'ship' : null;
}
// one idle console note, or two, then the wait for the next: on the effects' own voices (the Effects volume and the music's dip apply; silent while muted, paused or with no sound)
function shipBlip(a) {
  const B = SHIPBED.blip;
  a.timer = setTimeout(() => {
    if (AUD.amb !== a) return;
    if (!G.muted && G.volume > 0 && FX.vol > 0 && !AUD.ducked && AC && AC.state === 'running') {
      const was = AUD.sendNow, wl = AUD.lvl, note = () => B.notes[Math.random() * B.notes.length | 0], t = AC.currentTime, far = a.rise === undefined ? 1 : a.rise; // (far: the consoles are as far away as the bed is, SHIPBED.rise)
      AUD.sendNow = B.send; AUD.lvl = 1;
      try { const f = note(); swell(t, 'sine', f, f, B.dur, B.vol * far, 0.02); if (Math.random() < B.again) { const f2 = note(); swell(t + B.gap2, 'sine', f2, f2, B.dur, B.vol2 * far, 0.02); } } catch (e) { /* audio is optional */ } finally { AUD.sendNow = was; AUD.lvl = wl; }
    }
    shipBlip(a);
  }, B.wait[0] + Math.random() * B.wait[1]);
}

function fadeOutAndStop(out, list, secs) {
  try { out.gain.cancelScheduledValues(AC.currentTime); out.gain.setTargetAtTime(0, AC.currentTime, secs / 3); } catch (e) { /* gone */ }
  setTimeout(() => {
    list.forEach(s => { try { s.stop(); } catch (e) { /* already stopped */ } });
    try { out.disconnect(); } catch (e) { /* already gone */ }
  }, secs * 1000 + 100);
}

function startAmbient(kind, rise) { // rise: the ship bed's share of its level at the start (shipBedRise); left out, 1
  if (!audioReady()) return;
  stopAmbient();
  const out = AC.createGain(), pad = AC.createGain(), list = []; // out fades; pad takes the slow wobble
  out.gain.value = 0.0001; out.connect(AUD.master); pad.connect(out);
  PADS[kind](list, pad);
  revSend(out, SOUND.loop[kind] || 0); // the space drone has a long tail; the planet wind has none
  const amb = { kind, out, list, rise: typeof rise === 'number' ? rise : 1 }, want = amb.want = padWant(amb);
  out.gain.setTargetAtTime(want, AC.currentTime, 0.5); // fade in
  AUD.amb = amb;
  if (kind === 'ship') shipBlip(AUD.amb); // the idle consoles ride on the ship's bed
}
function stopAmbient() {
  if (!AUD.amb) return;
  if (AUD.amb.timer) clearTimeout(AUD.amb.timer);
  fadeOutAndStop(AUD.amb.out, AUD.amb.list, 0.35);
  AUD.amb = null;
}

// ---------- engine hum: rises with thrust and boost, silent when idle ----------
const ENG_BRAKE = 0.03, ENG_RCS = 0.009; // the braking hiss and the thruster hiss at full, before the master volume: both under the engine (0.2 at full boost)
function startEngine(sc) {
  if (!audioReady()) return;
  stopEngine();
  const out = AC.createGain(), list = [];
  out.gain.value = 0; out.connect(AUD.master);
  const flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 300; flt.Q.value = 1.2; flt.connect(out);
  const saw = aOsc(list, 'sawtooth', 50, flt, 0.5), sub = aOsc(list, 'square', 25, flt, 0.25);
  const rush = aNoise(list, out, 'bandpass', 900, 1, 0.3);
  // the braking burn and the turn thrusters (card space-game-burn-feel): two quiet hisses of their own, so they sound while the engine is off
  const brk = AC.createGain(); brk.gain.value = 0; brk.connect(AUD.master); aNoise(list, brk, 'bandpass', 1500, 0.8, 1); aOsc(list, 'sawtooth', 70, brk, 0.25);
  const rcs = AC.createGain(); rcs.gain.value = 0; rcs.connect(AUD.master); aNoise(list, rcs, 'highpass', 3800, 0.7, 1);
  revSend(out, SOUND.loop.engine);
  AUD.eng = { out, list, flt, saw, sub, rush, brk, rcs, level: 0, nextAt: 0 };
  const tick = (time) => {
    const e = AUD.eng;
    if (!e || time < e.nextAt) return;
    e.nextAt = time + 60; // retune about 16 times a second, not every frame
    const ship = sc.ship, now = AC.currentTime, fx = fxScale();
    const thrusting = ship && ship.body && !sc.dead && ship.body.acceleration.length() > 0 && !AUD.ducked;
    const boost = thrusting && sc.boosting; // boost.js: Shift held and the tank not empty
    e.level = thrusting ? (boost ? 1 : 0.55) : 0;
    // what the ship is doing, read by src/feel.js (feelBurnRead): the hum builds with the burn instead of snapping on, and sounds under the
    // flight assist too; the brake and the thrusters hiss as much as they fire. Louder on Heavy handling (b.strength).
    const b = !sc.dead && !AUD.ducked && sc.fx && sc.fx.burn;
    if (b) e.level = Math.min(1, (boost ? 1 : 0.55) * b.engine * (0.8 + 0.2 * b.strength));
    e.brk.gain.setTargetAtTime(b ? ENG_BRAKE * b.brake * b.strength * fx : 0, now, 0.06);
    e.rcs.gain.setTargetAtTime(b ? ENG_RCS * Math.abs(b.turn) * b.strength * fx : 0, now, 0.04);
    const speed = ship && ship.body ? Math.min(1, ship.body.speed / 800) : 0;
    e.out.gain.setTargetAtTime(e.level * 0.2 * fx, now, 0.12);
    const f = 46 + e.level * 32 + speed * 22;
    e.saw.frequency.setTargetAtTime(f, now, 0.15); e.sub.frequency.setTargetAtTime(f / 2, now, 0.15);
    e.flt.frequency.setTargetAtTime(280 + e.level * 700, now, 0.15);
    e.rush.frequency.setTargetAtTime(700 + e.level * 1300, now, 0.15);
  };
  AUD.eng.handler = tick; sc.events.on('update', tick);
  AUD.eng.scene = sc;
}
function stopEngine() {
  const e = AUD.eng;
  if (!e) return;
  if (e.scene) e.scene.events.off('update', e.handler);
  [e.brk, e.rcs].forEach(g => { try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setTargetAtTime(0, AC.currentTime, 0.05); } catch (err) { /* gone */ } });
  fadeOutAndStop(e.out, e.list, 0.25);
  AUD.eng = null;
}

function duck(on) { // the pause menu: engine off, pad down to a murmur
  AUD.ducked = on;
  if (AUD.amb && AC) { AUD.amb.want = padWant(AUD.amb); AUD.amb.out.gain.setTargetAtTime(AUD.amb.want, AC.currentTime, 0.15); }
  if (AUD.eng && AC) { if (on) AUD.eng.level = 0; [AUD.eng.out, AUD.eng.brk, AUD.eng.rcs].forEach(g => g.gain.setTargetAtTime(0, AC.currentTime, 0.05)); }
}

// ---------- weight: one shared reverb, and a pool of voices the effects reuse (card space-game-sound-weight) ----------
// The reverb. One send bus for the whole game: a convolver whose impulse is made here from a few seconds of fading noise (no audio file),
// back into the master gain, so volume and mute apply to it like to everything else. Each effect feeds it by its own amount (SOUND.send):
// a lot for the big, rare things (a kill, the jump, the dock clamps), a little for the cannons, nothing for the UI clicks, which stay
// short and dry. The engine and the space drone feed it too (SOUND.loop), which is what makes space sound large.
//
// The pool. An oscillator or a noise source cannot be started twice, so every tone used to make two new nodes and every burst three, and
// a busy fight made hundreds a minute. Now SOUND.tones oscillators and SOUND.noises noise loops are made once, run silent, and a sound is
// an envelope scheduled on one of them: its pitch, its level, its share of the reverb. No voice free at that moment: the one that ends
// soonest is cut and taken (AUD.pool.stolen counts those). beep() of common.js plays on the same voices. With the sound off (mute, or
// volume 0) sfx() and beep() return before any of this is made.
//
// It is all tied to the AudioContext and master gain in use: a test that renders into an OfflineAudioContext of its own (tests/sfxlevels.mjs)
// gets a pool and a reverb of its own in that context.
const SOUND = {
  stealFade: 0.005,                 // s: a voice that is taken is faded over this, and the sound that takes it starts this much later (review A6)
  blast: ['boom', 'blastSmall', 'blastBig', 'missileBlast', 'meLost'],   // the sounds that go out through the blasts' own compressor (review A6: see soundPool)
  tones: 20, noises: 8,             // the voices: no effect, however many at once, makes more (20: the worst instant of a fight, a shot, a kill, its bounty, a shield and the siren together, needs 18)
  rt60: 2.2, tail: 2.4,             // the reverb: seconds to fall 60 dB, and the length of the impulse
  wet: 0.6,                         // the level of the reverb's return into the master
  send: {                           // how much of each effect goes to the reverb (0: dry). A name that is not here gets SOUND.other
    boom: 0.55, hyperJump: 0.6, hyperArrive: 0.55, dock: 0.45,                       // the big events: long tails
    hyperCharge: 0.3, interdict: 0.3, cruiseOn: 0.3, cruiseOff: 0.3, shieldDown: 0.3, thrusters: 0.3, shieldUp: 0.25,
    hit: 0.22, bounty: 0.2, siren: 0.2, dash: 0.15, laser: 0.14, chime: 0.12, tick: 0.06, turret: 0.06, missileLaunch: 0.2, missileBlast: 0.4, missileFizzle: 0.1, wingShot: 0.15, ladderShot: 0.15, ladderUp: 0.3, blastSmall: 0.3, blastBig: 0.4, shieldHit: 0.15, hullHit: 0.1, earthHit: 0.3,
    fuelPump: 0.05, fuelLow: 0.05, beep: 0.05,
    winSting: 0.35, loseSting: 0.4, foeShot: 0.15, meLost: 0.4, targetPick: 0, objDone: 0.2, missionGo: 0.3,     // review A6 (src/rvsound.js)
    click: 0, uiOpen: 0, uiClose: 0, type: 0, buy: 0, sell: 0, empty: 0             // the interface: short and dry
  },
  other: 0.1,
  level: {                          // how loud each sound is against the rest, one line a group (card space-game-campaign-turret-sound-bug), multiplied into every tone and burst of it; 1 (a name not here) is as the sound is written. Measured at the master output in Chrome (tests/campsound-probe.mjs): the turrets were 5 dB under Long Haul's laser and 24 dB under a kill
    turret: 4,                      // the carrier's turrets (the CRUISER's own gun; the fighters' and escorts' is wingShot below, the enemies' foeShot): was 6.4 (Troy, 16 Dec 2026: "i didnt hear the cruiser firing" — he had pushed it 6 dB over the old 3.2). cinema (27 Dec 2026): too loud now — cut about 4 dB to 4 (roughly a third quieter), still well above the old level so it is heard. Only the cruiser's fire changed
    foeShot: 3.2,                   // a hostile's gun, as loud as the wing's before its own scale (review A6: a shot aimed at him is at full, one that is not at 0.45 of its distance scale)
    wingShot: 3.2,                  // the fighters' and escorts' guns: a quieter, farther pew (about 6 dB under the turrets' up close; the scene scales it by the distance as well); there was no sound at all
    ladderShot: 3.2, ladderUp: 2,   // the weapon ladder's gun as loud as the wing's (it is the flown fighter's own, so a little more than a pew should be heard), and the unlock run (card space-game-weapon-ladder)
    shieldHit: 1, hullHit: 1, earthHit: 1 // the carrier's shield, hull and Earth's shield (blasts, missiles: as written)
  },
  loop: { engine: 0.18, space: 0.3, station: 0.08, wind: 0, ship: 0, beam: 0.1 }   // the loops: the engine hum, each scene's pad and the Campaign's beam hum
};
const soundSend = name => SOUND.send[name] === undefined ? SOUND.other : SOUND.send[name];
const soundLevel = name => SOUND.level[name] === undefined ? 1 : SOUND.level[name]; // the sound's own level against the rest (SOUND.level)

// the impulse: `secs` of noise that dies away (60 dB in rt60 seconds), a little darker toward the end as a real space is, and scaled so its
// energy is 1: what comes back from the reverb is then about as loud as what was sent. Pure: rand is Math.random in the game. Two channels.
function reverbImpulse(rate, secs, rt60, rand) {
  const n = Math.max(1, Math.round(rate * secs)), out = [new Float32Array(n), new Float32Array(n)];
  out.forEach(d => {
    let low = 0, e = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, white = rand() * 2 - 1, k = Math.min(0.9, 0.25 + 0.6 * t / secs); // more smoothing later: the highs die first
      low += (white - low) * (1 - k);
      d[i] = low * Math.exp(-6.908 * t / rt60) * Math.min(1, i / (rate * 0.004)); // 6.908 = ln(1000): 60 dB down at rt60; a 4 ms fade in, so the dry hit stays crisp
      e += d[i] * d[i];
    }
    const s = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < n; i++) d[i] *= s;
  });
  return out;
}

// the send bus of the context in use, made the first time something is sent while the sound is on; null with the sound off or no convolver
function revBus() {
  if (!AC || !AUD.master || G.muted || G.volume <= 0) return null;
  if (AUD.rev && AUD.rev.ac === AC && AUD.rev.master === AUD.master) return AUD.rev;
  try {
    const inp = AC.createGain(), conv = AC.createConvolver(), out = AC.createGain(), imp = reverbImpulse(AC.sampleRate, SOUND.tail, SOUND.rt60, Math.random);
    const buf = AC.createBuffer(2, imp[0].length, AC.sampleRate);
    buf.getChannelData(0).set(imp[0]); buf.getChannelData(1).set(imp[1]);
    conv.buffer = buf; out.gain.value = SOUND.wet;
    inp.connect(conv); conv.connect(out); out.connect(AUD.master);
    AUD.rev = { ac: AC, master: AUD.master, in: inp, conv, out };
  } catch (e) { AUD.rev = null; }
  return AUD.rev;
}
// feed a loop (the engine, a pad) to the reverb by a fixed amount; returns the send gain, or null when there is nothing to send to
function revSend(node, amount) {
  const r = amount > 0 ? revBus() : null; if (!r) return null;
  const g = AC.createGain(); g.gain.value = amount; node.connect(g); g.connect(r.in);
  return g;
}

// the voices of the context in use: made once, at the first sound
function soundPool() {
  const p = AUD.pool;
  if (p && p.ac === AC && p.master === AUD.master) return p;
  const r = revBus(), np = { ac: AC, master: AUD.master, tones: [], noises: [], stolen: 0, played: 0 };
  // THE BLASTS' OWN PATH (review A6, 26 Dec 2026). By reasoning, not by measurement: everything, the music and the voices too, goes through ONE DynamicsCompressor behind the master, with the Web Audio defaults
  // (threshold -24 dB, knee 30 dB, so it starts to turn down from about -39 dBFS; ratio 12; release 0.25 s). A kill's sub tones peak far over that, so for a quarter second after every blast the compressor
  // turns the WHOLE mix down, and the music and a voice line are heard to dip and come back (pumping). The blasts (SOUND.blast) go out through a gain that follows the same volume, mute and pause and a
  // compressor of their own, so they can only turn each other down. Only for the game's own master (AUD.own): a test that renders into its own context has no compressor, and measures the levels as before.
  if (AUD.master === AUD.own && typeof rvsoundOn === 'function' && rvsoundOn()) { try { const bin = AC.createGain(), bc = AC.createDynamicsCompressor(); bin.gain.value = G.muted ? 0 : G.volume; bin.connect(bc); bc.connect(AC.destination); np.blast = { in: bin, comp: bc }; } catch (e) { np.blast = null; } }
  np.pan = AUD.master === AUD.own && typeof AC.createStereoPanner === 'function' && typeof rvpanOn === 'function' && rvpanOn();
  const strip = v => { // a voice's own level and its share of the reverb
    v.g = AC.createGain(); v.g.gain.value = 0;
    let out = v.g;   // (review A7, src/rvpan.js: one StereoPanner a voice, and the square root of two after it, so the middle is as loud in each ear as with no panner)
    if (np.pan) { try { v.pan = AC.createStereoPanner(); v.pk = AC.createGain(); v.pk.gain.value = Math.SQRT2; v.g.connect(v.pan); v.pan.connect(v.pk); out = v.pk; } catch (e) { v.pan = null; out = v.g; } }
    if (np.blast) { v.main = AC.createGain(); v.bl = AC.createGain(); v.bl.gain.value = 0; out.connect(v.main); v.main.connect(AUD.master); out.connect(v.bl); v.bl.connect(np.blast.in); } else out.connect(AUD.master);
    v.send = AC.createGain(); v.send.gain.value = 0; v.g.connect(v.send); if (r) v.send.connect(r.in);
    v.until = 0; v.kind = '';
    return v;
  };
  for (let i = 0; i < SOUND.tones; i++) { const v = strip({ o: AC.createOscillator() }); v.o.connect(v.g); v.o.start(); np.tones.push(v); }
  for (let i = 0; i < SOUND.noises; i++) {
    const v = strip({ s: AC.createBufferSource(), flt: AC.createBiquadFilter() });
    v.s.buffer = noiseBuf(); v.s.loop = true; v.s.connect(v.flt); v.flt.connect(v.g); v.s.start(0, i * 0.23 % 2); // each loop starts somewhere else in the noise
    np.noises.push(v);
  }
  return (AUD.pool = np);
}
// a voice for a sound of this kind (a waveform, or a filter type) from t to end. Free: silent by now, or silent by t and already of this
// kind (the kind of a voice is set at once, not at a time, so a voice still sounding as something else cannot be booked ahead).
// None free: the one that ends soonest is cut at t and taken.
function soundVoice(list, kind, t, end) {
  const p = AUD.pool, now = AC.currentTime;
  let v = list.find(x => x.until <= t && x.kind === kind) || list.find(x => x.until <= now);
  if (!v) {
    v = list.reduce((a, b) => (b.until < a.until ? b : a)); p.stolen++;
    [v.g.gain, v.send.gain, v.o ? v.o.frequency : v.flt.frequency].forEach(q => { try { q.cancelScheduledValues(t); } catch (e) { /* not scheduled */ } });
    if (typeof rvsoundOn === 'function' && rvsoundOn()) { v.g.gain.setTargetAtTime(0, t, SOUND.stealFade / 4); v.late = SOUND.stealFade; }   // (review A6: the voice that is taken was cut to nothing in one sample, mid wave: a click. It is faded over 5 ms and the sound that takes it starts those 5 ms later: tone, burst and swell add v.late)
    else v.g.gain.setValueAtTime(0, t);
  } else v.late = 0;
  if (v.main) { const b = AUD.busNow === true; v.main.gain.setValueAtTime(b ? 0 : 1, t + (v.late || 0)); v.bl.gain.setValueAtTime(b ? 1 : 0, t + (v.late || 0)); }   // (a blast goes out by its own path)
  if (v.pan) v.pan.pan.setValueAtTime(Math.max(-1, Math.min(1, +AUD.panNow || 0)), t + (v.late || 0));   // (review A7: where on the screen the sound is; 0 for the interface)
  v.kind = kind; v.until = end + (v.late || 0); p.played++;
  v.send.gain.setValueAtTime(AUD.sendNow === undefined ? SOUND.other : AUD.sendNow, t);
  return v;
}

// ---------- one-shot effects: envelopes on the pool's voices ----------
function tone(t, type, f0, f1, dur, vol) {
  vol *= fxScale() * (AUD.lvl === undefined ? 1 : AUD.lvl); // the effects volume and the sound's own level
  const v = soundVoice(soundPool().tones, type, t, t + dur + 0.012), g = v.g.gain; t += v.late || 0;
  v.o.type = type;
  v.o.frequency.setValueAtTime(f0, t); v.o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.setValueAtTime(vol, t); g.exponentialRampToValueAtTime(0.0001, t + dur); g.setValueAtTime(0, t + dur + 0.006); // silent again: the voice goes on running
}
function burst(t, dur, vol, ftype, f0, f1, q = 1, attack = 0.005) {
  vol *= fxScale() * (AUD.lvl === undefined ? 1 : AUD.lvl); // the effects volume and the sound's own level
  const v = soundVoice(soundPool().noises, ftype, t, t + dur + 0.012), g = v.g.gain; t += v.late || 0;
  v.flt.type = ftype; v.flt.Q.setValueAtTime(q, t);
  v.flt.frequency.setValueAtTime(f0, t); v.flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(vol, t + attack);
  g.exponentialRampToValueAtTime(0.0001, t + dur); g.setValueAtTime(0, t + dur + 0.006);
}
// a tone that swells in and then dies away: the first `attack` seconds are the rise (charge-up whines, a shield coming back)
function swell(t, type, f0, f1, dur, vol, attack) {
  vol *= fxScale() * (AUD.lvl === undefined ? 1 : AUD.lvl); // the effects volume and the sound's own level
  const v = soundVoice(soundPool().tones, type, t, t + dur + 0.012), g = v.g.gain; t += v.late || 0;
  v.o.type = type;
  v.o.frequency.setValueAtTime(f0, t); v.o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(vol, t + (attack || dur * 0.8)); g.exponentialRampToValueAtTime(0.0001, t + dur); g.setValueAtTime(0, t + dur + 0.006);
}

const SFX = {
  laser(t) { tone(t, 'square', 1300, 260, 0.13, 0.05); tone(t, 'sawtooth', 2400, 600, 0.06, 0.02); },
  tick(t) { tone(t, 'square', 520, 260, 0.05, 0.03); burst(t, 0.04, 0.05, 'highpass', 3000, 3000); },
  boom(t) { burst(t, 0.6, 0.22, 'lowpass', 1800, 80); tone(t, 'sine', 110, 36, 0.5, 0.22); burst(t, 0.15, 0.1, 'highpass', 2500, 1200);
    tone(t, 'sine', 58, 26, 1.1, 0.14); burst(t + 0.04, 1.2, 0.06, 'lowpass', 500, 50); }, // a kill has weight: a sub that falls for a second and a low rumble under it
  hit(t) { tone(t, 'sawtooth', 220, 70, 0.18, 0.08); burst(t, 0.14, 0.12, 'bandpass', 1400, 400); },
  dock(t) { // two heavy clamps, then a latch
    tone(t, 'sine', 95, 45, 0.18, 0.28); burst(t, 0.06, 0.12, 'lowpass', 1200, 300);
    tone(t + 0.16, 'sine', 70, 38, 0.22, 0.26); burst(t + 0.16, 0.06, 0.1, 'lowpass', 900, 250);
    tone(t + 0.28, 'square', 1800, 1500, 0.03, 0.03);
    tone(t + 0.28, 'sine', 52, 30, 0.8, 0.1); // the hull settling on the clamps
  },
  thrusters(t) { burst(t, 0.9, 0.14, 'bandpass', 300, 1200, 0.9, 0.25); tone(t, 'sine', 70, 110, 0.8, 0.07); },
  dash(t) { burst(t, 0.22, 0.13, 'bandpass', 700, 2800, 0.9, 0.2); tone(t, 'sine', 260, 820, 0.18, 0.05); },
  empty(t) { tone(t, 'square', 190, 120, 0.1, 0.035); },
  // ---- the Campaign's sounds (card space-game-campaign-sounds; what each is built of is in SFX_BUILT below, so a change can be asked for by name) ----
  // turret: one shot of the eight turrets, a short bright bolt, higher or lower by turret (a = the turret's number, 0 to 7), so a staggered volley rattles
  turret(t, a) { const i = a | 0, f = (1500 + (i % 4) * 150 + (i > 3 ? 70 : 0)) * (0.97 + Math.random() * 0.06);
    tone(t, 'square', f, f * 0.3, 0.07, 0.03); tone(t, 'sawtooth', f * 1.9, f * 0.6, 0.035, 0.012); burst(t, 0.012, 0.012, 'highpass', 4500, 4500); },
  // wingShot: a fighter's or an escort's gun, a quieter, farther pew: a soft triangle bolt (lower than the turrets'), a thin zip and a faint tick; a = how near it is, 0 to 1 (the scene's distance)
  wingShot(t, a) { const k = Math.max(0, Math.min(1, a === undefined ? 1 : a)), f = 1000 * (0.94 + Math.random() * 0.12); tone(t, 'triangle', f, f * 0.35, 0.06, 0.02 * k); tone(t, 'sine', f * 1.6, f * 0.6, 0.03, 0.008 * k); burst(t, 0.01, 0.006 * k, 'highpass', 4000, 4000); },
  // ladderShot: the weapon ladder's gun (card space-game-weapon-ladder, src/campladder.js); n = the tier, 2 to 5: the higher, the lower and heavier (a square bolt that falls from 1.5 kHz at tier 2 to 420 Hz at tier 5, longer and with a body under it and a noise crack from tier 4)
  ladderShot(t, n) { n = Math.max(2, Math.min(5, n | 0 || 2)); const f = 1800 - n * 270, d = 0.05 + n * 0.025; tone(t, n < 4 ? 'square' : 'sawtooth', f, f * 0.3, d, 0.02 + n * 0.004); tone(t, 'sine', f * 0.5, f * 0.12, d * 1.3, 0.012 + n * 0.004); if (n >= 4) burst(t, 0.03 + (n - 4) * 0.03, 0.02 + (n - 4) * 0.01, 'lowpass', 2400, 400); },
  // ladderUp: a tier unlocked: a rising run of three bell tones with a low swell under it, the run climbing higher for a higher tier
  ladderUp(t, n) { n = Math.max(2, Math.min(5, n | 0 || 2)); const b = 330 * Math.pow(1.122, n * 2); [1, 1.26, 1.5].forEach((m, i) => tone(t + i * 0.09, 'triangle', b * m, b * m * 0.995, 0.3, 0.05)); tone(t, 'sine', b * 0.25, b * 0.5, 0.5, 0.05); },
  // ---- review A6 (26 Dec 2026, src/rvsound.js): hear the enemy, and the moments that were silent ----
  // foeShot: a hostile's gun: lower and rougher than the wing's (a sawtooth bolt falling from 520 Hz, a square under it, a short low crack); a = how loud, 0 to 1 (the scene: nearer is louder, aimed at him is loudest)
  foeShot(t, a) { const k = Math.max(0, Math.min(1, a === undefined ? 1 : a)), f = 520 * (0.92 + Math.random() * 0.16); tone(t, 'sawtooth', f, f * 0.32, 0.09, 0.022 * k); tone(t, 'square', f * 0.5, f * 0.2, 0.07, 0.012 * k); burst(t, 0.02, 0.012 * k, 'bandpass', 900, 500, 1.2, 0.002); },
  // meLost: the fighter he flies is lost: not a blast like any other: a falling alarm (two sawtooth tones sliding down a fifth, twice), a long sub that sinks, and a wash of noise closing down
  meLost(t) { [0, 0.22].forEach(o => { tone(t + o, 'sawtooth', 660, 330, 0.2, 0.05); tone(t + o, 'square', 440, 220, 0.2, 0.02); }); tone(t, 'sine', 120, 28, 1.4, 0.16); burst(t, 1.3, 0.09, 'lowpass', 2400, 60); },
  // targetPick: a target is picked: two dry, quick ticks rising (a lock, not a click of the interface)
  targetPick(t) { tone(t, 'square', 1250, 1240, 0.03, 0.022); tone(t + 0.045, 'square', 1870, 1860, 0.045, 0.022); },
  // objDone: the mission's objective is done: three bell tones up a major chord over a warm fifth
  objDone(t) { [523, 659, 784].forEach((f, i) => tone(t + i * 0.1, 'triangle', f, f * 0.995, 0.5, 0.05)); tone(t + 0.3, 'sine', 1047, 1040, 0.7, 0.03); tone(t, 'sine', 131, 131, 0.9, 0.04); },
  // missionGo: the flight begins: a low swell that opens and two rising horn tones on top
  missionGo(t) { swell(t, 'sine', 82, 110, 0.9, 0.06, 0.6); swell(t, 'sawtooth', 164, 220, 0.7, 0.012, 0.5); tone(t + 0.35, 'triangle', 392, 390, 0.25, 0.04); tone(t + 0.55, 'triangle', 587, 584, 0.5, 0.045); },
  // ---- review A8 (src/rvmusic.js): the two stings ----
  // winSting: a mission won: a rising fanfare of four triangle tones (G, C, E, G) with a sine fifth under the last, which is held
  winSting(t) { [392, 523, 659, 784].forEach((f, i) => { tone(t + i * 0.14, 'triangle', f, f, i === 3 ? 1.1 : 0.22, 0.05); tone(t + i * 0.14, 'sine', f / 2, f / 2, i === 3 ? 1.1 : 0.22, 0.03); }); tone(t + 0.42, 'sine', 1175, 1170, 1.0, 0.018); },
  // loseSting: a mission lost: three falling tones in a minor key (E, C, A) over a low A that dies away
  loseSting(t) { [330, 262, 220].forEach((f, i) => { tone(t + i * 0.28, 'triangle', f, f * 0.98, i === 2 ? 1.3 : 0.4, 0.05); tone(t + i * 0.28, 'sine', f / 2, f / 2 * 0.98, i === 2 ? 1.3 : 0.4, 0.035); }); tone(t, 'sine', 55, 52, 1.9, 0.07); },
  // missileLaunch: a whoosh that climbs for half a second (a rising noise band and a rising sawtooth), then a dull thump as the motor catches
  missileLaunch(t) { burst(t, 0.5, 0.05, 'bandpass', 250, 3200, 1, 0.3); swell(t, 'sawtooth', 110, 520, 0.5, 0.025, 0.45); tone(t + 0.3, 'sine', 90, 36, 0.24, 0.07); burst(t + 0.3, 0.1, 0.045, 'lowpass', 700, 120); },
  // missileBlast: where a missile goes off: a low thump that falls, a rumble of low noise, and a short crackle of five quick bright bursts
  missileBlast(t) { tone(t, 'sine', 80, 30, 0.45, 0.12); burst(t, 0.3, 0.09, 'lowpass', 1000, 70); [0.02, 0.05, 0.095, 0.15, 0.22].forEach((o, i) => burst(t + o, 0.025, 0.04, 'highpass', 3600 + i * 300, 5200, 1)); },
  // missileFizzle: a missile that ran out of fuel: a soft puff of air and a small falling tone
  missileFizzle(t) { burst(t, 0.3, 0.02, 'bandpass', 1200, 200, 0.8, 0.02); tone(t, 'sine', 300, 120, 0.2, 0.01); },
  // blastSmall: a small ship dies: a thump that falls, a short rumble, and a crackle of four quick bright bursts
  blastSmall(t) { tone(t, 'sine', 110, 40, 0.3, 0.09); burst(t, 0.3, 0.07, 'lowpass', 1400, 90); [0.02, 0.06, 0.1, 0.14].forEach((o, i) => burst(t + o, 0.022, 0.035, 'highpass', 3800 + i * 250, 5200, 1)); },
  // blastBig: the mothership, the carrier: two thumps (a low one that falls for a second and a higher one under it), a long rumble, and a crackle of eight bursts over half a second
  blastBig(t) { tone(t, 'sine', 70, 24, 1.0, 0.14); tone(t, 'sine', 140, 45, 0.5, 0.09); burst(t, 1.0, 0.1, 'lowpass', 1800, 60);
    [0.02, 0.07, 0.12, 0.19, 0.27, 0.34, 0.42, 0.5].forEach((o, i) => burst(t + o, 0.03, 0.035, 'highpass', 3400 + (i % 4) * 300, 5200, 1)); },
  // shieldHit: the carrier's shield takes a shot: a bright electric zap (a triangle falling 1500 to 700 Hz and a sine over it) with two bursts of high crackle
  shieldHit(t) { tone(t, 'triangle', 1500, 700, 0.12, 0.03); tone(t, 'sine', 2300, 1700, 0.09, 0.012); burst(t, 0.06, 0.02, 'highpass', 3000, 5000); burst(t + 0.045, 0.03, 0.015, 'highpass', 3500, 4500); },
  // hullHit: the hull takes a shot: a dull clank (a sawtooth falling 190 to 60 Hz, a square under it) and a short band of metallic noise
  hullHit(t) { tone(t, 'sawtooth', 190, 60, 0.16, 0.06); tone(t, 'square', 100, 52, 0.1, 0.03); burst(t, 0.1, 0.06, 'bandpass', 900, 250, 1.2, 0.003); },
  // earthHit: a shot lands on Earth's shield: a deep thump that falls and a short low rumble, felt more than heard
  earthHit(t) { tone(t, 'sine', 60, 28, 0.5, 0.09); burst(t, 0.4, 0.05, 'lowpass', 300, 60); },
  // bounty: two bright coin pings, the second higher and longer, with a thin shimmer on top (plays just after the boom)
  bounty(t) { tone(t, 'triangle', 988, 975, 0.1, 0.06); tone(t + 0.075, 'triangle', 1319, 1300, 0.26, 0.06); tone(t + 0.075, 'sine', 2637, 2620, 0.2, 0.022); },
  // cruise: a rising whoosh as it engages, a falling one and a soft thud as it drops out (src/cruise.js)
  // interdiction: a two-tone siren for 1.2 s (src/cruise.js)
  siren(t) { for (let i = 0; i < 4; i++) { tone(t + i * 0.3, 'sawtooth', 620, 900, 0.28, 0.04); tone(t + i * 0.3, 'square', 310, 450, 0.28, 0.014); } },
  cruiseOn(t) { burst(t, 0.9, 0.08, 'bandpass', 300, 3200, 0.9, 0.3); tone(t, 'sawtooth', 90, 420, 0.8, 0.025); tone(t + 0.1, 'sine', 200, 900, 0.7, 0.022); },
  cruiseOff(t) { burst(t, 0.7, 0.016, 'bandpass', 2600, 260, 0.9, 0.05); tone(t, 'sine', 420, 70, 0.6, 0.008); tone(t + 0.05, 'square', 140, 70, 0.16, 0.0036);
    tone(t, 'sine', 95, 34, 0.5, 0.027); burst(t, 0.22, 0.0145, 'lowpass', 520, 90); }, // the drop-out thud: a low sine falling away, a short soft thump of air
  // ---- the sound pass (card space-game-sfx-pass): every one goes through AUD.master, so mute and volume apply, and none is louder than the
  // laser (tests/sfxlevels.mjs measures them all against the laser and the planet wind) ----
  // interdiction (src/cruise.js): pulled out of cruise (a low thud and a falling sweep), then the siren
  interdict(t) { tone(t, 'sine', 150, 38, 0.4, 0.025); burst(t, 0.35, 0.016, 'bandpass', 2400, 200, 0.9, 0.02); SFX.siren(t + 0.12); },
  // hyperspace (src/hyperspace.js; the jump card B4 will call the same three): a whine that climbs, the jump, the arrival
  hyperCharge(t) { swell(t, 'sine', 140, 1100, 1.4, 0.023, 1.3); swell(t, 'triangle', 280, 2200, 1.4, 0.01, 1.3); burst(t, 1.4, 0.032, 'bandpass', 400, 3600, 1.2, 1.2); },
  hyperJump(t) { tone(t, 'sine', 90, 30, 0.7, 0.0255); burst(t, 0.18, 0.0155, 'highpass', 800, 6000, 0.7, 0.01); burst(t + 0.04, 0.9, 0.0127, 'bandpass', 600, 3000, 0.8, 0.2); tone(t, 'sawtooth', 220, 1400, 0.35, 0.0045);
    tone(t + 0.05, 'sine', 55, 24, 1.5, 0.012); }, // and a long sub under the jump
  hyperArrive(t) { burst(t, 0.9, 0.018, 'bandpass', 3000, 180, 0.8, 0.05); tone(t, 'sine', 520, 60, 0.8, 0.011); tone(t + 0.35, 'sine', 90, 34, 0.5, 0.03); burst(t + 0.35, 0.2, 0.0155, 'lowpass', 500, 90);
    tone(t + 0.35, 'sine', 60, 26, 1.2, 0.012); },
  // fuel (src/fuel.js, hud.js): the pump glugs, then a click when the nozzle lets go; the low-fuel warning is two falling pairs of soft beeps
  fuelPump(t) { for (let i = 0; i < 6; i++) { const u = t + i * 0.16; tone(u, 'sine', 170 + i * 14, 240 + i * 14, 0.09, 0.05); burst(u, 0.09, 0.07, 'bandpass', 500, 900, 1.5, 0.01); } tone(t + 1.0, 'square', 1500, 1300, 0.03, 0.025); },
  fuelLow(t) { for (let i = 0; i < 2; i++) { tone(t + i * 0.34, 'triangle', 700, 560, 0.14, 0.045); tone(t + i * 0.34 + 0.16, 'triangle', 520, 400, 0.16, 0.045); } },
  // buying and selling (src/hangar.js, shop.js): two coin pings rising when you buy, falling when you sell
  buy(t) { tone(t, 'triangle', 880, 870, 0.09, 0.042); tone(t + 0.08, 'triangle', 1175, 1160, 0.22, 0.042); tone(t + 0.08, 'sine', 2350, 2330, 0.16, 0.0126); burst(t, 0.03, 0.042, 'highpass', 3000, 3000); },
  sell(t) { tone(t, 'triangle', 1175, 1160, 0.09, 0.042); tone(t + 0.08, 'triangle', 880, 870, 0.22, 0.042); tone(t + 0.08, 'sine', 1760, 1740, 0.16, 0.0126); },
  // shields (src/space.js): down is a falling crackle and a thump, back up is a rising hum and one clear ping
  shieldDown(t) { tone(t, 'sawtooth', 720, 80, 0.5, 0.027); tone(t, 'square', 360, 60, 0.4, 0.011); for (let i = 0; i < 4; i++) burst(t + i * 0.07, 0.05, 0.032, 'highpass', 2500, 4000); tone(t + 0.05, 'sine', 80, 36, 0.4, 0.027); },
  shieldUp(t) { swell(t, 'sine', 320, 1150, 0.5, 0.0245, 0.45); tone(t + 0.5, 'triangle', 1480, 1470, 0.28, 0.0245); },
  // panels and clicks (hangar, shop, Journal, Pause, NPC chat): a tiny click, a rising pair on open, a falling pair on close; a soft tick per few letters of an NPC line
  click(t) { tone(t, 'triangle', 1500, 800, 0.05, 0.07); },
  uiOpen(t) { tone(t, 'triangle', 620, 640, 0.06, 0.06); tone(t + 0.055, 'triangle', 930, 950, 0.1, 0.06); },
  uiClose(t) { tone(t, 'triangle', 930, 900, 0.06, 0.06); tone(t + 0.055, 'triangle', 620, 600, 0.1, 0.056); },
  type(t) { tone(t, 'sine', 1150 + Math.random() * 180, 880, 0.03, 0.062); burst(t, 0.015, 0.062, 'highpass', 4500, 4500); },
  chime(t) { [660, 880, 1320].forEach((f, i) => tone(t + i * 0.07, 'triangle', f, f * 0.995, 0.35, 0.05)); tone(t + 0.21, 'sine', 1760, 1750, 0.3, 0.025); }
};

// What each of the Campaign's sounds is made of, in plain words (card space-game-campaign-sounds), and the group it was made in: so Troy can ask for a change by name.
// The numbers are in the sound's own line above. tests/campsounds.mjs holds every name here to a sound that exists and to the level rules.
const SFX_BUILT = {
  wingShot: { group: 'turrets', says: 'the wing\'s gun, a quieter, farther pew: a soft triangle bolt falling 1 kHz to 350 Hz in 60 ms (lower and softer than the turrets\' square one), a thin sine zip over it and a faint tick; it is scaled by how far the ship is from the carrier and played at most once in 55 ms' },
  ladderShot: { group: 'turrets', says: 'the weapon ladder\'s gun (tiers 2 to 5 of the flown fighter): a square bolt that falls a long way, from 1.5 kHz at tier 2 to 0.7 kHz at tier 5 and gets longer and lower with the tier, a sine body under it, and from tier 4 a short noise crack; the same gap rule as the wing\'s gun' },
  ladderUp: { group: 'turrets', says: 'a weapon tier unlocked: three triangle bell tones climbing in a rising run (a higher run for a higher tier) over a low sine swell, about half a second' },
  blastSmall: { group: 'blasts', says: 'a small ship dying (a fighter, an escort, a raider, a drone, a freighter): a sine thump falling 110 to 40 Hz, a rumble of low-passed noise falling 1.4 kHz to 90 Hz for 0.3 s, and a crackle of four 22 ms bursts of high-passed noise' },
  blastBig: { group: 'blasts', says: 'a big ship dying (the mothership, the carrier): two sine thumps, a low one falling 70 to 24 Hz for a second and a higher one 140 to 45 Hz for half a second, a rumble of low-passed noise for a second, and a crackle of eight 30 ms bursts of high-passed noise over half a second' },
  shieldHit: { group: 'blasts', says: 'a shot on the carrier\'s shield: a bright electric zap, a triangle falling 1500 to 700 Hz with a sine over it (2.3 to 1.7 kHz) and two quick bursts of high-passed crackle' },
  hullHit: { group: 'blasts', says: 'a shot on the carrier\'s hull: a dull clank, a sawtooth falling 190 to 60 Hz with a square under it (100 to 52 Hz) and a short band of metallic noise around 900 Hz' },
  earthHit: { group: 'blasts', says: 'a shot on Earth\'s shield: a deep sine thump falling 60 to 28 Hz and a short low rumble of noise, felt more than heard' },
  missileLaunch: { group: 'missiles', says: 'the missile launch: a whoosh that climbs for half a second (a band of noise sweeping 250 Hz to 3.2 kHz and a sawtooth rising 110 to 520 Hz), then, 0.3 s in, a dull thump (a sine falling 90 to 36 Hz and a short low-passed burst of noise)' },
  missileBlast: { group: 'missiles', says: 'where a missile goes off: a low sine thump falling 80 to 30 Hz, a rumble of low-passed noise falling 1 kHz to 70 Hz for 0.3 s, and a crackle of five 25 ms bursts of high-passed noise in the first quarter second' },
  missileFizzle: { group: 'missiles', says: 'a missile out of fuel: a soft puff of band-passed air sweeping down from 1.2 kHz and a small sine falling 300 to 120 Hz, both very quiet' },
  beamhum: { group: 'hum', loop: true, says: 'the beam hum (a loop, BEAMHUM): a sine root with a sine fifth over it and a sawtooth buzz an octave up, through a low-pass that opens as it climbs, with a thin band of hiss; it rises from 140 to 320 Hz over two seconds of unbroken fire (Beam turrets tech with Space held and a turret on a target, or a mining laser on a rock) and fades in a quarter second when it stops' },
  foeShot: { group: 'turrets', says: 'a hostile\'s gun (review A6): lower and rougher than the wing\'s pew: a sawtooth bolt falling from about 520 Hz to a third of it in 90 ms, a square an octave under it and a short low crack of band-passed noise; louder the nearer the ship, loudest when the shot is aimed at the ship he flies' },
  meLost: { group: 'blasts', says: 'the fighter he flies is lost (review A6): a falling alarm, two sawtooth tones sliding 660 to 330 Hz with a square under them, twice, over a sub that sinks from 120 to 28 Hz for 1.4 s and a wash of low-passed noise closing down from 2.4 kHz' },
  targetPick: { group: 'hum', says: 'a target is picked (review A6): two dry square ticks, 1.25 kHz then 1.87 kHz, 45 ms apart: a lock' },
  objDone: { group: 'hum', says: 'the objective is done (review A6): three triangle bell tones up a C major chord (523, 659, 784 Hz) a tenth of a second apart, a sine an octave over the first at the end and a low C under it all' },
  missionGo: { group: 'hum', says: 'the flight begins (review A6): a low sine swell opening from 82 to 110 Hz with a faint sawtooth an octave over it, then two triangle horn tones, 392 and 587 Hz' },
  winSting: { group: 'hum', says: 'a mission won (review A8): a rising fanfare of four triangle tones (392, 523, 659, 784 Hz) 140 ms apart with a sine an octave under each, the last held for a second, and a faint high sine over the end' },
  loseSting: { group: 'hum', says: 'a mission lost (review A8): three falling triangle tones in a minor key (330, 262, 220 Hz) with a sine an octave under each, the last held, over a low sine at 55 Hz that dies away' },
  turret: { group: 'turrets', says: 'the turret pew: a short bright square bolt that falls to under a third of its pitch in 70 ms, a thin sawtooth zip on top and a hair of click at the start; the pitch is set by the turret (four steps of 150 Hz, the back four a little higher) and moved 3 percent at random, so the eight rattle and do not smear' }
};

// every effect plays with its own share of the reverb, however it is called (sfx('boom'), or SFX.boom(t) from another effect or a test); a is the sound's own argument (the turret's number)
Object.keys(SFX).forEach(name => {
  const play = SFX[name];
  SFX[name] = (t, a) => { const was = AUD.sendNow, wl = AUD.lvl, wb = AUD.busNow; AUD.sendNow = soundSend(name); AUD.lvl = soundLevel(name); AUD.busNow = SOUND.blast.indexOf(name) >= 0; try { play(t, a); } finally { AUD.sendNow = was; AUD.lvl = wl; AUD.busNow = wb; } };   // (busNow: a blast goes out by its own path, review A6)
});

// ---------- the cruise rumble: a quiet sub-bass bed while the ship flies itself (src/cruise.js) ----------
// Through AUD.master like everything else. startCruiseHum() on engage, stopCruiseHum() on every way out (a drop, a cancel, death, a scene change).
function startCruiseHum() {
  if (!audioReady()) return;
  stopCruiseHum();
  const out = AC.createGain(), list = [], now = AC.currentTime;
  out.gain.value = 0; out.connect(AUD.master);
  const flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 180; flt.Q.value = 0.8; flt.connect(out);
  aOsc(list, 'sine', 42, flt, 0.5); aOsc(list, 'sine', 63, flt, 0.25); aOsc(list, 'sawtooth', 84, flt, 0.12);
  aNoise(list, out, 'bandpass', 140, 0.7, 0.18);
  out.gain.linearRampToValueAtTime(0.024 * fxScale(), now + 0.6);
  AUD.cru = { out, list };
}
function stopCruiseHum() {
  const c = AUD.cru; if (!c) return; AUD.cru = null;
  try { c.out.gain.cancelScheduledValues(0); c.out.gain.setTargetAtTime(0, AC.currentTime, 0.12); } catch (e) { /* audio is optional */ }
  setTimeout(() => c.list.forEach(o => { try { o.stop(); } catch (e) { /* already stopped */ } }), 700);
}

// ---------- the beam hum: a sustained, rising hum while a beam fires (card space-game-campaign-sounds) ----------
// The Campaign's Beam turrets tech (held Space, a turret has a target) and a mining ship closing on its ore. The scene calls beamHum(level, rise) each frame (src/campaign.js campBeamState):
// level 0 to 1 is how loud (0 is off: it fades away), rise 0 to 1 is how far up it has climbed. Through AUD.master and the effects volume like everything else; one loop, no new nodes after it.
const BEAMHUM = { vol: 0.04, f0: 140, f1: 320, flt0: 500, flt1: 1900, fade: 0.25, step: 0.06 }; // its loudest level before the effects volume; its pitch (Hz) from f0 to f1 as it rises; the low-pass's opening (Hz); the fade-out and how often it is retuned (s)
function startBeamHum() {
  const out = AC.createGain(), list = []; out.gain.value = 0.0001; out.connect(AUD.master);
  const flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = BEAMHUM.flt0; flt.Q.value = 2; flt.connect(out);
  const o1 = aOsc(list, 'sine', BEAMHUM.f0, flt, 0.5), o2 = aOsc(list, 'sine', BEAMHUM.f0 * 1.5, flt, 0.25), o3 = aOsc(list, 'sawtooth', BEAMHUM.f0 * 2, flt, 0.12); // the root, a fifth over it, and a buzz an octave up
  aNoise(list, out, 'bandpass', 2400, 3, 0.08); // a thin hiss of energy over it
  revSend(out, SOUND.loop.beam);
  AUD.beam = { out, list, flt, o1, o2, o3, nextAt: 0 };
}
function stopBeamHum() {
  const b = AUD.beam; if (!b) return; AUD.beam = null;
  try { b.out.gain.cancelScheduledValues(AC.currentTime); b.out.gain.setTargetAtTime(0, AC.currentTime, BEAMHUM.fade / 3); } catch (e) { /* audio is optional */ }
  setTimeout(() => { b.list.forEach(o => { try { o.stop(); } catch (e) { /* already stopped */ } }); try { b.out.disconnect(); } catch (e) { /* gone */ } }, BEAMHUM.fade * 1000 + 100);
}
function beamHum(level, rise) {
  if (!(level > 0.001) || G.muted || G.volume <= 0 || FX.vol <= 0) { if (AUD.beam) stopBeamHum(); return; }
  if (!AUD.beam) { if (!audioReady()) return; resumeAudio(); try { startBeamHum(); } catch (e) { return; } }
  const b = AUD.beam, now = AC.currentTime; if (now < b.nextAt) return; b.nextAt = now + BEAMHUM.step;
  const r = Math.min(1, Math.max(0, rise || 0)), f = BEAMHUM.f0 + (BEAMHUM.f1 - BEAMHUM.f0) * r;
  b.out.gain.setTargetAtTime(BEAMHUM.vol * level * fxScale(), now, 0.08);
  b.o1.frequency.setTargetAtTime(f, now, 0.1); b.o2.frequency.setTargetAtTime(f * 1.5, now, 0.1); b.o3.frequency.setTargetAtTime(f * 2, now, 0.1);
  b.flt.frequency.setTargetAtTime(BEAMHUM.flt0 + (BEAMHUM.flt1 - BEAMHUM.flt0) * r, now, 0.1);
}

function sfx(name, arg) { // arg: what a sound takes (the turret's number); most take none
  if (G.muted || G.volume <= 0 || FX.vol <= 0 || !SFX[name] || !audioReady()) return;
  resumeAudio(); syncMaster();
  try { SFX[name](AC.currentTime, arg); } catch (e) { /* audio is optional */ }
}
// beep() of src/common.js made an oscillator and a gain for every call (a salvage pod, a hit on the MULE, most of the station's clicks).
// The same call now plays on a voice of the pool, through the master gain (which is the volume, so v is not scaled here), nearly dry.
beep = function (f = 440, d = 0.08, type = 'square', v = 0.03, slide = 0) {
  if (G.muted || G.volume <= 0 || FX.vol <= 0 || !audioReady()) return;
  resumeAudio(); syncMaster();
  const was = AUD.sendNow; AUD.sendNow = soundSend('beep');
  try { tone(AC.currentTime, type, f, slide ? Math.max(30, f + slide) : f, d, v); } catch (e) { /* audio is optional */ } finally { AUD.sendNow = was; }
};

// ---------- wiring ----------
function installAudio(game) {
  const PAD = { Station: 'station', Space: 'space', Surface: 'wind' };
  const hook = sc => {
    const kind = PAD[sc.scene.key];
    if (!kind) return;
    sc.events.on('create', () => {
      AUD.ducked = false;
      startAmbient(kind);
      if (sc.scene.key === 'Space') startEngine(sc); else stopEngine();
    });
    sc.events.on('shutdown', () => {
      AUD.ducked = false; // a scene stopped while it was paused (Pause > Title, Restart, New game) never resumes: the duck went with it, or the Campaign (no pad of its own to reset it) started with the sound down
      if (AUD.amb && AUD.amb.kind === kind) stopAmbient();
      if (sc.scene.key === 'Space') stopEngine();
    });
    sc.events.on('pause', () => duck(true));
    sc.events.on('resume', () => duck(false));
  };
  // the walk's scenes (src/walkinscene.js) have no pad of their own: aboard the cruiser they ask for the ship's bed (shipBedKind), frame by frame, since one Phaser scene shows them all
  const walk = sc => {
    if (sc.scene.key !== 'WalkIn') return;
    sc.events.on('create', () => { AUD.ducked = false; });
    sc.events.on('update', time => shipBedTick(sc, time));
    sc.events.on('shutdown', () => { AUD.ducked = false; if (AUD.amb && AUD.amb.kind === 'ship') stopAmbient(); });
    sc.events.on('pause', () => duck(true));
    sc.events.on('resume', () => duck(false));
  };
  // the title's far bed (shipBedTitleTick): the title keeps it while it is up; when the title goes, the opening (WalkIn) takes the same pad over and any other scene lets it go
  const far = sc => {
    const key = sc.scene.key;
    if (key === 'Title') { sc.events.on('update', time => shipBedTitleTick(sc, time)); sc.events.on('shutdown', () => { if (AUD.amb && AUD.amb.kind === 'ship') AUD.shipFar = true; }); }
    sc.events.on('create', () => { if (!AUD.shipFar) return; AUD.shipFar = false; if (key !== 'WalkIn' && key !== 'Title' && AUD.amb && AUD.amb.kind === 'ship') { stopAmbient(); AUD.shipTry = undefined; } });
  };
  const wire = () => game.scene.scenes.forEach(sc => { hook(sc); walk(sc); far(sc); });
  if (game.scene.scenes.length) wire(); else game.events.once('ready', wire);
  setInterval(syncMaster, 100); // follows volume and mute changes from the pause menu or M
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { AUD.gesture = true; resumeAudio(); }));
}
