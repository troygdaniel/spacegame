// not in the smoke: a boot of the walk-in briefing, run by hand (one Chrome, muted, through the test lock; card space-game-walkin-briefing-map)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// The rules are in tests/walkinbrief.mjs (plain Node). This boots the real game, opens the briefing on the title scene's stage and steps it: the first beat, the route drawn, the ambush, the goal, the way home, a key per beat, Esc.
//   node tests/walkinbrief-boot.mjs        Pictures go to WALKIN_SHOTS (default ~/dev/spacegame-night/shots/walkinbrief-*.png), never into the repository. Exit code 1 when a check fails or the game logged an error.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
const OUT = process.env.WALKIN_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const t = await launch('?walkin=1&opening=0', ROOT); // (?opening=0: the old title and walk, whose own briefing scene this test is about; with the opening on, the Campaign door is one shot to the centre screen: src/walkopening.js)
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'walkinbrief-' + name + '.png'), Buffer.from(r.data, 'base64')); } }; // twice: the first capture can be a frame behind
  const key = async code => { const vk = { Enter: 13, Escape: 27, Space: 32, ArrowLeft: 37, ArrowRight: 39 }[code]; for (const type of ['rawKeyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key: code === 'Space' ? ' ' : code }); };
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
  await t.ev(`localStorage.setItem('longhaul.campaign', JSON.stringify({ level: 1, mission: 0, techs: [], ore: 0, bonus: { fighters: 0, escorts: 0 }, results: {} }))`);
  await t.ev(`CAMP.flags.cruisertitle = false`); // this test is about the walk's OWN briefing scene (approach, ready room, briefing): with the cruiser title on, the title's door is the one move (src/walkoneshot.js) and the briefing plays on the centre screen instead (tests/briefscreen.mjs, tests/walkoneshot.mjs)
  await t.ev(`CAMP.flags.meetcrew = false`); // (and without the crew's intro, one step more between the briefing and the launch on the first start, as tests/walkin.mjs and tests/walkoneshot.mjs run: tests/avatarbox.mjs pins it)
  await t.ev(`walkGo(game.scene.getScene('Title'), 'start', { level: 1, mission: 0, techs: [], replay: false })`); // the way the title's Campaign door goes in: the title fades out and the WalkIn scene starts
  check('the walk starts (the WalkIn scene is active)', await (async () => { await t.run(1400); return j(`game.scene.isActive('WalkIn') && !game.scene.isActive('Title')`); })());
  const step = () => j(`(() => { const w = game.scene.getScene('WalkIn').w; return w.steps[w.i] || ''; })()`);
  for (let k = 0; k < 8 && (await step()) !== 'briefing'; k++) { await t.run(400); if ((await step()) !== 'briefing') await key('Enter'); await t.run(400); } // the approach and the ready room (stubs or the other scenes), skipped with the walk's own key
  check('the walk is on the briefing', await j(`game.scene.getScene('WalkIn').w.steps[game.scene.getScene('WalkIn').w.i]`) === 'briefing');
  await t.run(2600); await snap('1-launch');
  const beats = []; for (let i = 0; i < 5; i++) { await t.run(1200); await key('Space'); await t.run(2600); await snap('b' + (i + 2)); beats.push(await j(`game.scene.getScene('WalkIn').wbm.st.i`)); }
  check('Enter and Space go beat by beat (the walk stays on the briefing): 2 to 6', beats.join() === '1,2,3,4,5' && await j(`game.scene.getScene('WalkIn').w.steps[game.scene.getScene('WalkIn').w.i]`) === 'briefing', beats.join());
  for (let k = 0; k < 20 && (await j(`game.scene.getScene('WalkIn').wbm.st.i`)) < (await j(`game.scene.getScene('WalkIn').wbm.plan.beats.length - 1`)); k++) { await t.run(600); await key('Space'); await t.run(900); } // (mission 1.1 with the story on is the script's talk, eleven beats, not the walk-in's six: on to the last beat, whatever its number)
  await t.run(2400); await snap('b6-end');
  await key('Enter'); await t.run(700);
  const room = await j(`(() => { const s = game.scene.getScene('WalkIn'), w = s && s.w; return !!(s && w && w.steps[w.i] === 'briefroom'); })()`); // (with the room after the briefing on, CAMP.flags.briefroom since 31dae669, 12 Dec: Mission 1.1's two private lines are said in the briefing room, each waiting for Enter, then the launch: src/briefroom.js, tests/briefroom.mjs)
  check('Enter on the last beat goes on to the briefing room when its switch is on (Hale and Arjun\'s two private lines), else straight on', room === await j(`typeof briefRoomDue === 'function' && typeof briefRoomOn === 'function' && briefRoomOn() && briefRoomCan() && briefRoomDue(1, 0)`));
  if (room) { await snap('b7-room'); for (let k = 0; k < 12 && (await j(`(() => { const w = game.scene.getScene('WalkIn').w; return w && w.steps[w.i] === 'briefroom'; })()`)); k++) { await t.run(1200); await key('Enter'); await t.run(600); } }
  check('Enter on the last beat leaves the briefing (and, with the briefing room on, Enter through its two lines): the walk is on the launch (or, with the rear bay on, the flight has it: the walk is over, the Campaign in its launch), the briefing is gone', await j(`(() => { const s = game.scene.getScene('WalkIn'), w = s && s.w; if (s && s.wbm) return false; if (w && w.steps[w.i] === 'launch') return true; const c = game.scene.getScene('Campaign'); return !!(c && game.scene.isActive('Campaign') && typeof rearBayOn === 'function' && rearBayOn() && (c.mode === 'bay' || c.mode === 'play')); })()`));
  await t.run(1500); await key('Enter'); await t.run(3000); // the launch scene plays on; its own skip key (after its grace) hands off to the mission
  check('the walk ends in the mission (the Campaign scene on 1.1)', await j(`game.scene.isActive('Campaign')`));
  } finally { await t.close(); }
process.exit(bad ? 1 : 0);
