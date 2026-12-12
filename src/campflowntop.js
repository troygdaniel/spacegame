// ---------- The fighter he flies is drawn over the ships of his own side (card space-game-night-critic2-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Seen in the second critic walk: Q then 1 in mission 1.1 puts Hale at the point of the V, 260 px ahead of the cruiser's nose, which is where the transport flies. The transport's picture is on the same layer as
// his fighter and was made after it, so it was drawn over him: the ship the player flies was GONE from the screen for as long as the order stood, only its tag left under the transport.
// Now the picture of the fighter he flies stands a little over the other ships of his side (under the cruiser, as before: he still flies under her bow and out of her bay). Where he overlaps the transport he is seen on
// top of it. Nothing else moves: his place in the formation is the fleet orders' (src/campfleetq.js) and is not touched here.
// The picture only (src/campjuice.js): one sprite's layer is set and put back; the sim is not read beyond which fighter he flies. A sprite another piece has lifted higher (the launch from the stern lifts the pilots
// over the cruiser, src/rearbaydraw.js) is left alone. Switch: CAMP.flags.flowntop (the N panel, View), ?flowntop=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campFlownTopDepth(depth)      PURE: the layer the flown fighter's picture gets when it stands at `depth` now: CAMPFLOWNTOP.depth, or null to leave it alone (it is there already, or something lifted it higher)
const CAMPFLOWNTOP = { depth: 4.4 }; // over his side's ships (4) and the hostiles (3), under the squads' marks (4.5) and the cruiser (5)
const campFlownTopDepth = depth => (typeof depth === 'number' && depth < CAMPFLOWNTOP.depth ? CAMPFLOWNTOP.depth : null);
function campFlownTopAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]flowntop=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campFlownTopBack(s) { // the picture that was lifted goes back to its own layer (he took another ship, the switch went off)
  const Q = s && s.juice && s.juice.top; if (!Q || !Q.id) return;
  const sp = s.sp && s.sp[Q.id]; if (sp && typeof sp.setDepth === 'function' && sp.depth === CAMPFLOWNTOP.depth && typeof Q.base === 'number') sp.setDepth(Q.base);
  Q.id = null; Q.base = null;
}
campJuicePart({
  id: 'flowntop', flag: 'flowntop',
  reset(s) { s.juice.top = { id: null, base: null }; },
  frame(s, dt, me) {
    const Q = s.juice.top; if (!Q) return;
    if (campFlownTopAddrOff()) { campFlownTopBack(s); return; }
    if (Q.id && (!me || me.id !== Q.id)) campFlownTopBack(s);
    const sp = me && s.sp && s.sp[me.id]; if (!sp || typeof sp.setDepth !== 'function') return;
    const d = campFlownTopDepth(sp.depth); if (d === null) return;
    if (Q.id !== me.id) Q.base = sp.depth; // (the layer it had: put back when he leaves it)
    Q.id = me.id; sp.setDepth(d);
  },
  idle(s) { campFlownTopBack(s); }
});
