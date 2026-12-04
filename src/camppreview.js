// ---------- The PREVIEW LANE's auto-reload (card space-game-preview-lane, step 3; tools/preview-server.mjs, docs/PREVIEW.md) ----------
// A page served by a preview lane (http://127.0.0.1:8820/<lane>/index.html?lab=1&preview=1) asks the lane server every CAMPPREVIEW.pollMs "what is your version?" (GET /preview/version/<lane>: the lane's HEAD hash and the newest file time under it)
// and, when the answer changes, shows a thin strip for CAMPPREVIEW.stripMs and reloads. Nothing runs on any other page: the address must say ?preview=1 and the page must be a lane's (the first folder of its path is the lane name).
// The reload keeps the address (?lab=1 and the rest) and his settings (the N panel and the lab keep theirs in localStorage, which a reload does not touch). A failed ask is silent and tries again; one more reload is never started while one is waiting.
//   campPreviewLane(pathname, search)   the lane's name, or '' when this is not a lane page (no ?preview=1, or no lane in the path)
//   campPreviewSame(a, b)               is {head, mtime} the same version
//   campPreviewStart(env)               env = { location, document, fetch, setInterval, setTimeout }: starts the poll when the page is a lane's; returns the poll's state { lane, seen, stop() } or null
const CAMPPREVIEW = { pollMs: 2000, stripMs: 1000, text: 'new version: reloading' };
function campPreviewLane(pathname, search) {
  if (!/[?&]preview=1(?:&|$)/.test(String(search || ''))) return '';
  const m = /^\/([A-Za-z0-9][A-Za-z0-9_-]{0,39})\//.exec(String(pathname || '')); return m ? m[1] : '';
}
function campPreviewSame(a, b) { return !!a && !!b && a.head === b.head && a.mtime === b.mtime; }
function campPreviewStart(env) {
  const loc = env && env.location; if (!loc || typeof loc.pathname !== 'string' || typeof loc.search !== 'string') return null;
  const lane = campPreviewLane(loc.pathname, loc.search); if (!lane || typeof env.fetch !== 'function') return null;
  const S = { lane, seen: null, waiting: false, timer: null, stop() { if (S.timer && env.clearInterval) env.clearInterval(S.timer); S.timer = null; } };
  const strip = () => { try { const d = env.document, e = d.createElement('div'); e.textContent = CAMPPREVIEW.text; e.setAttribute('style', 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#7fd4ff;color:#06121c;font:12px system-ui;text-align:center;padding:3px 0;pointer-events:none'); d.body.appendChild(e); } catch (x) {} };
  const poll = () => {
    if (S.waiting) return;
    Promise.resolve(env.fetch('/preview/version/' + lane, { cache: 'no-store' })).then(r => r.json()).then(v => {
      if (!v || typeof v.head !== 'string') return; if (!S.seen) { S.seen = v; return; } if (campPreviewSame(S.seen, v) || S.waiting) return;
      S.waiting = true; strip(); env.setTimeout(() => loc.reload(), CAMPPREVIEW.stripMs);
    }).catch(() => {});
  };
  poll(); S.timer = env.setInterval(poll, CAMPPREVIEW.pollMs); return S;
}
if (typeof window === 'object' && typeof location === 'object' && typeof location.search === 'string' && typeof fetch === 'function') {
  campPreviewStart({ location, document, fetch: (u, o) => fetch(u, o), setInterval: (f, ms) => setInterval(f, ms), clearInterval: h => clearInterval(h), setTimeout: (f, ms) => setTimeout(f, ms) });
}
