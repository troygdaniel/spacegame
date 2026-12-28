// smoke: No screen shake (src/feat_noshake.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-noshake.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ noshake: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.noshake') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('noshake') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.noshake')") === 'No screen shake' && J("campTuneDefault('noshake')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?noshake=0' }"); const a = J("campFeatureOn('noshake')"); g.run("location = { search: '?noshake=1' }"); const b = J("campFeatureOn('noshake')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.noshake') === false);
// ---- what it does (src/noshake.js) ----
console.log('B. the camera\'s own shake');
g.run(`window.calls = []; window.Cam = function (key) { this.scene = { sys: { settings: { key } } }; }; Cam.prototype.shake = function (ms, k) { calls.push([this.scene.sys.settings.key, ms, k]); return this; };
  window.wrapped = [noShakeWrap(Cam.prototype), noShakeWrap(Cam.prototype)]; window.camC = new Cam('Campaign'); window.camW = new Cam('CampWarp'); window.camS = new Cam('Space');`);
check('a camera class is wrapped once, and the scenes of the Campaign are named (the Long Haul\'s are not)', J('wrapped')[0] === true && J('wrapped')[1] === false && J("['Campaign', 'CampWarp', 'WalkIn', 'DockFly'].every(noShakeScene)") === true && J("['Space', 'Station', 'Hyper', '', null].some(noShakeScene)") === false);
check('on: a shake asked of a Campaign camera does not happen, gives the camera back, and is counted; the Long Haul\'s camera shakes as it did', J('(() => { const n0 = NOSHAKE.stopped, a = camC.shake(90, 0.003) === camC, b = camW.shake(7000, 0.002, true) === camW; camS.shake(120, 0.006); return [a, b, NOSHAKE.stopped - n0, calls.length, calls[0]]; })()').join() === 'true,true,2,1,Space,120,0.006');
g.run("location = { search: '?noshake=0' }; calls.length = 0;");
check('?noshake=0: the same calls shake the Campaign\'s cameras with the numbers they were given', J('(() => { camC.shake(90, 0.003); camW.shake(7000, 0.002, true); return calls; })()').join() === 'Campaign,90,0.003,CampWarp,7000,0.002');
g.run("location = { search: '' };");

console.log('C. the follow\'s offset and his gun');
g.run(`campLabEnsure(); CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.G0 = { clear() { return this; }, lineStyle() { return this; }, lineBetween() { return this; }, fillStyle() { return this; }, fillCircle() { return this; } };
  window.S = { camp: C, mode: 'play', time: { now: 10000 }, hud: { mom: { nudge: null } }, add: { graphics: () => G0 }, cameras: { main: { zoom: 0.5, shake() {}, setFollowOffset() {} } } }; campJuiceReset(S); S.juiceG = G0;
  window.hit = () => { campJuiceEvent(S, { type: 'hit', x: me.x, y: me.y, id: me.id, hull: true, by: 'raider-9', side: 'foe', a: Math.PI }); S.time.now += CAMPJSHOVE.ms * CAMPJSHOVE.out; };
  window.nudge = () => { S.hud.mom.nudge = { t0: campMomentsNow(S) - CAMPMOM.nudge.ms / 2, x: 1, y: 0 }; };
  window.sum = () => { const o = campMomentsOffset(S); return [Math.round(o.x * 1000) / 1000, Math.round(o.y * 1000) / 1000]; };`);
const K = J('({ shove: CAMPJSHOVE.px * CAMPJSHOVE.gain / 0.5, nudge: CAMPMOM.nudge.px * CAMPMOM.nudge.gain / 0.5 })');
g.run("location = { search: '?noshake=0' }; S.camLead = { x: 30, y: 0 };");
const offShove = (g.run('hit();'), J('sum()')); g.run('S.time.now += 5000; S.juice.shove.sh = null;');
const offNudge = (g.run('nudge();'), J('sum()')); g.run('S.hud.mom.nudge = null;');
check('?noshake=0: a hit shoves the view and a kill nudges it, as they did (the lead of the view is added to each)', Math.abs(offShove[0] - (-30 - K.shove)) < 0.01 && Math.abs(offNudge[0] - (-30 - K.nudge)) < 0.01, [offShove, offNudge, K]);
g.run("location = { search: '' }; S.time.now += 5000;");
const onShove = (g.run('hit();'), [J('sum()'), J('campJuiceShoveOffset(S)')]); g.run('S.time.now += 5000; S.juice.shove.sh = null;');
const onNudge = (g.run('nudge();'), J('sum()')); g.run('S.hud.mom.nudge = null;');
check('on: neither is put on the view; what he steers (the lead) is still there, to the px', onShove[0].join() === '-30,0' && onShove[1] === null && onNudge.join() === '-30,0', [onShove, onNudge]);
check('on: his gun does not kick the picture the view is locked on; ?noshake=0: it does', J('noShakeRecoil()') === true && (g.run("location = { search: '?noshake=0' }"), J('noShakeRecoil()')) === false && (g.run("location = { search: '' }"), true));
check('a suite that does not ask for the switch: nothing is stopped (the old pins fly the old game)', (() => { const h = nodeGame(); return h.run('noShakeOn()') === false && h.run('noShakeNudge()') === false && h.run('noShakeStops({ scene: { sys: { settings: { key: "Campaign" } } } })') === false; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
