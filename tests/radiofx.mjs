// smoke: the radio sound on the characters' voices (plain Node, no Chrome, no audio device): the plan's numbers, the chain it builds on a stand-in context, when a line goes through it and when not, the N panel's two rows
// Card space-game-chatter-radio-fx (Troy, 29 Nov 2026). src/radiofx.js, the hook in src/voice.js voicePlay, src/campxchatvoice.js (meta.radio), CAMP.flags.radiofx, CAMP.radio.strength, src/camptune.js.
//   A  the plan: strength 0 is nothing, more strength is more of everything, the cruiser's voice is cleaner than a fighter's, the band keeps the speech        B  the curve and the static: smooth, bounded, the same every time
//   C  the chain on a stand-in context: voice -> high-pass -> low-pass -> saturation -> out; the open before, the hiss under, the close after; stop() silences it        D  when it applies (only a character's line under ?chatter=1, switch on, strength above 0)
//   E  the N panel: the switch and the slider, with their words and defaults        F  the code: no random numbers, the script is on the page
// Run: node tests/radiofx.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');

// ---- A. the plan (the numbers of the preview Troy listened to, and the cues he chose) ----
const f6 = J(`radiofxPlan('hale', 0.6)`), f1 = J(`radiofxPlan('hale', 1)`), f2 = J(`radiofxPlan('hale', 0.2)`), a6 = J(`radiofxPlan('arjun', 0.6)`), n6 = J(`radiofxPlan('noor', 0.6)`), p6 = J(`radiofxPlan('pim', 0.6)`);
check('strength 0 is no effect at all (off), and so is a bad number', J(`radiofxPlan('hale', 0)`).off === true && J(`radiofxPlan('hale', 'x')`).off === true && J(`radiofxPlan('hale', -1)`).off === true);
check('a fighter at k: high-pass 60 + 240 k, low-pass 7000 - 3800 k, crunch 12 k, hiss 0.045 k (at 0.6: 204 Hz, 4720 Hz, 7.2, 0.027)', f6.band[0] === 204 && f6.band[1] === 4720 && Math.abs(f6.crunch - 7.2) < 1e-9 && Math.abs(f6.hiss - 0.027) < 1e-9 && f6.off === false);
check('the cruiser (Arjun): low-pass to 4100 not 3200, crunch and hiss 0.45 of a fighter\'s: a wider band, cleaner', a6.band[1] === 7000 - Math.round((7000 - 4100) * 0.6) && a6.band[1] > f6.band[1] && Math.abs(a6.crunch - 7.2 * 0.45) < 1e-9 && Math.abs(a6.hiss - 0.027 * 0.45) < 1e-9);
check('every line opens with the marine VHF snap: static high-passed at 900 Hz for 90 ms, then 40 ms of nothing, for every speaker', ['hale', 'noor', 'pim', 'arjun'].every(w => { const o = J(`radiofxPlan('${w}', 0.6)`).open; return o[0][0] === 'tail' && o[0][1] === 0.09 && o[1][0] === 'gap' && o[1][1] === 0.04; }));
check('THE ARJUN opens with a deep-space double blip (2400 Hz sine, 60 ms, gain 0.14, 60 ms gap, again) and closes with one 1600 Hz blip (80 ms, 0.12)', JSON.stringify(a6.open.slice(2)) === JSON.stringify([['tone', 2400, 2400, 0.06, 0.14], ['gap', 0.06], ['tone', 2400, 2400, 0.06, 0.14]]) && JSON.stringify(a6.close) === JSON.stringify([['tone', 1600, 1600, 0.08, 0.12]]));
check('NOOR opens click, 50 ms, click, 30 ms, a 1500 Hz tone (80 ms, 0.14), and closes click, 30 ms, a 1000 Hz tone (100 ms, 0.13)', JSON.stringify(n6.open.slice(2)) === JSON.stringify([['click', 1400], ['gap', 0.05], ['click', 1400], ['gap', 0.03], ['beep', 1500, 0.08, 0.14, 'sine']]) && JSON.stringify(n6.close) === JSON.stringify([['click', 1400], ['gap', 0.03], ['beep', 1000, 0.1, 0.13, 'sine']]));
check('HALE\'s cue is Morse H (....) at 900 Hz and 80 ms of static to open, 100 ms of static and H at 700 Hz to close; PIM\'s is P (.--.) at 1100 Hz and 900 Hz', JSON.stringify(f6.open.slice(2)) === JSON.stringify([['morse', '....', 900], ['static', 0.08]]) && JSON.stringify(f6.close) === JSON.stringify([['static', 0.1], ['morse', '....', 700]]) && JSON.stringify(p6.open.slice(2)) === JSON.stringify([['morse', '.--.', 1100], ['static', 0.08]]) && JSON.stringify(p6.close) === JSON.stringify([['static', 0.1], ['morse', '.--.', 900]]));
check('the four openings are different from each other (each speaker is recognisable by ear) and so are the four closes', new Set([f6, n6, p6, a6].map(p => JSON.stringify(p.open))).size === 4 && new Set([f6, n6, p6, a6].map(p => JSON.stringify(p.close))).size === 4);
check('the lead is the opening\'s length plus 30 ms, and the lengths are as the cues say (H is four dits with their gaps: 0.48 s; P, dit dah dah dit: 0.72 s)', Math.abs(J(`radiofxCueLen([['morse', '....', 900]])`) - 0.48) < 1e-9 && Math.abs(J(`radiofxCueLen([['morse', '.--.', 900]])`) - 0.72) < 1e-9 && Math.abs(f6.lead - (0.13 + 0.48 + 0.08 + 0.03)) < 1e-9 && Math.abs(a6.lead - (0.13 + 0.08 + 0.06 + 0.08 + 0.03)) < 1e-9);
check('more strength is more of the effect (hiss, crunch) and a narrower band, less is wider and quieter', f1.hiss > f6.hiss && f6.hiss > f2.hiss && f1.crunch > f6.crunch && f6.crunch > f2.crunch && f2.band[0] < f6.band[0] && f2.band[1] > f6.band[1]);
check('Hale, Noor and Pim are fighters, Arjun the cruiser; an unknown speaker gets Hale\'s cue', ['hale', 'noor', 'pim'].every(w => J(`radiofxKind('${w}')`) === 'fighter') && J(`radiofxKind('arjun')`) === 'ship' && JSON.stringify(J(`radiofxCues('nobody')`)) === JSON.stringify(J(`radiofxCues('hale')`)));
check('the voice stays understandable at every strength: the low-pass never goes under 3200 Hz, the high-pass never over 300 Hz, the hiss is under 0.05 of the voice', [0.1, 0.6, 1].every(s => ['hale', 'arjun'].every(w => { const p = J(`radiofxPlan('${w}', ${s})`); return p.band[0] <= 300 && p.band[1] >= 3200 && p.hiss < 0.05; })));

// ---- B. the curve and the static ----
const curve = J('radiofxCurve(7.2, 1025)'), flat = J('radiofxCurve(0, 5)');
check('the crunch curve is smooth and bounded: -1 to 1, odd-symmetric, rising, 0 at the middle', curve.length === 1025 && Math.abs(curve[0] + 1) < 1e-9 && Math.abs(curve[1024] - 1) < 1e-9 && Math.abs(curve[512]) < 1e-9 && curve.every((v, i) => i === 0 || v >= curve[i - 1]) && curve.every((v, i) => Math.abs(v + curve[1024 - i]) < 1e-9));
check('with no crunch the curve is a straight line (a quiet voice is not changed)', flat.every((v, i) => Math.abs(v - (i / 4 * 2 - 1)) < 1e-9));
// ---- C. the chain ----
g.run(`
  window.__mk = () => { const log = []; let id = 0; const param = () => ({ value: 0, calls: [], setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['lin', v, t]); }, exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }, cancelScheduledValues() { this.cancelled = true; } });
    const node = (type, extra) => Object.assign({ id: ++id, kind: type, to: [], connect(d) { this.to.push(d.id); return d; }, start(t) { this.started = t; }, stop(t) { this.stopped = t === undefined ? 0 : t; } }, extra);
    const reg = x => { log.push(x); return x; };
    const ac = { currentTime: 10, sampleRate: 100, nodes: log, destination: node('dest'),
      createBufferSource: () => reg(node('src', { loop: false, buffer: null })), createGain: () => reg(node('gain', { gain: param() })), createOscillator: () => reg(node('osc', { type: '', frequency: Object.assign(param(), { value: 0 }) })),
      createBiquadFilter: () => reg(node('biquad', { frequency: { value: 0 }, Q: { value: 0 }, type: '' })), createWaveShaper: () => reg(node('shaper', { curve: null })),
      createDynamicsCompressor: () => reg(node('comp', { threshold: { value: 0 }, ratio: { value: 0 } })),
      createBuffer: (c, len, sr) => ({ length: len, getChannelData: () => new Float32Array(len), duration: len / sr }) };
    return ac; };
`);
const run1 = who => J(`(() => { const ac = __mk(), dest = ac.destination, buf = { duration: 2 }; const fx = radiofxPlay(ac, dest, buf, '${who}', 0.6); const byId = {}; ac.nodes.forEach(x => byId[x.id] = x); const voice = ac.nodes.find(x => x.kind === 'src' && x.buffer === buf);
  const path = []; let cur = voice, last = null; while (cur && cur.to.length) { last = cur; cur = byId[cur.to[0]]; if (!cur) break; path.push(cur.kind); }
  const comp = ac.nodes.find(x => x.kind === 'comp'), bq = ac.nodes.filter(x => x.kind === 'biquad');
  return { path, toDest: last.to[0] === dest.id, voiceStart: voice.started, dur: fx.dur, lead: fx.plan.lead, sameSrc: fx.src === voice, shaper: ac.nodes.filter(x => x.kind === 'shaper').length, curveLen: ac.nodes.find(x => x.kind === 'shaper').curve.length, comp: [comp.threshold.value, comp.ratio.value],
    hp: bq.filter(x => x.type === 'highpass' && x.frequency.value === 204).length, lp: bq.filter(x => x.type === 'lowpass').map(x => x.frequency.value), loops: ac.nodes.filter(x => x.loop).length,
    oscs: ac.nodes.filter(x => x.kind === 'osc').map(x => ({ f: x.frequency.value, t: Math.round((x.started - 10) * 1000) / 1000, type: x.type })), snap: bq.filter(x => x.type === 'highpass' && x.frequency.value === 900).length }; })()`);
const ch = run1('hale');
check('the voice goes high-pass, low-pass, the crunch, the compressor, a gain, the master gain, then the output; -24 dB at 6 to 1', ch.path.join() === 'biquad,biquad,shaper,comp,gain,gain' && ch.toDest && ch.hp === 1 && ch.lp.join() === '4720' && ch.shaper === 1 && ch.curveLen === 1024 && ch.comp.join() === '-24,6' && ch.sameSrc);
check('the voice starts at the end of its opening (the lead), the whole line is its length plus the lead, and one hiss loop runs under it', Math.abs(ch.voiceStart - (10 + ch.lead)) < 1e-9 && Math.abs(ch.dur - (2 + ch.lead)) < 1e-9 && ch.loops === 1);
check('Hale\'s four dits are four 900 Hz sine tones 120 ms apart after the 130 ms snap, and the close has four at 700 Hz after the voice', ch.oscs.filter(o => o.f === 900).map(o => o.t).join() === [0.13, 0.25, 0.37, 0.49].join() && ch.oscs.filter(o => o.f === 700).length === 4 && ch.oscs.filter(o => o.f === 700)[0].t > 2 + ch.lead && ch.snap === 1);
const pr = run1('pim'), ar = run1('arjun'), nr = run1('noor');
check('Pim\'s P is dit dah dah dit at 1100 Hz (60, 180, 180, 60 ms tones) and closes at 900 Hz; Noor\'s open is two 1400 Hz square clicks and a 1500 Hz tone, Arjun\'s two 2400 Hz blips and one 1600 Hz', pr.oscs.filter(o => o.f === 1100).length === 4 && pr.oscs.filter(o => o.f === 900).length === 4 && nr.oscs.filter(o => o.f === 1400 && o.type === 'square').length === 3 && nr.oscs.filter(o => o.f === 1500).length === 1 && nr.oscs.filter(o => o.f === 1000).length === 1 && ar.oscs.filter(o => o.f === 2400).length === 2 && ar.oscs.filter(o => o.f === 1600).length === 1);
check('Arjun\'s low-pass is wider than a fighter\'s', ar.lp[0] > ch.lp[0]);
const off = J(`(() => { const ac = __mk(), buf = { duration: 2 }, fx = radiofxPlay(ac, ac.destination, buf, 'hale', 0); const v = ac.nodes.find(x => x.kind === 'src'); return { n: ac.nodes.length, direct: v.to.join() === String(ac.destination.id), start: v.started, dur: fx.dur }; })()`);
check('strength 0: the voice goes straight to the output at once, nothing else is built', off.n === 1 && off.direct && off.start === 10 && off.dur === 2);
const stop = J(`(() => { const ac = __mk(), fx = radiofxPlay(ac, ac.destination, { duration: 2 }, 'noor', 0.6); fx.stop(); const so = ac.nodes.filter(x => x.kind === 'src' || x.kind === 'osc'); return { stopped: so.filter(x => x.stopped !== undefined).length, all: so.length, gains: ac.nodes.filter(x => x.kind === 'gain' && x.gain.cancelled).length, g: ac.nodes.filter(x => x.kind === 'gain').length }; })()`);
check('stop() stops the voice, the hiss, the snap, the cues and silences every gain (the close never plays after a stopped line)', stop.stopped === stop.all && stop.gains === stop.g && stop.g > 5);
const nz = J(`(() => { const ac = __mk(); const a = radiofxNoise(ac), b = radiofxNoise(ac); return { same: a === b, len: a.length }; })()`);
check('the static is one buffer a second long, the same every time (no random numbers), made once per context', nz.same && nz.len === 100);

// ---- D. when it applies ----
g.run(`CAMP.flags.radiofx = true; CAMP.radio.strength = 0.6; chatxSet(true);`);
check('under ?chatter=1 with the switch on and a strength it applies', J('radiofxOn()') === true);
check('?chatter=1 off: it never applies', (g.run('chatxSet(false)'), J('radiofxOn()') === false)); g.run('chatxSet(true)');
check('the N panel\'s switch off: it never applies', (g.run('CAMP.flags.radiofx = false'), J('radiofxOn()') === false)); g.run('CAMP.flags.radiofx = true');
check('strength 0: it does not apply', (g.run('CAMP.radio.strength = 0'), J('radiofxOn()') === false)); g.run('CAMP.radio.strength = 0.6');
check('the characters\' lines ask for it and the ship\'s own do not (meta.radio is the speaker, only from campxchatvoice)', /meta\.radio/.test(src('src/voice.js')) && /radio: who/.test(src('src/campxchatvoice.js')) && !/radio:/.test(src('src/shipcomputer.js').replace(/\/\/.*$/gm, '')) && !/radio:/.test(src('src/campchatter.js').replace(/\/\/.*$/gm, '')));
const wired = src('src/voice.js'); const vp = wired.slice(wired.indexOf('function voicePlay'), wired.indexOf('function voiceFailed'));
check('voicePlay sends a radio line through radiofxPlay and every other line straight to the master as before', /line\.meta\.radio && typeof radiofxOn === 'function' && radiofxOn\(\)/.test(vp) && /radiofxPlay\(AC, AUD\.master \|\| AC\.destination, buf, line\.meta\.radio, CAMP\.radio\.strength\)/.test(vp) && /src\.connect\(AUD\.master \|\| AC\.destination\)/.test(vp));
check('a stopped line silences the radio too: the source the game holds stops the voice, the hiss and the close', /VOICE\.src = \{ stop: \(\) => fx\.stop\(\)/.test(vp));

// ---- E. the N panel ----
const rows = J('CAMP_TUNE.rows.filter(r => /^radio/.test(r.id))');
check('two rows on the N panel (systems): the switch Radio sound on the characters\' voices and the slider Radio sound strength, 0 to 1', rows.length === 2 && rows[0].id === 'radiofx' && rows[0].kind === 'flag' && rows[0].group === 'systems' && rows[1].id === 'radiostrength' && rows[1].min === 0 && rows[1].max === 1 && rows[1].step === 0.05 && rows[1].when === 'now');
check('their words are in the content table and the defaults are on and 0.6', J(`UI_TEXT['camp.ui.tune.row.radiofx']`) === 'Radio sound on the characters\' voices' && J(`UI_TEXT['camp.ui.tune.row.radiostrength']`) === 'Radio sound strength' && J('CAMP.flags.radiofx') === true && J('CAMP.radio.strength') === 0.6);
check('the slider moves the strength and a reset puts it back', (g.run(`campTuneSet('radiostrength', 0.8)`), J('CAMP.radio.strength') === 0.8) && (g.run(`campTuneReset('radiostrength')`), J('CAMP.radio.strength') === 0.6));

// ---- F. the code ----
const code = src('src/radiofx.js').replace(/\/\/.*$/gm, '');
check('no random numbers in the effect (the static is a fixed generator) and nothing of Phaser', !/Math\.random/.test(code) && !/Phaser|this\.scene/.test(code));
check('the page loads the script after the characters\' voice module', src('index.html').indexOf('src/radiofx.js') > src('index.html').indexOf('src/campxchatvoice.js'));
console.log(failed ? `RADIO FX FAIL (${failed} of ${n})` : `RADIO FX PASS (${n} checks)`); process.exit(failed ? 1 : 0);
