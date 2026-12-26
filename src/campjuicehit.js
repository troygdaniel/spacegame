// ---------- Your shot lands: a tick that climbs and a hit mark on the ship (card space-game-night-feel-12dec; the night feel pass, piece 1) ----------
// Before: a shot of the fighter he flies that hit drew three sparks on the far ship and made no sound, so in a turning fight he could not tell a hit from a miss without looking away from his own nose.
// Now each of HIS hits on a hostile ticks, and hits that follow each other within CAMPJHIT.combo ms climb a scale (a burst that stays on target sings upward; a miss lets it fall back to the first note), and four
// short mint ticks (an X with an open middle, the hit mark of every shooter) snap in round the ship that was hit and fade in CAMPJHIT.mark.ms. Only for the fighter he flies: the cruiser's turrets fire by themselves.
// The picture and the sound only (src/campjuice.js): the sim's 'hit' event is read (by: the shooter, side: 'own'), nothing is written. Switch: CAMP.flags.hitmark (the N panel, Systems), ?juice=0.
//   campJuiceHitNote(S, t)      the pure rule of the tick: S { at, n } is the last tick, t the battle clock in ms; gives { play, n, f } (play false inside the gap: at most one tick in CAMPJHIT.gap ms) and writes S
//   campJuiceHitMarkAt(age)     the hit mark at an age in ms: { a, r, len } in screen px (r: from the ship's edge to the tick's inner end), or null when it is over
const CAMPJHIT = {
  gap: 55,                                   // ms: at most one tick in this time, so a volley is a run of notes and not a buzz
  combo: 700,                                // ms: a hit this soon after the last one is the next note up
  base: 1180,                                // Hz of the first note
  semis: [0, 2, 4, 7, 9, 12, 14, 16],        // the climb, in semitones over the base (a major pentatonic and on): the last one holds
  dur: 0.05, vol: 0.05,                      // the note: s and its level before the effects volume (the wing's own pew is about the same)
  click: 0.022,                              // the small bright click under it
  mark: { ms: 140, r: 5, len: 6, w: 2, out: 4, pop: 4, color: 0x7df0c0, cap: 8 } // the X: ms it lasts, px from the ship's edge, the ticks' length and width, how far out it starts (it snaps in), your mint; at most `cap` at once
};
// Where the ticks start: just outside the target's own bracket (its corners reach CAMPTGT.minScreen/2 times root two on the screen, and the picked ring sits SLOOK.ring.gap outside the hull's arc), M.out px past it. ?tickout=0 puts them back at the hull's edge.
function campJuiceHitInner(s, u, z) {
  const M = CAMPJHIT.mark; let off = false; try { off = typeof location === 'object' && !!location && /[?&]tickout=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { off = false; }
  if (off || typeof slookMarkR !== 'function' || typeof slookMarkLen !== 'function' || !u) return ((u && u.r) || 8) + M.r * z;
  const half = (typeof CAMPTGT === 'object' && CAMPTGT.minScreen ? CAMPTGT.minScreen : 34) / 2, cz = s && s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, ring = slookMarkR(slookMarkLen(s, u) * cz) + (typeof SLOOK === 'object' ? SLOOK.ring.gap : 4.5);
  return (Math.max(half * Math.SQRT2, ring) + M.out) / cz; // screen px to world px
}
function campJuiceHitNote(S, t) {
  const K = CAMPJHIT, last = S && typeof S.at === 'number' ? S.at : -1e9, since = t - last;
  if (since >= 0 && since < K.gap) return { play: false, n: S.n || 0, f: 0 };
  const n = since >= 0 && since < K.combo ? Math.min(K.semis.length - 1, (S.n || 0) + 1) : 0;
  if (S) { S.at = t; S.n = n; }
  return { play: true, n, f: K.base * Math.pow(2, K.semis[n] / 12) };
}
function campJuiceHitMarkAt(age) {
  const M = CAMPJHIT.mark; if (!(age >= 0) || age >= M.ms) return null;
  const q = age / M.ms, snap = 1 - Math.min(1, q * 4); // the first quarter: it comes in from `pop` px out
  return { a: 1 - q * q, r: M.r + M.pop * snap, len: M.len };
}
campJuicePart({
  id: 'hitmark', flag: 'hitmark',
  reset(s) { s.juice.hit = { note: { at: -1e9, n: 0 }, marks: [] }; },
  event(s, e, me) {
    if (e.type !== 'hit' || !me || e.by !== me.id || e.side !== 'own' || e.id === me.id) return;
    const H = s.juice.hit, C = s.camp, K = CAMPJHIT, N = campJuiceHitNote(H.note, C.t);
    if (N.play && C.onefight && typeof campOneFightHitF === 'function') N.f = campOneFightHitF(C, e, N.f); // the one-fight feel test: the note rises as the target's hull drops (src/camponefightdraw.js; outside the test the note is as it was)
    if (N.play) campJuiceSound(t => { tone(t, 'triangle', N.f, N.f * 0.72, K.dur, K.vol); burst(t, 0.018, K.click, 'highpass', 5200, 5200); });
    const old = H.marks.findIndex(m => m.id === e.id); if (old >= 0) H.marks.splice(old, 1); // one mark a ship: a new hit starts it again
    if (H.marks.length >= K.mark.cap) H.marks.shift();
    H.marks.push({ id: e.id, x: e.x, y: e.y, t0: C.t });
  },
  frame(s, dt, me, g) {
    const H = s.juice.hit, C = s.camp, M = CAMPJHIT.mark; if (!H.marks.length) return;
    const z = campJuiceUnit(s);
    for (let i = H.marks.length - 1; i >= 0; i--) {
      const m = H.marks[i], A = campJuiceHitMarkAt(C.t - m.t0); if (!A) { H.marks.splice(i, 1); continue; }
      if (!g) continue;
      const u = C.by && C.by[m.id], x = u && u.hp > 0 ? u.x : m.x, y = u && u.hp > 0 ? u.y : m.y, r0 = campJuiceHitInner(s, u, z) + (A.r - M.r) * z, r1 = r0 + A.len * z; // it rides the ship while it lives
      g.lineStyle(M.w * z, M.color, A.a);
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); g.lineBetween(x + c * r0, y + sn * r0, x + c * r1, y + sn * r1); }
    }
  }
});
