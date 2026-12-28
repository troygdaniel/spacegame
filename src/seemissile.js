// ---------- MISSILES YOU CAN FOLLOW (Troy, 28 Dec 2026: look mock 28, "Implement 28, but with no shake to the missiles") ----------
// Before: a missile was a white dart with a straight tail and a thin line of smoke, a torpedo a grey picture with puffs that popped, and a lock was four corner brackets that were simply there.
// Now, for a MISSILE (C.rockets: the cruiser's, and the fighter's where Z is the missile) and a torpedo boat's TORPEDO (C.torpedoes):
//   THE LOCK    a diamond closes on the target in three steps you can see, a pip under it for each, then turns pale, thick and blinks for a moment: locked. It stays while something homes on that
//               ship and opens out and fades when that is over. A torpedo boat's lock closes on the ship it arms at for as long as its windup lasts (so the third pip is the launch); your own
//               closes in `lock.own` ms from the launch (the sim launches at once: the look does not hold a missile back). The Z volley's locks (hold Z) close the same way, one diamond a lock.
//   THE MISSILE a small painted thing (dark fins, a pale body, a red band, a grey nose) that DROPS from the ship's side unlit, LIGHTS a tenth of a second later (a flash, a warm light on the
//               ship that fired it, a puff where it left) and burns an amber flame.
//   THE SMOKE   puffs laid in the world along the way it came: each swells, drifts its own way and thins over 2.6 s, warm and lit at first, then grey. The trail CURLS; the missile does not.
// NO SHAKE (Troy's own condition): the missile flies straight on the sim's own place (the mock's side-to-side wobble is left out of the body: only the smoke is laid with it), and this
// file never shakes, kicks or moves the camera, for a launch, a flight or a hit. (The torpedo blast's own old shake near the cruiser, src/camptorpedoscene.js, is not this look's and is untouched.)
// The mock is the measure: every size below is the mock's own, in the mock's pixels, scaled by a fighter's length over the mock's (58 px).
// One of the feel pieces (src/campjuice.js: reset, every sim event, once a frame). It draws with src/hurtkit.js and src/fxkit3.js: plain Images of one atlas, all in the PLAIN blend.
// THE PICTURE ONLY: the missiles' and torpedoes' places, headings and targets, the boats' windup, the Z volley's lock list and the events 'torpedo' are read; nothing is written (which
// record is whose is kept HERE, in a Map by the missile itself), no random number of the sim or the page is read (a puff's drift comes from its own count).
// With reduced motion: the missile, its flame and the lock stand (no blink); no smoke is laid, nothing drifts.
// Switch: CAMP.flags.seemissile (src/feat_seemissile.js; under 'cinema'), ?seemissile=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
// THE HOOKS in other files (each one line; each asks seeMissileOwns, which is false with the switch off):
//   src/campaignscene.js      syncRockets: the dart (or the rectangle), its flame and its puffs are left out
//   src/camptorpedoscene.js   the torpedo's grey picture, its flame and its puffs are left out (its warning ring and its dashed line to the target stay: they are how it is found)
//   src/campmtraildraw.js     a missile's thin line of smoke is left out (a homing pulse keeps its own)
//   src/cinefxdraw.js         the hot point at a missile's motor is left out
//   src/camplockon.js         the Z volley's corner brackets are left out (the diamond is drawn here)
//   seeMissileOwns(s)                    is the picture of the missiles, the torpedoes and the locks this piece's now
//   seeMissileDrop(age, out)             PURE: a missile at an age in s: { side (px to the side of its path, the drop), lit, flash (0..1, the lighting), hull (0..1, the light on the ship that fired) }
//   seeMissileCurl(age)                  PURE: how far to the side of the path a puff is laid at that age of the missile (px): the trail's curl
//   seeMissilePuff(seed, age, still, out)   PURE: a puff at an age in s: { dx, dy (from where it was laid), r, a, warm (its first half second), glow (0..1, lit by the motor) }, or null when it is gone
//   seeMissileLock(q, since, still, out) PURE: the lock at the share q of its closing (1 and over: locked `since` s ago): { step (pips lit, 0..3), locked, R, arm, w, a }
//   seeMissileRelease(age, out)          PURE: the lock opening out, at an age in s: { R, arm, w, a }, or null when it is over
const SEEMISSILE = {
  ref: 58, refTarget: 52,                    // the mock's fighter is 58 px long, and the raider the lock closes on 52
  cap: { ims: 300, puffs: 150, locks: 12, flown: 24 }, // Images of the pool at most; puffs remembered (the oldest is laid over); locks and missiles drawn at once
  body: { half: 12, torp: 1.5, depth: 5.05 }, // the painted missile: half the mock's cell (24 px: the missile is 21 long); a torpedo is this many times a missile; over the ships
  paint: { fin: '#23262c', body: '#e9ecee', band: '#d6453c', nose: '#8f979c', line: 'rgba(3,6,14,0.8)' },
  drop: { ms: 100, side: 13, back: 300 },    // it is unlit for this long; it starts this far to the side of its path and is on it after `back` ms
  flame: { back: 16, rx: 17, ry: 5, a: 0.95, color: [255, 190, 110], core: { back: 10, r: 6 }, coreColor: [255, 250, 230] }, // the amber flame behind it and its white middle
  flash: { ms: 180, r: 30, color: [255, 240, 200] }, // the moment it lights
  hull: { ms: 250, r: 40, a: 0.55, color: [255, 214, 150] }, // the warm light on the ship that fired it
  launch: { ms: 500, r: [5, 16], a: 0.4, fall: 14, color: [220, 226, 230] }, // the puff where it left
  puff: { every: 28, ms: 2600, back: 9, r: [5, 13], grow: 1.3, a: 0.62, pow: 1.1, drift: [16, 22], rise: 5, warmFor: 0.5, warm: [238, 236, 226], cool: [220, 226, 230], glowFor: 0.3, glow: 0.55, glowR: 1.3, share: 3, depth: 2.95 }, // the smoke: a puff every 28 ms (fewer each when more than `share` missiles fly), under the ships
  curl: { amp: 6, rate: 14.3, ease: 1.4 },   // the smoke's curl: this far to each side, this many rad a second, fading over the missile's first seconds (the mock's 20 rad over its 1.4 s flight)
  lock: {
    own: 450, grace: 250, most: 1.6,                    // ms: your own lock closes in this time; a lock with nothing homing on its ship for `grace` ms is over; most: the corners, line and pips are never more than this many times the mock's on the screen
    R: [66, 50, 38], step: 12, locked: 30,   // the diamond's radius at each step (it falls `step` px into each), and locked
    arm: [0.36, 0.5], w: [2, 2.6],           // the arms of each corner as a share of the radius, and the line's width: closing, locked
    blink: { ms: 300, hz: 16, low: 0.35 },   // locked: it blinks for this long
    pip: { r: 3.4, gap: 12, under: 15, w: 1.3, a: 0.6 }, // the three pips under it
    color: [255, 111, 168], pale: [255, 236, 240], a: 0.95, // the hostile pink; pale when locked
    out: { ms: 350, grow: 70, arm: 10, w: 2.4 }, // it opens out and fades when it is over
    depth: 9
  }
};
const SEEMISSILE_M = {}, SEEMISSILE_O = {}, SEEMISSILE_L = {}, SEEMISSILE_D = {};
function seeMissileDrop(age, out) {
  const K = SEEMISSILE, o = out || {}, t = (+age || 0) * 1000; o.side = 0; o.lit = false; o.flash = 0; o.hull = 0;
  if (!(t >= 0)) return o;
  o.side = K.drop.side * (1 - fxKit3Ease(t / K.drop.back)); o.lit = t >= K.drop.ms;
  if (o.lit) { const q = t - K.drop.ms; o.flash = q < K.flash.ms ? 1 - q / K.flash.ms : 0; o.hull = q < K.hull.ms ? 1 - q / K.hull.ms : 0; }
  return o;
}
const seeMissileCurl = age => { const K = SEEMISSILE.curl; return age >= 0 ? K.amp * Math.sin(age * K.rate) * Math.max(0.3, 1 - age / K.ease) : 0; };
function seeMissilePuff(seed, age, still, out) {
  const K = SEEMISSILE.puff, H = hurtKitHash, life = K.ms / 1000; if (!(age >= 0) || age >= life) return null;
  const o = out || {}, f = 1 - age / life, d = still ? 0 : age;
  o.dx = (H(seed * 1.3) - 0.5) * K.drift[0] * d; o.dy = (H(seed * 2.1) - 0.5) * K.drift[1] * d - K.rise * d;
  o.r = K.r[0] + K.r[1] * fxKit3Ease(age / K.grow) * (0.7 + 0.6 * H(seed)); o.a = K.a * Math.pow(f, K.pow); o.warm = age < K.warmFor; o.glow = age < K.glowFor ? K.glow * (1 - age / K.glowFor) : 0;
  return o;
}
function seeMissileLock(q, since, still, out) {
  const K = SEEMISSILE.lock, o = out || {}, locked = q >= 1, qq = fxKit3Clamp(+q || 0, 0, 1), step = Math.min(3, Math.floor(qq * 3) + (locked ? 1 : 0)), sub = (qq * 3) % 1;
  o.step = step; o.locked = locked; o.R = locked ? K.locked : K.R[Math.min(2, step)] + (1 - fxKit3Ease(sub * 4)) * K.step; o.arm = o.R * K.arm[locked ? 1 : 0]; o.w = K.w[locked ? 1 : 0];
  o.a = K.a * (locked && !still && since >= 0 && since * 1000 < K.blink.ms && Math.floor(since * K.blink.hz) % 2 === 0 ? K.blink.low : 1);
  return o;
}
function seeMissileRelease(age, out) {
  const K = SEEMISSILE.lock, ms = K.out.ms / 1000; if (!(age >= 0) || age >= ms) return null;
  const o = out || {}, f = age / ms; o.R = K.locked + K.out.grow * f; o.arm = K.out.arm; o.w = K.out.w; o.a = 1 - f; return o;
}
const seeMissileOwns = s => { const Q = s && s.juice && s.juice.seemissile; return !!Q && Q.on === true; };
function seeMissileBody() { // the painted missile, once: its nose to the right, four cell px for each of the mock's
  const P = SEEMISSILE.paint;
  return fxKit3Frame('missile', c => { c.translate(48, 48); c.scale(4, 4);
    c.fillStyle = P.fin; c.beginPath(); c.moveTo(-9, -5); c.lineTo(-5, 0); c.lineTo(-9, 5); c.lineTo(-11, 5); c.lineTo(-11, -5); c.closePath(); c.fill();
    c.fillStyle = P.body; c.fillRect(-10, -2.1, 15, 4.2); c.fillStyle = P.band; c.fillRect(-3, -2.1, 3, 4.2);
    c.fillStyle = P.nose; c.beginPath(); c.moveTo(5, -2.1); c.lineTo(10, 0); c.lineTo(5, 2.1); c.closePath(); c.fill();
    c.strokeStyle = P.line; c.lineWidth = 0.8; c.strokeRect(-10, -2.1, 15, 4.2); });
}
function seeMissileUnit(s) { // world px for each of the mock's: a fighter's length over the mock's, and no smaller on the screen when the view is out
  const t = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size.fighter : null, z = typeof campJuiceUnit === 'function' ? campJuiceUnit(s) : 1;
  return (t && t.len > 0 ? t.len : 50) / SEEMISSILE.ref * (z > 1 ? Math.sqrt(z) : 1);
}
function seeMissileRec(Q, m, now, torp) { // this missile's record (made the frame it is first seen)
  let R = Q.by.get(m); if (R) { R.seen = Q.f; return R; }
  if (Q.by.size >= SEEMISSILE.cap.flown) return null;
  R = { t0: now, x0: m.x, y0: m.y, rot0: m.rot || 0, last: -1e9, seen: Q.f, torp: !!torp, seed: ++Q.seed, from: '' };
  if (torp) R.from = m.from || '';
  else { const S = Q.s.camp.ships || []; let bd = 1e9; for (let i = 0; i < S.length; i++) { const u = S[i]; if (u.team !== 'earth' || !(u.hp > 0)) continue; const d = Math.hypot(u.x - m.x, u.y - m.y) - (u.r || 0); if (d < 60 && d < bd) { bd = d; R.from = u.id; } } }
  Q.by.set(m, R); return R;
}
function seeMissileWant(Q, id, t0, dur, now) { // something homes on this ship (or a boat arms at it): its lock is wanted this frame
  if (!id) return; let L = Q.locks.get(id);
  if (!L) { if (Q.locks.size >= SEEMISSILE.cap.locks) return; L = { t0, dur: dur > 0 ? dur : 1, seen: now, lockedAt: -1, rel: -1, x: 0, y: 0, k: 1 }; Q.locks.set(id, L); }
  else if (L.rel >= 0) { L.rel = -1; L.t0 = t0; L.dur = dur > 0 ? dur : 1; L.lockedAt = -1; } // it was opening out and is wanted again: it closes again
  else if (t0 + dur < L.t0 + L.dur) { L.t0 = t0; L.dur = dur > 0 ? dur : 1; } // the lock that is done first is the one shown
  L.seen = now;
}
function seeMissileDiamond(g, x, y, A, k, z, col, pips) { // k: the target's length over the mock's (the diamond stands round it); z: world px for a screen px
  const K = SEEMISSILE.lock, R = A.R * k, u = Math.max(z, Math.min(k, K.most * z)), a = A.arm * u; // (round a big ship the diamond is wide, but its corners, its line and its pips keep their size)
  g.lineStyle(A.w * u, col, A.a);
  for (let i = 0; i < 4; i++) { const c = i === 0 ? 1 : i === 2 ? -1 : 0, s = i === 1 ? 1 : i === 3 ? -1 : 0, px = x + c * R, py = y + s * R;
    g.lineBetween(x + c * R - s * a - c * a, y + s * R + c * a - s * a, px, py); g.lineBetween(px, py, x + c * R + s * a - c * a, y + s * R - c * a - s * a); }
  if (!pips) return;
  const P = K.pip, pink = hurtKitInt(K.color);
  for (let i = 0; i < 3; i++) { const px = x + (i - 1) * P.gap * u, py = y + R + P.under * u;
    if (i < A.step || A.locked) { g.fillStyle(pink, 1); g.fillCircle(px, py, P.r * u); } else { g.lineStyle(P.w * u, pink, P.a); g.strokeCircle(px, py, P.r * u); } }
}
function seeMissileQuiet(s, Q) { if (!Q) return; hurtKitHide(Q.pool); if (Q.drawn) { const g = fxKit3G(s, 'seemissile', SEEMISSILE.lock.depth); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = false; } Q.count.bodies = 0; Q.count.puffs = 0; Q.count.locks = 0; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'seemissile', flag: 'seemissile',
  reset(s) {
    const K = SEEMISSILE.cap, puffs = []; for (let i = 0; i < K.puffs; i++) puffs.push({ t0: -1e9, x: 0, y: 0, sd: 0, k: 1 });
    s.juice.seemissile = { s, on: false, pool: hurtKitPool(s, 'seemissile', K.ims), puffs, pi: 0, by: new Map(), locks: new Map(), arm: new Map(), f: 0, seed: 0, drawn: false, count: { bodies: 0, puffs: 0, locks: 0, laid: 0 } };
    if (s._fx3g) s._fx3g.seemissile = null;
    s.juice.seemissile.on = s.juice.seemissile.pool.live && hurtKitSwitch(SEEMISSILE_M, 'seemissile');
  },
  event(s, e) {
    const Q = s.juice.seemissile; if (!Q || !Q.on || e.type !== 'torpedo' || e.stage !== 'arming' || !e.from) return;
    Q.arm.set(e.from, { target: e.target || '', t0: s.camp.t }); // a boat arms at a ship: its lock begins to close on that ship
  },
  frame(s) {
    const Q = s.juice.seemissile, C = s.camp, K = SEEMISSILE; if (!Q) return;
    Q.on = Q.pool.live && hurtKitSwitch(SEEMISSILE_M, 'seemissile');
    if (!Q.on || s.mode !== 'play' || s.mp) { seeMissileQuiet(s, Q); return; }
    const now = C.t, still = campJuiceStill(), u = seeMissileUnit(s), F = HURTKIT.F, W = 0xffffff, P = Q.pool, N = Q.count, D = SEEMISSILE_D, o = SEEMISSILE_O;
    const body = seeMissileBody(), smoke = fxKit3Smoke(), white = fxKit3White(), amber = hurtKitHard(K.flame.color), R = C.rockets || [], T = C.torpedoes || [];
    Q.f++; N.bodies = 0; N.puffs = 0; N.locks = 0;
    let flying = 0; for (let i = 0; i < R.length; i++) if (R[i] && !R[i].dead) flying++; for (let i = 0; i < T.length; i++) if (T[i] && !T[i].dead) flying++;
    const every = K.puff.every * Math.max(1, flying / K.puff.share);
    // the smoke, under the ships: each puff where it was laid, swelling, drifting and thinning
    for (let i = 0; i < Q.puffs.length; i++) {
      const p = Q.puffs[i], q = seeMissilePuff(p.sd, (now - p.t0) / 1000, still, o); if (!q) continue;
      const x = p.x + q.dx * p.k, y = p.y + q.dy * p.k, r = q.r * p.k;
      if (hurtKitPut(P, smoke, hurtKitInt(q.warm ? K.puff.warm : K.puff.cool), x, y, r, r, q.a, 0, false, K.puff.depth)) N.puffs++;
      if (q.glow > 0) hurtKitPut(P, F.soft, hurtKitInt(K.flame.color), x, y, r * K.puff.glowR, r * K.puff.glowR, q.glow, 0, false, K.puff.depth + 0.01);
    }
    // the missiles and the torpedoes in flight
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? T : R;
      for (let i = 0; i < list.length; i++) {
        const m = list[i]; if (!m || m.dead) continue;
        const rec = seeMissileRec(Q, m, now, pass === 1); if (!rec) continue;
        const age = (now - rec.t0) / 1000, k = u * (rec.torp ? K.body.torp : 1), rot = m.rot || 0, c = Math.cos(rot), n = Math.sin(rot), A = seeMissileDrop(still ? 9 : age, D);
        const bx = m.x - n * A.side * k, by = m.y + c * A.side * k; // (the drop: it leaves from the ship's side and comes onto its path)
        if (age < K.launch.ms / 1000 && !still) { const a = age, r = (K.launch.r[0] + K.launch.r[1] * a) * k; hurtKitPut(P, smoke, hurtKitInt(K.launch.color), rec.x0 - Math.sin(rec.rot0) * K.drop.side * k, rec.y0 + Math.cos(rec.rot0) * K.drop.side * k + K.launch.fall * a * k, r, r, K.launch.a * (1 - a / (K.launch.ms / 1000)), 0, false, K.puff.depth); }
        if (A.lit) {
          const tone = rec.torp && typeof campTorpTone === 'function' && typeof CAMP_TORP === 'object' ? campTorpTone(CAMP_TORP.color[m.fac] || CAMP_TORP.color.pirate) : 0; // a torpedo burns in the hostile colour the game gives it
          hurtKitPut(P, tone ? white : amber, tone || W, bx - c * K.flame.back * k, by - n * K.flame.back * k, K.flame.rx * k, K.flame.ry * k, K.flame.a, rot, false, K.body.depth - 0.02);
          hurtKitPut(P, white, hurtKitInt(K.flame.coreColor), bx - c * K.flame.core.back * k, by - n * K.flame.core.back * k, K.flame.core.r * k, K.flame.core.r * k, 1, 0, false, K.body.depth - 0.01);
          if (A.flash > 0) hurtKitPut(P, white, hurtKitInt(K.flash.color), bx - c * K.flame.core.back * k, by - n * K.flame.core.back * k, K.flash.r * k, K.flash.r * k, A.flash, 0, false, K.body.depth - 0.03);
          if (A.hull > 0 && rec.from) { const sh = C.by ? C.by[rec.from] : null, sp = sh ? hurtKitSp(s, sh) : null; if (sp) hurtKitPut(P, F.soft, hurtKitInt(K.hull.color), sp.x + (rec.x0 - sh.x) * 0.5, sp.y + (rec.y0 - sh.y) * 0.5, K.hull.r * k, K.hull.r * k, K.hull.a * A.hull, 0, false, (sp.depth || 4) + HURTKIT.depth.over); }
          if (!still && now - rec.last >= every) { rec.last = now; const lat = seeMissileCurl(age) * k, p = Q.puffs[Q.pi]; Q.pi = (Q.pi + 1) % Q.puffs.length; p.t0 = now; p.x = bx - c * K.puff.back * k - n * lat; p.y = by - n * K.puff.back * k + c * lat; p.sd = rec.seed * 31 + (++N.laid); p.k = k; }
        }
        if (hurtKitPut(P, body, W, bx, by, K.body.half * k, K.body.half * k, 1, rot, false, K.body.depth)) N.bodies++;
        if (!rec.torp) seeMissileWant(Q, m.target, rec.t0, K.lock.own, now); else seeMissileWant(Q, m.target, now - 1, 1, now); // (a torpedo in flight: its lock closed while its boat armed)
      }
    }
    Q.by.forEach((rec, m) => { if (rec.seen !== Q.f) Q.by.delete(m); });
    hurtKitEnd(P);
    // the locks: a boat that arms, the Z volley's list and its pulses in flight
    const S = C.ships || [];
    for (let i = 0; i < S.length; i++) { const b = S[i]; if (!b.boat || !(b.hp > 0) || !(b.arming > now)) continue; const a = Q.arm.get(b.id); if (a && a.target) seeMissileWant(Q, a.target, a.t0, b.arming - a.t0, now); }
    const me = typeof campJuiceMe === 'function' ? campJuiceMe(C) : null, LS = me && C.cockpit && typeof campLockOn === 'function' && campLockOn(C) ? C.cockpit.lock : null;
    if (LS && LS.list) for (let i = 0; i < LS.list.length; i++) { const x = LS.list[i]; if (x && x.u) seeMissileWant(Q, x.u.id, x.at, K.lock.own, now); }
    const B = C.bullets || []; for (let i = 0; i < B.length; i++) { const b = B[i]; if (b && b.homeId && !b.dead) seeMissileWant(Q, b.homeId, now, K.lock.own, now); }
    const g = fxKit3G(s, 'seemissile', K.lock.depth), z = typeof campJuiceUnit === 'function' ? campJuiceUnit(s) : 1; if (g && typeof g.clear === 'function') g.clear(); Q.drawn = !!g;
    Q.locks.forEach((L, id) => {
      const t = C.by ? C.by[id] : null, live = !!t && t.hp > 0;
      if (live) { L.x = t.x; L.y = t.y; L.k = Math.max((typeof hurtKitLen === 'function' && s.sp && s.sp[id] ? hurtKitLen(s, t) : 2 * (t.r || 14)) / K.refTarget, z); }
      const q = (now - L.t0) / L.dur; if (q >= 1 && L.lockedAt < 0) L.lockedAt = L.t0 + L.dur;
      if (L.rel < 0 && (!live || now - L.seen > K.lock.grace)) { if (L.lockedAt < 0) { Q.locks.delete(id); return; } L.rel = now; } // nothing homes on it any more: a lock that had closed opens out, one that had not is gone
      if (!g) return;
      if (L.rel >= 0) { const A = still ? null : seeMissileRelease((now - L.rel) / 1000, SEEMISSILE_L); if (!A) { Q.locks.delete(id); return; } seeMissileDiamond(g, L.x, L.y, A, L.k, z, hurtKitInt(K.lock.color), false); N.locks++; return; }
      const A = seeMissileLock(q, (now - L.lockedAt) / 1000, still, SEEMISSILE_L); seeMissileDiamond(g, L.x, L.y, A, L.k, z, hurtKitInt(A.locked ? K.lock.pale : K.lock.color), true); N.locks++;
    });
    Q.arm.forEach((a, id) => { const b = C.by ? C.by[id] : null; if (!b || !(b.hp > 0) || now - a.t0 > 20000) Q.arm.delete(id); });
  },
  idle(s) { const Q = s.juice && s.juice.seemissile; if (!Q) return; Q.on = false; seeMissileQuiet(s, Q); }
});
