// smoke: bin/preview publish (plain Node, no Chrome): a file with a syntax error (or bad json) is NOT published and the registry stays as it was; a good worktree is registered and gets its URL; the main checkout and a stranger folder are refused; list and remove
// Card space-game-preview-lane (step 2). Throwaway git repo and worktrees in the temp folder; PREVIEW_DIR and PREVIEW_MAIN point the CLI at them; nothing of Troy's is touched.
// Run: node tests/previewpublish.mjs   (exit code 1 on a failed check)
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, realpathSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publish, list, remove, laneName, changedFiles, readRegistry } from '../tools/preview-publish.mjs';
let failed = 0, n = 0; const check = (name, ok, extra) => { n++; if (!ok) failed++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || extra === undefined ? '' : '  (' + extra + ')')); };
const sh = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const root = mkdtempSync(join(tmpdir(), 'pubpv-')), main = join(root, 'main'), dir = join(root, 'preview'), wt = join(root, 'spacegame-9-GEN-x'), stranger = join(root, 'stranger');
mkdirSync(main); sh(main, 'init', '-q'); sh(main, 'config', 'user.email', 't@t'); sh(main, 'config', 'user.name', 't');
writeFileSync(join(main, 'index.html'), '<html></html>'); mkdirSync(join(main, 'src')); writeFileSync(join(main, 'src', 'a.js'), 'var a = 1;\n'); sh(main, 'add', '-A'); sh(main, 'commit', '-qm', 'first');
sh(main, 'worktree', 'add', '-q', wt, '-b', 'x'); mkdirSync(stranger); sh(stranger, 'init', '-q');
const O = { mainPath: main, dir };
console.log('A. the checks');
{
  writeFileSync(join(wt, 'src', 'a.js'), 'var a = ;\n'); sh(wt, 'commit', '-qam', 'bad');
  const r = publish({ ...O, cwd: wt }); check('a committed file with a syntax error is not published, and the registry is not even created', r.ok === false && /syntax: src\/a\.js/.test(r.problems.join()) && !existsSync(join(dir, 'lanes.json')), JSON.stringify(r));
  writeFileSync(join(wt, 'src', 'a.js'), 'var a = 2;\n'); writeFileSync(join(wt, 'data.json'), '{ "a": '); 
  const r2 = publish({ ...O, cwd: wt }); check('bad json that is not even committed yet is caught too (the lane serves the files as they are)', r2.ok === false && /data\.json/.test(r2.problems.join()), JSON.stringify(r2));
  writeFileSync(join(wt, 'data.json'), '{ "a": 1 }'); sh(wt, 'add', '-A'); sh(wt, 'commit', '-qm', 'fixed');
  check('changedFiles: what the worktree changed against main', changedFiles(wt, main).sort().join() === 'data.json,src/a.js', changedFiles(wt, main).join());
}
console.log('B. publish');
{
  const r = publish({ ...O, cwd: wt, card: 'space-game-x', note: 'try me', agent: '9-GEN' });
  check('a good worktree is registered as 9-GEN-x (its folder minus "spacegame-") with its URL on 8820 and the lab and preview flags', r.ok === true && r.name === '9-GEN-x' && r.url === 'http://127.0.0.1:8820/9-GEN-x/index.html?lab=1&preview=1' && r.files === 2, JSON.stringify(r));
  const reg = readRegistry(dir); console.log('REG', JSON.stringify(reg)); check('the registry has path, card, agent and note, and is valid json', reg['9-GEN-x'] && realpathSync(reg['9-GEN-x'].path) === realpathSync(wt) && reg['9-GEN-x'].card === 'space-game-x' && reg['9-GEN-x'].agent === '9-GEN' && reg['9-GEN-x'].note === 'try me');
  const r2 = publish({ ...O, cwd: wt }); check('publishing again keeps the lane and its card (a second commit is the same URL)', r2.ok && readRegistry(dir)['9-GEN-x'].card === 'space-game-x' && Object.keys(readRegistry(dir)).length === 1);
  check('--name makes another lane name; a bad one is cleaned', publish({ ...O, cwd: wt, name: 'wedge test!' }).name === 'wedge-test-' && laneName(wt, '') === '9-GEN-x' && laneName(wt, '...') === '');
  console.log('MAINR', JSON.stringify(publish({ ...O, cwd: main })), JSON.stringify(publish({ ...O, cwd: stranger })), JSON.stringify(publish({ ...O, cwd: root }))); check('the main checkout is refused (it is the lane "main"), and so is a stranger folder', publish({ ...O, cwd: main }).ok === false && /main checkout/.test(publish({ ...O, cwd: main }).problems.join()) && publish({ ...O, cwd: stranger }).ok === false && publish({ ...O, cwd: root }).ok === false);
}
console.log('C. list, remove, the CLI');
{
  const L = list(O); check('list: main first, then the lanes, each with its head', L.lanes[0].name === 'main' && L.lanes.some(l => l.name === '9-GEN-x' && l.head.length >= 7));
  check('remove takes a lane off, and says no to one that is not there', remove('wedge-test-', { dir }) === true && remove('wedge-test-', { dir }) === false && !('wedge-test-' in readRegistry(dir)));
  const env = { ...process.env, PREVIEW_DIR: dir, PREVIEW_MAIN: main }, bin = fileURLToPath(new URL('../bin/preview', import.meta.url));
  writeFileSync(join(wt, 'src', 'a.js'), 'function (\n'); const before = readFileSync(join(dir, 'lanes.json'), 'utf8');
  const p = spawnSync(process.execPath, [bin, 'publish'], { cwd: wt, env, encoding: 'utf8' });
  check('bin/preview publish with a syntax error exits 1, says NOT published, and leaves the registry as it was', p.status === 1 && /NOT published/.test(p.stderr) && readFileSync(join(dir, 'lanes.json'), 'utf8') === before, p.stderr);
  writeFileSync(join(wt, 'src', 'a.js'), 'var a = 3;\n'); const q = spawnSync(process.execPath, [bin, 'publish', '--card', 'c1'], { cwd: wt, env, encoding: 'utf8' });
  check('bin/preview publish when good exits 0 and prints the URL', q.status === 0 && /http:\/\/127\.0\.0\.1:8820\/9-GEN-x\/index\.html\?lab=1&preview=1/.test(q.stdout), q.stdout + q.stderr);
  const l = spawnSync(process.execPath, [bin, 'list'], { cwd: wt, env, encoding: 'utf8' }); check('bin/preview list prints the lanes', l.status === 0 && /9-GEN-x/.test(l.stdout) && /main/.test(l.stdout));
}
try { sh(main, 'worktree', 'remove', '--force', wt); } catch (e) {} rmSync(root, { recursive: true, force: true });
console.log('\n' + (n - failed) + '/' + n + ' checks passed'); process.exit(failed ? 1 : 0);
