// ---------- PLATES OF WRECKAGE IN THE RAIDERS' PAINT: the drawing kit of two looks (Troy, 28 Dec 2026: look mocks 32 and 33 of round three) ----------
// Two looks draw with this file: src/stagedkill.js (enemies go down in stages) and src/wreckstays.js (the wreckage stays). Each is a feature of its own with its own switch; this file has
// NO switch of its own: it works while either of them is on, and with both off it draws nothing, makes nothing and answers "not mine" to its one hook.
// WHAT IT DRAWS: when an enemy fighter goes up, eight plates in the raiders' scavenged paint (rust, ochre, scorched plate) are thrown from the blast: chipped four-sided pieces with a dark
// outline and a pale lit edge, which slow, tumble and turn over (a plate seen from behind is dark). They are drawn UNDER the ships, large enough to read (never under 2.6 px on the screen).
// ONE SET OF WRECKAGE FOR ONE KILL: while either look is on, the wreckage of an enemy fighter is these plates and nothing else. src/campjuicewreck.js asks wreckPlatesOwn(s, e) before it
// makes its own wreck: for such a kill it makes none, so neither the grey triangles nor the cut picture of src/paintwreck.js are drawn for it. Every other ship that dies (his side's, the
// cruiser, the mothership, a tower) keeps its wreckage as it was. With reduced motion, or with 'Wreckage' (CAMP.flags.wreckage) off, there are no plates and the old rules hold.
// HOW: one small atlas ('wreckplates-atlas', painted once for the page: five lit plates, five dark ones, a puff of smoke with body, a soft round light) and pools of plain Images that are made
// as they are first needed and used again every frame. THE PLAIN BLEND ONLY: nothing here is added (ADD draws dark squares on the world camera's layer; see commit 3da00def), a light is
// the soft round picture in its colour. Nothing is painted per frame. The plates are records of a fixed ring (WRECKPLATES.cap: the oldest is used again), so a big fight cannot grow the count.
// THE PICTURE ONLY: the sim's 'boom' event and the dead ship's picture are read; nothing of the sim is written and none of its random numbers is read (every spread is the mocks' own
// repeatable hash of a count of this file). The clock is the punch look's (the battle's: a pause holds every plate still).
//   wreckPlatesOn(s)                       are the plates drawn on this scene now (either look on, 'Wreckage' on, a canvas to draw with)
//   wreckPlatesOwn(s, e)                   is the wreckage of this kill the plates' (an enemy fighter, while the plates are on): src/campjuicewreck.js then makes no wreck of its own
//   wreckPlatesFighter(e)                  PURE: is this boom an enemy fighter's
//   wreckPlatesThrow(s, x, y, n, seed, kv, u)   n plates thrown from a point: kv times the speed, u the dead ship's length over the mock's 54 px
//   wreckPlatesAt(p, age, stay, out)       PURE: a plate at an age in s: { x, y, rot, flip, sy (how far it is turned over, 0.25 to 1), lit, a }, or null when it is over (stay: it never is)
//   wreckPlatesKillAt(k, age, out)         PURE: where a kill that is still breaking is at an age in ms: { x, y } (carried along the killing shot, as src/camppunchdraw.js carries its picture)
//   wreckPlatesPool(s, name, cap), wreckPlatesPut(P, frame, tint, x, y, rx, ry, a, rot, depth), wreckPlatesEnd(P), wreckPlatesHide(P)   a pool of Images of the atlas, as src/hurtkit.js has them
const WRECKPLATES = {
  ref: 54,                                   // the mock's raider is 54 px long: every size below is the mock's px, times the dead ship's length over this
  paint: [[112, 66, 40], [150, 96, 52], [196, 150, 62], [58, 44, 40], [86, 70, 62]], // the pirates' scavenged paint: rust, ochre, scorched plate
  back: 0.45,                                // a plate seen from behind: this share of its paint
  line: [3, 6, 14, 0.75], edge: [255, 236, 206, 0.7], // its dark outline; the pale edge of a lit plate
  tex: 'wreckplates-atlas', cell: 64, cols: 8, cells: 16, R: 26, // the atlas: 16 cells of 64 px; a plate is painted 26 px in radius
  cap: 120,                                  // plates alive at once, all kills together (the oldest is used again)
  kills: 8,                                  // kills that wait for their blast at once
  blast: 8,                                  // plates thrown when the ship goes up
  v: [30, 110], drag: 1.2,                   // px/s a plate leaves at (30 to 140); its drag
  r: [3, 5], size: 1.3, least: 2.6,          // its radius (3 to 8 px), times 1.3 to be read in a fight, never under 2.6 px on the screen
  spin: [2, 4], flip: [3, 3],                // rad/s it turns at (2 to 6) and turns over at (3 to 6)
  fade: 2.2, life: 3.4,                      // s after which it fades; s it lasts (unless the wreckage stays)
  settle: 1.4, slow: { spin: 1.6, flip: [0.6, 1.6] }, // THE WRECKAGE STAYS: the tumble dies down in about this many s to a slow turn (up to 0.8 rad/s either way) and a slow turning over
  flat: 0.25,                                // a plate edge-on is this share of its height
  not: ['torpedo', 'mother', 'carrier', 'tower'], // not a fighter
  depth: { plate: 2.8, smoke: 2.74, light: 2.84, fire: 3.16 }, // under the ships (3) and their flames (2.9); the fire on a hull that is breaking is over its picture (3.1)
  view: 90                                   // px outside the view a plate is still drawn
};
const WRECKPLATES_D = { part: null, ct: null, ctx: null, F: { lit: [], dark: [], smoke: null, soft: null } }, WRECKPLATES_M = [{}, {}], WRECKPLATES_O = {}, WRECKPLATES_K = {};
const wreckPlatesHash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // the mocks' own repeatable 0..1
const wreckPlatesInt = c => ((c[0] & 255) << 16) | ((c[1] & 255) << 8) | (c[2] & 255);
const wreckPlatesCss = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
const wreckPlatesClock = s => (typeof campPunchClock === 'function' ? campPunchClock(s) : s && s.camp ? s.camp.t : 0);
function wreckPlatesAtlas(s) { // the atlas, painted once for the page; null where no canvas can be made (a test's stand-in scene: nothing is drawn then)
  const T = s && s.textures, K = WRECKPLATES, D = WRECKPLATES_D; if (!T || typeof T.exists !== 'function' || typeof T.createCanvas !== 'function') return null;
  if (D.ct && T.exists(K.tex)) return D.ct;
  if (T.exists(K.tex) && typeof T.remove === 'function') T.remove(K.tex);
  const ct = T.createCanvas(K.tex, K.cols * K.cell, Math.ceil(K.cells / K.cols) * K.cell), c = ct && typeof ct.getContext === 'function' ? ct.getContext() : null;
  if (!c || typeof c.createRadialGradient !== 'function' || typeof ct.add !== 'function') return null;
  for (let i = 0; i < K.cells; i++) ct.add('w' + i, 0, (i % K.cols) * K.cell, Math.floor(i / K.cols) * K.cell, K.cell, K.cell);
  let next = 0; const h = K.cell / 2, cell = draw => { const i = next++; c.save(); c.setTransform(1, 0, 0, 1, (i % K.cols) * K.cell + h, Math.floor(i / K.cols) * K.cell + h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(-h, -h, K.cell, K.cell); draw(); c.restore(); return 'w' + i; };
  const r = K.R, lw = r / 5.5, path = () => { c.beginPath(); c.moveTo(-r, -r * 0.5); c.lineTo(r * 0.7, -r * 0.7); c.lineTo(r, r * 0.35); c.lineTo(-r * 0.2, r * 0.75); c.lineTo(-r * 0.8, r * 0.3); c.closePath(); };
  const plate = (col, lit) => cell(() => { // the mock's shard: a chipped four-sided piece, its dark outline, and on its lit face a pale edge
    path(); c.fillStyle = wreckPlatesCss(lit ? col : [col[0] * K.back, col[1] * K.back, col[2] * (K.back + 0.05)], 1); c.fill(); c.lineJoin = 'round'; c.strokeStyle = wreckPlatesCss(K.line, K.line[3]); c.lineWidth = 1.2 * lw; c.stroke();
    if (lit) { c.beginPath(); c.moveTo(-r, -r * 0.5); c.lineTo(r * 0.7, -r * 0.7); c.strokeStyle = wreckPlatesCss(K.edge, K.edge[3]); c.lineWidth = 1.3 * lw; c.stroke(); }
  });
  const round = stops => cell(() => { const g = c.createRadialGradient(0, 0, 0, 0, 0, h); stops.forEach(q => g.addColorStop(q[0], 'rgba(255,255,255,' + q[1] + ')')); c.fillStyle = g; c.fillRect(-h, -h, K.cell, K.cell); });
  D.F = { lit: K.paint.map(col => plate(col, true)), dark: K.paint.map(col => plate(col, false)), smoke: round([[0, 1], [0.45, 0.8], [0.8, 0.28], [1, 0]]), soft: round([[0, 1], [0.2, 0.8], [0.5, 0.3], [0.8, 0.06], [1, 0]]) };
  if (typeof ct.refresh === 'function') ct.refresh();
  D.ct = ct; D.ctx = c; return ct;
}
function wreckPlatesPool(s, name, cap) { // a pool of at most `cap` Images on this scene (the last battle's pool of that name is destroyed)
  if (!s) return null;
  const all = s._wreckPlates || (s._wreckPlates = {}), old = all[name];
  if (old) old.ims.forEach(im => { try { if (im && im.active !== false && im.scene && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } });
  const P = all[name] = { s, ims: [], n: 0, last: 0, cap: cap | 0, over: 0, shown: 0, live: false };
  P.live = !!wreckPlatesAtlas(s) && !!s.add && typeof s.add.image === 'function';
  return P;
}
function wreckPlatesPut(P, fr, tint, x, y, rx, ry, a, rot, depth) { // one Image this frame: its half sizes in world px, its strength, its turn, its depth (always the plain blend)
  if (!P || !P.live || !fr || !(a > 0.004) || !(rx > 0) || !(ry > 0) || !isFinite(x) || !isFinite(y)) return null;
  let im = P.ims[P.n];
  if (!im) { if (P.n >= P.cap) { P.over++; return null; } im = P.s.add.image(0, 0, WRECKPLATES.tex, fr); if (!im) return null; im._f = fr; im._t = 0xffffff; im._d = null; P.ims.push(im); }
  P.n++;
  if (im._f !== fr) { im.setFrame(fr); im._f = fr; }
  if (im._t !== tint) { im.setTint(tint); im._t = tint; }
  if (im._d !== depth) { im.setDepth(depth); im._d = depth; }
  const h = WRECKPLATES.cell / 2; im.x = x; im.y = y; im.scaleX = rx / h; im.scaleY = ry / h; im.rotation = rot || 0; im.alpha = a > 1 ? 1 : a; im.visible = true;
  return im;
}
function wreckPlatesEnd(P) { if (!P) return; for (let i = P.n; i < P.last; i++) P.ims[i].visible = false; P.last = P.n; P.shown = P.n; P.n = 0; }
function wreckPlatesHide(P) { if (!P) return; P.n = 0; if (P.last || P.shown) wreckPlatesEnd(P); }
function wreckPlatesSwitch(i, id) { // is the look `id` on: asked again only when a flag or the address changed
  const M = WRECKPLATES_M[i], F = typeof CAMP === 'object' && CAMP ? CAMP.flags : null, a = F ? F[id] : undefined, b = F ? F.cinema : undefined, q = typeof location === 'object' && location ? location.search : '';
  if (M.a === a && M.b === b && M.q === q) return M.on;
  M.a = a; M.b = b; M.q = q; return (M.on = typeof campFeatureOn === 'function' && campFeatureOn(id));
}
const wreckPlatesAsked = () => (wreckPlatesSwitch(0, 'stagedkill') || wreckPlatesSwitch(1, 'wreckstays')) && typeof campJuiceOn === 'function' && campJuiceOn('wreckage') && !(typeof campJuiceWreckAddrOff === 'function' && campJuiceWreckAddrOff());
function wreckPlatesOn(s) { const Q = s && s.juice && s.juice.plates, p = WRECKPLATES_D.part; return !!Q && Q.on === true && !!p && !p.dead; } // (a piece that threw is switched off by the hook: the older wreckage is then drawn again)
const wreckPlatesFighter = e => !!e && e.type === 'boom' && e.team === 'alien' && !e.big && !e.pod && WRECKPLATES.not.indexOf(e.kind) < 0;
function wreckPlatesOwn(s, e) { return wreckPlatesOn(s) && wreckPlatesFighter(e) && !(typeof campJuiceStill === 'function' && campJuiceStill()); }
function wreckPlatesAt(p, age, stay, out) {
  const K = WRECKPLATES; if (!p || !(age >= 0) || (!stay && age >= K.life)) return null;
  const d = p.v * (1 - Math.exp(-K.drag * age)) / K.drag, o = out || {};
  o.x = p.x + Math.cos(p.an) * d + (p.ox || 0); o.y = p.y + Math.sin(p.an) * d + (p.oy || 0);
  if (stay) { const e = K.settle * (1 - Math.exp(-age / K.settle)); o.rot = p.ph + p.wr * e + p.sr * age + (p.kph || 0); o.flip = p.ph + p.wf * e + p.sf * age + (p.kph || 0) * 2; } // the tumble dies down to a slow turn; a kick (src/wreckstays.js) turns it again
  else { o.rot = p.ph + p.wr * age; o.flip = p.ph + p.wf * age; }
  const cf = Math.cos(o.flip); o.lit = cf > 0; o.sy = K.flat + (1 - K.flat) * Math.abs(cf); o.cf = cf;
  o.a = stay || age <= K.fade ? 1 : Math.max(0, 1 - (age - K.fade) / (K.life - K.fade));
  return o;
}
function wreckPlatesKillAt(k, age, out) {
  const o = out || {}, drift = typeof CAMP === 'object' && CAMP && CAMP.punch && CAMP.punch.kill ? +CAMP.punch.kill.drift || 0 : 0, c = isFinite(k.dir) ? drift * Math.max(0, Math.min(age, k.ms)) / 1000 : 0;
  o.x = k.x + (c ? Math.cos(k.dir) * c : 0); o.y = k.y + (c ? Math.sin(k.dir) * c : 0); return o;
}
function wreckPlatesThrow(s, x, y, n, seed, kv, u) {
  const Q = s && s.juice && s.juice.plates, K = WRECKPLATES, H = wreckPlatesHash; if (!Q || !Q.on || !Q.list.length || !isFinite(x) || !isFinite(y)) return 0;
  const now = wreckPlatesClock(s), z = typeof campJuiceUnit === 'function' ? campJuiceUnit(s) : 1, k = u > 0 ? u : 1;
  for (let i = 0; i < n; i++) {
    const p = Q.list[Q.li]; Q.li = (Q.li + 1) % Q.list.length;
    p.t0 = now; p.x = x; p.y = y; p.an = H(seed + i * 1.9) * Math.PI * 2; p.v = (K.v[0] + K.v[1] * H(seed + i * 2.7)) * (kv > 0 ? kv : 1) * k;
    p.r = Math.max((K.r[0] + K.r[1] * H(seed + i * 3.1)) * k * K.size, K.least * z);
    p.wr = K.spin[0] + K.spin[1] * H(seed + i); p.wf = K.flip[0] + K.flip[1] * H(seed + i * 5.3); p.ph = i + H(seed + i * 6.1) * 6;
    p.sr = (H(seed + i * 4.1) - 0.5) * K.slow.spin; p.sf = K.slow.flip[0] + K.slow.flip[1] * H(seed + i * 5.7);
    p.ci = (i + Q.made) % K.paint.length; p.ox = 0; p.oy = 0; p.vx = 0; p.vy = 0; p.kick = 0; p.kph = 0; p.no = Q.made++;
  }
  return n;
}
function wreckPlatesBlast(s, Q, k) { // a kill goes up: its plates are thrown from where the break carried it
  const o = wreckPlatesKillAt(k, k.ms, WRECKPLATES_K), u = k.len / WRECKPLATES.ref; k.t0 = -1e9;
  wreckPlatesThrow(s, o.x, o.y, WRECKPLATES.blast, k.seed * 7 + 4, 1, u); Q.blasts++;
  if (typeof wreckStaysBlast === 'function') wreckStaysBlast(s, k, o.x, o.y); /* THE WRECKAGE STAYS (src/wreckstays.js; switch: wreckstays): now and then a broken hull is left as well */
}
if (typeof campJuicePart === 'function') campJuicePart(WRECKPLATES_D.part = {
  id: 'wreckplates', flag: 'wreckage',
  reset(s) {
    const K = WRECKPLATES, list = [], kills = [];
    for (let i = 0; i < K.cap; i++) list.push({ t0: -1e9, x: 0, y: 0, an: 0, v: 0, r: 0, wr: 0, wf: 0, sr: 0, sf: 0, ph: 0, ci: 0, ox: 0, oy: 0, vx: 0, vy: 0, kick: 0, kph: 0, no: 0 });
    for (let i = 0; i < K.kills; i++) kills.push({ t0: -1e9, ms: 0, id: '', kind: '', x: 0, y: 0, dir: NaN, len: 22, seed: 0, pseed: 0, rot0: 0, pic: false, shed: 0, blown: false, tex: '', frame: null, sx: 1, sy: 1, orx: 0.5, ory: 0.5 });
    const Q = s.juice.plates = { on: false, stay: false, list, li: 0, kills, ki: 0, n: 0, made: 0, blasts: 0, at: -1e9, pool: wreckPlatesPool(s, 'plates', K.cap), count: { plates: 0, kills: 0 } };
    Q.on = Q.pool.live && wreckPlatesAsked();
  },
  event(s, e) {
    const Q = s.juice.plates; if (!Q || !Q.on || e.type !== 'boom' || !wreckPlatesOwn(s, e)) return;
    const now = wreckPlatesClock(s), k = Q.kills[Q.ki]; Q.ki = (Q.ki + 1) % Q.kills.length;
    if (k.t0 >= 0) wreckPlatesBlast(s, Q, k); // (more kills are breaking than are kept: the oldest goes up now)
    const sp = s.sp ? s.sp[e.id] : null, PQ = s.juice.punch, staged = typeof campPunchStaged === 'function' && campPunchStaged(s, e) && PQ && PQ.kills && PQ.kills.length > 0;
    const pk = staged ? PQ.kills[(PQ.ki - 1 + PQ.kills.length) % PQ.kills.length] : null, st = !!pk && pk.t0 === now && pk.hold === true && !!pk.K && pk.K.breakMs > 0; // the punch look's record of this kill (it heard the event first): the break's time, place and way are its own
    k.t0 = now; k.id = e.id; k.kind = e.kind || ''; k.ms = st ? pk.K.breakMs : 0; k.x = st ? pk.x : sp && typeof sp.x === 'number' ? sp.x : e.x; k.y = st ? pk.y : sp && typeof sp.y === 'number' ? sp.y : e.y; k.dir = st ? pk.dir : NaN;
    k.pseed = st ? pk.seed : 0; k.rot0 = st && pk.pic === true ? pk.rot0 || 0 : sp && typeof sp.rotation === 'number' ? sp.rotation : 0; k.pic = st && pk.pic === true; k.seed = ++Q.n; k.shed = 0; k.blown = false;
    k.len = typeof hurtKitLen === 'function' ? hurtKitLen(s, { id: e.id, kind: e.kind }) : 22;
    const ok = sp && sp._l3 !== true && sp.texture && sp.texture.key && sp.scaleX > 0; // the dead ship's own picture, for the broken hull that may be left (src/wreckstays.js)
    k.tex = ok ? sp.texture.key : ''; k.frame = ok && sp.frame && sp.frame.name !== undefined ? sp.frame.name : null; k.sx = ok ? sp.scaleX : 1; k.sy = ok && sp.scaleY > 0 ? sp.scaleY : k.sx; k.orx = ok && typeof sp.originX === 'number' ? sp.originX : 0.5; k.ory = ok && typeof sp.originY === 'number' ? sp.originY : 0.5;
    if (!(k.ms > 0)) wreckPlatesBlast(s, Q, k); // no break (the punch look is off): it goes up at once
  },
  frame(s, dt, me) {
    const Q = s.juice.plates, K = WRECKPLATES; if (!Q) return;
    const was = Q.on; Q.on = Q.pool.live && wreckPlatesAsked();
    if (!Q.on) { if (was) { for (let i = 0; i < Q.list.length; i++) Q.list[i].t0 = -1e9; for (let i = 0; i < Q.kills.length; i++) Q.kills[i].t0 = -1e9; } wreckPlatesHide(Q.pool); Q.count.plates = 0; Q.count.kills = 0; return; }
    const now = wreckPlatesClock(s), cam = s.cameras && s.cameras.main, V = cam && cam.worldView, m = K.view, o = WRECKPLATES_O, F = WRECKPLATES_D.F, N = Q.count;
    const stay = Q.stay = typeof wreckStaysOn === 'function' && wreckStaysOn(s); /* THE WRECKAGE STAYS (src/wreckstays.js): a plate does not fade */
    N.plates = 0; N.kills = 0;
    for (let i = 0; i < Q.kills.length; i++) { const k = Q.kills[i]; if (k.t0 < 0) continue; const age = now - k.t0; if (age < 0) { k.t0 = -1e9; continue; } if (age >= k.ms) wreckPlatesBlast(s, Q, k); else N.kills++; }
    if (stay && typeof wreckStaysSwing === 'function') wreckStaysSwing(s, Q, me, now); /* the plates swing out of his way (src/wreckstays.js) */
    for (let i = 0; i < Q.list.length; i++) {
      const p = Q.list[i]; if (p.t0 < 0) continue;
      const q = wreckPlatesAt(p, (now - p.t0) / 1000, stay, o); if (!q) { p.t0 = -1e9; continue; }
      N.plates++;
      if (V && V.width > 0 && (q.x < V.x - m || q.x > V.x + V.width + m || q.y < V.y - m || q.y > V.y + V.height + m)) continue;
      wreckPlatesPut(Q.pool, (q.lit ? F.lit : F.dark)[p.ci], 0xffffff, q.x, q.y, p.r * K.cell / 2 / K.R, p.r * K.cell / 2 / K.R * q.sy, q.a, q.rot, K.depth.plate);
      if (stay && typeof wreckStaysPlate === 'function') wreckStaysPlate(s, p, q, me, now); /* it catches the sun, an ember glows on it, his engine lights it (src/wreckstays.js) */
    }
    Q.at = now; wreckPlatesEnd(Q.pool);
  },
  idle(s) { const Q = s.juice && s.juice.plates; if (!Q) return; if (Q.on) { for (let i = 0; i < Q.list.length; i++) Q.list[i].t0 = -1e9; for (let i = 0; i < Q.kills.length; i++) Q.kills[i].t0 = -1e9; } Q.on = false; Q.stay = false; Q.count.plates = 0; Q.count.kills = 0; wreckPlatesHide(Q.pool); }
});
