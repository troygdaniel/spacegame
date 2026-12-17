// smoke: the ship's bed (src/audio.js SHIPBED; Troy, 12 Dec 2026): the pad heard aboard the cruiser is built, asked for by the walk's scenes aboard, stopped whole, and follows the switch, mute and the Effects volume (plain Node)
// Nothing plays and there is no browser: the game's audio code runs against a stand-in AudioContext that keeps every node it makes. NOBODY HAS HEARD IT but Troy: this pins the wiring and the numbers, not the sound.
//   A. the kind     startAmbient('ship') builds the board's recipe (two brown-noise loops through a 140 Hz low-pass and a 2.6 kHz band, the 55 / 55.6 Hz pair, one slow LFO) without throwing, into the master gain
//   B. the scenes   the walk's ready room, corridor scene, briefing and crew scene ask for 'ship'; the opening only once the camera is inside; the launch, the landing and the approach ask for nothing
//   C. the switch   CAMP.flags.shipbed off, or ?shipbed=0: every one of them asks for nothing (those scenes had no pad), and no node is made
//   D. one bed      a walk that goes from scene to scene aboard keeps the one bed (no second set of nodes); the launch, and the scene's shutdown, let it go
//   E. stop         every source it started is stopped, its output is disconnected, the blip timer is gone
//   F. levels       the pad's gain is AMB_LEVEL.ship times the Effects volume; Effects 0 takes it to 0; muted, the master gain is 0 and no blip is played; a blip is an envelope on the effects' voices, scaled by the Effects volume
// Run: node tests/shipbed.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const P = body => JSON.parse(g.run(`(() => { const r = (() => { ${body} })(); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const nap = ms => new Promise(r => setTimeout(r, ms));

g.run(`
  function __fake() {
    const nodes = [];
    const param = v => { const p = { value: v, ev: [] }; ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime'].forEach(k => { p[k] = (x, t) => { p.ev.push([k, x, t]); return p; }; }); p.cancelScheduledValues = () => p; p.last = () => (p.ev.length ? p.ev[p.ev.length - 1][1] : p.value); return p; };
    const node = (kind, extra) => { const o = Object.assign({ kind, to: [], connect(d) { o.to.push(d); return d; }, disconnect() { o.to = []; o.cut = true; }, start() { o.started = (o.started || 0) + 1; }, stop() { o.stopped = (o.stopped || 0) + 1; } }, extra); nodes.push(o); return o; };
    const ac = { sampleRate: 8000, currentTime: 10, state: 'running', destination: { kind: 'destination' }, nodes, resume() { return Promise.resolve(); },
      createOscillator: () => node('osc', { type: 'sine', frequency: param(440) }), createGain: () => node('gain', { gain: param(1) }),
      createBiquadFilter: () => node('filter', { type: 'lowpass', frequency: param(350), Q: param(1) }), createBufferSource: () => node('source', { buffer: null, loop: false }),
      createConvolver: () => node('convolver', { buffer: null }), createDynamicsCompressor: () => node('compressor', {}),
      createBuffer: (ch, len, rate) => { const data = Array.from({ length: ch }, () => new Float32Array(len)); return { numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: c => data[c] }; } };
    return ac;
  }
  var __ac = null, __made = 0; window.AudioContext = function () { __made++; return (__ac = __fake()); }; window.webkitAudioContext = undefined;
  function __reset(muted, volume) { if (AUD.amb) stopAmbient(); AC = null; __ac = null; __made = 0; Object.assign(AUD, { master: null, noise: null, brown: null, amb: null, eng: null, cru: null, rev: null, pool: null, sendNow: undefined, gesture: true, ducked: false, shipTry: undefined }); G.muted = !!muted; G.volume = volume === undefined ? 1 : volume; FX.vol = 1; SHIPBED.memo.s = null; }
  function __scene(key) { const h = {}; return { scene: { key }, leaving: false, w: null, events: { on(n, f) { (h[n] = h[n] || []).push(f); }, off() {}, emit(n, a) { (h[n] || []).forEach(f => f(a)); } } }; }
  var __walk = __scene('WalkIn'), __others = ['Station', 'Space', 'Surface', 'Title', 'Campaign'].map(__scene), __t = 0;
  window.setInterval = () => 0; setInterval = window.setInterval;
  installAudio({ scene: { scenes: __others.concat([__walk]) }, events: { once() {} } });
  function __at(steps, i) { __walk.w = { steps, i, done: false }; __walk.leaving = false; __t += 2000; __walk.events.emit('update', __t); return AUD.amb ? AUD.amb.kind : null; }
  function __srcs() { return __ac ? __ac.nodes.filter(o => (o.kind === 'osc' || o.kind === 'source') && o.started) : []; }
`);
const WALK = "['landing', 'readyroom', 'corridor', 'briefing', 'launch']";

console.log('A. the kind');
{
  check('there is a pad called ship, with a level and a reverb share of its own', J("typeof PADS.ship === 'function' && AMB_LEVEL.ship > 0 && SOUND.loop.ship === 0"));
  const threw = P("__reset(false, 1); try { startAmbient('ship'); return ''; } catch (e) { return String(e && e.message || e); }");
  check('startAmbient(ship) builds against the stand-in context without throwing', threw === '' && J("!!AUD.amb && AUD.amb.kind === 'ship'"), threw);
  const made = P(`const L = AUD.amb.list, src = L.filter(o => o.kind === 'source'), osc = L.filter(o => o.kind === 'osc'), flt = __ac.nodes.filter(o => o.kind === 'filter');
    return { src: src.length, loops: src.every(s => s.loop && s.buffer === AUD.brown && s.started === 1), osc: osc.map(o => o.frequency.value).sort((a, b) => a - b), flt: flt.map(f => [f.type, f.frequency.value, f.Q.value]), secs: AUD.brown.length / AUD.brown.sampleRate, out: AUD.amb.out.to.includes(AUD.master) };`);
  check('two loops of the brown noise (four seconds, made once), each started once', made.src === 2 && made.loops && made.secs === 4, JSON.stringify(made));
  check('the rumble through a 140 Hz low-pass and the air through a 2.6 kHz band, as on the board', JSON.stringify(made.flt) === JSON.stringify([['lowpass', 140, 0.4], ['bandpass', 2600, 0.8]]), JSON.stringify(made.flt));
  check('the throb is the beating pair at 55 and 55.6 Hz, and one slow LFO (0.07 Hz) breathes the rumble', JSON.stringify(made.osc) === JSON.stringify([0.07, 55, 55.6]), JSON.stringify(made.osc));
  check('it goes out through the master gain (the volume and M apply) and nowhere else but its fade gain', made.out && J("AUD.amb.out.to.length === 1"));
  check('the board\'s own numbers: rumble 0.02 breathing by 0.007, air 0.0035, throb 0.008 each', J("SHIPBED.rumble.gain === 0.02 && SHIPBED.rumble.depth === 0.007 && SHIPBED.air.gain === 0.0035 && SHIPBED.throb.gain === 0.008"));
  check('the brown noise is real (not silence) and stays inside the sample range', P("const d = AUD.brown.getChannelData(0); let hi = 0, e = 0; for (let i = 0; i < d.length; i++) { hi = Math.max(hi, Math.abs(d[i])); e += d[i] * d[i]; } return hi < 1 && Math.sqrt(e / d.length) > 0.05;"));
}

console.log('B. the scenes ask for it');
{
  g.run('__reset(false, 1)');
  check('the switch is on in the table', J('CAMP.flags.shipbed') === true && J('shipBedOn()') === true);
  check('the ready room, a corridor scene, the briefing and the crew scene ask for ship', J("['readyroom', 'corridor', 'briefing', 'crew'].every(s => shipBedKind(s) === 'ship')"));
  check('the room after the briefing (Hale and Arjun alone, the camera drawing back from the map) has the bed too', J("typeof BRIEFROOM === 'object' && SHIPBED.steps.indexOf(BRIEFROOM.step) >= 0 && shipBedKind(BRIEFROOM.step) === 'ship'"));
  check('the corridor scene\'s own step name is in the list', J("typeof CORRIDOR === 'object' && SHIPBED.steps.indexOf(CORRIDOR.step) >= 0"));
  check('the opening asks for it only once the camera is inside the ship', J("shipBedKind('opening', false) === null && shipBedKind('opening', true) === 'ship'"));
  check('the launch, the landing, the approach and no scene at all ask for nothing: flight keeps its own sound', J("['launch', 'landing', 'approach', 'oneshot', ''].every(s => shipBedKind(s, true) === null)"));
  check('the flight scenes\' pads are what they were', P("const k = s => { __reset(false, 1); __others.find(o => o.scene.key === s).events.emit('create'); return AUD.amb ? AUD.amb.kind : null; }; return [k('Station'), k('Space'), k('Surface'), k('Campaign'), k('Title')];").join() === 'station,space,wind,,');
}

console.log('C. the switch');
{
  check('flag off: every scene aboard asks for nothing, and the walk makes no audio node', P(`__reset(false, 1); CAMP.flags.shipbed = false; const k = ['readyroom', 'corridor', 'briefing', 'crew', 'opening'].map(s => shipBedKind(s, true)); const kinds = [1, 2, 3].map(i => __at(${WALK}, i)); CAMP.flags.shipbed = true; return k.every(x => x === null) && kinds.every(x => x === null) && __made === 0 && AUD.amb === null;`));
  check('the address wins: ?shipbed=0 is no bed, =1 is the bed with the flag off, a word that is neither leaves the table\'s', P(`const keep = location; const say = s => { location = { search: s }; return shipBedKind('corridor'); }; const a = say('?corridorscene=1.1-a&shipbed=0'), b = (CAMP.flags.shipbed = false, say('?shipbed=1')), c = say('?shipbed=maybe'), d = (CAMP.flags.shipbed = true, say('?shipbed=maybe')); location = keep; SHIPBED.memo.s = null; return [a, b, c, d];`).join() === ',ship,,ship');
  check('with ?shipbed=0 a walk through the ship starts nothing', P(`__reset(false, 1); const keep = location; location = { search: '?shipbed=0' }; const kinds = [1, 2, 3].map(i => __at(${WALK}, i)); location = keep; SHIPBED.memo.s = null; return kinds.every(x => x === null) && __made === 0;`));
}

console.log('D. one bed, let go at the launch');
{
  const r = P(`__reset(false, 1); const out = {}; out.landing = __at(${WALK}, 0); out.madeBefore = __made;
    out.room = __at(${WALK}, 1); const amb = AUD.amb, nodes = __ac.nodes.length, srcs = __srcs().length;
    for (let i = 0; i < 20; i++) __at(${WALK}, 1); out.corr = __at(${WALK}, 2); out.brief = __at(${WALK}, 3);
    out.same = AUD.amb === amb && __ac.nodes.length === nodes && __srcs().length === srcs; out.srcs = srcs;
    out.launch = __at(${WALK}, 4); out.gone = AUD.amb === null; out.faded = amb.out.gain.last(); return out;`);
  check('the landing has no bed; the ready room starts it', r.landing === null && r.madeBefore === 0 && r.room === 'ship', JSON.stringify(r));
  check('the room, the corridor scene and the briefing share the one bed: no second set of nodes over 23 frames', r.corr === 'ship' && r.brief === 'ship' && r.same && r.srcs === 5, JSON.stringify(r));
  check('the launch lets it go, fading to nothing (no cut)', r.launch === null && r.gone && r.faded === 0, JSON.stringify(r));
  check('a walk that is done, or a scene that is leaving, asks for nothing', P(`__reset(false, 1); __at(${WALK}, 2); __walk.w.done = true; __walk.events.emit('update', __t += 2000); const a = AUD.amb === null; __at(${WALK}, 2); __walk.leaving = true; __walk.events.emit('update', __t += 2000); return a && AUD.amb === null;`));
  check('the scene\'s shutdown stops it (Esc to the title, the hand-over to the launch scene)', P(`__reset(false, 1); __at(${WALK}, 2); const had = !!AUD.amb; __walk.events.emit('shutdown'); return had && AUD.amb === null;`));
  check('another pad started over it replaces it: never two', P(`__reset(false, 1); __at(${WALK}, 2); const bed = AUD.amb; startAmbient('station'); return AUD.amb.kind === 'station' && AUD.amb !== bed && bed.out.gain.last() === 0;`));
  check('the pause dips it and the resume brings it back', P(`__reset(false, 1); __at(${WALK}, 2); __walk.events.emit('pause'); const low = AUD.amb.out.gain.last(); __walk.events.emit('resume'); return Math.abs(low - AMB_LEVEL.ship * 0.3) < 1e-9 && Math.abs(AUD.amb.out.gain.last() - AMB_LEVEL.ship) < 1e-9;`));
}

console.log('E. stop takes away everything it started');
{
  g.run(`__reset(false, 1); __at(${WALK}, 2); window.__bed = AUD.amb; window.__mine = __srcs(); stopAmbient();`);
  check('five sources were running: two noise loops, the pair and the LFO', J('__mine.length') === 5);
  await nap(600);
  check('after the fade every one of them is stopped, once', J('__mine.every(o => o.stopped === 1)'));
  check('its output is disconnected from the master gain', J('__bed.out.cut === true && __bed.out.to.length === 0'));
  check('nothing it made is still running', J('__srcs().filter(o => !o.stopped).length') === 0);
}

console.log('F. mute, the Effects volume, the blips');
{
  check('the pad\'s level is AMB_LEVEL.ship times the Effects volume', P(`__reset(false, 1); fxSetVol(0.5); __at(${WALK}, 2); const half = AUD.amb.out.gain.last(); FX.vol = 1; fxSync(); return [half, AUD.amb.out.gain.last()];`).join() === [J('AMB_LEVEL.ship') * 0.5, J('AMB_LEVEL.ship')].join());
  check('Effects at 0 takes it to nothing', P(`__reset(false, 1); __at(${WALK}, 2); FX.vol = 0; fxSync(); const v = AUD.amb.out.gain.last(); FX.vol = 1; return v;`) === 0);
  check('muted: the master gain it plays through is 0', P(`__reset(true, 1); __at(${WALK}, 2); return AUD.master.gain.value;`) === 0);
  g.run(`__reset(true, 1); window.__wait = SHIPBED.blip.wait; SHIPBED.blip.wait = [15, 0]; __at(${WALK}, 2);`);
  await nap(120);
  check('muted: no blip is played (no voice pool is even made)', J('AUD.pool') === null);
  g.run(`__reset(false, 1); fxSetVol(0.5); __at(${WALK}, 2);`);
  await nap(120);
  const b = P(`const used = AUD.pool ? AUD.pool.tones.filter(v => v.g.gain.ev.length) : []; const peaks = used.map(v => Math.max(...v.g.gain.ev.map(e => e[1]))), f = used.map(v => v.o.frequency.ev[0][1]);
    return { n: used.length, peak: Math.max(...peaks), notes: f.every(x => SHIPBED.blip.notes.indexOf(x) >= 0), sine: used.every(v => v.o.type === 'sine'), send: used.every(v => v.send.gain.ev.some(e => e[1] === SHIPBED.blip.send)), nodes: __ac.nodes.length };`);
  check('with sound: blips play on the effects\' voices, the board\'s notes, sines, with their share of the reverb', b.n >= 1 && b.notes && b.sine && b.send, JSON.stringify(b));
  check('a blip\'s level follows the Effects volume (0.016 at 1, half that at 0.5) and is under a UI tick (0.03)', Math.abs(b.peak - J('SHIPBED.blip.vol') * 0.5) < 1e-9 && J('SHIPBED.blip.vol') < 0.03, JSON.stringify(b));
  await nap(80);
  check('more blips make no new audio node', J('__ac.nodes.length') === b.nodes);
  g.run('stopAmbient(); window.__played = AUD.pool.played;');
  await nap(100);
  check('after the stop no more blips come', J('AUD.pool.played === __played'));
  g.run('SHIPBED.blip.wait = __wait; FX.vol = 1; __reset(false, 1);');
  check('the wait between blips is the board\'s: 4 to 11 seconds', J('SHIPBED.blip.wait').join() === '4000,7000');
}

console.log(`\n${n - failed} of ${n} checks pass`);
process.exit(failed ? 1 : 0);
