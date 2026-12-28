// smoke: Opening jump leaves Earth behind (src/feat_slipsky.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-slipsky.mjs   (exit code 1 on a failed check)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ slipsky: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.slipsky') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('slipsky') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.slipsky')") === 'Opening jump leaves Earth behind' && J("campTuneDefault('slipsky')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?slipsky=0' }"); const a = J("campFeatureOn('slipsky')"); g.run("location = { search: '?slipsky=1' }"); const b = J("campFeatureOn('slipsky')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.slipsky') === false);
// ---- what it does (src/slipsky.js, asked by src/homeskydraw.js homeSkyFrame) ----
console.log('B. the rule');
check('the home sky goes in SLIPSKY.off ms and never comes back up by this rule; the road\'s own pieces come up by the same share', J('[slipSkyFade(1, 0), slipSkyFade(1, SLIPSKY.off / 2), slipSkyFade(1, SLIPSKY.off), slipSkyFade(0.2, 5000), slipSkyFade(0, 16), slipSkyShare(1), slipSkyShare(0.25), slipSkyShare(0), slipSkyShare(-1), slipSkyShare(7)]').join() === '1,0.5,0,0,0,0,0.75,1,1,0');
check('no battle, no story, no opening jump: nothing has left', J('[slipSkyLeft(null), slipSkyLeft({}), slipSkyLeft({ m1: {} }), slipSkyLeft({ m1: { open: { phase: "off", go: null } } }), slipSkyLeft({ m1: { open: { phase: "wait", go: null } } }), slipSkyLeft({ m1: { open: { phase: "run", go: 4000 } } })]').join() === 'false,false,false,false,false,true');
console.log('C. the opening jump of the lean 1.1, flown');
const p2 = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', duel: 'table', m11lean: 'table', m11slip: 'table', slipsky: 'table' }));
const F = JSON.parse(p2.run(`(() => { try {
  location = { search: '?lab=1&preview=1', pathname: '/play/index.html' };
  const fly = (skipAt) => { const C = campNew(1, [], { seed: 1, pace: CAMP.pace.start }); campCockpitStartPilot(C); const me = C.cockpit.id, R = { first: null, goAt: null, spool: null, part: [], k: 1, kAtFull: null, kAtDrop: null, endLeft: false };
    for (let i = 0; i < 60 * 13; i++) { if (skipAt >= 0 && C.t >= skipAt * 1000 && !R.skipped) { R.skipped = m11slipSkip(C); }
      campStep(C, 1 / 60); C.events.length = 0; const O = C.m1.open, gone = slipSkyGone(C);
      if (O.phase === 'spool' && R.spool == null) R.spool = gone;
      if (gone && R.first == null) { R.first = C.t; R.goAt = O.go; }
      if (gone) R.k = slipSkyFade(R.k, 1000 / 60);
      const B = cineslipBeat(cineslipRead(C), C.t, false); if (B.tunnel >= 0.95 && R.kAtFull == null) R.kAtFull = R.k; if (B.drop > 0 && R.kAtDrop == null) R.kAtDrop = R.k;
      if (C.t > 12000) { R.endLeft = gone; R.partEnd = homeSkyPart(C); R.me = [C.by[me].x, C.by[me].y]; } }
    R.P = m1lookPlaces(C); return R; };
  const a = fly(-1), b = fly(2), c = fly(5);
  const sky = m1lookSky(a.P, a.me[0], a.me[1], 0.8), sky0 = m1lookSky(a.P, a.P.luna.x + 150, a.P.luna.y, 1);
  return JSON.stringify({ a, b, c, sky, sky0 }); } catch (x) { return JSON.stringify({ THROWS: x.message + ' ' + String(x.stack).slice(0, 300) }); } })()`));
check('the flight ran', !F.THROWS, F.THROWS);
if (!F.THROWS) {
  const a = F.a, b = F.b;
  check('through the wait and the spool the home sky stands; it starts to go on the tick of the go, not before', a.spool === false && a.first != null && Math.abs(a.first - a.goAt) <= 20, [a.spool, a.first, a.goAt]);
  check('it is gone before the tunnel is whole and long before the drop: what is in the sky as the glare clears was put there under the tunnel', a.kAtFull != null && a.kAtFull <= 0.05 && a.kAtDrop === 0, [a.kAtFull, a.kAtDrop]);
  check('after the jump it stays gone, though the mission is still in its first part (the hail has not begun): Earth does not come back at the ambush', a.endLeft === true && a.partEnd === true, [a.endLeft, a.partEnd]);
  check('Enter in the spool, before the transport is out: there is no jump, the road is flown as it was, and the home sky stays', b.skipped === true && b.first == null && b.endLeft === false, [b.skipped, b.first, b.endLeft]);
  check('Enter in the run: the party is put at the stop and the sky stays gone (it went at the go)', F.c.skipped === true && F.c.first === a.first && F.c.endLeft === true, [F.c.skipped, F.c.first, F.c.endLeft]);
  const hw = 640, hh = 360, on = q => Math.abs(q.dx) < hw + q.r && Math.abs(q.dy) < hh + q.r;
  check('what the party drops out under: the road\'s small far Earth is on the screen, whole, and the Moon\'s limb has fallen off it (at the launch the limb filled the sky)', on(F.sky.earth) && F.sky.earth.a > 0.9 && F.sky.earth.r < 60 && !on(F.sky.moon) && on(F.sky0.moon), [F.sky.earth, F.sky.moon]);
}
check('?slipsky=0: nothing has gone, whatever the jump did', (p2.run("location = { search: '?slipsky=0' }"), JSON.parse(p2.run('JSON.stringify(slipSkyGone({ m1: { open: { phase: "done", go: 4000 } } }))'))) === false);
check('a suite that does not ask for the switch has it off', nodeGame().run('slipSkyGone({ m1: { open: { phase: "done", go: 4000 } } })') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
