// ---------- SPEED DUST: a near layer of faint motes that slides past faster than the world, and stretches into short streaks at speed (night card space-game-night-looks-12dec, 3-GAME's own idea: "starfield depth", felt at once) ----------
// The sky has three star layers that move SLOWER than the world (far away: parallax 0.2, 0.45, 0.85, src/campworldback.js). Nothing was NEARER than the ships, so flying fast over empty space looked like standing still. This adds two thin
// layers of pale motes between the camera and the ships (parallax 1.3 and 1.8: they pass quicker than the world does), each a dot at rest and a short streak along the flight when the ship he flies is fast. It says speed and depth without a
// number on the screen. The boost's own streaks (src/campfeelfx.js) are untouched and still say boost.
// DRAWING ONLY, AND NO STATE: where a mote is comes from the camera's place alone (a fixed lattice made once from a seed, wrapped), so the same place gives the same picture; nothing of the sim is read but the flown ship's velocity, nothing
// is written. They fade out as the view zooms out (a far view has no near dust) and are not drawn under the map.
// The switch: CAMP.flags.speeddust (on) AND the night build or a lane page (campLanePage, src/campenemyfly.js: the suites that pin the shipped page run with ?laneall=0 and have none); the address ?speeddust=0 turns it off, ?speeddust=1 on anywhere.
//   campSpeedDustOn()                                  the switch
//   campSpeedDustMotes()                               PURE: the lattice, made once: [{ x, y, l (layer 0 or 1), k (its own size 0.6 to 1.4) }]
//   campSpeedDustFade(z)                               PURE: 0 to 1: nothing at a zoom of `zOff` and under, full at `zOn` and over
//   campSpeedDustAt(mx, my, z, W, H, vx, vy, px)       PURE: [{ x, y, x1, y1, r, a }] on the screen (W by H, px the size of one screen unit): the motes in view for a camera whose middle is (mx, my) at zoom z, the flown ship going (vx, vy) world px/s
//   campSpeedDustCalm(C, u)                            PURE: 1, or less near a fight: the dust stands back to `calmA` of its light when a hostile he can see is within calm[0] px of the ship he flies, and is whole past calm[1]
//   campSpeedDustSync(scene)                           once a frame: draws them
// IN A FIGHT THE DUST STANDS BACK (night card space-game-night-critic-12dec): seen in the first walk of the night's three sets together, at 480 px/s the streaks were as bright as the shots and longer than them, so a pale streak could be the dust, a
// shot or the near-miss mark. Where it is from the nearest hostile alone (no state, nothing kept by frame, nothing written): flying across empty space is as it was.
const CAMPDUST = { tile: 2600, n: [56, 22], par: [1.3, 1.8], r: [0.6, 0.85], a: [0.42, 0.32], streak: 0.03, streakMax: [13, 21], speedMin: 40, zOff: 0.3, zOn: 0.55, seed: 90210, color: 0xbfd8f0, depth: -7.5, cap: 400, calm: [900, 1600], calmA: 0.35, slow: [120, 220] }; // slow: the dust is gone at 120 px/s and under and whole at 220 and over (a slow mote is a pin or a tadpole); ?dustslow=0 puts the old always-on dust back
let CAMPDUST_MOTES = null;
function campSpeedDustOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.speeddust === true && typeof campLanePage === 'function' && campLanePage();
  try { const q = typeof location === 'object' && location ? String(location.search || '') : ''; if (/[?&]speeddust=0(?:&|$)/.test(q)) on = false; else if (/[?&]speeddust=1(?:&|$)/.test(q)) on = true; } catch (e) { /* no address */ }
  return on;
}
function campSpeedDustSlowOff() { try { return typeof location === 'object' && !!location && /[?&]dustslow=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campSpeedDustSlow = sp => { const K = CAMPDUST, t = Math.max(0, Math.min(1, ((+sp || 0) - K.slow[0]) / (K.slow[1] - K.slow[0]))); return t * t * (3 - 2 * t); }; // PURE: 0 to 1 by the flown ship's speed
function campSpeedDustMotes() {
  if (CAMPDUST_MOTES) return CAMPDUST_MOTES;
  const K = CAMPDUST, out = []; let seed = K.seed; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  K.n.forEach((n, l) => { for (let i = 0; i < n; i++) out.push({ x: rnd() * K.tile, y: rnd() * K.tile, l, k: 0.6 + 0.8 * rnd() }); });
  return (CAMPDUST_MOTES = out);
}
const campSpeedDustFade = z => { const K = CAMPDUST, t = Math.max(0, Math.min(1, ((z > 0 ? z : 0) - K.zOff) / (K.zOn - K.zOff))); return t * t * (3 - 2 * t); };
function campSpeedDustAt(mx, my, z, W, H, vx, vy, px) {
  const K = CAMPDUST, out = [], f = campSpeedDustFade(z); if (!(f > 0) || !(W > 0) || !(H > 0)) return out;
  const T = K.tile, u = px > 0 ? px : 1, sp = Math.hypot(vx || 0, vy || 0), dx = sp > 0 ? vx / sp : 0, dy = sp > 0 ? vy / sp : 0, hw = W / 2 / z, hh = H / 2 / z; // hw, hh: half the view in world px
  const motes = campSpeedDustMotes();
  for (let i = 0; i < motes.length && out.length < K.cap; i++) {
    const m = motes[i], par = K.par[m.l], ox = ((m.x - mx * par) % T + T) % T, oy = ((m.y - my * par) % T + T) % T; // where the mote is in its tile, the camera's middle at the tile's corner
    const len = sp > K.speedMin ? Math.min(K.streakMax[m.l] * u, (sp - K.speedMin) * z * par * K.streak * u) : 0, r = K.r[m.l] * m.k * u, a = K.a[m.l] * f * (0.7 + 0.3 * m.k);
    for (let tx = Math.ceil((-hw - ox) / T); ox + tx * T <= hw && out.length < K.cap; tx++) for (let ty = Math.ceil((-hh - oy) / T); oy + ty * T <= hh && out.length < K.cap; ty++) {
      const x = W / 2 + (ox + tx * T) * z, y = H / 2 + (oy + ty * T) * z; out.push({ x, y, x1: x + dx * len, y1: y + dy * len, r, a }); // the streak trails behind the mote's own motion on the screen: the mote goes against the flight, so its tail points along it
    }
  }
  return out;
}
function campSpeedDustCalm(C, u) {
  const K = CAMPDUST; if (!C || !u || !Array.isArray(C.ships)) return 1;
  let best = Infinity;
  for (let i = 0; i < C.ships.length; i++) { const e = C.ships[i]; if (!e || e.team !== 'alien' || !(e.hp > 0) || e.docked) continue; const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < best && d < K.calm[1] && (typeof campSeen !== 'function' || campSeen(C, e))) best = d; }
  const t = Math.max(0, Math.min(1, (best - K.calm[0]) / (K.calm[1] - K.calm[0]))), e = t * t * (3 - 2 * t);
  return K.calmA + (1 - K.calmA) * e;
}
function campSpeedDustSync(scene) {
  const C = scene && scene.camp, K = CAMPDUST; if (!C || !scene.add || !scene.hud || !scene.cameras) return;
  if (!campSpeedDustOn() || (typeof rvbOn === 'function' && rvbOn() && typeof rvbStill === 'function' && rvbStill())) { if (scene.hud.dust) scene.hud.dust.setVisible(false); return; } // (review B6, src/rvb.js: with the batch's master on, no dust for a player who wants no motion)
  if (!scene.hud.dust) { const g = scene.add.graphics().setScrollFactor(0).setDepth(K.depth); if (g.setBlendMode && typeof Phaser === 'object') g.setBlendMode(Phaser.BlendModes.ADD); scene.hud.dust = g; } // (scroll factor 0 and under the world: the sky's camera, src/camzoom.js camzoomSort)
  const g = scene.hud.dust, main = scene.cameras.main, show = scene.mode === 'play' && !scene.mp; g.clear(); g.setVisible(show); if (!show) return;
  const cam = scene._cz && scene._cz.bg ? scene._cz.bg : main, W = cam.width || 1280, H = cam.height || 720, z = main.zoom > 0 ? main.zoom : 1, u = typeof campFeelShip === 'function' ? campFeelShip(C) : C.carrier, mid = main.midPoint || { x: 0, y: 0 }; // (the camera's own middle in the world, as src/campmoments.js reads it)
  const list = campSpeedDustAt(mid.x, mid.y, z, W, H, u ? u.vx || 0 : 0, u ? u.vy || 0 : 0, H / 720);
  const calm = campSpeedDustCalm(C, u) * (campSpeedDustSlowOff() ? 1 : campSpeedDustSlow(u ? Math.hypot(u.vx || 0, u.vy || 0) : 0)); if (!(calm > 0)) return; // slow: no dust (a pin at rest); it fades in with speed
  for (let i = 0; i < list.length; i++) { const m = list[i]; g.fillStyle(K.color, m.a * calm); if (m.x1 !== m.x || m.y1 !== m.y) { const l = Math.hypot(m.x1 - m.x, m.y1 - m.y), nx = -(m.y1 - m.y) / l * m.r, ny = (m.x1 - m.x) / l * m.r; g.fillTriangle(m.x + nx, m.y + ny, m.x - nx, m.y - ny, m.x1, m.y1); } g.fillCircle(m.x, m.y, m.r); } // a streak is a thin wedge: the mote at its head, a point at its tail
}
