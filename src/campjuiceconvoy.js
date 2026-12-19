// ---------- A ship you protect that is hit says so: a low knock, and its hull as a thin bar under it for a moment (night of 18 Dec 2026; Troy, going to sleep: "minor improvements ... for fighting ... just to make it that much more enjoyable") ----------
// Before: a hit on the transport (or any ship you protect) made no sound at all (the scene sounds a hull hit only for the cruiser and the ship he flies) and showed a thin ring for a second (src/camphealth.js) that
// says THAT it was hit, never how much hull is left; in the middle of a dogfight the first he knew of a transport in trouble was the lost card.
// Now each hit that gets through to the hull of a ship you protect (the sim's own list, src/campconvoy.js campConvoyShips) knocks: a short low falling note, at most one in CAMPJCONVOY.gap ms, with a higher
// second pip once its hull is under CAMPJCONVOY.low; and a thin bar hangs under that ship for CAMPJCONVOY.ms: its hull, in the amber of the ships you protect (the warning red under `low`), the part just lost
// white for a blink. The bar keeps its size on the screen as the view goes out. It is a change of colour and not a movement, so it stays with reduced motion.
// The picture and the sound only (src/campjuice.js): the sim's 'hit' event and the ship's own hull are read; nothing is written, nothing is kept by frame (a record is made by the event).
// Switch: CAMP.flags.convoyhurt (ON; set here, so the sim's table is not touched), ?convoyhurt=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceConvoyNote(frac)        PURE: the knock for a hull at `frac` of whole: { f: [from, to] Hz, pip (Hz of the second pip, 0 for none) }
//   campJuiceConvoyBarAt(age)        PURE: the bar at an age in ms: { a (its strength), drop (the strength of the white part just lost) }, or null when it is over
//   campJuiceConvoyIs(C, u)          is this a ship you protect (alive, on the sim's own list)
const CAMPJCONVOY = {
  gap: 600,                                  // ms: at most one knock in this time (a burst on her is one knock)
  low: 1 / 3,                                // under this share of the hull the knock has its second pip and the bar is red
  note: { f: [196, 131], dur: 0.14, vol: 0.05, pip: 392, pipAt: 0.11, pipDur: 0.07, pipVol: 0.035 }, // the knock: a low falling note; the pip that follows it when the hull is low
  ms: 2600, fade: 700, dropMs: 320,          // how long the bar hangs, the last ms of it that fade, how long the part just lost stays white
  bar: { w: 46, h: 4, under: 9, frame: 1 },  // screen px: the bar's width and height, how far under the ship's drawn half length it hangs, its frame's line
  color: 0xffc857, white: 0xffffff, cap: 4   // the amber of the ships you protect (src/shiplook.js SLOOK.C.protect); the most bars kept. The low red is the table's own (CAMP.charge.color.red: the low band of a protected ship's health bar)
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.convoyhurt === undefined) CAMP.flags.convoyhurt = true;
function campJuiceConvoyNote(frac) { const N = CAMPJCONVOY.note, f = Math.max(0, Math.min(1, +frac || 0)); return { f: [N.f[0], N.f[1]], pip: f < CAMPJCONVOY.low ? N.pip : 0 }; }
function campJuiceConvoyBarAt(age) {
  const K = CAMPJCONVOY; if (!(age >= 0) || age >= K.ms) return null;
  return { a: age > K.ms - K.fade ? (K.ms - age) / K.fade : 1, drop: age < K.dropMs ? 1 - age / K.dropMs : 0 };
}
const campJuiceConvoyRed = () => typeof CAMP === 'object' && CAMP && CAMP.charge && CAMP.charge.color && CAMP.charge.color.red > 0 ? CAMP.charge.color.red : CAMPJCONVOY.color;
const campJuiceConvoyIs = (C, u) => !!(C && u && u.hp > 0 && typeof campConvoyShips === 'function' && campConvoyShips(C, u).length);
function campJuiceConvoyAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]convoyhurt=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'convoyhurt', flag: 'convoyhurt',
  reset(s) { s.juice.convoy = { bars: [], at: -1e9, n: 0 }; },
  event(s, e) {
    const Q = s.juice.convoy, C = s.camp, K = CAMPJCONVOY; if (!Q || e.type !== 'hit' || !e.hull || campJuiceConvoyAddrOff()) return;
    const u = C.by && C.by[e.id]; if (!campJuiceConvoyIs(C, u) || !(u.maxHp > 0)) return;
    const frac = Math.max(0, Math.min(1, u.hp / u.maxHp)), i = Q.bars.findIndex(b => b.id === u.id), was = i >= 0 ? Q.bars[i] : null;
    const from = was && C.t - was.t0 < K.dropMs ? Math.max(was.from, frac) : was ? Math.max(was.frac, frac) : frac; // the part just lost: from where the bar stood (a burst keeps its first mark)
    if (i >= 0) Q.bars.splice(i, 1); else if (Q.bars.length >= K.cap) Q.bars.shift();
    Q.bars.push({ id: u.id, t0: C.t, frac, from });
    if (C.t - Q.at >= 0 && C.t - Q.at < K.gap) return;
    Q.at = C.t; Q.n++;
    const N = campJuiceConvoyNote(frac), T = K.note;
    campJuiceSound(t => { tone(t, 'sine', N.f[0], N.f[1], T.dur, T.vol); if (N.pip) tone(t + T.pipAt, 'triangle', N.pip, N.pip, T.pipDur, T.pipVol); });
  },
  frame(s, dt, me, g) {
    const Q = s.juice.convoy, C = s.camp, K = CAMPJCONVOY, B = K.bar; if (!Q || !Q.bars.length) return;
    const z = campJuiceUnit(s);
    for (let i = Q.bars.length - 1; i >= 0; i--) {
      const m = Q.bars[i], u = C.by && C.by[m.id], A = campJuiceConvoyBarAt(C.t - m.t0);
      if (!A || !u || !(u.hp > 0)) { Q.bars.splice(i, 1); continue; }
      if (!g || typeof g.fillRect !== 'function' || typeof g.strokeRect !== 'function') continue; // (a stand-in Graphics with no rectangles draws no bar)
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 2 * (u.r || 14), w = B.w * z, h = B.h * z, x = u.x - w / 2, y = u.y + len / 2 + B.under * z;
      const frac = Math.max(0, Math.min(1, u.hp / (u.maxHp || 1))), col = frac < K.low ? campJuiceConvoyRed() : K.color;
      g.lineStyle(B.frame * z, col, 0.55 * A.a).strokeRect(x - z, y - z, w + 2 * z, h + 2 * z);
      g.fillStyle(col, 0.9 * A.a).fillRect(x, y, w * frac, h);
      if (A.drop > 0 && m.from > frac) g.fillStyle(K.white, 0.85 * A.drop * A.a).fillRect(x + w * frac, y, w * (m.from - frac), h);
    }
  }
});
