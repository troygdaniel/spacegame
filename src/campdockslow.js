// ---------- SHE SLOWS FOR THEM (Troy, 16 Dec 2026: "when asking the fighters to dock, slow the cruiser down or stop it") ----------
// He calls a fighter home and the cruiser eases down so it can catch her and come aboard cleanly: to a crawl at once, and to nearly still while one of them is on its last stretch. When the last he called is in, lost, or sent
// elsewhere, she eases back to the trip she was on.
//   WHOSE CALL  his orders only: Q 4 (Dock), key 0, the right click of Hale on the cruiser, C (Hale flies to her), and Recall for Noor, Pim or all. It is read each tick from what the fighters are doing (an order 'recall', Hale's way
//               home), so nothing has to be told when one docks, is shot down or gets another order, and nothing can leave her slow. A fighter that breaks off by itself to be mended does not slow her. X flies Hale to
//               what he has picked: not home, so not here.
//   HOW         her speed is held under a cap that comes down smoothly; the engine is eased off with it (its glow goes down by itself) and no brake is pulled, so no jet shows at her bow: she has none.
//   THE TRIP    is kept: the autopilot goes on steering under the cap and takes her speed up again when it lifts. (Q 4 used to cancel the trip; here it stands, and she does not begin a burn while they are aboard.)
//   HIS HAND    a flight key on her, or another order to her (a Q order, the map, a click), ends it at once, and it stays off until the fighters he had called are in.
//   LEFT ALONE  her station behind the transport in 1.1, and any trip that keeps with a ship he protects (a convoy, the transport, a miner): she goes at THEIR speed and must not fall behind; a slip and its boarding (src/slipdock.js).
// Pure (no Phaser, no random number): tests/campdockslow.mjs. Where the fleet orders are on (campFleetQOn). Switch: CAMP.flags.dockslow: false in the table (the plain tests, the bots), ON where Troy plays (campLanePage, below), the N
// panel's row 'Slow to dock'; the address ?dockslow=0 or 1. Off: nothing here runs.
//   campDockSlowOn(C)      the switch        campDockSlowCalled(C)  the fighters of his on their way home now        campDockSlowFree(C)   true: a place where she is left alone
//   campDockSlow(C, dt)    once a tick, after everything that flies her and before she moves        campDockSlowHand(C)   he has put a hand on her        campDockSlowTrip(C)   Q 4 asks: the trip to keep, or null
const CAMPDOCKSLOW = {
  crawl: 60, still: 10,     // px/s she is eased to: as he calls; while one of them is within `last` px of her
  last: 420, beside: 340,   // beside: px from her at which Hale, sent to her with C, is there
  ease: 1.1,                // how quickly she comes down: this share of what is left, a second
  up: 0.8, upMin: 60        // how quickly the cap lifts again: this share of itself and this many px/s, a second
};
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.dockslow = true; // (as CAMP.flags.aceflight, src/aceflight.js)
function campDockSlowOn(C) {
  let on = CAMP.flags.dockslow === true; try { const m = typeof location === 'object' && location && /[?&]dockslow=([^&#]*)/i.exec(String(location.search || '')), v = m ? addrSwitch(m[1]) : null; if (v !== null) on = v; } catch (e) { /* no address */ }
  return on && typeof campFleetQOn === 'function' && campFleetQOn(C);
}
function campDockSlowCalled(C) {
  const Q = C.fq, f = campFleetQHale(C), out = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !u.cockpit && !u.slipin && u.order && u.order.type === 'recall');
  let near = !!f && !!Q && Q.home === 'near' && !(Q.near && C.by[Q.near] && C.by[Q.near].hp > 0 && C.by[Q.near] !== C.carrier); // C: to the cruiser herself, until he is beside her; after that he keeps with her at her speed
  if (near && Q.fly) { const c = C.carrier; if (campDist(f, c) < CAMPDOCKSLOW.beside && Math.hypot(f.vx - c.vx, f.vy - c.vy) < 45) Q.fly.beside = true; near = !Q.fly.beside; }
  if (f && f.hp > 0 && Q && !Q.docked && (Q.home === 'dock' || near) && !(typeof campDock0OnPad === 'function' && campDock0OnPad(C))) out.push(f);
  return out;
}
const campDockSlowWard = (C, N) => { const u = N && N.on && N.moving ? C.by[N.ref || String(N.of || N.id).replace(/^[a-z]+:/, '')] : null; return !!u && u.team !== 'alien' && u.kind !== 'fighter'; }; // a trip that keeps with a ship he protects
function campDockSlowFree(C) {
  if (typeof slipdockAction === 'function' && slipdockAction(C)) return true;
  const M = C.m1; if (M && M.slip && M.slip.phase !== 'done') return true;
  if (campDockSlowWard(C, C.nav)) return true;
  return !C.nav && C.level === 1 && !!C.L && C.L.id === 'escort' && typeof m1storyOn === 'function' && m1storyOn() && M1STORY.station.on > 0 && (C.convoys || []).some(v => v.started); // the story keeps her with the transport (m1storyKeep)
}
function campDockSlowTrip(C) { if (!campDockSlowOn(C) || !C.nav || !C.nav.on || campDockSlowFree(C)) return null; C.nav.kept = true; return C.nav; }
function campDockSlowHand(C) { const S = C.dockslow; if (S && S.on) { S.on = false; S.off = true; } }
function campDockSlow(C, dt) {
  let S = C.dockslow; if (!campDockSlowOn(C) || C.result || !C.carrier || C.carrier.hp <= 0) { if (S) C.dockslow = null; return; }
  const K = CAMPDOCKSLOW, c = C.carrier, inp = C.input, N = C.nav, who = campDockSlowCalled(C), sp = Math.hypot(c.vx, c.vy);
  if (!who.length) { if (!S) return; S.on = false; S.off = false; }
  else if (campDockSlowFree(C)) { if (S) C.dockslow = null; return; }
  else if (!S) S = C.dockslow = { on: true, off: false, cap: Math.max(sp, K.crawl), v0: sp, nav: N, fast: !!(N && N.fast) };
  else if (!S.on && !S.off) { S.on = true; S.nav = N; S.fast = !!(N && N.fast); S.v0 = Math.max(S.v0, sp); } // called again while she was picking up
  if (S.on) {
    const ours = N && N.ref && C.by[N.ref] && C.by[N.ref].kind === 'fighter'; // (With me: the fleet's upkeep sends her after Hale by itself)
    if (N && ((N !== S.nav && !ours) || (N.fast && !S.fast))) campDockSlowHand(C); else { S.nav = N; S.fast = !!(N && N.fast); if (N) N.kept = true; } // another order to her (kept: the trip she was on goes on as it was, no burn because he is aboard: src/campfleetq.js)
  }
  if (S.on) { const want = who.some(u => campDist(u, c) < K.last) ? K.still : K.crawl; S.cap += (want - S.cap) * (1 - Math.exp(-K.ease * dt)); }
  else if (S.off && who.length) { S.cap = Infinity; return; } // his hand: hers to fly, until they are in
  else { S.cap += (S.cap * K.up + K.upMin) * dt; if (!(S.cap < Math.max(S.v0, sp + 40))) { C.dockslow = null; return; } }
  const f = N && N.on && N.fast ? N.burn || CAMP.nav.fast : 1, step = CAMP.carrier.accel * f * dt;
  if (sp > S.cap) { c.vx *= S.cap / sp; c.vy *= S.cap / sp; }
  inp.thrust = sp >= S.cap - 1 ? 0 : Math.min(+inp.thrust || 0, Math.max(0, (S.cap - sp) / step)); inp.boost = false; // the engine gives what the cap leaves it: a share, not a key tapped
  if (S.on) inp.brake = false;
}
