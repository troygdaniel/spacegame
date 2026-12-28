// smoke: one rule says which suite starts Chrome (a "// chrome:" line in its first five lines), the runner refuses those without --chrome, and a changed file maps to the suites that read it (tools/suites.mjs)
// Twice in one night a helper ran Chrome suites by accident while the owner was at the Mac (docs/ARCH-REVIEW.md). This suite keeps that from coming back:
//   A. the tag and the truth agree: a file that reaches tests/cdp.mjs (itself or through an import) or starts a browser itself HAS the line, and a file with the line does reach one
//   B. the smoke's own node phase (tests/smoke.sh: a file with no word of cdp.mjs) holds no suite that reaches a browser
//   C. the runner: the whole node suite holds no Chrome suite, and a Chrome suite named without --chrome is refused before anything is started
//   D. the map: a changed source file gives its own suite and the always list, a changed test library gives every suite that imports it, a changed test gives itself
// Run: node tests/suitekinds.mjs   (exit code 1 on a failed check; plain Node, starts nothing)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listSuites, nodeSuites, runSuites, touchedSuites, ALWAYS } from '../tools/suites.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const L = listSuites(), names = a => a.map(s => s.file.replace('tests/', '')).join(' ');

console.log('A. the tag and the truth');
check('every file that reaches a browser says so in its first five lines: // chrome: <why>', L.filter(s => s.reaches && !s.tag).length === 0, names(L.filter(s => s.reaches && !s.tag)));
check('no file says it without reaching one', L.filter(s => s.tag && !s.reaches).length === 0, names(L.filter(s => s.tag && !s.reaches)));
check('there are Chrome suites and many more node suites (the list is not empty by a mistake of the pattern)', L.filter(s => s.chrome).length >= 40 && L.filter(s => !s.chrome && s.mark === 'smoke').length >= 600);
check('every test file is marked for the smoke (docs/SMOKE.md)', L.every(s => s.mark !== 'none'), names(L.filter(s => s.mark === 'none')));

console.log('B. the smoke\'s node phase');
const smokeNode = L.filter(s => s.mark !== 'not' && !/cdp\.mjs/.test(readFileSync(join(ROOT, s.file), 'utf8')));
check('a suite the smoke runs in its node phase never reaches a browser', smokeNode.every(s => !s.chrome), names(smokeNode.filter(s => s.chrome)));

console.log('C. the runner');
const N = nodeSuites(), chrome = L.find(s => s.chrome && s.mark === 'smoke');
check('the whole node suite holds no Chrome suite and no library', N.length >= 600 && N.every(f => { const s = L.find(x => x.file === f); return !s.chrome && s.mark === 'smoke'; }));
let said = '';
try { await runSuites([chrome.file, 'tests/hygiene.mjs'], { quiet: true }); } catch (e) { said = String(e.message); }
check('a Chrome suite without --chrome is refused by name, and nothing is run', /^REFUSED/.test(said) && said.includes(chrome.file), said);
let unknown = '';
try { await runSuites(['tests/no-such-suite.mjs'], { quiet: true }); } catch (e) { unknown = String(e.message); }
check('a name that is not a suite is an error, not a pass', /not a suite/.test(unknown), unknown);

console.log('D. the map from a changed file to its suites');
const a = touchedSuites(['src/campquiet.js']);
check('a source file: the suite that names it, and the always list', a.suites.includes('tests/campquiet.mjs') && ALWAYS.filter(f => L.some(s => s.file === f)).every(f => a.suites.includes(f)) && a.suites.length < 120, a.suites.length);
const b = touchedSuites(['tests/nodegame.mjs']);
check('a test library: every suite that imports it, straight or through another', b.suites.length >= 500 && b.suites.includes('tests/campquiet.mjs'), b.suites.length);
const c = touchedSuites(['tests/hygiene.mjs']);
check('a test: itself', c.suites.join() === 'tests/hygiene.mjs', c.suites.join());
const d = touchedSuites(['docs/CHANGING.md']);
check('a page of docs: no game suite (the check command still runs hygiene)', d.suites.length <= 5, d.suites.join());
check('node and Chrome are told apart in the answer', a.node.every(f => !L.find(s => s.file === f).chrome) && a.chrome.every(f => L.find(s => s.file === f).chrome));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
