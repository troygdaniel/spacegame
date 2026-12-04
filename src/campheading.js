// ---------- The heading pointer and the quiet ring (card space-game-heading-pointer-quiet-ring; Troy, 4 Dec 2026, flying a fighter: "i cant tell which way the ship is facing", "the circle breaks immersion, i cant see the fighter as much") ----------
// The ship he flies (the fighter, or the cruiser when no fighter is taken) wears (1) a small HEADING MARKER at its nose (card space-game-heading-bump, Troy 4 Dec 2026: "the triangle is huge", then with two pictures "something like this.. or this"; docs in PROJECT_STATUS): B, the ring's own line pulled out into a small pointed peak (the default), or A, a small outlined triangle sitting on the ring; about 12 percent of the ring's radius high, thin, in the ring's colour, and (2) a QUIET RING:
// thin and faint, a larger radius than the hull, drawn BEHIND the ship's picture, in the colour of its level (the hull arc's: green, amber, pink). At full level it is a faint hairline; it brightens and thickens for HIT_MS after a hit
// (the level fell) and stays up while the level is under half. The level is the cruiser's shield share, or a fighter's hull share (a fighter has no shield of its own). The old hull arc and bright ring of src/shiplookmarks.js are not
// drawn on this ship any more (campHeadOwns), so nothing is drawn on top of the hull. Drawing only: nothing here is read by the sim, the Long Haul is untouched.
//   N panel (src/camptune.js): 'Heading marker' (CAMP.flags.heading, on), 'Heading marker size' (CAMP.heading.size, 1; the saved keys heading and headsize are the first cut's rows) and 'Heading marker shape' (CAMP.heading.marker: 0 off, 1 peak B (the default), 2 triangle A), 'Shield ring' (CAMP.heading.ring: 0 off, 1 on hit (the default), 2 always)
//   campHeadOn()                      is the pointer's switch on
//   campHeadLevel(C, u)               PURE: 0..1, the cruiser's shield share or a fighter's hull share
//   campHeadRing(mode, level, sinceMs)  PURE: { a, w } the ring's opacity and line width (px on the screen), a = 0 when it is not drawn
//   campHeadArc(x, y, rot, R, gap, n)    PURE: the ring with a gap at the nose: the long way round from rot + gap to rot + 2 pi - gap, n + 1 corners [[x, y]]
//   campHeadPeak(x, y, rot, R, h, half)  PURE: the three corners of the peak (B) or the triangle (A): the ring's point at rot - half, the tip h outside the ring at rot, the ring's point at rot + half
//   campHeadOwns(s, u)                is this the ship that wears the quiet ring (the old arc and ring skip it)
//   campHeadSync(scene)               once a frame: the ring (behind the ships) and the bump (just over them)
const CAMPHEAD = { hitMs: 1500, restHair: 0.14, restA: 0.35, under: 0.5, hitA: 0.95, lowA: 0.7, w: 1, hitW: 2.6, ringK: 0.9, ringPad: 9, triK: 0.34, triMin: 9, markH: 0.12, peakHalf: 0.3, triHalf: 0.18, markA: 0.6, markLine: 1.2, ringDepth: 3.6, triDepth: 8.2 };
const campHeadOn = () => typeof campFlag === 'function' ? campFlag('heading') : false;
const campHeadNum = (k, d) => { const H = typeof CAMP === 'object' && CAMP && CAMP.heading; const v = H ? Number(H[k]) : NaN; return v >= 0 ? v : d; };
function campHeadLevel(C, u) {
  if (!C || !u) return 1;
  if (C.carrier && u === C.carrier) { const mx = typeof campShieldMax === 'function' ? campShieldMax(C) : 0; return mx > 0 ? Math.max(0, Math.min(1, C.shield / mx)) : 1; }
  const mh = u.maxHp || u.hp || 1; return Math.max(0, Math.min(1, u.hp / mh));
}
function campHeadRing(mode, level, sinceMs) {
  const K = CAMPHEAD, m = Math.round(mode), l = Math.max(0, Math.min(1, level)), hit = sinceMs >= 0 && sinceMs < K.hitMs, f = hit ? 1 - sinceMs / K.hitMs : 0;
  if (!(m >= 1)) return { a: 0, w: 0 };
  const low = l < K.under, rest = m >= 2 ? K.restHair + (K.restA - K.restHair) * (1 - l) : 0;
  const a = Math.max(rest, low ? K.lowA : 0, hit ? K.restA + (K.hitA - K.restA) * f : 0);
  return { a, w: hit ? K.w + (K.hitW - K.w) * f : low ? K.w * 1.5 : K.w };
}
function campHeadArc(x, y, rot, R, gap, n) {
  const out = [], m = Math.max(4, Math.round(n || 48)), a0 = rot + gap, a1 = rot + 2 * Math.PI - gap;
  for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; out.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); }
  return out;
}
function campHeadPeak(x, y, rot, R, h, half) {
  const at = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  return [at(rot - half, R), at(rot, R + h), at(rot + half, R)];
}
const campHeadUnit = C => !C ? null : (typeof campCockpitFlown === 'function' && campCockpitFlown(C)) || (C.carrier && C.carrier.hp > 0 ? C.carrier : null);
const campHeadOwns = (s, u) => !!u && campHeadOn() && !!s && u === campHeadUnit(s.camp);
function campHeadSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, K = CAMPHEAD; if (!C || !cam || !scene.add || !scene.hud) return;
  if (!scene.hud.head) scene.hud.head = { r: scene.add.graphics().setDepth(K.ringDepth), prev: null, id: '', hitAt: -1e9 }; // kept in scene.hud: destroyed with a scene that ends
  const V = scene.hud.head; V.r.clear();
  const u = campHeadUnit(C); if (!campHeadOn() || !u || scene.mode !== 'play' || scene.mp) { V.prev = null; return; }
  const now = scene.time && scene.time.now != null ? scene.time.now : Date.now(), z = cam.zoom > 0 ? cam.zoom : 1, lv = campHeadLevel(C, u);
  if (V.id !== u.id) { V.id = u.id; V.prev = null; V.hitAt = -1e9; } else if (V.prev != null && lv < V.prev - 1e-4) V.hitAt = now; V.prev = lv;
  const Ls = (typeof slookMarkLen === 'function' ? slookMarkLen(scene, u) : 2 * (u.r || 14)) * z, size = campHeadNum('size', 1);
  const R = (K.ringK * Ls / 2 + K.ringPad) / z; // a ring clear of the hull (px on the screen, world units here)
  const ring = campHeadRing(campHeadNum('ring', 1), lv, now - V.hitAt), col = typeof slookHullColor === 'function' ? slookHullColor(lv) : 0x4fe0a6, shape = Math.round(campHeadNum('marker', 1)), mark = size > 0 && shape >= 1;
  const pts = a => a.map(q => ({ x: q[0], y: q[1] })), h = K.markH * R * size, lw = K.markLine / z;
  if (ring.a > 0) { // the ring: with the peak (B) it is one outline with a gap at the nose, otherwise a whole circle
    V.r.lineStyle(Math.max(ring.w, K.markLine) / z, col, ring.a);
    if (mark && shape === 1) V.r.strokePoints(pts(campHeadArc(u.x, u.y, u.rot || 0, R, K.peakHalf, 56)), false, false); else if (typeof campRing === 'function') campRing(V.r, u.x, u.y, R); else V.r.strokeCircle(u.x, u.y, R);
  }
  if (mark) { // the marker: with the ring it brightens with it; with the ring faded or hidden it is still there, at 60 percent at least (the heading is never lost)
    const a = Math.max(ring.a, K.markA), tri = campHeadPeak(u.x, u.y, u.rot || 0, R, h, shape === 1 ? K.peakHalf : K.triHalf);
    V.r.lineStyle(Math.max(ring.w, K.markLine) / z, col, a); V.r.strokePoints(pts(shape === 1 ? tri : tri.concat([tri[0]])), false, false);
  }
}
