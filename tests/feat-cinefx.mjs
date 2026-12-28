// smoke: Cinematic blasts and shots (src/feat_cinefx.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-cinefx.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ cinefx: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.cinefx') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('cinefx') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.cinefx')") === 'Cinematic blasts and shots' && J("campTuneDefault('cinefx')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?cinefx=0' }"); const a = J("campFeatureOn('cinefx')"); g.run("location = { search: '?cinefx=1' }"); const b = J("campFeatureOn('cinefx')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.cinefx') === false);
// ---- the rules (src/cinefx.js): pure, so they are asked directly ----
check('what died is sized: a fighter, a leader or an ace, a bomber, a big ship, the mothership', JSON.stringify(J("[cineFxClass('raider', false, -1), cineFxClass('raider', false, 1), cineFxClass('raider', false, 2), cineFxClass('carrier', true, -1), cineFxClass('freighter', false, -1), cineFxClass('mother', true, -1), cineFxClass('pirateleader', false, 0)]")) === '[0,1,2,3,3,4,1]');
check('a bigger class is a bigger blast, a longer ship a bigger one, and none is past the cap', (() => { const a = J("[0, 1, 2, 3, 4].map(c => cineFxBoomSize(15, c))"), b = J("[cineFxBoomSize(15, 0), cineFxBoomSize(30, 0), cineFxBoomSize(9999, 4), cineFxBoomSize(0, 0), cineFxBoomSize(1, 0)]"); return a.every((v, i) => i === 0 || v > a[i - 1]) && a[0] === 1 && b[1] === 2 && b[2] <= J('CINEFX.boom.max') && b[3] === 1 && b[4] === J('CINEFX.boom.min'); })());
check('each kind of shot has its own picture, and a beam or a ladder shot keeps the game\'s', JSON.stringify(J("[cineFxBoltKind({}, null), cineFxBoltKind({ pd: true }, null), cineFxBoltKind({}, { sxBomb: true }), cineFxBoltKind({ pulse: true, homeId: 'a', lock: true }, null), cineFxBoltKind({ lock: true, homeId: 'a' }, null), cineFxBoltKind({ beam: true }, null), cineFxBoltKind({ tier: 3 }, null), cineFxBoltKind({ dead: true }, null), cineFxBoltKind(null, null)]")) === '["bolt","turret","bomb","volley","lock",null,null,null,null]');
check('a streak grows out of the gun to its length; the turret\'s is bigger, a bomb is short and fat', (() => { const a = J("[cineFxBoltSpec('bolt', 0, {}).len, cineFxBoltSpec('bolt', 0.02, {}).len, cineFxBoltSpec('bolt', 5, {}).len, cineFxBoltSpec('turret', 5, {}).len, cineFxBoltSpec('bomb', 5, {}).len, cineFxBoltSpec('bomb', 5, {}).w, cineFxBoltSpec('bolt', 5, {}).w]"); return a[0] < a[1] && a[1] < a[2] && a[2] === J('CINEFX.bolt.len') + 4 && a[3] > a[2] && a[4] < a[3] && a[5] > a[6]; })());
check('the white flash is short, and there is none with reduced motion', J("cineFxFlash(0.05, 1, false, {}).a") > 0 && J("cineFxFlash(0.05, 1, true, {}).a") === 0 && J("cineFxFlash(0.2, 1, false, {}).a") === 0);
check('the shock ring runs out and fades to nothing', (() => { const a = J("[0.05, 0.4, 1.2, 1.4].map(t => { const r = cineFxRing(t, 1, {}); return [r.r, r.a]; })"); return a[0][0] < a[1][0] && a[1][0] < a[2][0] && a[0][1] > a[1][1] && a[1][1] > a[2][1] && a[3][1] === 0; })());
check('the spread is repeatable and reads no random number of the game', J("cineFxPt(7, 3, 21) === cineFxPt(7, 3, 21) && cineFxPt(7, 3, 21) !== cineFxPt(7, 4, 21) && cineFxPt(7, 3, 21) >= 0 && cineFxPt(7, 3, 21) < 1") === true);
check('the lights list: a fixed ring, a light fades and goes off, the oldest is used again, the sink is handed each one', (() => {
  const n = J('CINEFX_LIGHTS.list.length'); g.run("cineFxLightsOff(); CINEFX_LIGHTS.i = 0; var __got = []; CINEFX.sink = function (x, y, c, k, life, rad) { __got.push([x, y, c[0], k, life, rad]); }; cineFxLight(10, 20, [255, 140, 60], 1.5, 900, 230, 1000);");
  const a = J('cineFxLightsStep(1000)'), l0 = J('CINEFX_LIGHTS.list[0]'), mid = (g.run('cineFxLightsStep(1450)'), J('CINEFX_LIGHTS.list[0].a')), end = (g.run('cineFxLightsStep(1900)'), J('[CINEFX_LIGHTS.list[0].on, CINEFX_LIGHTS.list[0].a, CINEFX_LIGHTS.n]'));
  g.run("for (var i = 0; i < CINEFX_LIGHTS.list.length + 3; i++) cineFxLight(i, 0, [1, 2, 3], 1, 500, 50, 2000); CINEFX.sink = null;");
  return n === J('CINEFX.caps.lights') && a === 1 && l0.on === true && l0.x === 10 && l0.r === 255 && l0.a === 1.5 && l0.rad === 230 && mid > 0 && mid < 1.5 && end[0] === false && end[1] === 0 && end[2] === 0 && J('CINEFX_LIGHTS.list.length') === n && J('cineFxLightsStep(2000)') === n && J('__got.length') === n + 4 && JSON.stringify(J('__got[0]')) === '[10,20,255,1.5,900,230]';
})());
check('the palette and the sun are the sampler\'s until a shared table is there, then the shared one\'s', (() => { const a = J("[cineFxPal('amber'), cineFxSun()]"); g.run("var CINE_PALETTE = { amber: [1, 2, 3] }, CINE_SUN = [0, -1];"); const b = J("[cineFxPal('amber'), cineFxPal('teal'), cineFxSun()]"); g.run('CINE_PALETTE = null; CINE_SUN = null;'); return JSON.stringify(a) === '[[255,140,60],[-0.75,-0.66]]' && JSON.stringify(b) === '[[1,2,3],[40,150,170],[-0.75,-0.66]]' /* since the merge the backdrop's CINE_LIGHT.sun is there and is asked before CINE_SUN */; })());
check('the switch needs its master', (() => { const a = J('cineFxOnRule()'); g.run('CAMP.flags.cinema = false'); const b = J('cineFxOnRule()'); g.run('CAMP.flags.cinema = true; CAMP.flags.cinefx = false'); const c = J('cineFxOnRule()'); g.run('CAMP.flags.cinefx = true'); return a === true && b === false && c === false; })());
// ---- the picture (src/cinefxdraw.js) on a scene that cannot draw (no canvas): it stays out of the way, and every hook answers "not me" ----
check('with no canvas to draw on the piece is not live and every hook says "not me"', (() => {
  g.run("var __s = { juice: { ok: true }, add: null, textures: null, camp: { t: 0, bullets: [], by: {} }, mode: 'play' }; CINEFX_PART.reset(__s);");
  return J("[__s.juice.cinefx.live, cineFxOn(__s), cineFxBlastAt(__s, 0, 0, 10, '', false), cineFxSpark(__s, null, { st: 'pull', id: 1 }, 4, 0, 0, 1, false, true), cineFxBubble(__s, null, null, 0, 0, 20, 0xffffff, 1, { hits: [] }, 0, false, 1)]").every(v => v === false);
})());
check('a shot of a scene where the piece is off gets its plain picture back, once', (() => {
  g.run("var __n = 0, __im = { _cfx: 1, setBlendMode() { __n++; return this; }, setOrigin() { return this; }, setAlpha() { return this; } };");
  return J("[cineFxBullet(__s, __im, { team: 'earth' }, 1), __im._cfx, cineFxBullet(__s, __im, { team: 'earth' }, 1), __n]").join() === 'false,0,false,1';
})());
check('with the switch off in a suite the piece is off on the hook too', nodeGame().run("typeof cineFxOnRule === 'function' && cineFxOnRule()") === false);
check('the piece runs after every piece that asks its hooks, and the quiet screen\'s is still the last of all', (() => { const ids = J('CAMPJUICE.parts.map(p => p.id)'), me = ids.indexOf('cinefx'); return me >= 0 && J('CINEFX_ASKERS').every(id => ids.indexOf(id) < me) && ids[ids.length - 1] === 'quiet' && J('cineFxAfter(CAMPJUICE.parts)') === -1; })());
check('a piece that asks its hooks and stands after it is found (the piece then steps behind it)', J("(() => { const P = [{ id: 'a' }, CINEFX_PART, { id: 'sparks' }, { id: 'quiet' }]; return [cineFxAfter(P), cineFxAfter([{ id: 'sparks' }, CINEFX_PART, { id: 'quiet' }])]; })()").join() === '2,-1');
check('with the look on the sim says the same as with it off: 900 steps of level 1, the same ships, shots and clock', (() => { const run = G => G.run("(() => { const C = campNew(1, [], { seed: 7 }); campOrder(C, 'launch'); for (let i = 0; i < 900; i++) { C.input.fire = i % 3 === 0; C.input.thrust = 1; C.input.turn = Math.sin(i / 40); campStep(C, 1 / 60); C.events.length = 0; } return JSON.stringify([C.t, C.ships.length, C.bullets.length, C.ships.map(u => [u.kind, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100)])]); })()"); const a = run(g), b = run(nodeGame()); return a === b && a.length > 200; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
