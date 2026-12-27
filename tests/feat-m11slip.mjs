// smoke: Mission 1.1: opens with a slip jump (src/feat_m11slip.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-m11slip.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ m11slip: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.m11slip') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('m11slip') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.m11slip')") === 'Mission 1.1: opens with a slip jump' && J("campTuneDefault('m11slip')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?m11slip=0' }"); const a = J("campFeatureOn('m11slip')"); g.run("location = { search: '?m11slip=1' }"); const b = J("campFeatureOn('m11slip')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.m11slip') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
