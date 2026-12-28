// smoke: Side sizes: ours bigger, enemies smaller (src/feat_sidesize.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-sidesize.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ sidesize: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.sidesize') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('sidesize') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.sidesize')") === 'Side sizes: ours bigger, enemies smaller' && J("campTuneDefault('sidesize')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?sidesize=0' }"); const a = J("campFeatureOn('sidesize')"); g.run("location = { search: '?sidesize=1' }"); const b = J("campFeatureOn('sidesize')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.sidesize') === false);
// ---- the rule (src/sidesize.js): the DRAWN sizes by side, the hit circles as they are ----
const near = (a, b) => Math.abs(a - b) < 1e-9;
const DUMP = "({ size: CAMP.size, hit: CAMP.pirateHit, len: SLOOKDRAW.len, px: Object.fromEntries(Object.keys(SLOOK.K).map(k => [k, SLOOK.K[k].px])), look: Object.fromEntries(Object.keys(CAMP_LOOK).map(k => [k, CAMP_LOOK[k].scale])) })";
const OURS = ['fighter', 'freighter', 'miner', 'patrol'], FOES = ['skiff', 'cutter', 'brute', 'tboat', 'lancer', 'raider', 'drone', 'gunship'], CAPS = ['carrier', 'pirateleader', 'mother', 'tower'];
check('two numbers, one a side: his 1.15, the enemy 0.85', J('[SIDESIZE.ours, SIDESIZE.enemy]').join() === '1.15,0.85');
check('the factor by kind: his fighter, the transport, the miner and the patrol boat his number; the pirates\' and the aliens\' small craft the enemy\'s', OURS.every(k => J(`sideSizeK('${k}')`) === 1.15) && FOES.every(k => J(`sideSizeK('${k}')`) === 0.85));
check('the capital ships and the stations are left at their size: the cruiser, the pirate leader, the mothership, the tower, and a kind nobody named', CAPS.concat(['station', 'nobody']).every(k => J(`sideSizeK('${k}')`) === 1));
const was = J(DUMP);
check('the page while it loads, a node suite and a bot keep the game\'s own tables until something that draws asks (nothing is on before the scene\'s first frame)', J('SIDESIZE.applied') === '' && J('SIDESIZE.armed') === false);
check('the scene\'s question turns it on once, and says no the second time', J('sideSizeWatch()') === true && J('sideSizeWatch()') === false && J('SIDESIZE.applied') === '1.15:0.85');
const on = J(DUMP);
const lenOf = (d, k) => (d.size[k] ? d.size[k].len : d.len[k]);
check('his small craft are drawn 1.15 times as long', OURS.every(k => near(lenOf(on, k), lenOf(was, k) * 1.15)), OURS.map(k => lenOf(on, k)).join());
check('the enemy\'s are drawn 0.85 times as long', FOES.every(k => near(lenOf(on, k), lenOf(was, k) * 0.85)), FOES.map(k => lenOf(on, k)).join());
check('the pictures\' scales and the flat look\'s lengths go by the same factor, so every look draws the same hull', OURS.concat(FOES).every(k => { const f = OURS.includes(k) ? 1.15 : 0.85; return near(on.look[k], was.look[k] * f) && near(on.px[k], was.px[k] * f); }));
check('the capital ships\' drawn numbers did not move', CAPS.every(k => on.look[k] === was.look[k] && on.px[k] === was.px[k] && lenOf(on, k) === lenOf(was, k)));
check('NO hit circle moved: the table\'s, the aliens\', and nothing else of the cruiser (mounts, bay mouth, dock distance)', Object.keys(was.size).every(k => on.size[k].hit === was.size[k].hit) && JSON.stringify(on.hit) === JSON.stringify(was.hit) && (() => { const q = "[CAMP.carrier.mounts, CAMP.bay.mouth, CAMP.bay.dockAt, CAMP.convoyOrders.slots]"; const a = JSON.stringify(J(q)); g.run('campSizeApply()'); return a === JSON.stringify(J(q)); })());
check('a second pass does not multiply twice (an N-panel size row moved, a mission\'s own sizes)', (() => { g.run('campSizeApply(); campSizeApply();'); return JSON.stringify(J(DUMP)) === JSON.stringify(on); })());
check('a size row of the N panel still works under it: the fighter at 60 is drawn 69 long, and back', (() => { const f = J('CAMPSIZE.live.fighter'); g.run("campSizeSet('fighter', 60)"); const a = J('CAMP.size.fighter.len'); g.run(`campSizeSet('fighter', ${f})`); return near(a, 69) && JSON.stringify(J(DUMP)) === JSON.stringify(on); })());
check('a number changed in the table is taken up by the next frame', (() => { g.run('SIDESIZE.ours = 1.3'); const a = J('sideSizeWatch()'), l = J('CAMP.size.fighter.len'); g.run('SIDESIZE.ours = 1.15; sideSizeWatch()'); return a === true && near(l, was.size.fighter.len * 1.3) && JSON.stringify(J(DUMP)) === JSON.stringify(on); })());
check('the switch off (the N panel, or ?sidesize=0) gives back exactly the tables as they were: 1 for all', (() => {
  g.run('CAMP.flags.sidesize = false'); const k = OURS.concat(FOES, CAPS).every(q => J(`sideSizeK('${q}')`) === 1), a = J('sideSizeWatch()'), same = JSON.stringify(J(DUMP)) === JSON.stringify(was);
  g.run('CAMP.flags.sidesize = true; sideSizeWatch()'); g.run("location = { search: '?sidesize=0' }"); const b = J('sideSizeWatch()'), same2 = JSON.stringify(J(DUMP)) === JSON.stringify(was); g.run("location = { search: '' }");
  return k && a && same && b && same2;
})());
check('a suite that does not ask for it draws the old sizes even when a scene asks', (() => { const h = nodeGame(), q = e => h.run(`JSON.stringify(${e})`); const a = q(DUMP); h.run('sideSizeWatch(); campSizeApply();'); return q(DUMP) === a && h.run('SIDESIZE.applied') === ''; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
