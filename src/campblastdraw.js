// ---------- A BLAST THROWS A SHOCKWAVE, AND A BIG SHIP'S SHAKES THE VIEW: the picture (Troy, 22 Dec 2026; item 4 of the night's looks) ----------
// WHAT is shown is src/campblast.js's answer (pure, tests/blast.mjs). This file is one more of the feel pieces (src/campjuice.js): it keeps a ring of `cap` records made at the reset (nothing is made per frame)
// and draws each as a thin circle on the pieces' shared Graphics (ADD, over the ships).
// WHEN: a kill the punch look stages (a hostile that breaks and spins first, src/camppunchdraw.js) asks campBlastAt at the moment it goes up, from where it went up: one line there, in its own "it goes up: once".
// Every other ship's end (a friend, the cruiser, the mothership, a kill with the punch look off) is heard here, from the sim's own 'boom' event. Not a torpedo, a missile or a pod.
// THE SHAKE is the main camera's own (the world's view; the page's panels are no part of it), never forced over a stronger one, as the punch look's kick is.
// THE PICTURE ONLY: the event's place and kind are read; nothing of the sim is written, and none of its random numbers is read. The clock is the punch look's (the battle's: a pause holds it all still).
// Switch: CAMP.flags.blast, ?blast=0 (and ?juice=0 with the rest of the feel pieces).
//   campBlastAt(s, x, y, R, kind, big)     a ship went up here: R its half length in world px
const CAMPBLAST_A = {}, CAMPBLAST_S = {};
const campBlastNow = s => (typeof campPunchClock === 'function' ? campPunchClock(s) : s && s.camp ? s.camp.t : 0);
const campBlastQuiet = s => !s || s.mode !== 'play' || !!s.mp || (typeof campPanelOpen === 'function' && campPanelOpen(s.pn) !== '') || !!(s.camp && s.camp.result); // the map, an order list, a card, the pause, the end: no shake
function campBlastAt(s, x, y, R, kind, big) {
  if (typeof cineFxBlastAt === 'function') cineFxBlastAt(s, x, y, R, kind, big); /* the cinematic look's fireball of a staged kill (src/cinefxdraw.js); nothing with its switch off */
  const Q = s && s.juice && s.juice.blast; if (!Q || !Q.list.length || typeof campBlastOn !== 'function' || !campBlastOn() || !campJuiceOn('blast') || campJuiceStill() || !isFinite(x) || !isFinite(y)) return false;
  const z = campJuiceUnit(s), p = Q.list[Q.i]; Q.i = (Q.i + 1) % Q.list.length;
  p.t0 = campBlastNow(s); p.x = x; p.y = y; p.R = Math.max(+R || 0, CAMP.blast.least * z); p.big = campBlastBig(kind, big); Q.n++;
  const cam = s.cameras && s.cameras.main, mid = cam && cam.midPoint, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, far = mid ? Math.hypot(x - mid.x, y - mid.y) * zoom : 0;
  const S = campBlastShake(kind, big, far, !campBlastQuiet(s), false, CAMPBLAST_S);
  if (S.px > 0 && cam && typeof cam.shake === 'function') { cam.shake(S.ms, S.px / (cam.width > 0 ? cam.width : 1280)); Q.shakes++; }
  return true;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'blast', flag: 'blast',
  reset(s) { const list = []; for (let i = 0, n = campBlastCaps() || 8; i < n; i++) list.push({ t0: -1e9, x: 0, y: 0, R: 0, big: false }); s.juice.blast = { list, i: 0, n: 0, shakes: 0, count: 0 }; },
  event(s, e) {
    if (!e || e.type !== 'boom' || e.pod || e.kind === 'torpedo' || e.kind === 'missile' || e.kind === 'pod' || !e.kind) return;
    if (typeof campPunchStaged === 'function' && campPunchStaged(s, e)) return; // (the punch look stages it: it asks campBlastAt itself when the wreck goes up)
    const len = typeof CAMP.size === 'object' && CAMP.size[e.kind] ? CAMP.size[e.kind].len : e.big ? 60 : 22;
    campBlastAt(s, e.x, e.y, len / 2, e.kind, !!e.big);
  },
  frame(s, dt, me, g) {
    const Q = s.juice.blast; if (!Q) return; Q.count = 0;
    if (!g || typeof g.strokeCircle !== 'function' || !campBlastOn()) return;
    if (typeof cineFxOn === 'function' && cineFxOn(s)) return; /* the cinematic look draws the shock ring */
    const now = campBlastNow(s), z = campJuiceUnit(s), col = CAMP.blast.ring.color, A = CAMPBLAST_A;
    for (let i = 0; i < Q.list.length; i++) {
      const p = Q.list[i], age = now - p.t0; if (!(age >= 0) || age > 2500) continue;
      for (let n = 0; n < (p.big ? 2 : 1); n++) { const S = campBlastRingAt(age, p.big, n, A); if (!(S.a > 0)) continue; g.lineStyle(S.w * z, col, S.a); g.strokeCircle(p.x, p.y, p.R * S.r); Q.count++; }
    }
  },
  idle(s) { const Q = s.juice && s.juice.blast; if (Q) { Q.count = 0; for (let i = 0; i < Q.list.length; i++) Q.list[i].t0 = -1e9; } }
});
