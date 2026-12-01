// not in the smoke: a boot of the walk-in briefing, run by hand (one Chrome, muted, through the test lock; card space-game-walkin-briefing-map)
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
const t = await launch('', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'walkinbrief-' + name + '.png'), Buffer.from(r.data, 'base64')); } }; // twice: the first capture can be a frame behind
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
  await t.ev(`(() => { window.__sc = game.scene.getScene('Title'); window.__how = []; __sc.events.on('update', (time, delta) => walkinBriefUpdate(__sc, time, delta / 1000)); __sc.input.keyboard.on('keydown', e => walkinBriefKeyDown(__sc, e.code)); return walkinBriefOpen(__sc, 1, 0, how => __how.push(how)); })()`);
  check('the briefing opens on the stage', await j('walkinBriefIsOpen(__sc)'));
  await t.run(2500); await snap('1-launch');
  const beats = []; for (let i = 0; i < 5; i++) { await t.run(1500); await j(`walkinBriefKeyDown(__sc, 'Enter')`); await t.run(2400); await snap('b' + (i + 2)); beats.push(await j('__sc.wbm.st.i')); }
  check('Enter goes beat by beat (2 to 6)', beats.join() === '1,2,3,4,5', beats.join());
  await t.run(2200); await snap('b6-end');
  check('the last beat waits', await j('walkinBriefIsOpen(__sc)') && (await j('__how')).length === 0);
  await j(`walkinBriefKeyDown(__sc, 'Enter')`); await t.run(300);
  check('Enter on the last beat leaves ("done") and the stage is clean', (await j('__how')).join() === 'done' && !(await j('walkinBriefIsOpen(__sc)')));
  const errs = await j('(window.__errors || []).length'); check('no error in the page', errs === 0);
} finally { await t.close(); }
process.exit(bad ? 1 : 0);
