// smoke: Cinematic look (src/feat_cinema.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-cinema.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.cinema') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('cinema') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.cinema')") === 'Cinematic look' && J("campTuneDefault('cinema')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?cinema=0' }"); const a = J("campFeatureOn('cinema')"); g.run("location = { search: '?cinema=1' }"); const b = J("campFeatureOn('cinema')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.cinema') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
