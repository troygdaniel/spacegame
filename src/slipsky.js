// ---------- THE OPENING JUMP LEAVES EARTH AND THE MOON BEHIND (Troy, 28 Dec 2026: "earth shows up after i slip drive ... make it smooth"; feature slipsky) ----------
// Mission 1.1 begins at the Lunar Base under a huge Earth, with the Moon beyond and the yard's traffic crossing the sky (src/homesky.js: "Mission 1 leaves home"), and its first
// act is a slip jump down the road (src/m11slip.js): 3,800 px, more than twice the way from the Moon to Earth. The home sky was written for "the first part of 1.1" as a whole (until
// the hail), a day after the jump was: so it never left. The tunnel closed over Earth, and when the party dropped out at the ambush there it was again, the same size in the same
// corner, with the Moon and the yard's ships, as if nobody had gone anywhere.
// While the switch is on the home sky goes WITH the jump: from the go it fades as the stars stretch (SLIPSKY.off ms; the tunnel is closed over the sky by then) and it does not
// come back. What the party drops out under is the sky the road had before the home sky was painted, already in place under the tunnel and so there as the glare clears, never a
// frame later: the nebula and the stars, and the small far Earth of src/m1look.js behind them (the Moon's limb has fallen off the screen: it moves with the road). While the home
// sky fades, that small Earth comes up by the same share, so a skipped jump (Enter: no tunnel to hide it) is a cross-fade too and not a cut.
// PICTURE ONLY: the battle is read (has the opening jump gone), nothing is written. Switch: CAMP.flags.slipsky (on; it only does anything while the home sky, homesky, is up), ?slipsky=0 is the sky as it was.
//   slipSkyOn()            the switch                         slipSkyLeft(C)        PURE: has this battle's opening jump gone (the go was given, or it was skipped)
//   slipSkyGone(C)         both: the home sky is going or gone (src/homeskydraw.js asks)
//   slipSkyFade(k, ms)     PURE: the home sky's strength after ms more of going
//   slipSkyShare(k)        PURE: the share of the road's own sky pieces shown while the home sky is at k
const SLIPSKY = {
  off: 700                // ms the home sky takes to go from the jump's go (the tunnel is nearly whole 0.9 s after it; a skipped jump has no tunnel and this is the cross-fade's time)
};
function slipSkyOn() { return typeof campFeatureOn === 'function' && campFeatureOn('slipsky'); }
function slipSkyLeft(C) { const O = C && C.m1 && C.m1.open; return !!O && O.go != null; }
function slipSkyGone(C) { return slipSkyLeft(C) && slipSkyOn(); }
function slipSkyFade(k, ms) { const v = (k > 0 ? k : 0) - Math.max(0, +ms || 0) / SLIPSKY.off; return v < 0 ? 0 : v > 1 ? 1 : v; }
function slipSkyShare(k) { return k > 1 ? 0 : k > 0 ? 1 - k : 1; }
