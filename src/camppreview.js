// ---------- The PREVIEW LANE's new-version pill (card space-game-preview-lane, step 3; -5: Troy, 4 Dec 2026: "dont auto-reload.. its hard to play"; tools/preview-server.mjs, docs/PREVIEW.md) ----------
// A page served by a preview lane (http://127.0.0.1:8820/<lane>/index.html?lab=1&preview=1) asks the lane server every CAMPPREVIEW.pollMs "what is your version?" (GET /preview/version/<lane>: the lane's HEAD hash).
// THE PAGE NEVER RELOADS BY ITSELF. When a NEW COMMIT arrives (the head: editing a file, a test or a doc moves nothing; the file time the server also sends is for people) a small pill "New version ready: press R or tap" shows at the top right, and HE decides:
// a tap on the pill reloads; so does R, but only OUT of a flight (in a fighter R is the missile key, so there it is a tap only). The reload keeps the address (?lab=1 and the rest) and his settings (the N panel and the lab keep theirs in localStorage).
// Nothing runs on any other page: the address must say ?preview=1 and the page must be a lane's (the first folder of its path is the lane name). A failed ask is silent and tried again.
//   campPreviewLane(pathname, search)   the lane's name, or '' when this is not a lane page (no ?preview=1, or no lane in the path)
//   campPreviewSame(a, b)               is the head the same (a version is { head, mtime }; only the head decides)
//   campPreviewBusy(game)               is he flying: a running campaign scene in play
//   campPreviewKey(S, e)                a key press on the page: R reloads when the pill is up and he is not flying; true when it did
//   campPreviewStart(env)               env = { location, document, fetch, setInterval, busy, onKey }: starts the poll when the page is a lane's; returns the poll's state { lane, seen, pill, stop() } or null
const CAMPPREVIEW = { pollMs: 2000, pill: 'New version ready: press R or tap' };
function campPreviewLane(pathname, search) {
  if (!/[?&]preview=1(?:&|$)/.test(String(search || ''))) return '';
  const m = /^\/([A-Za-z0-9][A-Za-z0-9_-]{0,39})\//.exec(String(pathname || '')); return m ? m[1] : '';
}
function campPreviewSame(a, b) { return !!a && !!b && a.head === b.head; }
function campPreviewBusy(game) { try { return game.scene.getScenes(true).some(sc => sc && sc.camp && sc.mode === 'play'); } catch (e) { return false; } } // (no game or no scene answers: not flying)
function campPreviewKey(S, e, flying) { if (!S || !S.pill || flying || !e || e.code !== 'KeyR' || e.ctrlKey || e.metaKey || e.altKey) return false; S.reload(); return true; }
function campPreviewStart(env) {
  const loc = env && env.location; if (!loc || typeof loc.pathname !== 'string' || typeof loc.search !== 'string') return null;
  const lane = campPreviewLane(loc.pathname, loc.search); if (!lane || typeof env.fetch !== 'function') return null;
  const S = { lane, seen: null, pill: null, timer: null, stop() { if (S.timer && env.clearInterval) env.clearInterval(S.timer); S.timer = null; } };
  const busy = () => { try { return typeof env.busy === 'function' && env.busy() === true; } catch (x) { return false; } };
  S.key = e => campPreviewKey(S, e, busy());
  const show = () => { try { const d = env.document, el = d.createElement('div'); el.textContent = CAMPPREVIEW.pill; el.setAttribute('style', 'position:fixed;right:12px;top:8px;z-index:99999;background:#7fd4ff;color:#06121c;font:13px system-ui;padding:6px 12px;border-radius:14px;cursor:pointer'); el.onclick = () => loc.reload(); d.body.appendChild(el); S.pill = el; S.reload = () => loc.reload(); } catch (x) {} };
  const poll = () => {
    Promise.resolve(env.fetch('/preview/version/' + lane, { cache: 'no-store' })).then(r => r.json()).then(v => {
      if (!v || typeof v.head !== 'string') return; if (!S.seen) { S.seen = v; return; } if (campPreviewSame(S.seen, v) || S.pill) return;
      show(); // a new commit: the pill, and nothing else; he decides
    }).catch(() => {});
  };
  poll(); S.timer = env.setInterval(poll, CAMPPREVIEW.pollMs); if (typeof env.onKey === 'function') env.onKey(S.key); return S;
}
if (typeof window === 'object' && typeof location === 'object' && typeof location.search === 'string' && typeof fetch === 'function') {
  campPreviewStart({ location, document, fetch: (u, o) => fetch(u, o), setInterval: (f, ms) => setInterval(f, ms), clearInterval: h => clearInterval(h), busy: () => campPreviewBusy(window.game), onKey: f => window.addEventListener('keydown', f) });
}
