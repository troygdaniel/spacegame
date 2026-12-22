// ---------- Your kill is confirmed: two rising notes, a kick of the view, and a streak that climbs (card space-game-night-feel-12dec; the night feel pass, piece 5) ----------
// Before: a hostile that died to the fighter he flies died like any other (the white frame, the shards, the ring and the blast of src/campmoments.js): nothing said THAT ONE WAS YOURS, and three kills in a row
// felt the same as one.
// Now a hostile ship killed by HIS shot answers with two quick rising notes just after the blast, a short kick of the view, and four mint ticks that fly outward from the wreck; kills that follow within
// CAMPJKILL.streak ms are a streak: the notes start a step higher each time and a row of mint pips over the wreck counts them (two, three, up to CAMPJKILL.top). Only for the fighter he flies; a torpedo shot
// down, a wingman's kill and the cruiser's turrets' kills are as they were.
// The picture and the sound only (src/campjuice.js): the sim's 'boom' event is read (by: whose shot it was), nothing is written. With reduced motion the view is not kicked and the ticks do not fly (the notes
// and the pips stay). Switch: CAMP.flags.killconfirm (the N panel, Systems), ?juice=0.
//   campJuiceKillNote(S, t)     the pure rule of the streak: S { at, n } is the last kill, t the battle clock in ms; gives { n (1 for a first kill), f (Hz of the first note) } and writes S
//   campJuiceKillMarkAt(age)    the mark at an age in ms: { a, r, len, pips (their alpha) } in screen px, or null when it is over
const CAMPJKILL = {
  streak: 5000,                              // ms: a kill this soon after the last one is the next of the streak
  top: 5,                                    // the streak counts to this (the notes and the pips stop climbing there)
  base: 660, step: 2, up: 1.5,               // Hz of a first kill's first note; semitones higher for each kill of a streak; the second note is `up` times the first (a fifth)
  after: 0.09, gap: 0.085, dur: [0.09, 0.2], vol: 0.05, // s after the blast the first note comes, s between the two, how long each is, their level before the effects volume
  kick: [110, 0.0035],                       // the view's kick: ms and strength (a hit on him is 90 and 0.003)
  mark: { ms: 520, r: [8, 34], len: 9, w: 2.5, color: 0x7df0c0, pip: 2.6, pipGap: 9, pipUp: 26, cap: 6 } // the ticks fly from r[0] to r[1] px off the wreck's edge; the pips' radius, spacing and height over the wreck
};
function campJuiceKillNote(S, t) {
  const K = CAMPJKILL, last = S && typeof S.at === 'number' ? S.at : -1e9, n = t - last >= 0 && t - last < K.streak ? Math.min(K.top, (S.n || 0) + 1) : 1;
  if (S) { S.at = t; S.n = n; }
  return { n, f: K.base * Math.pow(2, (n - 1) * K.step / 12) };
}
function campJuiceKillMarkAt(age) {
  const M = CAMPJKILL.mark; if (!(age >= 0) || age >= M.ms) return null;
  const q = age / M.ms, e = 1 - Math.pow(1 - q, 3);
  return { a: 1 - q, r: M.r[0] + (M.r[1] - M.r[0]) * e, len: M.len * (1 - 0.5 * q), pips: q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4 };
}
campJuicePart({
  id: 'killconfirm', flag: 'killconfirm',
  reset(s) { s.juice.kill = { note: { at: -1e9, n: 0 }, marks: [] }; },
  event(s, e, me) {
    if (e.type !== 'boom' || !me || e.by !== me.id || e.team !== 'alien' || e.pod || e.kind === 'torpedo') return;
    const Q = s.juice.kill, C = s.camp, K0 = CAMPJKILL, N = campJuiceKillNote(Q.note, C.t), u = C.by && C.by[e.id];
    const late = typeof campPunchKillLate === 'function' ? campPunchKillLate(s, e) : 0, K = late > 0 ? Object.assign({}, K0, { after: K0.after + late }) : K0; // (the two notes come just after the blast: a kill that breaks first, src/camppunchdraw.js, has its blast `late` s on)
    campJuiceSound(t => { tone(t + K.after, 'triangle', N.f, N.f * 0.995, K.dur[0], K.vol); tone(t + K.after + K.gap, 'triangle', N.f * K.up, N.f * K.up * 0.995, K.dur[1], K.vol); tone(t + K.after + K.gap, 'sine', N.f * K.up * 2, N.f * K.up * 2, K.dur[1] * 0.6, K.vol * 0.3); });
    if (!campJuiceStill() && s.cameras && s.cameras.main && typeof s.cameras.main.shake === 'function') s.cameras.main.shake(K.kick[0], K.kick[1]);
    if (Q.marks.length >= K.mark.cap) Q.marks.shift();
    Q.marks.push({ x: e.x, y: e.y, r: (u && u.r) || (e.big ? 30 : 9), n: N.n, t0: C.t });
  },
  frame(s, dt, me, g) {
    const Q = s.juice.kill, C = s.camp, M = CAMPJKILL.mark; if (!Q.marks.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.marks.length - 1; i >= 0; i--) {
      const m = Q.marks[i], A = campJuiceKillMarkAt(C.t - m.t0); if (!A) { Q.marks.splice(i, 1); continue; }
      if (!g) continue;
      if (!still) {
        const r0 = m.r + A.r * z, r1 = r0 + A.len * z; g.lineStyle(M.w * z, M.color, A.a);
        for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); g.lineBetween(m.x + c * r0, m.y + sn * r0, m.x + c * r1, m.y + sn * r1); }
      }
      if (m.n >= 2) { g.fillStyle(M.color, 0.95 * A.pips); for (let k = 0; k < m.n; k++) g.fillCircle(m.x + (k - (m.n - 1) / 2) * M.pipGap * z, m.y - m.r - M.pipUp * z, M.pip * z); } // the streak: a pip for each kill of it
    }
  }
});
