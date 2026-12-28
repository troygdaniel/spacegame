// ---------- A MISSILE LEAVES A THIN LINE OF SMOKE ALONG THE WAY IT CAME: the picture (Troy, 22 Dec 2026; item 5 of the night's looks) ----------
// WHAT is shown is src/campmtrail.js's answer (pure, tests/mtrail.mjs). This file is one of the feel pieces (src/campjuice.js): `cap` line records are made at the reset and used again; once a frame each
// missile in flight (C.rockets) and each homing pulse (a bolt of C.bullets with a ship of its own to find, src/camplockon.js) lays its place on its record, and every record is drawn as short lines on a
// Graphics of its own (the plain blend: smoke is not light), under the ships. A missile that is gone lays no more: its line runs out and its record is free again.
// THE PICTURE ONLY: a missile's place is read once a frame; nothing of the sim is written (which record is whose is kept HERE, in a Map by the missile itself; no mark is put on it), no random number is read.
// The clock is the battle's (a pause holds the smoke still). Not on the map, not out of play, none with reduced motion.
// Switch: CAMP.flags.mtrail, ?mtrail=0 (and ?juice=0 with the rest of the feel pieces).
const CAMPMTRAIL_A = {}, CAMPMTRAIL_P = {}, CAMPMTRAIL_C = {};
function campMtrailG(s) {
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.mtrailG || (s.mtrailG.active === false && !s.mtrailG.scene)) { const g = s.add.graphics(); if (!g || typeof g.lineBetween !== 'function') return null; if (typeof g.setDepth === 'function') g.setDepth(CAMP.mtrail.depth); s.mtrailG = g; }
  return s.mtrailG;
}
function campMtrailWipe(s) { const Q = s.juice && s.juice.mtrail; if (!Q) return; if (Q.used) { for (let i = 0; i < Q.list.length; i++) campMtrailClear(Q.list[i]); Q.by.clear(); Q.used = 0; } Q.lines = 0; if (Q.drawn && s.mtrailG && typeof s.mtrailG.clear === 'function') s.mtrailG.clear(); Q.drawn = false; }
function campMtrailLay(Q, m, x, y, t, color) { // this missile's record (a free one the first time; none left: no line), and its place on it
  let T = Q.by.get(m);
  if (!T) { for (let i = 0; i < Q.list.length && !T; i++) if (Q.list[i].key === null) T = Q.list[i]; if (!T) return; campMtrailClear(T); T.key = m; T.color = color; Q.by.set(m, T); Q.used++; }
  campMtrailPush(T, x, y, t); T.seen = Q.f;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'mtrail', flag: 'mtrail',
  reset(s) { const list = [], n = campMtrailCaps(CAMPMTRAIL_C).cap || 24; for (let i = 0; i < n; i++) list.push(campMtrailNew()); s.juice.mtrail = { list, by: new Map(), used: 0, f: 0, lines: 0, drawn: false }; s.mtrailG = null; },
  idle(s) { campMtrailWipe(s); },
  frame(s) {
    const Q = s.juice.mtrail, C = s.camp; if (!Q) return;
    if (!campMtrailOn() || campJuiceStill() || s.mode !== 'play' || s.mp) { campMtrailWipe(s); return; }
    const K = CAMP.mtrail, t = C.t, R = C.rockets || [], B = C.bullets || []; Q.f++;
    const sm = typeof seeMissileOwns === 'function' && seeMissileOwns(s); /* missiles you can follow (src/seemissile.js; switch: seemissile): a missile's smoke is that piece's puffs; a homing pulse keeps its line */
    for (let i = 0; i < R.length; i++) { const m = R[i]; if (m && !m.dead && !sm) campMtrailLay(Q, m, m.x, m.y, t, K.color); }
    for (let i = 0; i < B.length; i++) { const b = B[i]; if (b && b.homeId && !b.dead) campMtrailLay(Q, b, b.x, b.y, t, K.pulse); }
    const g = campMtrailG(s), z = campJuiceUnit(s), A = CAMPMTRAIL_A, P = CAMPMTRAIL_P; if (g && typeof g.clear === 'function') g.clear(); Q.drawn = true; Q.lines = 0;
    for (let i = 0; i < Q.list.length; i++) {
      const T = Q.list[i]; if (T.key === null) continue;
      const live = T.seen === Q.f, n = campMtrailCount(T, t);
      if (!n && !live) { Q.by.delete(T.key); campMtrailClear(T); Q.used--; continue; } // the missile is gone and its smoke has run out: the record is free
      if (!g) continue;
      let x = live ? T.lx : NaN, y = T.ly; // from the missile back along the way it came
      for (let k = 0; k < n; k++) {
        const p = campMtrailPoint(T, k, P), S = campMtrailAt(t - p.t, A);
        if (S.a > 0 && isFinite(x) && (p.x !== x || p.y !== y)) { g.lineStyle(S.w * z, T.color, S.a); g.lineBetween(x, y, p.x, p.y); Q.lines++; }
        x = p.x; y = p.y;
      }
    }
  }
});
