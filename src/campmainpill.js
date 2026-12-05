// ---------- The MAIN page's "Landed" pill (card space-game-main-reload-pill; Troy, 5 Dec 2026: "anything you can do to help with that cycle, lets do") ----------
// While he plays the main game with the lab link (localhost:8031, ?lab=1), a small quiet pill says what just landed on main: "Landed: <what> - tap to reload". A TAP reloads; nothing else does: the page never reloads by itself, and the pill takes no key (R is the
// missile key) and no focus. It shows at the top right (the bottom bars stay clear), fades after 20 s, and comes back on the next landing.
// How it knows: every 25 s it asks the lane server (http://127.0.0.1:8820/preview/version/main, tools/preview-server.mjs: the main checkout's HEAD and, in plain words, what landed: the card's change, 60 characters at most). A tab that is hidden does not ask
// (it asks once when it is shown again). A failed ask is silent. The first answer is the baseline; the pill shows when the head changes after it.
// Lab only: no ?lab=1, or a page that is a preview lane's own (src/camppreview.js has its pill), or any page that is not on this machine, runs none of it. The shipped game for other players never has ?lab=1, so it never asks anything.
//   campMainPillOn(loc)          does this page ask: ?lab=1, no ?preview=1, on 127.0.0.1 or localhost (a lane's own port, 8820, is a lane page)
//   campMainPillText(name)       the pill's words: "Landed: <name> - tap to reload" (the name cut to 60 characters; none: "Landed: tap to reload")
//   campMainPillStart(env)       env = { location, document, fetch, setInterval, clearInterval, setTimeout, clearTimeout }: starts the poll when the page asks; returns { seen, pill, poll(), stop() } or null
const CAMPMAINPILL = { url: 'http://127.0.0.1:8820/preview/version/main', pollMs: 25000, showMs: 20000 };
function campMainPillOn(loc) {
  if (!loc || typeof loc.search !== 'string' || typeof loc.hostname !== 'string') return false;
  if (!/[?&]lab=1(?:&|$)/.test(loc.search) || /[?&]preview=1(?:&|$)/.test(loc.search)) return false;
  return (loc.hostname === '127.0.0.1' || loc.hostname === 'localhost') && String(loc.port || '') !== '8820';
}
function campMainPillText(name) { const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); return n ? 'Landed: ' + n + ' - tap to reload' : 'Landed: tap to reload'; }
function campMainPillStart(env) {
  const loc = env && env.location; if (!campMainPillOn(loc) || typeof env.fetch !== 'function') return null;
  const K = CAMPMAINPILL, S = { seen: null, pill: null, hide: null, timer: null, stop() { if (S.timer && env.clearInterval) env.clearInterval(S.timer); S.timer = null; drop(); } };
  const drop = () => { if (S.hide && env.clearTimeout) env.clearTimeout(S.hide); S.hide = null; try { if (S.pill && S.pill.remove) S.pill.remove(); } catch (e) { /* gone */ } S.pill = null; };
  const show = name => {
    drop();
    try {
      const el = env.document.createElement('div'); el.textContent = campMainPillText(name);
      el.setAttribute('style', 'position:fixed;right:12px;top:8px;z-index:99999;max-width:60vw;background:#7fd4ff;color:#06121c;font:12px system-ui;padding:5px 11px;border-radius:14px;cursor:pointer;opacity:0.92;transition:opacity 0.6s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;user-select:none');
      el.onmousedown = e => { if (e && e.preventDefault) e.preventDefault(); }; // a tap does not take the game's keyboard focus
      el.onclick = () => loc.reload();
      env.document.body.appendChild(el); S.pill = el;
      if (env.setTimeout) S.hide = env.setTimeout(() => { try { el.style.opacity = '0'; } catch (e) { /* gone */ } S.hide = env.setTimeout(drop, 700); }, K.showMs); // it fades after 20 s
    } catch (e) { S.pill = null; }
  };
  S.poll = () => {
    try { if (env.document && env.document.hidden) return Promise.resolve(); } catch (e) { /* ask anyway */ }
    return Promise.resolve(env.fetch(K.url, { cache: 'no-store' })).then(r => r.json()).then(v => {
      if (!v || typeof v.head !== 'string' || !v.head) return;
      if (!S.seen) { S.seen = v; return; } // the first answer: what the page was loaded on
      if (S.seen.head === v.head) return;
      S.seen = v; show(v.name); // a new landing: the pill, and nothing else; he decides
    }).catch(() => {});
  };
  S.poll(); S.timer = env.setInterval(S.poll, K.pollMs);
  try { if (env.document && env.document.addEventListener) env.document.addEventListener('visibilitychange', () => { if (!env.document.hidden) S.poll(); }); } catch (e) { /* no event */ }
  return S;
}
if (typeof window === 'object' && typeof location === 'object' && typeof fetch === 'function' && typeof document === 'object' && typeof location.hostname === 'string') {
  campMainPillStart({ location, document, fetch: (u, o) => fetch(u, o), setInterval: (f, ms) => setInterval(f, ms), clearInterval: h => clearInterval(h), setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: h => clearTimeout(h) });
}
