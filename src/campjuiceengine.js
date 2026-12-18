// ---------- The engine is heard: a hum that builds with the burn, a hiss while Down stops the drift (card space-game-night-feel-12dec; the night feel pass, piece 2) ----------
// With the flip-and-burn brake on (src/campflipburn.js, Troy 18 Dec: "take the brake hiss out") DOWN makes no hiss: the main engine burn he sees is what he hears.
// Before: the Campaign's flight was silent. The Long Haul's ship has an engine hum, a braking hiss and a thruster hiss (src/audio.js startEngine, only in its own scene); the Campaign's cruiser and the fighter he
// flies had the flames, the ribbons and the puffs of that feel (src/campfeel.js) and no sound under them, so thrust and the brake were seen and not felt.
// Now the ship he flies (campEye: the fighter whose stick he holds, else the cruiser) has the same three, made the same way (a low sawtooth and a sub through a low-pass, a band of rushing noise; a band of noise and
// a low saw for the brake; a thin high hiss for a turn or a slide), quieter than the Long Haul's (the Campaign has voices over it): the hum rises with the burn the flames already show (campFlameState: th, boost), its
// pitch with the speed, the boost opens it up; the brake hisses as hard as the ship is still drifting and falls silent at the stop. The fighter's engine is pitched higher than the cruiser's, so the two are told apart
// by ear. Silent out of play (a card, the pause, the map's own pause), with sound muted, and the moment the scene ends.
// Sound only (src/campjuice.js): the stick and the ship's speed are read, nothing is written. Switch: CAMP.flags.enginehum (the N panel, Systems), ?juice=0.
//   campJuiceEngineMix(v)       the pure rule: v { th (0 to 1, the burn), boost (0 to 1), thrust (the stick's, 0 or 1), brake (bool), turn (-1 to 1), strafe, speed (px/s), top (px/s), fighter (bool) } gives the levels and pitches
//                               { out, f, cut, rush, brk, rcs } before the effects volume
const CAMPJENG = {
  out: 0.085, boost: 0.045,                  // the hum at a full burn, and what the boost adds (the Long Haul's is 0.2 at full boost)
  f: { cruiser: [42, 26, 18], fighter: [58, 34, 26] }, // Hz: idle, plus this at a full burn, plus this at the top speed
  cut: [260, 620, 520],                      // the low-pass: Hz at rest, plus this at a full burn, plus this with the boost (it opens up)
  rush: [650, 1200],                         // the rushing noise's band: Hz at rest, plus this at a full burn
  brk: 0.026, brkMin: 0.35,                  // the braking hiss at a full-speed stop; the least it is while the ship still drifts
  rcs: 0.007,                                // the thin hiss of a turn or a slide
  still: 6,                                  // px/s: slower than this the brake has nothing to stop and is silent
  every: 60                                  // ms between retunes (about 16 a second, as the Long Haul's)
};
function campJuiceEngineMix(v) {
  const K = CAMPJENG, cl = x => Math.max(0, Math.min(1, +x || 0)), th = cl(v && v.th), b = cl(v && v.boost), sp = v && v.top > 0 ? cl(v.speed / v.top) : 0, F = K.f[v && v.fighter ? 'fighter' : 'cruiser'];
  const lvl = th > 0.02 ? th : 0, braking = !!(v && v.brake) && !(v.thrust > 0) && v.speed > K.still; // (the stick's own thrust, not the burn that is still fading: the hiss starts the moment Down is pressed)
  return {
    out: lvl * (K.out + K.boost * b), f: F[0] + F[1] * lvl + F[2] * sp, cut: K.cut[0] + K.cut[1] * lvl + K.cut[2] * b * lvl, rush: K.rush[0] + K.rush[1] * lvl,
    brk: braking ? K.brk * Math.max(K.brkMin, sp) : 0, rcs: K.rcs * Math.max(Math.abs(cl(Math.abs(v && v.turn))), cl(Math.abs(v && v.strafe)))
  };
}
function campJuiceEngineStop(s) { // the nodes fade and stop; called when the scene ends, when the switch goes off and when the sound's context is another
  const E = s && s.juice && s.juice.eng; if (!E || !E.nodes) return;
  const N = E.nodes; E.nodes = null;
  try { [N.out, N.brk, N.rcs].forEach(n => { n.gain.cancelScheduledValues(AC.currentTime); n.gain.setTargetAtTime(0, AC.currentTime, 0.05); }); } catch (e) { /* gone */ }
  setTimeout(() => { N.list.forEach(o => { try { o.stop(); } catch (e) { /* already stopped */ } }); [N.out, N.brk, N.rcs].forEach(n => { try { n.disconnect(); } catch (e) { /* gone */ } }); }, 400);
}
function campJuiceEngineStart(s) { // the loop, made once a battle on the game's own master (mute and volume apply), silent until the first retune
  if (typeof audioReady !== 'function' || !audioReady() || typeof AUD !== 'object' || !AUD.master || !AC || typeof AC.createBiquadFilter !== 'function') return null;
  const out = AC.createGain(), list = []; out.gain.value = 0; out.connect(AUD.master);
  const flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = CAMPJENG.cut[0]; flt.Q.value = 1.2; flt.connect(out);
  const saw = aOsc(list, 'sawtooth', 44, flt, 0.5), sub = aOsc(list, 'square', 22, flt, 0.25), rush = aNoise(list, out, 'bandpass', CAMPJENG.rush[0], 1, 0.3);
  const brk = AC.createGain(); brk.gain.value = 0; brk.connect(AUD.master); aNoise(list, brk, 'bandpass', 1500, 0.8, 1); aOsc(list, 'sawtooth', 70, brk, 0.25);
  const rcs = AC.createGain(); rcs.gain.value = 0; rcs.connect(AUD.master); aNoise(list, rcs, 'highpass', 3800, 0.7, 1);
  return { ac: AC, master: AUD.master, out, flt, saw, sub, rush, brk, rcs, list };
}
campJuicePart({
  id: 'enginehum', flag: 'enginehum',
  reset(s) {
    s.juice.eng = { nodes: null, nextAt: 0 };
    if (s.events && typeof s.events.once === 'function') s.events.once('shutdown', () => campJuiceEngineStop(s)); // no hum left behind when the level ends or the title comes
  },
  idle(s) { campJuiceEngineStop(s); },
  frame(s) {
    const E = s.juice.eng, C = s.camp, now = (s.time && s.time.now) || 0; if (now < E.nextAt) return; E.nextAt = now + CAMPJENG.every;
    const can = typeof G === 'object' && !G.muted && G.volume > 0 && typeof FX === 'object' && FX.vol > 0;
    if (E.nodes && (E.nodes.ac !== AC || E.nodes.master !== AUD.master)) campJuiceEngineStop(s);
    if (!E.nodes) { if (!can || s.mode !== 'play') return; E.nodes = campJuiceEngineStart(s); if (!E.nodes) return; }
    if (!AC || typeof AC.currentTime !== 'number') return; // no sound context (a test's stand-in): nothing to tune
    const N = E.nodes, u = typeof campEye === 'function' ? campEye(C) : C.carrier, live = can && s.mode === 'play' && !C.result && !AUD.ducked && !!u && u.hp > 0 && !s.mp;
    const inp = typeof campFeelInput === 'function' ? campFeelInput(C) : (C.input || {}), fl = live && typeof campFlameState === 'function' ? campFlameState(C, u) : { th: 0, boost: 0 };
    const M = campJuiceEngineMix(live ? { th: fl.th, boost: fl.boost, thrust: inp.thrust, brake: inp.brake && !(typeof campFlipBurnOn === "function" && campFlipBurnOn(C)), turn: inp.turn, strafe: inp.strafe, speed: Math.hypot(u.vx || 0, u.vy || 0), top: typeof campFeelTop === 'function' ? campFeelTop(C, u) : 0, fighter: u !== C.carrier } : null);
    const t = AC.currentTime, fx = typeof fxScale === 'function' ? fxScale() : 1;
    N.out.gain.setTargetAtTime(M.out * fx, t, 0.12); N.brk.gain.setTargetAtTime(M.brk * fx, t, 0.06); N.rcs.gain.setTargetAtTime(M.rcs * fx, t, 0.04);
    N.saw.frequency.setTargetAtTime(M.f, t, 0.15); N.sub.frequency.setTargetAtTime(M.f / 2, t, 0.15); N.flt.frequency.setTargetAtTime(M.cut, t, 0.15); N.rush.frequency.setTargetAtTime(M.rush, t, 0.15);
  }
});
