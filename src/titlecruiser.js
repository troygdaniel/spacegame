// ---------- The title is the CRUISER (card space-game-briefing-title-on-cruiser; Troy, 6 Dec 2026: "the cruiser will be the place where the fighters launch from, the fighters meet, so that will be the place where I'll have my mission briefing") ----------
// With the walk-in on the title's picture was the orbital station (src/titleapproach.js, src/orbstdraw.js) and the approach flew the camera along her hull to a lit window. The game now starts with Troy flying Hale launched from the cruiser,
// and the cruiser is the home of Hale, Noor and Pim, so the title shows HER: the Sloop from above (the flight's own look, src/look3dpaint.js: hull, deck, engine flare, the three fighters at home on their berths) over the planet, drifting
// a little behind the title's panels. The approach is a slow push in along her deck to the bay's mouth, until its light fills the view and the ready room's door (src/walkapproach.js) takes over, as the lit window did.
// Pictures only: no number of the game is read or changed. Behind CAMP.flags.cruisertitle (ON; the N row 'Title on the cruiser'; off puts the station back). Plain canvas shapes through look3dPaint into one canvas texture the size of the frame,
// repainted each frame (the title and the approach share it by its key, so the cut between them is the same picture). The maths (titleCruiserCam) is pure: tests/titlecruiser.mjs runs it in Node.
//   titleCruiserOn()           the switch: the flag is on and the painter is there (the walk-in on or off: the approach is the walk-in's, the picture is the title's)
//   titleCruiserCam(p, now, box)    the camera at p (0 the wide shot of the title, 1 the bay's light filling the view) and the clock (ms: the drift): { x, y (the cruiser's middle), L (her length, px), rot, fx, fy (the bay's mouth on the screen), light (0 to 1), hw, hh (the light's half size) }
//   titleCruiserDraw(ctx, p, now, box)    the picture into a 2D context the size of the game (cleared first: the stars and the planet are behind it); box { w, h, ox, oy }: titleCruiserBox()
//   titleCruiserBuild(scene, depth)       the canvas texture and the image that shows it: { g (the image), tex, ctx, cruiser: true }, or null where there is no canvas to make (a stand-in scene)
const TITLECRUISER = {
  key: 'title-cruiser',
  W: 1280, H: 720,
  wide: { x: 580, y: 560, L: 600, rot: -0.07 },        // the title's wide shot: her middle on the frame, her length in px, her heading (rad; 0 is bow to the right, down the screen is positive)
  drift: { x: 16, y: 7, rot: 0.012, period: 46000 },   // a slow sway behind the panels (px, rad, ms for a round); it settles as the glide begins
  thrust: 0.32, berths: 3,                             // the engine's flare while she cruises; the fighters at home on the deck
  zoom: 9,                                             // how much bigger she is at the end of the glide (the bay's mouth fills the view)
  light: { from: 0.8, color: '#ffe2a0', hw: [70, 1000], hh: [46, 560] }, // the glide's last fifth: the bay's light grows from a lit slot to the whole frame (the colour of the lit window it replaces)
  mouth: 2                                             // the berth whose end of the deck is the bay's mouth (look3dMouth)
};
const titleCruiserOn = () => typeof campFlag === 'function' && campFlag('cruisertitle') && typeof look3dPaint === 'function' && typeof L3D === 'object' && !!L3D.designs && !!L3D.designs.carrier; // (with the walk-in off the title is the cruiser too, without the approach: there is no orbital station to hang there any more)
const titleCruiserEase = p => { const x = Math.max(0, Math.min(1, +p || 0)); return x * x * (3 - 2 * x); };

// the bay's mouth in the cruiser's own units (a length is 1; the deck's berths are along her middle line)
function titleCruiserMouth() {
  const D = typeof L3D === 'object' && L3D.designs && L3D.designs.carrier && L3D.designs.carrier.deck;
  return D && D.spots && D.spots[TITLECRUISER.mouth] ? D.spots[TITLECRUISER.mouth][0] : 0.3;
}
// the camera at p: the push in keeps the bay's mouth on a line from where it is in the wide shot to the middle of the frame, while she grows (the log of her size runs evenly) and straightens to face the way she is going
function titleCruiserCam(p, now, box) {
  const K = TITLECRUISER, e = titleCruiserEase(p), f = titleCruiserMouth(), t = (+now || 0) / K.drift.period * 2 * Math.PI, calm = 1 - e;
  const x0 = K.wide.x + Math.sin(t) * K.drift.x * calm, y0 = K.wide.y + Math.sin(t * 0.7 + 1) * K.drift.y * calm, rot0 = K.wide.rot + Math.sin(t * 0.5 + 2) * K.drift.rot * calm;
  const L0 = K.wide.L, c0 = Math.cos(rot0), s0 = Math.sin(rot0);
  const fxw = x0 + c0 * f * L0, fyw = y0 + s0 * f * L0;               // the mouth in the wide shot
  const fx = fxw + (K.W / 2 - fxw) * e, fy = fyw + (K.H / 2 - 20 - fyw) * e; // and where it is at p: on its way to the middle of the frame
  const s = Math.exp(Math.log(K.zoom) * e), L = L0 * s, rot = rot0 * (1 - e), c = Math.cos(rot), sn = Math.sin(rot);
  const k = Math.max(0, Math.min(1, ((+p || 0) - K.light.from) / (1 - K.light.from))), q = k * k;
  return { x: fx - c * f * L, y: fy - sn * f * L, L, rot, fx, fy, light: k, hw: K.light.hw[0] + (Math.max(K.light.hw[1], box ? box.w : 0) - K.light.hw[0]) * q, hh: K.light.hh[0] + (Math.max(K.light.hh[1], box ? box.h : 0) - K.light.hh[0]) * q, e };
}
// the room the picture has: the game's size now (the window's shape when the title has taken it, src/fillwindow.js) and where the 1280 by 720 frame starts in it: { w, h, ox, oy }; never less than the frame
function titleCruiserBox() {
  const K = TITLECRUISER, f = typeof fillW === 'function' && typeof fillH === 'function' && typeof fillOx === 'function' && typeof fillOy === 'function' ? { w: fillW(), h: fillH(), ox: fillOx(), oy: fillOy() } : { w: K.W, h: K.H, ox: 0, oy: 0 };
  return { w: Math.max(K.W, f.w | 0), h: Math.max(K.H, f.h | 0), ox: f.ox | 0, oy: f.oy | 0 };
}
function titleCruiserDraw(ctx, p, now, box) { // in the frame's own numbers (the 1280 by 720 of the title): the canvas is the whole game size, so the picture goes on past the frame where the window is bigger
  const K = TITLECRUISER, B = box || { w: K.W, h: K.H, ox: 0, oy: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, B.w, B.h); ctx.setTransform(1, 0, 0, 1, B.ox, B.oy);
  const c = titleCruiserCam(p, now, B), S = L3D.designs.carrier, fighter = L3D.designs.fighter;
  look3dPaint(ctx, S, { x: c.x, y: c.y, rot: c.rot, L: c.L, roll: 0, thrust: K.thrust, turn: 0, t: now || 0, alt: 1, shadow: false, head: c.rot, parked: fighter ? new Array(K.berths).fill(fighter) : null });
  if (c.light > 0) { // the bay's light: a slot of warm light at the mouth that grows to fill the room
    ctx.save();
    const g = ctx.createRadialGradient(c.fx, c.fy, 0, c.fx, c.fy, Math.max(c.hw, c.hh) * 1.15); g.addColorStop(0, K.light.color); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.globalAlpha = Math.min(1, c.light * 1.2); ctx.fillStyle = g; ctx.fillRect(-B.ox, -B.oy, B.w, B.h);
    ctx.globalAlpha = Math.min(1, c.light * 1.7); ctx.fillStyle = K.light.color; ctx.fillRect(c.fx - c.hw, c.fy - c.hh, c.hw * 2, c.hh * 2);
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
