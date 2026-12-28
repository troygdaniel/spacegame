// ---------- PAINTED SHIPS, HOW THEY FLY: a ship banks into its turns, its nose leads a little, its engines flare with thrust (Troy, 27 Dec 2026: "... make them look amazing. including how they fly") ----------
// THE PICTURE ONLY, from take A of the sampler (its pose()): nothing of the sim is written, no random number is read, the clock is the battle's (C.t: a pause holds every pose still).
// Switch: campFeatureOn('paintfly') (src/feat_paintfly.js; ?paintfly=0), under the master 'paintships'. Off: a painted ship is drawn level, nose on its heading, with no light of this file's.
//   THE BANK    the roll follows the turn rate, eased (the sampler: 0.4 rad for each rad/s, never past 0.86, 6 a second). A fighter's painter draws the roll itself (the hull is narrower across the roll
//               axis, the raised layers shift, the canopy's glint moves); the framework never squashes a picture. A big ship banks a third as far. A fighter that flies an ace manoeuvre
//               (src/aceflightlook.js) takes that file's own attitude, so the hull agrees with its wing-tip ribbons.
//   THE NOSE    leads the turn a little in the PICTURE only (0.1 rad for each rad/s, never past 0.3, 10 a second): the sprite is turned, the ship's heading is not, so shots leave along the true heading.
//               THE SHIP HE FLIES GETS NONE (PAINTFLY.lead.flown = 0): he aims with the nose he sees, and a picture that points 17 degrees off where his shots go would feel wrong.
//   THE ENGINES the nozzles' heat (a small light on each, in the engine's colour) grows and brightens with thrust and dims on the brake. The cinematic look's flame and ribbon (src/cineships.js) are
//               left as they are: this adds only the heat at the nozzles, it draws no second flame.
//   THE BOOST   a faint afterimage of the hull, three steps back along its path, while a small ship is on a hard boost.
//   Reduced motion (prefers-reduced-motion): no afterimage, no nose lead, half the bank.
//   paintFlyOn()                         the switch                      paintFlyNew()   a ship's state
//   paintFlyStep(s, v, dt)               PURE: one step of a ship's pose. v { rot, turnMax, vf (its speed along its nose), vmax, push (his hand: 0 to 1, or null: from the speed), brake, boost (true, false or null:
//                                        from the speed), flown, big, still, aceRoll (rad, or null), aceLen }; dt seconds. Writes s only: s.rollOut, s.off, s.kx, s.thr, s.bst are what is drawn
//   paintFlyPose(scene, u, st, P, len)   the framework's call, once a painted ship a frame: { roll, off, kx, thr, bst } (the same object every time), or null when the switch is off
//   paintFlyFx(scene, u, sp, st, P, pose, len, rot)   the nozzles' heat and the afterimage, placed on the sprite          paintFlyDrop(st)   a ship that is gone: its lights go
const PAINTFLY = {
  memoMs: 200,
  roll: { k: 0.4, max: 0.86, ease: 6, ref: 3, smooth: 12, big: 0.35, still: 0.5 }, // ref: the sampler's fighters turned 3 rad/s at their hardest; a ship's own best turn is read as that, so every class banks as far at its own hardest turn
  lead: { k: 0.1, max: 0.3, ease: 10, big: 0.35, flown: 0 },                      // flown: the share of the nose lead the ship he flies gets (none: see above)
  thr: { idle: 0.3, accK: 0.67, spdAt: 0.53, spdK: 0.84, lo: 0.08, hi: 1.35, ease: 8, accEase: 10, hand: 0.55, boost: 0.35, brake: 0.08 }, // the sampler's 0.3 + acc/190 + (spd - 150)/240 at its 285 px/s, as shares of the ship's own top speed
  boost: { over: 1.02, ease: 6, from: 0.25, a: [0.13, 0.08, 0.04], back: [3, 6, 9], every: 33, n: 12, jump: 200 },                       // the afterimage: three ghosts 3, 6 and 9 points back (a point every 33 ms), the sampler's strengths
  noz: { r: 0.15, a0: 0.16, a1: 0.62, grow: 0.55, depth: 0.02 },                  // the heat at a nozzle: its size in the painter's units, its strength at no thrust and what full thrust adds, how much it grows
  ace: { ease: 8, short: 0.45 },
  memo: { at: -1e9, on: false }
};
const PAINTFLY_POSE = { roll: 0, off: 0, kx: 1, thr: 0, bst: 0 }, PAINTFLY_V = { rot: 0, turnMax: 0, vf: 0, vmax: 0, push: null, brake: false, boost: null, flown: false, big: false, still: false, aceRoll: null, aceLen: 1 };
function paintFlyOn(fresh) {
  const M = PAINTFLY.memo, now = typeof performance !== 'undefined' && performance && typeof performance.now === 'function' ? performance.now() : Date.now();
  if (fresh || now - M.at > PAINTFLY.memoMs || now < M.at) { M.at = now; M.on = typeof campFeatureOn === 'function' && campFeatureOn('paintfly'); }
  return M.on;
}
const paintFlyNew = () => ({ t: -1, rot: null, w: 0, roll: 0, off: 0, thr: PAINTFLY.thr.idle, bst: 0, vf: 0, acc: 0, aceK: 0, rollOut: 0, kx: 1, hist: null, hn: 0, hh: 0, hAt: -1e9, noz: null, ghosts: null });
const paintFlyClamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const paintFlyWrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
function paintFlyStep(s, v, dt) {
  if (!(dt > 0)) return s; if (dt > 0.1) dt = 0.1;
  const R = PAINTFLY.roll, Ld = PAINTFLY.lead, T = PAINTFLY.thr, B = PAINTFLY.boost, first = s.rot === null, e = k => Math.min(1, dt * k);
  const rate = first ? 0 : paintFlyWrap(v.rot - s.rot) / dt; s.rot = v.rot;
  s.w += (rate - s.w) * e(R.smooth);
  const wn = s.w * R.ref / Math.max(0.5, +v.turnMax || 2.2);
  s.roll += (paintFlyClamp(R.k * wn, -R.max, R.max) * (v.big ? R.big : 1) * (v.still ? R.still : 1) - s.roll) * e(R.ease);
  s.off += ((v.still ? 0 : paintFlyClamp(Ld.k * wn, -Ld.max, Ld.max) * (v.big ? Ld.big : 1) * (v.flown ? Ld.flown : 1)) - s.off) * e(Ld.ease);
  const vm = Math.max(1, +v.vmax || 1), vf = +v.vf || 0, acc = first ? 0 : (vf - s.vf) / dt; s.vf = vf; s.acc += (acc - s.acc) * e(T.accEase);
  const hand = v.push !== null && v.push !== undefined, th = v.brake ? T.brake : hand ? (v.push > 0 ? T.hand + (1 - T.hand) * Math.min(1, +v.push) + (v.boost ? T.boost : 0) : T.lo) : paintFlyClamp(T.idle + s.acc / (T.accK * vm) + (vf - T.spdAt * vm) / (T.spdK * vm), T.lo, T.hi);
  s.thr += (th - s.thr) * e(T.ease);
  const bo = v.still || v.big ? false : v.boost !== null && v.boost !== undefined ? !!v.boost : vf > vm * B.over && s.acc > -0.1 * vm;
  s.bst += ((bo ? 1 : 0) - s.bst) * e(B.ease);
  // an ace manoeuvre's own attitude, taken in and let go over a moment
  const ace = v.aceRoll !== null && v.aceRoll !== undefined; s.aceK += ((ace ? 1 : 0) - s.aceK) * e(PAINTFLY.ace.ease); if (s.aceK < 0.002) s.aceK = 0;
  const ar = ace ? (typeof paintShipsFold === 'function' ? paintShipsFold(v.aceRoll) : v.aceRoll) : s.roll, al = ace ? Math.max(PAINTFLY.ace.short, Math.min(1, +v.aceLen || 1)) : 1;
  s.rollOut = s.roll + (ar - s.roll) * s.aceK; s.kx = 1 + (al - 1) * s.aceK;
  if (ace) s.off *= 1 - e(Ld.ease);
  return s;
}
function paintFlyPose(scene, u, st, P, len) {
  if (!paintFlyOn()) { if (st.fly) { paintFlyDrop(st); st.fly = null; } return null; }
  const C = scene.camp, s = st.fly || (st.fly = paintFlyNew()), t = +C.t || 0, v = PAINTFLY_V, c = Math.cos(u.rot || 0), sn = Math.sin(u.rot || 0);
  if (s.t >= 0 && t > s.t) {
    const fly = C.cockpit && C.cockpit.id === u.id ? C.cockpit.input : null, ace = typeof campAceLookStep === 'function' ? campAceLookStep(scene, u) : null, flies = !!(ace && ace.on && ace.flies);
    v.rot = u.rot || 0; v.turnMax = u.turn; v.vf = (u.vx || 0) * c + (u.vy || 0) * sn; v.vmax = u.vmax; v.flown = !!fly; v.big = typeof campSmall === 'function' ? !campSmall(u.kind) : len > 40; v.still = typeof campJuiceStill === 'function' && campJuiceStill();
    v.push = fly ? (typeof look3dPush === 'function' ? look3dPush(C, fly) : fly.thrust > 0 ? 1 : 0) : null; v.brake = !!(fly && fly.brake); v.boost = fly ? !!fly.boost : null;
    v.aceRoll = flies ? ace.roll : null; v.aceLen = flies ? ace.len : 1;
    paintFlyStep(s, v, (t - s.t) / 1000);
  } else if (s.t < 0) { s.rot = u.rot || 0; s.vf = (u.vx || 0) * c + (u.vy || 0) * sn; }
  if (t < s.t) { s.rot = u.rot || 0; s.hn = 0; }   // (the clock went back: a restart)
  s.t = t;
  const o = PAINTFLY_POSE; o.roll = s.rollOut; o.off = s.off; o.kx = s.kx; o.thr = s.thr; o.bst = s.bst; return o;
}
function paintFlyGlowKey(scene, col) { // a round soft light, made once a colour (the cinematic look's own when it is there, so the nozzles and its bloom are one light)
  if (typeof cineShipsGlowTex === 'function') return cineShipsGlowTex(scene, col, false);
  const key = 'pfly-glow-' + ('00000' + (col >>> 0).toString(16)).slice(-6); if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, 64, 64); if (!ct || !ct.context) return '';
  const c = ct.context, g = c.createRadialGradient(32, 32, 0, 32, 32, 32), rgb = ((col >> 16) & 255) + ',' + ((col >> 8) & 255) + ',' + (col & 255);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(' + rgb + ',0.55)'); g.addColorStop(0.6, 'rgba(' + rgb + ',0.14)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); if (typeof ct.refresh === 'function') ct.refresh();
  return key;
}
function paintFlyColor(scene, u, P) { // the engine's colour: the painter's own for the pilot (a number, or '#rrggbb'), else the one the cinematic look's flame has
  let c = P && typeof P.glow === 'function' ? P.glow(typeof paintShipsPilot === 'function' ? paintShipsPilot(scene.camp, u) : null, u) : null;
  if (typeof c === 'string') c = parseInt(c.replace('#', ''), 16);
  if (typeof c === 'number' && isFinite(c)) return c;
  if (typeof cineShipsEngine === 'function') return cineShipsEngine(scene, scene._cine || PAINTFLY_NOK, u);
  return u.team === 'earth' ? 0x6fd6ff : u.team === 'alien' ? 0xff6fa8 : 0x9fb3c8;
}
const PAINTFLY_NOK = { prot: null };
function paintFlyHide(s) { if (s.noz) for (let i = 0; i < s.noz.length; i++) if (s.noz[i]) s.noz[i].setVisible(false); if (s.ghosts) for (let i = 0; i < s.ghosts.length; i++) if (s.ghosts[i]) s.ghosts[i].setVisible(false); }
function paintFlyDrop(st) { const s = st && st.fly; if (!s) return; [s.noz, s.ghosts].forEach(a => { if (a) a.forEach(im => { if (im && typeof im.destroy === 'function') im.destroy(); }); }); s.noz = null; s.ghosts = null; }
function paintFlyFx(scene, u, sp, st, P, pose, len, rot) {
  const s = st.fly; if (!s || !scene.add || typeof scene.add.image !== 'function' || !scene.textures || typeof scene.textures.exists !== 'function') return;
  if (sp.visible === false || scene.mp || !(sp.alpha > 0.05)) { paintFlyHide(s); return; }
  const N = PAINTFLY.noz, B = PAINTFLY.boost, unit = len / P.len, c = Math.cos(rot), sn = Math.sin(rot), sr = Math.sin(pose.roll), cr = Math.max(0.4, Math.abs(Math.cos(pose.roll))), depth = sp.depth || 3;
  let col = -1;
  // the heat at the nozzles
  const E = P.eng;
  if (E && E.length) {
    col = paintFlyColor(scene, u, P); const key = paintFlyGlowKey(scene, col), thr = pose.thr, a = Math.min(1, N.a0 + N.a1 * Math.min(1.2, thr)) * sp.alpha, r = unit * N.r * (1 + N.grow * (thr - PAINTFLY.thr.idle)) * 2;
    if (key) { if (!s.noz) s.noz = [];
      for (let i = 0; i < E.length; i++) { let im = s.noz[i]; if (!im || !im.scene) { im = s.noz[i] = scene.add.image(0, 0, key); im.setBlendMode('ADD'); im._k = key; } if (im._k !== key) { im.setTexture(key); im._k = key; }
        const ex = E[i][0] * unit * pose.kx, ey = (E[i][1] * cr + 0.05 * sr) * unit; im.setPosition(sp.x + ex * c - ey * sn, sp.y + ex * sn + ey * c).setDisplaySize(r, r * cr).setRotation(rot).setAlpha(a).setDepth(depth + N.depth).setVisible(true); }
      for (let i = E.length; i < s.noz.length; i++) if (s.noz[i]) s.noz[i].setVisible(false); }
  } else if (s.noz) for (let i = 0; i < s.noz.length; i++) if (s.noz[i]) s.noz[i].setVisible(false);
  // the afterimage on a hard boost: where she was, three steps back
  const t = s.t; if (!s.hist) s.hist = new Float32Array(B.n * 3);
  if (s.hn && Math.abs(sp.x - s.hist[((s.hh + B.n - 1) % B.n) * 3]) + Math.abs(sp.y - s.hist[((s.hh + B.n - 1) % B.n) * 3 + 1]) > B.jump) s.hn = 0; // put somewhere, not flown there
  if (t - s.hAt >= B.every || t < s.hAt) { const o = s.hh * 3; s.hist[o] = sp.x; s.hist[o + 1] = sp.y; s.hist[o + 2] = rot; s.hh = (s.hh + 1) % B.n; if (s.hn < B.n) s.hn++; s.hAt = t; }
  const show = pose.bst > B.from && typeof sp.setTintFill === 'function' && !!sp.texture;
  if (show) { if (col < 0) col = paintFlyColor(scene, u, P); if (!s.ghosts) s.ghosts = [];
    for (let i = 0; i < B.back.length; i++) { let im = s.ghosts[i]; if (B.back[i] > s.hn) { if (im) im.setVisible(false); continue; }
      if (!im || !im.scene) im = s.ghosts[i] = scene.add.image(0, 0, sp.texture.key); if (im.texture.key !== sp.texture.key) im.setTexture(sp.texture.key);
      const o = ((s.hh - B.back[i] + B.n * 2) % B.n) * 3; im.setTintFill(col); im.setPosition(s.hist[o], s.hist[o + 1]).setRotation(s.hist[o + 2]).setScale(sp.scaleX, sp.scaleY).setAlpha(B.a[i] * pose.bst * sp.alpha).setDepth(depth - 0.2).setVisible(true); }
  } else if (s.ghosts) for (let i = 0; i < s.ghosts.length; i++) if (s.ghosts[i]) s.ghosts[i].setVisible(false);
}
