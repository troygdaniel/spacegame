// not in the smoke: the launch scene seen from the seat in the real game (one Chrome, muted, through the test lock; card space-game-walkin-launch, Troy 1 Dec 2026)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Starts the WalkLaunch scene the way the walk-in's sequencer does, with mission 1.1's own start data, and checks what only a browser shows (the launch out through the slot from behind the ship, then the lift to top-down; card space-game-launch-through-the-slot):
//   A  the long form: the flight is started under the picture early and HELD (paused, not drawn) while the bay, the slot and the lift play, then let go on the last frame (drawn, running), the scene ends, the cruiser at rest where mission 1.1 starts it
//   B  the short form (Retry): about 6 seconds, the same hold and release
//   C  the skip: Enter in the middle of the long form puts the flight on at once (a cut) and the scene is gone within a second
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
    await t.run(1800); // 2 s: the flight was started at 0.5 s and is held
    const held = await j(`({ made: !!${CA}.sys, paused: ${CA}.sys.isPaused(), visible: ${CA}.sys.isVisible(), top: game.scene.getScenes(true).map(s => s.scene.key).slice(-1)[0], t: ${WL}.S.t })`);
    check('at 2 s the flight is made under the picture and HELD: paused and not drawn', held.made && held.paused && !held.visible, JSON.stringify(held));
    await t.run(2600); // 4.6 s
    const mid = await j(`(() => { const f = walkLaunchFrame(${WL}.S.plan, ${WL}.S.t); return { t: ${WL}.S.t, clamp: f.clamp, wake: f.wake, x: f.x, line: f.line }; })()`);
    check('at 4.6 s the clamps are clear, the lights run down the lane and the ship has not left the pad far', mid.clamp === 1 && mid.wake > -13 && mid.x < -14, JSON.stringify(mid));
    await t.run(7600); // 12.2 s: the lift
    const lift = await j(`({ paused: ${CA}.sys.isPaused(), visible: ${CA}.sys.isVisible(), wl: game.scene.isActive('WalkLaunch'), mode: ${CA}.mode, card: !!${CA}.card })`);
    check('at 12.2 s (the lift) the picture is on and the flight is still held, no story card', lift.wl && lift.paused && !lift.visible && !lift.card, JSON.stringify(lift));
    await t.run(1200); // 13.4 s: the flight's world is up under the picture
    const up = await j(`({ visible: ${CA}.sys.isVisible(), paused: ${CA}.sys.isPaused(), sky: ${WL}.layers ? ${WL}.layers[0].alpha : null, me: ${CA}.sp[${CA}.camp.carrier.id].visible, keys: ${CA}.input.keyboard.enabled, wl: game.scene.isActive('WalkLaunch'), bodies: ${WL}.bodies && ${WL}.bodies.length, t: ${CA}.camp.t })`);
    check('at 13.4 s the flight\'s world is coming up under the picture (drawn, running, the sky of the picture fading off the flight\'s own), its keys are off, your ship\'s own sprite is out of sight (the sheet of the picture is it) and the wing is out', up.visible && !up.paused && up.sky !== null && up.sky < 1 && up.me === false && up.keys === false && up.wl && up.t > 100, JSON.stringify(up));
    await t.run(800); // 14.2 s... the picture is over
    await t.run(1000); // 15 s
    const end = await j(`({ wl: game.scene.isActive('WalkLaunch'), camp: game.scene.isActive('Campaign'), visible: ${CA}.sys.isVisible(), mode: ${CA}.mode, car: { vx: ${CA}.camp.carrier.vx, vy: ${CA}.camp.carrier.vy, rot: ${CA}.camp.carrier.rot }, road: (() => { const C = ${CA}.camp, pl = campPlaces(C.level), cv = (C.L.convoys || [])[0], a = pl && cv ? pl[cv.from] : null, b = pl && cv ? pl[cv.to] : null; return a && b ? Math.atan2(b.y - a.y, b.x - a.x) : null; })(), story: !!CAMP.flags.m1story, t: ${CA}.camp.t })`);
    check('at the end the scene is gone, the flight is drawn and in play, its keys are on and the cruiser is at rest where mission 1.1 starts it (heading 0; with the story on, along the transport road), the battle clock only a couple of seconds on', !end.wl && end.camp && end.visible && end.mode === 'play' && end.car.vx === 0 && end.car.vy === 0 && (end.car.rot === 0 || (end.story && end.road !== null && Math.abs(end.car.rot - end.road) < 1e-6)) && end.t < 4000, JSON.stringify(end));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
{ // ---- B: the short form, and C: the skip
  const { t, j } = await boot();
  try {
    console.log('B  the short form');
    await start(t, 'short'); await t.run(1500);
    check('at 1.5 s the flight is made and held', await j(`${CA}.sys.isPaused() && !${CA}.sys.isVisible() && game.scene.isActive('WalkLaunch')`));
    await t.run(5400);
    check('at 6.9 s the scene is over and the flight is running', await j(`!game.scene.isActive('WalkLaunch') && game.scene.isActive('Campaign')`));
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
    await t.ev(`CAMP.flags.rearbay = false`); // (this section is the old launch scene's hand-off from the walk: with the rear bay on, the walk's launch step ends at once and the flight plays the launch from the stern: tests/walkretry-boot.mjs and tests/rearbay.mjs)
    await t.ev(`walkGo(game.scene.getScene('Title'), 'retry', { level: 1, mission: 0, techs: [] })`); await t.run(600);
    check('the walk-in hands the screen to the launch scene (short form)', await j(`game.scene.isActive('WalkLaunch') && ${WL}.S.plan.form === 'short'`));
    await t.run(3500);
    check('the flight is held under it (made, no card) before the picture is gone', await j(`${CA}.sys.isPaused() && !${CA}.card`));
    await t.run(4000);
    check('and after it the flight goes on, the walk-in scene is gone', await j(`!game.scene.isActive('WalkLaunch') && !game.scene.isActive('WalkIn') && game.scene.isActive('Campaign') && ${CA}.mode === 'play'`));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
{ // ---- F: the real flow: the walk-in's own start (the title's Campaign door), jumped to its launch step, then the whole long form, nothing of the title through it
  const { t, j } = await (async () => { const t = await launch('?walkin=1', ROOT); const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)); await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(800); return { t, j }; })();
  try {
    console.log('F  the real flow: walkGo from the title, the walk jumped to its launch step');
    await t.ev(`CAMP.flags.rearbay = false`); // (the old launch scene's hand-off, as in E)
    await t.ev(`walkGo(game.scene.getScene('Title'), 'start', { level: 1, mission: 0, techs: [] })`); await t.run(1500);
    await t.ev(`(() => { const s = game.scene.getScene('WalkIn'); s.w.i = s.w.steps.indexOf('launch') - 1; walkNext(s.w, s.host); })()`); await t.run(600);
    check('the walk hands the screen to the launch (long form), the title is not under it', await j(`game.scene.isActive('WalkLaunch') && ${WL}.S.plan.form === 'long' && !game.scene.isActive('Title')`));
    check('the picture has an opaque ground under its sky (nothing beneath shows through)', await j(`!!${WL}.veil && ${WL}.veil.alpha === 1`));
    await t.run(8000);
    check('at 8.6 s the ground is still opaque and the flight is held', await j(`${WL}.veil.alpha === 1 && ${CA}.sys.isPaused()`));
    await t.run(7000);
    check('after the picture the flight is the player\'s, running and drawn', await j(`!game.scene.isActive('WalkLaunch') && game.scene.isActive('Campaign') && ${CA}.mode === 'play' && ${CA}.sys.isVisible()`));
    errors.push(...t.errors);
  } finally { await t.close(); }
}
console.log('D  errors');
check('the game logged no error', errors.length === 0, errors.slice(0, 4).join(' | '));
console.log(bad ? `\nWALK LAUNCH BOOT FAIL: ${bad} checks failed` : '\nWALK LAUNCH BOOT PASS');
process.exit(bad ? 1 : 0);
