// ---------- The title is the CRUISER, from the side (cards space-game-briefing-title-on-cruiser and space-game-cruiser-from-intro; Troy, 6 and 7 Dec 2026: "the cruiser will be the place where the fighters launch from, the fighters meet, so that will be the place where I'll have my mission briefing", "zoom in from the side into the cruiser's windows") ----------
// With the walk-in on the title's picture was the orbital station (src/titleapproach.js, src/orbstdraw.js) and the approach flew the camera along her hull to a lit window. The game now starts with Troy flying Hale launched from the cruiser, and the cruiser is the
// home of Hale, Noor and Pim, so the title shows HER, in profile: her starboard flank over the planet, her bridge tower, rows of lit windows along the hull and her side bay's lit door (the bay the launch goes out of and the landing comes home into: src/walkslot.js
// wslCruiserFaces), her engines glowing at the stern, drifting a little behind the title's panels. The approach is a slow dolly in to one of her windows until its warm light fills the view, and the ready room's door (src/walkapproach.js) takes over, as the lit window
// of the station did. Pictures only: no number of the game is read or changed. Behind CAMP.flags.cruisertitle (ON; the N row 'Title on the cruiser'; off puts the station back).
// Drawn with plain canvas shapes in her own units (her length is 1, her keel at y 0, her nose at +x, up is +y) under one transform, so the dolly is a scale and a shift and the shapes stay sharp; one canvas texture the size of the game, repainted each frame (the title and
// the approach share it by its key, so the cut between them is the same picture). The maths (titleCruiserCam) and her layout (titleCruiserWindows) are pure: tests/titlecruiser.mjs runs them in Node.
//   titleCruiserOn()                the switch: the flag is on (the walk-in on or off: the approach is the walk-in's, the picture is the title's)
//   titleCruiserWindows()           her windows: [{ x, y, w, h, row, dark }] in her units; the bay door: titleCruiserDoor()
//   titleCruiserWindow()            the window the approach flies into: { x, y } its middle
//   titleCruiserCam(p, now, box)    the camera at p (0 the wide shot of the title, 1 the window filling the middle of the frame) and the clock (ms: the drift): { s (px a length is), tx, ty (where her origin is on the screen), wx, wy (the window on the screen), light (0 to 1), hw, hh (the light's half size), e }
//   titleCruiserDraw(ctx, p, now, box)    the picture into a 2D context the size of the game (cleared first: the stars and the planet are behind it); box { w, h, ox, oy }: titleCruiserBox()
//   titleCruiserBuild(scene, depth)       the canvas texture and the image that shows it: { g (the image), tex, ctx, cruiser: true }, or null where there is no canvas to make (a stand-in scene)
const TITLECRUISER = {
  key: 'title-cruiser',
  W: 1280, H: 720,
  wide: { s: 820, x: 590, y: 584, at: [0.02, 0.085] },   // the title's wide shot: her length in px, and where her point (at, in her units) is on the 1280 by 720 frame: low, under the title and the cards, bow to the right
  drift: { x: 12, y: 5, period: 46000 },                 // a slow sway behind the panels (px, ms for a round); it settles as the dolly begins
  near: 15000,                                           // her length in px at the end of the dolly: a window (0.026 of her) is then wider than the frame's third
  window: { x: 0.16, row: 1 },                           // the window the approach flies into: the nearest to this x along her, in the upper row
  rows: [{ y: 0.092, h: 0.02 }, { y: 0.126, h: 0.02 }],  // the two rows of windows: the bottom of each and its height
  win: { from: -0.38, to: 0.27, gap: 0.0455, w: 0.025 }, // where the windows run along her and how wide each is
  door: { x: -0.1, w: 0.1, y: 0.02, h: 0.052 },          // her side bay's door
  light: { from: 0.8, color: '#ffe2a0', hw: [70, 1000], hh: [46, 560] } // the dolly's last fifth: the window's light grows from a lit pane to the whole frame (the colour of the lit window it replaces)
};
const titleCruiserOn = () => typeof campFlag === 'function' && campFlag('cruisertitle'); // (with the walk-in off the title is the cruiser too, without the approach: there is no orbital station to hang there any more)
const titleCruiserEase = p => { const x = Math.max(0, Math.min(1, +p || 0)); return x * x * (3 - 2 * x); };

// her windows in her own units: two rows along the hull, a few dark, none where the bay's door is; made once
let TITLECRUISER_WINS = null;
function titleCruiserWindows() {
  if (TITLECRUISER_WINS) return TITLECRUISER_WINS;
  const K = TITLECRUISER, out = [], D = K.door; let k = 0;
  for (let x = K.win.from; x + K.win.w <= K.win.to + 1e-9; x += K.win.gap, k++) K.rows.forEach((r, ri) => {
    const mid = x + K.win.w / 2; if (ri === 0 && Math.abs(mid - D.x) < D.w * 0.75) return;      // (the bay's door is where the lower row would be)
    out.push({ x: mid, y: r.y + r.h / 2, w: K.win.w, h: r.h, row: ri, dark: (k * 7 + ri * 3) % 5 === 0 });
  });
  return (TITLECRUISER_WINS = out);
}
function titleCruiserDoor() { const D = TITLECRUISER.door; return { x: D.x, y: D.y + D.h / 2, w: D.w, h: D.h }; }
function titleCruiserWindow() { const K = TITLECRUISER; let best = null; titleCruiserWindows().forEach(w => { if (w.row === K.window.row && !w.dark && (!best || Math.abs(w.x - K.window.x) < Math.abs(best.x - K.window.x))) best = w; }); return best ? { x: best.x, y: best.y } : { x: K.window.x, y: 0.136 }; }

// the camera at p: the window goes on a straight line from where it is in the wide shot to the middle of the frame while her size grows evenly (the log of it), so the dolly is one even push in on that window
function titleCruiserCam(p, now, box) {
  const K = TITLECRUISER, e = titleCruiserEase(p), t = (+now || 0) / K.drift.period * 2 * Math.PI, calm = 1 - e, w = titleCruiserWindow();
  const s = Math.exp(Math.log(K.wide.s) + (Math.log(K.near) - Math.log(K.wide.s)) * e);
  const sx0 = K.wide.x + Math.sin(t) * K.drift.x * calm + (w.x - K.wide.at[0]) * K.wide.s, sy0 = K.wide.y + Math.sin(t * 0.7 + 1) * K.drift.y * calm - (w.y - K.wide.at[1]) * K.wide.s; // the window on the screen in the wide shot (the drift moves her all together)
  const wx = sx0 + (K.W / 2 - sx0) * e, wy = sy0 + (K.H / 2 - sy0) * e;
  const k = Math.max(0, Math.min(1, ((+p || 0) - K.light.from) / (1 - K.light.from))), l = k * k;
  return { s, tx: wx - w.x * s, ty: wy + w.y * s, wx, wy, light: k, hw: K.light.hw[0] + (Math.max(K.light.hw[1], box ? box.w : 0) - K.light.hw[0]) * l, hh: K.light.hh[0] + (Math.max(K.light.hh[1], box ? box.h : 0) - K.light.hh[0]) * l, e };
}
// the room the picture has: the game's size now (the window's shape when the title has taken it, src/fillwindow.js) and where the 1280 by 720 frame starts in it: { w, h, ox, oy }; never less than the frame
function titleCruiserBox() {
  const K = TITLECRUISER, f = typeof fillW === 'function' && typeof fillH === 'function' && typeof fillOx === 'function' && typeof fillOy === 'function' ? { w: fillW(), h: fillH(), ox: fillOx(), oy: fillOy() } : { w: K.W, h: K.H, ox: 0, oy: 0 };
  return { w: Math.max(K.W, f.w | 0), h: Math.max(K.H, f.h | 0), ox: f.ox | 0, oy: f.oy | 0 };
}

// her, in her own units under the caller's transform (y up): s is the px a length is now (line widths and the detail that is too small to see at a distance go by it)
function titleCruiserHull(ctx, s, now) {
  const K = TITLECRUISER, px = n => n / s, near = s > 3000;
  const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = px(lw || 1); ctx.stroke(); } };
  const rect = (x, y, w, h, fill) => { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); };
  // the stern's glow behind her engines (a pale blue that adds light)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(-0.54, 0.085, 0, -0.54, 0.085, 0.16); gl.addColorStop(0, 'rgba(90,200,255,0.75)'); gl.addColorStop(0.4, 'rgba(47,180,255,0.28)'); gl.addColorStop(1, 'rgba(47,180,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(-0.54, 0.085, 0.16, 0, 7); ctx.fill(); ctx.restore();
  // the engines: a dark block at the stern with two nozzles
  poly([[-0.53, 0.025], [-0.44, 0.02], [-0.44, 0.15], [-0.53, 0.14]], '#1b2736', '#3a526e', 1.5);
  rect(-0.545, 0.05, 0.02, 0.025, '#bfe9ff'); rect(-0.545, 0.095, 0.02, 0.025, '#bfe9ff');
  // the bridge tower and its mast
  const tower = [[-0.44, 0.17], [-0.415, 0.36], [-0.3, 0.36], [-0.275, 0.17]], tg = ctx.createLinearGradient(0, 0.36, 0, 0.17); tg.addColorStop(0, '#b4cfee'); tg.addColorStop(1, '#6f8fb6');
  poly(tower, tg, '#4a6a94', 1.5);
  ctx.strokeStyle = '#8fb0d4'; ctx.lineWidth = px(1.5); ctx.beginPath(); ctx.moveTo(-0.36, 0.36); ctx.lineTo(-0.36, 0.41); ctx.stroke(); rect(-0.364, 0.405, 0.008, 0.008, '#ff6b6b');
  rect(-0.4, 0.30, 0.09, 0.024, '#ffd890'); rect(-0.4, 0.25, 0.085, 0.01, '#2fb4ff'); rect(-0.395, 0.215, 0.07, 0.008, '#2fb4ff');
  // the hull: a long profile, her keel flat, her bow sloping down to a blunt tip; steel above, shadow below
  const hull = [[-0.5, 0.0], [0.3, 0.0], [0.5, 0.04], [0.5, 0.065], [0.3, 0.148], [0.2, 0.17], [-0.44, 0.17], [-0.5, 0.15]], hg = ctx.createLinearGradient(0, 0.17, 0, 0); hg.addColorStop(0, '#a9c6e8'); hg.addColorStop(0.45, '#6d8db4'); hg.addColorStop(1, '#2c425d');
  poly(hull, hg, '#3b5878', 2);
  // the deck's rim, a lit line along the top, and the blue stripe along her flank
  ctx.strokeStyle = 'rgba(214,236,255,0.8)'; ctx.lineWidth = px(2); ctx.beginPath(); ctx.moveTo(-0.44, 0.1695); ctx.lineTo(0.2, 0.1695); ctx.lineTo(0.3, 0.147); ctx.stroke();
  rect(-0.47, 0.066, 0.92, 0.007, 'rgba(47,180,255,0.85)');
  // panel seams
  ctx.strokeStyle = 'rgba(20,36,56,0.35)'; ctx.lineWidth = px(1); for (let x = -0.42; x < 0.46; x += 0.075) { ctx.beginPath(); ctx.moveTo(x, 0.0); ctx.lineTo(x, x < 0.2 ? 0.17 : Math.max(0.05, 0.17 - (x - 0.2) * 0.5)); ctx.stroke(); }
  // her windows: warm light, a few dark
  titleCruiserWindows().forEach(w => { ctx.fillStyle = w.dark ? '#26384f' : '#ffd890'; ctx.fillRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); if (near && !w.dark) { ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = px(2); ctx.strokeRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); } });
  // her side bay: an amber lip round a warm dark door, a lit threshold
  const D = K.door; rect(D.x - D.w / 2 - 0.006, D.y - 0.006, D.w + 0.012, D.h + 0.012, '#ffb454'); rect(D.x - D.w / 2, D.y, D.w, D.h, '#2a1d10'); rect(D.x - D.w / 2, D.y, D.w, 0.006, '#ffd890');
  // a nav light at her bow
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const nl = ctx.createRadialGradient(0.49, 0.052, 0, 0.49, 0.052, 0.025); nl.addColorStop(0, 'rgba(255,110,110,0.9)'); nl.addColorStop(1, 'rgba(255,110,110,0)'); ctx.fillStyle = nl; ctx.beginPath(); ctx.arc(0.49, 0.052, 0.025, 0, 7); ctx.fill(); ctx.restore();
  void now;
}
function titleCruiserDraw(ctx, p, now, box) { // in the frame's own numbers (the 1280 by 720 of the title): the canvas is the whole game size, so the picture goes on past the frame where the window is bigger
  const K = TITLECRUISER, B = box || { w: K.W, h: K.H, ox: 0, oy: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, B.w, B.h);
  const c = titleCruiserCam(p, now, B);
  ctx.setTransform(c.s, 0, 0, -c.s, B.ox + c.tx, B.oy + c.ty); titleCruiserHull(ctx, c.s, now);
  ctx.setTransform(1, 0, 0, 1, B.ox, B.oy);
  if (c.light > 0) { // the window's light: a lit pane that grows to fill the room
    ctx.save();
    const g = ctx.createRadialGradient(c.wx, c.wy, 0, c.wx, c.wy, Math.max(c.hw, c.hh) * 1.15); g.addColorStop(0, K.light.color); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.globalAlpha = Math.min(1, c.light * 1.2); ctx.fillStyle = g; ctx.fillRect(-B.ox, -B.oy, B.w, B.h);
    ctx.globalAlpha = Math.min(1, c.light * 1.7); ctx.fillStyle = K.light.color; ctx.fillRect(c.wx - c.hw, c.wy - c.hh, c.hw * 2, c.hh * 2);
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}
function titleCruiserMake(s, box) { // the canvas texture of this size under the shared key, made again when the window's shape changed; { tex, ctx } or null
  const K = TITLECRUISER; if (!s || !s.textures || typeof s.textures.createCanvas !== 'function') return null;
  if (s.textures.exists && s.textures.exists(K.key)) { const old = s.textures.get(K.key); if (old && old.width === box.w && old.height === box.h && typeof old.getContext === 'function') return { tex: old, ctx: old.getContext() }; s.textures.remove(K.key); }
  const tex = s.textures.createCanvas(K.key, box.w, box.h), ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null;
  return ctx ? { tex, ctx } : null;
}
function titleCruiserBuild(s, depth) {
  const K = TITLECRUISER; if (!s || !s.add || typeof s.add.image !== 'function') return null;
  const box = titleCruiserBox(), m = titleCruiserMake(s, box); if (!m) return null;
  const g = s.add.image(-box.ox, -box.oy, K.key).setOrigin(0).setDepth(depth || 3);
  return { g, tex: m.tex, ctx: m.ctx, scene: s, box, cruiser: true };
}
function titleCruiserPaint(b, p, now) { // one frame into a build (the title's, the approach's); the canvas follows the window's shape
  if (!b || !b.ctx) return null;
  const box = titleCruiserBox();
  if (b.scene && (box.w !== b.box.w || box.h !== b.box.h)) { const m = titleCruiserMake(b.scene, box); if (m) { b.tex = m.tex; b.ctx = m.ctx; if (b.g && typeof b.g.setTexture === 'function') b.g.setTexture(TITLECRUISER.key); } }
  if (b.g && typeof b.g.setPosition === 'function') b.g.setPosition(-box.ox, -box.oy);
  b.box = box;
  const c = titleCruiserDraw(b.ctx, p, now, box); if (b.tex && typeof b.tex.refresh === 'function') b.tex.refresh(); return c;
}
