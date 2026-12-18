// ---------- THE BRIEFING'S MAP OPENS ON THE WHOLE SYSTEM (Troy, 17 Dec 2026: "the map in the mission briefing.. it would be good if it starts zoomed out.. with the united planets, inner worlds, rim republic, which includes the new and "old" rim") ----------
// The walk-in's briefing (src/walkinbrief.js, src/walkinbriefdraw.js) opened already close in on the road. With this on it OPENS FAR OUT, on all of Sol, and shows the political picture first: THE UNITED PLANETS as the whole (the map's title), THE INNER
// WORLDS (Earth and Mars, with the Moon) as a soft disc round the Sun, and THE RIM REPUBLIC as everything outside it, in two bands: the "OLD" RIM (Jupiter and its moons) and THE NEW RIM (Saturn and beyond). It is held a moment, then the camera CLOSES IN
// (an ease, about two and a half seconds) and ends exactly on the first beat's own view, so every later beat is as it was. Enter during it finishes it at once and goes to the next beat as ever; Left, Esc and the beats' own clock are not changed.
// A LOOK ONLY: nothing of the mission, the road or the beats is read but where the places are. The regions are made from the level's own places (the Sun, Mars, Jupiter, Saturn of the Sol card, src/campsol.js): a level with no such places (another star)
// opens as before. The names on the map are content keys: the intro film's own where it has them (intro.name.united, intro.map.republic, intro.map.newrim), and two new ones (walkin.brief.lbl.inners, walkin.brief.lbl.oldrim: DRAFT words, Troy's to change).
// The switch: CAMP.flags.briefwide (ON in the table), ?briefwide=0 / ?briefwide=1. Off: the briefing opens as it did, to the number.
//   briefwideOn()                 the switch
//   briefwidePlan(plan)           PURE: the wide picture of a plan, or null: { view: { s, cx, cy }, sun: { x, y }, rIn, rSplit, rOut, side (-1: the names stand left of the Sun, 1: right), labels: [{ id, key, x, y }] } (world px)
//   briefwideNew(plan, st)        the briefing's state begins on it (walkinBriefNew calls it): st.wide, and the camera's start
//   briefwideView(plan, st)       the camera while it plays ({ s, cx, cy }), or null when it is over (the beat's own camera stands)
//   briefwideA(plan, st)          0 to 1: how much of the political picture shows (1 while it is held, gone by the time the camera is in)
//   briefwideEnd(plan, st)        finish it at once: the camera is where the first beat wants it (walkinBriefGo calls it before a beat change)
//   briefwideHold(st, b)          how long the first beat is held before it plays on by itself: its own time, or the opening's when that is longer
//   briefwideOpen(w, txt)         the drawing's names, made once (walkinBriefOpen)        briefwideDraw(w, g, pt, v, a)   the regions and their names, a frame        briefwideName(plan, p)   is this place named while the picture is wide
const BRIEFWIDE = {
  hold: 1.9,                                           // s the whole system is held before the camera moves
  zoom: 2.6,                                           // s the camera takes to close in (an ease)
  after: 0.7,                                          // s at least between the end of the close-in and the first beat playing on by itself
  pad: 0.09,                                           // the share of the frame left empty round the whole system
  inner: 1.15,                                         // the inner worlds reach this many times Mars's distance from the Sun
  split: 0.5,                                          // the line between the old rim and the new: this share of the way from Jupiter's distance to Saturn's
  out: 1.06,                                           // the rim reaches this many times the farthest place's distance
  nameR: 100,                                          // a place this large (px of the world) or larger is named while the picture is wide; so are the Sun and the road's far end
  names: { united: 'intro.name.united', inners: 'walkin.brief.lbl.inners', republic: 'intro.map.republic', oldrim: 'walkin.brief.lbl.oldrim', newrim: 'intro.map.newrim' },
  col: { inners: 0x3f8fe0, oldrim: 0xe8dfc6, newrim: 0xd2402e, rule: 0x7fe9ff },
  text: { united: '#e8f6ff', inners: '#8cc4ff', republic: '#f3ead0', oldrim: '#e8dfc6', newrim: '#ff9a86' }
};

function briefwideOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]briefwide=([^&#]*)/i.exec(String(location.search || '')), v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('briefwide');
}

function briefwidePlan(plan) {
  const pl = plan && plan.places, K = BRIEFWIDE, F = typeof WALKINBRIEF === 'object' ? WALKINBRIEF.frame : null; if (!pl || !F || !pl.sun || !pl.mars || !pl.jupiter || !pl.saturn || typeof campMapFit !== 'function') return null;
  const sun = { x: pl.sun.x, y: pl.sun.y }, far = id => Math.hypot(pl[id].x - sun.x, pl[id].y - sun.y), seen = Object.keys(pl).filter(id => pl[id] && !pl[id].hidden && isFinite(pl[id].x) && isFinite(pl[id].y));
  const rIn = far('mars') * K.inner, rJ = far('jupiter'), rS = far('saturn'); if (!(rIn > 0 && rJ > rIn && rS > rJ)) return null; // (a system that is not laid out like Sol: no wide picture, never a guess)
  const rSplit = rJ + (rS - rJ) * K.split, rOut = Math.max.apply(null, seen.map(far).concat(rS)) * K.out;
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; seen.forEach(id => { const p = pl[id]; b.x0 = Math.min(b.x0, p.x); b.x1 = Math.max(b.x1, p.x); b.y0 = Math.min(b.y0, p.y); b.y1 = Math.max(b.y1, p.y); });
  const fit = campMapFit(b, F, K.pad), view = { s: fit.s, cx: fit.cx, cy: fit.cy }, side = sun.x >= view.cx ? -1 : 1; // the names stand on the side of the Sun that has the most room
  const edge = Math.min(rOut, Math.abs((view.cx + side * F.w / 2 / view.s) - sun.x) - 40 / view.s), up = 46 / view.s, dn = 16 / view.s; // (the frame's side, in the world: the new rim's name is set in what of its band is on the screen)
  const labels = [
    { id: 'inners', key: K.names.inners, x: sun.x, y: sun.y - rIn * 0.56 },
    { id: 'republic', key: K.names.republic, x: sun.x + side * (rIn + edge) / 2, y: sun.y - up },
    { id: 'oldrim', key: K.names.oldrim, x: sun.x + side * (rIn + rSplit) / 2, y: sun.y + dn },
    { id: 'newrim', key: K.names.newrim, x: sun.x + side * (rSplit + edge) / 2, y: sun.y + dn }
  ];
  return { view, sun, rIn, rSplit, rOut, side, edge, labels };
}

function briefwideNew(plan, st) {
  if (!st || !briefwideOn()) return false; const W = briefwidePlan(plan); if (!W) return false;
  st.wide = W; st.v0 = { s: W.view.s, cx: W.view.cx, cy: W.view.cy }; return true;
}
const briefwideEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); }; // (a slow start and a slow stop: the camera leaves the wide picture gently and settles on the road)
const briefwideK = st => (st && st.wide && st.i === 0 ? briefwideEase((st.t - BRIEFWIDE.hold) / BRIEFWIDE.zoom) : 1);
function briefwideView(plan, st) {
  const W = st && st.wide; if (!W || st.i !== 0) return null; const k = briefwideK(st), f = plan.beats[0].fit, a = W.view; if (k >= 1) return null;
  const s = Math.exp(Math.log(a.s) + (Math.log(f.s) - Math.log(a.s)) * k), u = Math.abs(1 / a.s - 1 / f.s) > 1e-12 ? (1 / s - 1 / f.s) / (1 / a.s - 1 / f.s) : 1 - k; // the place the camera is going to slides across the screen in a straight line as the scale grows
  return { s, cx: f.cx + (a.cx - f.cx) * u, cy: f.cy + (a.cy - f.cy) * u };
}
function briefwideA(plan, st) { const W = st && st.wide; if (!W || st.i !== 0) return 0; const k = (st.t - BRIEFWIDE.hold) / BRIEFWIDE.zoom; return Math.max(0, Math.min(1, st.t / 0.5)) * (1 - Math.max(0, Math.min(1, (k - 0.08) / 0.5))); }
function briefwideEnd(plan, st) { if (!st || !st.wide) return false; st.wide = null; if (st.i === 0) { const f = plan.beats[0].fit; st.v0 = { s: f.s, cx: f.cx, cy: f.cy }; } return true; }
const briefwideHold = (st, b) => (st && st.wide && st.i === 0 ? Math.max(b.hold, BRIEFWIDE.hold + BRIEFWIDE.zoom + BRIEFWIDE.after) : b.hold);
function briefwideName(plan, p) { return !!p && (p.kind === 'star' || (+p.r || 0) >= BRIEFWIDE.nameR || (plan.road && plan.road.b && p.x === plan.road.b.x && p.y === plan.road.b.y)); }

// THE DRAWING (graphics calls and the game's own text only)
function briefwideOpen(w, txt) {
  if (!w || !w.st || !w.st.wide) return; const K = BRIEFWIDE, L = WALKINBRIEFLOOK, mk = (id, size) => txt(uiText(K.names[id]), size, K.text[id], L.depth + 1, { fontStyle: 'bold' }).setOrigin(0.5).setVisible(false);
  w.wideT = { united: mk('united', 20).setOrigin(0, 0.5), inners: mk('inners', 12), republic: mk('republic', 17), oldrim: mk('oldrim', 12), newrim: mk('newrim', 12) };
}
function briefwideDraw(w, g, pt, v, a) {
  const T = w && w.wideT, W = w && w.st && w.st.wide, K = BRIEFWIDE, F = WALKINBRIEF.frame; if (!T) return;
  if (!W || !(a > 0.01)) { Object.keys(T).forEach(k => T[k].setVisible(false)); return; }
  const c = pt(W.sun.x, W.sun.y), R = r => r * v.s, C = K.col;
  // the regions, from the outside in: each a soft disc over the last, so the picture is lighter toward the Sun; then their edges
  g.fillStyle(C.newrim, 0.085 * a).fillCircle(c.x, c.y, R(W.rOut));
  g.fillStyle(0x07131f, 0.5 * a).fillCircle(c.x, c.y, R(W.rSplit)); g.fillStyle(C.oldrim, 0.085 * a).fillCircle(c.x, c.y, R(W.rSplit));
  g.fillStyle(0x07131f, 0.6 * a).fillCircle(c.x, c.y, R(W.rIn)); g.fillStyle(C.inners, 0.17 * a).fillCircle(c.x, c.y, R(W.rIn));
  g.lineStyle(1.5, C.inners, 0.7 * a).strokeCircle(c.x, c.y, R(W.rIn));
  g.lineStyle(1.5, C.newrim, 0.55 * a); if (typeof walkinBriefDash === 'function') walkinBriefDash(g, c.x, c.y, R(W.rSplit), 0, 64, 0.55); else g.strokeCircle(c.x, c.y, R(W.rSplit));
  g.lineStyle(1, C.newrim, 0.4 * a).strokeCircle(c.x, c.y, R(W.rOut));
  // the Republic's bracket: from the inner worlds' edge out to the frame's, the old rim and the new under it
  const by = c.y - 26, x0 = c.x + W.side * R(W.rIn), x1 = c.x + W.side * R(W.edge), xs = c.x + W.side * R(W.rSplit);
  g.lineStyle(1.5, C.oldrim, 0.8 * a).lineBetween(x0, by, x1, by).lineBetween(x0, by, x0, by + 8).lineBetween(x1, by, x1, by + 8).lineBetween(xs, by, xs, by + 8);
  // the names
  const put = (t, x, y) => t.setPosition(x, y).setAlpha(a).setVisible(true);
  W.labels.forEach(l => { const q = pt(l.x, l.y); put(T[l.id], q.x, q.y); });
  put(T.united, F.x + 44, F.y + 30); g.lineStyle(2, K.col.rule, 0.55 * a).lineBetween(F.x + 44, F.y + 46, F.x + 44 + (T.united.width || 230), F.y + 46);
}
