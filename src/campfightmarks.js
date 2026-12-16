// ---------- THE MARKS OF A FIGHT SEEN FROM FAR OUT (card orch-fight-radio; Troy, 16 Dec 2026, watching the new dogfights: "love what u did to make the fight look nice (trails..etc).. the reticles though.. at zoomed out.. its a little distracting") ----------
// In ace flight (src/aceflight.js) every fighter that flies itself draws a long stream behind it, so the eye finds the ship at the head of its line: the corner boxes of src/campreticle.js, with their counts, said it a second time and louder. So, while ace flight is on:
//   a ship with a stream       has no box and no count. Very small (under CAMPFIGHTMARKS.small px on the screen) it has a soft round glow in its side's colour at the head of its stream, in place of the chevron (src/campshipmark.js), never both
//   the hostile he has picked  (or the auto target) has ONE mark: two thin soft arcs round it. The red corners (src/camptargetdraw.js), the click order's mint ring round the same ship and the reticle's box step aside as the view goes out (campFightCalm), and so do the key chip and the
//                              words over it ("Enter", "Hale will attack") when that attack is already being flown: the thin red dotted line says it
//   everything else            is as it was: a ship with no stream, the cruiser, the goal, a station, a world, the fight ring. The cruiser's own box and a world's are drawn fainter while a fight is on the screen (CAMPFIGHTMARKS.rest)
// Near in (a fighter longer than CAMPFIGHTMARKS.near px on the screen) nothing is changed. Drawing only: nothing here is read by the sim.
// The switch: CAMP.flags.fightmarks: false in the table, ON where Troy plays (campLanePage), the N panel's row 'Quiet marks in a dogfight'; ?fightmarks=0 or 1 in the address. It does nothing without ace flight.
//   campFightMarksOn()             the switch, and ace flight on
//   campFightTrail(scene, u)       PURE: does this ship leave a stream now (src/aceflightlook.js keeps it; only read here)
//   campFightFar(px)               PURE: 0 near in to 1 far out, for a ship px long on the screen
//   campFightCalm(scene, u)        0 to 1: how far the other marks on this ship step aside now (0 for a ship with no stream)
//   campFightFlown(C, u)           PURE: is the attack on this hostile already being flown by the one the tip names (Hale under a click order, or the pilot picked)
//   campFightGlow(scene, g, z)     the glows of the small ships with a stream, drawn on the far marks' own layer (world coordinates)
//   campFightPickArcs(x, y, r)     PURE: the two arcs of the pick's mark: [[[x, y], ...], ...]
const CAMPFIGHTMARKS = { small: 11, full: 7, hull: 22, near: 17.5, far: 14, glow: [[5.2, 0.1], [3.2, 0.22], [1.5, 0.75]], pick: { r: 11, pad: 6, w: 1.2, a: 0.62, half: 0.62, steps: 7, color: 0xffa79b }, rest: 0.45 };
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.fightmarks = true; // ON on the page Troy plays, as ace flight itself is
const CAMPFIGHTMARKS_ADDR = { s: null, v: null };
function campFightMarksOn() {
  if (typeof campAceOn !== 'function' || !campAceOn()) return false;
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''; if (s !== CAMPFIGHTMARKS_ADDR.s) { const m = /[?&]fightmarks=([^&#]*)/i.exec(s); CAMPFIGHTMARKS_ADDR.s = s; CAMPFIGHTMARKS_ADDR.v = m ? addrSwitch(m[1]) : null; } } catch (e) { CAMPFIGHTMARKS_ADDR.v = null; }
  return CAMPFIGHTMARKS_ADDR.v !== null ? CAMPFIGHTMARKS_ADDR.v : CAMP.flags.fightmarks === true;
}
function campFightTrail(scene, u) { const Q = scene && scene._ace, s = Q && Q.ok === true && u ? Q.by[u.id] : null; return !!(s && s.on && s.flies && s.pts && s.pts.length > 1); }
const campFightFar = px => { const K = CAMPFIGHTMARKS; return px > 0 ? Math.max(0, Math.min(1, (K.near - px) / (K.near - K.far))) : 1; };
function campFightPx(scene, u) { const z = scene && scene.cameras && scene.cameras.main && scene.cameras.main.zoom > 0 ? scene.cameras.main.zoom : 1; return (typeof campShipMarkHull === 'function' ? campShipMarkHull(u) : 22) * z; }
function campFightCalm(scene, u) { const c = scene && scene.cameras && scene.cameras.main; return u && campFightMarksOn() && campFightTrail(scene, u) ? campFightFar(CAMPFIGHTMARKS.hull * (c && c.zoom > 0 ? c.zoom : 1)) : 0; } // (by a fighter's length for every ship, so that all of them change at the same view)
function campFightFlown(C, u) {
  if (!C || !u) return false; const O = C.clickord && C.clickord.hale; if (O && O.kind === 'attack' && O.target === u.id) return true;
  return (C.ships || []).some(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0 && !s.docked && !s.cockpit && s.order && s.order.type === 'attack' && s.order.target === u.id);
}
function campFightGlow(scene, g, z) {
  if (!g || !g.fillCircle || !campFightMarksOn()) return 0; const C = scene.camp, K = CAMPFIGHTMARKS; let n = 0;
  (C.ships || []).forEach(u => {
    if (!(u.hp > 0) || u.docked || !campFightTrail(scene, u)) return; const px = campFightPx(scene, u), a = Math.max(0, Math.min(1, (K.small - px) / (K.small - K.full))); if (a <= 0.01) return;
    if (typeof m1rocksHid === 'function' && m1rocksHid(C, u)) return;
    const c = typeof campJuiceTrailColor === 'function' ? campJuiceTrailColor(u) : u.team === 'earth' ? 0x6fd6ff : 0xff5ca8; n++;
    K.glow.forEach((l, i) => { g.fillStyle(i === 2 ? campFightPale(c) : c, l[1] * a); g.fillCircle(u.x, u.y, l[0] / z); });
  });
  return n;
}
const campFightPale = c => { const m = sh => Math.round(((c >> sh) & 255) * 0.45 + 255 * 0.55); return (m(16) << 16) | (m(8) << 8) | m(0); }; // the glow's heart: the side's colour, most of the way to white
function campFightPickArcs(x, y, r) { const K = CAMPFIGHTMARKS.pick, out = []; [0, Math.PI].forEach(mid => { const l = []; for (let i = 0; i <= K.steps; i++) { const a = mid - K.half + 2 * K.half * i / K.steps; l.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } out.push(l); }); return out; }
function campFightPickDraw(g, x, y, px, a) { // screen coordinates (the reticles' layer)
  const K = CAMPFIGHTMARKS.pick; g.lineStyle(K.w, K.color, K.a * a); campFightPickArcs(x, y, Math.max(K.r, px / 2 + K.pad)).forEach(l => { g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokePath(); });
}
