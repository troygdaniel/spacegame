// not in the smoke: the quick Mission 1 loop in the real scene (card space-game-quick-mission-loop): one Chrome, muted. node tests/campquick-boot.mjs
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// ?lab=1&quick=1&beat=ambush drops straight into Mission 1 flying Hale at that beat; G saves, P restarts in the same scene (timed), B brings the checkpoint back; nothing is saved
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const VK = { KeyP: 80, KeyG: 71, KeyB: 66, KeyU: 85 };
const t = await launch('?lab=1&quick=1&beat=ambush', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), S = `game.scene.getScene('Campaign')`;
  const kd = code => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code.replace(/^Key/, '').toLowerCase() });
  const key = async (code, wait = 80) => { await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code))); await t.run(wait); await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code))); await t.run(wait); };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  await t.waitFor('!!(window.game && game.scene.scenes.length)', 30000, 'the game'); await t.clock();
  check('the address goes straight to the Campaign scene on Mission 1 in play, no title, story or briefing', await settle(`game.scene.isActive('Campaign') && ${S}.camp && ${S}.mode === 'play'`));
  const a = await j(`({ quick: ${S}.quick, level: ${S}.level, id: ${S}.camp.L.id, tuned: ${S}.tuned, fly: !!${S}.camp.cockpit, lane: campLane(${S}.camp), strip: ${S}.quickStrip ? ${S}.quickStrip.text : '' })`);
  check('Mission 1.1, a quick run, tuned, flying Hale, the transport at the ambush stretch of her road', a.quick && a.level === 1 && a.id === 'escort' && a.tuned && a.fly && a.lane > 0.44 && a.lane < 0.55, JSON.stringify(a));
  await t.run(600); check('the strip names the keys', /QUICK MISSION 1/.test(await j(`${S}.quickStrip.text`)) && /ambush/i.test(await j(`${S}.quickStrip.text`)), await j(`${S}.quickStrip.text`));
  await key('KeyG'); await t.run(1500);
  const t1 = await j(`${S}.camp.t`);
  await key('KeyB'); await t.run(300); const t2 = await j(`${S}.camp.t`);
  check('G saved and B brought the battle back to the saved moment', t2 < t1 && t1 - t2 > 800, `${t1} -> ${t2}`);
  await t.ev(`(() => { window.__camp0 = ${S}.camp; return 1; })()`); const q0 = Date.now();
  await key('KeyP', 40); const ok = await settle(`${S}.camp && ${S}.camp !== window.__camp0 && ${S}.mode === 'play'`, 40);
  const ms = Date.now() - q0;
  check('P restarted Mission 1 into a new battle in play in about a second', ok && ms < 1800, ms + ' ms (includes the test\'s own waits)');
  check('the restart keeps the beat (ambush) and the quick run', (await j(`campLane(${S}.camp)`)) > 0.44 && (await j(`${S}.quick`)) === true);
  check('nothing was written to the save', (await j(`localStorage.getItem(CAMP.store)`)) === null);
  const errs = await j(`(window.__errs || [])`); check('no error', Array.isArray(errs) && errs.length === 0, JSON.stringify(errs).slice(0, 200));
} finally { await t.close(); }
console.log(bad ? `QUICK BOOT FAIL (${bad})` : 'QUICK BOOT PASS'); process.exit(bad ? 1 : 0);
