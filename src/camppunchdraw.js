// ---------- SHOOTING AND KILLING HAVE WEIGHT: the picture (Troy, 21 Dec 2026, going to sleep: "make the dogfights really enjoyable while i sleep") ----------
// WHAT is shown is src/camppunch.js's answer (pure, tests/punch.mjs); this file only draws it, as one of the feel pieces (src/campjuice.js: it hears the sim's events and is called once a frame, after the ships'
// pictures are in place):
//   on the pieces' own Graphics (ADD, over the ships; cleared every frame by the hook): the tongue at his nose, the tails and cores of the shots, the hostiles' flash at the muzzle, the sparks, the chips, the
//   glow of a hit, the smoke and the fire of a hurt hostile, the core, the rings and the glow of a kill;
//   his fighter's own picture, moved back along its nose by the recoil (the scene puts it back in its place every frame, so nothing is left to undo);
//   one picture for each kill that is breaking: the dead ship's own, where it died, thrown about and flashed white for the quarter second before it goes up (the sim took the ship away in the frame it died;
//   a ship drawn by the 3D look has no picture to borrow and breaks as a glow);
//   the ship's white frames of a hit, held longer: the look's own list is asked to keep them (src/campmoments.js, its flash table), so one file still owns the tint;
//   the view's small kick at a blast (the camera's own shake, never forced over a stronger one).
// FOUR SMALL ASKS FROM OTHER FILES while this piece is on: the scene leaves the look's own kill out (campPunchOwnsKill) and its blast sound waits for the blast (campPunchHoldsBlast, src/campaignscene.js), his kill's two notes wait with it (campPunchKillLate,
// src/campjuicekill.js), and the wreckage is thrown at the blast, 6 to 12 pieces by the ship's kind (campPunchWreck, src/campjuicewreck.js). With it off each of them answers "no" and nothing is changed.
// THE PICTURE ONLY: the events (wingshot, hit, boom), the ships' and the shots' places are read; nothing of the sim is written (a shot seen before is remembered in a WeakSet of this file, not on the shot) and
// none of its random numbers is read (every spread is campPunchJit of a count of this file). Nothing is made per frame: every spark, chip, glow, puff, flash and kill is a record of a ring made at the reset,
// the oldest used again, so the caps are hard (campPunchCaps). The clock is the look's own (src/campmoments.js campMomentsNow: the battle's, which stands still under a pause, and runs on through the beat of
// the mission's end so the last kill of a fight is seen whole).
// Switch: CAMP.flags.punch, ?punch=0, and ?juice=0 with the rest of the feel pieces. A battle started again: the reset makes new rings and destroys the pictures of the last one.
//   campPunchLive(s)              is the piece on and alive on this scene
//   campPunchHoldsBlast(s, e)     does the blast's sound of this kill wait for the blast (the scene then leaves its own out)
//   campPunchOwnsKill(s, e)       is the whole picture of this kill this piece's (the scene then leaves the look's own white frame, shards and ring out)
//   campPunchKillLate(s, e)       s his kill's notes wait
//   campPunchWreck(s, e, w)       the wreckage of this kill: held to the blast, thrown from where the ship went up, as many pieces as its kind has
const campPunchClock = s => (typeof campMomentsNow === 'function' ? campMomentsNow(s) : s && s.camp ? s.camp.t : 0);
const CAMPPUNCH_A = {}, CAMPPUNCH_K = {}, CAMPPUNCH_D = {}; // the answers the frame writes into (a kill's has shapes of its own: its glow is a record, a hit's glow a number)
function campPunchLive(s) {
  if (!s || !s.juice || s.juice.ok !== true || !s.juice.punch || typeof campPunchOn !== 'function' || !campPunchOn() || !campJuiceOn('punch')) return false;
  const p = CAMPJUICE.parts.find(q => q.id === 'punch'); return !!p && !p.dead;
}
const campPunchStaged = (s, e) => campPunchLive(s) && campPunchOwns(e) && !campJuiceStill() && s.mode === 'play' && +CAMP.punch.kill.breakMs > 0;
const campPunchHoldsBlast = (s, e) => campPunchStaged(s, e);
const campPunchOwnsKill = (s, e) => campPunchStaged(s, e); // the scene then leaves the look's own kill out (src/campmoments.js: its white frame, six shards and thin ring); the pilot's ring in the HUD is pulsed here instead
const campPunchKillLate = (s, e) => (campPunchStaged(s, e) ? ((typeof campWreckBreakMs === 'function' && campWreckBreakMs()) || +CAMP.punch.kill.breakMs) / 1000 : 0);
function campPunchWreck(s, e, w) {
  if (!w || !campPunchStaged(s, e)) return false;
  const K = campPunchKill(e.kind, false, 0, false, CAMPPUNCH_K), D = CAMP.punch.kill.drift * K.breakMs / 1000;
  if (K.debris > 0) w.n = K.debris;
  const small = +CAMP.punch.kill.debrisSize; if (small > 0 && w.r > 0) w.r *= small; // (more pieces, each smaller: the pirates are drawn as long as his fighter now, and a piece is a share of that)
  if (w.dir !== null && isFinite(w.dir)) { w.x += Math.cos(w.dir) * D; w.y += Math.sin(w.dir) * D; } // it goes up where the break carried it
  w.late = true; w.t0 = campPunchClock(s) + K.breakMs; return true;
}
function campPunchIm(s, Q, k) { // the picture of a ship that is breaking: one for each kill record, made when first needed
  if (k.im && k.im.active !== false && k.im.scene) return k.im;
  if (!s.add || typeof s.add.image !== 'function') return null;
  const im = s.add.image(0, 0, '__DEFAULT'); if (!im || typeof im.setTexture !== 'function') return null;
  im.setDepth(3.1).setVisible(false); k.im = im; (s.punchIms || (s.punchIms = [])).push(im); return im;
}
function campPunchSoft(s) { // 'punch-soft': a soft round light (white, to nothing at its edge), made once for the page; null where no canvas can be made (a stand-in scene: the lights are plain discs then)
  const T = s && s.textures; if (!T || typeof T.exists !== 'function') return null;
  if (T.exists('punch-soft')) return 'punch-soft';
  if (typeof T.createCanvas !== 'function') return null;
  const c = T.createCanvas('punch-soft', 128, 128), x = c && typeof c.getContext === 'function' ? c.getContext() : null; if (!x || typeof x.createRadialGradient !== 'function') return null;
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.72)'); gr.addColorStop(0.55, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); if (typeof c.refresh === 'function') c.refresh();
  return 'punch-soft';
}
function campPunchLight(s, k, name) { // one of a kill record's two soft lights ('glowIm', 'coreIm'), made when first needed; null: plain discs
  const im0 = k[name]; if (im0 && im0.active !== false && im0.scene) return im0;
  const key = campPunchSoft(s); if (!key || !s.add || typeof s.add.image !== 'function') return null;
  const im = s.add.image(0, 0, key); if (!im || typeof im.setBlendMode !== 'function') return null;
  im.setDepth(CAMPJUICE.depth - 0.05).setBlendMode('ADD').setVisible(false); k[name] = im; (s.punchIms || (s.punchIms = [])).push(im); return im;
}
const campPunchHide = k => { if (k.im && typeof k.im.setVisible === 'function') k.im.setVisible(false); if (k.glowIm) k.glowIm.setVisible(false); if (k.coreIm) k.coreIm.setVisible(false); };
function campPunchQuiet(s, Q) { // off: nothing of it is left on the screen
  if (!Q || Q.quiet) return; Q.quiet = true;
  for (let i = 0; i < Q.kills.length; i++) { const k = Q.kills[i]; k.t0 = -1e9; campPunchHide(k); }
  for (let i = 0; i < Q.sparks.length; i++) Q.sparks[i].t0 = -1e9;
  for (let i = 0; i < Q.chips.length; i++) Q.chips[i].t0 = -1e9;
  for (let i = 0; i < Q.glows.length; i++) Q.glows[i].t0 = -1e9;
  for (let i = 0; i < Q.puffs.length; i++) Q.puffs[i].t0 = -1e9;
  for (let i = 0; i < Q.muz.length; i++) Q.muz[i].t0 = -1e9;
  for (let i = 0; i < Q.flash.length; i++) Q.flash[i].until = -1e9;
  Q.shotAt = -1e9;
}
function campPunchSpark(Q, now, x, y, a, far, ms, col, w) { if (!Q.sparks.length) return; const p = Q.sparks[Q.si]; Q.si = (Q.si + 1) % Q.sparks.length; p.t0 = now; p.x = x; p.y = y; p.a = a; p.far = far; p.ms = ms; p.col = col; p.w = w; }
campJuicePart({
  id: 'punch', flag: 'punch',
  reset(s) {
    (s.punchIms || []).forEach(im => { try { if (im && im.active !== false && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } }); s.punchIms = [];
    const C = campPunchCaps({}), ring = (n, mk) => { const a = []; for (let i = 0; i < n; i++) a.push(mk()); return a; };
    s.juice.punch = {
      sparks: ring(C.sparks, () => ({ t0: -1e9, x: 0, y: 0, a: 0, far: 0, ms: 0, col: 0, w: 0 })), si: 0,
      chips: ring(C.chips, () => ({ t0: -1e9, x: 0, y: 0, a: 0, far: 0, spin: 0, size: 0 })), ci: 0,
      glows: ring(C.glows, () => ({ t0: -1e9, id: '', ox: 0, oy: 0, x: 0, y: 0, k: 0, cool: false })), gi: 0,
      puffs: ring(C.puffs, () => ({ t0: -1e9, x: 0, y: 0, vx: 0, vy: 0, level: 0 })), pi: 0,
      muz: ring(C.muzzles, () => ({ t0: -1e9, id: '', ox: 0, oy: 0, x: 0, y: 0, rot: 0 })), mi: 0,
      kills: ring(C.kills, () => ({ t0: -1e9, x: 0, y: 0, dir: NaN, R: 12, seed: 0, blast: false, b2: false, hold: false, im: null, glowIm: null, coreIm: null, pic: false, K: {} })), ki: 0,
      flash: ring(8, () => ({ id: '', until: -1e9 })), fi: 0,
      seen: typeof WeakSet === 'function' ? new WeakSet() : null, tails: C.tails,
      shotAt: -1e9, last: { id: '', a: 0, t: -1e9 }, puffAt: {}, n: 0, quiet: false,
      count: { tails: 0, sparks: 0, kills: 0 } // what the last frame drew (a test reads it)
    };
  },
  event(s, e, me) {
    const Q = s.juice.punch; if (!Q || !campPunchOn() || s.mode !== 'play') return;
    const C = s.camp, P = CAMP.punch, now = campPunchClock(s), still = campJuiceStill();
    if (e.type === 'wingshot') { if (me && e.id === me.id && !(e.tier > 1)) Q.shotAt = now; return; }
    if (e.type === 'hit') {
      Q.last.id = e.id; Q.last.a = e.a; Q.last.t = C.t; // the last hit: the boom that follows it in the same step is that ship's
      if (typeof e.a !== 'number' || !isFinite(e.a) || e.tender || (me && e.id === me.id)) return;
      const u = C.by && C.by[e.id]; if (u ? u.team !== 'alien' : e.side !== 'own') return; // a hostile was hit (a torpedo shot at has no ship record: the firing side says it)
      const mine = !!me && e.by === me.id, A = campPunchHit(!!e.hull, mine, still, CAMPPUNCH_A), H = P.hit, r = ((u && u.r) || 6) * 0.9, ca = Math.cos(e.a), sa = Math.sin(e.a), x = e.x + ca * r, y = e.y + sa * r, z = campJuiceUnit(s);
      Q.n++;
      for (let i = 0; i < A.sparks; i++) { // thrown back along the shot, from the point it went in
        const j = campPunchJit(Q.n, i * 3), j2 = campPunchJit(Q.n, i * 3 + 1) * 0.5 + 0.5, j3 = campPunchJit(Q.n, i * 3 + 2) * 0.5 + 0.5;
        campPunchSpark(Q, now, x, y, e.a + j * H.spread, (H.far[0] + (H.far[1] - H.far[0]) * j2) * z, H.ms * (0.6 + 0.4 * j3), A.cool ? H.cool : i % 3 === 2 ? H.ember : H.hot, H.w);
      }
      for (let i = 0; i < A.chips && Q.chips.length; i++) {
        const p = Q.chips[Q.ci]; Q.ci = (Q.ci + 1) % Q.chips.length; const j = campPunchJit(Q.n, 40 + i * 3), j2 = campPunchJit(Q.n, 41 + i * 3) * 0.5 + 0.5, j3 = campPunchJit(Q.n, 42 + i * 3);
        p.t0 = now; p.x = x; p.y = y; p.a = e.a + j * 1.35; p.far = (H.chipFar[0] + (H.chipFar[1] - H.chipFar[0]) * j2) * z; p.spin = j3 * 9; p.size = (H.chipSize[0] + (H.chipSize[1] - H.chipSize[0]) * j2) * z;
      }
      if (A.glow > 0 && Q.glows.length) { const p = Q.glows[Q.gi]; Q.gi = (Q.gi + 1) % Q.glows.length; p.t0 = now; p.id = u ? e.id : ''; p.ox = ca * r; p.oy = sa * r; p.x = x; p.y = y; p.k = A.glow; p.cool = A.cool; }
      if (A.flashMs > 0 && u) { let f = null; for (let i = 0; i < Q.flash.length; i++) if (Q.flash[i].id === e.id) f = Q.flash[i]; if (!f) { f = Q.flash[Q.fi]; Q.fi = (Q.fi + 1) % Q.flash.length; } f.id = e.id; f.until = now + A.flashMs; }
      return;
    }
    if (e.type === 'boom') {
      if (!campPunchOwns(e) || !Q.kills.length) return;
      const k = Q.kills[Q.ki]; Q.ki = (Q.ki + 1) % Q.kills.length;
      campPunchHide(k); // (a record used again: its last pictures are over)
      const cam = s.cameras && s.cameras.main, mid = cam && cam.midPoint, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, far = mid ? Math.hypot(e.x - mid.x, e.y - mid.y) * zoom : 0, mine = !!me && e.by === me.id;
      const K = campPunchKill(e.kind, mine, far, still, k.K); if (!(K.size > 0)) { k.t0 = -1e9; return; }
      const L = Q.last, known = L.id === e.id && L.t === C.t && typeof L.a === 'number' && isFinite(L.a), z = campJuiceUnit(s);
      k.t0 = now; k.x = e.x; k.y = e.y; k.dir = known ? L.a + Math.PI : NaN; k.seed = ++Q.n; k.blast = false; k.b2 = false; k.hold = K.breakMs > 0; k.pops = 0; k.smokeAt = -1e9; k.fireAt = -1e9; k.rot0 = 0; // (pops, smokeAt, fireAt, rot0: the spinning wreck's, src/campwreckdraw.js)
      k.R = Math.max(typeof CAMP.size === 'object' && CAMP.size[e.kind] ? CAMP.size[e.kind].len / 2 : 12, P.kill.least * z);
      k.pic = false;
      if (K.breakMs > 0 && e.by !== undefined && e.by !== null && typeof CAMPMOM === 'object') { const m = s.momPulse || (s.momPulse = {}); m[e.by] = (typeof performance !== 'undefined' ? performance.now() : 0) + CAMPMOM.pulse; } // the pilot whose shot it was: his ring in the page HUD pulses, as the look's own kill had it
      if (K.breakMs > 0) { // the dead ship's own picture, to break in
        const sp = s.sp && s.sp[e.id], key = sp && sp._l3 !== true && sp.texture && sp.texture.key && s.textures && typeof s.textures.exists === 'function' && s.textures.exists(sp.texture.key) ? sp.texture.key : null, im = key ? campPunchIm(s, Q, k) : null;
        if (im) { im.setTexture(key); if (sp.frame && sp.frame.name !== undefined && typeof im.setFrame === 'function') im.setFrame(sp.frame.name); if (typeof im.setOrigin === 'function' && typeof sp.originX === 'number') im.setOrigin(sp.originX, sp.originY); im.setPosition(sp.x, sp.y).setRotation(sp.rotation).setScale(sp.scaleX, sp.scaleY).setAlpha(1).setVisible(true); if (typeof im.clearTint === 'function') im.clearTint(); k.x = sp.x; k.y = sp.y; k.rot0 = sp.rotation || 0; k.pic = true; }
        for (let i = 0; i < K.breakSparks; i++) campPunchSpark(Q, now, k.x, k.y, campPunchJit(k.seed, i) * Math.PI, (16 + 22 * (campPunchJit(k.seed, i + 20) * 0.5 + 0.5)) * z, 240, i % 2 ? P.hit.ember : P.hit.hot, P.hit.w);
      }
    }
  },
  frame(s, dt, me, g) {
    const Q = s.juice.punch; if (!Q) return;
    if (!campPunchOn()) { campPunchQuiet(s, Q); return; }
    Q.quiet = false;
    const C = s.camp, P = CAMP.punch, now = campPunchClock(s), still = campJuiceStill(), z = campJuiceUnit(s), A = CAMPPUNCH_A, cam = s.cameras && s.cameras.main, V = cam && cam.worldView, play = s.mode === 'play';
    const inView = (x, y, m) => !V || !(V.width > 0) || (x > V.x - m && x < V.x + V.width + m && y > V.y - m && y < V.y + V.height + m);
    Q.count.tails = 0; Q.count.sparks = 0; Q.count.kills = 0;
    const cine = typeof cineFxOn === 'function' && cineFxOn(s); /* the cinematic look (src/cinefxdraw.js): his gun's tongue, the shots' tails, the hostiles' muzzle discs and the kill's discs and rings are drawn there instead */
    // his gun: the kick of his picture, and the tongue at his nose
    if (me && me.hp > 0 && play) {
      const age = now - Q.shotAt, px = campPunchRecoilAt(age, still) * (typeof campSixRecoilK === 'function' ? campSixRecoilK(s.camp) : 1) /* (MORE PUNCH, src/campsix.js: his gun kicks harder) */, rot = me.rot || 0, c = Math.cos(rot), n = Math.sin(rot);
      if (px > 0 && !(typeof noShakeRecoil === 'function' && noShakeRecoil())) { /* (no screen shake, src/noshake.js: the view is locked on this picture, so its kick moved the whole world) */ const sp = s.sp && s.sp[me.id]; if (sp && typeof sp.setPosition === 'function') sp.setPosition(me.x - c * px * z, me.y - n * px * z); }
      const T = campPunchTongueAt(age, still, A);
      if (g && T.a > 0 && !cine) {
        const u = z * campJuiceTouch('muzzle') / 0.8, d = (me.r || 8) + 3 * z, x = me.x + c * d, y = me.y + n * d, L = T.len * u; // (his own number for the flash at his nose scales this too)
        g.lineStyle(T.w * 2.4 * z, P.kill.colors.mine, T.a * 0.35); g.lineBetween(x, y, x + c * L * 0.8, y + n * L * 0.8);
        g.lineStyle(T.w * z, 0xffffff, T.a); g.lineBetween(x, y, x + c * L, y + n * L);
      }
    }
    // the shots: a white core and a fading tail on his own and on the hostiles'; a hostile's shot seen for the first time lights its ship's muzzle
    const B = C.bullets, steps = campPunchTailSteps(), mint = P.kill.colors.mine, pink = typeof campMomentsFireColor === 'function' ? campMomentsFireColor('foe') : 0xff6fa8;
    if (B && B.length) for (let i = 0; i < B.length; i++) {
      const b = B[i]; if (!b || b.dead) continue;
      const foe = b.team === 'alien';
      if (foe && Q.seen && !Q.seen.has(b)) {
        Q.seen.add(b);
        if (play && Q.muz.length) { // one flash a ship a frame (a volley of three is one flash)
          let dup = false; for (let k = 0; k < Q.muz.length; k++) if (Q.muz[k].t0 === now && Q.muz[k].id === b.from) dup = true;
          if (!dup) { const m = Q.muz[Q.mi]; Q.mi = (Q.mi + 1) % Q.muz.length; const u = C.by && C.by[b.from]; m.t0 = now; m.id = u ? b.from : ''; m.x = b.x; m.y = b.y; m.ox = u ? b.x - u.x : 0; m.oy = u ? b.y - u.y : 0; m.rot = b.rot || 0; }
        }
      }
      if (!g || cine || b.beam || b.tier > 1 || Q.count.tails >= Q.tails) continue;
      const mine = !foe && !!me && b.from === me.id && b.team === 'earth'; if (!foe && !mine) continue;
      if (!inView(b.x, b.y, 80)) continue;
      const sp = Math.hypot(b.vx || 0, b.vy || 0), ux = sp > 1 ? b.vx / sp : Math.cos(b.rot || 0), uy = sp > 1 ? b.vy / sp : Math.sin(b.rot || 0), src = mine ? me : C.by && C.by[b.from];
      const room = src ? Math.hypot(b.x - src.x, b.y - src.y) - P.tracer.clear * z : 1e9, col = foe ? pink : mint; // the tail never reaches back into the ship that fired it
      Q.count.tails++;
      for (let k = 0; k < steps; k++) {
        const T = campPunchTailStep(k, foe, A), d0 = T.d0 * z, d1 = Math.min(T.d1 * z, room); if (!(d1 > d0)) break;
        g.lineStyle(T.w * z, col, T.a); g.lineBetween(b.x - ux * d0, b.y - uy * d0, b.x - ux * d1, b.y - uy * d1);
      }
      const T = campPunchTailStep(-1, foe, A); g.lineStyle(T.w * z, 0xffffff, T.a); g.lineBetween(b.x - ux * T.d0 * z, b.y - uy * T.d0 * z, b.x - ux * T.d1 * z, b.y - uy * T.d1 * z);
    }
    if (g && !cine) for (let i = 0; i < Q.muz.length; i++) { // the hostiles' flashes at the muzzle: they ride the ship that fired
      const m = Q.muz[i], M = campPunchMuzzleAt(now - m.t0, A); if (!(M.a > 0)) continue;
      const u = m.id && C.by ? C.by[m.id] : null, x = u && u.hp > 0 ? u.x + m.ox : m.x, y = u && u.hp > 0 ? u.y + m.oy : m.y; if (!inView(x, y, 40)) continue;
      const c = Math.cos(m.rot), n = Math.sin(m.rot), k = still ? 0.6 : 1;
      g.fillStyle(pink, 0.4 * M.a * k); g.fillCircle(x, y, M.r * 1.9 * z);
      g.fillStyle(0xffffff, 0.9 * M.a * k); g.fillCircle(x, y, M.r * 0.55 * z);
      g.lineStyle(2 * z, 0xffe6f0, 0.85 * M.a * k); g.lineBetween(x, y, x + c * M.len * z, y + n * M.len * z);
    }
    // a hurt hostile: a light smoke under half its hull, a heavy one and a fire on the hull under a quarter
    if (P.hurt.on === true && !still && play && C.ships) {
      const U = P.hurt, not = typeof CAMPJSMOKE === 'object' && CAMPJSMOKE.not ? CAMPJSMOKE.not : [], wk = typeof campWreckOn === 'function' && campWreckOn() && typeof campWreckShip === 'function', ownU = wk && typeof campWreckOwn === 'function' ? campWreckOwn(C, me) : null; // (ownU: the fighter he flies wears its damage by the same stages and this same code, src/campbubble.js)
      for (let i = 0; i < C.ships.length; i++) {
        const u = C.ships[i], own = !!u && u === ownU; if (!u || !(u.hp > 0) || !(u.maxHp > 0) || (!own && (u.team !== 'alien' || u.kind === 'mother' || not.indexOf(u.kind) >= 0))) continue;
        const stage = wk ? campWreckStage(u.hp / u.maxHp, own) : 0, level = wk ? campWreckLevel(stage, own) : campPunchHurt(u.hp / u.maxHp); if (!level || !inView(u.x, u.y, 60) || (!own && typeof campSeen === 'function' && !campSeen(C, u))) continue; // (wk: pirates come apart in four stages, src/campwreckstage.js: smoke from three quarters of the hull, heavy from a half)
        const every = wk ? campWreckEvery(stage, own) : campPunchHurtEvery(level), was = Q.puffAt[u.id], len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0);
        if (every > 0 && Q.puffs.length && (was === undefined || now - was >= every || now < was)) {
          Q.puffAt[u.id] = now; Q.n++;
          const p = Q.puffs[Q.pi]; Q.pi = (Q.pi + 1) % Q.puffs.length; const j = campPunchJit(Q.n, 7);
          p.t0 = now; p.x = u.x - c * len * U.back; p.y = u.y - n * len * U.back; p.vx = (u.vx || 0) * U.carry - n * j * U.side; p.vy = (u.vy || 0) * U.carry + c * j * U.side; p.level = level;
        }
        if (wk) campWreckShip(s, Q, u, stage, now, z, len, g, own); // its fire behind it and its stray sparks (src/campwreckdraw.js)
        if ((wk ? campWreckBurns(stage, own) : level >= 2) && g && !(typeof niceFoesPick === 'function' && niceFoesPick(u))) { // the fire: two small points on the hull that are never steady (not on a pirate that wears its solid picture, src/campnicefoes.js: that one has its own scorch and ember, and both were too much on one small ship)
          const F = U.flick, seed = u.id ? String(u.id).length * 13 + String(u.id).charCodeAt(String(u.id).length - 1) : i;
          for (let k = 0; k < 2; k++) {
            const a = campPunchFlick(level, now, seed + k * 5) * F.a, along = (k ? -0.22 : 0.1) * len, side = (k ? 0.12 : -0.1) * len, x = u.x + c * along - n * side, y = u.y + n * along + c * side;
            g.fillStyle(F.color, a * 0.3); g.fillCircle(x, y, F.r * 2.6 * z); g.fillStyle(F.color, a * 0.6); g.fillCircle(x, y, F.r * 1.5 * z); g.fillStyle(0xfff3d0, a); g.fillCircle(x, y, F.r * 0.7 * z);
          }
        }
      }
    }
    if (g) for (let i = 0; i < Q.puffs.length; i++) {
      const p = Q.puffs[i], age = now - p.t0, S = campPunchPuffAt(age, p.level, A); if (!(S.a > 0)) continue;
      const q = age / 1000; g.fillStyle(P.hurt.color[p.level >= 2 ? 1 : 0], S.a); g.fillCircle(p.x + p.vx * q, p.y + p.vy * q, S.r * z);
    }
    // the kills: the break, then the blast
    for (let i = 0; i < Q.kills.length; i++) {
      const k = Q.kills[i]; if (k.t0 < 0) continue;
      const age = now - k.t0, K = k.K, D = campPunchKillAt(K, age, k.seed, CAMPPUNCH_D), im = k.im;
      if (!D.stage) { campPunchHide(k); k.t0 = -1e9; continue; }
      Q.count.kills++;
      const known = isFinite(k.dir), carry = P.kill.drift * Math.min(age, K.breakMs) / 1000, x = k.x + (known ? Math.cos(k.dir) * carry : 0), y = k.y + (known ? Math.sin(k.dir) * carry : 0), R = k.R, col = P.kill.colors;
      if (D.stage === 1) {
        if (typeof campWreckKill === 'function' && campWreckKill(s, Q, k, age, x, y, z, im)) { /* PIRATES COME APART (src/campwreckdraw.js, CAMP.flags.wreck): the wreck spins, pops and burns for its second; the picture's turn and tint are that file's */ }
        else if (im && k.pic) { im.setPosition(x + D.jx * z, y + D.jy * z).setVisible(true); if (D.white) { if (typeof im.setTintFill === 'function') im.setTintFill(0xffffff); } else if (typeof im.setTint === 'function') im.setTint(col.warm); }
        if (!k.b2 && age > K.breakMs * 0.5) { k.b2 = true; for (let j = 0; j < K.breakSparks; j++) campPunchSpark(Q, now, x, y, campPunchJit(k.seed, j + 50) * Math.PI, (18 + 26 * (campPunchJit(k.seed, j + 70) * 0.5 + 0.5)) * z, 260, j % 2 ? P.hit.ember : P.hit.hot, P.hit.w); }
        const hot = campPunchLight(s, k, 'glowIm'); // it glows hotter and hotter as it breaks
        if (hot) hot.setPosition(x, y).setScale(R * (1.5 + 1.1 * D.heat) / 64).setTint(col.glow).setAlpha(0.45 + 0.4 * D.heat).setVisible(true);
        else if (g) { g.fillStyle(col.glow, 0.22 + 0.3 * D.heat); g.fillCircle(x, y, R * (0.5 + 0.35 * D.heat)); }
        if (g) { g.fillStyle(col.core, (k.pic ? 0.3 : 0.75) * D.heat + (k.pic ? 0 : 0.2)); g.fillCircle(x, y, R * (0.2 + 0.25 * D.heat)); }
        continue;
      }
      if (!k.blast) { // it goes up: once
        k.blast = true; if (im && typeof im.setVisible === 'function') im.setVisible(false);
        const far = P.kill.sparkFar;
        for (let j = 0; j < (cine ? 0 : K.sparks); j++) { const j2 = campPunchJit(k.seed, j + 100) * 0.5 + 0.5; campPunchSpark(Q, now, x, y, j * Math.PI * 2 / K.sparks + campPunchJit(k.seed, j + 130) * 0.3, (far[0] + (far[1] - far[0]) * j2) * K.size * z, P.kill.sparkMs * (0.6 + 0.4 * j2), j % 3 === 0 ? col.core : j % 3 === 1 ? P.hit.hot : P.hit.ember, P.hit.w * 1.2); }
        if (k.hold && typeof s.battleSound === 'function') s.battleSound('blast', 'blastSmall'); // the scene's own blast sound, held back to here
        if (typeof campBlastAt === 'function') campBlastAt(s, x, y, R * K.size, '', false); // the thin shockwave ring of a ship that goes up (src/campblastdraw.js, CAMP.flags.blast; the picture only)
        if (K.nudge > 0 && cam && typeof cam.shake === 'function') cam.shake(P.kill.nudge.ms, K.nudge / (cam.width > 0 ? cam.width : 1280));
      }
      if (cine) { if (k.glowIm) k.glowIm.setVisible(false); if (k.coreIm) k.coreIm.setVisible(false); continue; } /* the blast itself is the cinematic look's (asked through campBlastAt above) */
      const glowIm = campPunchLight(s, k, 'glowIm'), coreIm = glowIm ? campPunchLight(s, k, 'coreIm') : null;
      if (glowIm && coreIm) { // the soft lights: the glow that fades last, the white core over it
        if (D.glow.a > 0) glowIm.setPosition(x, y).setScale(R * D.glow.r * 1.7 / 64).setTint(col.glow).setAlpha(Math.min(1, D.glow.a * 2.6)).setVisible(true); else glowIm.setVisible(false);
        if (D.core.a > 0) coreIm.setPosition(x, y).setScale(R * D.core.r * 2.4 / 64).setTint(col.core).setAlpha(D.core.a).setVisible(true); else coreIm.setVisible(false);
      }
      if (!g || !inView(x, y, 300)) continue;
      if (glowIm && coreIm) { if (D.core.a > 0) { g.fillStyle(col.core, D.core.a); g.fillCircle(x, y, R * D.core.r * 0.5); } }
      else if (D.glow.a > 0) { g.fillStyle(col.glow, D.glow.a * 0.45); g.fillCircle(x, y, R * D.glow.r); g.fillStyle(col.glow, D.glow.a * 0.6); g.fillCircle(x, y, R * D.glow.r * 0.66); g.fillStyle(col.warm, D.glow.a); g.fillCircle(x, y, R * D.glow.r * 0.36); } // three discs, one in the other: a soft light
      if (!(glowIm && coreIm) && D.core.a > 0) { g.fillStyle(col.warm, D.core.a * 0.6); g.fillCircle(x, y, R * D.core.r * 1.5); g.fillStyle(col.core, D.core.a); g.fillCircle(x, y, R * D.core.r); }
      if (typeof g.strokeCircle === 'function') {
        if (D.ring.a > 0 && !still) { g.lineStyle(D.ring.w * z, col.ring, D.ring.a); g.strokeCircle(x, y, R * D.ring.r); }
        if (D.ring2.a > 0 && !still) { g.lineStyle(2 * z, col.mine, D.ring2.a); g.strokeCircle(x, y, R * D.ring2.r); }
      }
    }
    if (!g) return;
    // the sparks, the chips, the glow at the point of a hit
    for (let i = 0; i < Q.sparks.length; i++) {
      const p = Q.sparks[i], S = campPunchSparkAt(now - p.t0, p.ms, A); if (!(S.a > 0)) continue;
      const d1 = p.far * S.e, d0 = Math.max(0, d1 - p.far * S.tail), c = Math.cos(p.a), n = Math.sin(p.a);
      g.lineStyle(p.w * z, p.col, S.a); g.lineBetween(p.x + c * d0, p.y + n * d0, p.x + c * d1, p.y + n * d1); Q.count.sparks++;
    }
    if (typeof g.fillTriangle === 'function') for (let i = 0; i < Q.chips.length; i++) {
      const p = Q.chips[i], age = now - p.t0, S = campPunchChipAt(age, A); if (!(S.a > 0)) continue;
      const x = p.x + Math.cos(p.a) * p.far * S.e, y = p.y + Math.sin(p.a) * p.far * S.e, r = p.a + p.spin * age / 1000, c = Math.cos(r), n = Math.sin(r), L = p.size;
      g.fillStyle(P.hit.chip, 0.85 * S.a); g.fillTriangle(x + c * L, y + n * L, x - c * L * 0.7 - n * L * 0.6, y - n * L * 0.7 + c * L * 0.6, x - c * L * 0.5 + n * L * 0.5, y - n * L * 0.5 - c * L * 0.5);
    }
    for (let i = 0; i < Q.glows.length; i++) {
      const p = Q.glows[i], age = now - p.t0, ms = +P.hit.glow.ms; if (!(age >= 0) || age >= ms) continue;
      const q = age / ms, u = p.id && C.by ? C.by[p.id] : null, x = u && u.hp > 0 ? u.x + p.ox : p.x, y = u && u.hp > 0 ? u.y + p.oy : p.y, a = P.hit.glow.a * p.k * (1 - q), r = P.hit.glow.r * z * (0.7 + 0.6 * q);
      g.fillStyle(p.cool ? P.hit.cool : P.hit.hot, a * 0.4); g.fillCircle(x, y, r * 1.8); g.fillStyle(0xffffff, a); g.fillCircle(x, y, r * 0.6);
    }
    // the white of a ship that was hit, held a little longer: the look's own list keeps it (src/campmoments.js clears the tint when the time is up)
    const M = s.hud && s.hud.mom && s.hud.mom.flash && typeof campMomentsOn === 'function' && campMomentsOn() ? s.hud.mom.flash : null;
    if (M) for (let i = 0; i < Q.flash.length; i++) { const f = Q.flash[i]; if (f.until > now && s.sp && s.sp[f.id] && !(M[f.id] >= f.until)) M[f.id] = f.until; }
  },
  idle(s) { const Q = s.juice && s.juice.punch; if (Q) campPunchQuiet(s, Q); }
});
