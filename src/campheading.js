// ---------- The heading pointer and the quiet ring (card space-game-heading-pointer-quiet-ring; Troy, 4 Dec 2026, flying a fighter: "i cant tell which way the ship is facing", "the circle breaks immersion, i cant see the fighter as much") ----------
// The ship he flies (the fighter, or the cruiser when no fighter is taken) wears (1) a small HEADING BUMP on the ring at its nose (card space-game-heading-bump, Troy 4 Dec 2026: "the triangle is huge... something way more subtle.. if it were to show up on the circle, it would be a bump"; it was a triangle, a quarter of its size now), sized with the ship on the screen, and (2) a QUIET RING:
// thin and faint, a larger radius than the hull, drawn BEHIND the ship's picture, in the colour of its level (the hull arc's: green, amber, pink). At full level it is a faint hairline; it brightens and thickens for HIT_MS after a hit
// (the level fell) and stays up while the level is under half. The level is the cruiser's shield share, or a fighter's hull share (a fighter has no shield of its own). The old hull arc and bright ring of src/shiplookmarks.js are not
// drawn on this ship any more (campHeadOwns), so nothing is drawn on top of the hull. Drawing only: nothing here is read by the sim, the Long Haul is untouched.
//   N panel (src/camptune.js): 'Heading bump' (CAMP.flags.heading, on), 'Heading bump size' (CAMP.heading.size, 1; the saved keys heading and headsize are the old rows'), 'Shield ring' (CAMP.heading.ring: 0 off, 1 on hit (the default), 2 always)
//   campHeadOn()                      is the pointer's switch on
//   campHeadLevel(C, u)               PURE: 0..1, the cruiser's shield share or a fighter's hull share
//   campHeadRing(mode, level, sinceMs)  PURE: { a, w } the ring's opacity and line width (px on the screen), a = 0 when it is not drawn
//   campHeadBump(x, y, rot, R, h, n)  PURE: the corners [[x, y]] of a small smooth bump on the circle of radius R, centred on the angle rot, h high at the nose and 2 h either side wide (n + 1 corners)
//   campHeadOwns(s, u)                is this the ship that wears the quiet ring (the old arc and ring skip it)
//   campHeadSync(scene)               once a frame: the ring (behind the ships) and the bump (just over them)
const CAMPHEAD = { hitMs: 1500, restHair: 0.14, restA: 0.35, under: 0.5, hitA: 0.95, lowA: 0.7, w: 1, hitW: 2.6, ringK: 0.9, ringPad: 9, triK: 0.34, triMin: 9, bumpK: 0.25, bumpA: 0.4, bumpLine: 1.6, bumpMix: 0.35, ringDepth: 3.6, triDepth: 8.2 };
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
function campHeadBump(x, y, rot, R, h, n) { // a raised arc: the radius grows from R at the ends to R + h at the nose by a half cosine (smooth, no corner); 2 h each side along the ring
  const out = [], m = Math.max(2, Math.round(n || 12)), span = R > 0 ? Math.min(Math.PI / 2, 2 * h / R) : 0;
  for (let i = 0; i <= m; i++) { const t = -1 + 2 * i / m, a = rot + t * span, r = R + h * (0.5 + 0.5 * Math.cos(t * Math.PI)); out.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return out;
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
  if (size > 0) { // the bump on the ring: the ring's colour, a little brighter, as faint as 40 percent when the ring itself is faded (the heading is never lost), as strong as the ring when that is up
    const hh = K.bumpK * Math.max(K.triMin, K.triK * Ls) * size / z, col = typeof slookHullColor === 'function' ? slookHullColor(lv) : 0x4fe0a6, pts = campHeadBump(u.x, u.y, u.rot || 0, R, hh, 14), a = Math.max(ring.a, K.bumpA), w = Math.max(K.bumpLine, ring.w) / z;
    V.t.lineStyle(w, typeof campFeelMix === 'function' ? campFeelMix(col, 0xffffff, K.bumpMix) : col, Math.min(1, a + 0.1)); V.t.strokePoints(pts.map(q => ({ x: q[0], y: q[1] })), false, false);
  }
}
