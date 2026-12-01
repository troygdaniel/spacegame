// not in the smoke: the launch scene seen from the seat in the real game (one Chrome, muted, through the test lock; card space-game-walkin-launch, Troy 1 Dec 2026)
// Starts the WalkLaunch scene the way the walk-in's sequencer does, with mission 1.1's own start data, and checks what only a browser shows:
//   A  the long form: the lane's lights come on, the clamps let go, the flight is started under the picture with no story card and no black veil, the picture fades off it, the scene ends, the cruiser is at rest where mission 1.1 starts
//   B  the short form (Retry): about 5 seconds, the same hand-over
//   C  the skip: Enter in the middle of the long form puts the flight under at once and the picture is off it within a second
//   D  the game logged no error
//   node tests/walklaunch-boot.mjs
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const WL = `game.scene.getScene('WalkLaunch')`, CA = `game.scene.getScene('Campaign')`;
const boot = async () => {
  const t = await launch('', ROOT);
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(800);
  return { t, j };
};
const start = (t, form) => t.ev(`game.scene.start('WalkLaunch', { form: ${JSON.stringify(form)}, go: { level: 1, mission: 0, via: 'hub' } })`);
const key = async (t, code, vk) => { await t.send('Input.dispatchKeyEvent', { type: 'keyDown', windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key: code === 'Enter' ? 'Enter' : ' ' }); await t.run(60); await t.send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key: code === 'Enter' ? 'Enter' : ' ' }); };
const errors = [];
{ // ---- A: the long form
  const { t, j } = await boot();
  try {
    console.log('A  the long form');
    await start(t, 'long'); await t.run(200);
    check('the scene is on and the flight is not yet', await j(`game.scene.isActive('WalkLaunch') && !game.scene.isActive('Campaign')`));
    await t.run(4400);
    const mid = await j(`({ wake: ${WL}.S.t, canopy: walkLaunchFrame(${WL}.S.plan, ${WL}.S.t).canopy, wakeLen: walkLaunchFrame(${WL}.S.plan, ${WL}.S.t).wake })`);
    check('at 4.6 s the canopy is down and the lights are running down the lane', mid.canopy === 1 && mid.wakeLen > 20, JSON.stringify(mid));
    await t.run(5300); // 9.9 s: the flight is under
    const under = await j(`({ camp: game.scene.isActive('Campaign'), mode: ${CA}.mode, card: !!${CA}.card, fade: ${CA}.cameras.main.fadeEffect.isRunning, top: game.scene.getScenes(true).map(s => s.scene.key).slice(-1)[0] })`);
    check('at 9.9 s the flight is under the picture, in play (no story card), and the picture is on top', under.camp && under.mode === 'play' && !under.card && under.top === 'WalkLaunch', JSON.stringify(under));
    await t.run(700); // 10.6 s: the picture is fading
    const fading = await j(`({ veil: ${CA}.cameras.main.fadeEffect.isRunning || ${CA}.cameras.main.fadeEffect.progress < 1 && ${CA}.cameras.main.fadeEffect.isRunning, t: ${WL}.S.t })`);
    check('the flight\'s own fade-in from black is over before the picture starts to fade (no black frame)', fading.veil === false, JSON.stringify(fading));
    await t.run(1800); // 12.4 s
    const end = await j(`({ wl: game.scene.isActive('WalkLaunch'), camp: game.scene.isActive('Campaign'), mode: ${CA}.mode, car: { vx: ${CA}.camp.carrier.vx, vy: ${CA}.camp.carrier.vy, rot: ${CA}.camp.carrier.rot, x: ${CA}.camp.carrier.x, y: ${CA}.camp.carrier.y }, t: ${CA}.camp.t })`);
    check('at the end the scene is gone, the flight is in play and the cruiser is at rest where mission 1.1 starts it (heading 0)', !end.wl && end.camp && end.mode === 'play' && end.car.vx === 0 && end.car.vy === 0 && end.car.rot === 0 && end.t < 20000, JSON.stringify(end));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
{ // ---- B: the short form, and C: the skip
  const { t, j } = await boot();
  try {
    console.log('B  the short form');
    await start(t, 'short'); await t.run(3500);
    check('at 3.5 s the flight is under (the hand-over is at 3.3 s)', await j(`game.scene.isActive('Campaign') && ${CA}.mode === 'play'`));
    await t.run(1800);
    check('at 5.3 s the scene is over and the flight goes on', await j(`!game.scene.isActive('WalkLaunch') && game.scene.isActive('Campaign')`));
    console.log('C  the skip');
    await t.ev(`game.scene.stop('Campaign')`); await t.run(300);
    await start(t, 'long'); await t.run(3000);
    await key(t, 'Enter', 13); await t.run(250);
    check('Enter at 3 s puts the flight under at once', await j(`game.scene.isActive('Campaign') && ${CA}.mode === 'play'`));
    await t.run(900);
    check('and the picture is off the flight within a second', await j(`!game.scene.isActive('WalkLaunch')`));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
{ // ---- E: through the walk-in (the retry: the launch alone, in its short form)
  const { t, j } = await (async () => { const t = await launch('?walkin=1', ROOT); const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)); await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(800); return { t, j }; })();
  try {
    console.log('E  through the walk-in: a retry plays the launch in its short form, then the flight');
    await t.ev(`walkGo(game.scene.getScene('Title'), 'retry', { level: 1, mission: 0, techs: [] })`); await t.run(600);
    check('the walk-in hands the screen to the launch scene (short form)', await j(`game.scene.isActive('WalkLaunch') && ${WL}.S.plan.form === 'short'`));
    await t.run(4000);
    check('the flight is under it (in play, no card) before the picture is gone', await j(`game.scene.isActive('Campaign') && ${CA}.mode === 'play' && !${CA}.card`));
    await t.run(1500);
    check('and after it the flight goes on, the walk-in scene is gone', await j(`!game.scene.isActive('WalkLaunch') && !game.scene.isActive('WalkIn') && game.scene.isActive('Campaign') && ${CA}.mode === 'play'`));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
console.log('D  errors');
check('the game logged no error', errors.length === 0, errors.slice(0, 4).join(' | '));
console.log(bad ? `\nWALK LAUNCH BOOT FAIL: ${bad} checks failed` : '\nWALK LAUNCH BOOT PASS');
process.exit(bad ? 1 : 0);
