// smoke: the fight radio, heard (src/campfightvoice.js): every quick call is a line of the voice pack in its own pilot's voice; a recorded call starts with its words, through a light radio; no recording is silence (nothing fetched, no other voice); never two at once; every other voice wins; the mute, the settings, the pause and the switches; the fight is the same with it on and off
// Card run-fight-voices (Troy, 16 Dec 2026: "i hear engines yes.. just not the chatter"). Plain Node: no Chrome, no network, no key, no recorder. The sounds are numbers made here, kept in memory.
// Run: node tests/campfightvoice.mjs   (exit code 1 on a failed check; about 15 s)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame({}), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`)), src = f => readFileSync(ROOT + '/' + f, 'utf8'), code = f => src(f).split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
const at = (search, e) => J(`(() => { const was = location; try { location = { search: ${JSON.stringify(search)} }; return ${e}; } finally { location = was; } })()`);
const beat = () => new Promise(r => setTimeout(r, 8));

console.log('A. the switch');
g.run('chatxSet(true); campFrSet(true);');
check('OFF in the table', J('[CAMP.flags.fightvoice, campFrVoiceOn()]').join() === 'false,false');
check('?fightvoice=1 turns it on, ?fightvoice=0 off when the table says on', at('?fightvoice=1', 'campFrVoiceOn()') === true && at('?fightvoice=0', '(() => { CAMP.flags.fightvoice = true; const r = campFrVoiceOn(); CAMP.flags.fightvoice = false; return r; })()') === false);
check('ON where Troy plays (campLanePage), and the N panel has the row with a word', /if \(typeof campLanePage === 'function' && campLanePage\(\)\) CAMP\.flags\.fightvoice = true;/.test(src('src/campfightvoice.js')) && J("CAMP_TUNE.rows.some(r => r.id === 'fightvoice' && r.kind === 'flag' && r.flag === 'fightvoice' && r.when === 'now')") && J("uiText('camp.ui.tune.row.fightvoice')") === 'Hear the quick radio calls');
check('with the calls themselves off there is nothing to hear', J('(() => { campFrVoiceSet(true); campFrSet(false); const r = campFrVoiceOn(); campFrSet(true); campFrVoiceSet(null); return r; })()') === false);
const html = src('index.html');
check('the page loads it after the calls, the pilots\' voices and the voice pack', ['src/campfightradio.js', 'src/campxchatvoice.js', 'src/voicepack.js'].every(f => html.indexOf(f) > 0 && html.indexOf(f) < html.indexOf('src/campfightvoice.js')));
check('it calls no voice service and no live voice, and draws no random number', !/voiceSay|voiceRun|https?:|speechSynthesis|Math\.random|\.rng\b|VOICE\.key/.test(code('src/campfightvoice.js')));

console.log('B. the lines for the recorder');
const lines = J('campFrVoiceLines()'), cast = J('CHATXV.cast'), keys = J("Object.keys(UI_TEXT).filter(k => k.startsWith('camp.fr.'))"), cat = J("voicePackCatalogue()"), mine = cat.lines.filter(l => l.source === 'campaign.fightradio');
check('every call of the fight radio is a line, 275 of them', lines.length === keys.length && keys.length === 275, lines.length + ' ' + keys.length); // (247 until 19 Dec 2026: the 28 answers to an order, content/text/ordack.md, are calls of this radio too)
check('each in the voice of the pilot its key names, with the voice id and the model he has in the exchanges', lines.every(l => { const c = cast[l.key.split('.')[2]]; return c && l.voice === c.voice && l.eleven.id === c.id && l.eleven.model === c.model; }));
check('only Pim (the voice that takes tags) has a direction, one short tag before exactly the shown words; nobody else has one', lines.every(l => l.key.split('.')[2] === 'pim' ? /^\[[a-z]+\] /.test(l.eleven.say) && l.eleven.say.replace(/^\[[a-z]+\] /, '') === l.text : l.eleven.say === ''));
check('the directions are ones his exchanges use', (() => { const used = src('content/text/campxchatsay.md'); return Object.values(J('CAMPFRV.say')).every(t => used.includes(t.trim())); })());
check('no words are changed and none has a blank to fill in', lines.every(l => l.text === J(`UI_TEXT[${JSON.stringify(l.key)}]`) && !/[{}]/.test(l.text)));
check('they are a group of their own in the catalogue, so a run with --only takes just these, and every call finds its line there', mine.length > 200 && lines.every(l => cat.lines.some(c => c.voice === l.voice && c.text === l.text)) && mine.every(l => l.key.startsWith('camp.fr.')) && /if \(o\.only\) cat\.lines = cat\.lines\.filter\(l => l\.source === o\.only\)/.test(src('tools/voicepack.mjs')));
check('the recorder would take each voice id and model', mine.every(l => /^[A-Za-z0-9]{12,40}$/.test(l.eleven.id) && /^eleven_[a-z0-9_]{1,20}$/.test(l.eleven.model)));
check('the family rule says where they are spoken, and no key of it is left unclassified', J("(() => { const f = voicePackFamily('camp.fr.noor.kill.1'); return !!f && !f.spoken && /campaign\\.fightradio/.test(f.why); })()") === true && !cat.unclassified.length);
{ const price = +/export const PRICE_EL = ([\d.]+);/.exec(src('tools/voicepack.mjs'))[1], had = JSON.parse(src('voicepack/index.json')).lines, todo = mine.filter(l => !had[l.id]), sent = todo.reduce((a, l) => a + (l.eleven.say || l.text).length, 0);
  console.log(`       ${mine.length} recordings for the ${keys.length} calls, ${todo.length} not yet made: ${sent} characters sent, about $${(sent / 1000 * price).toFixed(2)} at the tool's ${price} a thousand`); check('and all of it costs less than three dollars by the tool\'s own price', mine.reduce((a, l) => a + (l.eleven.say || l.text).length, 0) / 1000 * price < 3); }

console.log('C. heard');
g.run(`
  window.T = 1000; performance = { now: () => T }; window.gets = []; window.made = []; window.hang = null; window.missing = false;
  window.param = () => ({ value: 0, calls: [], setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['lin', v, t]); }, exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }, cancelScheduledValues() { this.calls.push(['cancel']); }, setTargetAtTime(v, t) { this.calls.push(['target', v, t]); } });
  window.node = (kind, o) => { const n = Object.assign({ kind, to: [], gone: false, connect(d) { this.to.push(d); }, disconnect() { this.gone = true; }, start(t, a, b) { this.on = [t, a, b]; }, stop(t) { this.off = t; } }, o); made.push(n); return n; };
  AC = { state: 'running', sampleRate: 8000, get currentTime() { return T / 1000; }, destination: {}, createGain: () => node('gain', { gain: param() }), createBiquadFilter: () => node('filter', { type: '', frequency: param(), Q: param() }), createDynamicsCompressor: () => node('comp', { threshold: param(), ratio: param(), attack: param(), release: param() }), createWaveShaper: () => node('shaper', { curve: null }), createBufferSource: () => node('src', { buffer: null, loop: false }),
    createBuffer: (c, n) => { const d = new Float32Array(n); return { duration: n / 8000, sampleRate: 8000, getChannelData: () => d }; }, decodeAudioData: async ab => clip(ab.byteLength / 1000) };
  window.clip = secs => { const n = Math.round(8000 * (secs + 0.3)), d = new Float32Array(n); for (let i = 1200; i < 1200 + 8000 * secs; i++) d[i] = 0.2 * Math.sin(i); return { duration: n / 8000, sampleRate: 8000, getChannelData: () => d }; }; // 0.15 s of silence, the words, 0.15 s of silence
  audioReady = () => true; AUD.master = node('master', { gain: param() }); fetch = url => { gets.push(String(url)); if (hang) return new Promise(r => { hang.push(() => r({ ok: true, arrayBuffer: async () => new ArrayBuffer(900) })); }); return Promise.resolve(missing ? { ok: false, status: 404 } : { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(900) }); };
  G.muted = false; G.volume = 0.8; VOICE.on = true; VOICE.key = ''; CAMP.enemyFly.on = 1; campLabEnsure(); CAMP.cockpit.fleetq = 1; CAMP.cockpit.fqShip = 1; CAMP.flags.cockpit = true; chatterSetMode('on'); campFrVoiceSet(true);
  window.pack = full => { const lines = {}; if (full) campFrVoiceLines().forEach(l => { lines[voicePackId(l.text, l.voice)] = { text: l.text, voice: l.voice, bytes: 900, source: 'campaign.fightradio' }; }); else lines[voicePackId('Launch clear.', VOICEPACK.ship)] = { text: 'Launch clear.', voice: VOICEPACK.ship, bytes: 9 }; voicePackSetIndex({ v: 1, lines }); };
  window.put = (u, x, y, rot, v = 150) => { u.x = x; u.y = y; u.rot = rot; u.vx = Math.cos(rot) * v; u.vy = Math.sin(rot) * v; u.ace = null; };
  window.stage = (full = true, fresh = true) => { pack(full); campFrVoiceStop('cut'); if (fresh) { CAMPFRV.file.clear(); CAMPFRV.clips.clear(); CAMPFRV.busy = 0; } CAMPFRV.R = null; CAMPFRV.count = { said: 0, faded: 0, late: 0 }; gets.length = 0; made.length = 0; VOICE.playing = false; G.muted = false; missing = false; hang = null;
    const C = campNew('lab', [], { seed: 5, pace: 'normal' }); C.lab = null; C.t = 20000; C.cockpit = null; window.C = C; window.U = {}; C.ships.filter(u => u.kind === 'fighter').forEach((u, i) => { u.cockpit = false; U[chatxRoleOf(u.squad)] = u; put(u, i * 2000, 3000, 0); }); window.FOE = campSpawn(C, 'raider', 9000, 9000); window.FOE2 = campSpawn(C, 'raider', 9000, 12000);
    const ev = {}; window.S = { mode: 'play', mp: null, camp: C, chx: chatxNew(), hudHides: () => false, ev, events: { on: (k, f) => (ev[k] = ev[k] || []).push(f), off: (k, f) => { ev[k] = (ev[k] || []).filter(x => x !== f); } } }; window.R = S.chx.fr; return null; };
  window.step = (ms, air = 0) => { for (let i = 0; i < ms / 20; i++) { T += 20; C.t += 20; if (S.mode === 'play') campFrTick(R, C, air); campFrVoiceFrame(S, T); } return R.n; };
  window.words = () => made.filter(n => n.kind === 'src' && !n.loop); window.kill = (u, f) => { f.hp = 0; campFrHear(R, C, { type: 'boom', team: 'alien', kind: f.kind, id: f.id, by: u.id }); };`);
const go = async (ms, air) => { for (let i = 0; i < ms; i += 20) { g.run(`step(20, ${air || 0})`); await new Promise(r => setImmediate(r)); } };
g.run('stage(); kill(U.noor, FOE);'); await go(600);
{ const r = J('({ n: R.n, key: R.log[0] && R.log[0].key, text: R.log[0] && R.log[0].text, said: words().length, id: CAMPFRV.now && CAMPFRV.now.id, on: words()[0] && words()[0].on, t: T })'), id = J(`voicePackId(${JSON.stringify(r.text)}, 'eleven-jessica')`);
  check('Noor\'s kill is called and heard: her own voice\'s recording of exactly the words on the screen', r.n === 1 && /^camp\.fr\.noor\.kill\./.test(r.key) && r.said === 1 && r.id === id, JSON.stringify(r));
  const gap = J('(() => { const c = CAMPFRV.now; return [c.at, words()[0].on[0] * 1000 - c.at]; })()'); check('even never loaded before, the voice is there within a tenth of a second of its words (the file was asked for at that moment)', gap[1] >= 0 && gap[1] < 100, gap.join());
  check('the silence before and after the words in the recording is cut away', r.on[1] > 0.12 && r.on[1] < 0.16 && Math.abs(r.on[2] - 0.97) < 0.03, r.on.join()); }
{ const P = J('campFrVoicePlan(0.6)'), full = J("radiofxPlan('noor', 0.6)"); check('a light radio: a narrow band, less grit and far less opening than an exchange has (under 0.05 s against ' + full.lead.toFixed(2) + ' s), softer than an exchange', P.band[0] > 150 && P.band[1] < 6000 && P.crunch < full.crunch && P.lead < 0.05 && J('CAMPFRV.level') < 1.1);
  check('it goes through the band, then the radio voices\' level, into the game\'s master (so the volume and the mute are its own)', J(`(() => { let n = words()[0], path = []; while (n && path.length < 12) { path.push(n.kind + (n.type ? ':' + n.type : '')); if (n === AUD.master) break; n = n.to[0]; } return path; })()`).join('>') === 'src>gain>filter:highpass>filter:lowpass>shaper>comp>gain>gain>master' && Math.abs(J(`made.find(n => n.kind === 'comp').to[0].gain.value`) - 0.8 * J("radiofxGain('voice')")) < 1e-9);
  check('with the N panel\'s Radio sound off it is the plain voice', J(`(() => { const k = CAMP.flags.radiofx; CAMP.flags.radiofx = false; made.length = 0; campFrVoiceSound({ buf: clip(1), from: 0, dur: 1, gain: 1 }); CAMP.flags.radiofx = k; return made.map(n => n.kind).sort(); })()`).join() === 'gain,gain,gain,src'); }
check('a quiet recording is brought up and a loud one down, within bounds', J('(() => { const mk = a => { const d = new Float32Array(8000).map((x, i) => a * Math.sin(i)); return campFrVoiceTrim({ duration: 1, sampleRate: 8000, getChannelData: () => d }).gain; }; return [mk(0.02), mk(0.106), mk(0.9)]; })()').map(x => x.toFixed(1)).join() === '2.4,1.0,0.6');
check('music and effects are left alone: the ship\'s voice is not taken (VOICE.playing stays off)', J('VOICE.playing') === false);

console.log('D. no recording');
g.run('stage(false); kill(U.noor, FOE);'); await go(3000);
check('no recording: the words are shown, and nothing is fetched, started, held up or logged as an error', J('[R.n, gets.length, words().length, !!R.talk, CAMPFRV.file.size]').join() === '1,0,0,false,0' && g.errors.length === 0, J('[R.n, gets, words().length, !!R.talk]').join());
check('and with a Deepgram key it is still silent (no live voice in its place)', (() => { g.run("stage(false); VOICE.key = 'x'; kill(U.pim, FOE); step(1500); VOICE.key = '';"); return J('[R.n, gets.length, words().length, VOICE.playing]').join() === '1,0,0,false'; })());
g.run('stage(); missing = true; kill(U.noor, FOE);'); await go(700); const id404 = J('voicePackId(R.log[0].text, "eleven-jessica")');
g.run('R.said = {}; R.calls = {};'); const again = J(`(() => { const n = gets.filter(u => u.includes('${id404}')).length; campFrVoiceSay(S, R, R.log[0].key, T); return [n, gets.filter(u => u.includes('${id404}')).length, !!CAMPFRV.now]; })()`);
check('a file that cannot be read is asked for once, then never again, and the radio is not held for it', again.join() === '1,1,false' && J('!!R.talk') === false, again.join());

console.log('E. one at a time');
g.run('stage(); put(U.pim, 0, 0, 0); put(FOE, -200, 0, 0);'); await go(400, 1); g.run('kill(U.hale, FOE);'); await go(700);
{ const a = J('[R.n, R.log.map(l => l.who + ":" + l.call), words().length, !!R.talk]'); await go(1500); const b = J('({ log: R.log.map(l => ({ who: l.who, call: l.call, t: l.t })), on: words().map(w => [w.on[0], w.on[0] + w.on[2]]) })');
  check('Hale calls the kill; Pim\'s thanks waits until he has been heard, then comes at once', a[0] === 1 && a[3] === true && b.log.length === 2 && b.log[1].who === 'pim' && b.log[1].call === 'thanks' && b.on.length === 2 && b.on[1][0] >= b.on[0][1] && b.on[1][0] - b.on[0][1] < 0.35, JSON.stringify([a, b])); }
g.run('stage(); kill(U.noor, FOE);'); await go(400); g.run("R.q.length = 0; campFrAdd(R, { who: 'hale', call: 'tail', ok: () => true });"); await go(3500);
check('a call that had to wait for the voice longer than its moment is dropped, not said late', J('R.log.length') === 1 && J('R.dropped') >= 1, J('R.log.map(l => l.call)').join());
check('a second say while one is heard is refused', J("(() => { stage(); const c = clip(1); campFrVoiceKeys().forEach(k => CAMPFRV.clips.set(campFrVoiceHit(k).id, campFrVoiceTrim(c))); const a = campFrVoiceSay(S, R, 'camp.fr.noor.kill.1', T), b = campFrVoiceSay(S, R, 'camp.fr.pim.kill.1', T); return [a, b, words().length]; })()").join() === 'true,false,1');

console.log('F. the others win');
const talk = async () => { g.run('stage(); kill(U.noor, FOE);'); await go(500); return J('!!(CAMPFRV.now && CAMPFRV.now.snd)'); };
const faded = () => J('(() => { const w = words()[0]; return w.off === undefined ? -1 : w.off - T / 1000; })()');
let up = await talk(); g.run('VOICE.playing = true; step(20);'); check('the ship\'s voice, or an exchange\'s, starts: the call is gone within a tenth of a second', up && faded() >= 0 && faded() < 0.1 && !J('!!CAMPFRV.now'), faded()); g.run('VOICE.playing = false');
up = await talk(); g.run('S.m1s = {}; step(20);'); check('a radio scene of the story starts: the same', up && faded() >= 0 && faded() < 0.1 && !J('!!CAMPFRV.now'));
up = await talk(); g.run("campFrHear(R, C, { type: 'say', key: 'camp.say.shieldlow' }); step(20);"); check('the computer says a line, voiced or not: the same', up && faded() >= 0 && faded() < 0.1 && !J('!!CAMPFRV.now'));
up = await talk(); g.run('step(20, 2);'); check('an exchange comes up, voiced or not: the same', up && faded() >= 0 && faded() < 0.1 && !J('!!CAMPFRV.now'));
check('none starts while one of them is heard, nor while the microphone is open', J("(() => { const r = []; stage(); VOICE.playing = true; r.push(campFrVoiceSay(S, R, 'camp.fr.noor.kill.1', T)); VOICE.playing = false; S.m1s = {}; r.push(campFrVoiceSay(S, R, 'camp.fr.noor.kill.1', T)); S.m1s = null; const st = LISTEN.s.state; LISTEN.s.state = 'listening'; r.push(campFrVoiceSay(S, R, 'camp.fr.noor.kill.1', T)); LISTEN.s.state = st; return r.concat(words().length); })()").join() === 'false,false,false,0');
g.run('stage(); hang = []; kill(U.noor, FOE);'); await go(400); g.run('VOICE.playing = true; step(20); VOICE.playing = false; hang.splice(0).forEach(f => f());'); await beat(); await go(100); check('one that was still on its way when another voice started is not heard after it', J('words().length') === 0);
g.run('stage(); hang = []; kill(U.noor, FOE);'); await go(700); check('a file that does not come within a quarter of a second: the call stays text and the radio goes on', J('[R.n, words().length, !!R.talk]').join() === '1,0,false'); g.run('hang.splice(0).forEach(f => f()); hang = null;'); await beat(); await go(100); check('and it is not said late when it does come', J('words().length') === 0);

console.log('G. the mute, the settings, the pause');
up = await talk(); g.run('G.muted = true; step(20);'); check('muted in the middle of a call: cut', up && faded() >= 0 && faded() < 0.05 && !J('!!CAMPFRV.now')); g.run('G.muted = false');
for (const [name, on, off] of [['the mute', 'G.muted = true', 'G.muted = false'], ['the volume at nothing', 'G.volume = 0', 'G.volume = 0.8'], ['the voice switched off', 'VOICE.on = false', 'VOICE.on = true'], ['the radio voices\' level at nothing', "radiofxSetLevel('voice', 0)", "radiofxSetLevel('voice', 7)"], ['?fightvoice=0 (the switch)', 'campFrVoiceSet(false)', 'campFrVoiceSet(true)']]) {
  g.run(`stage(); ${on}; kill(U.noor, FOE);`); await go(1500); const r = J('[R.n, words().length, gets.length]').join(); g.run(off); check(name + ': the words are shown, nothing is heard and nothing fetched', r === '1,0,0', r); }
g.run("stage(); chatterSetMode('off'); kill(U.noor, FOE);"); await go(1500); check('Chatter Off: no words, no voice, no files', J('[R.n, words().length, gets.length]').join() === '0,0,0'); g.run("chatterSetMode('on')");
up = await talk(); g.run("S.mode = 'pause'; step(20);"); check('the pause cuts it', up && faded() >= 0 && faded() < 0.05 && !J('!!CAMPFRV.now'));
up = await talk(); g.run("S.ev.pause.slice().forEach(f => f());"); check('so does the hangar or any screen that holds the battle (the scene\'s own pause), and no ear is left behind', up && faded() >= 0 && faded() < 0.05 && J('[!!CAMPFRV.now, !!R.talk, S.ev.pause.length, S.ev.shutdown.length]').join() === 'false,false,0,0');
g.run("stage(); S.mp = {}; kill(U.noor, FOE);"); await go(900); check('with the Tab map over the words it is not heard, nor when the map closes', J('[R.n, words().length]').join() === '1,0' && (g.run('S.mp = null; step(100)'), J('words().length') === 0));
g.run("stage(); AC.state = 'suspended'; kill(U.noor, FOE);"); await go(600); check('a sound the browser holds back is not kept for later', J('words().length') === 0); g.run("AC.state = 'running'");

console.log('H. the files');
g.run('stage();'); await go(1000); const early = J('gets.length'); await go(3000); const soon = J('gets.length');
check('a battle starts with no file asked for, then one at a time in the back', early === 0 && soon > 10 && soon < 40, early + ' ' + soon);
const first = J(`(() => { const by = {}; campFrVoiceKeys().forEach(k => { by[VOICEPACK.dir + '/' + campFrVoiceHit(k).id + '.mp3'] = k; }); return gets.slice(0, 12).map(u => by[u]); })()`); check('the urgent kinds first, one line of each before a second of any', first.every(k => /\.1$/.test(k)) && first.slice(0, 6).every(k => /\.(clear|kill|got|thanks|onme|warn)\./.test(k)), first.join());
await go(45000); check('in the end every recording once, and then no more', J('gets.length') === mine.length && J('new Set(gets).size') === mine.length, J('gets.length') + ' of ' + mine.length);
check('few are kept decoded', J('CAMPFRV.clips.size') <= J('CAMPFRV.keep'));
g.run('stage(true, true); C.ships.filter(u => chatxRoleOf(u.squad) === "pim").forEach(u => { u.hp = 0; });'); check('a pilot who is not there: none of his lines, and none said to him', J(`campFrVoiceList(C).length`) > 50 && J(`(() => { const ids = new Set(campFrVoiceList(C)); return campFrVoiceKeys().filter(k => /^camp\\.fr\\.pim\\.|\\.pim\\.\\d+$/.test(k)).every(k => !ids.has(campFrVoiceHit(k).id)); })()`));

console.log('I. whole fights');
g.run(`window.sig = C => C.ships.map(u => [u.id, u.x, u.y, u.rot, u.hp].join()).join('|') + '#' + C.bullets.length + '#' + C.rng();
  window.fight = (seed, secs, voice) => { stage(); CAMPFRV.keep = 999; campFrVoiceLines().forEach(l => { CAMPFRV.clips.set(voicePackId(l.text, l.voice), campFrVoiceTrim(clip(0.35 + l.text.length * 0.045))); }); campFrVoiceSet(voice); CAMP.flags.aceflight = true; const was = location; location = { search: '?lab=1&watch=1' }; try { const C = campNew('lab', [], { seed, pace: 'normal' }); campCockpitStartPilot(C); S.camp = C; S.chx = chatxNew(); S.chx.airKnown = true; made.length = 0; const heard = [];
    for (let i = 0; i < secs * 30; i++) { T += 1000 / 30; campStep(C, 1 / 30); S.chx.air = 0; chatxTick(S.chx, C, false); const n = words().length; campFrVoiceFrame(S, T); if (words().length > n) { const w = words()[words().length - 1], row = S.chx.fr.rows[S.chx.fr.rows.length - 1]; heard.push({ t: w.on[0], end: w.on[0] + w.on[2], key: CAMPFRV.now.key, shown: row.text, id: CAMPFRV.now.id, late: C.t - row.t0 }); } C.events.splice(0).forEach(e => chatxHear(S.chx, C, e)); }
    return { sig: sig(C), heard, log: S.chx.fr.log.map(l => ({ t: l.t, key: l.key, answer: l.answer, late: l.late })) }; } finally { location = was; CAMP.flags.aceflight = false; campFrVoiceSet(true); CAMPFRV.keep = 32; } };`);
const on = [1, 2, 3, 4].map(s => J(`fight(${s}, 70, true)`)), off = [1, 2].map(s => J(`fight(${s}, 70, false)`)), heard = on.flatMap(r => r.heard);
check('the fight is the same with the voices on and off: every ship, every shot, the next random number', on[0].sig === off[0].sig && on[1].sig === off[1].sig && off.every(r => r.heard.length === 0));
check('every call that is shown is heard, in the frame its words come up', on.every(r => r.heard.length === r.log.length && r.heard.every((h, i) => h.key === r.log[i].key && h.late === 0)), on.map(r => r.heard.length + '/' + r.log.length).join());
check('each is the recording of the words shown, in the right pilot\'s voice', heard.every(h => h.id === J(`voicePackId(${JSON.stringify(h.shown)}, CHATXV.cast[${JSON.stringify(h.key.split('.')[2])}].voice)`)));
check('never two at once, in any of the four fights', on.every(r => r.heard.every((h, i) => !i || h.t >= r.heard[i - 1].end)));
const rate = 70 * 4 / heard.length; check('still a lively radio: a call every 2.5 to 4.5 s, answers too, and none later than before', rate > 2.5 && rate < 4.5 && on.some(r => r.log.some(l => l.answer)) && on.every(r => r.log.every(l => l.late <= 1510)), rate.toFixed(2) + ' s, answers ' + on.map(r => r.log.filter(l => l.answer).length).join());

check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMPFIGHTVOICE FAIL (${failed})` : '\nCAMPFIGHTVOICE PASS');
process.exit(failed ? 1 : 0);
