// ---------- BRAKE FLAMES AND REVERSE JETS on the fighter he flies (night card space-game-night-looks-12dec, from the parked card space-game-brake-flames: "Brake flames and reverse jets (not built with the heavier brake)") ----------
// The back arrow already stops the drift (src/campstrafe.js) and leaves two soft grey puffs (src/campfeelfx.js). This adds what a brake should look like: TWO BRIGHT FLAMES on the side the drift is going to, blowing along the drift
// (src/thrusters.js: "Braking fires two jets FORWARD, against the way the ship is going"), long at speed and short as he comes to a stop, with a white core and a little flicker. Backing up (fluid flight's reverse) lights the same two at the nose,
// blowing forward. The fighter only: the cruiser shows no forward braking jets (Troy, 3 Dec 2026: "the cruisers slowing down shouldnt have forward thrusters").
// DRAWING ONLY: the sim is read (position, heading, velocity, the stick) and never written; the flicker is the clock's sine, no random number, nothing kept by frame but the eased strength.
// The switch: CAMP.flags.brakeflames (on), and the address ?brakeflames=0. Off: nothing is drawn and no number is made.
//   campBrakeFlamesOn()                         the switch
//   campBrakeFlamesWant(u, inp, C)              PURE: null (always null where the flip and burn is on, src/campflipburn.js: no forward jet is drawn), or { dx, dy, k }: the unit direction the jets blow and their strength 0 to 1
//   campBrakeFlamesEase(k, want, dt)            PURE: the strength eased (up in `rise` ms, down in `fall`)
//   campBrakeFlamesShapes(u, L, d, k, t)        PURE: [{ pts: [x0, y0, x1, y1, x2, y2], a, color }]: for each of the two jets an outer flame and a core
//   campBrakeFlamesSync(scene)                  once a frame: draws them
const CAMPBRAKE = { min: 45, full: 450, least: 0.35, rise: 90, fall: 180, back: 0.6, backMin: 4, nose: 0.3, beam: 0.16, side: 0.12, len: 0.6, wid: 0.1, core: 0.55, coreW: 0.5, a: 0.6, coreA: 0.9, color: 0x6fd6ff, hot: 0xffffff, minPx: 6, depth: 5.25 };
function campBrakeFlamesOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.brakeflames === true;
  try { if (on && typeof location === 'object' && location && /[?&]brakeflames=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function campBrakeFlamesWant(u, inp, C) { // (C: the battle, for the flip and burn's switch; without it the rule is the one of before)
  const K = CAMPBRAKE; if (!u || !inp || !inp.brake || +inp.thrust > 0) return null;
  if (C && typeof campFlipBurnOn === 'function' && campFlipBurnOn(C)) return null; // FLIP AND BURN (src/campflipburn.js; Troy: no forward braking jets, ever): the main engine stops him, nothing blows forward // (Up held with Down is the engine against the brake: no flame)
  const vx = u.vx || 0, vy = u.vy || 0, sp = Math.hypot(vx, vy), c = Math.cos(u.rot || 0), s = Math.sin(u.rot || 0), along = vx * c + vy * s;
  if (inp.reverse && typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.fluid && along < -K.backMin && sp < K.min * 2) return { dx: c, dy: s, k: K.back }; // backing up: the reverse jets at the nose blow forward
  if (!(sp > K.min)) return null;
  return { dx: vx / sp, dy: vy / sp, k: K.least + (1 - K.least) * Math.min(1, (sp - K.min) / (K.full - K.min)) };
}
const campBrakeFlamesEase = (k, want, dt) => { const K = CAMPBRAKE; if (!(dt > 0)) return k; return want > k ? Math.min(want, k + dt / K.rise) : Math.max(want, k - dt / K.fall); };
function campBrakeFlamesShapes(u, L, d, k, t) {
  const K = CAMPBRAKE; if (!u || !d || !(k > 0.02) || !(L > 0)) return [];
  const px = -d.dy, py = d.dx, out = [], c = Math.cos(u.rot || 0), sn = Math.sin(u.rot || 0), reach = L * (K.nose * Math.abs(d.dx * c + d.dy * sn) + K.beam * Math.abs(d.dy * c - d.dx * sn)); // the roots sit on the hull: `nose` of its length out along the nose, `beam` out to a side (the hull is long and narrow)
  [-1, 1].forEach(sd => {
    const fl = 0.86 + 0.14 * Math.sin((t || 0) / 31 + sd * 1.7), len = L * K.len * k * fl, w = L * K.wid * (0.7 + 0.3 * k);
    const bx = u.x + d.dx * reach + px * sd * L * K.side, by = u.y + d.dy * reach + py * sd * L * K.side;
    const cone = (ln, wd, a, color) => out.push({ pts: [bx + d.dx * ln, by + d.dy * ln, bx + px * wd / 2, by + py * wd / 2, bx - px * wd / 2, by - py * wd / 2], a, color });
    cone(len, w, K.a * (0.5 + 0.5 * k), K.color); cone(len * K.core, w * K.coreW, K.coreA * (0.5 + 0.5 * k), K.hot);
  });
  return out;
}
function campBrakeFlamesSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, K = CAMPBRAKE; if (!C || !cam || !scene.add || !scene.hud) return;
  if (!campBrakeFlamesOn()) { if (scene.hud.brakefl) { scene.hud.brakefl.g.clear(); scene.hud.brakefl.k = 0; } return; }
  if (!scene.hud.brakefl) { const g = scene.add.graphics().setDepth(K.depth); if (g.setBlendMode && typeof Phaser === 'object') g.setBlendMode(Phaser.BlendModes.ADD); scene.hud.brakefl = { g, k: 0, d: null }; }
  const V = scene.hud.brakefl, g = V.g; g.clear();
  const u = typeof campFeelShip === 'function' ? campFeelShip(C) : null;
  if (scene.mode !== 'play' || scene.mp || !u || u === C.carrier || u.kind === 'carrier' || !(u.hp > 0) || u.docked || u.gone) { V.k = 0; return; }
  const inp = typeof campFeelInput === 'function' ? campFeelInput(C) : {}, want = campBrakeFlamesWant(u, inp, C), dt = scene.game && scene.game.loop ? Math.min(250, scene.game.loop.delta) : 16.7;
  if (want) V.d = want; V.k = campBrakeFlamesEase(V.k, want ? want.k : 0, dt); if (!(V.k > 0.02) || !V.d) return;
  const z = cam.zoom > 0 ? cam.zoom : 1, hull = typeof campZoomHull === 'function' && u.kind ? campZoomHull(u.kind, 0) : 0, L0 = hull > 0 ? hull * (typeof campZoomShipScale === 'function' ? campZoomShipScale(z, hull) : 1) : 2 * (u.r || 14);
  const L = Math.max(L0, K.minPx * 4 / z), t = (scene.time && scene.time.now) || 0;
  campBrakeFlamesShapes(u, L, V.d, V.k, t).forEach(o => { g.fillStyle(o.color, o.a); g.fillTriangle(o.pts[0], o.pts[1], o.pts[2], o.pts[3], o.pts[4], o.pts[5]); });
}
