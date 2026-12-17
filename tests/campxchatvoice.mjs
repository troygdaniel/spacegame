// smoke: the characters' exchanges are spoken (plain Node, no Chrome, no network, no key): the cast and its voices, the direction tags kept out of the shown words, the pack catalogue, the ElevenLabs path of the tool on stand-ins, and playback
// Card space-game-chatter-voices-elevenlabs (Troy, 28 Nov 2026: "I want to hear them, not just read"). src/campxchatvoice.js, tools/voicepack.mjs (the ElevenLabs path), src/voice.js, content/text/campxchatsay.md.
//   A  the cast: the four voices and their ids, v3 for Pim only        B  the tags: only Pim's lines have them, they are never in the shown words, and removing them gives the shown words exactly
//   C  the catalogue: every line of every exchange, in its speaker's voice, with what is sent         D  the tool: one POST an ElevenLabs line, the key in one header, tags sent, nothing of Deepgram; the estimate; no key set
//   E  playback: a recorded line plays in the pack with no key; a line not recorded is NOT spoken (nothing fetched, no Deepgram voice in its place); off, nothing; the strip says each line once
// Run: node tests/campxchatvoice.mjs   (exit code 1 on a failed check)
import { readFileSync, mkdtempSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { nodeGame, ROOT } from './nodegame.mjs';
import { main, planOf, record, readIndexRaw, loadCatalogue, costOf, ELEVEN_URL, PRICE_EL } from '../tools/voicepack.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
const KEY = ['fake', 'eleven', 'key', 'for', 'this', 'test'].join('-'); // built, not written: no key-shaped literal in a file

// ---- A. the cast ----
const cast = J('CHATXV.cast');
check('four voices: Hale is Brian (Troy, 16 Dec 2026), Noor is Jessica, Pim is Liam and Arjun is Alice, with the ids of the card', cast.hale.voice === 'eleven-brian' && cast.hale.id === 'nPczCjzI2devNBz1zQrb' && cast.noor.voice === 'eleven-jessica' && cast.noor.id === 'cgSgspJ2msm6clMCkdW9' && cast.pim.voice === 'eleven-liam' && cast.pim.id === 'TX3LPaxmHKxFdv7VOQHJ' && cast.arjun.voice === 'eleven-alice' && cast.arjun.id === 'Xb7hH8MSUJpSbSDYk0k2');
check('Pim is on eleven_v3 (directed); the other three are on eleven_v4', cast.pim.model === 'eleven_v3' && ['hale', 'noor', 'arjun'].every(w => cast[w].model === 'eleven_v4'));
check('the cast is the engine\'s cast: the same four speakers', J('Object.keys(CHATX.cast).sort().join()') === Object.keys(cast).sort().join());

// ---- B. the tags ----
const rows = J('chatxRows().map(r => ({ id: r.id, lines: r.lines }))'), allLines = rows.flatMap(r => r.lines.map(l => ({ who: l[0], key: l[1] })));
const sayKeys = J(`Object.keys(UI_TEXT).filter(k => /^camp\\.xc\\.say\\./.test(k))`);
check('there are exchanges and a direction for Pim\'s lines', allLines.length > 70 && sayKeys.length > 15);
check('every direction row is one of Pim\'s lines, and every one of Pim\'s lines has one', (() => { const pim = new Set(allLines.filter(l => l.who === 'pim').map(l => 'camp.xc.say.' + l.key.replace(/^camp\.xc\./, ''))); return sayKeys.length === pim.size && sayKeys.every(k => pim.has(k)); })());
check('taking the tags out of a direction gives exactly the shown line (the tags are never shown, the words never differ)', sayKeys.every(k => { const say = J(`UI_TEXT[${JSON.stringify(k)}]`), shown = J(`UI_TEXT[${JSON.stringify('camp.xc.' + k.slice('camp.xc.say.'.length))}]`); return J(`chatxStrip(${JSON.stringify(say)})`) === shown && /^\[[^\]]+\]/.test(say) && !/\[/.test(shown); }));
check('no shown line carries a bracket (nothing a player reads is a tag)', allLines.every(l => !/[\[\]]/.test(J(`UI_TEXT[${JSON.stringify(l.key)}]`))));
check('only a voice on eleven_v3 is sent tags: Hale\'s, Noor\'s and Arjun\'s lines have none', allLines.filter(l => l.who !== 'pim').every(l => J(`chatxSayOf(${JSON.stringify(l.who)}, ${JSON.stringify(l.key)})`) === null) && allLines.filter(l => l.who === 'pim').every(l => typeof J(`chatxSayOf('pim', ${JSON.stringify(l.key)})`) === 'string'));

// ---- C. the catalogue ----
const cat = loadCatalogue(ROOT, {}).cat, cx = cat.lines.filter(l => l.source === 'campaign.chatterx');
check('the catalogue has the exchanges\' lines as a source of their own (campaign.chatterx), each in its speaker\'s voice with its voice id and model', cx.length > 60 && cx.every(l => l.eleven && /^eleven-[a-z]+$/.test(l.voice) && l.id.startsWith(l.voice + '-')) && cx.some(l => l.voice === 'eleven-liam' && l.eleven.model === 'eleven_v3' && l.eleven.say.startsWith('[')) && cx.every(l => l.voice !== 'eleven-liam' || l.eleven.say));
check('every line of every exchange is in the catalogue (one name for the same words in the same voice)', allLines.every(l => { const t = J(`UI_TEXT[${JSON.stringify(l.key)}]`), v = cast[l.who].voice; return cx.some(c => c.text === t && c.voice === v); }));
check('what is sent is the line with its tags for Pim, and the words as shown for the others (an empty say)', cx.every(l => l.eleven.say === '' || (l.voice === 'eleven-liam' && l.eleven.say !== l.text)));
check('the pack\'s name of a line is its VOICE and its SHOWN words, so the game finds it from what it shows; the tags are not part of the name', cx.every(l => J(`voicePackId(${JSON.stringify(l.text)}, ${JSON.stringify(l.voice)})`) === l.id));
check('the other sources are as they were: no other line is an ElevenLabs line (but the opening\'s, the story fixes\', the intro film\'s narrator, the ready room\'s lines and the quick calls of a dogfight, each a source of its own)', cat.lines.filter(l => l.eleven).every(l => l.source === 'campaign.chatterx' || l.source === 'opening.talk' || l.source === 'storyfix.room' || l.source === 'intro.narr' || l.source === 'campaign.fightradio' || l.source === 'walkin.room') && cat.lines.filter(l => !l.eleven).every(l => /^aura/.test(l.voice)));

// ---- D. the tool ----
const tmp = mkdtempSync(join(tmpdir(), 'xchatvoice-')), mk = (env, over = {}) => { const out = [], calls = []; const io = Object.assign({ out: l => out.push(String(l)), ask: async q => { out.push('ASK ' + q); return 'yes'; }, isTTY: true, env, wait: async () => {}, gap: 0,
  fetch: async (url, opts) => { calls.push({ url: String(url), headers: opts.headers, body: JSON.parse(opts.body) }); return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array(900 + calls.length).buffer }; } }, over); return { io, out, calls }; };
const dry = mk({}); dry.io.fetch = async () => { throw new Error('the dry run sent something'); }; const c0 = await main(['--dry-run', '--only', 'campaign.chatterx', '--dir', join(tmp, 'd')], dry.io);
check('the dry run for the exchanges reads no key, sends nothing and says the ElevenLabs estimate in characters and dollars', c0 === 0 && dry.out.some(l => /^Estimate, ElevenLabs: \d+ characters of your plan, about \$\d+\.\d\d/.test(l)) && !dry.out.some(l => /Estimate, Deepgram/.test(l)) && !existsSync(join(tmp, 'd')));
const nokey = mk({ DEEPGRAM_API_KEY: KEY }), c1 = await main(['--only', 'campaign.chatterx', '--dir', join(tmp, 'k')], nokey.io);
check('with no ElevenLabs key it says how to set it and spends nothing (a Deepgram key is not enough)', c1 === 2 && /export ELEVENLABS_API_KEY/.test(nokey.out.join('\n')) && nokey.calls.length === 0);
const rec = mk({ ELEVENLABS_API_KEY: KEY }), dirR = join(tmp, 'r'), c2 = await main(['--only', 'campaign.chatterx', '--dir', dirR], rec.io);
check('with only the ElevenLabs key set it asks, then records every line: no Deepgram key needed', c2 === 0 && rec.out.some(l => /^ASK Type yes to spend about \$/.test(l)) && rec.calls.length === cx.length && /Recorded \d+ line/.test(rec.out.join('\n')), rec.out.slice(-3).join(' | '));
check('each line is ONE POST to ElevenLabs text to speech with its voice id in the path, the key in the xi-api-key header only, the model in the body', rec.calls.every(c => c.url.startsWith(ELEVEN_URL) && /^[A-Za-z0-9]{20}\?output_format=mp3_44100_128$/.test(c.url.slice(ELEVEN_URL.length)) && c.headers['xi-api-key'] === KEY && !c.headers.Authorization && /^eleven_v[34]$/.test(c.body.model_id)) && !rec.out.join('\n').includes(KEY) && !JSON.stringify(rec.calls.map(c => c.body)).includes(KEY));
check('Pim\'s lines are sent with their tags on eleven_v3 and the others as shown on eleven_v4', cx.every(l => { const c = rec.calls.find(c => c.url.includes(l.eleven.id) && c.body.text === (l.eleven.say || l.text)); return c && c.body.model_id === l.eleven.model; }) && rec.calls.some(c => c.body.model_id === 'eleven_v3' && /^\[/.test(c.body.text)));
const idx = readIndexRaw(dirR);
check('the index remembers each line by its shown words and keeps what was sent: voice, model, voice id and tags', cx.every(l => { const e = idx.lines[l.id]; return e && e.text === l.text && e.voice === l.voice && e.model === l.eleven.model && e.vid === l.eleven.id && (e.say || '') === l.eleven.say && existsSync(join(dirR, l.id + '.mp3')); }));
const again = mk({ ELEVENLABS_API_KEY: KEY }), c3 = await main(['--only', 'campaign.chatterx', '--dir', dirR], again.io);
check('run again, nothing is recorded twice', c3 === 0 && again.calls.length === 0 && /Nothing to record/.test(again.out.join('\n')));
const catT = JSON.parse(JSON.stringify(cat)); const pimLine = catT.lines.find(l => l.eleven && l.eleven.say); pimLine.eleven.say = pimLine.eleven.say.replace('[', '[softly] [');
check('a changed direction (the tags) is a line to record again, though its shown words and name are the same', planOf({ lines: catT.lines.filter(l => l.source === 'campaign.chatterx') }, idx, dirR).todo.length === 1);
check('the estimate is characters sent (tags count) times the price per 1,000: a guess the tool says so', (() => { const c = costOf([{ text: 'x'.repeat(1000), voice: 'eleven-george', eleven: { id: 'a', model: 'eleven_v4', say: '' } }, { text: 'abc', voice: 'eleven-liam', eleven: { id: 'a', model: 'eleven_v3', say: '[x] ' + 'y'.repeat(996) } }]); return Math.abs(c - 2 * PRICE_EL) < 1e-9; })() && dry.out.some(l => /a guess, see elevenlabs\.io\/pricing/.test(l)));
const rej = mk({ ELEVENLABS_API_KEY: KEY }, { fetch: async () => ({ ok: false, status: 401, arrayBuffer: async () => new ArrayBuffer(0) }) }), c4 = await main(['--only', 'campaign.chatterx', '--dir', join(tmp, 'x')], rej.io);
check('a refused key stops it after the first line and says ElevenLabs refused it', c4 === 1 && /ElevenLabs refused the key \(HTTP 401\)/.test(rej.out.join('\n')));

// ---- E. playback ----
const play = nodeGame(), P = e => JSON.parse(play.run(`JSON.stringify(${e}) ?? 'null'`));
const lineP = cx.find(l => l.voice === 'eleven-liam'), lineH = cx.find(l => l.voice === 'eleven-brian'), idP = lineP.id, idH = lineH.id;
play.run(`
  window.__calls = []; window.__played = [];
  fetch = async (url) => { __calls.push(String(url)); return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(777) }; };
  audioReady = () => true; AC = { decodeAudioData: async ab => ({ duration: 0.3, bytes: ab.byteLength }) };
  voicePlay = (buf, onStart, line) => { __played.push({ text: line.text, voice: line.voice, pack: !!line.pack }); if (onStart) onStart(); return Promise.resolve(); };
  G.muted = false; G.volume = 0.8; VOICE.on = true; VOICE.bad = false; VOICE.pauseUntil = 0; VOICE.key = ''; VOICE.said = {}; VOICE.cache.clear(); VOICEPACK.cache.clear();
  voicePackSetIndex({ v: 1, lines: { ['${idP}']: { text: ${JSON.stringify(lineP.text)}, voice: 'eleven-liam', bytes: 777, source: 'campaign.chatterx' } } });
  window.__reset = () => { __calls.length = 0; __played.length = 0; VOICE.said = {}; VOICE.cache.clear(); VOICEPACK.cache.clear(); VOICE.playing = false; VOICE.queue.length = 0; VOICE.gen++; };
`);
const settle = async () => { await play.waitFor('!VOICE.playing', 3000); };
play.run('chatxSet(true)');
let ok = P(`chatxSpeak('pim', ${JSON.stringify(lineP.text)})`); await settle();
check('a recorded line plays from the pack with NO key: one GET of its file, played once in Liam\'s voice, and nothing to Deepgram or ElevenLabs', ok === true && P('__calls').join() === `voicepack/${idP}.mp3` && P('__played.length') === 1 && P('__played[0].voice') === 'eleven-liam' && P('__played[0].pack') === true);
play.run('__reset()'); ok = P(`chatxSpeak('hale', ${JSON.stringify(lineH.text)})`); await settle();
check('a line with NO recording is shown only: nothing played, nothing fetched (no Deepgram voice in its place), even with a key', ok === false && P('__calls.length') === 0 && P('__played.length') === 0 && (play.run(`VOICE.key = 'x'`), P(`chatxSpeak('hale', ${JSON.stringify(lineH.text)})`) === false) && P('__calls.length') === 0 && (play.run(`VOICE.key = ''`), true));
play.run('__reset()'); play.run('chatxSet(false)'); ok = P(`chatxSpeak('pim', ${JSON.stringify(lineP.text)})`); await settle();
check('with ?chatter=1 off nothing is spoken, recorded or not', ok === false && P('__played.length') === 0);
play.run('__reset(); chatxSet(true); G.muted = true'); ok = P(`chatxSpeak('pim', ${JSON.stringify(lineP.text)})`); await settle();
check('muted, nothing is played either (the settings are the player\'s)', ok === false && P('__played.length') === 0); play.run('G.muted = false');
play.run('__reset()'); const v = { id: 'x1', i: 0, who: 'pim', text: lineP.text }, S0 = {};
const a = P(`chatxVoiceWatch(${JSON.stringify(S0)}, ${JSON.stringify(v)})`), S1 = { saidId: 'x1:0' }, b = P(`chatxVoiceWatch(${JSON.stringify(S1)}, ${JSON.stringify(v)})`); await settle();
check('the strip says a line once: when it comes up, not again each frame, and the next line of the exchange is a new say', a === true && b === false && P('__played.length') === 1 && P(`chatxVoiceWatch({ saidId: 'x1:0' }, ${JSON.stringify(Object.assign({}, v, { i: 1 }))})`) === false /* no recording for this text in the index, so shown only */);
check('the voice never asks Deepgram for a character\'s voice: its name is refused as a URL model and a missing recording is dropped before any call', /VOICE_ELEVEN\.test\(voice\) && !pack\) return false/.test(src('src/voice.js')) && /VOICE_ELEVEN\.test\(voice\)\) return null/.test(src('src/voice.js')));
check('the scene says each line as the strip shows it, and the page loads the script after the data', /chatxVoiceWatch\(this\.chx, xv\)/.test(src('src/campaignscene.js')) && src('index.html').indexOf('campxchatvoice.js') > src('index.html').indexOf('campxchatdata.js'));
check('no key in the repository: the tool reads the ElevenLabs key from the environment only', !/xi-api-key['"]?\s*:\s*['"][A-Za-z0-9]/.test(src('tools/voicepack.mjs')) && /io\.env\.ELEVENLABS_API_KEY/.test(src('tools/voicepack.mjs')));
console.log(failed ? `CHATTER VOICES FAIL (${failed} of ${n})` : `CHATTER VOICES PASS (${n} checks)`); process.exit(failed ? 1 : 0);
