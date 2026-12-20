// ---------- Your kills are chalked up: tally marks beside your fighter after each kill (Troy, 19 Dec 2026, before a nap: "even if it was repetition, I would love to be able to play it over and over ... micro user delights") ----------
// Before: the kills of the fighter he flies were a number on the won card and nowhere in the flight; the streak's pips (src/campjuicekill.js) count only kills that follow each other within seconds.
// Now each kill of HIS chalks one more stroke on a small tally beside his fighter (four strokes and a slash across them for five, the way kills are painted under a cockpit), shown for CAMPJTALLY.ms after
// the kill and then gone: the newest stroke is drawn in as he watches. It is the run's whole count, so the sixth kill of a mission shows a crossed five and one. Past CAMPJTALLY.cap the board starts again.
// The picture only (src/campjuice.js): the sim's 'boom' event is read (by: whose shot it was), nothing is written, no random number is drawn; no sound (the kill confirm has the notes). Only for the fighter
// he flies. With reduced motion the newest stroke is simply there.
// Size: CAMP.touch.killtally times the numbers below (2 since night change 20, 19 Dec 2026: src/campjuice.js campJuiceTouch).
// Switch: CAMP.flags.killtally (ON; set here, so the sim's table is not touched), ?killtally=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceTallyShown(n)        PURE: how many strokes the board shows for n kills (1 to the cap, then from 1 again)
//   campJuiceTallyStrokes(k)      PURE: the k strokes in screen px from the board's left end: [{ x0, y0, x1, y1, slash }], every fifth a slash across the four before it
//   campJuiceTallyAt(age)         PURE: the board at an age in ms: { a (the whole board), grow (0 to 1: the newest stroke's length) }, or null when it is over
const CAMPJTALLY = {
  ms: 1900, fade: 450, grow: 170,            // how long the board shows after a kill, the last ms it fades over, ms the newest stroke takes to be drawn
  h: 9, gap: 4, group: 7, w: 1.6,            // a stroke's height, the space between strokes, the extra space between fives, the width (screen px)
  cap: 20,                                   // the most strokes on the board
  off: [14, 12],                             // where it starts: px right of and below the hull's edge
  color: 0x7df0c0
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.killtally === undefined) CAMP.flags.killtally = true;
const campJuiceTallyShown = n => (n > 0 ? ((Math.floor(n) - 1) % CAMPJTALLY.cap) + 1 : 0);
function campJuiceTallyStrokes(k) {
  const K = CAMPJTALLY, out = [];
  for (let i = 0; i < k; i++) {
    const grp = Math.floor(i / 5), j = i % 5, x0 = grp * (4 * K.gap + K.group);
    if (j < 4) out.push({ x0: x0 + j * K.gap, y0: 0, x1: x0 + j * K.gap, y1: K.h, slash: false });
    else out.push({ x0: x0 - K.gap * 0.6, y0: K.h * 0.8, x1: x0 + 3 * K.gap + K.gap * 0.6, y1: K.h * 0.2, slash: true });
  }
  return out;
}
function campJuiceTallyAt(age) {
  const K = CAMPJTALLY; if (!(age >= 0) || age >= K.ms) return null;
  return { a: age > K.ms - K.fade ? (K.ms - age) / K.fade : 1, grow: Math.min(1, age / K.grow) };
}
function campJuiceTallyAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]killtally=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'killtally', flag: 'killtally',
  reset(s) { s.juice.tally = { n: 0, t0: -1e9, drawn: 0 }; },
  event(s, e, me) {
    const Q = s.juice.tally; if (!Q || e.type !== 'boom' || !me || e.by !== me.id || e.team !== 'alien' || e.pod || e.kind === 'torpedo' || campJuiceTallyAddrOff()) return;
    Q.n++; Q.t0 = s.camp.t;
  },
  frame(s, dt, me, g) {
    const Q = s.juice.tally, C = s.camp, K = CAMPJTALLY; if (!Q) return; Q.drawn = 0;
    const A = campJuiceTallyAt(C.t - Q.t0); if (!A || !me || !(me.hp > 0) || !g || !Q.n) return;
    const z = campJuiceUnit(s) * campJuiceTouch('killtally'), L = campJuiceTallyStrokes(campJuiceTallyShown(Q.n)), ox = me.x + (me.r || 8) + K.off[0] * z, oy = me.y + (me.r || 8) + K.off[1] * z, grow = campJuiceStill() ? 1 : A.grow;
    g.lineStyle(K.w * z, K.color, 0.9 * A.a);
    L.forEach((q, i) => { const k = i === L.length - 1 ? grow : 1; g.lineBetween(ox + q.x0 * z, oy + q.y0 * z, ox + (q.x0 + (q.x1 - q.x0) * k) * z, oy + (q.y0 + (q.y1 - q.y0) * k) * z); });
    Q.drawn = L.length;
  }
});
