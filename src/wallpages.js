// ---------- THE MISSIONS, REFIT AND RANK PAGES ON THE WALL SCREEN (card space-game-pages-on-wall-screen; Troy, 12 Dec 2026: the three pages "move onto the wall screen"). PLAY LANE ONLY, NOT FOR MAIN. ----------
// The ready room after a mission is the opening's picture with ONE screen on its wall (src/readyroomlook.js). The three pages its rows open (Missions, Refit, Rank: src/scrhub.js, drawn by src/scrhubdraw.js) were still rounded
// page panels floating over the dimmed room. With this file a page is ON that wall screen: the room's camera goes into the screen until its glass is the whole frame, the glass is the mission board's own (the dark ground, the
// panel between two rules, a cyan heading with its short rule: src/briefscreendraw.js), and the page's words lie on it in the board's typeface with square tiles (src/wallpages.css, under the class rrl-pg). Esc: the camera
// comes back out to the room. Beside the glass, in a window wider than 16:9, is the plain dark ground.
// Drawing and layout only: the pages are the SAME pages (every word, key, click, price and save as they were); the heading on the glass is the word the room's own row has for the page. No key is read here and nothing is written.
// SWITCH  CAMP.flags.wallpages (on), ?wallpages=0 puts the rounded panels over the dimmed room back. It only matters where the ready room's new look is drawn (readyRoomOn(): ?readyroom=0 is the old room and the old pages).
//   wallPagesOn()            the address, then the table's switch
//   wpgZoom(L)               PURE: how much bigger the wall is drawn when the wall screen's glass is the frame, and the point the zoom holds still
//   wpgCam(L, k)             PURE: the room's camera at the share k of the way into the wall screen (0: the room's own; 1: the glass covers the frame)
//   wpgStep(k, open, dt)     PURE: the share after dt ms, going in while a page is open and out when none is
//   wpgGlass(k), wpgWords(k) PURE: how much of the page's glass, and of the page's words, shows at the share k (the glass comes first, the words last)
//   wpgTick(sc, R, time, open)  once a frame (called by rrlTick): moves the share, the camera and the page's class and opacity; answers the share
//   wpgPaint(c, R, k)        the page's glass over the frame (called by rrlPaint, in the frame's units)
const WALLPAGES = {
  addr: 'wallpages',
  cls: 'rrl-pg',                                    // the class the stylesheet reads (src/wallpages.css)
  ms: { go: 460, back: 340 },                       // the way into the wall screen, and back out
  glass: 0.3, words: 0.55,                          // the page's glass begins to show at this share of the way in; the page's words at this one
  card: 0.5,                                        // on the way back the room's own card is seen again under this share
  ground: '#02060a',                                // beside the glass (the dark ground the opening's board stands on)
  bg: '#040a12', panel: '#07131f', line: 'rgba(42,88,115,0.9)', cyan: '#7fe9ff', rule: 'rgba(127,233,255,0.5)',   // the board's own colours (src/briefscreendraw.js BSCRLOOK)
  band: { y0: 64, y1: 650 },                        // the panel between the two rules, as the board's
  head: { x: 40, y: 32, rule: [40, 53, 80, 2] },    // the heading and its short rule, where the mission board has its own (BSCR.head.x and the rule from 40 to 120 of src/briefscreendraw.js): the two screens' headings stand in one place
  title: { board: 'scr.hub.missions', refit: 'scr.hub.refit', rank: 'scr.hub.rank' }   // the heading is the word the room's row has for the page
};
function wallPagesOn() { // the address (?wallpages=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]wallpages=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag(WALLPAGES.addr);
}
const wpgEase = p => { p = Math.max(0, Math.min(1, +p || 0)); return p * p * (3 - 2 * p); };
function wpgZoom(L) { // the glass (L.glass, on the wall, before the room's lift) covers the 1280 by 720 frame: the scale, and the fixed point that brings the glass's middle to the frame's
  const g = L.glass, oy = L.cam.oy || 0, z = Math.max(1280 / g.w, 720 / g.h), gx = g.x + g.w / 2, gy = g.y + g.h / 2;
  return { z, cx: (640 - z * gx) / (1 - z), cy: (360 + oy - z * gy) / (1 - z) };
}
function wpgCam(L, k) { // a zoom about one point, even in the logarithm, so the screen comes at a steady pace
  const Z = wpgZoom(L), e = wpgEase(k), c = Object.assign({}, L.cam);
  if (e <= 0) return c;
  c.z = Math.exp(Math.log(Z.z) * e); c.cx = Z.cx; c.cy = Z.cy; return c;
}
function wpgStep(k, open, dt) { const M = WALLPAGES.ms; dt = Math.max(0, Math.min(100, +dt || 0)); k = +k || 0; return open ? Math.min(1, k + dt / M.go) : Math.max(0, k - dt / M.back); }
const wpgGlass = k => wpgEase((k - WALLPAGES.glass) / (1 - WALLPAGES.glass));
const wpgWords = k => wpgEase((k - WALLPAGES.words) / (1 - WALLPAGES.words));
function wpgTick(sc, R, time, open) {
  const X = R && R.rrl, W = WALLPAGES; if (!X) return 0;
  const on = wallPagesOn(), dt = X.pgT == null ? 0 : time - X.pgT; X.pgT = time;
  if (open) X.pgId = String(sc.hub.open);
  X.pg = on ? wpgStep(X.pg, !!open && !R.going, dt) : 0;
  if (!R.going && (X.pg > 0 || X.pgCam)) { X.st.cam = wpgCam(X.L, X.pg); X.pgCam = X.pg > 0; } // (the walk through the door has the camera when it goes: rrlPush)
  const hub = sc.scrHub, el = hub && hub.on === true && hub.el;
  if (el && el.classList) {
    const page = on && hub.id !== 'ready'; if (el.classList.contains(W.cls) !== page) el.classList.toggle(W.cls, page);
    if (on && !R.going && el.style) { const a = page ? wpgWords(X.pg) : 1 - wpgEase(X.pg / W.card), s = a >= 1 ? '' : String(a); if (el.style.opacity !== s) el.style.opacity = s; } // the page's words come last on the way in; the room's card is back last on the way out
  }
  return X.pg;
}
function wpgPaint(c, R, k) { // in the frame's units: the dark ground the whole picture wide, then the board's glass on the frame, its panel, its two rules, the heading and its short rule
  const W = WALLPAGES, S = OPENSTAGE, a = wpgGlass(k); if (!(a > 0)) return false;
  const id = R.rrl.pgId, key = W.title[id], word = key && typeof uiText === 'function' ? uiText(key) : '';
  c.save(); c.globalAlpha = a;
  c.fillStyle = W.ground; c.fillRect(-S.OX, 0, 1280 + 2 * S.OX, 720);
  c.fillStyle = W.bg; c.fillRect(0, 0, 1280, 720); c.fillStyle = W.panel; c.fillRect(0, W.band.y0, 1280, W.band.y1 - W.band.y0);
  c.fillStyle = W.line; c.fillRect(0, W.band.y0 - 0.5, 1280, 1.4); c.fillRect(0, W.band.y1 - 0.5, 1280, 1.4);
  c.fillStyle = W.rule; c.fillRect(W.head.rule[0], W.head.rule[1], W.head.rule[2], W.head.rule[3]);
  if (word) { c.font = '700 15px ui-monospace,Menlo,monospace'; c.fillStyle = W.cyan; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(String(word).toUpperCase(), W.head.x, W.head.y); }
  c.restore(); return true;
}
