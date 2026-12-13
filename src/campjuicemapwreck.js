// ---------- The Tab map remembers where ships died (card space-game-critic3-12dec; Troy, 12 Dec 2026: "keep going": the same brief as the night, have fun, a mix of feel and looks) ----------
// Before: the map showed a ring where something blew up only if the map was open at that moment (src/campmapfire.js is given the fight's events only while it is open). Opened a few seconds after a fight, it
// showed the ships that were left and nothing of the fight: not where it was, not who lost what.
// Now each ship that dies leaves a cross on the map where it died (a fixed size on the screen, drawn over the ships' dots with a dark edge, so it can be found in the middle of a fight), in its side's colour (the colours of the kill's own marks, src/campmoments.js), strong at first and fading over CAMPJMAPWRECK.ms. So Tab after
// a fight shows where the fight was and how it went, and a wingman lost far away has a place. A torpedo shot down leaves none. The newest CAMPJMAPWRECK.cap are kept.
// The picture only (src/campjuice.js): the deaths are read from the sim's own boom events, nothing is written. No sound. Nothing is drawn outside the map's frame.
// Switch: CAMP.flags.mapwrecks (the N panel, View), ?mapwrecks=0 in the address, and ?juice=0 with the rest of the feel pieces. Off: the map is as before.
//   campJuiceMapWreckAt(age)          PURE: a cross at an age in ms: { a (strength), ring (0..1: the first moment's ring, 0 after) }, or null when it is over
//   campJuiceMapWreckNote(Q, e, t)    a boom event at the battle clock t -> a cross kept in Q.list (true), or false when it is not one to keep
//   campJuiceMapWreckPaint(s, g, X, Y, F)   once a frame from campMapPaint (src/campmapdraw.js), OVER the ships' marks: draws the crosses on the map's Graphics; the number drawn
const CAMPJMAPWRECK = {
  ms: 45000,                                 // a cross's life on the battle clock
  hot: 1200,                                 // the first moment: a small ring round it, and the cross at its strongest
  a: 1, low: 0.9,                            // its strength at first, and what the long fade starts from once the first moment is over
  arm: 7, big: 10,                           // half the cross in SCREEN px, whatever the map's zoom (a cruiser or a mothership: big). (Seen 12 Dec: at 4 px under the dots a fight's crosses could not be found: the whole fight is a 30 px cluster at 100%)
  w: 2, wBig: 2.5,                           // the strokes' width
  back: 0x03070f, backA: 0.8, backW: 2,      // a dark stroke under each (the map's own ground colour, backW px wider), so a cross stands off the dots it lies on
  ring: 13,                                  // the first moment's ring grows to this many px
  cap: 24                                    // the most crosses kept (the oldest goes)
};
function campJuiceMapWreckAt(age) {
  const K = CAMPJMAPWRECK; if (!(age >= 0) || age >= K.ms) return null;
  if (age < K.hot) { const q = age / K.hot; return { a: K.a - (K.a - K.low) * q, ring: 1 - q }; }
  return { a: K.low * (1 - (age - K.hot) / (K.ms - K.hot)), ring: 0 };
}
function campJuiceMapWreckAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]mapwrecks=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceMapWreckNote(Q, e, t) {
  if (!Q || !e || e.type !== 'boom' || e.kind === 'torpedo' || !isFinite(e.x) || !isFinite(e.y)) return false;
  const color = typeof campMomentsColor === 'function' && typeof campMomentsSide === 'function' ? campMomentsColor(campMomentsSide(e)) : 0x9fb3c8;
  if (Q.list.length >= CAMPJMAPWRECK.cap) Q.list.shift();
  Q.list.push({ x: e.x, y: e.y, t0: t, big: !!e.big, color });
  return true;
}
function campJuiceMapWreckPaint(s, g, X, Y, F) {
  const Q = s && s.juice && s.juice.mapwreck, C = s && s.camp; if (!Q || !C || !Q.list.length || !g || !F) return 0;
  if (!campJuiceOn('mapwrecks') || campJuiceMapWreckAddrOff()) return 0;
  const K = CAMPJMAPWRECK; let n = 0;
  for (let i = Q.list.length - 1; i >= 0; i--) {
    const w = Q.list[i], A = campJuiceMapWreckAt(C.t - w.t0);
    if (!A) { Q.list.splice(i, 1); continue; }
    const x = X(w.x), y = Y(w.y), r = w.big ? K.big : K.arm;
    if (x < F.x + r || x > F.x + F.w - r || y < F.y + r || y > F.y + F.h - r) continue; // off the map's frame: not drawn on its edge (a place that is over is no place to fly to)
    const lw = w.big ? K.wBig : K.w;
    g.lineStyle(lw + K.backW, K.back, K.backA * A.a); g.lineBetween(x - r, y - r, x + r, y + r); g.lineBetween(x - r, y + r, x + r, y - r); // the dark stroke under it fades with it
    g.lineStyle(lw, w.color, A.a); g.lineBetween(x - r, y - r, x + r, y + r); g.lineBetween(x - r, y + r, x + r, y - r);
    if (A.ring > 0) { g.lineStyle(1, w.color, 0.6 * A.ring); g.strokeCircle(x, y, r + (K.ring - r) * (1 - A.ring) + 2); }
    n++;
  }
  return n;
}
campJuicePart({
  id: 'mapwrecks', flag: 'mapwrecks',
  reset(s) { s.juice.mapwreck = { list: [] }; },
  event(s, e) { if (e.type === 'boom' && !campJuiceMapWreckAddrOff()) campJuiceMapWreckNote(s.juice.mapwreck, e, s.camp.t); },
  idle(s) { const Q = s.juice && s.juice.mapwreck; if (Q && Q.list.length) Q.list.length = 0; }
});
