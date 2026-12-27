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
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
