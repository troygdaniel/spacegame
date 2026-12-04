// The logic of bin/preview (card space-game-preview-lane, step 2): publish the current worktree as a preview lane, list the lanes, remove one.
//   publish({ cwd, card, note, name, mainPath, dir })  -> { ok, name, url, files, content, problems[] }   a bad file stops it: nothing is registered
// Checks first, all against main: every .js / .mjs / .cjs file this worktree changed gets node --check, every .json file JSON.parse; content/ edited and content.generated.js not what a build makes -> the build is run (--seal, as a
// maintainer does) and the lane says so; a worktree that is not a worktree of the game, or is the main checkout, is refused. The registry is ONE file outside the repo (tools/preview-server.mjs). Troy's lab (8801) is not touched.
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, realpathSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, basename, extname, resolve } from 'node:path';
import { isWorktree, readLanes, previewDir, laneHead, LANE_RE, MAIN_PATH } from './preview-server.mjs';
const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
export const PREVIEW_PORT = 8820;
export function laneName(top, name) { // --name, else the worktree's folder minus "spacegame-" (an agent's own), else the branch; made a legal lane name
  let n = name || basename(top).replace(/^spacegame-/, '') || git(top, ['rev-parse', '--abbrev-ref', 'HEAD']);
  n = String(n).replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+/, '').slice(0, 40); return LANE_RE.test(n) ? n : '';
}
export function changedFiles(top, mainPath) { // what this worktree changed against main: committed since the fork, and edited but not committed (the lane serves the files as they are)
  const base = git(top, ['merge-base', 'HEAD', git(mainPath, ['rev-parse', 'HEAD'])]);
  const a = git(top, ['diff', '--name-only', '--diff-filter=ACMR', base]).split('\n'), b = git(top, ['ls-files', '--others', '--exclude-standard']).split('\n');
  return Array.from(new Set(a.concat(b).filter(Boolean)));
}
export function checkFiles(top, files) { // node --check each script, JSON.parse each json; a list of problems (empty: all good)
  const bad = [];
  files.forEach(f => { const p = join(top, f), e = extname(f).toLowerCase(); if (!existsSync(p)) return;
    if (e === '.js' || e === '.mjs' || e === '.cjs') { const r = spawnSync(process.execPath, ['--check', p], { encoding: 'utf8' }); if (r.status !== 0) bad.push(f + ': ' + String(r.stderr || r.stdout).split('\n').find(l => /Error/.test(l)) ); }
    else if (e === '.json') { try { JSON.parse(readFileSync(p, 'utf8')); } catch (x) { bad.push(f + ': ' + x.message); } } });
  return bad;
}
export function contentFresh(top) { // content.generated.js is what a build of content/ makes? if not, build it (sealed) and say so; returns '' (fine), 'built' or an error text
  const run = a => spawnSync(process.execPath, ['tools/build-content.mjs'].concat(a), { cwd: top, encoding: 'utf8' });
  if (!existsSync(join(top, 'tools', 'build-content.mjs'))) return '';
  if (run(['--check']).status === 0) return '';
  const r = run(['--seal']); if (r.status !== 0) return 'content build failed: ' + String(r.stderr || r.stdout).split('\n').slice(0, 3).join(' | ');
  return run(['--check']).status === 0 ? 'built' : 'content.generated.js still differs after a build';
}
export function readRegistry(dir) { try { const j = JSON.parse(readFileSync(join(dir, 'lanes.json'), 'utf8')); return j && typeof j === 'object' ? j : {}; } catch (e) { return {}; } }
export function writeRegistry(dir, j) { mkdirSync(dir, { recursive: true }); const f = join(dir, 'lanes.json'), t = f + '.' + process.pid + '.tmp'; writeFileSync(t, JSON.stringify(j, null, 1) + '\n'); renameSync(t, f); } // whole-file swap: a half-written registry is never read
export function publish(o = {}) {
  const mainPath = o.mainPath || MAIN_PATH, dir = o.dir || previewDir(), out = { ok: false, problems: [] };
  let top; try { top = git(o.cwd || process.cwd(), ['rev-parse', '--show-toplevel']); } catch (e) { out.problems.push('not inside a git folder'); return out; }
  if (!isWorktree(top, mainPath)) { out.problems.push('not a worktree of the game (' + mainPath + ')'); return out; }
  if (realpathSync(top) === realpathSync(mainPath)) { out.problems.push('this is the main checkout: it is the lane "main" already'); return out; }
  const name = laneName(top, o.name); if (!name || name === 'main') { out.problems.push('no usable lane name: give one with --name'); return out; }
  const files = changedFiles(top, mainPath), bad = checkFiles(top, files); out.files = files.length;
  if (bad.length) { out.problems = bad.map(b => 'syntax: ' + b); return out; } // a bad file must not publish: a blank page costs Troy minutes
  const c = contentFresh(top); if (c && c !== 'built') { out.problems.push(c); return out; } out.content = c || 'fresh';
  const reg = readRegistry(dir); reg[name] = { path: top, card: String(o.card || (reg[name] && reg[name].card) || ''), agent: String(o.agent || process.env.AGENTBOARD_NAME || ''), note: String(o.note || '').slice(0, 200) }; writeRegistry(dir, reg);
  out.ok = true; out.name = name; out.head = laneHead(top).head; out.url = 'http://127.0.0.1:' + (o.port || PREVIEW_PORT) + '/' + name + '/index.html?lab=1&preview=1'; return out;
}
export function list(o = {}) { const L = readLanes({ mainPath: o.mainPath, dir: o.dir }); return { lanes: Object.keys(L).filter(n => n !== '__bad').map(n => ({ name: n, path: L[n].path, card: L[n].card, agent: L[n].agent, ...laneHead(L[n].path) })), bad: L.__bad }; }
export function remove(name, o = {}) { const dir = o.dir || previewDir(), reg = readRegistry(dir); if (!(name in reg)) return false; delete reg[name]; writeRegistry(dir, reg); return true; }
