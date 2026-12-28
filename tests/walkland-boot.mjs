// not in the smoke: the landing's pictures, run by hand (one Chrome, muted, through the test lock; card space-game-walkin-landing-and-loss)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// The rules are in tests/walkland.mjs. This runs the real walk after a win (the spine's WalkIn scene, ?walkin=1), steps the game's clock by hand and takes a picture in each phase of the landing, checks the skip key
// and that the ready room comes next with how the win went in the walk's ctx, then wins mission 1.1 for real and checks the Campaign scene's way home goes through the landing. Pictures go to WALKLAND_SHOTS
// (default ~/dev/spacegame-night/shots/walkland-*.png), never into the repository.
//   node tests/walkland-boot.mjs        exit code 1 when a check fails or the game logged an error
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
const OUT = process.env.WALKLAND_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const t = await launch('?walkin=1', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'walkland-' + name + '.png'), Buffer.from(r.data, 'base64')); } }; // twice: the first can be the frame before
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title');
  await t.clock();
  const stopAll = async () => { await t.ev(`(() => { game.scene.getScenes(true).forEach(s => s.scene.stop()); return 1; })()`); await t.run(60); };
  const startWalk = async () => { await stopAll(); await t.ev(`(() => { game.scene.start('WalkIn', { event: 'won', ctx: { level: 1, mission: 1, techs: [], reaction: { mood: 'losses', lost: 1, hullPct: 80, kills: 9, seconds: 150 } } }); return 1; })()`); };
  const cur = () => j(`(() => { const s = game.scene.getScene('WalkIn'); return s && s.w ? { id: walkId(s.w), t: Math.round(s.w.t), done: s.w.done, mood: s.w.ctx.reaction && s.w.ctx.reaction.mood, log: s.w.log.slice(-4) } : null; })()`);
  check('the walk is on with ?walkin=1', await j('walkinOn()'));
  await startWalk(); await t.run(100);
  check('after a win the walk starts with the landing', (await cur()).id === 'landing', JSON.stringify(await cur()));
  const stops = [['1-approach', 1400], ['2-glide-early', 2500], ['3-glide-late', 5000], ['4-pad-down', 6000], ['5-clamps', 7800], ['6-canopy', 8700], ['7-door', 9500]]; let at = 100;
  for (const [name, ms] of stops) { await t.run(ms - at); at = ms; await snap(name); }
  const now = await cur(); check('at 9.5 s the landing is still on, in its last second', now.id === 'landing' && now.t > 9300, JSON.stringify(now));
  await t.run(1000);
  const next = await cur(); check('after it the ready room, with how the win went in the walk (losses)', next.id === 'readyroom' && next.mood === 'losses', JSON.stringify(next));
  await startWalk(); await t.run(700); // past the spine's grace
  await t.key('ENTER'); await t.run(100);
  check('Enter skips the landing at once: the ready room is next', (await cur()).id === 'readyroom', JSON.stringify(await cur()));
  // a real win of mission 1.1 and the way home
  await stopAll();
  await t.ev(`(() => { game.scene.start('Campaign', { level: 1, mission: 0, via: 'hub', seed: 3 }); return 1; })()`); await t.run(1500);
  await t.ev(`(() => { const s = game.scene.getScene('Campaign'); s.camp.carrier.hp = s.camp.carrier.maxHp * 0.3; s.camp.lostShips = 0; campEnd(s.camp, 'won', 'transport'); return 1; })()`); await t.run(3500);
  await t.key('ENTER'); await t.run(1500); // (the card's Enter: the landing is now the cruiser's rear dock, top-down, played by the Campaign scene as its 'bay' mode, card space-game-rear-dock-topdown; the walk goes on at the ready room)
  const inBay = await j(`game.scene.getScene('Campaign').mode === 'bay'`);
  for (let i = 0; i < 30 && !(await j(`game.scene.isActive('WalkIn')`)); i++) await t.run(1000);
  const way = await cur();
  check('a won mission goes home through the landing (the rear dock) to the ready room, told the cruiser was nearly lost (close)', inBay && !!way && way.id === 'readyroom' && way.mood === 'close', JSON.stringify({ inBay, way }));
  check('no errors in the game', t.errors.length === 0, t.errors.join(' | '));
} finally { await t.close(); }
console.log(bad ? `WALKLAND BOOT FAIL (${bad})` : 'WALKLAND BOOT PASS');
process.exit(bad ? 1 : 0);
