// smoke: the ship's bed comes up as you approach (src/audio.js SHIPBED.rise; Troy, 13 Dec 2026): faint on the title, flat through the map intro, rising through the push in, full inside; one pad all the way; the off switch is the old bed (plain Node)
// Nothing plays and there is no browser: the game's audio code runs against a stand-in AudioContext that keeps every gain it is given. NOBODY HAS HEARD IT: this pins the numbers and the wiring, not the sound.
//   A. the number   shipBedRise: the title is faint (8 to 12 percent), the zoom never falls and ends at 1, inside and the scenes aboard are 1
//   B. the title    the Title scene starts the bed only after the first key or click, at the faint level, from near nothing (a fade in, no pop); a title without the opening has none
//   C. the shot     title -> map intro -> push in -> airlock on the real stage's clock: the same pad, no new node, the gain flat through the map, never falling through the zoom, full inside (the table is printed)
//   D. the hook     inside, the hook's dips multiply the full level, and come back to it
//   E. leaving      the title to the flight lab lets the bed go; the title to the opening keeps it; the launch fades it out as before
//   F. the switch   CAMP.flags.shipbedrise off, or ?shipbedrise=0: no bed on the title or in the zoom, the bed starts inside at the full level; ?shipbed=0: none at all
// Run: node tests/shipbedrise.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const P = body => JSON.parse(g.run(`(() => { const r = (() => { ${body} })(); return r === undefined ? 'null' : JSON.stringify(r); })()`));

g.run(`
  function __fake() {
    const nodes = [];
    const param = v => { const p = { value: v, ev: [] }; ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime'].forEach(k => { p[k] = (x, t, tau) => { p.ev.push([k, x, t, tau]); return p; }; }); p.cancelScheduledValues = () => p; p.last = () => (p.ev.length ? p.ev[p.ev.length - 1][1] : p.value); return p; };
    const node = (kind, extra) => { const o = Object.assign({ kind, to: [], connect(d) { o.to.push(d); return d; }, disconnect() { o.to = []; o.cut = true; }, start() { o.started = (o.started || 0) + 1; }, stop() { o.stopped = (o.stopped || 0) + 1; } }, extra); nodes.push(o); return o; };
    return { sampleRate: 8000, currentTime: 10, state: 'running', destination: { kind: 'destination' }, nodes, resume() { return Promise.resolve(); },
      createOscillator: () => node('osc', { type: 'sine', frequency: param(440) }), createGain: () => node('gain', { gain: param(1) }),
      createBiquadFilter: () => node('filter', { type: 'lowpass', frequency: param(350), Q: param(1) }), createBufferSource: () => node('source', { buffer: null, loop: false }),
      createConvolver: () => node('convolver', { buffer: null }), createDynamicsCompressor: () => node('compressor', {}),
      createBuffer: (ch, len, rate) => { const data = Array.from({ length: ch }, () => new Float32Array(len)); return { numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: c => data[c] }; } };
  }
  var __ac = null, __made = 0; window.AudioContext = function () { __made++; return (__ac = __fake()); }; window.webkitAudioContext = undefined;
  function __reset(gesture) { if (AUD.amb) stopAmbient(); AC = null; __ac = null; __made = 0; Object.assign(AUD, { master: null, noise: null, brown: null, amb: null, eng: null, cru: null, rev: null, pool: null, sendNow: undefined, gesture: gesture !== false, ducked: false, shipTry: undefined, shipFar: false }); G.muted = false; G.volume = 1; FX.vol = 1; SHIPBED.memo.s = null; SHIPBED.rise.memo.s = null; if (typeof OPENHOOK === 'object') OPENHOOK.bedK = undefined; }
  function __scene(key) { const h = {}; return { scene: { key }, leaving: false, w: null, events: { on(n, f) { (h[n] = h[n] || []).push(f); }, off() {}, emit(n, a) { (h[n] || []).forEach(f => f(a)); } } }; }
  var __walk = __scene('WalkIn'), __title = __scene('Title'), __camp = __scene('Campaign'), __t = 0;
  window.setInterval = () => 0; setInterval = window.setInterval; SHIPBED.blip.wait = [1e9, 0];
  installAudio({ scene: { scenes: [__title, __camp, __scene('Station'), __scene('Space'), __walk] }, events: { once() {} } });
  function __tt(open) { __title.openTitle = open === false ? null : {}; __title.leaving = false; __t += 2000; __title.events.emit('update', __t); return AUD.amb ? AUD.amb.kind : null; }
  function __wt(step) { __walk.w = { steps: [step], i: 0, done: false }; __walk.leaving = false; __t += 2000; __walk.events.emit('update', __t); return AUD.amb ? AUD.amb.kind : null; }
  function __gain() { return AUD.amb ? AUD.amb.out.gain.last() : null; }
  function __stage(phase, zt) { OPENSTAGE.st = Object.assign(OPENSTAGE.st || {}, { phase, zt: zt || 0, zdur: OPENSTAGE.ZOOM.dur }); }
`);
const FULL = J('AMB_LEVEL.ship'), FAINT = J('SHIPBED.rise.faint'), near = (a, b) => Math.abs(a - b) < 1e-9;

console.log('A. the number');
{
  g.run('__reset()');
  check('the switch is on in the table, under the bed\'s own', J('CAMP.flags.shipbedrise') === true && J('shipBedRiseOn()') === true);
  check('the title is faint: 8 to 12 percent of the full level', FAINT >= 0.08 && FAINT <= 0.12 && J("shipBedRise('title')") === FAINT, FAINT);
  const z = P("const out = []; for (let i = 0; i <= 200; i++) out.push(shipBedRise('zoom', i / 200)); return out;");
  check('the zoom starts at the faint level and ends at exactly 1', near(z[0], FAINT) && z[200] === 1, z[0] + ' ' + z[200]);
  check('through the zoom it never falls, and rises strictly between the ends', z.every((v, i) => i === 0 || v >= z[i - 1]) && z.slice(2, 199).every((v, i) => v > z[i + 1]), '');
  check('no step: the biggest change over a 200th of the zoom is under 2 percent of the full level', Math.max(...z.map((v, i) => (i ? v - z[i - 1] : 0))) < 0.02);
  check('it is eased: it leaves the title and arrives inside with almost no slope', z[10] - z[0] < 0.005 && z[200] - z[190] < 0.005 && z[105] - z[95] > 0.02, (z[10] - z[0]) + ' ' + (z[200] - z[190]));
  check('past the ends it holds (a clock that overruns)', J("shipBedRise('zoom', -1)") === z[0] && J("shipBedRise('zoom', 7)") === 1);
  check('inside, and in the ready room, the corridor, the briefing and the crew scene, it is 1', J("shipBedRise('in') === 1 && ['readyroom', 'corridor', 'briefing', 'crew'].every(s => shipBedRiseNow(s) === 1)"));
}

console.log('B. the title');
{
  check('before the first key or click the title makes no audio at all', P('__reset(false); const k = [__tt(), __tt(), __tt()]; return k.every(x => x === null) && __made === 0;'));
  const r = P('AUD.gesture = true; const k = __tt(); const ev = AUD.amb.out.gain.ev.slice(); return { k, v0: AUD.amb.out.gain.value, ev, nodes: __ac.nodes.length };');
  check('after it the bed starts on the title', r.k === 'ship', JSON.stringify(r));
  check('it comes in from near nothing, eased over half a second to the faint level: no pop', r.v0 <= 0.0001 && r.ev.length === 1 && r.ev[0][0] === 'setTargetAtTime' && near(r.ev[0][1], FULL * FAINT) && r.ev[0][3] === 0.5, JSON.stringify(r));
  check('it never asks for more than the faint level on the title, and 30 more frames make no node and no new ramp', P('const amb = AUD.amb, nodes = __ac.nodes.length, evs = amb.out.gain.ev.length; for (let i = 0; i < 30; i++) __tt(); return AUD.amb === amb && __ac.nodes.length === nodes && amb.out.gain.ev.length === evs && amb.out.gain.ev.every(e => e[1] <= AMB_LEVEL.ship * SHIPBED.rise.faint + 1e-9);'));
  check('the Effects volume and the pause duck apply to the faint bed too', P('FX.vol = 0.5; fxSync(); const a = __gain(); FX.vol = 1; fxSync(); duck(true); const b = __gain(); duck(false); return [a, b, __gain()];').map((v, i) => near(v, FULL * FAINT * [0.5, 0.3, 1][i])).every(Boolean));
  check('a title without the opening (the old title) has no bed', P('__reset(); return __tt(false) === null && __made === 0;'));
  check('the title\'s create starts nothing by itself (it has no pad of its own, as before)', P("__reset(); __title.events.emit('create'); return AUD.amb === null;"));
  {
    g.run('__reset(); SHIPBED.blip.wait = [15, 0]; __tt();');
    await new Promise(r => setTimeout(r, 120));
    const b = P('const used = AUD.pool ? AUD.pool.tones.filter(v => v.g.gain.ev.length) : []; return { n: used.length, peak: Math.max(...used.map(v => Math.max(...v.g.gain.ev.map(e => e[1])))) };');
    g.run('SHIPBED.blip.wait = [1e9, 0]; __reset();');
    check('the console blips on the title are as far away as the bed (a tenth of their level)', b.n >= 1 && Math.abs(b.peak - J('SHIPBED.blip.vol') * FAINT) < 1e-9, JSON.stringify(b));
  }
}

console.log('C. the shot: title -> map intro -> push in -> airlock');
{
  // the real stage's clock: reset() is the title; startZoom() is called when the opening is entered (the map intro then holds the clock still); tick(dt) runs the push in
  const rows = P(`__reset(); const S = OPENSTAGE, rows = [], row = (where, k) => rows.push({ where, phase: S.st.phase, zp: +(S.st.zt / S.st.zdur).toFixed(3), kind: k, rise: AUD.amb ? AUD.amb.rise : null, gain: __gain(), nodes: __ac ? __ac.nodes.length : 0, same: AUD.amb === window.__bed });
    S.reset(); S.L = S.L || {}; const keepReady = S.L.ready; S.L.ready = true;
    let k = __tt(); window.__bed = AUD.amb; row('title', k); k = __tt(); row('title', k);
    __title.leaving = true; __title.events.emit('update', __t += 16); __title.events.emit('shutdown'); __walk.events.emit('create'); S.startZoom(false);
    for (let i = 0; i < 4; i++) row('map intro', __wt('opening'));
    const dt = S.st.zdur / 20; for (let i = 0; i < 20 && S.st.phase === 'zoom'; i++) { S.st.zt += dt; if (S.st.zt >= S.st.zdur - 1e-6) { S.st.zt = S.st.zdur; row('zoom', __wt('opening')); S.st.phase = 'in'; } else row('zoom', __wt('opening')); }
    row('airlock', __wt('opening')); row('airlock', __wt('opening')); S.L.ready = keepReady; return rows;`);
  console.log('       where       phase  zoom   share    gain');
  rows.forEach(r => console.log('       ' + r.where.padEnd(11) + ' ' + r.phase.padEnd(6) + ' ' + r.zp.toFixed(2) + '   ' + (r.rise === null ? '-' : r.rise.toFixed(4)) + '   ' + (r.gain === null ? '-' : r.gain.toFixed(4))));
  const t = rows.filter(r => r.where === 'title'), m = rows.filter(r => r.where === 'map intro'), z = rows.filter(r => r.where === 'zoom'), a = rows.filter(r => r.where === 'airlock');
  check('the bed is on at every row, and it is the one pad the title started: no second set of nodes', rows.every(r => r.kind === 'ship' && r.same && r.nodes === rows[0].nodes), JSON.stringify(rows.map(r => [r.kind, r.same, r.nodes])));
  check('the title and the map intro sit at the faint level: flat, no rise, no cut', t.concat(m).every(r => near(r.gain, FULL * FAINT)), JSON.stringify(m));
  check('through the push in the gain never falls, and it does rise', z.length === 20 && z.every((r, i) => r.gain >= (i ? z[i - 1].gain : m[m.length - 1].gain)) && z[10].gain > z[0].gain && z[19].gain > z[10].gain, JSON.stringify(z.map(r => r.gain)));
  check('the end of the push in is the full level already, so coming inside is no jump', near(z[z.length - 1].gain, FULL) && a.every(r => near(r.gain, FULL) && r.rise === 1), JSON.stringify(a));
  check('every level it was given was an eased target on the fade gain (setTargetAtTime), never a set value', J("__bed.out.gain.ev.every(e => e[0] === 'setTargetAtTime' && e[3] > 0)"));
  check('a cut of the shot (Esc: faint to inside in one frame) is eased slower, not stepped', P("__reset(); OPENSTAGE.reset(); __tt(); __title.events.emit('shutdown'); __walk.events.emit('create'); __stage('in'); __wt('opening'); const e = AUD.amb.out.gain.ev; return e[e.length - 1];").join() === ['setTargetAtTime', FULL, 10, J('SHIPBED.rise.tauJump')].join());
  check('the scenes aboard after it keep the full level and the same pad', P("const b = AUD.amb; return ['readyroom', 'corridor', 'briefing'].every(s => __wt(s) === 'ship' && AUD.amb === b && __gain() === AMB_LEVEL.ship);"));
}

console.log('D. the hook\'s dips, inside');
{
  const r = P("__reset(); OPENSTAGE.reset(); __tt(); __title.events.emit('shutdown'); __walk.events.emit('create'); __stage('in'); __wt('opening'); const out = { want: AUD.amb.want, bed: OPENHOOK.bed }; openHookBed(OPENHOOK.bed); out.low = __gain(); __wt('opening'); out.held = __gain(); openHookBed(1); out.back = __gain(); return out;");
  check('inside, the level the hook multiplies is the full one', near(r.want, FULL), JSON.stringify(r));
  check('the dip is the hook\'s share of the full level, and the frames during it do not undo it', r.bed < 1 && near(r.low, FULL * r.bed) && near(r.held, FULL * r.bed), JSON.stringify(r));
  check('it comes back to the full level', near(r.back, FULL), JSON.stringify(r));
}

console.log('E. leaving');
{
  check('the title to the flight lab (a scene with no pad) lets the bed go, fading', P("__reset(); OPENSTAGE.reset(); __tt(); const b = AUD.amb; __title.leaving = true; __title.events.emit('shutdown'); __camp.events.emit('create'); return AUD.amb === null && b.out.gain.last() === 0;"));
  check('a scene made over a title that is still up (Settings) leaves the bed alone', P("__reset(); OPENSTAGE.reset(); __tt(); const b = AUD.amb; __camp.events.emit('create'); return AUD.amb === b;"));
  check('the title to the opening keeps the bed', P("__reset(); OPENSTAGE.reset(); __tt(); const b = AUD.amb; __title.events.emit('shutdown'); __walk.events.emit('create'); OPENSTAGE.startZoom(false); return __wt('opening') === 'ship' && AUD.amb === b;"));
  check('the title to a walk scene that is not aboard (the launch) lets it go', P("__reset(); OPENSTAGE.reset(); __tt(); __title.events.emit('shutdown'); __walk.events.emit('create'); return __wt('launch') === null;"));
  check('from inside, the launch fades it out as before', P("__reset(); __stage('in'); __wt('opening'); const b = AUD.amb; __wt('launch'); return AUD.amb === null && b.out.gain.last() === 0;"));
  check('the opening entered without the title (no pad yet) starts the bed faint, not full', P("__reset(); OPENSTAGE.reset(); OPENSTAGE.startZoom(false); const k = __wt('opening'); return k === 'ship' && Math.abs(__gain() - AMB_LEVEL.ship * SHIPBED.rise.faint) < 1e-9;"));
}

console.log('F. the switch');
{
  const old = body => P(`__reset(); OPENSTAGE.reset(); ${body} const out = {}; out.title = __tt(); out.made = __made; __title.events.emit('shutdown'); __walk.events.emit('create'); OPENSTAGE.startZoom(false); out.map = __wt('opening'); OPENSTAGE.st.zt = OPENSTAGE.st.zdur / 2; out.zoom = __wt('opening'); out.madeZoom = __made; __stage('in'); out.kin = __wt('opening'); out.gain = __gain(); out.first = AUD.amb ? AUD.amb.out.gain.ev[0] : null; out.room = __wt('readyroom'); out.roomGain = __gain(); out.nums = [shipBedRise('title'), shipBedRise('zoom', 0.3), shipBedRise('in')]; return out;`);
  const isOld = r => r.title === null && r.made === 0 && r.map === null && r.zoom === null && r.madeZoom === 0 && r.kin === 'ship' && r.gain === FULL && r.first[1] === FULL && r.first[3] === 0.5 && r.room === 'ship' && r.roomGain === FULL && r.nums.join() === '1,1,1';
  const a = old('CAMP.flags.shipbedrise = false;'); g.run('CAMP.flags.shipbedrise = true');
  check('flag off: nothing on the title or in the zoom, the bed starts inside at the full level with its old half-second fade', isOld(a), JSON.stringify(a));
  const b = P("const keep = location; location = { search: '?shipbedrise=0' }; window.__keepLoc = keep; return 1;") && old(''); g.run('location = __keepLoc; __reset();');
  check('?shipbedrise=0: the same old bed', isOld(b), JSON.stringify(b));
  check('?shipbed=0: no bed anywhere, whatever the rise says', P("__reset(); OPENSTAGE.reset(); const keep = location; location = { search: '?shipbed=0&shipbedrise=1' }; const k = [__tt()]; __stage('in'); k.push(__wt('opening'), __wt('readyroom')); const made = __made; location = keep; __reset(); return k.every(x => x === null) && made === 0;"));
  check('the bed\'s chooser is as it was: the opening is asked for only once inside', J("shipBedKind('opening', false) === null && shipBedKind('opening', true) === 'ship'"));
}

console.log(`\n${n - failed} of ${n} checks pass`);
process.exit(failed ? 1 : 0);
