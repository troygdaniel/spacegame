// smoke: Cinematic slip drive (src/feat_cineslip.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-cineslip.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ cineslip: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.cineslip') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('cineslip') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.cineslip')") === 'Cinematic slip drive' && J("campTuneDefault('cineslip')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?cineslip=0' }"); const a = J("campFeatureOn('cineslip')"); g.run("location = { search: '?cineslip=1' }"); const b = J("campFeatureOn('cineslip')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.cineslip') === false);
// ---- the feature's own checks: the pure half of src/cineslip.js (the drawing is seen in Chrome: docs/night/cinema-27dec/slip/) ----
const RUN = "{ t: 0, by: {}, cues: {}, carrier: { id: 'c', hp: 1 }, m1: { slip: { phase: 'run', at: 0, go: 3400, ang: 0.5, ids: ['c'], plan: { up: 4, hold: 4, down: 4.6, total: 12.6, V: 1000, D: 8300 } } } }";
const beat = (ms, still = false, C = RUN) => J(`(() => { const C = ${C}; C.t = ${ms}; const B = cineslipBeat(cineslipRead(C), C.t, ${still}); return Object.assign({}, B); })()`);
check('a battle with no slip has nothing to draw, and so has no battle at all', J("cineslipRead({ m1: {} }) === null && cineslipRead(null) === null && cineslipBeat(null, 0, false).over === true"));
check('the run the sim has is read off it: the curve\'s three times, the heading, the party', (() => { const R = J(`Object.assign({}, cineslipRead(${RUN}))`); return R.up === 4 && R.hold === 4 && R.down === 4.6 && R.total === 12.6 && R.ang === 0.5 && R.go === 3400 && R.open === false && R.lead === 'c'; })());
check('SPOOL: before the go the beat is the spool and it gathers from 0 to 1; no tunnel, no flash', (() => { const a = beat(100, false, RUN.replace('go: 3400', 'go: null').replace("'run'", "'spool'")), b = beat(3300, false, RUN.replace('go: 3400', 'go: null').replace("'run'", "'spool'")); return a.beat === 'spool' && b.beat === 'spool' && a.spool < 0.05 && b.spool > 0.95 && b.tunnel === 0 && b.punch === 0 && b.drop === 0 && !a.over; })());
const tP = 3400 + 0.363 * 4 * 1000, tD = 3400 + (8 + 0.637 * 4.6) * 1000;
check('PUNCH: the flash is whole at the moment the speed has reached 0.3 of its top, and a ring is born there', (() => { const b = beat(tP + 1); return b.beat === 'punch' && b.punch > 0.98 && Math.abs(b.sp - 0.3) < 0.01 && b.ringP >= 0 && b.ringP < 0.01 && b.ringD < 0; })(), JSON.stringify(beat(tP + 1)));
check('SLIP: at speed the tunnel is whole, the flash is gone, the way gone grows', (() => { const a = beat(3400 + 5000), b = beat(3400 + 7000); return a.beat === 'slip' && a.tunnel === 1 && a.sp === 1 && a.punch < 0.01 && b.s - a.s === 2000; })());
check('DROP: at 0.3 of the top speed on the way down the tunnel snaps shut (gone in a quarter of a second), the flash is whole and a ring is born', (() => { const a = beat(tD - 40), b = beat(tD + 1), c = beat(tD + 250); return a.tunnel > 0.03 && a.drop === 0 && b.beat === 'drop' && b.drop > 0.98 && b.ringD >= 0 && c.tunnel < a.tunnel * 0.2 && c.drop < 0.5; })(), JSON.stringify([beat(tD - 40), beat(tD + 250)]));
check('THE QUIET, and then nothing: the beat is quiet from 1.1 s after the drop and over ' + J('CINESLIP.after') + ' s after it', (() => { const a = beat(tD + 1500), b = beat(tD + J('CINESLIP.after') * 1000 + 50); return a.beat === 'quiet' && a.drop < 0.01 && !a.over && b.over === true; })());
check('REDUCED MOTION: no flash above a soft glow, no rings, at any moment', [tP + 1, 3400 + 5000, tD + 1, tD + 300].every(ms => { const b = beat(ms, true); return b.punch <= 0.3 && b.drop <= 0.3 && b.ringP < 0 && b.ringD < 0; }));
check('ENTER: a run cut short has its drop where it was cut, and no punch it never reached', (() => { const C = RUN.replace("'run'", "'done'").replace('cues: {}', 'cues: { slipend: 3900 }'), b = beat(3950, false, C), c = beat(3900 + 3000, false, C); return b.beat === 'drop' && b.drop > 0.8 && b.punch === 0 && b.ringP < 0 && c.over === true; })());
check('a streak comes from far ahead and runs back past the party: further from the point ahead as the road is gone, longer the faster, inside the fan', (() => { const q = J("[0, 600, 1200].map(tr => Object.assign({}, cineslipStreak(3, tr, 1)))"), slow = J("Object.assign({}, cineslipStreak(3, 0, 0.1))"); const d = p => Math.hypot(p.x - J('CINESLIP.far'), p.y); return d(q[1]) > d(q[0]) && q[0].len > slow.len * 3 && q.every(p => p.a >= 0 && p.a <= 1 && d(p) >= J('CINESLIP.near') - 1); })());
check('the shared look is read by its global name (CINE_LOOK) when the backdrop part is there, else the sampler\'s own numbers', J("(() => { const a = cineslipCol('tealLight'); globalThis.CINE_LOOK = { tealLight: [1, 2, 3] }; const b = cineslipCol('tealLight'), c = cineslipCol('wisp'); delete globalThis.CINE_LOOK; return a === 0x80cecc && b === 0x010203 && c === 0x2e96a0; })()"));
check('in node there is no scene, so this file owns nothing and the old picture would be drawn', J("cineslipOwns(null) === false && cineslipOwns({ juice: { ok: true } }) === false"));
check('with the master switch off it is off', (() => { g.run("location = { search: '?cinema=0' }"); const a = J("cineslipOn()"); g.run("location = { search: '' }"); return a === false && J('cineslipOn()') === true; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
