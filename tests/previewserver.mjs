// smoke: the preview lane server (plain Node, no Chrome): lanes only from registered git worktrees of the game; no '..', dotfiles, .git, node_modules or odd extensions; GET only; local Host only; the version endpoint
// Card space-game-preview-lane (step 1). Runs on a throwaway git repo and worktree in the temp folder, on a free port; touches no real lane, no registry of Troy's, not 8801.
// Run: node tests/previewserver.mjs   (exit code 1 on a failed check)
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import { start, readLanes, resolveFile, isWorktree, newestMtime, laneHead } from '../tools/preview-server.mjs';
let failed = 0, n = 0; const check = (name, ok, extra) => { n++; if (!ok) failed++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || extra === undefined ? '' : '  (' + extra + ')')); };
const sh = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const root = mkdtempSync(join(tmpdir(), 'preview-')), main = join(root, 'main'), wt = join(root, 'wt'), other = join(root, 'other'), reg = join(root, 'lanes.json');
mkdirSync(main); sh(main, 'init', '-q'); sh(main, 'config', 'user.email', 't@t'); sh(main, 'config', 'user.name', 't');
writeFileSync(join(main, 'index.html'), '<html>main</html>'); mkdirSync(join(main, 'src')); writeFileSync(join(main, 'src', 'a.js'), 'var a=1;'); writeFileSync(join(main, '.secret'), 'x'); writeFileSync(join(main, 'notes.sh'), 'x'); writeFileSync(join(main, 'src', 'k.pem'), 'x');
sh(main, 'add', '-A'); sh(main, 'commit', '-qm', 'first: the game'); sh(main, 'worktree', 'add', '-q', wt, '-b', 'lane1');
writeFileSync(join(wt, 'index.html'), '<html>lane</html>'); sh(wt, 'commit', '-qam', 'lane: changed');
mkdirSync(other); sh(other, 'init', '-q'); writeFileSync(join(other, 'index.html'), 'other');
mkdirSync(join(wt, 'node_modules')); writeFileSync(join(wt, 'node_modules', 'x.js'), 'x'); try { symlinkSync('/etc/hosts', join(wt, 'out.json')); } catch (e) {}
writeFileSync(reg, JSON.stringify({ lane1: { path: wt, card: 'space-game-x', agent: '9-GEN', note: 'hi' }, stranger: { path: other }, main: { path: other }, 'bad name': { path: wt }, ghost: { path: join(root, 'nope') } }));
const get = (port, path, o = {}) => new Promise(ok => { const r = http.request({ host: '127.0.0.1', port, path, method: o.method || 'GET', headers: o.headers || {} }, res => { let b = ''; res.on('data', d => b += d); res.on('end', () => ok({ code: res.statusCode, body: b, h: res.headers })); }); r.on('error', e => ok({ code: 0, body: String(e) })); r.end(); });
console.log('A. the registry');
{
  const L = readLanes({ mainPath: main, registry: reg });
  check('main is first and is the checkout; lane1 is a lane', Object.keys(L)[0] === 'main' && L.main.path === main && !!L.lane1);
  check('a directory that is not a worktree of the game is refused', !L.stranger && /not a worktree/.test(L.__bad.stranger));
  check('"main" cannot be replaced, a bad name and a missing path are left out', L.main.path === main && !!L.__bad.main && !L['bad name'] && !L.ghost);
  check('isWorktree: the main checkout and its worktree, not the stranger and not a missing path', isWorktree(main, main) && isWorktree(wt, main) && !isWorktree(other, main) && !isWorktree(join(root, 'nope'), main));
}
console.log('B. the files');
{
  check('index.html and a js file are served', !!resolveFile(wt, '/index.html') && !!resolveFile(wt, '/src/a.js'));
  check('a folder means its index.html; the lane root too', /index\.html$/.test(resolveFile(wt, '/') || '') && /index\.html$/.test(resolveFile(wt, '') || ''));
  check('.. is refused, raw and encoded, and a backslash', resolveFile(wt, '/../main/index.html') === null && resolveFile(wt, '/%2e%2e/main/index.html') === null && resolveFile(wt, '/src/..%2f..%2fx.html') === null && resolveFile(wt, '/src\\..\\a.js') === null);
  check('dotfiles, .git and node_modules are refused', resolveFile(wt, '/.git') === null && resolveFile(wt, '/.git/HEAD') === null && resolveFile(wt, '/.secret') === null && resolveFile(wt, '/node_modules/x.js') === null);
  check('an extension off the list is refused (.sh, .pem, a bare name)', resolveFile(wt, '/notes.sh') === null && resolveFile(wt, '/src/k.pem') === null);
  check('a link that leads out of the lane is refused', resolveFile(wt, '/out.json') === null);
  check('a bad escape or a NUL does not throw and is refused', resolveFile(wt, '/%E0%A4%A') === null && resolveFile(wt, '/a%00.js') === null);
}
console.log('C. the server');
{
  const h = await start({ port: 0, mainPath: main, registry: reg }), p = h.port;
  const r1 = await get(p, '/lane1/index.html?lab=1&preview=1'); check('the lane page is the lane\'s own file (not main\'s)', r1.code === 200 && r1.body === '<html>lane</html>' && /text\/html/.test(r1.h['content-type']), JSON.stringify(r1));
  const r2 = await get(p, '/main/index.html'); check('main serves the checkout Troy plays', r2.code === 200 && r2.body === '<html>main</html>');
  check('a bare lane name goes to the lab page with preview=1', (await get(p, '/lane1')).code === 302 && (await get(p, '/lane1')).h.location === '/lane1/index.html?lab=1&preview=1');
  const ix = await get(p, '/'); check('the index lists main first and lane1 with its agent, card, hash and subject, and a link with preview=1', ix.code === 200 && ix.body.indexOf('>main<') < ix.body.indexOf('>lane1<') && /9-GEN/.test(ix.body) && /space-game-x/.test(ix.body) && ix.body.includes(laneHead(wt).head) && /lane: changed/.test(ix.body) && /lane1\/index\.html\?lab=1&amp;preview=1/.test(ix.body) && !/stranger/.test(ix.body));
  check('traversal, a dotfile, .git and an unknown lane are 404', (await get(p, '/lane1/..%2fmain%2findex.html')).code === 404 && (await get(p, '/lane1/.secret')).code === 404 && (await get(p, '/lane1/.git/HEAD')).code === 404 && (await get(p, '/stranger/index.html')).code === 404 && (await get(p, '/__bad/index.html')).code === 404);
  check('only GET and HEAD: POST is 405', (await get(p, '/lane1/index.html', { method: 'POST' })).code === 405 && (await get(p, '/lane1/index.html', { method: 'HEAD' })).code === 200);
  check('a Host that is not local is refused', (await get(p, '/', { headers: { host: 'evil.example' } })).code === 403 && (await get(p, '/', { headers: { host: 'localhost:8820' } })).code === 200);
  const v = JSON.parse((await get(p, '/preview/version/lane1')).body); check('the version endpoint: the lane\'s HEAD hash and the newest file time', v.head === laneHead(wt).head && v.mtime === newestMtime(wt) && v.mtime > 0, JSON.stringify(v));
  check('the version of an unknown lane is 404', (await get(p, '/preview/version/stranger')).code === 404);
  writeFileSync(join(wt, 'src', 'a.js'), 'var a=2;', { flag: 'w' }); const t = new Date(Date.now() + 5000); (await import('node:fs')).utimesSync(join(wt, 'src', 'a.js'), t, t);
  const v2 = JSON.parse((await get(p, '/preview/version/lane1')).body); check('an edited file moves the version', v2.mtime > v.mtime, JSON.stringify([v, v2]));
  mkdirSync(join(wt, 'tests'), { recursive: true }); writeFileSync(join(wt, 'tests', 't.mjs'), 'x'); writeFileSync(join(wt, 'NOTES.md'), 'x'); const t2 = new Date(Date.now() + 60000); (await import('node:fs')).utimesSync(join(wt, 'tests', 't.mjs'), t2, t2); (await import('node:fs')).utimesSync(join(wt, 'NOTES.md'), t2, t2);
  const v3 = JSON.parse((await get(p, '/preview/version/lane1')).body); check('a test file or a doc edited later does not move the version (only the game\'s own files: src, content, index.html)', v3.mtime === v2.mtime, JSON.stringify([v2, v3]));
  writeFileSync(reg, JSON.stringify({})); check('the registry is read per request: an emptied one drops the lane', (await get(p, '/lane1/index.html')).code === 404);
  await h.close();
  const bound = await start({ port: 0, mainPath: main, registry: reg }); check('it listens on 127.0.0.1 only', bound.server.address().address === '127.0.0.1'); await bound.close();
}
try { sh(main, 'worktree', 'remove', '--force', wt); } catch (e) {} rmSync(root, { recursive: true, force: true });
console.log('\n' + (n - failed) + '/' + n + ' checks passed'); process.exit(failed ? 1 : 0);
