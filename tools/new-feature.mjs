// A new switch in one command (docs/CHANGING.md): its own feature file, words file and test, and its script tag. No shared list is edited by hand.
//
//   node tools/new-feature.mjs <id> "<N-panel label>" [--master <id>] [--group <panel group>] [--off]
//   node tools/new-feature.mjs --remove <id>          takes the same files and the tag away again
//
//   <id>        lower-case letters and digits, starting with a letter (it is the flag CAMP.flags.<id>, the row's id and the address word ?<id>=0)
//   --master    the id of a switch that must be on for this one to count (a row under another master); the row goes in the master's group
//   --group     the panel heading (CAMP_TUNE.groups; default 'view', or the master's)
//   --off       the switch starts off (default: on)
//
// It makes: src/feat_<id>.js (the flag, the row, the label; see src/campfeature.js), content/text/feat-<id>.md (the same label, for the content pack),
// tests/feat-<id>.mjs (a starter suite, already in the smoke by its first line), one <script> tag in the features block of index.html (kept in name order,
// so two branches that each add a feature merge clean), then rebuilds and seals the content. `node tools/check.mjs` passes on the result untouched.
// Your rules then go in the feature file or a file beside it; read the switch with campFeatureOn('<id>').
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { nodeGame } from '../tests/nodegame.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const take = k => { const i = argv.indexOf('--' + k); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const flag = k => { const i = argv.indexOf('--' + k); if (i < 0) return false; argv.splice(i, 1); return true; };
const die = m => { console.error('new-feature: ' + m); process.exit(1); };
const remove = take('remove'), master = take('master'), groupArg = take('group'), off = flag('off');
const id = remove || argv[0], label = argv[1];
if (!id || !/^[a-z][a-z0-9]{1,23}$/.test(id)) die('give an id of lower-case letters and digits (2 to 24), e.g. node tools/new-feature.mjs calmhud "Calm HUD"');
const F = { src: `src/feat_${id}.js`, md: `content/text/feat-${id}.md`, test: `tests/feat-${id}.mjs` }, P = f => join(ROOT, f);
const BEGIN = '<!-- features: one tag a feature file (src/feat_<id>.js), in name order; node tools/new-feature.mjs adds the line -->', END = '<!-- /features -->';
const html = () => readFileSync(P('index.html'), 'utf8');
const tags = h => { const a = h.indexOf(BEGIN), b = h.indexOf(END); if (a < 0 || b < a) die('index.html has no features block'); return { a: a + BEGIN.length, b, list: h.slice(a + BEGIN.length, b).split('\n').map(s => s.trim()).filter(Boolean) }; };
const putTags = list => { const h = html(), t = tags(h); writeFileSync(P('index.html'), h.slice(0, t.a) + '\n' + list.slice().sort().join('\n') + (list.length ? '\n' : '') + h.slice(t.b)); };
const tag = `<script src="${F.src}"></script>`;
const seal = () => { const r = spawnSync(process.execPath, ['tools/build-content.mjs', '--seal'], { cwd: ROOT, encoding: 'utf8' }); if (r.status !== 0) die('the content build failed:\n' + r.stdout + r.stderr); };

if (remove) {
  const had = Object.values(F).filter(f => existsSync(P(f)));
  had.forEach(f => unlinkSync(P(f)));
  putTags(tags(html()).list.filter(t => t !== tag)); seal();
  console.log(`removed ${id}: ${had.join(', ') || 'no files'}, its tag, and the content is sealed again`);
  process.exit(0);
}
if (!label || label.length > 60 || /[|\n]/.test(label)) die('give the row\'s label in quotes, 60 characters at most, no | in it');
for (const f of Object.values(F)) if (existsSync(P(f))) die(f + ' is already there');
// names already taken: ask the game itself
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
if (J(`Object.prototype.hasOwnProperty.call(CAMP.flags, ${JSON.stringify(id)})`)) die(`CAMP.flags.${id} is already a switch of the game`);
if (J(`CAMP_TUNE.rows.some(r => r.id === ${JSON.stringify(id)})`)) die(`the N panel already has a row '${id}'`);
if (J(`Object.prototype.hasOwnProperty.call(UI_TEXT, 'camp.ui.tune.row.${id}')`)) die(`the words already have camp.ui.tune.row.${id}`);
const src = readFileSync(P('src/campaign.js'), 'utf8') + html();
if (new RegExp('[?&]' + id + '=').test(src)) die(`?${id}= is already an address word of the game`);
let group = groupArg || 'view';
if (master) {
  const m = J(`CAMP_TUNE.rows.find(r => r.id === ${JSON.stringify(master)}) || null`);
  if (!m || m.kind !== 'flag') die(`--master ${master}: the N panel has no switch row of that id`);
  if (!groupArg) group = m.group;
}
if (!J(`CAMP_TUNE.groups.indexOf(${JSON.stringify(group)}) >= 0`)) die(`--group ${group}: the panel's groups are ${J('CAMP_TUNE.groups').join(', ')}`);

const T = 'FEAT_' + id.toUpperCase(), q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
writeFileSync(P(F.src), `// ---------- ${label}: a feature file (src/campfeature.js says what each part is; docs/CHANGING.md how to go on from here) ----------
// The switch: CAMP.flags.${id} (${off ? 'off' : 'on'}), the row "${label}" of the N panel (group ${group}), ?${id}=0 or ?${id}=1 in the address${master ? `; it counts only while '${master}' is on too` : ''}.
// Read it with campFeatureOn('${id}'). With it off the game must be exactly the game without this file.
const ${T} = {
  id: ${q(id)},
  group: ${q(group)},
  master: ${master ? q(master) : 'null'},
  harness: 'off',                          // a node suite that has no word of it runs with it off; nodeGame({ ${id}: 'table' }) asks for the table's
  flags: {
    ${id}: ${off ? 'false' : 'true'},${' '.repeat(Math.max(1, 34 - id.length - (off ? 5 : 4)))}// ${label}
  },
  rows: [{ id: ${q(id)} }],
  text: {
    'camp.ui.tune.row.${id}': ${q(label)},
  },
  families: [],
};
campFeature(${T});
`);
writeFileSync(P(F.md), `---
type: text
---
${label} (src/feat_${id}.js): the N panel's row of its switch. The same words are the defaults in the feature file.

## Strings
| key | text |
|---|---|
| camp.ui.tune.row.${id} | ${label} |
`);
writeFileSync(P(F.test), `// smoke: ${label} (src/feat_${id}.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-${id}.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(\`  FAIL \${name}\${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}\`); } };
const g = nodeGame({ ${id}: 'table'${master ? `, ${master}: 'table'` : ''} }), J = e => JSON.parse(g.run(\`JSON.stringify(\${e}) ?? 'null'\`));

check('the switch is in the table with its default', J('CAMP.flags.${id}') === ${off ? 'false' : 'true'});
check('the N panel has its row, in its group, with its words', J("(campTuneRow('${id}') || {}).group") === ${q(group)} && J("uiText('camp.ui.tune.row.${id}')") === ${q(label)} && J("campTuneDefault('${id}')") === ${off ? 'false' : 'true'});
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?${id}=0' }"); const a = J("campFeatureOn('${id}')"); g.run("location = { search: '?${id}=1' }"); const b = J("campFeatureOn('${id}')"); g.run("location = { search: '' }"); return a === false && b === ${master ? `J("campFeatureOn('${master}')")` : 'true'}; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.${id}') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? \`\\n\${failed} failed\` : '\\nall passed');
process.exit(failed ? 1 : 0);
`);
putTags(tags(html()).list.concat([tag]));
seal();
console.log(`made ${Object.values(F).join(', ')}; one tag in index.html; content sealed.\nNext: node tools/check.mjs   then write the rule (read the switch with campFeatureOn('${id}')) and its checks in ${F.test}.`);
