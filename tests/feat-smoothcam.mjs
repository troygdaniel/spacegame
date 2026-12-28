// smoke: Smooth camera (no pixel snapping) (src/feat_smoothcam.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-smoothcam.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ smoothcam: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.smoothcam') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('smoothcam') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.smoothcam')") === 'Smooth camera (no pixel snapping)' && J("campTuneDefault('smoothcam')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?smoothcam=0' }"); const a = J("campFeatureOn('smoothcam')"); g.run("location = { search: '?smoothcam=1' }"); const b = J("campFeatureOn('smoothcam')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.smoothcam') === false);
// ---- what it does (src/smoothcam.js) ----
g.run(`window.mk = () => { const h = {}; return { h, _cz: { main: { roundPixels: true }, bg: { roundPixels: true }, ui: { roundPixels: true } }, events: { on(n, f) { h[n] = f; }, once(n, f) { h['once:' + n] = f; }, off(n, f) { if (h[n] === f) delete h[n]; } } }; }; window.S = mk(); window.inst = smoothCamInstall(S);`);
const flags = () => J('[S._cz.main.roundPixels, S._cz.bg.roundPixels, S._cz.ui.roundPixels]').join();
check('it hooks the frame before it is drawn, and a scene with no cameras of the zoom is left alone', J('inst') === true && J("typeof S.h.prerender") === 'function' && J('smoothCamInstall({ events: { on() {}, once() {} } })') === false && J('smoothCamInstall(null)') === false);
check('on: before a frame is drawn the world\'s and the sky\'s camera do not round; the HUD\'s still does', (g.run('S.h.prerender()'), flags()) === 'false,false,true');
check('a follow that sets the rounding again (startFollow(sprite, true)) is put right before the next frame', (g.run('S._cz.main.roundPixels = true; S.h.prerender()'), flags()) === 'false,false,true');
check('switched off in the middle of a flight (?smoothcam=0): the cameras round again from the next frame, and are then left alone', (g.run("location = { search: '?smoothcam=0' }; S.h.prerender()"), flags()) === 'true,true,true' && (g.run('S._cz.main.roundPixels = false; S.h.prerender()'), flags()) === 'false,true,true');
g.run("window.S2 = mk(); smoothCamInstall(S2); S2._cz.bg.roundPixels = false; S2.h.prerender();");
check('off from the start: no camera is ever written (the game without this file)', J('[S2._cz.main.roundPixels, S2._cz.bg.roundPixels, S2._cz.ui.roundPixels]').join() === 'true,false,true');
g.run("location = { search: '' };");
check('the hook is taken off when the scene shuts down', (g.run("S.h['once:shutdown']()"), J('typeof S.h.prerender')) === 'undefined');
check('smoothCamApply says how many cameras it changed, and takes nothing for a scene', J('[smoothCamApply({ main: { roundPixels: true }, bg: { roundPixels: false } }, true), smoothCamApply({ main: { roundPixels: false } }, true), smoothCamApply(null, true)]').join() === '1,0,0');
check('a suite that does not ask for the switch has it off', nodeGame().run('smoothCamOn()') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
