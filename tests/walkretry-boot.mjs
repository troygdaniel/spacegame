// not in the smoke: five Retries in a row leave nothing over (one Chrome, muted, through the test lock; card space-game-walkin-landing-and-loss)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Troy: after a LOSS, Retry goes straight back in, "clean five times in a row". tests/walkland.mjs proves the simulation starts from the same state each time; this proves the SCENE does: it loses mission 1.1 on
// purpose, presses Enter on the lose card, and after each of the five Retries counts what the scene holds (its objects, tweens, timers, labels) and looks at the battle's start. Every Retry must look like the first.
//   node tests/walkretry-boot.mjs                 the Retry as it is with the walk-in off
//   WALKIN=1 node tests/walkretry-boot.mjs        the Retry through the walk-in (the short launch, about 5 s, between the lose card and the flight)
// Exit code 1 when a check fails or the game logged an error.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const WALK = process.env.WALKIN === '1';
const t = await launch(WALK ? '?walkin=1' : '', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title');
  await t.clock();
  await t.ev(`(() => { game.scene.getScenes(true).forEach(s => s.scene.stop()); game.scene.start('Campaign', { level: 1, mission: 0, via: 'hub', seed: 3 }); return 1; })()`);
  await t.run(1500);
  const state = () => j(`(() => { const s = game.scene.getScene('Campaign'), C = s.camp; return { mode: s.mode, result: C.result || null, t: Math.round(C.t / 100), hp: Math.round(C.carrier.hp), kills: C.kills, lost: C.lostShips | 0,
    objs: s.children.list.length, tweens: s.tweens.getTweens().length, timers: s.time._active ? s.time._active.length : -1, labels: (s.placeLabels || []).length + (s._wl || []).length, card: !!s.card, panel: !!s.panel }; })()`);
  const lose = async () => { await t.ev(`(() => { const s = game.scene.getScene('Campaign'); campEnd(s.camp, 'lost', 'carrier'); return 1; })()`); await t.run(3500); };
  const seen = [];
  for (let i = 0; i < 5; i++) {
    await lose();
    const lost = await state(); check('try ' + (i + 1) + ': the mission is lost and the lose card is up', lost.mode === 'lost' && lost.result === 'lost', JSON.stringify(lost));
    await t.key('ENTER'); await t.run(1800);
    if (WALK) { for (let k = 0; k < 14 && !(await j(`game.scene.isActive('Campaign') && !game.scene.isActive('WalkIn') && !game.scene.isActive('WalkLaunch')`)); k++) await t.run(1000); await t.run(1500); } // the short launch plays, then the flight
    const s = await state(); seen.push(s);
    check('Retry ' + (i + 1) + ': back in the flight, no card, the cruiser whole, nothing killed or lost yet', s.mode === 'play' && !s.result && !s.card && s.hp >= 590 && s.kills === 0 && s.lost === 0, JSON.stringify(s));
  }
  const a = seen[0]; const same = seen.every(s => s.objs === a.objs && s.labels === a.labels && Math.abs(s.tweens - a.tweens) <= 2 && Math.abs(s.timers - a.timers) <= 3);
  check('all five Retries hold the same number of objects, labels, tweens and timers as the first (nothing piles up)', same, JSON.stringify(seen.map(s => [s.objs, s.labels, s.tweens, s.timers])));
  check('no errors in the game', t.errors.length === 0, t.errors.join(' | '));
} finally { await t.close(); }
console.log(bad ? `WALKRETRY BOOT FAIL (${bad})` : 'WALKRETRY BOOT PASS');
process.exit(bad ? 1 : 0);
