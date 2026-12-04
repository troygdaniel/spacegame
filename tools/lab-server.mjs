// The FLIGHT LAB's local link (card space-game-flight-lab, second part): a tiny server between the game page (while it is in the lab) and the command line (bin/lab).
//   node tools/lab-server.mjs [--port 8801]      listens on 127.0.0.1 ONLY; no packages; nothing personal in the repo
//   GET  /lab/state   the page's last state (+ age in ms, + the last command results)       POST /lab/state   the page posts { state, results }
//   POST /lab/cmd     a command from bin/lab (checked against the whitelist below, queued)   GET  /lab/cmd     the page takes the queue ({ cmds: [...] })
//   POST /lab/snap    the page posts a picture (a data URL); written to the fixed folder      POST /lab/log     one line for the log (the feel marker)
// Safety: the Host header must be 127.0.0.1 or localhost, the Origin (if any) must be a local page or a file page, bodies are small, every command is whitelisted and its numbers clamped here and again in the game
// (the N-panel row clamps and snaps), and the log and the pictures go to ONE folder outside the repo: $LAB_DIR or ~/dev/spacegame-night/lab (lab-log.md, snaps/).
import { createServer } from 'node:http';
import { mkdirSync, appendFileSync, writeFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
export const OPS = ['set', 'spawn', 'clear', 'heal', 'reset', 'fly', 'pick', 'snapshot', 'mark'];
export const KINDS = ['skiff', 'cutter', 'brute', 'patrol', 'tboat', 'raider', 'drone', 'gunship'];
export const WHERES = ['ahead', 'around', 'far'];
export function clean(c) { // a command from the line, made safe: only whitelisted fields, short strings, numbers that are numbers; null when it is not a command
  if (!c || typeof c !== 'object' || OPS.indexOf(c.op) < 0) return null; const o = { op: c.op }, str = (v, n) => String(v).slice(0, n);
  if (c.id !== undefined) o.id = str(c.id, 40).replace(/[^a-zA-Z0-9_.-]/g, '');
  if (c.op === 'set') { if (!o.id || !isFinite(+c.value)) return null; o.value = Math.max(-1e6, Math.min(1e6, +c.value)); }
  if (c.kind !== undefined) { if (KINDS.indexOf(c.kind) < 0) return null; o.kind = c.kind; }
  if (c.where !== undefined) { if (WHERES.indexOf(c.where) < 0) return null; o.where = c.where; }
  if (c.n !== undefined) { if (!isFinite(+c.n)) return null; o.n = Math.max(1, Math.min(30, Math.round(+c.n))); }
  if (c.which !== undefined) o.which = c.which === 'cruiser' ? 'cruiser' : 'fighter';
  if (c.text !== undefined) o.text = str(c.text, 400);
  return o;
}
export function start(opts = {}) {
  const dir = opts.dir || process.env.LAB_DIR || join(homedir(), 'dev', 'spacegame-night', 'lab'), port = opts.port === undefined ? 8801 : opts.port;
  mkdirSync(join(dir, 'snaps'), { recursive: true });
  const S = { state: null, at: 0, results: [], queue: [], seq: 0, snaps: 0 }, log = line => { try { appendFileSync(join(dir, 'lab-log.md'), line + '\n'); } catch (e) {} };
  const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
  const okHost = h => /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(String(h || '')), okOrigin = o => !o || o === 'null' || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(o) || /^file:/.test(o);
  const server = createServer((req, res) => {
    const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': req.headers.origin || '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
    if (!okHost(req.headers.host) || !okOrigin(req.headers.origin)) return send(403, { error: 'local only' });
    if (req.method === 'OPTIONS') return send(204, {});
    const url = (req.url || '').split('?')[0], max = url === '/lab/snap' ? 8e6 : 2e4; let body = '', big = false;
    req.on('data', d => { body += d; if (body.length > max) { big = true; req.destroy(); } });
    req.on('end', () => {
      if (big) return;
      try {
        if (req.method === 'GET' && url === '/lab/state') return send(200, { state: S.state, age: S.at ? Date.now() - S.at : null, results: S.results.slice(-20), queued: S.queue.length });
        if (req.method === 'GET' && url === '/lab/cmd') { const cmds = S.queue.splice(0); return send(200, { cmds }); }
        if (req.method === 'POST' && url === '/lab/state') { const j = JSON.parse(body || '{}'); S.state = j.state || null; S.at = Date.now(); (j.results || []).forEach(r => { S.results.push(r); log('- ' + stamp() + ' result ' + JSON.stringify(r)); }); S.results = S.results.slice(-50); return send(200, { ok: true }); }
        if (req.method === 'POST' && url === '/lab/cmd') { const c = clean(JSON.parse(body || '{}')); if (!c) return send(400, { error: 'not a lab command' }); c.cid = ++S.seq; S.queue.push(c); log('- ' + stamp() + ' cmd ' + JSON.stringify(c)); return send(200, { ok: true, id: c.cid }); }
        if (req.method === 'POST' && url === '/lab/snap') { if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(body)) return send(400, { error: 'not a picture' }); const n = ++S.snaps, f = join(dir, 'snaps', 'snap-' + String(n).padStart(3, '0') + '.png'); writeFileSync(f, Buffer.from(body.split(',')[1], 'base64')); log('- ' + stamp() + ' snapshot ' + f); return send(200, { ok: true, file: f }); }
        if (req.method === 'POST' && url === '/lab/log') { const j = JSON.parse(body || '{}'); log('- ' + stamp() + ' ' + String(j.text || '').slice(0, 2000).replace(/\n/g, ' ')); return send(200, { ok: true }); }
        send(404, { error: 'no such path' });
      } catch (e) { send(400, { error: 'bad request' }); }
    });
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, port: server.address().port, dir, S, close: () => new Promise(r => server.close(r)) })));
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const i = process.argv.indexOf('--port'), p = i > 0 ? +process.argv[i + 1] : 8801;
  start({ port: p }).then(h => console.log('lab server on http://127.0.0.1:' + h.port + '/lab/  (log and pictures in ' + h.dir + ')'));
}
