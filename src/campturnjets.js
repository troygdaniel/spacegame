// ---------- Steady flames, turning shown by small side jets (card space-game-steady-thrusters-side-jets; Troy, 4 Dec 2026: "the thrusters look weird when i turn.. why do they need to bend.. should we keep them steady and have other ways to turn thrust wise?") ----------
// The 3D look drew the exhaust bending away from a turn (src/look3dpaint.js: a trail that bent up to nearly a hull to the side). With the switch on the main flame stays straight behind the ship (look3dpaint asks campTurnJetsOn and bends nothing),
// and a turn is shown by SMALL SIDE JETS, the Long Haul's way (src/thrusters.js: to turn left the nose jet is on the RIGHT side and blows right, the tail jet on the LEFT and blows left; src/feel.js feelBurn: small puffs while the heading turns,
// nothing under 0.3 rad/s, full at 2.4): a short bright cone at the nose on one side and at the tail on the other, sized from the hull's own length at the scale it is drawn (campFxPuffLen: never a giant puff zoomed out). Every look, the cruiser
// and every friendly fighter on the screen. Drawing only: nothing here is read by the sim; the Long Haul, and the heading triangle and ring (src/campheading.js), are untouched.
//   N panel (src/camptune.js): 'Turn jets' (CAMP.flags.turnjets, on) and 'Turn jet size' (CAMP.turnjets.size, 1; 0.5 to 2)
//   campTurnJetsOn()                 the switch
//   campTurnJetsRate(prev, rot, dt, rate)   PURE: the smoothed turn rate in rad/s from the heading (as feelBurn reads it): the heading change over dt ms, eased in 70 ms
//   campTurnJetsStrength(rate)       PURE: 0 under 0.3 rad/s, 1 at 2.4 and over, a line between
//   campTurnJetsShapes(x, y, rot, L, rate, size)   PURE: [{ pts: [x0, y0, x1, y1, x2, y2], a }] the nose jet and the tail jet (nothing while the turn is under the least): a cone off the hull's side, `out` long and `wid` wide
//   campTurnJetsSync(scene)          once a frame: draws them
const CAMPJETS = { turnMin: 0.3, turnFull: 2.4, ease: 70, nose: 0.4, tail: 0.42, across: 0.11, out: 0.2, wid: 0.07, a: 0.85, color: 0xdff6ff, minPx: 5, depth: 5.2, far: 3, still: ['mother', 'tower'], unknown: 2.6, seeOut: 7, seeWid: 3, small: 30 }; // (seeOut, seeWid: a SMALL ship's jet is never shorter or thinner than this on the screen, px at a full turn: campTurnJetsLeast)
const campTurnJetsOn = () => typeof campFlag === 'function' ? campFlag('turnjets') : false;
const campTurnJetsSize = () => { const T = typeof CAMP === 'object' && CAMP && CAMP.turnjets, v = T ? Number(T.size) : NaN; return v >= 0 ? v : 1; };
function campTurnJetsRate(prev, rot, dt, rate) {
  if (!(dt > 0) || dt > 250 || prev === null || prev === undefined) return 0;
  const d = Math.atan2(Math.sin(rot - prev), Math.cos(rot - prev));
  return rate + (d / (dt / 1000) - rate) * Math.min(1, dt / CAMPJETS.ease);
}
const campTurnJetsStrength = rate => { const K = CAMPJETS, a = Math.abs(rate); return a <= K.turnMin ? 0 : Math.min(1, (a - K.turnMin) / (K.turnFull - K.turnMin)); };
function campTurnJetsShapes(x, y, rot, L, rate, size, least) { // (least: { out, wid } world px a jet is never under at a full turn, or none: a small ship's, campTurnJetsLeast)
  const K = CAMPJETS, st = campTurnJetsStrength(rate); if (!(st > 0) || !(L > 0) || !(size > 0)) return [];
  const T = typeof thrusterTurn === 'function' ? thrusterTurn(rate >= 0 ? 1 : -1) : { nose: { across: rate >= 0 ? -1 : 1, out: rate >= 0 ? -1 : 1 }, tail: { across: rate >= 0 ? 1 : -1, out: rate >= 0 ? 1 : -1 } };
  const c = Math.cos(rot), s = Math.sin(rot), px = -s, py = c, lo = least && least.out > 0 ? least.out : 0, lw = least && least.wid > 0 ? least.wid : 0, out = Math.max(L * K.out * size, lo) * (0.5 + 0.5 * st), wid = Math.max(L * K.wid * size, lw) * (0.6 + 0.4 * st), a = K.a * (0.4 + 0.6 * st);
  const one = (along, j) => { // the root of the cone is on the hull's side, its tip `out` further out along the way it blows; `wid` wide along the hull
    const bx = x + c * along + px * L * K.across * j.across, by = y + s * along + py * L * K.across * j.across, ox = px * j.out * out, oy = py * j.out * out;
    return { pts: [bx + ox, by + oy, bx + c * wid / 2, by + s * wid / 2, bx - c * wid / 2, by - s * wid / 2], a };
  };
  return [one(L * K.nose, T.nose), one(-L * K.tail, T.tail)];
}
// EVERY FLYING SHIP SHOWS THEM (night card space-game-night-looks-12dec, from the parked card "Enemy and AI ships show turn jets like the player ship (drawing only, src/thrusters.js rule)"): the aliens, the pirates, the escorts, the miners, the
// patrols and the convoys' ships get the same two side jets from their own heading, by the same rule (campTurnJetsShapes asks thrusterTurn). Not the things that stand still (CAMPJETS.still: the mothership and the towers). Drawing only.
// The switch: CAMP.flags.alljets (on) and the address ?alljets=0; off, the list is what it was (the cruiser, his fighters and the pirates that fly like him).
//   campTurnJetsAll()        the switch          campTurnJetsList(C)   PURE: the ships that show jets now
function campTurnJetsAll() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.alljets === true;
  try { if (on && typeof location === 'object' && location && /[?&]alljets=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function campTurnJetsList(C) {
  const all = campTurnJetsAll(), still = CAMPJETS.still;
  return [C.carrier].concat((C.ships || []).filter(u => (u.team === 'earth' && u.kind === 'fighter') || (typeof campEnemyFlies === 'function' && campEnemyFlies(u)) || (all && !!u.kind && still.indexOf(u.kind) < 0 && (u.team === 'earth' || typeof campSeen !== 'function' || campSeen(C, u))))).filter(u => u && u.hp > 0 && !u.docked && !u.gone && !(u.slipin && typeof slipdockNoJets === 'function' && slipdockNoJets(C, u))); // (a fighter on the cruiser's deck for a slip shows none: full size beside its small picture they looked like the cruiser's, src/slipdock.js)
  // (a hostile past the sensors is not drawn: its jets must not give it away)
}
// A SMALL SHIP'S JETS CAN BE SEEN (night card space-game-night-polish-12dec): a raider, a drone or a skiff has no row in CAMP.size and is about 26 px long, so at the flight's zoom (0.70) its jets were 4 px long and a hairline 1.4 px wide:
// nothing a player could see. A ship drawn shorter than `small` screen px gets jets no shorter than seeOut and no thinner than seeWid screen px at a full turn (PURE; z the camera's zoom, Lpx the hull's length on the screen). A bigger
// ship (his fighter, the cruiser, an escort) is as it was: null. Drawing only: no size row is added and nothing is read by the sim.
const campTurnJetsLeast = (Lpx, z) => (Lpx > 0 && z > 0 && Lpx < CAMPJETS.small ? { out: CAMPJETS.seeOut / z, wid: CAMPJETS.seeWid / z } : null);
function campTurnJetsSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, K = CAMPJETS; if (!C || !cam || !scene.add || !scene.hud) return;
  if (!scene.hud.jets) scene.hud.jets = { g: scene.add.graphics().setDepth(K.depth), m: {} };
  const V = scene.hud.jets, g = V.g; g.clear();
  if (!campTurnJetsOn() || scene.mode !== 'play' || scene.mp) { V.m = {}; return; }
  const z = cam.zoom > 0 ? cam.zoom : 1, size = campTurnJetsSize(), dt = scene.game && scene.game.loop ? Math.min(250, scene.game.loop.delta) : 16.7;
  const list = campTurnJetsList(C), seen = {};
  list.forEach(u => {
    const m = V.m[u.id] || (V.m[u.id] = { prev: null, rate: 0 }); m.rate = campTurnJetsRate(m.prev, u.rot || 0, dt, m.rate); m.prev = u.rot || 0; seen[u.id] = 1;
    if (typeof campAceBanks === 'function' && campAceBanks(scene, u)) return; // a fighter in ace flight banks into its turn (src/aceflightlook.js): no side jets beside a rolled hull
    const kind = u.kind || (u === C.carrier ? 'carrier' : ''), hull = typeof campZoomHull === 'function' && kind ? campZoomHull(kind, 0) : 0, L0 = hull > 0 ? hull * (typeof campZoomShipScale === 'function' ? campZoomShipScale(z, hull) : 1) : (campTurnJetsAll() ? K.unknown : 2) * (u.r || 14); // (a kind with no row in CAMP.size, an alien: its hit circle is about 0.4 of its length)
    const least = campTurnJetsAll() ? campTurnJetsLeast(L0 * z, z) : null, L = least ? L0 : Math.max(L0, K.minPx * 4 / z); // never a speck: the jets' own least size on the screen. A small ship's jets get their size from `least` and sit on ITS OWN hull (L0): placed by the least length they stood a hull's length off a 10 px raider
    campTurnJetsShapes(u.x, u.y, u.rot || 0, L, m.rate, size, least).forEach(o => { g.fillStyle(K.color, o.a); g.fillTriangle(o.pts[0], o.pts[1], o.pts[2], o.pts[3], o.pts[4], o.pts[5]); });
  });
  Object.keys(V.m).forEach(id => { if (!seen[id]) delete V.m[id]; });
}
