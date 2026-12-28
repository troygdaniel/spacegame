// smoke: feature files (src/campfeature.js, src/feat_<id>.js): a feature's own table adds its switch, panel row, words and voice rule; a taken name is refused; every feature file on the page is whole
// docs/CHANGING.md. A feature file keeps a new switch out of the five lists every branch used to edit at the same place.
//   A. the collector, on a made-up feature: the flag, the row (with the defaults filled in), the words and the voice rule are added; nothing that was there is changed; a taken flag or row is refused and listed
//   B. the one reading of a switch: the flag, the address over it, the feature's master
//   C. the harness: a feature that says harness 'off' is off in a suite that does not ask for it
//   D. every feature file of this checkout: its tag is in the features block of index.html, the block is in name order, its table is written one key a line so the tuning tool finds each
//      flag's line, its words are the content file's, no word of it is also a default of src/contenttables.js, every word has a voice rule, and nothing was refused at load
// Run: node tests/features.mjs   (exit code 1 on a failed check; plain Node)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { nodeGame, ROOT } from './nodegame.mjs';
import { findLine, FILES } from '../tools/apply-tuning.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const src = f => readFileSync(join(ROOT, f), 'utf8');

console.log('A. the collector');
{
  const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
  const before = J('[Object.keys(CAMP.flags).length, CAMP_TUNE.rows.length, Object.keys(UI_TEXT).length, VOICEPACK_FAMILIES.length, JSON.stringify(CAMP.flags).length + JSON.stringify(CAMP_TUNE.rows).length]');
  g.run(`campFeature({ id: 'zzdemo', group: 'view', master: null, harness: 'off', flags: { zzdemo: true, zzdemotwo: false }, rows: [{ id: 'zzdemo' }, { id: 'zzdemotwo' }], text: { 'camp.ui.tune.row.zzdemo': 'Demo', 'camp.zzdemo.line': 'A line' }, families: [{ re: /^camp\\.zzdemo\\./, why: 'a made-up feature: shown, never said' }] })`);
  check('the two switches are in CAMP.flags with their defaults', J('CAMP.flags.zzdemo') === true && J('CAMP.flags.zzdemotwo') === false);
  check('the two rows are at the end of the panel\'s rows: switch rows of the feature\'s group, felt at once, each naming the table its default is written in', J('CAMP_TUNE.rows.slice(-2)').every((r, i) => r.id === ['zzdemo', 'zzdemotwo'][i] && r.kind === 'flag' && r.flag === r.id && r.group === 'view' && r.when === 'now' && r.table === 'FEAT_ZZDEMO'));
  check('the panel reads them like any row: the default, and a change', J("campTuneDefault('zzdemo')") === true && J("campTuneRow('zzdemotwo').group") === 'view');
  check('the words are said, and the voice pack has a rule for the new family', J("uiText('camp.zzdemo.line')") === 'A line' && J("uiText('camp.ui.tune.row.zzdemo')") === 'Demo' && J("(voicePackFamily('camp.zzdemo.line') || {}).why") === 'a made-up feature: shown, never said');
  const after = J('[Object.keys(CAMP.flags).length, CAMP_TUNE.rows.length, Object.keys(UI_TEXT).length, VOICEPACK_FAMILIES.length]');
  check('exactly two flags, two rows, two lines and one rule more than before', after[0] === before[0] + 2 && after[1] === before[1] + 2 && after[2] === before[2] + 2 && after[3] === before[3] + 1, after.join());
  const bad0 = J('CAMP_FEATURES_BAD.length');
  g.run(`campFeature({ id: 'zzother', group: 'view', flags: { quiet: false, zzother: true }, rows: [{ id: 'quiet' }, { id: 'zzother', group: 'nosuchgroup' }], text: {}, families: [] })`);
  check('a flag and a row that are already the game\'s are refused and listed, and the game\'s own are as they were', J('CAMP_FEATURES_BAD.length') === bad0 + 3 && J('CAMP.flags.quiet') === nodeGame().run('CAMP.flags.quiet') && J("CAMP_TUNE.rows.filter(r => r.id === 'quiet').length") === 1 && J("campTuneRow('zzother')") === null, J('CAMP_FEATURES_BAD').join(' | '));
  g.run(`campFeature({ id: 'zzdemo', flags: {} })`);
  check('a feature handed over twice is refused', J('CAMP_FEATURES_BAD.length') === bad0 + 4);

  console.log('B. the one reading of a switch');
  const on = (id, search) => { g.run(`location = { search: ${JSON.stringify(search)} }`); return J(`campFeatureOn('${id}')`); };
  check('the flag by itself', on('zzdemo', '') === true && on('zzdemotwo', '') === false);
  check('the address over it: =0 off no false, =1 on yes true, a bare word is on', on('zzdemo', '?zzdemo=0') === false && on('zzdemo', '?a=1&zzdemo=off') === false && on('zzdemotwo', '?zzdemotwo=1') === true && on('zzdemotwo', '?zzdemotwo') === true && on('zzdemotwo', '?zzdemotwo=yes&b=2') === true);
  check('another word that only starts the same does not count', on('zzdemo', '?zzdemotwo=0') === true);
  check('a row of a feature needs the feature\'s own switch', on('zzdemotwo', '?zzdemotwo=1&zzdemo=0') === false);
  g.run(`campFeature({ id: 'zzunder', group: 'view', master: 'zzdemo', flags: { zzunder: true }, rows: [{ id: 'zzunder' }], text: {}, families: [] })`);
  check('a feature under a master needs the master', on('zzunder', '') === true && on('zzunder', '?zzdemo=0') === false);
  check('a switch of the game that is no feature\'s reads as its flag', on('quiet', '') === J('CAMP.flags.quiet') && on('nosuchswitch', '') === false);
  g.run("location = { search: '' }");
}

console.log('C. the harness, and D. every feature file of this checkout');
const files = readdirSync(join(ROOT, 'src')).filter(f => /^feat_[a-z0-9]+\.js$/.test(f)).sort(), html = src('index.html');
const BEGIN = '<!-- features: ', END = '<!-- /features -->', a = html.indexOf(BEGIN), b = html.indexOf(END);
const block = a >= 0 && b > a ? html.slice(html.indexOf('\n', a) + 1, b).split('\n').map(s => s.trim()).filter(Boolean) : null;
check('index.html has the features block, after the collector and the game\'s own tables', !!block && html.indexOf('src/campfeature.js') > 0 && html.indexOf('src/campfeature.js') < a && ['src/campaign.js', 'src/camptune.js', 'src/contenttables.js', 'src/voicepack.js', 'src/common.js'].every(f => html.indexOf('"' + f + '"') > 0 && html.indexOf('"' + f + '"') < html.indexOf('src/campfeature.js')));
check('the block holds one tag a feature file, in name order, and nothing else', !!block && block.join('\n') === files.map(f => `<script src="src/${f}"></script>`).join('\n'), (block || []).join(' '));
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
check('nothing was refused when the page\'s feature files loaded', J('CAMP_FEATURES_BAD').length === 0, J('CAMP_FEATURES_BAD').join(' | '));
check('every feature file handed its table over', J('CAMP_FEATURES.map(F => F.id)').slice().sort().join() === files.map(f => f.slice(5, -3)).join());
const tables = src('src/contenttables.js');
for (const f of files) {
  const id = f.slice(5, -3), T = 'FEAT_' + id.toUpperCase(), text = src('src/' + f), F = J(`(() => { const F = campFeatureOf('${id}'); return F ? { id: F.id, harness: F.harness, flags: F.flags, text: F.text, rows: F.rows } : null; })()`);
  if (!F) { check(`${id}: the file hands over a table of its own id`, false); continue; }
  check(`${id}: the tuning tool knows the file, and finds each switch on a line of its own with the default the table has`, FILES[T] === 'src/' + f && Object.keys(F.flags).every(k => { const i = findLine(text, T, ['flags', k]); return i >= 0 && new RegExp('\\b' + k + ':\\s*' + String(F.flags[k]) + '\\b').test(text.split('\n')[i].replace(/\/\/.*$/, '')); }));
  check(`${id}: every row is a switch of the file, and has its label`, F.rows.every(r => Object.prototype.hasOwnProperty.call(F.flags, r.flag || r.id) && typeof F.text['camp.ui.tune.row.' + r.id] === 'string'));
  const md = 'content/text/feat-' + id + '.md', rows = existsSync(join(ROOT, md)) ? [...src(md).matchAll(/^\| ([a-z0-9_.]+) \| (.*) \|$/gm)].filter(m => m[1] !== 'key') : [];
  check(`${id}: the words in the file are the rows of ${md}, the same`, rows.length === Object.keys(F.text).length && rows.every(m => F.text[m[1]] === m[2]), rows.length + ' rows');
  check(`${id}: no word of it is also a default of src/contenttables.js (a reused key replaces the old text)`, Object.keys(F.text).every(k => !tables.includes("'" + k + "':")));
  check(`${id}: every word has a voice rule`, Object.keys(F.text).every(k => J(`!!voicePackFamily(${JSON.stringify(k)})`)));
  if (F.harness === 'off') check(`${id}: off in a suite that does not ask for it, the table's own value in one that does`, J(`CAMP.flags.${id}`) === false && nodeGame({ [id]: 'table' }).run(`CAMP.flags.${id}`) === F.flags[id]);
}
check('the harness rule is one line for every feature (tests/nodegame.mjs reads CAMP_FEATURES, no line a feature)', /CAMP_FEATURES\.filter\(F => F\.harness === 'off'\)/.test(src('tests/nodegame.mjs')));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
