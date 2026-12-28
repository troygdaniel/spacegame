// not in the smoke: a boot of the Campaign under ?chatter=1 with the radio sound, run by hand (one Chrome, muted, through the test lock; card space-game-chatter-radio-fx)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// The rules are in tests/radiofx.mjs (plain Node). This boots the first mission with the characters on, lets a recorded line of Pim's play for real (the pack's file, decoded by the browser) and checks the radio built its chain
// around it, ran its length plus the open, and left the game with no error; then the switch off (the same line does not go through the radio).
//   node tests/radiofx-boot.mjs
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beltSource } from './fixtures/campbelt.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const t = await launch('?campaign=1&chatter=1', ROOT);
try {
  const SC = `game.scene.getScene('Campaign')`, j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  await t.waitFor(`!!(window.game && game.scene.isActive('Campaign'))`, 15000, 'the Campaign scene');
  await t.ev(beltSource(1)); await t.ev(`(() => { game.scene.stop('Campaign'); game.scene.start('Campaign', { level: 1, techs: [], via: 'address' }); return 1; })()`);
  await t.clock(); await t.run(700);
  for (let i = 0; i < 4 && (await j(`${SC}.mode`)) !== 'play'; i++) { await t.ev(`(() => { ${SC}.onKey({ code: 'Enter', repeat: false }); return 1; })()`); await t.run(300); }
  check('the flight has started with the characters on', (await j(`${SC}.mode`)) === 'play' && (await j('chatxOn()')) === true);
  await t.waitFor('voicePackStatus() === "ready"', 10000, 'the voice pack');
  await t.ev(`(() => { window.__fx = []; const o = radiofxPlay; radiofxPlay = function () { const r = o.apply(this, arguments); __fx.push({ who: arguments[3], dur: r.dur, off: !!(r.plan && r.plan.off) }); return r; }; VOICE.on = true; G.muted = false; G.volume = 0.8; if (AC && AC.state === 'suspended') AC.resume(); return 1; })()`);
  // a Pim line that HAS a recording in the pack (the words of some lines change and wait for a re-recording: the test must not depend on which)
  const text = await j(`(() => { const l = chatxVoiceLines().find(x => x.voice === 'eleven-liam' && voicePackFind(x.text, x.voice)); return l ? l.text : null; })()`);
  check('Pim has a recorded line in the pack', typeof text === 'string' && text.length > 0);
  const said = await j(`chatxSpeak('pim', ${JSON.stringify(text)})`);
  check('Pim\'s first line is said (its recording is in the pack)', said === true);
  await t.waitFor('__fx.length === 1', 5000, 'the radio chain');
  const fx = await j('__fx[0]');
  check('the line went through the radio: Pim, not "off", the length of the recording plus the open', fx.who === 'pim' && !fx.off && fx.dur > 1 && fx.dur < 8, JSON.stringify(fx));
  await t.waitFor('!VOICE.playing', 12000, 'the line to end');
  await j('(() => { CAMP.flags.radiofx = false; VOICE.said = {}; return 1; })()');
  await j(`chatxSpeak('pim', ${JSON.stringify(text)})`); await t.run(300);
  check('with the switch off the same line does not go through the radio', (await j('__fx.length')) === 1);
  await t.waitFor('!VOICE.playing', 12000, 'the line to end'); await j('(() => { CAMP.flags.radiofx = true; return 1; })()');
  check('the game logged no error', t.errors.length === 0, t.errors.join(' | '));
} finally { await t.close(); }
console.log(bad ? `RADIOFX BOOT FAIL (${bad})` : 'RADIOFX BOOT PASS'); process.exit(bad ? 1 : 0);
