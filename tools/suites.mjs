// The test suites as one list: which are plain Node and which start Chrome, a runner that runs many at once, and the map from a changed file to the suites that read it.
// docs/CHANGING.md says how to use it; tools/check.mjs is the one command built on it.
//
//   node tools/suites.mjs list [--json]            every tests/*.mjs: node or chrome, in the smoke or not
//   node tools/suites.mjs run --all [--jobs N]     the whole NODE suite, N at once (default: half the cores, at least 2, at most 8)
//   node tools/suites.mjs run tests/a.mjs b ...    those suites (a bare name is tests/<name>.mjs)
//   node tools/suites.mjs touched [--since REF] [files...]   the suites that read the changed files (default: what is uncommitted, else the last commit)
//   ... --json FILE                                the result as JSON (run: [{ file, ok, seconds, tail }]; touched: { files, suites, why })
//   ... --chrome                                   run may also take suites that start Chrome. Without the word a Chrome suite is REFUSED, by name.
//
// ONE RULE SAYS WHICH SUITE STARTS CHROME: a line `// chrome: <why>` in the first five lines of the file. tests/suitekinds.mjs fails when a file that
// reaches tests/cdp.mjs (itself or through an import) or starts a browser itself has no such line, or when a file that has the line does neither.
// This runner trusts neither alone: a suite is Chrome when it has the line OR is found to reach Chrome.
// With --chrome it still refuses unless the Mac has been idle 15 minutes and no headless Chrome is running (the owner may be playing), and runs them one at a time.
import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir, cpus } from 'node:os';
import { createHash } from 'node:crypto';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (root, f) => readFileSync(join(root, f), 'utf8');
export const CHROME_TAG = /^\/\/ chrome: \S/m;
const MARK = /^\/\/ (smoke FULL=1|smoke|not in the smoke): (.*)$/m;
const IMPORT = /(?:from\s*|import\s*\(?\s*)['"](\.\.?\/[\w./-]+\.mjs)['"]/g;

// every tests/*.mjs: { file, mark: 'smoke' | 'full' | 'not' | 'none', what, tag, reaches, chrome }
export function listSuites(root = ROOT) {
  const names = readdirSync(join(root, 'tests')).filter(f => f.endsWith('.mjs')).sort();
  const text = Object.fromEntries(names.map(f => [f, read(root, 'tests/' + f)]));
  const memo = {};
  const reaches = (f, seen = new Set()) => {            // does it start a browser: tests/cdp.mjs, an import that does, or its own launch
    if (f in memo) return memo[f]; if (seen.has(f)) return false; seen.add(f);
    const s = text[f]; if (s == null) return false;
    let r = f === 'cdp.mjs';
    if (!r) for (const m of s.matchAll(IMPORT)) { const n = m[1].startsWith('./') ? m[1].slice(2) : null; if (n && reaches(n, seen)) { r = true; break; } }
    if (!r && /remote-debugging-port|Google Chrome/.test(s) && /spawn|exec/.test(s)) r = true;
    return (memo[f] = r);
  };
  return names.map(f => {
    const head = text[f].split('\n').slice(0, 5).join('\n'), m = MARK.exec(text[f]);
    const tag = CHROME_TAG.test(head), r = reaches(f);
    return { file: 'tests/' + f, mark: !m ? 'none' : m[1] === 'smoke' ? 'smoke' : m[1] === 'smoke FULL=1' ? 'full' : 'not', what: m ? m[2] : '', tag, reaches: r, chrome: tag || r };
  });
}
export const nodeSuites = (root = ROOT) => listSuites(root).filter(s => s.mark === 'smoke' && !s.chrome).map(s => s.file);

// ---- the runner -------------------------------------------------------------------------------------------------------
const cacheDir = root => { const d = join(tmpdir(), 'spacegame-suites-' + createHash('sha1').update(resolve(root)).digest('hex').slice(0, 10)); mkdirSync(d, { recursive: true }); return d; };
export const defaultJobs = () => Math.max(2, Math.min(8, Math.floor(cpus().length / 2)));
export function chromeAllowed() {                       // the house rule for a browser: the Mac idle 15 minutes and no headless Chrome running
  const idle = spawnSync('sh', ['-c', "ioreg -c IOHIDSystem | awk '/HIDIdleTime/ {print int($NF/1000000000); exit}'"], { encoding: 'utf8' });
  const secs = Number((idle.stdout || '').trim());
  const head = spawnSync('pgrep', ['-fl', 'headless'], { encoding: 'utf8' });
  if (!(secs >= 900)) return { ok: false, why: `the Mac has been idle ${Number.isFinite(secs) ? secs : '?'} s, and a browser needs 900` };
  if ((head.stdout || '').trim()) return { ok: false, why: 'a headless Chrome is already running' };
  return { ok: true, why: `idle ${secs} s, no headless Chrome` };
}
// files: 'tests/x.mjs'. Returns [{ file, ok, seconds, tail }] in name order. Slowest first (from the last run's times) so the long ones do not queue at the end.
export async function runSuites(files, { root = ROOT, jobs = defaultJobs(), chrome = false, quiet = false, minutes = 10 } = {}) {
  const kinds = Object.fromEntries(listSuites(root).map(s => [s.file, s]));
  const bad = files.filter(f => !kinds[f]); if (bad.length) throw new Error('not a suite: ' + bad.join(' '));
  const browser = files.filter(f => kinds[f].chrome);
  if (browser.length && !chrome) throw new Error('REFUSED, these start Chrome (pass --chrome, and only when nobody is at the Mac): ' + browser.join(' '));
  if (browser.length) { const a = chromeAllowed(); if (!a.ok) throw new Error('REFUSED, no browser now: ' + a.why); }
  const timesFile = join(cacheDir(root), 'times.json'); let times = {};
  try { times = JSON.parse(readFileSync(timesFile, 'utf8')); } catch (e) { /* first run */ }
  const out = [], t0 = Date.now(); let done = 0;
  const one = f => new Promise(ok => {
    const t = Date.now(), p = spawn(process.execPath, [f], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { LONGHAUL_LEDGER: 'off' }) });
    let o = ''; p.stdout.on('data', d => { o += d; if (o.length > 400000) o = o.slice(-200000); }); p.stderr.on('data', d => { o += d; });
    const k = setTimeout(() => { o += '\nTIMEOUT after ' + minutes + ' minutes'; p.kill('SIGKILL'); }, minutes * 60000);
    p.on('close', code => {
      clearTimeout(k); const seconds = Math.round((Date.now() - t) / 100) / 10; times[f] = seconds;
      const tail = code === 0 ? '' : o.split('\n').filter(l => /FAIL|Error|TIMEOUT|not ok/.test(l)).slice(0, 12).join('\n').slice(0, 2500) || o.slice(-600);
      out.push({ file: f, ok: code === 0, seconds, tail }); done++;
      if (!quiet && (code !== 0 || done % 50 === 0 || done === files.length)) process.stderr.write(`  ${done}/${files.length} ${code === 0 ? '' : 'FAIL ' + f + ' '}(${Math.round((Date.now() - t0) / 1000)} s)\n`);
      ok();
    });
  });
  const pool = async (list, n) => { let i = 0; const next = async () => { while (i < list.length) await one(list[i++]); }; await Promise.all(Array.from({ length: Math.max(1, n) }, next)); };
  const slowFirst = l => l.slice().sort((a, b) => (times[b] ?? 5) - (times[a] ?? 5));
  await pool(slowFirst(files.filter(f => !kinds[f].chrome)), jobs);
  await pool(browser, 1);                                // one Chrome at a time
  try { writeFileSync(timesFile, JSON.stringify(times)); } catch (e) { /* the cache is a help, not a need */ }
  return out.sort((a, b) => (a.file < b.file ? -1 : 1));
}

// ---- which suites read a changed file ---------------------------------------------------------------------------------
// Every node suite loads every script of index.html (tests/nodegame.mjs), so "loads it" would name them all. What a suite is ABOUT is what it names:
//   a path or a file's base name ('src/campquiet.js', 'campquiet.js', 'content/text/campquiet.md'),
//   a name the changed lines sit in (function campQuietBare, const CAMPQUIET), or, inside a table written one key a line (CAMP, UI_TEXT, CAMP_TUNE), the key on the changed line,
//   an import of a changed test or tool file (followed through imports).
// And a short list always runs after any change under src/, content/ or index.html: the suites that read EVERY file or every row (ALWAYS, and any suite that lists src/ or content/ itself).
export const ALWAYS = ['tests/hygiene.mjs', 'tests/tidy.mjs', 'tests/applytuning.mjs', 'tests/camptune.mjs', 'tests/campaigntune.mjs', 'tests/voicepack.mjs', 'tests/content.mjs', 'tests/contentapply.mjs', 'tests/suitekinds.mjs', 'tests/features.mjs'];
const DECL = /^(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;
const words = s => new Set(s.match(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$0-9][\w$]*)*/g) || []);   // names, and dotted keys whole ('camp.quiet.left') as well as their parts
function suiteIndex(root) {                               // { file: { words: Set, text } }, kept between runs by size and time
  const dir = cacheDir(root), file = join(dir, 'index.json'); let old = {};
  try { old = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { /* none yet */ }
  const now = {}, idx = {};
  for (const s of listSuites(root)) {
    const st = statSync(join(root, s.file)), key = st.size + ':' + Math.round(st.mtimeMs), had = old[s.file];
    let w, imp, scans;
    if (had && had.key === key) ({ w, imp, scans } = had);
    else {
      const t = read(root, s.file), set = words(t); for (const x of [...set]) if (x.includes('.')) x.split('.').forEach(p => set.add(p));
      w = [...set]; imp = [...t.matchAll(IMPORT)].map(m => join(dirname(s.file), m[1]));
      scans = (/readdirSync/.test(t) ? (/['"`/]src['"`/]/.test(t) ? 's' : '') + (/content\b/.test(t) ? 'c' : '') : '');
    }
    now[s.file] = { key, w, imp, scans }; idx[s.file] = { words: new Set(w), imp, scans, suite: s };
  }
  try { writeFileSync(file, JSON.stringify(now)); } catch (e) { /* the cache is a help */ }
  return idx;
}
// the names a change to this file is about: [names], or null for "the whole file" (no diff to read, or a new file)
function changedNames(root, f, since) {
  if (!/^src\/.*\.js$/.test(f) || !existsSync(join(root, f))) return null;   // only the page's own scripts share names with the suites (they are globals); a tool or a test is found by its path and its imports
  const d = spawnSync('git', ['diff', '-U0', since, '--', f], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (d.status !== 0 || !d.stdout.trim()) return null;
  const lines = read(root, f).split('\n'), names = new Set();
  for (const m of d.stdout.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const a = +m[1], n = m[2] === undefined ? 1 : +m[2];
    for (let i = Math.max(1, a); i <= a + Math.max(n, 1) - 1 && i <= lines.length; i++) {
      const l = lines[i - 1], own = DECL.exec(l); if (own) { names.add(own[1]); continue; }
      let top = null, at = i - 1; while (at >= 0 && !(top = DECL.exec(lines[at]))) at--;
      if (!top) continue;
      const table = /=\s*[{[]\s*(\/\/.*)?$/.test(lines[at]), key = /^\s+['"]?([\w$.-]+)['"]?\s*:/.exec(l) || /\bid:\s*'([\w$.-]+)'/.exec(l);
      names.add(table && key ? key[1] : top[1]);
    }
  }
  return names.size ? [...names].filter(n => n.length >= 3) : null;
}
export function changedFiles(root = ROOT, since = null) {
  const git = a => spawnSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }).stdout || '';
  const dirty = git(['status', '--porcelain']).split('\n').filter(Boolean).map(l => l.slice(3).replace(/^.* -> /, '').replace(/^"|"$/g, ''));
  const ref = since || (dirty.length ? 'HEAD' : 'HEAD~1');
  const set = new Set([...git(['diff', '--name-only', ref]).split('\n').filter(Boolean), ...dirty.filter(f => !f.endsWith('/'))]);
  return { since: ref, files: [...set].sort() };
}
export function touchedSuites(files, { root = ROOT, since = 'HEAD' } = {}) {
  const idx = suiteIndex(root), why = {}, add = (s, w) => { if (idx[s] && !why[s]) why[s] = w; };
  const importers = f => { const hit = new Set([f]); for (let grew = true; grew;) { grew = false; for (const [s, v] of Object.entries(idx)) if (!hit.has(s) && v.imp.some(i => hit.has(i))) { hit.add(s); grew = true; } } return [...hit]; };
  let game = false;
  for (const f of files) {
    const base = basename(f), stem = base.replace(/\.[^.]+$/, '');
    if (f.startsWith('tests/') && f.endsWith('.mjs')) { importers(f).forEach(s => add(s, s === f ? 'changed' : 'imports ' + f)); continue; }
    if (/^(src|content)\//.test(f) || f === 'index.html' || /\.generated\.js$/.test(f)) game = true;
    const names = changedNames(root, f, since);
    for (const [s, v] of Object.entries(idx)) {
      if (v.words.has(f) || v.words.has(base) || (f.startsWith('src/') || f.startsWith('content/') ? v.words.has(stem) : false)) add(s, 'names ' + f);
      else if (names && names.some(n => v.words.has(n))) add(s, 'names ' + names.find(n => v.words.has(n)) + ' (' + f + ')');
      else if (!names && f.startsWith('tools/') && v.imp.includes(f)) add(s, 'imports ' + f);
      if (f.startsWith('src/') && v.scans.includes('s')) add(s, 'reads every file of src/');
      if (f.startsWith('content/') && v.scans.includes('c')) add(s, 'reads every file of content/');
    }
    if (f.startsWith('tools/')) importers(f).forEach(s => add(s, 'imports ' + f));
  }
  if (game) ALWAYS.forEach(s => add(s, 'always after a change to the game'));
  const suites = Object.keys(why).filter(s => idx[s].suite.mark === 'smoke' || idx[s].suite.mark === 'full').sort();
  return { suites, node: suites.filter(s => !idx[s].suite.chrome), chrome: suites.filter(s => idx[s].suite.chrome), why };
}

// ---- the command line -------------------------------------------------------------------------------------------------
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), cmd = argv.shift();
  const opt = k => { const i = argv.indexOf('--' + k); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const flag = k => { const i = argv.indexOf('--' + k); if (i < 0) return false; argv.splice(i, 1); return true; };
  const json = opt('json'), jobs = Number(opt('jobs')) || defaultJobs(), since = opt('since'), chrome = flag('chrome'), all = flag('all'), asJson = cmd === 'list' && argv.includes('--json') ? flag('json') || true : false;
  const norm = f => (f.includes('/') ? f : 'tests/' + f).replace(/(\.mjs)?$/, '.mjs');
  if (cmd === 'list') {
    const L = listSuites();
    if (asJson || json) { const s = JSON.stringify(L, null, 1); if (json) writeFileSync(json, s); else console.log(s); }
    else { for (const s of L) console.log(`${s.chrome ? 'chrome' : 'node  '} ${s.mark.padEnd(5)} ${s.file}`); console.log(`${L.length} files: ${L.filter(s => s.mark === 'smoke' && !s.chrome).length} node suites, ${L.filter(s => s.chrome && s.mark !== 'not').length} Chrome suites in the smoke, ${L.filter(s => s.mark === 'not').length} not in the smoke`); }
  } else if (cmd === 'touched') {
    const c = argv.length ? { since: since || 'HEAD', files: argv } : changedFiles(ROOT, since), t = touchedSuites(c.files, { since: c.since });
    if (json) writeFileSync(json, JSON.stringify({ since: c.since, files: c.files, suites: t.suites, chrome: t.chrome, why: t.why }, null, 1));
    console.log(`${c.files.length} changed file(s) since ${c.since}: ${t.node.length} node suite(s)` + (t.chrome.length ? `, ${t.chrome.length} Chrome suite(s) NOT run without --chrome` : ''));
    for (const s of t.suites) console.log(`  ${t.chrome.includes(s) ? 'chrome' : 'node  '} ${s}   ${t.why[s]}`);
  } else if (cmd === 'run') {
    const files = all ? nodeSuites() : argv.map(norm);
    if (!files.length) { console.error('nothing to run: name suites, or --all'); process.exit(2); }
    const t0 = Date.now(); let res;
    try { res = await runSuites(files, { jobs, chrome }); } catch (e) { console.error(String(e.message)); process.exit(2); }
    const bad = res.filter(r => !r.ok), secs = Math.round((Date.now() - t0) / 1000);
    if (json) writeFileSync(json, JSON.stringify({ ran: res.length, failed: bad.length, seconds: secs, jobs, results: res }, null, 1));
    for (const b of bad) console.log(`== FAIL ${b.file} (${b.seconds} s)\n${b.tail}`);
    const slow = res.slice().sort((a, b) => b.seconds - a.seconds).slice(0, 5).map(r => `${basename(r.file, '.mjs')} ${r.seconds}`).join(', ');
    console.log(`ran ${res.length}, passed ${res.length - bad.length}, failed ${bad.length}, ${secs} s at ${jobs} at once (slowest: ${slow})`);
    process.exit(bad.length ? 1 : 0);
  } else { console.log('node tools/suites.mjs list | run --all | run <suite...> | touched [--since REF] [files...]   (see the top of the file)'); process.exit(cmd ? 2 : 0); }
}
