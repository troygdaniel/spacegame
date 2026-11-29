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

// ---- A. the plan ----
const f5 = J(`radiofxPlan('hale', 0.5)`), f1 = J(`radiofxPlan('hale', 1)`), f2 = J(`radiofxPlan('hale', 0.2)`), a5 = J(`radiofxPlan('arjun', 0.5)`);
check('strength 0 is no effect at all (off), and so is a bad number', J(`radiofxPlan('hale', 0)`).off === true && J(`radiofxPlan('hale', 'x')`).off === true && J(`radiofxPlan('hale', -1)`).off === true);
check('at the tuned strength (0.5) a fighter has the card\'s band of 300 to 3400 Hz, a click and about 120 ms of static before and a short burst after', f5.band[0] === 300 && f5.band[1] === 3400 && f5.openMs === 120 && f5.closeMs <= 100 && f5.lead >= 0.1 && f5.lead <= 0.2 && f5.off === false);
check('more strength is more of the effect (hiss, bursts, saturation) and a narrower band, less is wider and quieter; none of it past its caps', f1.hiss > f5.hiss && f5.hiss > f2.hiss && f1.drive > f5.drive && f5.drive > f2.drive && f1.burst >= f5.burst && f2.band[0] < f5.band[0] && f2.band[1] > f5.band[1] && f1.burst <= 0.3 && f1.click <= 0.3 && f1.drive <= 1);
check('the cruiser\'s voice (Arjun) is cleaner than the fighters\': a wider band, less hiss, less saturation, softer bursts', a5.band[0] < f5.band[0] && a5.band[1] > f5.band[1] && a5.hiss < f5.hiss && a5.drive < f5.drive && a5.burst < f5.burst);
check('Hale, Noor and Pim are the same kind (fighters), Arjun the other', ['hale', 'noor', 'pim'].every(w => J(`radiofxKind('${w}')`) === 'fighter') && J(`radiofxKind('arjun')`) === 'ship');
check('the voice stays understandable: the band holds 300 to 3400 Hz (the speech) at every strength, the hiss is a few hundredths of the voice at most, and the open is under a quarter of a second', [0.1, 0.5, 1].every(s => { const p = J(`radiofxPlan('hale', ${s})`); return p.band[0] <= 300 && p.band[1] >= 3400 && p.hiss < 0.05 && p.lead < 0.25; }));

// ---- B. the curve and the static ----
const curve = J('radiofxCurve(0.7, 257)'), flat = J('radiofxCurve(0, 5)');
check('the saturation curve is smooth and bounded: -1 to 1, odd-symmetric, rising, 0 at the middle', curve.length === 257 && Math.abs(curve[0] + 1) < 1e-9 && Math.abs(curve[256] - 1) < 1e-9 && Math.abs(curve[128]) < 1e-9 && curve.every((v, i) => i === 0 || v >= curve[i - 1]) && curve.every((v, i) => Math.abs(v + curve[256 - i]) < 1e-9));
check('with no drive the curve is nearly straight (a quiet voice is not changed)', flat.every((v, i) => Math.abs(v - (i / 4 * 2 - 1)) < 0.2));
// ---- C. the chain ----
g.run(`
  window.__mk = () => { const log = []; let id = 0; const node = (type, extra) => Object.assign({ id: ++id, kind: type, to: [], connect(d) { this.to.push(d.id); return d; }, start(t) { this.started = t; }, stop(t) { this.stopped = t === undefined ? 0 : t; } }, extra);
    const param = () => ({ value: 0, calls: [], setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['lin', v, t]); }, exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }, cancelScheduledValues() { this.cancelled = true; } });
    const ac = { currentTime: 10, sampleRate: 100, nodes: log, destination: node('dest'),
      createBufferSource: () => { const s = node('src', { loop: false, buffer: null }); log.push(s); return s; }, createGain: () => { const x = node('gain', { gain: param() }); log.push(x); return x; },
      createBiquadFilter: () => { const x = node('biquad', { frequency: { value: 0 }, Q: { value: 0 }, type: '' }); log.push(x); return x; }, createWaveShaper: () => { const x = node('shaper', { curve: null }); log.push(x); return x; },
      createBuffer: (c, len, sr) => ({ length: len, getChannelData: () => new Float32Array(len), duration: len / sr }) };
    return ac; };
`);
const chain = J(`(() => { const ac = __mk(), dest = ac.destination, buf = { duration: 2 }; const fx = radiofxPlay(ac, dest, buf, 'hale', 0.5); const byId = {}; ac.nodes.forEach(x => byId[x.id] = x); const voice = ac.nodes.find(x => x.kind === 'src' && x.buffer === buf);
  const path = []; let cur = voice; let last = null; while (cur && cur.to.length) { last = cur; cur = byId[cur.to[0]]; if (!cur) break; path.push(cur.kind); }
  const bq = ac.nodes.filter(x => x.kind === 'biquad').map(x => x.kind + x.frequency.value);
  return { path, toDest: last.to[0] === dest.id, voiceStart: voice.started, dur: fx.dur, plan: !!fx.plan, sameSrc: fx.src === voice, srcs: ac.nodes.filter(x => x.kind === 'src').length, hp: ac.nodes.filter(x => x.kind === 'biquad' && x.frequency.value === 300).length, lp: ac.nodes.filter(x => x.kind === 'biquad' && x.frequency.value === 3400).length, shaper: ac.nodes.filter(x => x.kind === 'shaper').length, curveLen: ac.nodes.find(x => x.kind === 'shaper').curve.length, loops: ac.nodes.filter(x => x.loop).length, noiseStarts: ac.nodes.filter(x => x.kind === 'src' && x.buffer !== buf).map(x => x.started) }; })()`);
check('the voice goes high-pass 300, low-pass 3400, then the saturation, then a gain, then the output', chain.path.join() === 'biquad,biquad,shaper,gain' && chain.toDest && chain.hp === 1 && chain.lp === 1 && chain.shaper === 1 && chain.curveLen === 257 && chain.sameSrc);
check('the voice starts after the open (the lead), the whole line is its length plus the lead, and the static is one second kept and shared', Math.abs(chain.voiceStart - (10 + J('RADIOFX.lead'))) < 1e-9 && Math.abs(chain.dur - (2 + J('RADIOFX.lead'))) < 1e-9);
check('the open: static and a click start at once, a hiss loop runs under the voice, then the close: static and a click after the voice ends', chain.noiseStarts.filter(t => t === 10).length === 2 && chain.loops === 1 && chain.noiseStarts.filter(t => t > 10 + 2 + J('RADIOFX.lead')).length === 2 && chain.srcs === 1 + chain.noiseStarts.length);
const off = J(`(() => { const ac = __mk(), buf = { duration: 2 }, fx = radiofxPlay(ac, ac.destination, buf, 'hale', 0); const v = ac.nodes.find(x => x.kind === 'src'); return { n: ac.nodes.length, direct: v.to.join() === String(ac.destination.id), start: v.started, dur: fx.dur }; })()`);
check('strength 0: the voice goes straight to the output at once, nothing else is built', off.n === 1 && off.direct && off.start === 10 && off.dur === 2);
const stop = J(`(() => { const ac = __mk(), fx = radiofxPlay(ac, ac.destination, { duration: 2 }, 'noor', 0.5); fx.stop(); const srcs = ac.nodes.filter(x => x.kind === 'src'); return { stopped: srcs.filter(x => x.stopped !== undefined).length, gains: ac.nodes.filter(x => x.kind === 'gain' && x.gain.cancelled).length, all: ac.nodes.filter(x => x.kind === 'gain').length }; })()`);
check('stop() stops the voice and the hiss and silences every gain (the close never plays after a stopped line)', stop.stopped >= 2 && stop.gains === stop.all && stop.all > 3);
const nz = J(`(() => { const ac = __mk(); const a = radiofxNoise(ac), b = radiofxNoise(ac); const d = new Float32Array(100); return { same: a === b, len: a.length }; })()`);
check('the static is one buffer a second long, the same every time (no random numbers), made once per context', nz.same && nz.len === 100);

// ---- D. when it applies ----
g.run(`CAMP.flags.radiofx = true; CAMP.radio.strength = 0.5; chatxSet(true);`);
check('under ?chatter=1 with the switch on and a strength it applies', J('radiofxOn()') === true);
check('?chatter=1 off: it never applies', (g.run('chatxSet(false)'), J('radiofxOn()') === false)); g.run('chatxSet(true)');
check('the N panel\'s switch off: it never applies', (g.run('CAMP.flags.radiofx = false'), J('radiofxOn()') === false)); g.run('CAMP.flags.radiofx = true');
check('strength 0: it does not apply', (g.run('CAMP.radio.strength = 0'), J('radiofxOn()') === false)); g.run('CAMP.radio.strength = 0.5');
check('the characters\' lines ask for it and the ship\'s own do not (meta.radio is the speaker, only from campxchatvoice)', /meta\.radio/.test(src('src/voice.js')) && /radio: who/.test(src('src/campxchatvoice.js')) && !/radio:/.test(src('src/shipcomputer.js').replace(/\/\/.*$/gm, '')) && !/radio:/.test(src('src/campchatter.js').replace(/\/\/.*$/gm, '')));
const wired = src('src/voice.js'); const vp = wired.slice(wired.indexOf('function voicePlay'), wired.indexOf('function voiceFailed'));
check('voicePlay sends a radio line through radiofxPlay and every other line straight to the master as before', /line\.meta\.radio && typeof radiofxOn === 'function' && radiofxOn\(\)/.test(vp) && /radiofxPlay\(AC, AUD\.master \|\| AC\.destination, buf, line\.meta\.radio, CAMP\.radio\.strength\)/.test(vp) && /src\.connect\(AUD\.master \|\| AC\.destination\)/.test(vp));
check('a stopped line silences the radio too: the source the game holds stops the voice, the hiss and the close', /VOICE\.src = \{ stop: \(\) => fx\.stop\(\)/.test(vp));

// ---- E. the N panel ----
const rows = J('CAMP_TUNE.rows.filter(r => /^radio/.test(r.id))');
check('two rows on the N panel (systems): the switch Radio sound on the characters\' voices and the slider Radio sound strength, 0 to 1', rows.length === 2 && rows[0].id === 'radiofx' && rows[0].kind === 'flag' && rows[0].group === 'systems' && rows[1].id === 'radiostrength' && rows[1].min === 0 && rows[1].max === 1 && rows[1].step === 0.05 && rows[1].when === 'now');
check('their words are in the content table and the defaults are on and 0.5', J(`UI_TEXT['camp.ui.tune.row.radiofx']`) === 'Radio sound on the characters\' voices' && J(`UI_TEXT['camp.ui.tune.row.radiostrength']`) === 'Radio sound strength' && J('CAMP.flags.radiofx') === true && J('CAMP.radio.strength') === 0.5);
check('the slider moves the strength and a reset puts it back', (g.run(`campTuneSet('radiostrength', 0.8)`), J('CAMP.radio.strength') === 0.8) && (g.run(`campTuneReset('radiostrength')`), J('CAMP.radio.strength') === 0.5));

// ---- F. the code ----
const code = src('src/radiofx.js').replace(/\/\/.*$/gm, '');
check('no random numbers in the effect (the static is a fixed generator) and nothing of Phaser', !/Math\.random/.test(code) && !/Phaser|this\.scene/.test(code));
check('the page loads the script after the characters\' voice module', src('index.html').indexOf('src/radiofx.js') > src('index.html').indexOf('src/campxchatvoice.js'));
console.log(failed ? `RADIO FX FAIL (${failed} of ${n})` : `RADIO FX PASS (${n} checks)`); process.exit(failed ? 1 : 0);
