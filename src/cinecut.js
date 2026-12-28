// ---------- Comic cuts between screens: from the briefing into the flight (look build, mock 6; Troy, 28 Dec 2026) ----------
// Going from the briefing (or the ready room) into the flight used to be go()'s dip: 280 ms down to black, the next scene starts, 300 ms up out of black (src/common.js; the flight's own fadeIn).
// With this switch on it is a comic cut: the old picture shrinks into a panel on the left of an old-paper page with a halftone wipe running over it, the flight comes in from the right as the next
// panel and opens to the whole window, and a yellow caption box slams on with the mission's own number and name (the briefing card's words: camp.ui.mission), stays a moment in the corner and slides away.
// THE TIME IS TODAY'S OR LESS. The dip took 580 ms before the flight was whole; the cut's page is gone at 580 ms too (CINECUT.ms.total), and the flight STARTS at 120 ms where it started at 280, so a key
// reaches it sooner, never later. Nothing takes a key: the cut is a picture over the canvas that the pointer and the keyboard go straight through; the caption that lingers after is only words in a corner.
// HOW. A canvas of the page's own lies over the game's canvas for the length of the cut. Each frame, after Phaser has drawn (the game's 'postrender'), the game's canvas is copied in: once as the old
// picture, then live as the new one. The clock is the game's own frame time (its 'step'), at most CINECUT.ms.step a frame, so the long frame in which the flight is made does not eat the cut. The flight's own rise out of black is
// stopped once (a black fade only: a warp's white flash is left as it is). No blend mode, no filter.
// The switch: cinecut (src/feat_cinecut.js; under the cinematic look's master). Off, in plain Node, with no motion wanted, or to any screen that is not the flight: go() as it was.
//   cineCutOn()                      is the switch on
//   cineCutWants(from, key, data)    PURE: is this change of screens one the cut is for (into the flight, from another screen; not a quick restart)
//   cineCutWords(data)               the caption: the mission's number and name in the briefing card's words, or '' when the mission has none
//   cineCutPlan(ms)                  PURE: the page at ms into the cut: { page, old, next, cap, starts, done }, places as shares of the window
//   cineCutDraw(ctx, w, h, P, a, b, words)   the page on a 2D context w by h: a the old picture, b the new one (canvases, or null)
//   cineCutGo(scene, key, data)      go()'s hook: true when the cut took the change (the scene is leaving and the next one will start)
const CINECUT = {
  ms: {
    total: 580,                  // the page is gone and the flight is whole: go()'s 280 down and the flight's 300 up
    start: 120,                  // the next scene starts (go() started it at 280)
    shrink: 150,                 // the old picture is a panel on the left by now
    wipe: [70, 330],             // the halftone runs over the old panel
    oldOut: [380, 470],          // and the old panel goes
    slide: [150, 330],           // the new panel comes in from the right
    open: [370, 580],            // and opens to the whole window
    cap: 230, capHold: 1300, capOut: 300,   // the caption lands, stays, slides away (it is in a corner of the whole picture by then)
    step: 34,                    // the most one frame may count for
    guard: 4000                  // real ms after which a cut that has not finished is ended whatever happened (a tab in the background draws no frames)
  },
  margin: 0.027, split: 0.44, gap: 0.5,   // the page's margin (a share of the width), the old panel's width, where the new panel's left edge stands
  tilt: 0.012, capTilt: -0.03, capPx: 0.0203, lw: 0.004,   // radians; the caption's letters and the panels' border as shares of the width
  z: 30,                         // over the page's panels (the card host is 6, Settings 20)
  maxW: 1280,                    // the cut's own canvas is never wider than this
  st: null
};
function cineCutOn() { return typeof campFeatureOn === 'function' && campFeatureOn('cinecut'); }
function cineCutWants(from, key, data) { return key === 'Campaign' && from !== 'Campaign' && !(data && data.quick === true); }
function cineCutWords(data) {
  try {
    const d = data || {}, level = d.level || 1; if (typeof level !== 'number' || typeof campMissions !== 'function' || typeof uiText !== 'function') return '';
    const n = campMissions(level).length; let mi = d.mission;
    if (mi == null) { const P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; mi = P && P.level === level ? P.mission | 0 : 0; }
    mi = mi | 0; if (!(n > 0) || mi < 0 || mi >= n) return '';
    const key = 'camp.m.' + level + '.' + (mi + 1) + '.title', title = uiText(key); if (!title || title === key) return '';
    return String(uiText('camp.ui.mission', { n: typeof campMissionNoAll === 'function' ? campMissionNoAll(level, mi) : mi + 1, of: n, title })).toUpperCase();
  } catch (e) { return ''; }
}
function cineCutPlan(ms) {
  const T = CINECUT.ms, K = CINECUT, q = Math.max(0, +ms || 0), e = typeof comicEase === 'function' ? comicEase : (x => (x < 0 ? 0 : x > 1 ? 1 : x)), lin = (a, b, t) => a + (b - a) * t, span = r => (q - r[0]) / (r[1] - r[0]);
  const m = K.margin, s1 = e(q / T.shrink), s2 = e(span(T.slide)), open = e(span(T.open)), capEnd = T.cap + T.capHold + T.capOut, c = q - T.cap;
  const page = q < T.total, mh = m * 16 / 9;   // (the margin is the same px on both sides: a share of the width, written as a share of the height)
  const old = q < T.oldOut[1] ? { x: lin(0, m, s1), y: lin(0, mh, s1), w: lin(1, K.split, s1), h: lin(1, 1 - 2 * mh, s1), rot: -K.tilt * s1, a: q < T.oldOut[0] ? 1 : 1 - span(T.oldOut), wipe: Math.max(0, Math.min(1.6, span(T.wipe) * 1.6)) } : null;
  const x0 = lin(1.02, K.gap, s2), next = q >= T.slide[0] && page ? { x: lin(x0, 0, open), y: lin(mh + 0.05 * (1 - s2), 0, open), w: lin(K.gap - m, 1, open), h: lin(1 - 2 * mh, 1, open), rot: K.tilt * (1 - open), lw: 1 - open } : null;
  const cap = c > 0 && q < capEnd ? { x: lin(K.gap + 0.036, 0.036, open), y: lin(0.125, 0.06, open), k: typeof comicSlam === 'function' ? comicSlam(c / 1000) : 1, gone: c > T.capHold ? e((c - T.capHold) / T.capOut) : 0 } : null;
  return { page, old, next, cap, starts: q >= T.start, done: q >= Math.max(T.total, capEnd) };
}
function cineCutDraw(ctx, w, h, P, a, b, words) {
  const K = CINECUT, C = COMICKIT, lw = Math.max(2, K.lw * w);
  ctx.save(); if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, w, h);
  if (P.page) {
    ctx.fillStyle = C.page; ctx.fillRect(0, 0, w, h); comicDots(ctx, 0, 0, w, h, Math.max(8, w * 0.011), 'rgba(120,100,60,0.18)', (u, v) => 0.4 + 0.5 * v);
    if (P.old) { // the old picture, a panel now, and the halftone that runs over it from the left
      const o = P.old, ow = o.w * w, oh = o.h * h; ctx.save(); ctx.globalAlpha = o.a; ctx.translate(o.x * w, o.y * h); ctx.rotate(o.rot);
      if (a) ctx.drawImage(a, 0, 0, ow, oh); else { ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, ow, oh); }
      if (o.wipe > 0) comicDots(ctx, 0, 0, ow, oh, Math.max(8, w * 0.0095), 'rgba(10,10,14,0.55)', (u, v) => Math.max(0, Math.min(1, o.wipe - (1 - u) * 0.8 - v * 0.3)));
      ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.strokeRect(0, 0, ow, oh); ctx.restore();
    }
    if (P.next) { // the new picture: the next panel, the window's own shape kept (its middle shows while the panel is narrow)
      const n = P.next, nw = n.w * w, nh = n.h * h, iw = w * (nh / h); ctx.save(); ctx.translate(n.x * w, n.y * h); ctx.rotate(n.rot);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, nw, nh); ctx.clip(); if (b) ctx.drawImage(b, -(iw - nw) / 2, 0, iw, nh); else { ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, nw, nh); } ctx.restore();
      if (n.lw > 0.02) { ctx.lineWidth = lw * n.lw; ctx.strokeStyle = C.ink; ctx.strokeRect(0, 0, nw, nh); }
      ctx.restore();
    }
  }
  if (P.cap && words) comicCap(ctx, P.cap.x * w - P.cap.gone * w * 0.6, P.cap.y * h, words, K.capPx * w * P.cap.k, K.capTilt);
  ctx.restore();
}

// ---- the page's side ----
function cineCutEnd(st) { // the cut is over (or gave up): its canvas and its listener go; a scene that was never started is started now
  if (!st || st.over) return; st.over = true;
  try { if (st.game && st.game.events) { st.game.events.off('postrender', st.frame); st.game.events.off('step', st.tick); } } catch (e) { /* gone with the game */ }
  try { if (st.timer) clearTimeout(st.timer); } catch (e) { /* no timers */ }
  try { if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el); } catch (e) { /* already gone */ }
  if (CINECUT.st === st) CINECUT.st = null;
  if (!st.started) { st.started = true; try { st.scene.scene.start(st.key, st.data); } catch (e) { /* the scene is gone: nothing to start from */ } }
}
function cineCutFit(st) { // the cut's canvas lies exactly over the game's
  const c = st.game.canvas, r = c.getBoundingClientRect(), S = st.el.style, k = Math.min(1, CINECUT.maxW / Math.max(1, c.width)), w = Math.max(2, Math.round(c.width * k)), h = Math.max(2, Math.round(c.height * k));
  if (st.el.width !== w || st.el.height !== h) { st.el.width = w; st.el.height = h; }
  S.left = r.left + 'px'; S.top = r.top + 'px'; S.width = r.width + 'px'; S.height = r.height + 'px';
}
function cineCutNoRise(st) { // the flight's own rise out of black would show inside the new panel: it is stopped, once (black only)
  if (st.rise) return;
  try {
    const T = st.game.scene.getScene(st.key), cam = T && T.cameras && T.cameras.main, f = cam && cam.fadeEffect;
    if (f && f.isRunning) { st.rise = true; if (!f.red && !f.green && !f.blue && typeof f.reset === 'function') f.reset(); }
  } catch (e) { st.rise = true; }
}
function cineCutFrame(st) {
  if (st.over) return;
  try {
    const T = CINECUT.ms, ctx = st.ctx; cineCutFit(st);
    if (!st.a) { st.a = cineBgCanvas(st.el.width, st.el.height); st.a.getContext('2d').drawImage(st.game.canvas, 0, 0, st.el.width, st.el.height); st.q = 0; st.pend = 0; }   // the first frame: the old picture is kept
    else { st.q += Math.max(0, Math.min(T.step, +st.pend || 0)); st.pend = 0; }
    const P = cineCutPlan(st.q);
    if (P.starts && !st.started) { st.started = true; st.scene.scene.start(st.key, st.data); }
    if (st.started) cineCutNoRise(st);
    cineCutDraw(ctx, st.el.width, st.el.height, P, st.a, st.started && st.frames > 0 ? st.game.canvas : null, st.words);
    if (st.started) st.frames++;
    if (P.done) cineCutEnd(st);
  } catch (e) { cineCutEnd(st); }
}
function cineCutGo(s, key, data) {
  if (!cineCutOn() || !s || s.leaving || !cineCutWants(s.scene && s.scene.key, key, data)) return false;
  if (typeof campJuiceStill === 'function' && campJuiceStill()) return false;
  if (typeof cineStillOk !== 'function' || !cineStillOk() || typeof comicCap !== 'function') return false;
  const game = s.game, canvas = game && game.canvas; if (!game || !game.events || typeof game.events.on !== 'function' || !canvas || typeof canvas.getBoundingClientRect !== 'function' || !s.scene || typeof s.scene.start !== 'function') return false;
  if (CINECUT.st) cineCutEnd(CINECUT.st);
  let el = null, ctx = null;
  try {
    el = document.createElement('canvas'); ctx = el.getContext('2d'); if (!ctx) return false;
    const S = el.style; S.position = 'fixed'; S.pointerEvents = 'none'; S.zIndex = String(CINECUT.z); S.margin = '0';
    document.body.appendChild(el);
  } catch (e) { return false; }
  const st = { scene: s, game, key, data, el, ctx, words: cineCutWords(data), a: null, q: 0, pend: 0, frames: 0, started: false, rise: false, over: false, frame: null, tick: null, timer: null };
  st.frame = () => cineCutFrame(st); st.tick = (time, delta) => { st.pend += +delta || 0; };
  s.leaving = true; CINECUT.st = st;
  game.events.on('step', st.tick); game.events.on('postrender', st.frame);
  try { st.timer = setTimeout(() => cineCutEnd(st), CINECUT.ms.guard); } catch (e) { st.timer = null; }
  return true;
}
