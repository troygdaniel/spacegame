// ---------- WING SPOTS: a pilot's place in a formation never lies on the cruiser, or on another fighter (card orch-wingspots; Troy, 18 Dec 2026, of a picture of Pim and Noor on her bow: "move their formation spots out a little so they sit beside her and apart") ----------
// The places themselves are not new: the V on the cruiser, the echelon on Hale ("With me"), the screen round her, a guard's place beside a ship (src/campflight.js campFlightSlot, src/campfleetq.js). Those are measured from the
// middle of what a pilot forms on, and nothing looked at what else was there. With Hale close to the cruiser the echelon behind him lay ON her: the two pilots flew to her bow and held there, over her and over each other. It was
// so before the pilots' long ships (src/fighters4.js); a hull a third longer shows it.
// THE RULE (positions only: no order, speed, gun or docking is touched; a pilot with a foe fights as before, a pilot called home lands on her as before):
//   1 a place whose drawn hull would be nearer than the gap to HER drawn hull is moved straight out to her side (the side it was on; dead ahead or astern: the side of the one it forms on), until the gap is there: beside her
//   2 then, if it is nearer than the gap to a fighter whose place comes first (the one it forms on; a pilot before it in the wing), it is moved on out the same way, until the gap is there: apart
// The gap is WINGSPOTS.gap of a fighter's drawn length (half of it). A place that was clear already is the same place, to the px: the V, the screen and the guard's places beside her do not move.
// Pure (no Phaser, no clock, no random number): tests/wingspots.mjs. It keeps one note on a fighter (u.ws: its place this step) and only while the switch is on.
// THE SWITCH: CAMP.flags.wingspots, false in the table (the plain Node tests and the bots fly the places they pin), ON on the page he plays (campLanePage, below); ?wingspots=0 in the address is today exactly, ?wingspots=1 turns it on anywhere.
//   wingspotsOn()                the switch                      wingspotsSet(on)   a test's way: true or false whatever the address says, null gives it back
//   wingspotsHull(C, u)          PURE: a ship's drawn hull, px: { hl (half its length, the longer end), hw (half its width), len }; the cruiser's and a fighter's
//   wingspotsSlot(C, u, P, s)    the place s of u beside P, moved by the rule (a new object when it moved; s itself when it did not, or the switch is off)
const WINGSPOTS = {
  addr: 'wingspots', memo: { s: null, v: null }, forced: null,
  gap: 0.5,                                              // of a fighter's drawn length: the clear space kept between two drawn hulls
  cruiser: { hl: 0.5, hw: 0.269 },                       // her drawn hull, in her lengths (CAMP.size.carrier.len): L3D.designs.carrier
  fighter: { f4: { hl: 0.7, hw: 0.36, len: 1.3 }, old: { hl: 0.5, hw: 0.3, len: 0.97 } },   // a fighter's, in its lengths (CAMP.size.fighter.len): the pilots' long ship (src/fighters4.js) and the ship of before
  step: 4, tries: 80,                                    // rule 2 moves a place out this many px at a time, at most this often
  fresh: 100                                             // ms: how old another fighter's place may be and still be kept clear of (a step or two of the sim)
};
if (typeof campLanePage === 'function' && campLanePage() && typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.wingspots = true; // ON on the page he plays (as CAMP.flags.fighters4, src/fighters4.js); a Node test or a bot has the table's false

function wingspotsAddrVal() { // what the address says: null (no word of it), true or false; read again only when the address changed
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = WINGSPOTS.memo; if (s !== M.s) { const m = /[?&]wingspots=([^&#]*)/i.exec(s); M.s = s; M.v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; } return M.v; } catch (e) { return null; }
}
function wingspotsSet(on) { WINGSPOTS.forced = on === null || on === undefined ? null : !!on; return wingspotsOn(); }
function wingspotsOn() {
  if (WINGSPOTS.forced !== null) return WINGSPOTS.forced;
  const a = wingspotsAddrVal(); if (a !== null) return a;
  return typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.wingspots === true;
}
function wingspotsHull(C, u) {
  const S = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size : {}, K = WINGSPOTS;
  if (u && C && u === C.carrier) { const L = (S.carrier && +S.carrier.len) || 32; return { hl: K.cruiser.hl * L, hw: K.cruiser.hw * L, len: L }; }
  const L = (S.fighter && +S.fighter.len) || 22, F = typeof fighters4On === 'function' && fighters4On() ? K.fighter.f4 : K.fighter.old;
  return { hl: F.hl * L, hw: F.hw * L, len: F.len * L };
}
// how far a hull turned by d reaches along and across a frame
const wingspotsReach = (H, d) => { const c = Math.abs(Math.cos(d)), s = Math.abs(Math.sin(d)); return { ex: c * H.hl + s * H.hw, ey: s * H.hl + c * H.hw }; };
function wingspotsSlot(C, u, P, s) {
  if (!s || !u || !C || u.kind !== 'fighter' || u.team !== 'earth' || !wingspotsOn()) return s;
  const K = WINGSPOTS, c = C.carrier && C.carrier.hp > 0 ? C.carrier : null, H = wingspotsHull(C, u), g = K.gap * H.len;
  const h = c && Number.isFinite(c.rot) ? c.rot : Number.isFinite(s.face) ? s.face : 0, ci = Math.cos(h), si = Math.sin(h), ox = c ? c.x : s.x, oy = c ? c.y : s.y;   // the frame: hers (x along her nose, y to her right); with no cruiser, the place's own
  const into = (x, y) => [(x - ox) * ci + (y - oy) * si, -(x - ox) * si + (y - oy) * ci], face = Number.isFinite(s.face) ? s.face : Number.isFinite(u.rot) ? u.rot : h, R = wingspotsReach(H, face - h);
  let [x, y] = into(s.x, s.y), moved = false; const was = u.ws && C.t - u.ws.t <= K.fresh && C.t >= u.ws.t ? u.ws : null;
  let side = y > 4 ? 1 : y < -4 ? -1 : 0;
  if (c) { // rule 1: off her
    const B = wingspotsHull(C, c), kx = B.hl + R.ex + g, ky = B.hw + R.ey + g;
    if (Math.abs(x) < kx && Math.abs(y) < ky) {
      if (was && was.on) side = was.on; // the side he was sent to is kept while his place lies on her: no hopping from one side to the other as the one he forms on moves
      else if (!side) { const p = P && P !== c && Number.isFinite(P.x) ? into(P.x, P.y)[1] : 0; side = p > 4 ? 1 : p < -4 ? -1 : (typeof campFlightRank === 'function' && campFlightRank(C, u) % 2 ? -1 : 1); }
      y = side * ky; moved = true;
    }
  }
  const on = moved ? side : 0; if (!side) side = 1;
  // rule 2: off the fighters whose places come first: the one he forms on (where it is now), then the pilots before him (the places they hold)
  const first = [];
  if (P && P !== u && P !== c && P.kind === 'fighter' && P.hp > 0 && !P.docked) first.push({ x: P.x, y: P.y, face: Number.isFinite(P.rot) ? P.rot : h });
  (C.ships || []).forEach(v => { if (v !== u && v !== P && v.kind === 'fighter' && v.team === 'earth' && v.hp > 0 && !v.docked && v.ws && C.t >= v.ws.t && C.t - v.ws.t <= K.fresh && String(v.id) < String(u.id)) first.push(v.ws); });
  const hit = o => { const cf = Math.cos(o.face), sf = Math.sin(o.face), wx = ox + ci * x - si * y - o.x, wy = oy + si * x + ci * y - o.y, A = wingspotsReach(H, face - o.face); return Math.abs(wx * cf + wy * sf) < A.ex + H.hl + g - 1e-6 && Math.abs(-wx * sf + wy * cf) < A.ey + H.hw + g - 1e-6; }; // measured along and across the other's hull (two of a formation fly the same way: exact for them)
  for (let pass = 0; pass < 2; pass++) first.forEach(o => { if (!hit(o)) return; const way = on || (y - into(o.x, o.y)[1] >= 0 ? 1 : -1); for (let k = 0; k < K.tries && hit(o); k++) y += way * K.step; moved = true; });
  const out = moved ? Object.assign({}, s, { x: ox + ci * x - si * y, y: oy + si * x + ci * y, spot: true }) : s;
  u.ws = { t: C.t, x: out.x, y: out.y, face, on };
  return out;
}
