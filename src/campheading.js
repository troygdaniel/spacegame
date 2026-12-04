// ---------- The heading pointer and the quiet ring (card space-game-heading-pointer-quiet-ring; Troy, 4 Dec 2026, flying a fighter: "i cant tell which way the ship is facing", "the circle breaks immersion, i cant see the fighter as much") ----------
// The ship he flies (the fighter, or the cruiser when no fighter is taken) wears (1) a bright HEADING TRIANGLE at its nose, on the ring and pointing outward, sized with the ship on the screen, and (2) a QUIET RING:
// thin and faint, a larger radius than the hull, drawn BEHIND the ship's picture, in the colour of its level (the hull arc's: green, amber, pink). At full level it is a faint hairline; it brightens and thickens for HIT_MS after a hit
// (the level fell) and stays up while the level is under half. The level is the cruiser's shield share, or a fighter's hull share (a fighter has no shield of its own). The old hull arc and bright ring of src/shiplookmarks.js are not
// drawn on this ship any more (campHeadOwns), so nothing is drawn on top of the hull. Drawing only: nothing here is read by the sim, the Long Haul is untouched.
//   N panel (src/camptune.js): 'Heading pointer' (CAMP.flags.heading, on), 'Heading pointer size' (CAMP.heading.size, 1), 'Shield ring' (CAMP.heading.ring: 0 off, 1 on hit (the default), 2 always)
//   campHeadOn()                      is the pointer's switch on
//   campHeadLevel(C, u)               PURE: 0..1, the cruiser's shield share or a fighter's hull share
//   campHeadRing(mode, level, sinceMs)  PURE: { a, w } the ring's opacity and line width (px on the screen), a = 0 when it is not drawn
//   campHeadTri(x, y, rot, R, len, half)  PURE: the three corners [[x, y] x3] of a triangle whose base is on the circle of radius R and whose tip is len outside it, toward the angle rot
//   campHeadOwns(s, u)                is this the ship that wears the quiet ring (the old arc and ring skip it)
//   campHeadSync(scene)               once a frame: the ring (behind the ships) and the triangle (over them)
const CAMPHEAD = { hitMs: 1500, restHair: 0.14, restA: 0.35, under: 0.5, hitA: 0.95, lowA: 0.7, w: 1, hitW: 2.6, ringK: 0.9, ringPad: 9, triK: 0.34, triMin: 9, half: 0.62, triColor: 0xeaf7ff, triA: 0.95, ringDepth: 3.6, triDepth: 8.2 };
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
function campHeadTri(x, y, rot, R, len, half) {
  const c = Math.cos(rot), s = Math.sin(rot), px = -s, py = c;
  return [[x + c * (R + len), y + s * (R + len)], [x + c * R + px * half, y + s * R + py * half], [x + c * R - px * half, y + s * R - py * half]];
}
const campHeadUnit = C => !C ? null : (typeof campCockpitFlown === 'function' && campCockpitFlown(C)) || (C.carrier && C.carrier.hp > 0 ? C.carrier : null);
const campHeadOwns = (s, u) => !!u && campHeadOn() && !!s && u === campHeadUnit(s.camp);
function campHeadSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, K = CAMPHEAD; if (!C || !cam || !scene.add || !scene.hud) return;
  if (!scene.hud.head) scene.hud.head = { r: scene.add.graphics().setDepth(K.ringDepth), t: scene.add.graphics().setDepth(K.triDepth), prev: null, id: '', hitAt: -1e9 }; // kept in scene.hud: destroyed with a scene that ends
  const V = scene.hud.head; V.r.clear(); V.t.clear();
  const u = campHeadUnit(C); if (!campHeadOn() || !u || scene.mode !== 'play' || scene.mp) { V.prev = null; return; }
  const now = scene.time && scene.time.now != null ? scene.time.now : Date.now(), z = cam.zoom > 0 ? cam.zoom : 1, lv = campHeadLevel(C, u);
  if (V.id !== u.id) { V.id = u.id; V.prev = null; V.hitAt = -1e9; } else if (V.prev != null && lv < V.prev - 1e-4) V.hitAt = now; V.prev = lv;
  const Ls = (typeof slookMarkLen === 'function' ? slookMarkLen(scene, u) : 2 * (u.r || 14)) * z, size = campHeadNum('size', 1);
  const R = (K.ringK * Ls / 2 + K.ringPad) / z; // a ring clear of the hull (px on the screen, world units here)
  const ring = campHeadRing(campHeadNum('ring', 1), lv, now - V.hitAt);
  if (ring.a > 0) { const col = typeof slookHullColor === 'function' ? slookHullColor(lv) : 0x4fe0a6; V.r.lineStyle(ring.w / z, col, ring.a); if (typeof campRing === 'function') campRing(V.r, u.x, u.y, R); else V.r.strokeCircle(u.x, u.y, R); }
  if (size > 0) { const len = Math.max(K.triMin, K.triK * Ls) * size / z, tri = campHeadTri(u.x, u.y, u.rot || 0, R, len, len * K.half); V.t.fillStyle(K.triColor, K.triA); V.t.fillTriangle(tri[0][0], tri[0][1], tri[1][0], tri[1][1], tri[2][0], tri[2][1]); }
}
