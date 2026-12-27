// not in the smoke: the characters' exchanges in the real game, behind ?chatter=1 (card space-game-chatter-content; one Chrome, muted, through the test lock; the rows, the hooks and the models are pinned in plain Node by tests/campxchatcontent.mjs)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
//   A  the title's Campaign door carries one line from the last mission flown, in the speaker's name
//   B  the ready room carries an exchange for what happened last (two named lines)
//   C  in flight an exchange shows in the radio strip with the speaker's name (a moment fired by hand: the engine's budget decides when)
//   D  the won card carries an exchange under its numbers; the lost card a line
//   E  the game logged no error      Pictures of each are saved (CX_SHOTS, default ~/dev/spacegame-night/shots/chatter-*.png), never into the repository.   node tests/campxchat-boot.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
const OUT = process.env.CX_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const VK = { Digit4: 52, KeyK: 75, KeyL: 76, Enter: 13 };
const t = await launch('?chatter=1&walkin=0&storyfix=0', ROOT); // (?storyfix=0: the save has 1.2 as the mission just won, and with the story fixes on the room is quiet after 1.2 on purpose, no cheerful exchange: 84ac2cca, tests/storyfix.mjs. This test is about the exchanges themselves, so it runs the room as it was)
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), HUB = `game.scene.getScene('CampHub')`, S = `game.scene.getScene('Campaign')`;
  const key = async (code, wait = 50) => { const k = { windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code.replace(/^(Key|Digit)/, '').toLowerCase() }; await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, k)); await t.run(wait); await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, k)); await t.run(wait); };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  const snap = async name => { try { const p = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); writeFileSync(join(OUT, 'chatter-' + name + '.png'), Buffer.from(p.data, 'base64')); } catch (e) { console.log('  (picture ' + name + ' skipped: ' + e.message + ')'); } };
  const text = () => j(`document.body.innerText`);
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.ev(`(() => { const d0 = Date.now(), t0 = window.__t; Date.now = () => d0 + (window.__t - t0); return 1; })()`);
  const done = { score: 2000, bonuses: ['a', 'b'], t: 100, hull: 800, lost: 0, tries: 1 };
  const progress = { level: 1, mission: 2, techs: [], ore: 60, bonus: { fighters: 0, escorts: 0 }, results: { '1.1': done, '1.2': done } };
  await t.ev(`localStorage.setItem('longhaul.campaign', ${JSON.stringify(JSON.stringify(progress))})`);
  // the page again with the save in it (the title reads the save when it is made): away and back, the storage stays
  await t.send('Page.navigate', { url: 'about:blank' }); await sleep(150); await t.send('Page.navigate', { url: 'file://' + ROOT + '/index.html?chatter=1&walkin=0&storyfix=0' });
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title again'); await t.clock(); await t.ev(`(() => { const d0 = Date.now(), t0 = window.__t; Date.now = () => d0 + (window.__t - t0); return 1; })()`); await t.run(1500);

  console.log('A. the title');
  const title = await text();
  check('the Campaign door carries the line of the last mission flown (1.2): Pim\'s, in his name', /PIM/i.test(title) && /Tavi sent word\. Every rig is still digging\./.test(title), JSON.stringify(title.slice(0, 260)));
  await snap('title');

  console.log('B. the ready room');
  await key('KeyK'); await settle(`game.scene.isActive('CampHub') && ${HUB}.player`); await t.run(1200);
  const hub = await text();
  check('the ready room has a clean run\'s exchange: Hale and Noor, named, and its pilots bar says Hale, Noor, Pim', /hale/i.test(hub) && /noor/i.test(hub) && /Clean run\. Nobody scratched\./.test(hub) && /Hale, Noor, Pim/.test(hub), JSON.stringify(hub.slice(-200)));
  await snap('ready');

  console.log('C. in flight');
  await key('Digit4'); await settle(`Math.abs(${HUB}.player.x - 1028) < 4 && Math.abs(${HUB}.player.y - 394) < 4`, 80); await t.run(300);
  await key('KeyL'); await t.run(400); await key('KeyL');
  if (await settle(`game.scene.isActive('CampWarp')`, 30)) { await t.run(1200); await key('Enter'); }
  await settle(`game.scene.isActive('Campaign') && ${S}.camp`);
  for (let i = 0; i < 4 && (await j(`${S}.mode`)) !== 'play'; i++) { await key('Enter'); await t.run(700); }
  check('the battle is in play (1.3)', (await j(`${S}.mode`)) === 'play' && (await j(`${S}.camp.level + '.' + (${S}.camp.mission + 1)`)) === '1.3');
  await t.ev(`(() => { chatxFire(${S}.chx, 'take', { who: 'noor', n: 1 }); return 1; })()`); // (a moment of the engine's own, fired by hand; the clock is the sim's, so it is not moved)
  let seen = null; for (let i = 0; i < 40 && !seen; i++) { await t.run(200); seen = await j(`(() => { const v = chatxTick ? CHATX.view : null; return v && { name: v.name, text: v.text }; })()`); }
  check('an exchange is up with the speaker\'s name: Noor\'s "Fine. Don\'t scratch her, Captain."', !!seen && seen.name === 'Noor' && /Don.t scratch her/.test(seen.text), JSON.stringify(seen));
  const strip = await j(`${S}.children.list.filter(o => typeof o.text === 'string' && o.visible && /scratch her|^Noor$/i.test(o.text)).map(o => ({ t: o.text, y: Math.round(o.y), a: +o.alpha.toFixed(2) }))`);
  check('and the radio strip at the top of the screen (the scene\'s text objects) has her name and the words', strip.some(o => /^Noor$/i.test(o.t)) && strip.some(o => /scratch her/.test(o.t)), JSON.stringify(strip));
  await snap('flight');

  console.log('D. the won and lost cards');
  await t.ev(`(() => { const C = ${S}.camp; C.god = true; C.result = null; campEnd(C, 'won', 'test'); return 1; })()`); await t.run(1500);
  for (let i = 0; i < 20 && (await j(`${S}.mode`)) !== 'debrief'; i++) await t.run(300);
  const won = await text();
  check('the won card has 1.3\'s exchange under its numbers: Hale\'s and Noor\'s', (await j(`${S}.mode`)) === 'debrief' && /hale/i.test(won) && /I lost a convoy on this lane once\./.test(won), JSON.stringify(won.slice(0, 300)));
  await snap('won');
  await t.ev(`(() => { ${S}.hideCard && ${S}.hideCard(); ${S}.chatCards = {}; ${S}.chx = chatxNew(); ${S}.showLost('carrier'); return 1; })()`); await t.run(900);
  const lost = await text();
  check('the lost card with the cruiser gone has the ship\'s line: Arjun\'s', /arjun/i.test(lost) && /I will hold until you are aboard\./.test(lost), JSON.stringify(lost.slice(0, 300)));
  await snap('lost');

  console.log('E. no error');
  const errs = (await j(`window.__errors || []`)).concat(t.errors || []);
  check('the game logged no error', errs.length === 0, JSON.stringify(errs).slice(0, 400));
} catch (e) { console.log('  FAIL the walk stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); bad++; }
finally { try { await t.close(); } catch (e) { /* closed */ } }
process.exit(bad ? 1 : (console.log('\nCHATTER BOOT PASS'), 0));
