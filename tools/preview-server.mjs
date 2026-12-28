// The PREVIEW LANE server (card space-game-preview-lane, step 1): finished, committed work is served to Troy from the agent's own worktree, before the gate.
//   node tools/preview-server.mjs [--port 8820]     listens on 127.0.0.1 ONLY; no packages; GET and HEAD only
//   http://127.0.0.1:8820/                     the lane list: main first, then every registered lane (agent, card, head hash and subject, minutes since the commit, a big link)
//   http://127.0.0.1:8820/<lane>/index.html?lab=1&preview=1     the game from that worktree (static files)
//   http://127.0.0.1:8820/preview/version/<lane>                {head, mtime}: the lane's HEAD hash and the newest file time under it (the page polls it, step 3)
// Lanes live in ONE file outside the repo: $PREVIEW_DIR or ~/dev/spacegame-night/preview/lanes.json  { name: { path, card, agent, note } }; 'main' is always there (the checkout Troy plays) and cannot be replaced.
// Safety: only files under a registered path that IS a git worktree of the main checkout; no '..', no dotfiles, no .git, no node_modules, only the extensions below; the Host header must be 127.0.0.1 or localhost;
// nothing else is read, no key and no env var is ever sent. Troy's lab link (tools/lab-server.mjs, 8801) is a different server and is not touched.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, realpathSync, mkdirSync, writeFileSync, createReadStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, resolve, extname, sep } from 'node:path';
export const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff': 'font/woff', '.woff2': 'font/woff2' };
export const MAIN_PATH = process.env.PREVIEW_MAIN || join(homedir(), 'dev', 'spacegame'); // (PREVIEW_MAIN: the tests' throwaway repo)
export const LANE_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/;
export const previewDir = () => process.env.PREVIEW_DIR || join(homedir(), 'dev', 'spacegame-night', 'preview');
const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const WT_CACHE = new Map(); export const WT_TTL = 30000; // the answer for a path, kept 30 s (card space-game-preview-server-fast: readLanes ran two git spawns per lane on EVERY request, and a lane page asks for dozens of files); a path that is gone is never answered from here
export function isWorktree(path, mainPath = MAIN_PATH, now = Date.now()) {
  const k = mainPath + '\0' + path, c = WT_CACHE.get(k); if (c && now - c.t < WT_TTL && existsSync(path)) return c.ok; // (only a yes is kept: a lane that was refused is checked again the next time)
  const ok = isWorktreeNow(path, mainPath); if (ok) WT_CACHE.set(k, { ok, t: now }); else WT_CACHE.delete(k); return ok;
}
function isWorktreeNow(path, mainPath) { // a git worktree (or the checkout itself) of the main checkout: the same common git dir
  try { if (!path || !existsSync(path) || !statSync(path).isDirectory()) return false; const a = realpathSync(resolve(path, git(path, ['rev-parse', '--git-common-dir']))), b = realpathSync(resolve(mainPath, git(mainPath, ['rev-parse', '--git-common-dir']))); return a === b; } catch (e) { return false; }
}
export function readLanes(opts = {}) { // the registry file, each entry checked: a bad name, a missing path or a non-worktree is left out (and said why in .bad)
  const mainPath = opts.mainPath || MAIN_PATH, file = opts.registry || join(opts.dir || previewDir(), 'lanes.json'), out = { main: { path: mainPath, card: '', agent: 'Troy plays this', note: 'the checkout Troy plays now' } }, bad = {};
  let j = {}; try { j = JSON.parse(readFileSync(file, 'utf8')); } catch (e) {}
  Object.keys(j || {}).forEach(n => { const e = j[n]; if (n === 'main') bad[n] = 'main is the checkout Troy plays'; else if (!LANE_RE.test(n)) bad[n] = 'bad lane name'; else if (!e || typeof e.path !== 'string') bad[n] = 'no path'; else if (!isWorktree(e.path, mainPath)) bad[n] = 'not a worktree of the game'; else out[n] = { path: e.path, card: String(e.card || '').slice(0, 80), agent: String(e.agent || '').slice(0, 40), note: String(e.note || '').slice(0, 200) }; });
  out.__bad = bad; return out;
}
export function resolveFile(lanePath, rel) { // the file a lane URL means, or null: under the lane's path, no dotfile / .git / node_modules, an extension on the list; a folder means its index.html
  let p; try { p = decodeURIComponent(rel || ''); } catch (e) { return null; }
  if (p.indexOf('\0') >= 0 || p.indexOf('\\') >= 0) return null;
  const parts = p.split('/').filter(x => x !== ''); if (parts.some(x => x === '..' || x === '.' || x[0] === '.' || x === 'node_modules')) return null;
  let f = resolve(lanePath, ...parts); if (f !== resolve(lanePath) && f.indexOf(resolve(lanePath) + sep) !== 0) return null;
  try { if (statSync(f).isDirectory()) f = join(f, 'index.html'); } catch (e) { return null; }
  if (!TYPES[extname(f).toLowerCase()]) return null;
  try { const r = realpathSync(f), root = realpathSync(lanePath); if (r !== root && r.indexOf(root + sep) !== 0) return null; if (!statSync(r).isFile()) return null; return r; } catch (e) { return null; } // a link out of the lane is refused
}
export const RUNTIME = ['src', 'content', 'index.html', 'content.generated.js', 'mods.generated.js']; // what the game runs from: a test, a doc or a tool is not a new version
export function newestMtime(path, depth = 6) { // the newest RUNTIME file time under a lane (for people to read: the page reloads on a new commit only, never on this); the same folders the server hides are not walked
  let m = 0; const walk = (d, k) => { let es = []; try { es = readdirSync(d, { withFileTypes: true }); } catch (e) { return; } es.forEach(e => { if (e.name[0] === '.' || e.name === 'node_modules') return; const f = join(d, e.name); if (e.isDirectory()) { if (k < depth) walk(f, k + 1); } else if (TYPES[extname(e.name).toLowerCase()]) { try { const t = statSync(f).mtimeMs; if (t > m) m = t; } catch (x) {} } }); };
  let top = []; try { top = readdirSync(path, { withFileTypes: true }); } catch (e) {}
  top.forEach(e => { if (RUNTIME.indexOf(e.name) < 0) return; const f = join(path, e.name); if (e.isDirectory()) walk(f, 1); else { try { const t = statSync(f).mtimeMs; if (t > m) m = t; } catch (x) {} } });
  return Math.round(m);
}
// the plain words of what landed (card space-game-main-reload-pill): the subject of the HEAD commit, or, for a merge commit (the gate lands with one), the subject of the change it brought in (the second parent); at most 60 characters
export function laneLanded(path) {
  try {
    let ref = 'HEAD', sub = git(path, ['log', '-1', '--format=%s', ref]);
    for (let i = 0; i < 4 && /^Merge\b/.test(sub); i++) { // the gate's "Merge commit 'hash' into gate-next" brings the change in as its second parent; a branch's own "Merge main into ..." carries the change on its first
      ref += /^Merge commit '/.test(sub) ? '^2' : '^1'; try { sub = git(path, ['log', '-1', '--format=%s', ref]); } catch (e) { break; }
    }
    sub = sub.replace(/\s+/g, ' ').trim(); return sub.length > 60 ? sub.slice(0, 57).trimEnd() + '...' : sub;
  } catch (e) { return ''; }
}
export function laneHead(path) { try { const [h, ts, ...s] = git(path, ['log', '-1', '--format=%h%x09%ct%x09%s']).split('\t'); return { head: h, at: +ts * 1000, subject: s.join('\t') }; } catch (e) { return { head: '', at: 0, subject: '' }; } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function indexPage(lanes, now = Date.now()) {
  const rows = Object.keys(lanes).filter(n => n !== '__bad').map(n => { const l = lanes[n], h = laneHead(l.path), mins = h.at ? Math.max(0, Math.round((now - h.at) / 60000)) : null;
    return '<a class="lane" href="/' + esc(n) + '/index.html?lab=1&amp;preview=1"><b>' + esc(n) + '</b><span>' + esc(l.agent) + (l.card ? ' · ' + esc(l.card) : '') + '</span><code>' + esc(h.head) + '</code> ' + esc(h.subject) + '<i>' + (mins === null ? '' : mins + ' min since the last commit') + '</i>' + (l.note ? '<em>' + esc(l.note) + '</em>' : '') + '</a>'; });
  return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Preview lanes</title><style>body{background:#0b0f14;color:#dbe7f3;font:16px system-ui;margin:0;padding:24px}h1{font-size:20px}.lane{display:block;margin:12px 0;padding:18px 20px;border:1px solid #2b4a66;border-radius:10px;color:inherit;text-decoration:none;background:#111a24}.lane:hover{border-color:#7fd4ff}.lane b{font-size:24px;margin-right:12px;color:#7fd4ff}.lane span{color:#9fb4c6}.lane code{color:#ffd37f}.lane i,.lane em{display:block;color:#8aa0b2;font-size:13px;margin-top:4px}</style><h1>Preview lanes: finished work, before the gate</h1>' + rows.join('') + '<p style="color:#8aa0b2">Each link opens the game in the lab. Only what you like goes through the gate.</p>';
}
export function start(opts = {}) {
  const port = opts.port === undefined ? 8820 : opts.port, okHost = h => /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(String(h || ''));
  const server = createServer((req, res) => {
    const text = (code, body, type) => { res.writeHead(code, { 'content-type': type || 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(body); };
    if (!okHost(req.headers.host)) return text(403, 'local only');
    if (req.method !== 'GET' && req.method !== 'HEAD') return text(405, 'GET only');
    const u = (req.url || '/').split('?')[0], lanes = readLanes(opts);
    if (u === '/' || u === '/index.html') return text(200, indexPage(lanes), 'text/html; charset=utf-8');
    const v = /^\/preview\/version\/([^/]+)$/.exec(u);
    if (v) { // the page asks for the version: the head, the newest file time, and in plain words what landed; a page on another local port (the main game's, localhost:8031) may read it: the origin is echoed only when it is a local one
      const l = lanes[v[1]]; if (!l || v[1] === '__bad') return text(404, 'no such lane');
      const o = String(req.headers.origin || ''), h = { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
      if (/^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(o)) { h['access-control-allow-origin'] = o; h.vary = 'Origin'; }
      res.writeHead(200, h); return res.end(JSON.stringify({ head: laneHead(l.path).head, mtime: newestMtime(l.path), name: laneLanded(l.path) }));
    }
    const m = /^\/([^/]+)(\/.*)?$/.exec(u); if (!m || m[1] === '__bad' || !lanes[m[1]]) return text(404, 'no such lane');
    if (m[2] === undefined) { res.writeHead(302, { location: '/' + m[1] + '/index.html?lab=1&preview=1' }); return res.end(); }
    const f = resolveFile(lanes[m[1]].path, m[2]); if (!f) return text(404, 'not found');
    res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    if (req.method === 'HEAD') return res.end(); createReadStream(f).on('error', () => res.end()).pipe(res);
  });
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', () => ok({ server, port: server.address().port, close: () => new Promise(r => server.close(r)) })); });
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const i = process.argv.indexOf('--port'), p = i > 0 ? +process.argv[i + 1] : 8820;
  start({ port: p }).then(h => console.log('preview lanes on http://127.0.0.1:' + h.port + '/  (registry ' + join(previewDir(), 'lanes.json') + ')'), e => { console.error('preview server: ' + e.message); process.exit(1); });
}
