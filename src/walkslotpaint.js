// ---------- The launch through the slot: the painter (card space-game-launch-through-the-slot; the maths and the faces are src/walkslot.js, the timeline src/walklaunchtime.js) ----------
// One 2D canvas context, one frame: the bay and the station's body as faces (back to front), the pad, the lane's lights, the soft shadow, the engine's glow on the deck, the player's own ship as solid parts, the vapour of the clamps, the shimmer in the slot.
// It is the ship's own way of painting (src/look3dpaint.js): a face is its colour mixed toward the dark by how far it turns from the light (up and to the left), a thin edge, a glow that adds light instead of covering it, and a haze with distance.
// Nothing here knows Phaser: a Node test hands it a stand-in context. The canvas is TRANSPARENT where nothing is drawn: the stars and the flight's own sky are behind it (src/walklaunchdraw.js), seen through the slot and over the station.
//   walkSlotPaint(ctx, f, o)    f: one walkLaunchFrame (f.dir -1: the ship turned half way round, for the landing); o: { plan, w, h, endPx (the pixels a ship length is at the flight's start zoom), bg (a colour or null), cr (the cruiser's launch and landing: Hale's fighter is the ship and the cruiser's own hull is the body, in the station's place: { S, mx, my, big } for wslCruiserFaces; src/walkcruiser.js) }; returns { faces, glows } for a test to count
const WSLP = { memo: {}, haze: '#050c16' };
function wslRgb(h) { return WSLP.memo[h] || (WSLP.memo[h] = h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)) : h.match(/\d+/g).map(Number)); }
function wslCol(a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; }
const wslLerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const WSLP_L = (() => { const l = WSL.light, n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();

// the colour of a face: lit by the light and by the engine's glow, then hazed by the distance
function wslShade(face, c, d, f, ctxo) {
  const base = wslRgb(face.c), dark = wslRgb('#070d18');
  const LL = ctxo.light || WSLP_L; // (a picture with its own light: the title's flank view)
  let lit = Math.max(0, face.n[0] * LL[0] + face.n[1] * LL[1] + face.n[2] * LL[2]);
  let col = face.em > 0 ? wslLerp(base, [255, 255, 255], 0.12 * face.em) : face.part !== undefined ? wslLerp(dark, base, 0.34 + 0.5 * Math.min(1, lit + 0.1)) : wslLerp(dark, base, 0.38 + 0.62 * Math.min(1, lit * 1.1 + 0.18)); // (the ship's own faces top out at about four fifths of their colour: the hull stays a hull)
  const e = ctxo.eng; // the engine's light on what stands near it: a pale blue added, less with the square of the distance
  if (e && face.em === 0 && face.part === undefined && ctxo.thrust > 0.05) { const dx = c[0] - e[0], dy = c[1] - e[1], dz = c[2] - e[2], r2 = dx * dx + dy * dy + dz * dz, k = ctxo.thrust * 0.26 / (1 + r2 * 6); col = [col[0] + 20 * k, col[1] + 70 * k, col[2] + 130 * k]; } // (a faint pale blue on what stands near the nozzles; never on the ship: it stays readable)
  if (face.bl !== undefined && face.bl < 1) col = wslLerp(wslLerp(dark, col, 0.4), col, face.bl);
  const haze = Math.min(0.78, Math.pow(Math.max(0, d - 2.2) / 17, 1.15)) * (face.em > 0 ? 0.5 : 1);
  col = wslLerp(col, wslRgb(WSLP.haze), haze);
  return wslCol([Math.min(255, col[0]), Math.min(255, col[1]), Math.min(255, col[2])]);
}

function wslDrawFace(ctx, cam, face, o, ctxo, out) {
  const p = face.p, n = p.length; let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++) { cx += p[i][0]; cy += p[i][1]; cz += p[i][2]; } const c = [cx / n, cy / n, cz / n];
  const to = [cam.C[0] - c[0], cam.C[1] - c[1], cam.C[2] - c[2]]; if (face.n[0] * to[0] + face.n[1] * to[1] + face.n[2] * to[2] <= 0) return false; // turned away
  const poly = wslClip(cam, p); if (poly.length < 3) return false;
  const q = poly.map(a => wslProject(cam, a, o.w / 2, o.h / 2)); if (q.some(a => !a)) return false;
  const dep = wslV.dot(wslV.sub(c, cam.C), cam.f);
  ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath();
  ctx.fillStyle = wslShade(face, c, dep, 0, ctxo); ctx.fill();
  if (face.e) { ctx.strokeStyle = face.e; ctx.globalAlpha = Math.max(0.12, 0.55 - dep / 40); ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; }
  if (face.ln) { ctx.strokeStyle = 'rgba(150,190,230,0.22)'; ctx.lineWidth = 1; face.ln.forEach(s => { const a = wslProject(cam, s[0], o.w / 2, o.h / 2), b = wslProject(cam, s[1], o.w / 2, o.h / 2); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }); }
  out.faces++;
  if (face.kids && face.kids.length) face.kids.forEach(k => { if (k.p) wslDrawFace(ctx, cam, k, o, ctxo, out); });
  return true;
}
function wslGlow(ctx, cam, p, r, rgb, a, o, out, sy, maxPx) { // a soft light that adds: r in L, rgb '47,180,255', a 0..1; sy squashes it (a pool of light on the deck is wide and low)
  const q = wslProject(cam, p, o.w / 2, o.h / 2); if (!q) return; let R = WSL.F * r / q[2]; if (maxPx && R > maxPx) { R = maxPx; a *= 0.85; } if (R < 0.6 || R > 4000 || a <= 0.003) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(q[0], q[1]); if (sy && sy !== 1) ctx.scale(1, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(' + rgb + ',' + Math.min(1, a) + ')'); g.addColorStop(0.35, 'rgba(' + rgb + ',' + Math.min(1, a) * 0.4 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.restore(); out.glows++;
}
function wslSortDraw(ctx, cam, faces, o, ctxo, out) {
  const keyed = faces.map(f => { const p = f.p, n = p.length; let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { x += p[i][0]; y += p[i][1]; z += p[i][2]; } return { f, d: wslV.dot(wslV.sub([x / n, y / n, z / n], cam.C), cam.f) + (f.bias || 0) }; });
  keyed.sort((a, b) => b.d - a.d); keyed.forEach(k => wslDrawFace(ctx, cam, k.f, o, ctxo, out));
}

function walkSlotPaint(ctx, f, o) {
  o = Object.assign({ w: 1280, h: 720, endPx: 110, bg: null }, o || {});
  const out = { faces: 0, glows: 0 }, B = WALKLAUNCH.bay, S = wslSlot(), K = WSL.col, cm = f.cam, e = cm.e, dEnd = wslEndDist(o.endPx);
  const dist = cm.dist0 + (dEnd - cm.dist0) * e, cam = wslCam(cm.T, cm.theta, cm.phi, dist), plan = o.plan || walkLaunchPlan(f.form);
  ctx.clearRect(0, 0, o.w, o.h); if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, o.w, o.h); }
  const x = f.x, z = f.z, thrust = f.thrust, d = f.dir === -1 ? -1 : 1, ctxo = { eng: [x - 0.52 * d, 0, z + 0.06], thrust }; // f.dir -1: the ship is turned half way round about its height (the landing flies nose first INTO the slot): its engines, flame and shadow are on the +x side
  const inside = cam.C[0] < B.slot, cr = o.cr || null, kind = cr ? 'fighter' : undefined, decal = !!(o.sheets && o.sheets.length && cm.theta >= WALKLAUNCH.decalTheta);
  // the station's body from outside (after the slot), then the bay's inside while the eye is in it
  if (o.bodies && o.bodies.length) wslBodies(ctx, cam, o.bodies, o, out); else wslPlanet(ctx, cam, f, o, out);
  if (inside) wslSortDraw(ctx, cam, wslBayFaces(B), o, ctxo, out); else if (cr) { if (!decal) wslSortDraw(ctx, cam, wslCruiserFaces(f.cjoin !== undefined ? f.cjoin : (f.join || 0), cr), o, ctxo, out); /* (her own hull: the flight's picture of her takes over as a sheet from the lift's high half) */ } else if (!(f.join >= 1 && o.sheets && o.sheets.some(S => S.station))) wslSortDraw(ctx, cam, wslStationFaces(f.t * 1000, o.join ? Object.assign({ e: f.join || 0 }, o.join) : null), o, ctxo, out); // (joined: the flight's own picture of the station takes over from the model when it has come down to its size)
  // the pad and its clamps, the lane's lights, the lights round the slot
  if (inside) {
    const pad = wslPadFaces(f.clamp); wslSortDraw(ctx, cam, pad, o, ctxo, out);
    const br = 0.7 + 0.3 * Math.sin(f.t * 5);
    wslLights().forEach((l, i) => { if (l[0] > f.wake) return; const near = l[0] > B.slot - 3.2, a = (near ? 0.95 : 0.85) * (0.6 + 0.4 * Math.sin(f.t * 6 - l[0] * 2.2)); wslGlow(ctx, cam, [l[0], l[1], 0.012], 0.11, near ? '255,180,84' : '120,215,255', a, o, out, 0.5); });
    wslSlotRing().forEach(p => wslGlow(ctx, cam, p, 0.09, '255,180,84', 0.55 * br, o, out));
    // the slot's open dark: a pale light in it that is brightest as the ship's nose goes through
    const nose = x + 0.5 - B.slot, shim = Math.max(0, 1 - Math.abs(nose - 0.15) / 0.55), q = wslProject(cam, [B.slot + 0.2, 0, S.top / 2], o.w / 2, o.h / 2);
    if (q && shim > 0.01) { const R = Math.min(170, WSL.F * 0.9 / q[2]); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); g.addColorStop(0, 'rgba(210,240,255,' + (0.28 * shim) + ')'); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R); ctx.restore(); out.glows++; }
    // the engine's pool of light on the deck behind and under the ship, and the vapour of the clamps
    wslGlow(ctx, cam, [x - 0.7, 0, 0.01], 0.4 + 0.3 * thrust, '47,180,255', 0.04 + 0.1 * thrust, o, out, 0.45);
    const since = plan.clamp == null ? -1 : f.t - plan.clamp;
    if (since >= 0 && since < 2.2) for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, k = (i * 0.618) % 1, age = since - k * 0.12; if (age < 0) continue; const px = plan.pad - 0.4 + (i % 4) * 0.28, py = sd * (0.14 + age * (0.45 + 0.4 * k)), r = 0.07 + age * 0.22, a = Math.max(0, 0.34 - age * 0.17); wslGlow(ctx, cam, [px - age * 0.1, py, 0.05 + age * 0.08], r, '190,215,240', a, o, out, 0.8); }
  }
  // the shadow of the ship on the deck: its top parts thrown down along the light, soft; it separates from the ship as the ship rises
  if (inside && z > 0.001 && x - 0.5 < B.slot) {
    const sh = wslShipFaces(kind).filter(q => q.n[2] === 1 && q.part !== undefined && q.part < 4), lx = -WSL.light[0] / WSL.light[2], ly = -WSL.light[1] / WSL.light[2];
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.34)'; try { ctx.filter = 'blur(3px)'; } catch (err) { /* a canvas without filters draws it hard */ }
    sh.forEach(q => { /* the shadow ends at the deck's edge, the station's outer face */ const pts = q.p.map(a => wslProject(cam, [Math.min(B.slot, x + d * a[0] + lx * (a[2] + z)), d * a[1] + ly * (a[2] + z), 0.004], o.w / 2, o.h / 2)); if (pts.some(a => !a)) return; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); });
    ctx.restore();
  }
  // the ship: solid parts of the design while the camera is low; from nearly overhead (the height angle past 66 degrees) the GAME'S OWN picture of it, as a flat sheet laid in the ship's plane (the flight's own sprite: its panel lines, running lights, outline, engine), so that at the top-down end it is the very picture the flight draws and the hand-over cannot be seen
  if (decal) o.sheets.forEach(S => { if (S.station && !cr && !(f.join >= 1)) return; wslSheet(ctx, cam, S, x, o, out); }); else {
  const ship = wslShipFaces(kind).map(q => ({ p: q.p.map(a => [d * a[0] + x, d * a[1], a[2] + z]), n: [d * q.n[0], d * q.n[1], q.n[2]], c: q.c, e: q.e, em: q.em, ln: q.ln, bias: 0, part: q.part }));
  wslSortDraw(ctx, cam, ship, o, ctxo, out);
  // the engines: two nozzles aft, a glow that grows with the thrust, a long soft flame, and its halo
  const en = cr ? { x: 0.47, y: 0.118 } : { x: 0.5, y: 0.022 };  // (the nozzles: the cruiser's two close together aft; Hale's out on his twin pods)
  [-1, 1].forEach(sd => { const E = [x - en.x * d, sd * en.y, z + 0.06]; wslGlow(ctx, cam, E, 0.03 + 0.03 * thrust, '230,245,255', 0.34 + 0.2 * thrust, o, out, 1, 7); wslGlow(ctx, cam, [E[0] - 0.04 * d, E[1], E[2]], 0.08 + 0.08 * thrust, '47,180,255', 0.16 + 0.18 * thrust, o, out, 1, 16); }); // (a glow is a small bright core: it never covers the hull)
  wslGlow(ctx, cam, [x - (0.6 + 0.15 * thrust) * d, 0, z + 0.06], 0.16 + 0.24 * thrust, '47,180,255', 0.05 + 0.08 * thrust, o, out, 1, 34);
  }
  return out;
}

function wslPlanet(ctx, cam, f, o, out) { // the planet the station turns above: a big lit disc far off, ahead and below the horizon, in the sky (a direction, no distance): it is in view while the camera looks along the flight and slides out of it as the camera comes over
  const D = wslV.norm([0.8, -0.38, -0.42]), df = wslV.dot(D, cam.f); if (df < 0.12) return;
  const sx = o.w / 2 + WSL.F * wslV.dot(D, cam.r) / df, sy = o.h / 2 - WSL.F * wslV.dot(D, cam.u) / df, R = Math.min(2600, WSL.F * Math.tan(0.42) / Math.max(0.35, df));
  if (sx < -R || sx > o.w + R || sy < -R || sy > o.h + R) return;
  ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.clip();
  const g = ctx.createRadialGradient(sx - R * 0.45, sy - R * 0.42, R * 0.05, sx, sy, R); g.addColorStop(0, '#6aa8e8'); g.addColorStop(0.35, '#2a5fa8'); g.addColorStop(0.75, '#0f2a52'); g.addColorStop(1, '#040a16');
  ctx.fillStyle = g; ctx.fillRect(sx - R, sy - R, 2 * R, 2 * R);
  const c = ctx.createRadialGradient(sx - R * 0.2, sy - R * 0.1, R * 0.1, sx - R * 0.2, sy - R * 0.1, R * 0.8); c.addColorStop(0, 'rgba(255,255,255,0.1)'); c.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(sx - R * 0.2, sy - R * 0.1, R * 0.7, R * 0.22, -0.35, 0, 7); ctx.fill();   // a band of cloud
  ctx.restore();
  const h = ctx.createRadialGradient(sx, sy, R * 0.97, sx, sy, R * 1.07); h.addColorStop(0, 'rgba(120,190,255,0.28)'); h.addColorStop(1, 'rgba(120,190,255,0)'); ctx.save(); ctx.fillStyle = h; ctx.beginPath(); ctx.arc(sx, sy, R * 1.07, 0, 7); ctx.fill(); ctx.restore(); out.glows++; // the thin light of its air
}

function wslBodies(ctx, cam, bodies, o, out) { // the places of the mission's own sky: each the flight's own picture of a body (its texture), a disc standing at its place, its size and its colour: { img, sx, sy, sw, sh (the part of the picture), x, y (L from the ship's end place), r (L) }
  bodies.forEach(b => { const q = wslProject(cam, [b.x, b.y, 0], o.w / 2, o.h / 2); if (!q) return; const R = WSL.F * b.r / q[2]; if (!(R > 0.5) || R > 4000 || q[0] < -R || q[0] > o.w + R || q[1] < -R || q[1] > o.h + R) return; ctx.drawImage(b.img, b.sx, b.sy, b.sw, b.sh, q[0] - R, q[1] - R, 2 * R, 2 * R); out.faces++; });
}
function wslSheet(ctx, cam, S, x, o, out) { // a ship of the flight as its own picture laid flat in the plane: S { img, sx, sy, sw, sh (the picture's part), wL, hL (its size, L), ox, oy (its origin, 0..1), dx, dy (L from the cruiser's place), rot (rad), alpha, me (the cruiser: it stands at x, where the picture's ship is) }; three corners projected, one affine map (seamless; near overhead it is exact)
  const c = Math.cos(S.rot || 0), n = Math.sin(S.rot || 0), bx = S.abs ? S.ax : S.me ? x : x + (S.dx || 0), by = S.abs ? S.ay : S.me ? 0 : (S.dy || 0); // (abs: a place in the picture's own L, the cruiser launch's: everything is laid out from the cruiser, not from the ship)
  const P = (u, v) => { const a = (u - S.ox) * S.wL, b = (v - S.oy) * S.hL; return wslProject(cam, [bx + a * c - b * n, by + a * n + b * c, 0.02], o.w / 2, o.h / 2); }, tl = P(0, 0), tr = P(1, 0), bl = P(0, 1); if (!tl || !tr || !bl) return;
  ctx.save(); if (S.alpha !== undefined && S.alpha < 1) ctx.globalAlpha = S.alpha; ctx.setTransform((tr[0] - tl[0]) / S.sw, (tr[1] - tl[1]) / S.sw, (bl[0] - tl[0]) / S.sh, (bl[1] - tl[1]) / S.sh, tl[0], tl[1]); ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, 0, 0, S.sw, S.sh); ctx.restore(); out.faces++;
}
