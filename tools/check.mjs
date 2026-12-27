// THE ONE CHECK before a hand-in (docs/CHANGING.md). Runs, in order, what every change needs and prints one pass/fail table and the time.
//
//   node tools/check.mjs                 what is uncommitted (or, with a clean tree, the last commit)
//   node tools/check.mjs --since REF     everything changed since REF (a branch's base, a tag)
//   node tools/check.mjs --all           the same, and the WHOLE node suite in place of the touched suites
//   node tools/check.mjs --jobs N        how many suites at once (default: half the cores, 2 to 8)
//   node tools/check.mjs --chrome        also the touched suites that start Chrome, one at a time, and only when the Mac has been idle 15 minutes
//                                        and no headless Chrome runs (tools/suites.mjs refuses otherwise). Never needed for a rule; only for a picture.
//   node tools/check.mjs --json FILE     the table as JSON
//
// Steps: 1 node --check on every changed .js and .mjs   2 the content build is what is committed   3 hygiene   4 the voice pack's rules
//        5 the economy simulator's pins   6 the smoke list (every test file says what it is)   7 the suites that read the changed files (tools/suites.mjs touched)
// It never starts a browser unless --chrome is given. Exit code 1 when a step fails.
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listSuites, changedFiles, touchedSuites, nodeSuites, runSuites, defaultJobs } from './suites.mjs';

const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; };
const has = k => argv.includes('--' + k);
const t0 = Date.now(), rows = [];
const step = (name, fn) => { const t = Date.now(); let ok = false, note = ''; try { const r = fn(); ok = r.ok; note = r.note || ''; } catch (e) { note = String(e.message).split('\n')[0]; } rows.push({ step: name, ok, seconds: Math.round((Date.now() - t) / 100) / 10, note }); return ok; };
const sh = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, env: Object.assign({}, process.env, { LONGHAUL_LEDGER: 'off' }) }); return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') }; };
const lastFail = out => out.split('\n').filter(l => /FAIL|Error|not ok|differs|missing/i.test(l)).slice(0, 3).join(' | ').slice(0, 300);

const ch = changedFiles(ROOT, opt('since'));
const code = ch.files.filter(f => /\.(js|mjs)$/.test(f) && existsSync(join(ROOT, f)) && f !== 'phaser.min.js');
console.log(`check: ${ch.files.length} file(s) changed since ${ch.since}`);

step(`node --check on ${code.length} changed file(s)`, () => { const bad = code.filter(f => !sh(process.execPath, ['--check', f]).ok); return { ok: !bad.length, note: bad.join(' ') }; });
step('content build is what is committed (build-content --check)', () => { const r = sh(process.execPath, ['tools/build-content.mjs', '--check']); return { ok: r.ok, note: r.ok ? '' : 'run node tools/build-content.mjs --seal   ' + lastFail(r.out) }; });
step('hygiene (no keys, addresses or personal paths)', () => { const r = sh(process.execPath, ['tests/hygiene.mjs']); return { ok: r.ok, note: r.ok ? '' : lastFail(r.out) }; });
step('voice pack: every content key has a family rule', () => { const r = sh(process.execPath, ['tests/voicepack.mjs']); return { ok: r.ok, note: r.ok ? '' : lastFail(r.out) }; });
step('economy simulator pins (economy-sim check)', () => { const r = sh(process.execPath, ['tools/economy-sim.mjs', 'check']); return { ok: r.ok, note: r.ok ? '' : lastFail(r.out) }; });
step('smoke list: every test file says what it is (the rule of bash tests/smoke.sh --list)', () => { const L = listSuites(), un = L.filter(x => x.mark === 'none').map(x => x.file); return { ok: !un.length, note: un.length ? 'no // smoke: line: ' + un.join(' ') : L.filter(x => x.mark !== 'not').length + ' tests' }; });

const touched = touchedSuites(ch.files, { since: ch.since });
const done = new Set(['tests/hygiene.mjs', 'tests/voicepack.mjs']);       // already run above
let list = (has('all') ? nodeSuites() : touched.node).filter(f => !done.has(f));
const browser = has('chrome') ? touched.chrome : [];
const jobs = Number(opt('jobs')) || defaultJobs();
let results = [], refused = '';
const t1 = Date.now();
try { results = await runSuites(list, { jobs }); } catch (e) { refused = String(e.message); }
const bad = results.filter(r => !r.ok);
rows.push({ step: has('all') ? `the whole node suite (${list.length} suites, ${jobs} at once)` : `touched node suites (${list.length} of ${nodeSuites().length}, ${jobs} at once)`, ok: !bad.length && !refused, seconds: Math.round((Date.now() - t1) / 100) / 10, note: refused || bad.map(b => b.file.replace(/^tests\/|\.mjs$/g, '')).join(' ') });
if (browser.length) {
  const t2 = Date.now(); let r2 = [], no = '';
  try { r2 = await runSuites(browser, { chrome: true }); } catch (e) { no = String(e.message); }
  results = results.concat(r2);
  rows.push({ step: `touched Chrome suites (${browser.length}, one at a time)`, ok: !no && r2.every(r => r.ok), seconds: Math.round((Date.now() - t2) / 100) / 10, note: no || r2.filter(r => !r.ok).map(b => b.file).join(' ') });
} else if (touched.chrome.length) rows.push({ step: `touched Chrome suites: ${touched.chrome.length} NOT RUN (no --chrome)`, ok: true, seconds: 0, note: touched.chrome.map(f => f.replace(/^tests\/|\.mjs$/g, '')).slice(0, 8).join(' ') + (touched.chrome.length > 8 ? ' ...' : '') });

console.log('');
for (const r of rows) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${String(r.seconds).padStart(6)} s  ${r.step}${r.note ? '   [' + r.note + ']' : ''}`);
for (const b of results.filter(r => !r.ok)) console.log(`\n== FAIL ${b.file} (${b.seconds} s)\n${b.tail}`);
const failed = rows.filter(r => !r.ok).length, secs = Math.round((Date.now() - t0) / 1000);
console.log(`\n${failed ? 'CHECK FAIL: ' + failed + ' step(s)' : 'CHECK PASS'} in ${secs} s`);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify({ since: ch.since, files: ch.files, seconds: secs, steps: rows, suites: results, why: touched.why }, null, 1));
process.exit(failed ? 1 : 0);
