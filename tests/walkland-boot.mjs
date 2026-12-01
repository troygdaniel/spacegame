// not in the smoke: the landing's pictures, run by hand (one Chrome, muted, through the test lock; card space-game-walkin-landing-and-loss)
// The rules are in tests/walkland.mjs. This starts the real WalkLand scene over the title with a won battle, steps the game's clock by hand and takes a picture in each phase, checks the skip key and that the
// scene hands back the reaction when it ends. Pictures go to WALKLAND_SHOTS (default ~/dev/spacegame-night/shots/walkland-*.png), never into the repository.
//   node tests/walkland-boot.mjs        exit code 1 when a check fails or the game logged an error
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
const OUT = process.env.WALKLAND_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const t = await launch('', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'walkland-' + name + '.png'), Buffer.from(r.data, 'base64')); } }; // twice: the first can be the frame before
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title');
  await t.clock();
  const start = async (extra = '') => { await t.ev(`(() => { game.scene.getScenes(true).forEach(s => s.scene.stop()); return 1; })()`); await t.run(60); return t.ev(`(() => { window.__done = null; const C = campNew(1, [], { seed: 3 }); C.carrier.hp = C.carrier.maxHp * 0.8; C.lostShips = 1; C.kills = 9; C.t = 150000; game.scene.start('WalkLand', { camp: C, P: { level: 1 }, onDone: o => { window.__done = o; } }); ${extra} return 1; })()`); };
  await start(); await t.run(100);
  check('the landing scene is running', await j(`game.scene.isActive('WalkLand')`));
  const stops = [['1-approach', 1400], ['2-glide-early', 2500], ['3-glide-late', 5000], ['4-pad-down', 6000], ['5-clamps', 7800], ['6-canopy', 8700], ['7-door', 9500]]; let at = 100;
  for (const [name, ms] of stops) { await t.run(ms - at); at = ms; await snap(name); }
  const now = await j(`(() => { const s = game.scene.getScene('WalkLand'); return { id: s.at.id, t: Math.round(s.t) }; })()`);
  check('at 9.5 s the door phase is up', now.id === 'door', JSON.stringify(now));
  await t.run(1200);
  const out = await j('window.__done');
  check('it ends by itself with the reaction handed back (hull 80 percent, one ship lost: losses)', !!out && out.skipped === false && out.reaction && out.reaction.mood === 'losses' && out.reaction.lost === 1, JSON.stringify(out));
  await start(); await t.run(700); // past the grace: a press this soon after the start is the card's key still held
  await t.key('ENTER'); await t.run(500);
  const sk = await j('window.__done'); console.log('  (skip state)', JSON.stringify(await j(`(() => { const s = game.scene.getScene('WalkLand'); return { active: game.scene.isActive('WalkLand'), leaving: s.leaving, t: Math.round(s.t) }; })()`)));
  check('Enter skips it: it is over in under a second and says skipped', !!sk && sk.skipped === true, JSON.stringify(sk));
  await t.ev(`window.walkinOn = () => false`); await start(); await t.run(600);
  const off = await j('window.__done'); console.log('  (off state)', JSON.stringify(await j(`(() => { const s = game.scene.getScene('WalkLand'); return { active: game.scene.isActive('WalkLand'), leaving: s.leaving, g: !!s.g, on: walkLandOn() }; })()`)));
  check('with the walk-in off it shows nothing and hands back at once', !!off && off.skipped === true && !(await j(`!!game.scene.getScene('WalkLand').g`)), JSON.stringify(off));
  check('no errors in the game', t.errors.length === 0, t.errors.join(' | '));
} finally { await t.close(); }
console.log(bad ? `WALKLAND BOOT FAIL (${bad})` : 'WALKLAND BOOT PASS');
process.exit(bad ? 1 : 0);
