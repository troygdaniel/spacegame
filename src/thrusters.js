// ---------- WHICH THRUSTER FIRES (card space-game-campaign-thrusters-like-longhaul; Troy, 2 Dec 2026: "the thrusters when turning left/right look opposite to what id expect for the fighters and cruisers.. the long haul thrusters are way more accurate and enjoyable") ----------
// ONE rule for the Long Haul's ship (src/feel.js feelBurn) and for the Campaign's cruiser and fighters (src/campfeelfx.js): the jet points away from the way its end of the ship must move. To turn the nose to the LEFT the nose has to go left, so the jet at the nose is
// on the RIGHT side and blows out to the right, and the jet at the tail is on the LEFT side and blows out to the left (to turn right: the other way round). Braking fires two jets FORWARD, against the way the ship is going. Pure, no Phaser, no simulation number:
// tests/thrusters.mjs runs it in plain Node. The side is the sign of the turn (the heading growing, a turn to the RIGHT on the screen, is +1).
//   thrusterTurn(side)   { nose: { across, out }, tail: { across, out } }: across is which side of the hull the jet sits on, out is which way it blows, both along the ship's right-hand direction (+1 right, -1 left)
//   thrusterTurnLit(side) the same as words for a test: { nose: 'left' | 'right', tail: ... } the side each jet is ON ("a left turn lights the right-nose and left-tail thrusters")
function thrusterTurn(side) {
  const s = side >= 0 ? 1 : -1;
  return { nose: { across: -s, out: -s }, tail: { across: s, out: s } };
}
function thrusterTurnLit(side) { const t = thrusterTurn(side), w = v => (v > 0 ? 'right' : 'left'); return { nose: w(t.nose.across), tail: w(t.tail.across) }; }
