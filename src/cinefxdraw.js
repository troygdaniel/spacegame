// ---------- CINEMATIC BLASTS AND SHOTS: the picture (Troy, 27 Dec 2026: look B of the sampler; the rules, the palette and THE LIGHTS LIST are src/cinefx.js) ----------
// One piece of the feel hook (src/campjuice.js: reset, every sim event, once a frame), loaded AFTER every other piece so the few hooks the other pieces call (below) have all been asked before its frame ends.
// HOW IT DRAWS: one small atlas ('cinefx-atlas', made once for the page: soft and hard round lights, the bolts, the glass of the shield) and two pools of plain Images made as they are first
// needed and used again every frame, up to CINEFX.caps: the lights (ADD, over the ships) and the smoke (the plain blend). Every effect is a record of a fixed ring made at the reset and is drawn
// as a function of its age and its seed, as the sampler does it (no particle keeps a state; nothing is made per frame). Thin rings, arcs and trails go on the pieces' shared Graphics.
// THE PICTURE ONLY: the sim's events, the ships' and the shots' places are read; nothing of the sim is written and none of its random numbers is read. The shake and the hit-pause stay the game's.
// The clock is the look's own (campMomentsNow: the battle's; a pause holds every blast still). Reduced motion: no white flash, no flare, no ring, nothing that flies or flickers.
// THE HOOKS in other files (each one line, each asks cineFxOn first; with the switch off each answers "not me" and the old picture is drawn):
//   src/campaignscene.js    cineFxBullet(scene, im, b, kb)     a shot's picture: a soft streak with a bright core, by who fired and what it is (bolt, turret, bomb, volley, lock)
//   src/campblastdraw.js    cineFxBlastAt(s, x, y, R, kind, big)   a staged kill goes up (the punch look says when); its thin ring is left out (ours is drawn)
//   src/camppunchdraw.js    cineFxOn(s)                        his gun's tongue, the shots' tails, the hostiles' muzzle discs and the kill's discs and rings are left out
//   src/campjuicemuzzle.js, src/campjuicetracer.js   cineFxOn(s)   his muzzle star and his tracer are left out (the bolt and the flash are ours)
//   src/campsparksdraw.js   cineFxSpark(...), cineFxSparksHull(...)   a spark and what his hull shows (the lesson's pulse, held ring, dotted line and words are kept)
//   src/campbubbledraw.js   cineFxBubble(...)                  his shield: a faint glass sphere, the sun's rim, a ripple at a hit, a shimmer on a mend or an overcharge
//   cineFxOn(s)             is the piece on, alive and able to draw on this scene
const CINEFXD = { m: false, m0: 0, m1: 0, m2: null, tex: 'cinefx-atlas', cell: 96, cols: 10, ct: null, ctx: null, next: 0, F: { soft: null, glass: null, hard: {}, hardInt: {}, bolt: [{}, {}, {}, {}, {}] }, ints: {}, part: null, on: false, A: {}, B: {}, kinds: { bolt: 0, turret: 1, bomb: 2, volley: 3, lock: 4 }, depth: { add: 7.63, smoke: 6.95 } };
const cineFxInt = c => ((c[0] & 255) << 16) | ((c[1] & 255) << 8) | (c[2] & 255);
function cineFxPalInt(name) { const I = CINEFXD.ints, v = I[name]; if (v !== undefined) return v; return (I[name] = cineFxInt(cineFxPal(name))); }
const cineFxCss = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
function cineFxAtlas(s) { // the atlas, made once for the page; null where no canvas can be made (a stand-in scene: the piece then draws nothing and hooks nothing)
  const T = s && s.textures, D = CINEFXD; if (!T || typeof T.exists !== 'function' || typeof T.createCanvas !== 'function') return null;
  if (D.ct && T.exists(D.tex)) return D.ct;
  if (T.exists(D.tex) && typeof T.remove === 'function') T.remove(D.tex);
  const n = CINEFX.caps.cells, rows = Math.ceil(n / D.cols), ct = T.createCanvas(D.tex, D.cols * D.cell, rows * D.cell), x = ct && typeof ct.getContext === 'function' ? ct.getContext() : null;
  if (!x || typeof x.createRadialGradient !== 'function' || typeof ct.add !== 'function') return null;
  for (let i = 0; i < n; i++) ct.add('c' + i, 0, (i % D.cols) * D.cell, Math.floor(i / D.cols) * D.cell, D.cell, D.cell);
  D.ct = ct; D.ctx = x; D.next = 0; D.F = { soft: null, glass: null, hard: {}, hardInt: {}, bolt: [{}, {}, {}, {}, {}] };
  D.F.soft = cineFxCell(c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48), w = [255, 255, 255]; g.addColorStop(0, cineFxCss(w, 0.85)); g.addColorStop(0.25, cineFxCss(w, 0.5)); g.addColorStop(0.55, cineFxCss(w, 0.17)); g.addColorStop(0.8, cineFxCss(w, 0.04)); g.addColorStop(1, cineFxCss(w, 0)); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
  D.F.glass = cineFxCell(c => { const g = c.createRadialGradient(48, 48, 48 * 0.5, 48, 48, 47), w = [255, 255, 255]; g.addColorStop(0, cineFxCss(w, 0)); g.addColorStop(0.62, cineFxCss(w, 0.2)); g.addColorStop(0.9, cineFxCss(w, 1)); g.addColorStop(1, cineFxCss(w, 0)); c.fillStyle = g; c.beginPath(); c.arc(48, 48, 47, 0, Math.PI * 2); c.fill(); });
  return ct;
}
function cineFxCell(draw) { // the next free cell of the atlas, drawn once: its frame's name ('c0' when the atlas is full: a plain soft light)
  const D = CINEFXD; if (!D.ct || D.next >= CINEFX.caps.cells) return 'c0';
  const i = D.next++, c = D.ctx; c.save(); c.setTransform(1, 0, 0, 1, (i % D.cols) * D.cell, Math.floor(i / D.cols) * D.cell); c.clearRect(0, 0, D.cell, D.cell); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; draw(c); c.restore();
  if (typeof D.ct.refresh === 'function') D.ct.refresh();
  return 'c' + i;
}
function cineFxHardDraw(c, col) { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48), m = [col[0] + (255 - col[0]) * 0.6, col[1] + (255 - col[1]) * 0.6, col[2] + (255 - col[2]) * 0.6]; g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.1, cineFxCss(m, 0.95)); g.addColorStop(0.28, cineFxCss(col, 0.55)); g.addColorStop(0.55, cineFxCss(col, 0.16)); g.addColorStop(0.8, cineFxCss(col, 0.04)); g.addColorStop(1, cineFxCss(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }
function cineFxHard(name) { const H = CINEFXD.F.hard, f = H[name]; if (f) return f; const col = cineFxPal(name); return (H[name] = cineFxCell(c => cineFxHardDraw(c, col))); } // a light with a white core, in a colour of the palette
function cineFxHardInt(v) { const H = CINEFXD.F.hardInt, f = H[v]; if (f) return f; const col = [(v >> 16) & 255, (v >> 8) & 255, v & 255]; return (H[v] = cineFxCell(c => cineFxHardDraw(c, col))); } // the same, in a shot's own colour
function cineFxBoltFrame(v, ki) { // a bolt: the hard light of its colour (stretched by the picture into a streak) and its bright core; a bomb is a fat hot ball, a volley's core is gold
  const B = CINEFXD.F.bolt[ki] || CINEFXD.F.bolt[0], f = B[v]; if (f) return f; const col = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  return (B[v] = cineFxCell(c => {
    cineFxHardDraw(c, col);
    if (ki === 2) { const g = c.createRadialGradient(62, 48, 0, 62, 48, 26); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,236,200,0.9)'); g.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = g; c.fillRect(30, 16, 64, 64); return; }
    const y0 = 40, h = 16, x0 = 42, x1 = 85, g = c.createLinearGradient(x0, 0, x1, 0), core = ki === 3 ? '255,240,200' : '255,255,255';
    g.addColorStop(0, 'rgba(' + core + ',0)'); g.addColorStop(0.3, 'rgba(' + core + ',0.95)'); g.addColorStop(1, 'rgba(' + core + ',0.95)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - h / 2, y0); c.arc(x1 - h / 2, y0 + h / 2, h / 2, -Math.PI / 2, Math.PI / 2); c.lineTo(x0, y0 + h); c.closePath(); c.fill();
  }));
}
function cineFxOnNow() { const D = CINEFXD, F = typeof CAMP === 'object' && CAMP ? CAMP.flags : null, a = F ? F.cinefx : undefined, b = F ? F.cinema : undefined, q = typeof location === 'object' && location ? location.search : ''; if (D.m0 === a && D.m1 === b && D.m2 === q) return D.m; D.m0 = a; D.m1 = b; D.m2 = q; return (D.m = cineFxOnRule()); } // the switch, asked again only when a flag or the address changed
function cineFxOn(s) { const Q = s && s.juice && s.juice.cinefx, D = CINEFXD; return !!Q && Q.live === true && D.on === true && !!D.part && !D.part.dead; }
function cineFxClock(s) { return typeof campPunchClock === 'function' ? campPunchClock(s) : s && s.camp ? s.camp.t : 0; }
// ---- the two pools ----
function cineFxDg(Q, fr, tint, x, y, rx, ry, a, rot) { // one light: the frame, its tint (0xffffff: as drawn), its place, its half sizes, its strength, its turn
  if (!(a > 0.004) || !(rx > 0) || !(ry > 0)) return;
  const m = rx > ry ? rx : ry; if (x + m < Q.vx0 || x - m > Q.vx1 || y + m < Q.vy0 || y - m > Q.vy1) return;
  let im = Q.ims[Q.n];
  if (!im) { if (Q.n >= CINEFX.caps.add) { Q.over++; return; } im = Q.s.add.image(0, 0, CINEFXD.tex, 'c0').setDepth(CINEFXD.depth.add).setBlendMode('ADD'); im._f = 'c0'; im._t = 0xffffff; Q.ims.push(im); }
  Q.n++;
  if (im._f !== fr) { im.setFrame(fr); im._f = fr; }
  if (im._t !== tint) { im.setTint(tint); im._t = tint; }
  im.x = x; im.y = y; im.scaleX = rx / 48; im.scaleY = ry / 48; im.rotation = rot || 0; im.alpha = a > 1 ? 1 : a; im.visible = true;
}
function cineFxSmoke(Q, x, y, r, a) {
  if (!(a > 0.004) || !(r > 0) || x + r < Q.vx0 || x - r > Q.vx1 || y + r < Q.vy0 || y - r > Q.vy1) return;
  let im = Q.smk[Q.sn];
  if (!im) { if (Q.sn >= CINEFX.caps.smoke) return; im = Q.s.add.image(0, 0, CINEFXD.tex, CINEFXD.F.soft).setDepth(CINEFXD.depth.smoke).setTint(cineFxPalInt('smoke')); Q.smk.push(im); }
  Q.sn++; im.x = x; im.y = y; im.scaleX = im.scaleY = r / 48; im.alpha = a > 1 ? 1 : a; im.visible = true;
}
function cineFxSweep(Q) { // the end of a frame: what was not asked for this frame is hidden
  for (let i = Q.n; i < Q.last; i++) Q.ims[i].visible = false; Q.last = Q.n; Q.count.ims = Q.n; Q.n = 0;
  for (let i = Q.sn; i < Q.slast; i++) Q.smk[i].visible = false; Q.slast = Q.sn; Q.count.smk = Q.sn; Q.sn = 0;
}
function cineFxQuiet(s, Q) { if (!Q) return; Q.n = 0; Q.sn = 0; cineFxSweep(Q); if (Q.any) { for (let i = 0; i < Q.booms.length; i++) Q.booms[i].t0 = -1e9; for (let i = 0; i < Q.hits.length; i++) Q.hits[i].t0 = -1e9; for (let i = 0; i < Q.muz.length; i++) Q.muz[i].t0 = -1e9; for (let i = 0; i < Q.picks.length; i++) Q.picks[i] = -1e9; Q.glow = 0; Q.any = false; cineFxLightsOff(); } }
// ---- what an event makes ----
function cineFxHalfLen(s, e) { const sp = s.sp && e && e.id !== undefined ? s.sp[e.id] : null; if (sp && sp._l3 !== true && sp.displayWidth > 0) return Math.max(sp.displayWidth, sp.displayHeight || 0) / 2; const k = e && typeof CAMP === 'object' && CAMP.size && CAMP.size[e.kind]; return k && k.len > 0 ? k.len / 2 : e && e.big ? 60 : 14; }
function cineFxBoom(s, Q, x, y, R, cls, zSet, flare) { // a blast: R the dead ship's half length (world px), cls its class; zSet: a blast with a size of its own (a missile's, a torpedo's)
  if (!Q || !isFinite(x) || !isFinite(y)) return null;
  const now = cineFxClock(s), e = Q.booms[Q.bi]; Q.bi = (Q.bi + 1) % Q.booms.length;
  e.t0 = now; e.x = x; e.y = y; e.z = zSet > 0 ? zSet : cineFxBoomSize(R, cls); { const cz = s.cameras && s.cameras.main ? s.cameras.main.zoom : 1, top = CINEFX.boom.screen / (cz > 0 ? cz : 1); if (e.z > top) e.z = Math.max(1, top); } /* (never more than `screen` sampler sizes ON THE SCREEN: a mothership going up beside him close in would white the whole view out) */ e.cls = cls | 0; e.seed = 1 + (++Q.seed * 37) % 997; e.still = campJuiceStill(); e.flare = !!flare && !e.still; Q.any = true; Q.made++;
  const B = CINEFX.boom; cineFxLight(x, y, cineFxPal('amber'), (B.light[e.cls] || 1) * (e.still ? 0.5 : 1) * Math.min(1.5, e.z), B.lightMs, B.lightRad * e.z, now);
  return e;
}
function cineFxSx(Q, id) { for (let i = 0; i < Q.sx.length; i++) if (Q.sx[i].id === id) return Q.sx[i].size; return -1; }
function cineFxBlastAt(s, x, y, R, kind, big) { // from campBlastAt: a kill the punch look staged goes up now, where the break carried it (a blast that names its kind was heard as the sim's own event)
  const Q = s && s.juice && s.juice.cinefx; if (!Q || kind || !cineFxOn(s)) return false;
  const now = cineFxClock(s); let best = null, bd = 320 * 320;
  for (let i = 0; i < Q.pend.length; i++) { const p = Q.pend[i]; if (p.used || now - p.t > 3000 || now < p.t) continue; const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = p; } }
  if (best) { best.used = true; cineFxBoom(s, Q, x, y, best.R, cineFxClass(best.kind, best.big, cineFxSx(Q, best.id)), 0, true); }
  else cineFxBoom(s, Q, x, y, R, cineFxClass('', big, -1), 0, true);
  return true;
}
// ---- one blast at its age (the sampler's boomB) ----
function cineFxBoomDraw(Q, g, e, now, zu, low) {
  const t = (now - e.t0) / 1000; if (!(t >= 0) || t > CINEFX.boom.ms / 1000) { e.t0 = -1e9; return; }
  const z = e.z, x = e.x, y = e.y, far = 420 * z; if (x + far < Q.vx0 || x - far > Q.vx1 || y + far < Q.vy0 || y - far > Q.vy1) return;
  const F = CINEFXD.F, P = cineFxPt, TAU = Math.PI * 2, S = e.seed, W = 0xffffff; let i;
  Q.count.booms++;
  for (i = 0; i < 7; i++) { const st = t - 0.12 - i * 0.03; if (st <= 0 || t > 2.7) continue; const an = P(S, i, 21) * TAU, d = (18 + 46 * P(S, i, 22)) * z * (1 - Math.exp(-1.6 * st)), r = (16 + 44 * (1 - Math.exp(-1.2 * st))) * z * (0.7 + 0.6 * P(S, i, 23));
    cineFxSmoke(Q, x + Math.cos(an) * d, y + Math.sin(an) * d, r, 0.5 * cineFxSmooth(0, 0.35, st) * Math.pow(1 - t / 2.7, 1.5)); }
  if (t < 2.6) { const ag = Math.pow(1 - t / 2.6, 2); cineFxDg(Q, F.soft, cineFxPalInt('amber'), x, y, (95 + 30 * t) * z, (95 + 30 * t) * z, 0.4 * ag, 0); cineFxDg(Q, F.soft, cineFxPalInt('teal'), x, y, (170 + 40 * t) * z, (170 + 40 * t) * z, 0.14 * ag, 0); }
  if (e.still) { if (t < 1.2) { const a = Math.pow(1 - t / 1.2, 2); cineFxDg(Q, F.soft, cineFxPalInt('fireRed'), x, y, 70 * z, 70 * z, 0.55 * a, 0); cineFxDg(Q, F.soft, cineFxPalInt('fireHot'), x, y, 34 * z, 34 * z, 0.5 * a, 0); } return; } // reduced motion: a glow that fades and its smoke; nothing flashes, flies or flickers
  const hot = cineFxHard('fireHot'), red = cineFxPalInt('fireRed');
  for (i = 0; i < 6; i++) { if (t > 0.95) break; const a3 = P(S, i, 41) * TAU, off = z * 26 * (1 - Math.exp(-3 * t)) * (0.4 + P(S, i, 42)), rr = z * (20 + 62 * (1 - Math.exp(-4.2 * t))) * (0.55 + 0.45 * P(S, i, 43)), al = Math.pow(1 - t / 0.95, 2), bx = x + Math.cos(a3) * off, by = y + Math.sin(a3) * off;
    cineFxDg(Q, hot, W, bx, by, rr, rr, al * Math.max(0, 1 - t / 0.45), 0); cineFxDg(Q, F.soft, red, bx, by, rr * 1.15, rr * 1.15, al * 0.8, 0); }
  const A = cineFxFlash(t, z, false, CINEFXD.A); if (A.a > 0) cineFxDg(Q, cineFxHard('flash'), W, x, y, A.r, A.r, A.a, 0);
  if (e.flare && t < 0.7) { const sa = Math.pow(1 - t / 0.7, 2), rx = 330 * z * (0.7 + 0.5 * t);
    cineFxDg(Q, cineFxHard('flare'), W, x, y, rx, rx * 0.045, sa * 0.9, 0); cineFxDg(Q, cineFxHard('flareWarm'), W, x, y, 110 * z * 0.03, 110 * z, sa * 0.5, 0);
    if (!low) { const gx = Q.mx - x, gy = Q.my - y; cineFxDg(Q, F.soft, cineFxPalInt('ghost0'), x + gx * 0.55, y + gy * 0.55, 16 * z, 16 * z, sa * 0.2, 0); cineFxDg(Q, F.soft, cineFxPalInt('ghost1'), x + gx * 1.25, y + gy * 1.25, 30 * z, 30 * z, sa * 0.2, 0); cineFxDg(Q, F.soft, cineFxPalInt('ghost2'), x + gx * 1.75, y + gy * 1.75, 12 * z, 12 * z, sa * 0.2, 0); cineFxDg(Q, F.soft, cineFxPalInt('ghost3'), x + gx * 2.3, y + gy * 2.3, 44 * z, 44 * z, sa * 0.2, 0); } }
  if (g && typeof g.strokeCircle === 'function') { const R = cineFxRing(t, z, CINEFXD.A); if (R.a > 0) { g.lineStyle(7 * zu, cineFxPalInt('ringWide'), R.a * 0.06); g.strokeCircle(x, y, R.r); g.lineStyle(1.4 * zu, cineFxPalInt('ring'), R.a * 0.5); g.strokeCircle(x, y, R.r); } }
  const em = cineFxHard('ember'), ep = cineFxHard('emberPale'), n = low ? 19 : 38;
  for (i = 0; i < n; i++) { const life = 0.8 + 1.5 * P(S, i, 53); if (t > life) continue; const a5 = P(S, i, 51) * TAU, sv = (30 + 250 * Math.pow(P(S, i, 52), 1.6)) * z, d5 = sv * (1 - Math.exp(-1.7 * t)) / 1.7, f5 = 1 - t / life, tw = 0.7 + 0.3 * Math.sin(t * 30 + i), r5 = zu * (2.2 + 3.2 * f5) * (z > 1.6 ? 1.3 : 1);
    cineFxDg(Q, i % 3 ? em : ep, W, x + Math.cos(a5) * d5, y + Math.sin(a5) * d5 + 6 * t * t, r5, r5, f5 * tw, 0); }
}
// ---- the shots ----
function cineFxShotInt(b) { // the colour the game gives this shot (your fire, hostile fire, a neutral's): kept, so friend and foe read as they did
  if (typeof slookShotKey === 'function' && slookShotKey(b) && typeof slookFireColor === 'function' && typeof slookShotSide === 'function') return slookInt(slookFireColor(slookShotSide(b)));
  const T = typeof CAMP_SHOT === 'object' && CAMP_SHOT ? CAMP_SHOT : null;
  return b.team === 'earth' ? (T && T.earth) || 0x7df0c0 : b.team === 'neutral' ? (T && T.neutral) || 0x9fb3c8 : b.fac === 'pirate' ? (T && T.pirate) || 0xffb347 : 0xff5a6a;
}
function cineFxKindInt(v, kind) { if (kind !== 'turret') return v; const t = cineFxPal('turret'), k = 0.45; return cineFxInt([((v >> 16) & 255) * (1 - k) + t[0] * k, ((v >> 8) & 255) * (1 - k) + t[1] * k, (v & 255) * (1 - k) + t[2] * k]); } // the cruiser's guns: her side's colour, paler and bluer
function cineFxBullet(s, im, b, kb) { // from the scene's shot loop, after its own picture is set: true when the shot is drawn our way
  const Q = s && s.juice && s.juice.cinefx, C = s && s.camp, kind = Q && C && cineFxOn(s) ? cineFxBoltKind(b, C.by ? C.by[b.from] : null) : null;
  if (!kind) { if (im._cfx) { im._cfx = 0; im.setBlendMode('NORMAL'); im.setOrigin(0.5, 0.5); im.setAlpha(1); } return false; }
  const ki = CINEFXD.kinds[kind], v = cineFxKindInt(cineFxShotInt(b), kind), t0 = Q.born.get(b), now = cineFxClock(s), A = cineFxBoltSpec(kind, t0 === undefined ? 0.008 : (now - t0) / 1000 + 0.012, CINEFXD.B), z = campJuiceUnit(s) * (kb > 1 ? Math.sqrt(kb) : 1);
  im.setTexture(CINEFXD.tex, cineFxBoltFrame(v, ki)); im.setOrigin(0.8, 0.5); if (!im._cfx) { im._cfx = 1; im.setBlendMode('ADD'); } if (typeof im.clearTint === 'function') im.clearTint();
  im.setScale(A.len * 1.25 * z / 96, A.w * 2 * z / 96); im.setAlpha(0.95);
  return true;
}
// ---- the sparks (asked by src/campsparksdraw.js for each spark, in place of its diamond, halo and trail) ----
function cineFxTrail(Q, id) { let free = null; for (let i = 0; i < Q.tr.length; i++) { const T = Q.tr[i]; if (T.id === id) { if (T.seen < Q.f - 1) T.n = 0; T.seen = Q.f; return T; } /* (not seen last frame: a spark that stopped and is pulled again, or a new one under an old number: its trail starts over) */ if (!free && T.seen < Q.f - 1) free = T; } if (free) { free.id = id; free.n = 0; free.seen = Q.f; } return free; }
function cineFxSpark(s, g, p, r, x, y, z, still, feed) { // r: its half size now, world px (the lesson's beat and its own breathing are already in it)
  const Q = s && s.juice && s.juice.cinefx; if (!Q || !cineFxOn(s)) return false;
  const K = CINEFX.spark, F = CINEFXD.F, k = r / (4.2 * z), pull = p.st === 'pull';
  if (pull && !still && g) { const T = cineFxTrail(Q, p.id); if (T) { const m = CINEFX.caps.trail * 2; if (T.n >= m) { T.pts.copyWithin(0, 2, m); T.n = m - 2; } T.pts[T.n] = x; T.pts[T.n + 1] = y; T.n += 2;
    const n = T.n / 2; for (let i = 1; i < n; i++) { const f = i / (n - 1 || 1), x0 = T.pts[i * 2 - 2], y0 = T.pts[i * 2 - 1], x1 = T.pts[i * 2], y1 = T.pts[i * 2 + 1];
      g.lineStyle(K.trail[0] * z * (0.3 + 0.7 * f), cineFxPalInt('goldTrail'), K.trail[1] * f * f); g.lineBetween(x0, y0, x1, y1); g.lineStyle(K.trail[2] * z * (0.3 + 0.7 * f), cineFxPalInt('pale'), K.trail[3] * f * f); g.lineBetween(x0, y0, x1, y1); } } }
  cineFxDg(Q, F.soft, cineFxPalInt('goldSoft'), x, y, K.halo * z * k, K.halo * z * k, 0.5, 0);
  cineFxDg(Q, cineFxHard('gold'), 0xffffff, x, y, K.core * z * k, K.core * z * k, 1, 0);
  if (g && typeof g.fillTriangle === 'function') { const d = K.dot * z * k; g.fillStyle(cineFxPalInt('sparkCore'), 0.95); g.fillTriangle(x, y - d * 1.25, x + d, y, x, y + d * 1.25); g.fillTriangle(x, y - d * 1.25, x - d, y, x, y + d * 1.25); }
  if (feed && p.st === 'hold' && g && typeof g.strokeCircle === 'function') { g.lineStyle(1.1 * z, cineFxPalInt('pale'), 0.55); g.strokeCircle(x, y, r + 7 * z); } // HELD: it stands still in a thin steady ring (the lesson reads it)
  return true;
}
function cineFxSparksHull(s, g, me, Q0, st, now, z, still) { // what his hull shows while sparks come in: the pull's faint ring, a thin gold ring that swells with each one taken, the overcharge
  const Q = s && s.juice && s.juice.cinefx; if (!Q || !g || !me || typeof CAMPSPD !== 'object' || typeof g.strokeCircle !== 'function') return false;
  const D = CAMPSPD, G = D.glow, hr = typeof campSparksHull === 'function' ? campSparksHull(s, me) : (me.r || 6) * 2, gl = Q0.glow * Math.exp(-(now - Q0.glowAt) / G.ms), gold = cineFxPalInt('gold');
  if (st.pulled > 0 && !still && typeof CAMPSP === 'object') { g.lineStyle(1 * z, gold, 0.16); g.strokeCircle(me.x, me.y, CAMPSP.range - (now * 0.2) % CAMPSP.range); }
  if (gl > 0.02 || st.pulled > 0) { const a = Math.min(1, gl), R = hr + (G.r + G.grow * Math.min(1, gl / G.most)) * z; g.lineStyle(4 * z, gold, 0.05 + 0.1 * a); g.strokeCircle(me.x, me.y, R); g.lineStyle(1.2 * z, cineFxPalInt('pale'), 0.2 + 0.35 * a); g.strokeCircle(me.x, me.y, R);
    cineFxDg(Q, CINEFXD.F.soft, cineFxPalInt('goldSoft'), me.x, me.y, R * 1.7, R * 1.7, 0.16 * a, 0); }
  const b = 1 - (now - Q0.bubbleAt) / D.bubble.ms; Q.mend = b > 0 ? b : 0; Q.overK = st.over > 0.01 ? st.over : 0; Q.mendAt = Q.f;
  if (!(typeof campBubbleOwns === 'function' && campBubbleOwns(s.camp, me, me.id))) { // no bubble piece to shimmer: the top-up and the overcharge are shown here
    const R = hr + D.bubble.r * z; if (b > 0) cineFxDg(Q, CINEFXD.F.glass, cineFxPalInt('shield'), me.x, me.y, R, R, 0.7 * b, 0);
    if (st.over > 0.01) { g.lineStyle(1.3 * z, cineFxPalInt('pale'), 0.3 + 0.5 * st.over); g.strokeCircle(me.x, me.y, R + 5 * z); } }
  return true;
}
// ---- his shield (asked by src/campbubbledraw.js in place of its steady ring and its hit arcs, while he has some shield) ----
function cineFxArc(g, x, y, R, a0, a1) { if (typeof g.beginPath === 'function' && typeof g.arc === 'function' && typeof g.strokePath === 'function') { g.beginPath(); g.arc(x, y, R, a0, a1, false); g.strokePath(); } else if (typeof campBubbleRingDraw === 'function') campBubbleRingDraw(g, x, y, R, a0, a1, 12); }
function cineFxBubble(s, g, me, x, y, R, col, frac, V, now, still, z) {
  const Q = s && s.juice && s.juice.cinefx; if (!Q || !g || !cineFxOn(s) || !(frac > 0)) return false;
  const K = CINEFX.shield, F = CINEFXD.F, C = s.camp, sun = cineFxSun(), sa = Math.atan2(sun[1], sun[0]), B = typeof CAMP === 'object' && CAMP.bubble ? CAMP.bubble : null;
  let f = 0; // how lit it is now: a hit, a near miss, a mend, the overcharge
  for (let i = 0; i < V.hits.length; i++) { const h = V.hits[i], q = (now - h.t0) / K.ripMs; if (h.hull || !(q >= 0) || q >= 1) continue; if (1 - q > f) f = 1 - q; }
  const M = s.juice.miss, near = M && M.streaks && M.streaks.length ? M.streaks[M.streaks.length - 1] : null, nq = near ? (C.t - near.t0) / 260 : 2; if (nq >= 0 && nq < 1 && 0.35 * (1 - nq) > f) f = 0.35 * (1 - nq);
  const fresh = Q.mendAt >= Q.f - 1, mend = fresh ? Q.mend : 0, over = fresh ? Q.overK : 0, shim = Math.min(1, mend * K.mend / 0.35 + over * K.over) * (still ? 1 : 0.75 + 0.25 * Math.sin(now * 0.012));
  const lit = Math.min(1, f + shim * 0.6), Rg = R * 1.04;
  cineFxDg(Q, F.glass, col, x, y, Rg, Rg, (K.rim[0] + K.rim[1] * lit) * (0.45 + 0.55 * frac), 0); // the glass: faint, its rim a little brighter; thinner as the shield runs down
  if (mend > 0.02 || over > 0.02) cineFxDg(Q, F.glass, cineFxPalInt(over > 0.02 ? 'gold' : 'shieldRim'), x, y, Rg * (1 + 0.05 * over), Rg * (1 + 0.05 * over), 0.32 * Math.max(mend, over * 0.8), 0);
  const S0 = typeof campBubbleRing === 'function' ? campBubbleRing(frac, still ? 0 : now, CINEFXD.A) : null;
  if (S0 && S0.on && frac < 0.999) { g.lineStyle(1.3 * z, col, S0.a * 0.8); cineFxArc(g, x, y, R, -Math.PI / 2, -Math.PI / 2 + S0.arc * Math.PI * 2); } // what is left of it, from the top, clockwise (the game's own reading; a whole shield needs no arc)
  g.lineStyle(1.2 * z, cineFxPalInt('shieldRim'), K.sun * (0.6 + 0.4 * frac)); cineFxArc(g, x, y, R * 0.97, sa - K.sunHalf, sa + K.sunHalf); // the sun's side
  for (let i = 0; i < V.hits.length; i++) { const h = V.hits[i], q = (now - h.t0) / K.ripMs; if (h.hull || !(q >= 0) || q >= 1) continue; const u = 1 - q, half = still ? K.ripHalf : K.ripHalf * (0.35 + 0.65 * q);
    g.lineStyle(2.4 * z, cineFxPalInt('shieldRim'), u); cineFxArc(g, x, y, R * 0.97, h.a - half, h.a + half);
    if (!still) { g.lineStyle(1.1 * z, col, u * 0.5); cineFxArc(g, x, y, R * 0.97, h.a - half * 1.7, h.a - half * 1.25); cineFxArc(g, x, y, R * 0.97, h.a + half * 1.25, h.a + half * 1.7); } // the ripple runs round the glass, both ways
    cineFxDg(Q, cineFxHard('shield'), 0xffffff, x + Math.cos(h.a) * R, y + Math.sin(h.a) * R, (still ? 14 : 26 * u + 4) * z, (still ? 14 : 26 * u + 4) * z, u * (still ? 0.6 : 1), 0); }
  if (near && nq >= 0 && nq < 1 && !still) { const a = Math.atan2(near.y - y, near.x - x); g.lineStyle(1.6 * z, cineFxPalInt('shieldRim'), 0.5 * (1 - nq)); cineFxArc(g, x, y, R * 0.97, a - 0.6, a + 0.6); } // a near miss brushes the glass on its side
  void B; return true;
}
function cineFxPop(s, g, x, y, age, K, z) { // the test page's pop of his kill (src/camponefightdraw.js), our way: a soft white flash while the fight stands still, then a thin ring and a glow that fade
  const Q = s && s.juice && s.juice.cinefx; if (!Q || !g || !cineFxOn(s)) return false;
  const still = campJuiceStill();
  if (age < K.stop) { cineFxDg(Q, cineFxHard('flash'), 0xffffff, x, y, K.disc * 2.1 * z, K.disc * 2.1 * z, still ? 0.6 : 0.95, 0); return true; }
  const q = (age - K.stop) / (K.ms - K.stop), e = 1 - Math.pow(1 - q, 3), r = (K.r[0] + (K.r[1] - K.r[0]) * e) * z;
  cineFxDg(Q, cineFxHard('fireHot'), 0xffffff, x, y, K.disc * (2.1 - 0.9 * q) * z, K.disc * (2.1 - 0.9 * q) * z, 0.8 * (1 - q) * (1 - q) * (still ? 0.6 : 1), 0);
  if (!still && typeof g.strokeCircle === 'function') { g.lineStyle(8 * z, cineFxPalInt('ringWide'), 0.1 * (1 - q)); g.strokeCircle(x, y, r); g.lineStyle(1.5 * z, cineFxPalInt('ring'), 0.6 * (1 - q)); g.strokeCircle(x, y, r); }
  return true;
}
const CINEFX_ASKERS = ['punch', 'bubble', 'sparks', 'blast', 'onefight', 'muzzle', 'mytracer']; // the feel pieces that ask this file's hooks while they paint: this piece must run after each (it hides, at the end of its frame, what no hook asked for). It need not be the last piece of all (the quiet screen's is).
function cineFxAfter(P) { let me = -1, last = -1; for (let i = 0; i < P.length; i++) { if (P[i] === CINEFX_PART) me = i; else if (CINEFX_ASKERS.indexOf(P[i].id) >= 0) last = i; } return me >= 0 && last > me ? last : -1; } // the place of the last asker that stands after this piece, or -1 when all is in order
// ---- the piece ----
const CINEFX_PART = {
  id: 'cinefx', flag: 'cinefx',
  reset(s) {
    const K = CINEFX.caps, ring = (n, mk) => { const a = []; for (let i = 0; i < n; i++) a.push(mk()); return a; };
    (s.cineFxIms || []).concat(s.cineFxSmk || []).forEach(im => { try { if (im && im.active !== false && im.scene && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } });
    const Q = s.juice.cinefx = { s, live: false, ims: [], n: 0, last: 0, smk: [], sn: 0, slast: 0, over: 0, any: false, f: 0, seed: 0, made: 0,
      booms: ring(K.booms, () => ({ t0: -1e9, x: 0, y: 0, z: 1, cls: 0, seed: 1, still: false, flare: false })), bi: 0,
      hits: ring(K.hits, () => ({ t0: -1e9, id: '', x: 0, y: 0, ox: 0, oy: 0, a: 0, own: false, seed: 0 })), hi: 0,
      muz: ring(K.flashes, () => ({ t0: -1e9, id: '', x: 0, y: 0, ox: 0, oy: 0, col: 0, k: 1, mine: false })), mi: 0,
      pend: ring(K.pend, () => ({ t: -1e9, x: 0, y: 0, id: '', kind: '', big: false, R: 14, used: true })), pi: 0,
      sx: ring(8, () => ({ id: '', size: -1 })), si: 0, picks: ring(6, () => -1e9), ki: 0, glow: 0, mend: 0, overK: 0, mendAt: -9,
      tr: ring(24, () => ({ id: -1, n: 0, seen: -9, pts: typeof Float32Array === 'function' ? new Float32Array(K.trail * 2) : [] })),
      born: typeof WeakMap === 'function' ? new WeakMap() : null, vx0: -1e9, vx1: 1e9, vy0: -1e9, vy1: 1e9, mx: 0, my: 0, ft: 16.7, low: false,
      count: { ims: 0, smk: 0, booms: 0, bolts: 0 } };
    s.cineFxIms = Q.ims; CINEFXD.on = cineFxOnNow(); Q.live = !!Q.born && !!cineFxAtlas(s) && !!s.add && typeof s.add.image === 'function';
    s.cineFxSmk = Q.smk; cineFxLightsOff();
  },
  event(s, e, me) {
    const Q = s.juice.cinefx, C = s.camp; if (!Q || !Q.live || !CINEFXD.on) return;
    const now = cineFxClock(s);
    if (e.type === 'sxkill') { const r = Q.sx[Q.si]; Q.si = (Q.si + 1) % Q.sx.length; r.id = e.id; r.size = e.size | 0; return; }
    if (e.type === 'boom') {
      if (typeof campPunchStaged === 'function' && campPunchStaged(s, e)) { const p = Q.pend[Q.pi]; Q.pi = (Q.pi + 1) % Q.pend.length; p.t = now; p.x = e.x; p.y = e.y; p.id = e.id; p.kind = e.kind || ''; p.big = !!e.big; p.R = cineFxHalfLen(s, e); p.used = false; return; } // (the punch look breaks it first: it goes up when that look says so, cineFxBlastAt)
      if (e.kind === 'torpedo' || e.kind === 'missile') { cineFxBoom(s, Q, e.x, e.y, 0, 0, CINEFX.small.torpedo * 0.7, false); return; }
      if (e.pod || e.kind === 'pod') { cineFxBoom(s, Q, e.x, e.y, 0, 0, e.pod && e.kind !== 'pod' ? cineFxBoomSize(cineFxHalfLen(s, e), 0) : CINEFX.small.pod, !!e.pod); return; }
      cineFxBoom(s, Q, e.x, e.y, cineFxHalfLen(s, e), cineFxClass(e.kind, !!e.big, cineFxSx(Q, e.id)), 0, true); return;
    }
    if (e.type === 'mboom' || e.type === 'tboom') { cineFxBoom(s, Q, e.x, e.y, 0, 0, Math.max(e.type === 'mboom' ? CINEFX.small.missile : CINEFX.small.torpedo, (+e.r || 0) / 95), false); return; }
    if (e.type === 'hit') {
      if (e.tender || typeof e.a !== 'number' || !isFinite(e.a)) return;
      if (typeof readHitsOwns === 'function' && readHitsOwns(s, me, e.id)) return; /* hits you can read (src/readhits.js; switch: readhits): a hit on his fighter is that piece's picture */
      if (e.hull && typeof tpHurtOwns === 'function' && tpHurtOwns(s, e.id)) return; /* the transport shows its hurt (src/tphurt.js; switch: tphurt): a hit on a transport's hull is that piece's picture */
      const u = C.by && C.by[e.id], r = ((u && u.r) || 6) * 0.9, h = Q.hits[Q.hi]; Q.hi = (Q.hi + 1) % Q.hits.length;
      h.t0 = now; h.id = u ? e.id : ''; h.ox = Math.cos(e.a) * r; h.oy = Math.sin(e.a) * r; h.x = e.x + h.ox; h.y = e.y + h.oy; h.a = e.a; h.own = u ? u.team === 'earth' : e.side !== 'own'; h.seed = ++Q.seed; Q.any = true;
      const H = CINEFX.hit; cineFxLight(h.x, h.y, cineFxPal(h.own ? 'hitFoe' : 'hitOwn'), H.light, H.lightMs, H.lightRad, now); return;
    }
    if (e.type === 'spget') { Q.picks[Q.ki] = now; Q.ki = (Q.ki + 1) % Q.picks.length; Q.glow = Math.min(1.6, Q.glow + 0.6); Q.any = true; if (me) cineFxLight(me.x, me.y, cineFxPal('gold'), 0.4, 300, 110, now); }
  },
  frame(s, dt, me, g) {
    const Q = s.juice.cinefx, C = s.camp, D = CINEFXD; if (!Q) return;
    D.on = cineFxOnNow(); Q.f++;
    if (typeof CAMPJUICE === 'object' && !D.moving && typeof Promise === 'function' && cineFxAfter(CAMPJUICE.parts) >= 0) { D.moving = true; Promise.resolve().then(() => { const P = CAMPJUICE.parts, to = cineFxAfter(P), i = P.indexOf(CINEFX_PART); if (to >= 0 && i >= 0) { P.splice(to + 1, 0, CINEFX_PART); P.splice(i, 1); } D.moving = false; }); } // a piece that asks this one's hooks was added after it: this one steps behind it (between two frames), so every hook of a frame is asked before its sweep
    if (!Q.live || !D.on || !cineFxAtlas(s)) { cineFxQuiet(s, Q); return; }
    const now = cineFxClock(s), zu = campJuiceUnit(s), still = campJuiceStill(), cam = s.cameras && s.cameras.main, V = cam && cam.worldView, play = s.mode === 'play' && !s.mp, K = CINEFX, F = D.F, W = 0xffffff;
    if (V && V.width > 0) { Q.vx0 = V.x - 40; Q.vx1 = V.x + V.width + 40; Q.vy0 = V.y - 40; Q.vy1 = V.y + V.height + 40; Q.mx = V.x + V.width / 2; Q.my = V.y + V.height / 2; } else { Q.vx0 = Q.vy0 = -1e9; Q.vx1 = Q.vy1 = 1e9; Q.mx = me ? me.x : 0; Q.my = me ? me.y : 0; }
    const ms = s.game && s.game.loop && s.game.loop.delta > 0 ? s.game.loop.delta : 16.7; Q.ft += (Math.min(100, ms) - Q.ft) * 0.05; if (Q.ft > K.quality.slow) Q.low = true; else if (Q.ft < K.quality.fast) Q.low = false; // long frames: half the embers, no ghosts
    Q.count.booms = 0; Q.count.bolts = 0;
    if (s.mp) { cineFxQuiet(s, Q); return; } // the map is up: nothing of the fight's light is drawn over it
    // the shots: one seen for the first time lights its gun; a bomb and a volley wear a halo
    const B = C.bullets, M = K.muzzle;
    if (B && B.length) for (let i = 0; i < B.length; i++) {
      const b = B[i]; if (!b || b.dead) continue;
      const from = C.by ? C.by[b.from] : null, kind = cineFxBoltKind(b, from); if (!kind) continue;
      Q.count.bolts++;
      if (!Q.born.has(b)) {
        Q.born.set(b, now);
        if (play) { let dup = false; for (let k = 0; k < Q.muz.length; k++) if (Q.muz[k].t0 === now && Q.muz[k].id === b.from) dup = true; // one flash a ship a frame (a volley of three is one flash)
          if (!dup) { const m = Q.muz[Q.mi]; Q.mi = (Q.mi + 1) % Q.muz.length; const x = b.x - (b.vx || 0) * 0.014, y = b.y - (b.vy || 0) * 0.014; m.t0 = now; m.id = from ? b.from : ''; m.x = x; m.y = y; m.ox = from ? x - from.x : 0; m.oy = from ? y - from.y : 0; m.col = cineFxKindInt(cineFxShotInt(b), kind); m.k = kind === 'turret' ? 0.7 : kind === 'bomb' ? 1.6 : kind === 'volley' ? 1.3 : 1; m.mine = !!me && b.from === me.id; Q.any = true;
            if (Q.vx0 < x && x < Q.vx1 && Q.vy0 < y && y < Q.vy1) cineFxLight(x, y, [(m.col >> 16) & 255, (m.col >> 8) & 255, m.col & 255], M.light * m.k * (m.mine ? M.mine : 1), M.lightMs, M.lightRad, now); } }
      }
      if (kind === 'bomb') cineFxDg(Q, F.soft, cineFxPalInt('amber'), b.x, b.y, 15 * zu, 15 * zu, still ? 0.4 : 0.34 + 0.12 * Math.sin(now * 0.02 + i), 0);
      else if (kind === 'volley') cineFxDg(Q, F.soft, cineFxPalInt('goldSoft'), b.x, b.y, 13 * zu, 13 * zu, 0.45, 0);
    }
    for (let i = 0; i < Q.muz.length; i++) { // the flash at the gun: it rides the ship that fired
      const m = Q.muz[i], q = (now - m.t0) / M.ms; if (!(q >= 0) || q >= 1) continue;
      const u = m.id && C.by ? C.by[m.id] : null, x = u && u.hp > 0 ? u.x + m.ox : m.x, y = u && u.hp > 0 ? u.y + m.oy : m.y, a = (1 - q) * (m.mine ? M.mine : 1) * (still ? 0.6 : 1), r = (still ? M.r[0] : M.r[0] + (M.r[1] - M.r[0]) * (1 - q)) * m.k * zu;
      cineFxDg(Q, cineFxHardInt(m.col), W, x, y, r, r, a, 0);
    }
    // the missiles in flight: a hot point at the motor (their smoke is the game's own thin line, src/campmtraildraw.js)
    const RK = typeof seeMissileOwns === 'function' && seeMissileOwns(s) ? null /* missiles you can follow (src/seemissile.js; switch: seemissile): the missile's flame is that piece's */ : C.rockets; if (RK && RK.length) for (let i = 0; i < RK.length; i++) { const m = RK[i]; if (!m || m.dead) continue; const c = Math.cos(m.rot || 0), n = Math.sin(m.rot || 0); cineFxDg(Q, cineFxHard('fireHot'), W, m.x - c * 6 * zu, m.y - n * 6 * zu, 8 * zu, 8 * zu, 0.9, 0); cineFxDg(Q, F.soft, cineFxPalInt('amber'), m.x - c * 12 * zu, m.y - n * 12 * zu, 15 * zu, 9 * zu, 0.4, m.rot || 0); }
    // the blasts
    for (let i = 0; i < Q.booms.length; i++) { const e = Q.booms[i]; if (e.t0 > -1e8) cineFxBoomDraw(Q, g, e, now, zu, Q.low); }
    // the hits that do not kill: a small burst of light where the shot went in, and a few sparks thrown back along it
    const H = K.hit;
    for (let i = 0; i < Q.hits.length; i++) {
      const h = Q.hits[i], t = (now - h.t0) / 1000; if (!(t >= 0) || t >= H.ms / 1000) continue;
      const f = 1 - t / (H.ms / 1000), u = h.id && C.by ? C.by[h.id] : null, x = u && u.hp > 0 ? u.x + h.ox : h.x, y = u && u.hp > 0 ? u.y + h.oy : h.y, r = zu * (still ? 12 : 10 + 60 * t);
      let nn = 0; if (h.id) for (let j = 0; j < Q.hits.length; j++) { const o = Q.hits[j]; if (o.id === h.id && o.t0 > h.t0 && now >= o.t0) nn++; } // (a ship hit again and again: the older flashes give way, so a hail of shots never piles up into a white disc)
      cineFxDg(Q, cineFxHard(h.own ? 'hitFoe' : 'hitOwn'), W, x, y, r, r, f * f * (still ? 0.6 : 1) / (1 + nn * nn), 0);
      if (g && !still) { g.lineStyle(1.6 * zu, cineFxPalInt(h.own ? 'hitFoe' : 'hitOwn'), f); for (let k = 0; k < 4; k++) { const a = h.a + (cineFxHash(h.seed * 7.7 + k * 3.3) - 0.5) * 2.4, d0 = (3 + 90 * t) * zu, d1 = d0 + (4 + 9 * cineFxHash(h.seed + k)) * zu; g.lineBetween(x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1); } }
    }
    // a shot that just missed him: a soft pale streak beside him (the game's own thin line is its core)
    const NM = typeof feelMissOwns === 'function' && feelMissOwns(s) ? null /* near misses you can feel (src/feelmiss.js; switch: feelmiss): the streak is that piece's */ : s.juice.miss; if (NM && NM.streaks && !still && typeof CAMPJMISS === 'object') for (let i = 0; i < NM.streaks.length; i++) { const k = NM.streaks[i], q = (C.t - k.t0) / CAMPJMISS.streak.ms; if (!(q >= 0) || q >= 1) continue; const len = CAMPJMISS.streak.len * zu; cineFxDg(Q, F.soft, CAMPJMISS.streak.color, k.x - k.ux * len * 0.4, k.y - k.uy * len * 0.4, len * 1.1, 5 * zu, 0.55 * (1 - q), Math.atan2(k.uy, k.ux)); }
    // a spark taken: a soft gold flash on his hull and a ring that opens
    if (me && me.hp > 0) {
      const S = K.spark, hr = typeof campSparksHull === 'function' ? campSparksHull(s, me) : (me.r || 6) * 2;
      Q.glow *= Math.exp(-Math.min(100, ms) / 1000 * 2.2);
      if (Q.glow > 0.02) cineFxDg(Q, F.soft, cineFxPalInt('goldSoft'), me.x, me.y, hr * (2.2 + 0.5 * Q.glow), hr * (2.2 + 0.5 * Q.glow), Math.min(0.42, Q.glow * 0.3) * (still ? 0.6 : 1), 0);
      let newest = -1e9; for (let i = 0; i < Q.picks.length; i++) if (Q.picks[i] > newest) newest = Q.picks[i];
      if (g && typeof g.strokeCircle === 'function' && !still) for (let i = 0; i < Q.picks.length; i++) { const t = (now - Q.picks[i]) / S.pickMs; if (!(t >= 0) || t >= 1) continue; const f = 1 - t, e3 = 1 - (1 - t) * (1 - t) * (1 - t), r = hr + (S.pick[0] + S.pick[1] * e3) * zu; if (Q.picks[i] !== newest) continue; g.lineStyle(5 * zu, cineFxPalInt('gold'), f * 0.14); g.strokeCircle(me.x, me.y, r); g.lineStyle(1.3 * zu, cineFxPalInt('pale'), f * 0.6); g.strokeCircle(me.x, me.y, r); } // (a stream of sparks: only the newest one's ring is drawn, so they never pile up into a white disc)
    }
    cineFxLightsStep(now);
    cineFxSweep(Q);
  },
  idle(s) { const Q = s.juice && s.juice.cinefx; CINEFXD.on = false; if (Q) cineFxQuiet(s, Q); }
};
CINEFXD.part = CINEFX_PART;
if (typeof campJuicePart === 'function') campJuicePart(CINEFX_PART);
