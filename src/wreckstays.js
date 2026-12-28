// ---------- THE WRECKAGE STAYS (Troy, 28 Dec 2026: look mock 33 of round three) ----------
// Before: a fight left nothing: a few seconds after a kill the place was clean again.
// Now the plates an enemy fighter throws when it goes up (src/wreckplates.js: chipped pieces in the raiders' rust and ochre) do not fade. Their tumble dies down to a slow turn, and they
// stay where the fight was until he leaves (the battle ends):
//   THEY CATCH THE SUN   as a plate turns its face to the light it glints, a short warm flash;
//   SOME STILL GLOW      every sixth plate carries a small ember that breathes;
//   A BROKEN HULL BURNS  the first kill of a fight and every third after it leaves half a raider (the dead ship's own picture, cut across) that drifts, turns slowly, burns at the
//                        break and smokes;
//   THEY SWING OUT OF HIS WAY   a plate near his fighter is pushed aside and set turning again, and one caught in his engine's wash is blown back and lit by it.
// DRAW ONLY, AND NOTHING COLLIDES: no rule of the sim reads a plate or a hull, and nothing can hit or be hit by one. His fighter's place and heading are read; nothing of the sim is
// written and none of its random numbers is read. How far a plate has been pushed is kept on the plate's own record (a picture's state), moved by the battle's clock, so a pause holds it.
// THE COUNT IS CAPPED: at most WRECKPLATES.cap plates (120) and WRECKSTAYS.hulks broken hulls (3) are alive; in a long fight the oldest goes when a new one comes. Plates outside the
// view are not drawn. The plain blend only (no ADD on the world camera's layer).
// With paintwreck: as with the staged kill, an enemy fighter's wreckage is the plates (and now and then a hull) and nothing else, so one kill never shows two sets of wreckage.
// Switch: CAMP.flags.wreckstays (src/feat_wreckstays.js; under 'cinema'), ?wreckstays=0, and ?juice=0 with the rest of the feel pieces. It needs 'Wreckage' on. Off: plates fade in
// 3.4 s (if the staged kill is on) or there are none; exactly the game without this file. With reduced motion there are no plates at all.
//   wreckStaysOn(s)                      is the look on and able to draw on this scene (asked by src/wreckplates.js: a plate then does not fade)
//   wreckStaysPush(p, x, y, me, u, dt)   PURE but for the plate's own record: one plate at (x, y) pushed by his fighter for dt s (u: his hull's length over the mock's 58 px); true when it was touched
//   wreckStaysGlint(cf)                  PURE: the strength of the sun's glint for a plate turned cf (the cosine of how far it is turned over): 0 unless it nearly faces the light
//   wreckStaysWash(x, y, me, u)          PURE: how strongly his engine lights a plate at (x, y): 0 to 0.5
//   wreckStaysHulkAt(h, age, out)        PURE: a broken hull at an age in s: { x, y, rot, a }
//   wreckStaysSwing / wreckStaysPlate / wreckStaysBlast   the three asks of src/wreckplates.js: push every plate (once a frame), a plate's lights, a kill went up (a hull may be left)
const WRECKSTAYS = {
  ref: 58,                                   // the mock's own fighter is 58 px long: the distances of the swing are the mock's px, times his hull's length over this
  near: { r: 56, push: 900, kick: 20 },      // within 56 px of him a plate is pushed away (px/s2 at his hull, none at the edge) and set turning
  wash: { from: 20, to: 110, half: 20, back: 260, side: 170, kick: 6, lit: [20, 90, 26], a: 0.5, rgb: [111, 214, 255] }, // behind him, 20 to 110 px back and 20 px each side: blown back and aside; lit by his engine from 20 to 90 px back, 26 px each side
  damp: 1.1, kickMax: 4, kickTurn: 2.5, kickFade: 0.6, // the push dies away; a kick turns the plate (rad/s for each unit of it) and fades
  glint: { from: 0.965, a: 0.55, r: 1.6, rgb: [255, 214, 150] }, // it catches the sun when it nearly faces it
  ember: { every: 6, r: 0.9, a: [0.45, 0.3], hz: 3, rgb: [255, 140, 60] }, // every sixth plate carries an ember
  hulks: 3, hulkEvery: 3,                    // broken hulls alive at once; one for the first kill and every third after it
  hulk: { ref: 70, cut: 0.56, tint: 0x9c8f88, far: 26, slow: 0.8, turn: 0.12, spin: 1.2, rise: 0.5, fire: { at: 0.06, r: [12, 5], a: [0.8, 0.9], hz: [23, 7], red: [230, 84, 40], hot: [255, 196, 120] }, smoke: { rgb: [40, 37, 38], puffs: [[-16, -14, 20, 0.4], [-34, -30, 28, 0.26]], sway: [8, 3, 1.3] } }, // the hull: the share of the picture kept, its charred tint, how far it drifts and how it slows, its slow turn and the spin it starts with, s it takes to appear; the fire at the break; its two puffs of smoke (x, y, radius, strength) and their sway; sizes are the mock's px for its 70 px hull
  lights: 260                                // the most lights at once
};
const WRECKSTAYS_M = {}, WRECKSTAYS_O = {}, WRECKSTAYS_H = {};
function wreckStaysOnNow() { return (typeof hurtKitSwitch === 'function' ? hurtKitSwitch(WRECKSTAYS_M, 'wreckstays') : typeof campFeatureOn === 'function' && campFeatureOn('wreckstays')) && typeof campJuiceOn === 'function' && campJuiceOn('wreckstays'); }
function wreckStaysOn(s) { const Q = s && s.juice && s.juice.wreckstays; return !!Q && Q.on === true; }
function wreckStaysPush(p, x, y, me, u, dt) {
  const K = WRECKSTAYS, N = K.near, W = K.wash, ch = Math.cos(me.rot || 0), sh = Math.sin(me.rot || 0), dx = x - me.x, dy = y - me.y, d = Math.hypot(dx, dy) || 1, along = dx * ch + dy * sh, lat = -dx * sh + dy * ch; let hit = false;
  if (d < N.r * u) { const q = (N.r * u - d) / (N.r * u); p.vx += dx / d * q * N.push * u * dt; p.vy += dy / d * q * N.push * u * dt; p.kick = Math.min(K.kickMax, p.kick + q * N.kick * dt); hit = true; }
  if (along < -W.from * u && along > -W.to * u && Math.abs(lat) < W.half * u) { const sd = lat >= 0 ? 1 : -1; p.vx += (-ch * W.back - sh * sd * W.side) * u * dt; p.vy += (-sh * W.back + ch * sd * W.side) * u * dt; p.kick = Math.min(K.kickMax, p.kick + W.kick * dt); hit = true; }
  return hit;
}
function wreckStaysDrift(p, dt) { // the push carries the plate on and dies away; the kick turns it and fades
  const K = WRECKSTAYS, dm = Math.max(0, 1 - K.damp * dt); p.vx *= dm; p.vy *= dm; p.ox += p.vx * dt; p.oy += p.vy * dt; p.kph += p.kick * dt * K.kickTurn; p.kick *= Math.max(0, 1 - K.kickFade * dt);
}
const wreckStaysGlint = cf => { const G = WRECKSTAYS.glint; return cf > G.from ? (cf - G.from) / (1 - G.from) * G.a : 0; };
function wreckStaysWash(x, y, me, u) {
  const W = WRECKSTAYS.wash, ch = Math.cos(me.rot || 0), sh = Math.sin(me.rot || 0), dx = x - me.x, dy = y - me.y, along = dx * ch + dy * sh, lat = -dx * sh + dy * ch;
  return along < -W.lit[0] * u && along > -W.lit[1] * u && Math.abs(lat) < W.lit[2] * u ? W.a * (1 + along / (W.lit[1] * u)) : 0;
}
function wreckStaysHulkAt(h, age, out) {
  const K = WRECKSTAYS.hulk, o = out || {}, a = age > 0 ? age : 0, d = K.far * h.u * (1 - Math.exp(-K.slow * a));
  o.x = h.x + Math.cos(h.dir) * d; o.y = h.y + Math.sin(h.dir) * d; o.rot = h.rot0 + h.way * (K.spin * (1 - Math.exp(-a)) + K.turn * a); o.a = Math.min(1, a / K.rise); return o;
}
const wreckStaysMeLen = (s, me) => (typeof hurtKitLen === 'function' ? hurtKitLen(s, me) : 22);
function wreckStaysSwing(s, Q, me, now) {
  const W = s.juice.wreckstays; if (!W || !W.on) return;
  const dt = Math.max(0, Math.min(0.05, (now - Q.at) / 1000)), live = !!me && me.hp > 0 && typeof me.x === 'number' && s.mode === 'play', u = live ? wreckStaysMeLen(s, me) / WRECKSTAYS.ref : 1, o = WRECKSTAYS_O, far = WRECKSTAYS.wash.to * u + 40; W.count.pushed = 0; W.count.glints = 0; W.count.embers = 0;
  if (!(dt > 0)) return;
  for (let i = 0; i < Q.list.length; i++) {
    const p = Q.list[i]; if (p.t0 < 0) continue;
    if (live) { const q = wreckPlatesAt(p, (now - p.t0) / 1000, true, o); if (q && Math.abs(q.x - me.x) < far && Math.abs(q.y - me.y) < far && wreckStaysPush(p, q.x, q.y, me, u, dt)) W.count.pushed++; }
    if (p.vx || p.vy || p.kick) { wreckStaysDrift(p, dt); if (Math.abs(p.vx) < 0.01 && Math.abs(p.vy) < 0.01) { p.vx = 0; p.vy = 0; } if (p.kick < 0.001) p.kick = 0; }
  }
}
function wreckStaysPlate(s, p, q, me, now) {
  const W = s.juice.wreckstays; if (!W || !W.on) return;
  const K = WRECKSTAYS, F = WRECKPLATES_D.F, I = wreckPlatesInt, D = WRECKPLATES.depth.light, g = wreckStaysGlint(q.cf), E = K.ember;
  if (g > 0 && wreckPlatesPut(W.lights, F.soft, I(K.glint.rgb), q.x, q.y, p.r * K.glint.r, p.r * K.glint.r, g, 0, D)) W.count.glints++;
  if (p.no % E.every === 0 && wreckPlatesPut(W.lights, F.soft, I(E.rgb), q.x, q.y, p.r * E.r, p.r * E.r, E.a[0] + E.a[1] * Math.sin(now / 1000 * E.hz + p.ph), 0, D)) W.count.embers++;
  if (me && me.hp > 0 && s.mode === 'play') { const w = wreckStaysWash(q.x, q.y, me, wreckStaysMeLen(s, me) / K.ref); if (w > 0) wreckPlatesPut(W.lights, F.soft, I(K.wash.rgb), q.x, q.y, p.r * 1.5, p.r * 1.5, w, 0, D); }
}
function wreckStaysBlast(s, k, x, y) { // from src/wreckplates.js: a kill went up; the first of a fight and every third after it leaves a broken hull
  const W = s && s.juice && s.juice.wreckstays, K = WRECKSTAYS; if (!W || !W.on) return false;
  if (W.kills++ % K.hulkEvery !== 0 || !k.tex || !s.textures || typeof s.textures.exists !== 'function' || !s.textures.exists(k.tex)) return false;
  const h = W.hulks[W.hi]; W.hi = (W.hi + 1) % W.hulks.length;
  h.t0 = wreckPlatesClock(s); h.x = x; h.y = y; h.u = k.len / K.hulk.ref; h.len = k.len; h.dir = isFinite(k.dir) ? k.dir : wreckPlatesHash(k.seed * 3.3) * Math.PI * 2; h.way = wreckPlatesHash(k.seed * 1.7) < 0.5 ? -1 : 1;
  h.rot0 = k.rot0 + (typeof campWreckSpinAt === 'function' ? campWreckSpinAt(k.ms, k.pseed) : 0); h.tex = k.tex; h.frame = k.frame; h.sx = k.sx; h.sy = k.sy; h.orx = k.orx; h.ory = k.ory; h.fresh = true;
  W.made++; return true;
}
function wreckStaysIm(s, W, h) { // a hull's picture: the dead ship's own, cut across (made once for each slot, given the ship's picture when a hull is left)
  let im = h.im; if (!im || !im.scene) { im = s.add.image(0, 0, h.tex, h.frame === null ? undefined : h.frame); if (!im) return null; im.setDepth(WRECKPLATES.depth.plate + 0.02); h.im = im; s._wreckStaysIms.push(im); h.fresh = false; }
  else if (h.fresh) { h.fresh = false; if (typeof im.setTexture === 'function') im.setTexture(h.tex, h.frame === null ? undefined : h.frame); }
  else return im;
  if (typeof im.setOrigin === 'function') im.setOrigin(h.orx, h.ory);
  if (typeof im.setCrop === 'function') { const fw = im.frame && im.frame.width > 0 ? im.frame.width : im.width, fh = im.frame && im.frame.height > 0 ? im.frame.height : im.height; if (fw > 0 && fh > 0) im.setCrop(0, 0, fw * WRECKSTAYS.hulk.cut, fh); }
  if (typeof im.setTint === 'function') im.setTint(WRECKSTAYS.hulk.tint);
  im.scaleX = h.sx; im.scaleY = h.sy; return im;
}
if (typeof campJuicePart === 'function' && typeof wreckPlatesPool === 'function') campJuicePart({
  id: 'wreckstays', flag: 'wreckstays',
  reset(s) {
    const K = WRECKSTAYS, hulks = [];
    (s._wreckStaysIms || []).forEach(im => { try { if (im && im.active !== false && im.scene && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } }); s._wreckStaysIms = [];
    for (let i = 0; i < K.hulks; i++) hulks.push({ t0: -1e9, x: 0, y: 0, u: 1, len: 22, dir: 0, way: 1, rot0: 0, tex: '', frame: null, sx: 1, sy: 1, orx: 0.5, ory: 0.5, im: null, fresh: false });
    const W = s.juice.wreckstays = { on: false, hulks, hi: 0, kills: 0, made: 0, lights: wreckPlatesPool(s, 'stays-lights', K.lights), smoke: wreckPlatesPool(s, 'stays-smoke', K.hulks * 2), count: { glints: 0, embers: 0, pushed: 0, hulks: 0 } };
    W.on = W.lights.live && wreckStaysOnNow();
  },
  frame(s, dt, me) {
    const W = s.juice.wreckstays, PL = s.juice.plates, K = WRECKSTAYS, H = K.hulk; if (!W) return;
    const on = W.lights.live && wreckStaysOnNow() && !!PL && PL.on === true, N = W.count;
    if (!on) { W.on = on; for (let i = 0; i < W.hulks.length; i++) { const h = W.hulks[i]; h.t0 = -1e9; if (h.im && h.im.visible) h.im.setVisible(false); } wreckPlatesHide(W.lights); wreckPlatesHide(W.smoke); N.glints = 0; N.embers = 0; N.hulks = 0; return; }
    W.on = true; N.hulks = 0;
    const now = wreckPlatesClock(s), t = now / 1000, F = WRECKPLATES_D.F, I = wreckPlatesInt, D = WRECKPLATES.depth, o = WRECKSTAYS_H, cam = s.cameras && s.cameras.main, V = cam && cam.worldView;
    for (let i = 0; i < W.hulks.length; i++) {
      const h = W.hulks[i]; if (h.t0 < 0) continue;
      const q = wreckStaysHulkAt(h, (now - h.t0) / 1000, o), im = wreckStaysIm(s, W, h), m = h.len + 60 * h.u; if (!im) continue;
      N.hulks++;
      if (now < h.t0 || s.mp || (V && V.width > 0 && (q.x < V.x - m || q.x > V.x + V.width + m || q.y < V.y - m || q.y > V.y + V.height + m))) { if (im.visible) im.setVisible(false); continue; }
      im.x = q.x; im.y = q.y; im.rotation = q.rot; im.alpha = q.a; if (!im.visible) im.setVisible(true);
      const S = H.smoke, fl = 0.7 + 0.3 * Math.sin(t * H.fire.hz[0]) * Math.sin(t * H.fire.hz[1]), fx = q.x + Math.cos(q.rot) * h.len * H.fire.at, fy = q.y + Math.sin(q.rot) * h.len * H.fire.at;
      wreckPlatesPut(W.smoke, F.smoke, I(S.rgb), q.x + (S.puffs[0][0] - S.sway[0] * Math.sin(t)) * h.u, q.y + S.puffs[0][1] * h.u, (S.puffs[0][2] + S.sway[1] * Math.sin(t * S.sway[2])) * h.u, (S.puffs[0][2] + S.sway[1] * Math.sin(t * S.sway[2])) * h.u, S.puffs[0][3] * q.a, 0, D.smoke);
      wreckPlatesPut(W.smoke, F.smoke, I(S.rgb), q.x + S.puffs[1][0] * h.u, q.y + S.puffs[1][1] * h.u, S.puffs[1][2] * h.u, S.puffs[1][2] * h.u, S.puffs[1][3] * q.a, 0, D.smoke);
      wreckPlatesPut(W.lights, F.soft, I(H.fire.red), fx, fy, H.fire.r[0] * h.u * fl, H.fire.r[0] * h.u * fl, H.fire.a[0] * q.a, 0, D.light); wreckPlatesPut(W.lights, F.soft, I(H.fire.hot), fx, fy, H.fire.r[1] * h.u * fl, H.fire.r[1] * h.u * fl, H.fire.a[1] * q.a, 0, D.light);
    }
    wreckPlatesEnd(W.lights); wreckPlatesEnd(W.smoke); /* (the plates' lights were put by src/wreckplates.js's frame, just before this one) */
  },
  idle(s) { const W = s.juice && s.juice.wreckstays; if (!W) return; W.on = false; for (let i = 0; i < W.hulks.length; i++) { const h = W.hulks[i]; h.t0 = -1e9; if (h.im && h.im.visible) h.im.setVisible(false); } wreckPlatesHide(W.lights); wreckPlatesHide(W.smoke); }
});
