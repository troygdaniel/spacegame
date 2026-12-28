// ---------- The 3D-from-above look for Troy's own ships: the painter and the scene's hook (card space-game-look3d-build; the cloud's mock-ups, docs/look3d-mockups.html: the painter is theirs, ported) ----------
// Every picture is canvas shapes, redrawn each frame: no 3D engine, no model, no image file. A hull part is filled with a band of light across its width (a highlight, the metal's tone, a dark edge); in a turn the hull is drawn
// narrower (it rolls), the highlight slides to the raised side, the low side goes dark and the raised parts (canopy, bridge, fins) shift over the hull; a soft shadow is cast a little down and to the right (farther as a fighter
// climbs off the deck); the engine flare grows with thrust, the exhaust trails and bends away from a turn, the flaps on the wings move with the stick; a few scuffs and panel lines; on the Sloop the deck's centre line, two lights that
// blink in turn, the three berths, and the fighters at home on them. The tables and the maths are src/look3d.js; this file draws them.
//   look3dPaint(ctx, S, o)        the cloud's painter, for one ship into a 2D context: S a design (L3D.designs), o { x, y (the middle of the hull), rot, L (px), roll, thrust, turn, t (ms), alt, sh (the shadow: look3dShadow), head (the ship's heading on the screen, which the parked ones' shadows turn back by), parked ([designs]), lit ({ launch, land }) }
//   look3dFrame(ctx, kind, st, o) clears a ship's canvas and paints it: the size and the middle of the hull from look3dSize
//   look3dSync(scene, u, sp, F)   once a ship a frame from the scene's sync() (src/campaignscene.js), after the flat look: with ?look3d=1 one of Troy's ships takes a canvas of its own as its picture (key l3d-<id>), is stepped and repainted;
//                                 the sprite is the same sprite (the same place, heading and scale, so the hit circles, the least sizes and the far view's signal shapes stay as they are); without the switch, nothing
//   look3dSweep(scene)            after the ships' pass: the canvases of ships that are gone are given back
// The look is for the near view only: far out, where a ship is its signal shape (src/shiplookglyph.js), the flat look keeps it.
const L3DP = { hexMemo: {}, mixMemo: new Map(), zero: { x: 0, y: 0, blur: 2, alpha: 0.5 }, blue: { a: '47,180,255', b: '110,210,255', n: '190,235,255' } }; // blue: the colour of his engines (the flame, its glow, the lit nozzle); a design with an `rgb` of its own has its pilot's (src/fighters4.js)
function l3dHex(h) { return L3DP.hexMemo[h] || (L3DP.hexMemo[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16))); }
function l3dMix(a, b, t) { // a colour of the two, t of the way to b; remembered (the same few come back every frame)
  const q = Math.round(t * 200) / 200, k = a + b + q; let v = L3DP.mixMemo.get(k);
  if (v === undefined) { const A = l3dHex(a), B = l3dHex(b); v = 'rgb(' + A.map((c, i) => Math.round(c + (B[i] - c) * q)).join(',') + ')'; if (L3DP.mixMemo.size > 4000) L3DP.mixMemo.clear(); L3DP.mixMemo.set(k, v); }
  return v;
}
function l3dRnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function l3dPath(ctx, P, side, smooth) { // one side of a mirrored part: y times side
  const n = P.length; ctx.beginPath();
  if (!smooth) { for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](P[i][0], P[i][1] * side); ctx.closePath(); return; }
  ctx.moveTo(P[0][0], P[0][1] * side);
  for (let i = 1; i < n - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1] * side, mx, my * side); }
  ctx.lineTo(P[n - 1][0], P[n - 1][1] * side); ctx.closePath();
}
const l3dSides = part => part.raw ? [1] : part.one ? [part.one] : [1, -1];
function l3dBand(ctx, base, w, roll, flat) { // the light across the hull's width: the highlight slides to the raised side as she rolls
  if (flat) return l3dMix(base, '#000000', 0.08);
  const g = ctx.createLinearGradient(0, -w, 0, w), s = Math.sin(roll), hl = Math.max(0.12, Math.min(0.88, 0.4 - 0.34 * s));
  g.addColorStop(0, l3dMix(base, '#000000', 0.5 + 0.25 * Math.max(0, -s)));
  g.addColorStop(Math.max(0.02, hl - 0.22), l3dMix(base, '#000000', 0.1));
  g.addColorStop(hl, l3dMix(base, '#ffffff', 0.55));
  g.addColorStop(Math.min(0.98, hl + 0.22), l3dMix(base, '#000000', 0.12));
  g.addColorStop(1, l3dMix(base, '#000000', 0.5 + 0.25 * Math.max(0, s)));
  return g;
}
function l3dSilhouette(ctx, S, roll) { S.parts.forEach(q => l3dSides(q).forEach(sd => { ctx.save(); ctx.translate(0, q.h * Math.sin(roll) * 0.1); l3dPath(ctx, q.p, sd, q.s); ctx.fill(); ctx.restore(); })); }
function look3dPaint(ctx, S, o) {
  const L = o.L, roll = o.roll || 0, th = o.thrust || 0, turn = o.turn || 0, t = o.t || 0, E = S.rgb || L3DP.blue, k0 = Math.cos(roll), k = Math.abs(k0) < 0.12 ? (k0 < 0 ? -0.12 : 0.12) : k0, under = k0 < 0, C = L3D.C; // (under: rolled past a quarter turn, only in ace flight (src/aceflightlook.js): the belly, no canopy, no stripes; never thinner than a sliver)
  // the soft shadow: the outline drawn far off the canvas, its blurred shadow thrown back to where it belongs (the offset is in the canvas's own frame: the picture turns with the ship, the light does not, look3dShadow)
  if (o.shadow !== false) {
    const sh = o.sh || L3DP.zero;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,' + sh.alpha + ')'; ctx.shadowBlur = sh.blur; ctx.shadowOffsetX = 20000 + sh.x; ctx.shadowOffsetY = sh.y;
    ctx.translate(o.x - 20000, o.y); ctx.rotate(o.rot || 0); ctx.scale(L, L * k); ctx.fillStyle = '#000'; l3dSilhouette(ctx, S, roll); ctx.restore();
  }
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
  // exhaust: a trail that bends away from the turn, then the flare at each nozzle
  // (o.fl: the flame that answers the stick, src/campflame.js, for the fighter he flies: its own length, width and flicker, a halo and a white core on the boost, a puff where it went out; null: the flame of before, to the number)
  const F = o.fl || null, tv = F ? (F.on ? Math.min(1, F.l3) : 0) : th, gk = F ? Math.min(1, F.l3 / 0.2) : 1;
  S.engines.forEach((e, ei) => (e[1] === 0 ? [1] : [1, -1]).forEach(sd => {
    const ex = e[0] * L, ey = e[1] * sd * L * k, r = e[2] * L, rw = F ? r * F.wid : r, fl = F ? campFlameFlick(t, ei * 2 + (sd > 0 ? 0 : 1), F.flick) / (1 + F.flick) : 0.85 + 0.15 * Math.sin(t / 37 + sd * 2 + e[0] * 9), len = (F ? 0.85 * F.l3 : 0.1 + 0.75 * th) * L * (S.big ? 0.5 : 1) * fl, bend = typeof campTurnJetsOn === 'function' && campTurnJetsOn() ? 0 : -turn * len * 0.45; // (the flame stays straight while the turn jets show the turn: src/campturnjets.js)
    if (tv > 0.05) for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9; ctx.beginPath(); ctx.moveTo(ex - len * 1.6 * a, ey + bend * a * a * 2.2); ctx.lineTo(ex - len * 1.6 * b, ey + bend * b * b * 2.2); ctx.strokeStyle = 'rgba(' + E.a + ',' + (0.3 * tv * (1 - a)) + ')'; ctx.lineWidth = rw * 1.5 * (1 - a * 0.7); ctx.lineCap = 'round'; ctx.stroke(); }
    if (!F || F.on) {
      if (F && F.glow > 0) { ctx.fillStyle = 'rgba(' + E.b + ',' + (F.haloA * F.glow) + ')'; ctx.beginPath(); ctx.moveTo(ex, ey - rw * F.haloW); ctx.quadraticCurveTo(ex - len * 0.55, ey + bend * 0.3 - rw * F.haloW * 0.8, ex - len * F.haloL, ey + bend * 0.6); ctx.quadraticCurveTo(ex - len * 0.55, ey + bend * 0.3 + rw * F.haloW * 0.8, ex, ey + rw * F.haloW); ctx.fill(); }
      const g = ctx.createLinearGradient(ex, 0, ex - len, 0); g.addColorStop(0, 'rgba(255,255,255,' + (0.5 + 0.5 * tv) + ')'); g.addColorStop(0.25, 'rgba(' + E.a + ',' + (0.45 + 0.4 * tv) + ')'); g.addColorStop(1, 'rgba(' + E.a + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex, ey - rw * 0.9); ctx.quadraticCurveTo(ex - len * 0.5, ey + bend * 0.3 - rw * 0.7, ex - len, ey + bend * 0.6); ctx.quadraticCurveTo(ex - len * 0.5, ey + bend * 0.3 + rw * 0.7, ex, ey + rw * 0.9); ctx.fill();
      if (F && F.hot > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * F.hot) + ')'; ctx.beginPath(); ctx.moveTo(ex, ey - rw * 0.4); ctx.quadraticCurveTo(ex - len * 0.3, ey + bend * 0.15 - rw * 0.3, ex - len * 0.6, ey + bend * 0.3); ctx.quadraticCurveTo(ex - len * 0.3, ey + bend * 0.15 + rw * 0.3, ex, ey + rw * 0.4); ctx.fill(); }
    }
    const gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * (2.2 + 2 * tv)); gg.addColorStop(0, 'rgba(' + E.b + ',' + ((0.25 + 0.4 * tv) * gk) + ')'); gg.addColorStop(1, 'rgba(' + E.a + ',0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ex, ey, r * (2.2 + 2 * tv), 0, 7); ctx.fill();
    if (F && F.puffA > 0) { ctx.fillStyle = 'rgba(' + E.n + ',' + F.puffA + ')'; ctx.beginPath(); ctx.arc(ex - F.puffBack * L, ey, Math.max(0.5, F.puffR * L), 0, 7); ctx.fill(); }
  }));
  ctx.scale(L, L * k);
  // flaps: the trailing edge of each wing; the one on the inside of the turn goes up (short and light), the other down (long and dark)
  if (!under) (S.flaps || []).forEach(f => [1, -1].forEach(sd => {
    const d = turn * sd, len = 0.03 * (1 + 0.7 * d); ctx.save(); ctx.translate(0, 0.2 * Math.sin(roll) * 0.1);
    ctx.beginPath(); ctx.moveTo(f[0], f[1] * sd); ctx.lineTo(f[2], f[3] * sd); ctx.lineTo(f[2] - len, f[3] * sd); ctx.lineTo(f[0] - len, f[1] * sd); ctx.closePath();
    ctx.fillStyle = l3dMix(C.metalDk, d > 0 ? '#000000' : '#ffffff', Math.min(0.6, Math.abs(d) * 0.6)); ctx.fill(); ctx.restore();
  }));
  const rr = l3dRnd(S.seed);
  S.parts.forEach(q => under && q.flat ? null : l3dSides(q).forEach(sd => {
    ctx.save(); ctx.translate(0, q.h * Math.sin(roll) * 0.1); l3dPath(ctx, q.p, sd, q.s);
    ctx.fillStyle = l3dBand(ctx, q.c, S.w, roll, q.flat); ctx.fill(); ctx.lineWidth = Math.max(0.006, 0.9 / L); ctx.strokeStyle = 'rgba(5,8,14,.85)'; ctx.stroke();
    if (!q.flat) { // worn metal: a few scuffs, kept inside the part
      ctx.clip(); for (let i = 0; i < 3; i++) { const x = (rr() - 0.5) * 0.8, y = rr() * S.w * sd, l = 0.02 + rr() * 0.04; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l, y + (rr() - 0.5) * 0.01); ctx.strokeStyle = rr() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(10,16,28,.3)'; ctx.lineWidth = 0.004 + rr() * 0.004; ctx.stroke(); }
    }
    ctx.restore();
  }));
  // panel lines
  ctx.save(); ctx.translate(0, 0.5 * Math.sin(roll) * 0.1); ctx.strokeStyle = 'rgba(10,16,28,.42)'; ctx.lineWidth = Math.max(0.004, 0.6 / L);
  (S.lines || []).forEach(l => (l[1] === 0 && l[3] === 0 ? [1] : [1, -1]).forEach(sd => { ctx.beginPath(); ctx.moveTo(l[0], l[1] * sd); ctx.lineTo(l[2], l[3] * sd); ctx.stroke(); }));
  ctx.restore();
  // nozzles
  S.engines.forEach(e => (e[1] === 0 ? [1] : [1, -1]).forEach(sd => { ctx.fillStyle = '#0b1220'; ctx.beginPath(); ctx.ellipse(e[0] + e[2] * 0.3, e[1] * sd, e[2] * 0.7, e[2], 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(' + E.n + ',' + (0.35 + 0.6 * tv) + ')'; ctx.beginPath(); ctx.ellipse(e[0], e[1] * sd, e[2] * 0.4, e[2] * 0.72, 0, 0, 7); ctx.fill(); }));
  // the deck: its centre line, three berths, two lights that blink in turn (bright, both, while the wing leaves or comes home); the fighters at home on it
  if (S.deck) {
    const D = S.deck, lit = o.lit || { launch: 0, land: 0 }, busy = Math.max(lit.launch || 0, lit.land || 0);
    ctx.save(); ctx.translate(0, 0.45 * Math.sin(roll) * 0.1); ctx.rotate(D.rot || 0);
    ctx.strokeStyle = 'rgba(207,230,255,.55)'; ctx.lineWidth = 0.004; ctx.setLineDash([0.02, 0.016]); ctx.beginPath(); ctx.moveTo(D.x0, D.y); ctx.lineTo(D.x1, D.y); ctx.stroke(); ctx.setLineDash([]);
    [0, 1].forEach(i => { const on = Math.floor(t / 500) % 2 === i, a = Math.max(on ? 0.95 : 0.25, busy * 0.95); ctx.fillStyle = 'rgba(207,230,255,' + a + ')'; ctx.beginPath(); ctx.arc(i ? D.x1 : D.x0, D.y, 0.006 * (1 + busy * 0.5), 0, 7); ctx.fill(); });
    ctx.restore();
    D.spots.forEach(sp => { ctx.save(); ctx.translate(sp[0], sp[1] + 0.45 * Math.sin(roll) * 0.1); ctx.strokeStyle = 'rgba(207,230,255,.3)'; ctx.lineWidth = 0.003; ctx.beginPath(); ctx.arc(0, 0, 0.03, 0, 7); ctx.stroke(); ctx.restore(); });
  }
  // glass: the canopy or the bridge windows, with a glint that slides as she rolls
  const G = S.canopy || S.bridge; if (G && !under) { ctx.save(); ctx.translate(0, (S.canopy ? 0.7 : 1) * Math.sin(roll) * 0.1); ctx.fillStyle = S.glass || C.glass; ctx.beginPath(); ctx.ellipse(G[0], G[1], G[2], G[3], 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(190,230,255,.75)'; ctx.beginPath(); ctx.ellipse(G[0] + G[2] * 0.25, G[1] - G[3] * (0.25 + 0.5 * Math.sin(roll)), G[2] * 0.45, G[3] * 0.28, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
  // the fighters parked on the deck (drawn after the hull, in the hull's frame)
  if (S.deck && o.parked) { const D2 = S.deck; D2.spots.forEach((sp, i) => { if (o.parked[i]) { const c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), px = sp[0] * L, py = (sp[1] + 0.45 * Math.sin(roll) * 0.1) * L * k; look3dPaint(ctx, o.parked[i], { x: o.x + px * c - py * s, y: o.y + px * s + py * c, rot: (o.rot || 0) + (D2.rot || 0) + (D2.park || 0), L: L * L3D_FIGHTER_BERTH, roll, thrust: 0, t, alt: 0, sh: look3dShadow(o.head || 0, 0, L * L3D_FIGHTER_BERTH, false) }); } }); }
}
function look3dFrame(ctx, kind, st, o) { // a ship's canvas, cleared and painted: o { t, alt, sh, parked, lit }, st the ship's state (look3dStep)
  const S = (o && o.design) || L3D.designs[kind], z = look3dSize(kind, o && o.bakeL); // (o.bakeL: a bigger picture while the docking plays close, src/docksharp.js) // (o.design: a pilot's own paint on the kind's hull, src/camppilotlooks.js)
  if (kind !== 'carrier' && typeof campBodyFrame === 'function' && campBodyFrame(ctx, S, z, st, o || {})) return z; // ace flight: a fighter is a solid shape (src/aceflightbody.js)
  ctx.clearRect(0, 0, z.w, z.h);
  look3dPaint(ctx, S, { x: z.px, y: z.py, rot: 0, L: z.L, roll: st.roll || 0, thrust: st.thrust === undefined ? L3D.idle : st.thrust, turn: st.turn || 0, t: o.t || 0, alt: o.alt === undefined ? 1 : o.alt, sh: o.sh, fl: (o && o.fl) || null, head: o.head || 0, parked: o.parked || null, lit: o.lit || null });
  return z;
}

// ---- the scene's hook ----
function look3dCanvas(scene, key, z) { // a canvas texture for one ship, made once: { tex, ctx, z }
  const S = look3dL3(scene);
  let c = S.cv[key];
  if (c) return c;
  if (!scene.textures || typeof scene.textures.createCanvas !== 'function') return null;
  if (scene.textures.exists && scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, z.w, z.h); if (!tex) return null;
  c = S.cv[key] = { tex, ctx: tex.getContext(), z, key };
  return c;
}
function look3dL3(scene) { return scene._l3 || (scene._l3 = { st: {}, cv: {}, n: 0, born: {}, ghosts: [] }); }
function look3dEvent(scene, e) { // the scene's events: a LAUNCH (a ship leaves the deck): it is now that it climbs (a pilot that was out at the start never had one, so he is up: born null); a DOCK (a fighter lands): it is carried on as a ghost, from where it vanished, round astern and onto its berth
  if (!look3dOn() || !scene || !e || !scene.camp) return;
  const S = look3dL3(scene), C = scene.camp;
  if (e.type === 'launch') { (S.born || (S.born = {}))[e.id] = C.t; return; }
  if (e.type !== 'dock') return;
  const u = C.by && C.by[e.id] || (S.st[e.id] && S.st[e.id].last), c = C.carrier, csp = scene.sp && c ? scene.sp[c.id] : null; // (the sim has already dropped a docked ship: the look kept its last place, st.last)
  if (!u || (u.kind !== undefined && u.kind !== 'fighter') || (!C.by || !C.by[e.id]) && !(S.st[e.id] && S.st[e.id].last) || !c || !(c.hp > 0) || (csp && csp._fz === true) || S.ghosts.some(g => g.id === e.id)) return;
  const cs = Math.cos(c.rot), sn = Math.sin(c.rot), dx = u.x - c.x, dy = u.y - c.y, n = Math.max(1, Math.min(3, (C.bay ? C.bay.fighters | 0 : 0) + (C.repairs ? C.repairs.length : 0))), L = look3dLen();
  S.ghosts.push({ id: e.id, t0: C.t, from: { x: dx * cs + dy * sn, y: -dx * sn + dy * cs, rot: look3dWrap(u.rot - c.rot) }, berth: [L3D.designs.carrier.deck.spots[n - 1][0] * L, 0], sp: null, key: 'l3d-ghost-' + e.id, dz: (S.st[e.id] && S.st[e.id].dz) || null });
}
function look3dGhosts(scene) { // once a frame: the ghosts of landing fighters, placed along their path and painted; one that has arrived is given back (the berth then shows the parked fighter)
  const S = scene && scene._l3, C = scene && scene.camp; if (!S || !S.ghosts || !S.ghosts.length || !C) return;
  const c = C.carrier, on = look3dOn() && c && c.hp > 0, z = look3dSize('fighter');
  S.ghosts = S.ghosts.filter(g => {
    const p = on ? (C.t - g.t0) / L3D.land.ms : 1;
    if (p >= 1 || p < 0) { if (g.sp) g.sp.destroy(); delete S.cv[g.key]; if (scene.textures && scene.textures.exists && scene.textures.exists(g.key)) scene.textures.remove(g.key); return false; }
    if (!g.sp) { const cv = look3dCanvas(scene, g.key, z); if (!cv) return false; g.cv = cv; g.sp = scene.add.image(c.x, c.y, g.key).setDepth(5.2).setOrigin(z.px / z.w, z.py / z.h); }
    const cam = scene.cameras && scene.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, kc = look3dLeastK('carrier', zoom), kf = look3dLeastK('fighter', zoom); // the cruiser and the pilot are drawn up at this zoom (the least size): the path is her frame's, so it is drawn up with her
    const q = look3dLandPath(p, g.from, g.berth, look3dLen()), cs = Math.cos(c.rot), sn = Math.sin(c.rot), rot = c.rot + q.rot, bk = look3dBerthK(kc, kf), qx = q.x * kc, qy = q.y * kc;
    look3dFrame(g.cv.ctx, 'fighter', { roll: 0, thrust: 0.25 + 0.4 * q.alt, turn: 0 }, { t: C.t, alt: q.alt, head: rot, sh: look3dShadow(rot, q.alt, z.L, false), design: g.dz }); g.cv.tex.refresh();
    g.sp.setPosition(c.x + qx * cs - qy * sn, c.y + qx * sn + qy * cs).setRotation(rot).setScale((look3dLiveK('fighter') / (L3D.bake.fighter || 4)) * kf * (bk + (1 - bk) * q.alt));
    return true;
  });
}
function look3dState(scene, u) { // a ship's state, made the first time it is seen: born is when it left the deck (a launch event), else null (up)
  const S = look3dL3(scene), b = S.born && S.born[u.id];
  return S.st[u.id] || (S.st[u.id] = { born: b === undefined ? null : b, at: -1, rot: null });
}
// the stick's thrust as the exhaust shows it (card space-game-night-critic2-12dec): his own key is all or nothing (1 or 0, as before). While a FLEET ORDER flies Hale for him (Q 1, 3, 4, C, X: src/campfleetq.js writes his stick)
// the thrust it writes is a SHARE, and a share of a hundredth lit the whole flame: on the last of the way home the share crossed zero dozens of times and the exhaust stood half lit and trembling for two seconds with
// the engine all but off; and in his place, the engine still, his exhaust was shorter than his wingmen's at the same speed. Now on the way the exhaust shows the share itself, and in his place it is worked out from
// his speed as the wingmen's is (null). The picture only: nothing of the stick or the flight is written. L3DAUTO.on false: as before.
const L3DAUTO = { on: true };
function look3dPush(C, fly) { // PURE: fly the flown fighter's stick (null: not the ship he flies); 0 to 1, or null for "from the speed"
  if (!fly) return null;
  const S = C && C.fq;
  if (L3DAUTO.on && typeof campClickOrdFlying === 'function' && campClickOrdFlying(C)) return null; // a click order flies him as a pilot of the wing flies: his exhaust is worked out from his speed, as theirs is (src/campclickord.js)
  if (L3DAUTO.on && S && S.home && S.wrote !== '' && S.wrote !== undefined) return S.fly && S.fly.hold ? null : Math.max(0, Math.min(1, +fly.thrust || 0));
  if (C && C.cockpit && C.cockpit.fbb) return 1; // the flip and burn (src/campflipburn.js): DOWN held, tail-first, the main engine is lit though UP is not
  return fly.thrust > 0 ? 1 : 0;
}
function look3dSync(scene, u, sp, F) {
  const own = look3dOn() && look3dOwn(u) && !!scene.camp && !(typeof paintShipsWears === 'function' && paintShipsWears(scene, u, sp)); /* (a ship that wears its painted picture is not this look's: src/paintships.js) */
  if (own) look3dState(scene, u).seen = scene._l3.n; // (seen in this pass: look3dSweep gives back what was not)
  if (!own) { // off or not his: the flat look's picture (his ships keep the 3D look at every zoom now: the least size, card space-game-look3d-min-size)
    if (sp._l3) { // today's picture first (its texture, tint and scale), so the sprite is never left on the canvas the sweep gives back (bug day 1 Dec 2026: Settings > 3D look OFF in flight, with the flat-cut look off too, threw on the next frame); then the flat-cut look chooses again
      sp._l3 = false; sp.setOrigin(0.5, 0.5);
      if (typeof scene.texOf === 'function') { const look = (typeof campLookOf === 'function' ? campLookOf(u.kind) : null) || { scale: 1 }; sp.setTexture(scene.texOf(u.kind)); if (look.tint && sp.setTint) sp.setTint(look.tint); else if (sp.clearTint) sp.clearTint(); sp.setScale(look.scale * (sp._k > 1 ? sp._k : 1)); }
      if (typeof slookSync === 'function') { sp._sl = ''; slookSync(scene, u, sp, F); } // (slookSync only chooses again when its key changes: forget it, so it does)
    }
    return;
  }
  const C = scene.camp, S = scene._l3, kind = u.kind, dk = look3dDKind(kind, u, C), big = typeof dockSharpPick === 'function' ? dockSharpPick(scene, u, sp, dk) : null, key = 'l3d-' + u.id + (big ? big.tag : ''), z = look3dSize(dk, big ? big.L : 0), cv = look3dCanvas(scene, key, z), st = S.st[u.id]; // (big: while the launch or the docking plays close the picture is painted at the size it is shown, src/docksharp.js; null: today's)
  if (!cv) return;
  const now = scene.time && scene.time.now !== undefined ? scene.time.now : (typeof performance !== 'undefined' ? performance.now() : 0);
  if (st.at !== now) { // one step a frame, however many times the scene asks
    const dt = st.at < 0 ? 16.7 : now - st.at, fly = C.cockpit && C.cockpit.id === u.id ? C.cockpit.input : null, speed = Math.hypot(u.vx || 0, u.vy || 0);
    look3dStep(st, { rot: u.rot, turnMax: u.turn, speed, vmax: u.vmax, push: look3dPush(C, fly), steer: fly ? fly.turn : null, boost: fly ? !!fly.boost : speed > (u.vmax || 1) * 1.02 }, dt);
    st.at = now;
  }
  let alt = 1; const bp = scene.bayPlay, o = { t: bp ? bp.t * 1000 : C.t, head: u.rot }; // (the launch and the docking from the stern, src/rearbaydraw.js: its own clock for the lights and flames, and the height of each fighter as it climbs out or comes down)
  if (kind === 'fighter') {
    const c = C.carrier, recall = !!((u.order && u.order.type === 'recall') || u.repair);
    alt = look3dAlt({ age: st.born === null ? null : C.t - st.born, dist: c ? Math.hypot(u.x - c.x, u.y - c.y) : null, dock: CAMP.bay.dockAt, recall });
    if (bp && bp.alt && bp.alt[u.id] !== undefined) alt = bp.alt[u.id];
    o.sh = look3dShadow(u.rot, alt, z.L, false); st.last = { x: u.x, y: u.y, rot: u.rot, kind: 'fighter' }; // (where it was last seen: the sim drops a docked ship before the scene hears of it)
  } else if (kind !== 'carrier') { // (the story's escort: in flight, the fighter's picture, nothing parked on it)
    o.sh = look3dShadow(u.rot, alt, z.L, false);
  } else {
    const n = Math.max(0, Math.min(3, (C.bay ? C.bay.fighters | 0 : 0) + (C.launchQ ? C.launchQ.length : 0) + (C.repairs ? C.repairs.length : 0) - (S.ghosts ? S.ghosts.length : 0))); // (the ones still queued to leave are on their berths; a fighter still landing is not yet on its)
    o.parked = n && !(bp && typeof rbDeckShut === 'function' && rbDeckShut()) ? new Array(n).fill(L3D.designs.fighter) : null; /* (the launch and the docking at the bow's lifts: the pilots aboard are down inside her, under shut hatches, src/rearbay.js) */ o.lit = typeof campBayLight === 'function' ? campBayLight(C, scene.bayAt || { launch: -1e9, land: -1e9 }) : null;
    o.sh = look3dShadow(u.rot, 0.2, z.L, true);
  }
  o.alt = alt;
  o.fl = typeof campFlameL3 === 'function' ? campFlameL3(C, u, st, C.cockpit && C.cockpit.id === u.id ? C.cockpit.input : null, o.t) : null; // the flame that answers the stick, for the fighter he flies (src/campflamedraw.js, CAMP.flags.flame; the picture only); null: the flame of before
  st.dz = o.design = kind === 'fighter' && dk === 'fighter' && typeof campPilotLooksDesign === 'function' ? campPilotLooksDesign(u, L3D.designs.fighter) : null; // Noor's and Pim's own paint (src/camppilotlooks.js; null: the kind's own picture, as before)
  if (kind === 'fighter' && typeof fighters4Design === 'function') { const f4 = fighters4Design(C, u); if (f4) st.dz = o.design = f4; } // round 4: each pilot's own ship (src/fighters4.js; Hale's too, at the size his ship has)
  if (typeof campAceLookRoll === 'function') campAceLookRoll(scene, u, st, o); // a fighter that flies itself rolls right round (src/aceflightlook.js; switch: aceflight)
  if (big) { o.bakeL = big.L; o.sh = dockSharpShadow(big, o, kind === 'carrier'); }
  if (!big || dockSharpDue(big, cv, kind, now)) { look3dFrame(cv.ctx, dk, st, o); if (typeof cineShipsPaint === 'function') cineShipsPaint(scene, u, cv.ctx, z, false); /* (the cinematic look lights the painted hull: src/cineships.js) */ cv.tex.refresh(); }
  if (!sp._l3 || sp.texture.key !== key) { sp._l3 = true; sp.setTexture(key); sp.clearTint(); sp.setOrigin(z.px / z.w, z.py / z.h); }
  if (typeof dockSharpSwap === 'function') dockSharpSwap(scene, u, key); // (sp._sl stays the flat look's key: slookSync then leaves the texture alone)
  // THE LEAST SIZE (card space-game-look3d-min-size): zoomed out his ship is drawn up so its hull is at least look3d's 40 px (a pilot) or 110 px (the cruiser) long; the Campaign's own least-size rule is overridden for his ships only (the picture only: the hit circles, the sim and the turrets' places are the sim's)
  const cam = scene.cameras && scene.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, k = look3dLeastK(dk, zoom), kc = kind === 'carrier' ? k : look3dLeastK('carrier', zoom); sp._k = k;
  const bk = look3dBerthK(kc, k), up = kind === 'fighter' ? (typeof dockSharpUp === 'function' ? dockSharpUp(bp, u, bk, alt, kc, k) : bk + (1 - bk) * alt) : 1; // a fighter on the deck is drawn at the berth's size (the mock's parked fighters: 0.085 of the cruiser, drawn up with her) and grows to its own as it climbs; a landing one shrinks back. Only the picture
  sp._ls = look3dLiveK(kind) * (dk === 'guard' && kind === 'fighter' ? M1STORY.hale.k * (CAMP.hale && CAMP.hale.size > 0 ? CAMP.hale.size : 1) : 1) / (big ? big.bake : (L3D.bake[dk] || 3)); // the hull is the table's length (CAMP.size), the picture baked at the 2 Dec one
  sp.setScale(sp._ls * k * up);
  if (kind === 'fighter' && st.born !== null && C.carrier && kc > 1) { // a pilot leaving: the cruiser is drawn up, so her third berth is farther from her middle than the sim's mouth; he starts on the drawn berth and comes onto his true place as he climbs
    const age = look3dClamp((C.t - st.born) / L3D.alt.climb, 0, 1), m = look3dMouth(), cs = Math.cos(C.carrier.rot), sn = Math.sin(C.carrier.rot), f = (kc - 1) * (1 - age * age * (3 - 2 * age));
    if (f > 0) sp.setPosition(u.x + (m[0] * cs - m[1] * sn) * f, u.y + (m[0] * sn + m[1] * cs) * f);
  }
}
function look3dSweep(scene) { // the canvases of the ships that are gone are given back: called after the ships' pass (a ship the sim no longer has; a look that is off gives them all back); and the landing fighters are carried on (look3dGhosts)
  const S = scene && scene._l3; if (!S) return;
  look3dGhosts(scene);
  const C = scene.camp, on = look3dOn();
  Object.keys(S.st).forEach(id => {
    const u = C && C.by ? C.by[id] : null;
    if (on && u && u.hp > 0 && !u.docked) return;
    delete S.st[id]; if (S.born) delete S.born[id]; const c = S.cv['l3d-' + id]; if (c) { delete S.cv['l3d-' + id]; if (scene.textures && scene.textures.remove) scene.textures.remove(c.key); }
  });
}
