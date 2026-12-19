// ---------- The wing answers your order: a radio click, and a dart from each pilot toward where you sent them (Troy, 19 Dec 2026, before a nap: "improve mission one to make it more enjoyable ... to move ships around") ----------
// Before: E (order the wing at what the mouse is on) and W (form on me) drew a mark on the target or the point (src/campwemousedraw.js), a toast and, a moment later, the wing's spoken "Copy that." At the
// instant of the key nothing was heard, and nothing on the pilots themselves said who was going.
// Now, as the order is given: two quick radio clicks (a key-up chirp, at once: the spoken line still follows), and from each pilot who can answer a short mint dart flies out along the way to the target
// or the point and fades in CAMPJACK.ms, the nearest pilot first, so he sees WHO goes and WHICH WAY. An order nobody could take (refused) is silent, as before.
// The picture and the sound only (src/campjuice.js): the sim's 'weorder' event is read (the verb, the point, how many took it) and the pilots' places; nothing is written, no random number is drawn.
// With reduced motion the dart does not fly: a short line stands by the pilot and fades.
// Switch: CAMP.flags.orderack (ON; set here, so the sim's table is not touched), ?orderack=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceAckPilots(C, me, e)     PURE: the pilots a dart is drawn for: the wing's fighters alive, flying and free (not the one he flies), the nearest to the order's point first, at most as many as took it
//   campJuiceAckAt(age)              PURE: a dart at an age in ms: { a, d (its tail's distance from the pilot's edge, screen px), len } or null before it starts and when it is over
const CAMPJACK = {
  ms: 320, each: 70,                         // a dart's life; ms between one pilot's dart and the next
  d: [6, 64], len: 16, w: 2,                 // it flies from and to this far off the pilot's edge (screen px); its length and width
  note: { f: [1568, 1245], gap: 0.055, dur: 0.035, vol: 0.035, hiss: 0.012 }, // the two clicks (the second lower: a key let go) and the breath of radio under them
  color: 0x7df0c0, cap: 8
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.orderack === undefined) CAMP.flags.orderack = true;
function campJuiceAckPilots(C, me, e) {
  if (!C || !C.ships || !e) return [];
  const free = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && (!me || u.id !== me.id) && !(typeof campWeStory === 'function' && campWeStory(C, u)));
  free.sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y) || (a.id < b.id ? -1 : 1));
  return free.slice(0, Math.max(0, Math.min(CAMPJACK.cap, e.n | 0)));
}
function campJuiceAckAt(age) {
  const K = CAMPJACK; if (!(age >= 0) || age >= K.ms) return null;
  const q = age / K.ms, e = 1 - Math.pow(1 - q, 3);
  return { a: 1 - q * q, d: K.d[0] + (K.d[1] - K.d[0]) * e, len: K.len * (1 - 0.4 * q) };
}
function campJuiceAckAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]orderack=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'orderack', flag: 'orderack',
  reset(s) { s.juice.ack = { darts: [], n: 0, drawn: 0 }; },
  event(s, e, me) {
    const Q = s.juice.ack, C = s.camp, K = CAMPJACK; if (!Q || e.type !== 'weorder' || !(e.n > 0) || campJuiceAckAddrOff()) return;
    Q.n++; Q.darts.length = 0;
    const tgt = e.target || '', form = e.verb === 'form';
    campJuiceAckPilots(C, me, form && me ? { x: me.x, y: me.y, n: e.n } : e).forEach((u, i) => Q.darts.push({ id: u.id, to: form && me ? me.id : tgt, x: e.x, y: e.y, t0: C.t + i * K.each }));
    const N = K.note; campJuiceSound(t => { tone(t, 'square', N.f[0], N.f[0], N.dur, N.vol * 0.5); tone(t + N.gap, 'square', N.f[1], N.f[1], N.dur, N.vol * 0.5); burst(t, N.gap + N.dur, N.hiss, 'bandpass', 2400, 2400, 0.8); });
  },
  frame(s, dt, me, g) {
    const Q = s.juice.ack, C = s.camp, K = CAMPJACK; if (!Q) return; Q.drawn = 0; if (!Q.darts.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.darts.length - 1; i >= 0; i--) {
      const m = Q.darts[i], age = C.t - m.t0, u = C.by && C.by[m.id]; if (age >= K.ms || !u || !(u.hp > 0)) { Q.darts.splice(i, 1); continue; }
      const A = campJuiceAckAt(age); if (!A || !g) continue; // (not yet: the pilots answer one after the other)
      const t = m.to && C.by && C.by[m.to] && C.by[m.to].hp > 0 ? C.by[m.to] : m, dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy); if (!(d > 1)) continue;
      const ux = dx / d, uy = dy / d, r0 = Math.min((u.r || 8) + (still ? K.d[0] : A.d) * z, d), r1 = Math.min(r0 + A.len * z, d);
      g.lineStyle(K.w * z, K.color, 0.9 * A.a); g.lineBetween(u.x + ux * r0, u.y + uy * r0, u.x + ux * r1, u.y + uy * r1);
      Q.drawn++;
    }
  }
});
