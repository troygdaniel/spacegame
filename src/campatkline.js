// ---------- THE ATTACK LINE: a thin red dotted line from a ship of yours to what it was sent to attack (card space-game-left-select-right-act; Troy, 12 Dec 2026) ----------
// Troy: "i love the lines representing guard. attack red dotted lines would be good too maybe thinner... so not to make the scene nuts." The guard line is the click orders' dashed mint line
// (src/campclickorddraw.js: 1.5 px, dashes of 10 with gaps of 8, alpha 0.42). This is its attack counterpart, and quieter on purpose: two thirds of its width, DOTS (6 px, gaps of 6), no ring, no glow, and less ink
// a pixel of the way than the guard line (a little bolder since the evening of 12 Dec: at half the width and alpha 0.41 it could not be found at the player's size). It stands while the attack order stands and is gone when the target dies, the order ends (a flight key takes Hale's stick, another order replaces it) or the ship is lost.
// WHO HAS ONE: every ship of yours under an attack order at a named target: Hale's fighter under a click order (src/campclickord.js), the cruiser under hers, and Noor's and Pim's under the order key, a right
// click or the lists (u.order.type 'attack' with a target: src/campwing.js). An attack "at the nearest" names no ship, so it has no line.
// SEVERAL ATTACKERS: with a ship selected (src/camprclick.js) only ITS line is at full strength (CAMPATKLINE.a); the others are a fainter trace (CAMPATKLINE.rest), so three ships on one target are one line and
// two hints of lines, not a red fan. With nothing selected (All pilots) each line is at full strength, which is still under the guard line's.
// A red mark that is NOT a hostile's: it is the player's own order (every hostile mark stays the look's pink; tests/shiplookpink.mjs lists this red and why).
// The picture only (a piece of src/campjuice.js): it reads the orders each frame and writes nothing; no number of the sim moves and nothing is kept from frame to frame.
// Switch: CAMP.flags.atkline (the N panel, View), ?atkline=0 in the address, ?juice=0 with the rest. Only where the fleet orders are on (lab and lane pages), as the click orders are.
//   campAtkLineOn(C)       is it on for this battle
//   campAtkLines(C)        PURE: [{ id, from (the ship), to (the target), strong }] for the frame
//   campAtkLineStyle(strong)   PURE: { w, a, color, dot, gap } in screen px
const CAMPATKLINE = { color: 0xff5a5a, w: 1, a: 0.6, rest: 0.3, dot: 6, gap: 6, k: 0.95, min: 17 }; // (seen in Chrome, 12 Dec: 0.75 px dots of 4 every 9 at alpha 0.41 could be found only in a 3x crop of the player's window. Now 1 px, dots of 6 every 12, alpha 0.6 for the selected ship's line and 0.3 for the rest: found at a glance at 1x, and still thinner than the guard line (two thirds of its width) with less ink a pixel of the way)
function campAtkLineAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]atkline=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campAtkLineOn = C => !!C && !!C.carrier && typeof campFlag === 'function' && campFlag('atkline') && !campAtkLineAddrOff() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const campAtkLineStyle = strong => { const K = CAMPATKLINE; return { w: K.w, a: strong ? K.a : K.rest, color: K.color, dot: K.dot, gap: K.gap }; };
function campAtkLines(C) {
  if (!campAtkLineOn(C) || C.result) return [];
  const out = [], S = C.clickord || null, sel = typeof campRClickSel === 'function' ? campRClickSel(C) : null, live = id => { const t = id && C.by ? C.by[id] : null; return t && t.hp > 0 && !t.gone && !t.docked ? t : null; };
  const add = (u, t) => { if (u && u.hp > 0 && t) out.push({ id: u.id, from: u, to: t, strong: !sel || sel.unit === u }); };
  (C.ships || []).forEach(u => {
    if (!u || u.team !== 'earth' || u.kind !== 'fighter' || !(u.hp > 0) || u.docked) return;
    if (u.cockpit) { const O = S && S.hale; if (O && O.id === u.id && O.kind === 'attack') add(u, live(O.target)); return; } // the fighter he flies: only while a click order flies it (his own hand has no order)
    if (u.order && u.order.type === 'attack' && !u.repair) add(u, live(u.order.target));
  });
  if (S && S.cruiser && S.cruiser.kind === 'attack' && C.carrier.hp > 0) add(C.carrier, live(S.cruiser.target));
  return out;
}
campJuicePart({
  id: 'atkline', flag: 'atkline',
  frame(s, dt, me, g) {
    const C = s.camp; if (s.mode !== 'play' || !g || typeof g.lineBetween !== 'function' || typeof campClickOrdDashes !== 'function') return;
    const L = campAtkLines(C); if (!L.length) return;
    const K = CAMPATKLINE, z = campJuiceUnit(s), R = u => Math.max((typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22) * K.k, K.min * z);
    L.forEach(o => {
      const st = campAtkLineStyle(o.strong);
      g.lineStyle(st.w * z, st.color, st.a);
      campClickOrdDashes(o.from.x, o.from.y, o.to.x, o.to.y, st.dot * z, st.gap * z, R(o.from), Math.max((o.to.r || 0) * 1.1, K.min * z)).forEach(d => g.lineBetween(d[0], d[1], d[2], d[3]));
    });
  }
});
