// not in the smoke: the mission-complete card and the lose card inside the walk-in, run by hand (one Chrome, muted, through the test lock; card space-game-walkin-landing-and-loss)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Troy: after a win the mission-complete card comes first and then the landing; after a loss the lose card keeps its Retry, which goes through the walk (the short launch) to the flight. This wins and loses
// mission 1.1 on purpose with ?walkin=1, takes a picture of each card, and follows the keys: the win card's Enter to the landing, the lose card's Enter to the flight. Pictures go to WALKLAND_SHOTS
// (default ~/dev/spacegame-night/shots/walkcards-*.png), never into the repository.
//   node tests/walkcards-boot.mjs        exit code 1 when a check fails or the game logged an error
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
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'walkcards-' + name + '.png'), Buffer.from(r.data, 'base64')); } };
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title');
  await t.clock();
  const startMission = async () => { await t.ev(`(() => { game.scene.getScenes(true).forEach(s => s.scene.stop()); return 1; })()`); await t.run(60); await t.ev(`(() => { game.scene.start('Campaign', { level: 1, mission: 0, via: 'hub', seed: 3 }); return 1; })()`); await t.run(1500); };
  const camp = () => j(`(() => { const s = game.scene.getScene('Campaign'); return s ? { mode: s.mode, result: s.camp && s.camp.result } : null; })()`);
  // WIN
  await startMission();
  await t.ev(`(() => { const s = game.scene.getScene('Campaign'); s.camp.carrier.hp = s.camp.carrier.maxHp * 0.7; s.camp.lostShips = 1; campEnd(s.camp, 'won', 'transport'); return 1; })()`); await t.run(3500);
  check('the mission-complete card is up after a win', (await camp()).mode === 'debrief', JSON.stringify(await camp()));
  await snap('1-win-card');
  await t.key('ENTER'); await t.run(1500);
  await snap('2-landing-glide'); // (the landing is the cruiser's rear dock, top-down, played by the Campaign scene itself: card space-game-rear-dock-topdown)
  const inBay = (await camp()).mode === 'bay';
  for (let k = 0; k < 30 && !(await j(`!!(game.scene.getScene('WalkIn') && game.scene.isActive('WalkIn') && game.scene.getScene('WalkIn').w)`)); k++) await t.run(1000);
  const walk = await j(`(() => { const s = game.scene.getScene('WalkIn'); return s && s.w ? { id: walkId(s.w), mood: s.w.ctx.reaction && s.w.ctx.reaction.mood } : null; })()`);
  check('Enter on the card goes to the landing (the rear dock), then the ready room, told the win had losses', inBay && !!walk && walk.id === 'readyroom' && walk.mood === 'losses', JSON.stringify({ inBay, walk }));
  // LOSS
  await startMission();
  await t.ev(`(() => { const s = game.scene.getScene('Campaign'); campEnd(s.camp, 'lost', 'carrier'); return 1; })()`); await t.run(3500);
  check('the lose card is up after a loss', (await camp()).mode === 'lost', JSON.stringify(await camp()));
  await snap('3-lose-card');
  await t.key('ENTER'); await t.run(800);
  await snap('4-retry-launch');
  for (let k = 0; k < 40 && !(await j(`game.scene.isActive('Campaign') && !game.scene.isActive('WalkIn') && !game.scene.isActive('WalkLaunch') && game.scene.getScene('Campaign').mode === 'play'`)); k++) await t.run(1000); // (the launch is the rear dock's too, played in the Campaign scene as its 'bay' mode)
  await t.run(1500);
  const fl = await camp(); check('Retry goes through the walk to the flight: the mission is flying again, no card up', !!fl && fl.mode === 'play' && !fl.result, JSON.stringify(fl));
  check('no errors in the game', t.errors.length === 0, t.errors.join(' | '));
} finally { await t.close(); }
console.log(bad ? `WALKCARDS BOOT FAIL (${bad})` : 'WALKCARDS BOOT PASS');
process.exit(bad ? 1 : 0);
