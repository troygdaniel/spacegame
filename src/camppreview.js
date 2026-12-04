// ---------- The PREVIEW LANE's auto-reload (card space-game-preview-lane, step 3; -5: committed work only, never in a flight; tools/preview-server.mjs, docs/PREVIEW.md) ----------
// A page served by a preview lane (http://127.0.0.1:8820/<lane>/index.html?lab=1&preview=1) asks the lane server every CAMPPREVIEW.pollMs "what is your version?" (GET /preview/version/<lane>: the lane's HEAD hash).
// ONLY A NEW COMMIT counts (the head): editing a file, a test or a doc moves nothing (the file time the server also sends is for people, not for the reload). A page must never restart while Troy flies: when the head has changed
// and he is in a flight (a campaign scene in play: env.busy()), a pill "New version ready: click to reload" waits at the top right; the page reloads when he clicks it or when the flight is over (the briefing, the debrief, a menu).
// Out of a flight it shows the thin strip "new version: reloading" for CAMPPREVIEW.stripMs and reloads. The reload keeps the address (?lab=1 and the rest) and his settings (the N panel and the lab keep theirs in localStorage).
// Nothing runs on any other page: the address must say ?preview=1 and the page must be a lane's (the first folder of its path is the lane name). A failed ask is silent and tried again.
//   campPreviewLane(pathname, search)   the lane's name, or '' when this is not a lane page (no ?preview=1, or no lane in the path)
//   campPreviewSame(a, b)               is the head the same (a version is { head, mtime }; only the head decides)
//   campPreviewBusy(game)               is he flying: a running campaign scene in play
//   campPreviewStart(env)               env = { location, document, fetch, setInterval, setTimeout, busy }: starts the poll when the page is a lane's; returns the poll's state { lane, seen, stop() } or null
const CAMPPREVIEW = { pollMs: 2000, stripMs: 1000, text: 'new version: reloading', pill: 'New version ready: click to reload' };
function campPreviewLane(pathname, search) {
  if (!/[?&]preview=1(?:&|$)/.test(String(search || ''))) return '';
  const m = /^\/([A-Za-z0-9][A-Za-z0-9_-]{0,39})\//.exec(String(pathname || '')); return m ? m[1] : '';
}
function campPreviewSame(a, b) { return !!a && !!b && a.head === b.head; }
function campPreviewBusy(game) { try { return game.scene.getScenes(true).some(sc => sc && sc.camp && sc.mode === 'play'); } catch (e) { return false; } } // (no game or no scene answers: not flying)
function campPreviewStart(env) {
  const loc = env && env.location; if (!loc || typeof loc.pathname !== 'string' || typeof loc.search !== 'string') return null;
  const lane = campPreviewLane(loc.pathname, loc.search); if (!lane || typeof env.fetch !== 'function') return null;
  const S = { lane, seen: null, waiting: false, pending: false, pill: null, timer: null, stop() { if (S.timer && env.clearInterval) env.clearInterval(S.timer); S.timer = null; } };
  const say = (text, click) => { try { const d = env.document, e = d.createElement('div'); e.textContent = text; e.setAttribute('style', click ? 'position:fixed;right:12px;top:8px;z-index:99999;background:#7fd4ff;color:#06121c;font:13px system-ui;padding:6px 12px;border-radius:14px;cursor:pointer' : 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#7fd4ff;color:#06121c;font:12px system-ui;text-align:center;padding:3px 0;pointer-events:none'); if (click) e.onclick = click; d.body.appendChild(e); return e; } catch (x) { return null; } };
  const busy = () => { try { return typeof env.busy === 'function' && env.busy() === true; } catch (x) { return false; } };
  const go = () => { S.waiting = true; say(CAMPPREVIEW.text); env.setTimeout(() => { if (busy()) { S.waiting = false; S.pill = S.pill || say(CAMPPREVIEW.pill, () => loc.reload()); } else loc.reload(); }, CAMPPREVIEW.stripMs); };
  const poll = () => {
    if (S.waiting) return;
    if (S.pending && !busy()) return go(); // the flight is over: the new version waits no longer
    Promise.resolve(env.fetch('/preview/version/' + lane, { cache: 'no-store' })).then(r => r.json()).then(v => {
      if (!v || typeof v.head !== 'string') return; if (!S.seen) { S.seen = v; return; } if (campPreviewSame(S.seen, v) || S.waiting || S.pending) return;
      if (busy()) { S.pending = true; S.pill = say(CAMPPREVIEW.pill, () => loc.reload()); } else go(); // in a flight: the pill, never a restart
    }).catch(() => {});
  };
  poll(); S.timer = env.setInterval(poll, CAMPPREVIEW.pollMs); return S;
}
if (typeof window === 'object' && typeof location === 'object' && typeof location.search === 'string' && typeof fetch === 'function') {
  campPreviewStart({ location, document, fetch: (u, o) => fetch(u, o), setInterval: (f, ms) => setInterval(f, ms), clearInterval: h => clearInterval(h), setTimeout: (f, ms) => setTimeout(f, ms), busy: () => campPreviewBusy(window.game) });
}
