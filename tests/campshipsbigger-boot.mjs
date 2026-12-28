// not in the smoke: a look at the Campaign's ships at three zooms, run by hand (one Chrome, muted, through the test lock; card space-game-ships-bigger)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// The rule is tests/campshipsbigger.mjs (plain Node). This boots the real game once (level 1) and reads what the scene DRAWS: at the default zoom (0.335) the cruiser's hull is 52 px long on the screen and a fighter's 16 (3.25 times: card space-game-ships-bigger-proportions) (the hull: CAMP.size.len times the zoom times how many times the picture is drawn up); zoomed all the way out
// they are the same (they do not shrink); zoomed in to 1.6 they are their own size (the flat-cut pictures 104 and 28 wide, the hulls and 3 px of rim room each side; today's 110 and 26 with ?shiplook=0), nothing held up. A picture is taken at each (twice: the first capture after a step can be a frame behind).
//   node tests/campshipsbigger-boot.mjs
// Pictures go to the folder in SHIPS_SHOTS (default ~/dev/spacegame-night/shots/ships-*.png), never into the repository. Exit code 1 when a check fails or the game logged an error.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
const OUT = process.env.SHIPS_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const snap = async (t, name) => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, 'ships-' + name + '.png'), Buffer.from(r.data, 'base64')); await t.run(60); } };
const t = await launch('?campaign=1&shiplook=1&look3d=0', ROOT); // ?look3d=0: the 3D look is ON with no address (card space-game-chatter-look3d-default-on) and this test is of the flat sizes; the new ship look is the game's look (card space-game-ship-look-default-on): the boot helper would add shiplook=0 (today\'s pictures) to an address that does not name it
try {
  const SC = `game.scene.getScene('Campaign')`, j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  await t.waitFor(`!!(window.game && game.scene.isActive('Campaign'))`, 15000, 'the Campaign scene'); await t.clock(); await t.run(700);
  for (let i = 0; i < 8 && (await j(`${SC}.mode`)) !== 'play'; i++) { await t.send('Input.dispatchKeyEvent', { type: 'keyDown', windowsVirtualKeyCode: 13, code: 'Enter', key: 'Enter' }); await t.run(40); await t.send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: 13, code: 'Enter', key: 'Enter' }); await t.run(340); }
  check('the battle is on', (await j(`${SC}.mode`)) === 'play');
  await t.run(1500);
  // how long a ship's picture is on the screen, along its length (px): the sprite's own display width times the camera's zoom
  const onScreen = kind => j(`(() => { const s = ${SC}, z = s.cameras.main.zoom, u = s.camp.ships.find(q => q.kind === '${kind}' && q.hp > 0), sp = u && s.sp[u.id]; return u && sp ? { z, len: CAMP.size['${kind}'].len * z * (sp._k || 1), own: sp.displayWidth / (sp._k || 1), k: sp._k || 1 } : null; })()`);
  const at = async (zoom, name) => { await t.ev(`(() => { CAMZOOM.want = ${zoom}; return 1; })()`); await t.run(2200); const c = await onScreen('carrier'), f = await onScreen('fighter'); await snap(t, name); return { c, f }; };
  const CARL = await j(`CAMP.size.carrier.len`), FIGL = await j(`CAMP.size.fighter.len`);
  const d = await at(0.335, 'default');
  const trueLen = (o, kind) => o && Math.abs(o.len - o.z * (kind === 'carrier' ? CARL : FIGL)) < 0.5;
  check('at the default zoom they are TRUE size (card space-game-ships-true-scale-zoom: nothing is held up to a floor): factor 1, the cruiser is its length times the zoom and a fighter its own, the cruiser the longer', d.c && d.f && d.c.k === 1 && d.f.k === 1 && trueLen(d.c, 'carrier') && trueLen(d.f, 'fighter') && d.c.len > d.f.len, JSON.stringify([d, CARL, FIGL]));
  const far = await at(0.0001, 'far');
  check('zoomed all the way out they SHRINK with it (the least sizes were taken out: a quiet chevron marks a ship under 8 px): factor 1 and the length times the zoom, far under the default', far.c && far.f && far.c.k === 1 && far.f.k === 1 && trueLen(far.c, 'carrier') && trueLen(far.f, 'fighter') && far.c.len < d.c.len / 5 && far.c.z < 0.2, JSON.stringify([far, CARL, FIGL]));
  const near = await at(1.6, 'close'), want = await j(`({ c: slookSize('carrier')[0] * slookScale('carrier'), f: slookSize('fighter')[0] * slookScale('fighter'), hc: CAMP.size.carrier.len, hf: CAMP.size.fighter.len })`);
  check('zoomed in to 1.6 they are their own size, nothing held up: the flat-cut pictures are the hull and 3 px of rim room each side (the hull is CAMP.size: the cruiser 180 long now; the picture is a whole number of its own pixels, so its rim is 3 px each side within 1 percent of the hull)', near.c && near.f && Math.abs(near.c.own - want.c) < 0.5 && Math.abs(near.f.own - want.f) < 0.5 && Math.abs(want.c - (want.hc + 6)) < 1 + want.hc / 100 && Math.abs(want.f - (want.hf + 6)) < 1 + want.hf / 100 && near.c.k === 1 && near.f.k === 1, JSON.stringify([near, want]));
  check('the game logged no error', t.errors.length === 0, t.errors.join(' | '));
} catch (e) { console.log('  FAIL the look stopped: ' + (e && e.message)); bad++; }
finally { await t.close(); }
console.log(bad ? `\nSHIPS LOOK FAIL (${bad})` : '\nSHIPS LOOK PASS');
process.exit(bad ? 1 : 0);
