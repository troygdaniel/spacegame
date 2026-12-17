// smoke: the opening's voices and its Esc (play lane only): a line's recording starts with its box, the box waits for it, no file means the timed box, Esc cuts the voice and the shot
// Card space-game-opening-voices-and-esc (src/openvoice.js, src/walkopening.js, src/openstage.js; the script and the box are 7-GEN's src/opentalk.js).
// Run: node tests/openvoice.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
// a stand-in for the player of src/voice.js: it records what it is asked and "plays" until told to end
g.run(`var OV_LOG = [], OV_PACK = {};
  VOICE.key = ''; VOICE.playing = false; VOICE.cur = null; VOICE.said = {};
  voicePackPick = (text, voice) => (OV_PACK[voice + '|' + text] ? { id: 'x', voice } : null);
  voiceSay = (text, prio, voice, onStart, meta) => { OV_LOG.push(['say', voice, text]); VOICE.playing = true; VOICE.cur = { text, voice, meta }; return true; };
  voiceStop = how => { OV_LOG.push(['stop', how]); const was = VOICE.playing; VOICE.playing = false; VOICE.cur = null; return was; };
  var ovEnd = () => { VOICE.playing = false; VOICE.cur = null; };
  var ovLine = (i, t, text) => ({ beat: 'room', i, who: 'noor', key: 'open.room.' + (i + 1), text: text || 'Line ' + i, t, read: 2 });
  var ovReset = () => { OV_LOG.length = 0; OV_PACK = {}; openVoiceEnd(); OV_LOG.length = 0; VOICE.playing = false; VOICE.cur = null; };`);

console.log('A. who says a line');
check('each of the four aboard and the ship has a voice name', ['hale', 'noor', 'pim', 'arjun', 'ship'].every(w => typeof J(`openVoiceOf(${JSON.stringify(w)})`) === 'string' && J(`openVoiceOf(${JSON.stringify(w)})`).length > 3));
check('a stranger has none', J(`openVoiceOf('nobody')`) === null);

console.log('B. no recording: the box keeps its own time');
check('a line with no file: nothing is asked of the voice and the clock is not held', P(`ovReset(); const a = openVoiceStep(ovLine(0, 0), 16, 1000), b = openVoiceStep(ovLine(0, 1.99), 16, 2000); return a === 16 && b === 16 && OV_LOG.length === 0;`));

console.log('C. a recording: it starts with the box and the box waits');
check('the line is said once, in the speaker\'s voice, with its exact words', P(`ovReset(); const v = openVoiceOf('noor'); OV_PACK[v + '|Line 0'] = 1; openVoiceStep(ovLine(0, 0), 16, 1000); openVoiceStep(ovLine(0, 0.5), 16, 1500); return OV_LOG.length === 1 && OV_LOG[0][0] === 'say' && OV_LOG[0][1] === v && OV_LOG[0][2] === 'Line 0';`), J('OV_LOG'));
check('the clock runs while the line has time left, and is held at its end while the voice is still on it', P(`return openVoiceStep(ovLine(0, 1.0), 16, 2000) === 16 && openVoiceStep(ovLine(0, 1.99), 16, 3000) === 0 && openVoiceStep(ovLine(0, 1.99), 16, 9000) === 0;`));
check('the voice ends: the box stays a moment more, then the clock goes on', P(`ovEnd(); const a = openVoiceStep(ovLine(0, 1.99), 16, 10000), b = openVoiceStep(ovLine(0, 1.99), 16, 10000 + OPENVOICE.tail + 1); return a === 0 && b === 16;`));
check('the next line cuts nothing that has ended and says its own', P(`const v = openVoiceOf('noor'); OV_PACK[v + '|Line 1'] = 1; OV_LOG.length = 0; openVoiceStep(ovLine(1, 0), 16, 11000); return OV_LOG.length === 1 && OV_LOG[0][2] === 'Line 1';`), J('OV_LOG'));
check('Enter to the next line while the voice is on: it is cut and the new line is said', P(`const v = openVoiceOf('noor'); OV_PACK[v + '|Line 2'] = 1; OV_LOG.length = 0; openVoiceStep(ovLine(2, 0), 16, 11500); return OV_LOG.map(x => x[0]).join() === 'stop,say' && OV_LOG[1][2] === 'Line 2';`), J('OV_LOG'));
check('Left back to a line: it is said again (the 8 second rule of the voice does not hide it)', P(`const v = openVoiceOf('noor'); VOICE.said[v + '|Line 1'] = 1; OV_LOG.length = 0; openVoiceStep(ovLine(1, 0), 16, 12000); return OV_LOG.some(x => x[0] === 'say' && x[2] === 'Line 1') && VOICE.said[v + '|Line 1'] === undefined;`));
check('the beat is done (no line): the voice is cut', P(`OV_LOG.length = 0; openVoiceStep(null, 16, 13000); return OV_LOG.length === 1 && OV_LOG[0][0] === 'stop' && VOICE.playing === false;`), J('OV_LOG'));
check('the end of the scene cuts the voice; with nothing on, nothing is stopped (another scene\'s line is not ours to cut)', P(`const v = openVoiceOf('noor'); openVoiceStep(ovLine(1, 0), 16, 14000); OV_LOG.length = 0; const a = openVoiceEnd(); VOICE.playing = true; VOICE.cur = { text: 'other', meta: { kind: 'computer' } }; const b = openVoiceEnd(); VOICE.playing = false; VOICE.cur = null; return a === true && b === false && OV_LOG.length === 1;`), J('OV_LOG'));
check('a voice that throws does not break the opening', P(`ovReset(); const v = openVoiceOf('noor'); OV_PACK[v + '|Line 0'] = 1; const k = voiceSay; voiceSay = () => { throw new Error('x'); }; let r; try { r = openVoiceStep(ovLine(0, 1.99), 16, 1000); } finally { voiceSay = k; } return r === 16;`));

console.log('C2. the story\'s own recordings (the corridor\'s talks: Vance and the rest)');
g.run(`globalThis.window = globalThis.window || globalThis; var ST_LOG = [], ST_KEEP = { A: window.M1AUDIO, ac: AC, rp: radiofxPlay, ld: m1sceneLoad }; window.M1AUDIO = { 'Vance|She is yours.': 'v1.mp3', 'Hale|Good habit.': 'h1.mp3' };
  AC = { state: 'running', destination: {} }; m1sceneLoad = f => { ST_LOG.push('load ' + f); }; radiofxPlay = (a, d, b, who, k) => { ST_LOG.push('play ' + who + ' ' + b.n + ' ' + k); return { stop() { ST_LOG.push('stop'); } }; };
  var stLine = (i, who, text, t) => ({ beat: 'st', i, who, key: 'st.' + i, text, t, read: 2 });`);
check('a line with a story recording waits for it to be decoded, is played once, plain, and the box waits for its end', P(`ovReset(); ST_LOG.length = 0; const a = openVoiceStep(stLine(0, 'vance', 'She is yours.', 1.99), 16, 1000); M1SCENE.bufs['v1.mp3'] = { n: 'v1', duration: 30 }; const b = openVoiceStep(stLine(0, 'vance', 'She is yours.', 1.99), 16, 1100); openVoiceStep(stLine(0, 'vance', 'She is yours.', 1.99), 16, 1200); return a === 0 && b === 0 && ST_LOG.join() .replace(/^(load v1.mp3,)+/, 'load,') === 'load,play vance v1 0' && OV_LOG.length === 0;`), J('ST_LOG'));
check('the next line cuts it and says its own', P(`ST_LOG.length = 0; M1SCENE.bufs['h1.mp3'] = { n: 'h1', duration: 30 }; openVoiceStep(stLine(1, 'hale', 'Good habit.', 0), 16, 1300); return ST_LOG.join() === 'stop,play hale h1 0';`), J('ST_LOG'));
check('the scene\'s end cuts it; a recording that never comes does not hold the box for ever', P(`ST_LOG.length = 0; openVoiceEnd(); const cut = ST_LOG.join(); delete M1SCENE.bufs['v1.mp3']; openVoiceStep(stLine(2, 'vance', 'She is yours.', 0), 16, 1400); OPENVOICE.cur.asked -= 5000; const a = openVoiceStep(stLine(2, 'vance', 'She is yours.', 1.99), 16, 9000), b = openVoiceStep(stLine(2, 'vance', 'She is yours.', 1.99), 16, 9000 + OPENVOICE.tail + 1); return cut === 'stop' && a === 0 && b === 16;`), J('ST_LOG'));
check('a line with none goes to the voice pack, as before', P(`openVoiceEnd(); ovReset(); const v = openVoiceOf('noor'); OV_PACK[v + '|Line 0'] = 1; openVoiceStep(ovLine(0, 0), 16, 1000); return OV_LOG.length === 1 && OV_LOG[0][0] === 'say';`), J('OV_LOG'));
g.run(`openVoiceEnd(); ovReset(); window.M1AUDIO = ST_KEEP.A; AC = ST_KEEP.ac; radiofxPlay = ST_KEEP.rp; m1sceneLoad = ST_KEEP.ld;`);

console.log('D. the talk hands over its line');
check('OPENTALK.now(): the line on show and its clock; null when the beat is done', P(`OPENTALK.enter({ scene: null }, 'room'); const a = OPENTALK.now(); OPENTALK.leave(); return !!a && a.beat === 'room' && a.i === 0 && a.who === OPENTALK_SCRIPT.room[0][0] && a.key === OPENTALK_SCRIPT.room[0][1] && a.text === uiText(a.key) && a.t === 0 && a.read > 0 && OPENTALK.now() === null;`));

console.log('E. Esc: the shot is cut');
check('OPENSTAGE.cut(): from the title, the zoom or a beat the camera is at the shot\'s end with nothing left to move', P(`const S = OPENSTAGE; S.build = () => true; const out = []; ['title', 'zoom', 'beat'].forEach(m => { S.reset(); if (m !== 'title') S.startZoom(); if (m === 'beat') { S.st.phase = 'in'; S.setBeat('room'); } const s = S.cut(), T = S.target('out'), E = Object.assign({ x: T.x, z: T.z }, T.then || {}); out.push(s.phase === 'in' && s.mv === null && s.beat === 'out' && Math.abs(s.cam.x - E.x) < 1e-6 && Math.abs(s.cam.z - E.z) < 1e-6 && S.settled()); }); return out.every(Boolean);`));
const wo = srcOf('src/walkopening.js');
check('the walk: Esc is the skip (voice cut, stage cut, the board up with no fade), on the title too', /if \(walkAllKey\(e\.code\)\) \{ openingSkip\(w, h\); return; \}/.test(wo) && /openingQuiet\(\); OPENSTAGE\.cut\(\); openingBrief\(w, h\); O\.fadeT = OPENING\.fade;/.test(wo) && /c === 'Escape'\) openingPick\(s, 'skip'\)/.test(wo) && /openCut: true/.test(wo));
check('the voice is cut where the talk ends: the next beat, the board, the scene\'s end', (wo.match(/openingQuiet\(\);/g) || []).length >= 4);
check('files: the script tag after the talk\'s; this card never runs the recording tool', /src="src\/opentalk\.js"><\/script>\n<script src="src\/openvoice\.js">/.test(srcOf('index.html')) && !/tools\/voicepack/.test(srcOf('src/openvoice.js')));
console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
