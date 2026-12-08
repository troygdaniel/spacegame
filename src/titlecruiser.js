// ---------- The title is the CRUISER, from above (cards space-game-briefing-title-on-cruiser, space-game-cruiser-from-intro and space-game-title-cruiser-topdown; Troy, 6, 7 and 8 Dec 2026) ----------
// Troy, 8 Dec: "the title page.. my cruiser.. doesnt look correct. maybe a 2d topdown view? and just like the docking.. you open up and make transparent the section we zoom into. also.. the docking bay is at the rear."
// So the title shows HER, the cruiser of the game, top-down: the picture is the flight's own 3D one (src/look3dpaint.js look3dPaint of the Sloop, the same art and proportions, her three fighters on their berths, her bridge aft, her engines glowing at the stern), nose to the right, drifting a little behind the title's panels,
// and her docking bay is at the STERN: the bay's light spills astern through the door and the guide lights run in to it, as in the rear dock (src/rearbaydraw.js). The approach is a slow push in on the ready room (the deck's aft half): as the camera comes near, the ROOF over that section goes see-through
// (the same turning of her top into glass the rear dock does) and the room under it shows: its floor, its lockers, the briefing table, the warm light; at the end the warm light fills the frame and the ready room's door (src/walkapproach.js) takes over, as before. Pictures only: no number of the game is read or changed.
// Behind CAMP.flags.cruisertitle (ON; the N row 'Title on the cruiser'; off puts the station back). Her own units: her length is 1, her middle is the origin, her nose is +x, +y is down the screen (the flight's own plan view).
// One canvas texture the size of the game, repainted each frame (the title and the approach share it by its key, so the cut between them is the same picture). The maths (titleCruiserCam, titleCruiserRoof) and her room (titleCruiserRoom) are pure: tests/titlecruiser.mjs runs them in Node.
//   titleCruiserOn()                the switch: the flag is on (the walk-in on or off: the approach is the walk-in's, the picture is the title's)
//   titleCruiserRoom()              the ready room in her units: { x0, x1, y0, y1 }; titleCruiserWindow() its middle { x, y } (what the camera heads for)
//   titleCruiserRoof(p)             0 to 1: how much of the roof over the room is gone at p (0 the wide shot: whole; 1 gone)
//   titleCruiserCam(p, now, box)    the camera at p (0 the wide shot of the title, 1 the room filling the middle of the frame) and the clock (ms: the drift): { s (px a length is), tx, ty (where her middle is on the screen), wx, wy (the room's middle on the screen), light (0 to 1), hw, hh (the light's half size), e, roof }
//   titleCruiserDraw(ctx, p, now, box)    the picture into a 2D context the size of the game (cleared first: the stars and the planet are behind it); box { w, h, ox, oy }: titleCruiserBox()
//   titleCruiserBuild(scene, depth)       the canvas texture and the image that shows it: { g (the image), tex, ctx, cruiser: true }, or null where there is no canvas to make (a stand-in scene)
const TITLECRUISER = {
  key: 'title-cruiser',
  W: 1280, H: 720,
  wide: { s: 780, x: 640, y: 508, at: [0, 0] },          // the title's wide shot: her length in px (the bigger size), and where her middle (at, in her units) is on the 1280 by 720 frame: low, under the title and the cards, bow to the right
  drift: { x: 12, y: 5, period: 46000 },                 // a slow sway behind the panels (px, ms for a round); it settles as the dolly begins
  near: 9000,                                            // her length in px at the end of the dolly: the ready room (0.15 of her) is then wider than the frame
  room: { x0: -0.45, x1: -0.30, y0: -0.07, y1: 0.07 },   // the ready room: under the bridge block aft of the deck (the berths and their fighters are forward of it), under the roof the dolly opens
  roof: { from: 0.3, to: 0.78 },                         // the roof over the room goes see-through between these two p
  light: { from: 0.8, color: '#ffe2a0', hw: [70, 1000], hh: [46, 560] }, // the dolly's last fifth: the room's light grows from a lit pane to the whole frame
  bay: { door: 0.04, spill: 0.55, guide: { n: 9, gap: 0.07, from: -0.58, y: 0.085 } } // the stern's bay: the door's half width, how far the light spills astern, the guide lights astern (as the rear dock's)
};
const titleCruiserOn = () => typeof campFlag === 'function' && campFlag('cruisertitle'); // (with the walk-in off the title is the cruiser too, without the approach: there is no orbital station to hang there any more)
const titleCruiserEase = p => { const x = Math.max(0, Math.min(1, +p || 0)); return x * x * (3 - 2 * x); };
function titleCruiserRoom() { return Object.assign({}, TITLECRUISER.room); }
function titleCruiserWindow() { const R = TITLECRUISER.room; return { x: (R.x0 + R.x1) / 2, y: (R.y0 + R.y1) / 2 }; } // (the name of the side view's window: the place the camera heads for)
function titleCruiserRoof(p) { const K = TITLECRUISER.roof; return titleCruiserEase(((+p || 0) - K.from) / (K.to - K.from)); }

// the camera at p: the room goes on a straight line from where it is in the wide shot to the middle of the frame while her size grows evenly (the log of it), so the dolly is one even push in on that room
function titleCruiserCam(p, now, box) {
  const K = TITLECRUISER, e = titleCruiserEase(p), t = (+now || 0) / K.drift.period * 2 * Math.PI, calm = 1 - e, w = titleCruiserWindow();
  const s = Math.exp(Math.log(K.wide.s) + (Math.log(K.near) - Math.log(K.wide.s)) * e);
  const sx0 = K.wide.x + Math.sin(t) * K.drift.x * calm + (w.x - K.wide.at[0]) * K.wide.s, sy0 = K.wide.y + Math.sin(t * 0.7 + 1) * K.drift.y * calm + (w.y - K.wide.at[1]) * K.wide.s; // the room on the screen in the wide shot (the drift moves her all together)
  const wx = sx0 + (K.W / 2 - sx0) * e, wy = sy0 + (K.H / 2 - sy0) * e;
  const k = Math.max(0, Math.min(1, ((+p || 0) - K.light.from) / (1 - K.light.from))), l = k * k;
  return { s, tx: wx - w.x * s, ty: wy - w.y * s, wx, wy, light: k, hw: K.light.hw[0] + (Math.max(K.light.hw[1], box ? box.w : 0) - K.light.hw[0]) * l, hh: K.light.hh[0] + (Math.max(K.light.hh[1], box ? box.h : 0) - K.light.hh[0]) * l, e, roof: titleCruiserRoof(p) };
}
// the room the picture has: the game's size now (the window's shape when the title has taken it, src/fillwindow.js) and where the 1280 by 720 frame starts in it: { w, h, ox, oy }; never less than the frame
function titleCruiserBox() {
  const K = TITLECRUISER, f = typeof fillW === 'function' && typeof fillH === 'function' && typeof fillOx === 'function' && typeof fillOy === 'function' ? { w: fillW(), h: fillH(), ox: fillOx(), oy: fillOy() } : { w: K.W, h: K.H, ox: 0, oy: 0 };
  return { w: Math.max(K.W, f.w | 0), h: Math.max(K.H, f.h | 0), ox: f.ox | 0, oy: f.oy | 0 };
}

// the bay's light and guide lights ASTERN of her, under the hull (the rear dock's: an amber spill through the open door and a line of lamps with a pulse running in), in her units under the caller's transform
function titleCruiserStern(ctx, s, now) {
  const K = TITLECRUISER, B = K.bay, px = n => n / s, G = B.guide, per = G.n * 0.16, ph = ((now || 0) / 1000 % per) / per;
  const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(-0.5, 0, -0.5 - B.spill, 0); g.addColorStop(0, 'rgba(255,180,84,0.5)'); g.addColorStop(1, 'rgba(255,180,84,0)');
  poly([[-0.5, -B.door], [-0.5, B.door], [-0.5 - B.spill, 0.2], [-0.5 - B.spill, -0.2]], g);
  ctx.restore();
  for (let i = 0; i < G.n; i++) { const x = G.from - i * G.gap, pulse = Math.max(0, 1 - Math.abs(i / G.n - (1 - ph)) * 3.2), r = px(2.6) + 0.005 + 0.004 * pulse;
    [-1, 1].forEach(sd => { ctx.fillStyle = 'rgba(107,255,154,' + (0.3 + 0.7 * pulse) + ')'; ctx.beginPath(); ctx.arc(x, sd * G.y, r, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(207,230,255,' + (0.2 + 0.8 * pulse) + ')'; ctx.beginPath(); ctx.arc(x, 0, r * 0.7, 0, 7); ctx.fill(); }
}
// the bay's door on her stern, over the hull: an amber lip round a dark slot and a lit threshold
function titleCruiserDoor(ctx, s) {
  const D = TITLECRUISER.bay.door, px = n => n / s;
  ctx.fillStyle = '#2a1d10'; ctx.fillRect(-0.506, -D, 0.04, D * 2);
  ctx.fillStyle = '#ffb454'; ctx.fillRect(-0.51, -D - px(2), 0.008, D * 2 + px(4)); ctx.fillRect(-0.51, -D - px(2), 0.05, px(2)); ctx.fillRect(-0.51, D, 0.05, px(2));
  ctx.fillStyle = '#ffd890'; ctx.fillRect(-0.518, -D * 0.7, 0.01, D * 1.4);
}
// the ready room under the roof: floor, strip lights along the edges, the lockers, the briefing table; the warm light comes up as the roof goes (open 0 to 1)
function titleCruiserRoomPaint(ctx, s, open) {
  const R = TITLECRUISER.room, px = n => n / s, w = R.x1 - R.x0, h = R.y1 - R.y0;
  const fl = ctx.createLinearGradient(0, R.y0, 0, R.y1); fl.addColorStop(0, '#16314d'); fl.addColorStop(0.5, '#1d3d5f'); fl.addColorStop(1, '#16314d');
  ctx.fillStyle = fl; ctx.fillRect(R.x0, R.y0, w, h);
  ctx.strokeStyle = 'rgba(207,230,255,0.16)'; ctx.lineWidth = px(1); for (let x = R.x0 + w / 9; x < R.x1 - 1e-6; x += w / 9) { ctx.beginPath(); ctx.moveTo(x, R.y0); ctx.lineTo(x, R.y1); ctx.stroke(); } // (the floor's plates)
  for (let i = 0; i < 4; i++) { const x = R.x0 + 0.006 + i * (w / 4), lw = w / 4 - 0.012; ctx.fillStyle = '#3a526e'; ctx.fillRect(x, R.y0 + 0.004, lw, 0.02); ctx.fillRect(x, R.y1 - 0.024, lw, 0.02); ctx.fillStyle = '#6f8fb6'; ctx.fillRect(x + 0.003, R.y0 + 0.007, lw - 0.006, 0.004); ctx.fillRect(x + 0.003, R.y1 - 0.011, lw - 0.006, 0.004); } // (the lockers along both sides)
  const tx = R.x0 + w * 0.5, tw = w * 0.42, th = 0.04; ctx.fillStyle = '#0b1b2c'; ctx.fillRect(tx - tw / 2 - 0.004, -th / 2 - 0.004, tw + 0.008, th + 0.008); ctx.fillStyle = '#2fb4ff'; ctx.globalAlpha = 0.55; ctx.fillRect(tx - tw / 2, -th / 2, tw, th); ctx.globalAlpha = 1; // (the briefing table, its map lit)
  ctx.fillStyle = 'rgba(255,184,84,0.9)'; ctx.fillRect(R.x0, R.y0, w, px(3)); ctx.fillRect(R.x0, R.y1 - px(3), w, px(3)); // (the strip lights)
  const warm = ctx.createRadialGradient(tx, 0, 0, tx, 0, w * 0.75); warm.addColorStop(0, 'rgba(255,226,160,' + (0.55 * open) + ')'); warm.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = warm; ctx.fillRect(R.x0, R.y0, w, h);
}
// her hull, from above: the flight's own 3D picture of the Sloop (src/look3dpaint.js), at (x, y) on the canvas, s px long, in the identity transform; her three fighters on their berths are painted after (titleCruiserFighters), so they stay when the roof goes see-through
function titleCruiserHull(ctx, x, y, s, now) {
  if (typeof look3dPaint === 'function' && typeof L3D === 'object' && L3D.designs && L3D.designs.carrier) {
    look3dPaint(ctx, L3D.designs.carrier, { x, y, rot: 0, L: s, roll: 0, thrust: 0.22, turn: 0, t: now || 0, alt: 1, shadow: false, head: 0, parked: null, lit: { launch: 0, land: 0 } });
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#9fbfe6'; ctx.beginPath(); [[.5, 0], [.44, .029], [.3, .086], [.05, .149], [-.25, .168], [-.42, .139], [-.5, .086], [-.5, -.086], [-.42, -.139], [-.25, -.168], [.05, -.149], [.3, -.086], [.44, -.029]].forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); // (a stand-in with no painter: her plain outline)
}
function titleCruiserFighters(ctx, x, y, s, now) { // the three pilots' fighters at home on her berths, as the flight draws them (look3dPaint's own parked pass), in the identity transform
  if (typeof look3dPaint !== 'function' || typeof L3D !== 'object' || !L3D.designs || !L3D.designs.carrier || !L3D.designs.carrier.deck || !L3D.designs.fighter) return;
  const D = L3D.designs.carrier.deck, L = s * (typeof L3D_FIGHTER_BERTH === 'number' ? L3D_FIGHTER_BERTH : 0.085);
  D.spots.forEach(sp => look3dPaint(ctx, L3D.designs.fighter, { x: x + sp[0] * s, y: y + sp[1] * s, rot: D.rot || 0, L, roll: 0, thrust: 0, t: now || 0, alt: 0, shadow: false, head: 0 }));
}
let TITLECRUISER_OFF = null; // the second canvas the roof's hole is cut in (made once, in a page; a stand-in context has none)
function titleCruiserLayer(B) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  if (!TITLECRUISER_OFF || TITLECRUISER_OFF.width !== B.w || TITLECRUISER_OFF.height !== B.h) { const cv = document.createElement('canvas'); cv.width = B.w; cv.height = B.h; TITLECRUISER_OFF = cv; }
  return TITLECRUISER_OFF.getContext ? TITLECRUISER_OFF : null;
}
function titleCruiserDraw(ctx, p, now, box) { // in the frame's own numbers (the 1280 by 720 of the title): the canvas is the whole game size, so the picture goes on past the frame where the window is bigger
  const K = TITLECRUISER, B = box || { w: K.W, h: K.H, ox: 0, oy: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, B.w, B.h);
  const c = titleCruiserCam(p, now, B), R = K.room, X = B.ox + c.tx, Y = B.oy + c.ty;
  ctx.setTransform(c.s, 0, 0, c.s, X, Y); titleCruiserStern(ctx, c.s, now);                       // the bay's light and the guide lights astern, under her
  if (c.roof > 0) titleCruiserRoomPaint(ctx, c.s, c.roof);                                       // the room under the roof (only seen where the roof has gone)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lay = c.roof > 0 ? titleCruiserLayer(B) : null;                                           // the hull is cut on its own canvas while the roof is going: a hole over the room, as deep as the roof is gone
  if (lay) {
    const lc = lay.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, B.w, B.h);
    titleCruiserHull(lc, X, Y, c.s, now);
    lc.globalCompositeOperation = 'destination-out'; lc.setTransform(c.s, 0, 0, c.s, X, Y);
    lc.fillStyle = 'rgba(0,0,0,' + c.roof + ')'; lc.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over';
    ctx.drawImage(lay, 0, 0);
  } else titleCruiserHull(ctx, X, Y, c.s, now);
  titleCruiserFighters(ctx, X, Y, c.s, now);                                                      // her fighters on their berths, over the roof or under the glass
  ctx.setTransform(c.s, 0, 0, c.s, X, Y); titleCruiserDoor(ctx, c.s);                             // the door on her stern
  ctx.setTransform(1, 0, 0, 1, B.ox, B.oy);
  if (c.light > 0) { // the room's light: a lit pane that grows to fill the frame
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
