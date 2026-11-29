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

// ---- A. the plan (the numbers of the preview Troy listened to) ----
const f6 = J(`radiofxPlan('hale', 0.6)`), f1 = J(`radiofxPlan('hale', 1)`), f2 = J(`radiofxPlan('hale', 0.2)`), a6 = J(`radiofxPlan('arjun', 0.6)`);
check('strength 0 is no effect at all (off), and so is a bad number', J(`radiofxPlan('hale', 0)`).off === true && J(`radiofxPlan('hale', 'x')`).off === true && J(`radiofxPlan('hale', -1)`).off === true);
check('a fighter at k: high-pass 180 + 220 k, low-pass 6000 - 2800 k, crunch 14 k, hiss 0.05 k (at 0.6: 312 Hz, 4320 Hz, 8.4, 0.03)', f6.band[0] === 312 && f6.band[1] === 4320 && Math.abs(f6.crunch - 8.4) < 1e-9 && Math.abs(f6.hiss - 0.03) < 1e-9 && f6.off === false);
check('the cruiser (Arjun) at k: low-pass 6000 - 1800 k, crunch 5 k, hiss 0.025 k: a wider band, less crunch, half the hiss', a6.band[0] === 312 && a6.band[1] === 4920 && Math.abs(a6.crunch - 3) < 1e-9 && Math.abs(a6.hiss - 0.015) < 1e-9);
check('the open: a 1600 Hz click (0.12 k) and 130 ms of static (0.35 k), the voice 0.16 s after; the close: 160 ms of static (0.30 k) just after the voice and a 1200 Hz click (0.10 k) 0.17 s after it', f6.lead === 0.16 && f6.open.click === 1600 && Math.abs(f6.open.clickGain - 0.072) < 1e-9 && f6.open.burst === 0.13 && Math.abs(f6.open.burstGain - 0.21) < 1e-9 && f6.close.burst === 0.16 && Math.abs(f6.close.burstGain - 0.18) < 1e-9 && f6.close.click === 1200 && Math.abs(f6.close.clickGain - 0.06) < 1e-9 && f6.close.gap === 0.02 && f6.close.clickAt === 0.17);
check('more strength is more of the effect (hiss, crunch, bursts) and a narrower band, less is wider and quieter', f1.hiss > f6.hiss && f6.hiss > f2.hiss && f1.crunch > f6.crunch && f6.crunch > f2.crunch && f1.open.burstGain > f6.open.burstGain && f6.open.burstGain > f2.open.burstGain && f2.band[0] < f6.band[0] && f2.band[1] > f6.band[1]);
check('Hale, Noor and Pim are the same kind (fighters), Arjun the other', ['hale', 'noor', 'pim'].every(w => J(`radiofxKind('${w}')`) === 'fighter') && J(`radiofxKind('arjun')`) === 'ship');
check('the voice stays understandable at every strength: the band holds at least 400 to 3200 Hz (the speech), the hiss is under 0.06 of the voice, the open is under a fifth of a second', [0.1, 0.6, 1].every(s => ['hale', 'arjun'].every(w => { const p = J(`radiofxPlan('${w}', ${s})`); return p.band[0] <= 400 && p.band[1] >= 3200 && p.hiss < 0.06 && p.lead < 0.2; })));

// ---- B. the curve and the static ----
const curve = J('radiofxCurve(8.4, 1025)'), flat = J('radiofxCurve(0, 5)');
check('the crunch curve is smooth and bounded: -1 to 1, odd-symmetric, rising, 0 at the middle', curve.length === 1025 && Math.abs(curve[0] + 1) < 1e-9 && Math.abs(curve[1024] - 1) < 1e-9 && Math.abs(curve[512]) < 1e-9 && curve.every((v, i) => i === 0 || v >= curve[i - 1]) && curve.every((v, i) => Math.abs(v + curve[1024 - i]) < 1e-9));
check('with no crunch the curve is a straight line (a quiet voice is not changed)', flat.every((v, i) => Math.abs(v - (i / 4 * 2 - 1)) < 1e-9));
// ---- C. the chain ----
g.run(`
  window.__mk = () => { const log = []; let id = 0; const node = (type, extra) => Object.assign({ id: ++id, kind: type, to: [], connect(d) { this.to.push(d.id); return d; }, start(t) { this.started = t; }, stop(t) { this.stopped = t === undefined ? 0 : t; } }, extra);
    const param = () => ({ value: 0, calls: [], setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['lin', v, t]); }, exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }, cancelScheduledValues() { this.cancelled = true; } });
    const reg = (x) => { log.push(x); return x; };
    const ac = { currentTime: 10, sampleRate: 100, nodes: log, destination: node('dest'),
      createBufferSource: () => reg(node('src', { loop: false, buffer: null })), createGain: () => reg(node('gain', { gain: param() })), createOscillator: () => reg(node('osc', { type: '', frequency: { value: 0 } })),
      createBiquadFilter: () => reg(node('biquad', { frequency: { value: 0 }, Q: { value: 0 }, type: '' })), createWaveShaper: () => reg(node('shaper', { curve: null })),
      createDynamicsCompressor: () => reg(node('comp', { threshold: { value: 0 }, ratio: { value: 0 } })),
      createBuffer: (c, len, sr) => ({ length: len, getChannelData: () => new Float32Array(len), duration: len / sr }) };
    return ac; };
`);
const chain = J(`(() => { const ac = __mk(), dest = ac.destination, buf = { duration: 2 }; const fx = radiofxPlay(ac, dest, buf, 'hale', 0.6); const byId = {}; ac.nodes.forEach(x => byId[x.id] = x); const voice = ac.nodes.find(x => x.kind === 'src' && x.buffer === buf);
  const path = []; let cur = voice, last = null; while (cur && cur.to.length) { last = cur; cur = byId[cur.to[0]]; if (!cur) break; path.push(cur.kind); }
  const comp = ac.nodes.find(x => x.kind === 'comp'), bq = ac.nodes.filter(x => x.kind === 'biquad');
  return { path, toDest: last.to[0] === dest.id, voiceStart: voice.started, dur: fx.dur, sameSrc: fx.src === voice, srcs: ac.nodes.filter(x => x.kind === 'src').length, hp: bq.filter(x => x.type === 'highpass' && x.frequency.value === 312).length, lp: bq.filter(x => x.type === 'lowpass' && x.frequency.value === 4320).length, shaper: ac.nodes.filter(x => x.kind === 'shaper').length, curveLen: ac.nodes.find(x => x.kind === 'shaper').curve.length, comp: [comp.threshold.value, comp.ratio.value], loops: ac.nodes.filter(x => x.loop).length, noiseStarts: ac.nodes.filter(x => x.kind === 'src' && x.buffer !== buf).map(x => x.started), oscs: ac.nodes.filter(x => x.kind === 'osc').map(x => ({ f: x.frequency.value, t: x.started, type: x.type })) }; })()`);
check('the voice goes high-pass, low-pass, the crunch, the compressor, a gain, the master gain, then the output', chain.path.join() === 'biquad,biquad,shaper,comp,gain,gain' && chain.toDest && chain.hp === 1 && chain.lp === 1 && chain.shaper === 1 && chain.curveLen === 1024 && chain.sameSrc);
check('the compressor is -24 dB at 6 to 1', chain.comp.join() === '-24,6');
check('the voice starts 0.16 s after the open, the whole line is its length plus that', Math.abs(chain.voiceStart - 10.16) < 1e-9 && Math.abs(chain.dur - 2.16) < 1e-9);
check('the open: a 1600 Hz square click and the static start at once; the hiss loop runs under the voice; the close: static and a 1200 Hz click after the voice ends', chain.oscs.length === 2 && chain.oscs[0].f === 1600 && chain.oscs[0].t === 10 && chain.oscs[0].type === 'square' && chain.oscs[1].f === 1200 && Math.abs(chain.oscs[1].t - (12.16 + 0.17)) < 1e-9 && chain.noiseStarts.filter(t => t === 10).length === 1 && chain.loops === 1 && chain.noiseStarts.filter(t => t >= 12.16).length === 1 && chain.srcs === 1 + chain.noiseStarts.length);
const off = J(`(() => { const ac = __mk(), buf = { duration: 2 }, fx = radiofxPlay(ac, ac.destination, buf, 'hale', 0); const v = ac.nodes.find(x => x.kind === 'src'); return { n: ac.nodes.length, direct: v.to.join() === String(ac.destination.id), start: v.started, dur: fx.dur }; })()`);
check('strength 0: the voice goes straight to the output at once, nothing else is built', off.n === 1 && off.direct && off.start === 10 && off.dur === 2);
const stop = J(`(() => { const ac = __mk(), fx = radiofxPlay(ac, ac.destination, { duration: 2 }, 'noor', 0.6); fx.stop(); const stopped = ac.nodes.filter(x => (x.kind === 'src' || x.kind === 'osc') && x.stopped !== undefined).length; return { stopped, all: ac.nodes.filter(x => x.kind === 'src' || x.kind === 'osc').length, gains: ac.nodes.filter(x => x.kind === 'gain' && x.gain.cancelled).length, g: ac.nodes.filter(x => x.kind === 'gain').length }; })()`);
check('stop() stops the voice, the hiss, the clicks and the static and silences every gain (the close never plays after a stopped line)', stop.stopped === stop.all && stop.gains === stop.g && stop.g > 3);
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
